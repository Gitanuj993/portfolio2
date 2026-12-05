import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../../services/api';
import { INITIAL_SKILLS } from '../../data/seedData';
import { useRouter } from '../../hooks/useRouter';
import { Search, Cpu, ExternalLink, ArrowRight, FileText } from 'lucide-react';

type CorpusKind = 'Project' | 'Article' | 'Case Study' | 'Experience' | 'Skill';

interface IndexedRecord {
  id: number;
  refCode: string;
  title: string;
  kind: CorpusKind;
  summary: string;
  tags: string[];
  route?: string;
  externalUrl?: string;
}

function buildInvertedIndex(records: IndexedRecord[]) {
  const tokenIndex = new Map<string, number[]>();
  const kindIndex = new Map<CorpusKind, number[]>();

  for (let i = 0; i < records.length; i++) {
    const rec = records[i];
    if (!kindIndex.has(rec.kind)) kindIndex.set(rec.kind, []);
    kindIndex.get(rec.kind)!.push(i);

    const rawText = `${rec.refCode} ${rec.title} ${rec.kind} ${rec.summary} ${rec.tags.join(' ')}`;
    const rawTokens = rawText.toLowerCase().split(/[^a-z0-9+.#/-]+/).filter(Boolean);
    const seen = new Set<string>();

    for (const tok of rawTokens) {
      if (tok.length < 2) continue;
      for (let len = 2; len <= Math.min(tok.length, 8); len++) {
        const prefix = tok.slice(0, len);
        if (!seen.has(prefix)) {
          seen.add(prefix);
          let list = tokenIndex.get(prefix);
          if (!list) {
            list = [];
            tokenIndex.set(prefix, list);
          }
          list.push(i);
        }
      }
      if (!seen.has(tok)) {
        seen.add(tok);
        let list = tokenIndex.get(tok);
        if (!list) {
          list = [];
          tokenIndex.set(tok, list);
        }
        list.push(i);
      }
    }
  }

  return { tokenIndex, kindIndex };
}

function intersectSortedArrays(a: number[], b: number[]): number[] {
  const out: number[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      out.push(a[i]);
      i++;
      j++;
    } else if (a[i] < b[j]) {
      i++;
    } else {
      j++;
    }
  }
  return out;
}

const KINDS: ('All' | CorpusKind)[] = ['All', 'Project', 'Case Study', 'Article', 'Experience', 'Skill'];

export const EcommerceCatalogDemo: React.FC = () => {
  const { navigate, scrollToSection } = useRouter();
  const [records, setRecords] = useState<IndexedRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [dataSourceLabel, setDataSourceLabel] = useState<'Live Portfolio' | 'Custom Input'>('Live Portfolio');
  const [customText, setCustomText] = useState('');

  const [query, setQuery] = useState('');
  const [selectedKind, setSelectedKind] = useState<'All' | CorpusKind>('All');
  const [sortBy, setSortBy] = useState<'index' | 'title-asc' | 'kind'>('index');

  useEffect(() => {
    let active = true;
    Promise.all([
      api.getProjects(),
      api.getPosts(),
      api.getCaseStudies(),
      api.getExperiences(),
    ])
      .then(([projects, posts, caseStudies, experiences]) => {
        if (!active) return;

        const next: IndexedRecord[] = [];
        let seq = 0;

        for (const p of projects) {
          next.push({
            id: seq++,
            refCode: p.id.toUpperCase(),
            title: p.name,
            kind: 'Project',
            summary: p.description,
            tags: [p.category, p.status, ...p.technologies],
            externalUrl: p.liveUrl || p.githubUrl,
          });
        }

        for (const cs of caseStudies) {
          next.push({
            id: seq++,
            refCode: cs.id.toUpperCase(),
            title: cs.clientOrContext,
            kind: 'Case Study',
            summary: cs.executiveSummary,
            tags: cs.architectureFlow.map((s) => s.component),
          });
        }

        for (const post of posts) {
          next.push({
            id: seq++,
            refCode: post.slug.slice(0, 14).toUpperCase(),
            title: post.title,
            kind: 'Article',
            summary: post.excerpt,
            tags: [post.category, ...post.tags],
            route: `/blog/${post.slug}`,
          });
        }

        for (const exp of experiences) {
          next.push({
            id: seq++,
            refCode: exp.id.toUpperCase(),
            title: `${exp.role} — ${exp.organization}`,
            kind: 'Experience',
            summary: exp.description,
            tags: exp.technologies,
          });
        }

        for (const cat of INITIAL_SKILLS) {
          next.push({
            id: seq++,
            refCode: 'SKILL',
            title: cat.category,
            kind: 'Skill',
            summary: cat.description,
            tags: cat.items.map((item) => item.name),
          });
        }

        setRecords(next);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const activeRecords = useMemo(() => {
    if (dataSourceLabel === 'Live Portfolio') {
      return records;
    }
    const lines = customText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    return lines.map((line, idx) => ({
      id: idx,
      refCode: `LINE-${idx + 1}`,
      title: line.length > 72 ? `${line.slice(0, 72)}...` : line,
      kind: 'Project' as CorpusKind,
      summary: line,
      tags: ['User Input'],
    }));
  }, [dataSourceLabel, records, customText]);

  const { tokenIndex, kindIndex } = useMemo(() => buildInvertedIndex(activeRecords), [activeRecords]);

  const { matchedItems, totalMatches, latencyMs, parsedTokenCount } = useMemo(() => {
    const start = performance.now();

    let candidateIds: number[] | null = null;

    if (selectedKind !== 'All' && dataSourceLabel === 'Live Portfolio') {
      candidateIds = kindIndex.get(selectedKind) || [];
    }

    const terms = query
      .toLowerCase()
      .trim()
      .split(/[^a-z0-9+.#/-]+/)
      .filter((t) => t.length >= 2);

    for (const term of terms) {
      const posting = tokenIndex.get(term) || [];
      if (candidateIds === null) {
        candidateIds = posting;
      } else {
        candidateIds = intersectSortedArrays(candidateIds, posting);
      }
    }

    const filtered: IndexedRecord[] =
      candidateIds === null ? [...activeRecords] : candidateIds.map((idx) => activeRecords[idx]);

    if (sortBy === 'title-asc') {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'kind') {
      filtered.sort((a, b) => a.kind.localeCompare(b.kind));
    }

    const end = performance.now();
    return {
      matchedItems: filtered.slice(0, 12),
      totalMatches: filtered.length,
      latencyMs: Number((end - start).toFixed(3)),
      parsedTokenCount: terms.length,
    };
  }, [activeRecords, tokenIndex, kindIndex, query, selectedKind, sortBy, dataSourceLabel]);

  return (
    <div className="space-y-4">
      {/* Live Performance Telemetry Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F8F8F7] border border-[#E5E5E0] p-3 text-xs">
        <div>
          <span className="font-mono text-[10px] uppercase text-[#666666] block">Measured Query Latency</span>
          <span className="font-mono font-semibold text-[#1B4332] tabular-nums">{latencyMs.toFixed(3)} ms</span>
        </div>
        <div>
          <span className="font-mono text-[10px] uppercase text-[#666666] block">Matched Records</span>
          <span className="font-mono font-semibold text-[#171717] tabular-nums">
            {totalMatches} / {activeRecords.length}
          </span>
        </div>
        <div>
          <span className="font-mono text-[10px] uppercase text-[#666666] block">Indexed Prefix Tokens</span>
          <span className="font-mono font-medium text-[#171717] tabular-nums">
            {tokenIndex.size.toLocaleString()} ({parsedTokenCount} active)
          </span>
        </div>
        <div>
          <span className="font-mono text-[10px] uppercase text-[#666666] block">Network Trips</span>
          <span className="font-mono font-medium text-[#171717] tabular-nums">0 RPCs / query</span>
        </div>
      </div>

      {/* Corpus Source Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="inline-flex p-0.5 bg-[#F4F4F2] border border-[#DCDCDC] rounded-xs">
          <button
            type="button"
            onClick={() => setDataSourceLabel('Live Portfolio')}
            className={`px-3 py-1.5 text-xs font-medium rounded-xs transition-colors ${
              dataSourceLabel === 'Live Portfolio'
                ? 'bg-[#171717] text-white'
                : 'text-[#666666] hover:text-[#171717]'
            }`}
          >
            Live Portfolio Corpus ({records.length})
          </button>
          <button
            type="button"
            onClick={() => setDataSourceLabel('Custom Input')}
            className={`px-3 py-1.5 text-xs font-medium rounded-xs transition-colors ${
              dataSourceLabel === 'Custom Input'
                ? 'bg-[#171717] text-white'
                : 'text-[#666666] hover:text-[#171717]'
            }`}
          >
            Index Custom Text
          </button>
        </div>

        <span className="font-mono text-[11px] text-[#666666]">
          {loading
            ? 'Loading live portfolio records...'
            : dataSourceLabel === 'Live Portfolio'
            ? 'Backed by live projects, essays, case studies, skills, and experience'
            : 'Paste newline-delimited records below to index and search'}
        </span>
      </div>

      {dataSourceLabel === 'Custom Input' && (
        <div>
          <textarea
            rows={4}
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder="Paste log lines, CSV rows, or notes (one record per line) to build a real inverted index..."
            className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#DCDCDC] rounded-xs focus:border-[#1B4332] focus:outline-none"
          />
        </div>
      )}

      {/* Search & Faceted Filters */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
        <div className="lg:col-span-6 relative">
          <Search className="w-3.5 h-3.5 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search real records (e.g. fastapi, laptop, pravyon, react, postgres)..."
            className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-[#DCDCDC] rounded-xs focus:border-[#1B4332] focus:outline-none"
          />
        </div>

        <div className="lg:col-span-3">
          <select
            value={selectedKind}
            onChange={(e) => setSelectedKind(e.target.value as 'All' | CorpusKind)}
            disabled={dataSourceLabel === 'Custom Input'}
            aria-label="Filter by record type"
            className="w-full px-3 py-2 text-xs bg-white border border-[#DCDCDC] rounded-xs focus:border-[#1B4332] focus:outline-none disabled:opacity-50"
          >
            {KINDS.map((k) => (
              <option key={k} value={k}>
                {k === 'All' ? `All Types (${records.length})` : `${k}s`}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-3">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'index' | 'title-asc' | 'kind')}
            aria-label="Sort records"
            className="w-full px-3 py-2 text-xs bg-white border border-[#DCDCDC] rounded-xs focus:border-[#1B4332] focus:outline-none"
          >
            <option value="index">Sort: Index Order</option>
            <option value="title-asc">Title: A to Z</option>
            <option value="kind">Group: By Record Type</option>
          </select>
        </div>
      </div>

      {/* Indexed Results Grid */}
      {loading ? (
        <div className="p-8 text-center border border-[#DCDCDC] bg-[#FAFAFA] text-xs font-mono text-[#666666]">
          Building live inverted index from portfolio records...
        </div>
      ) : matchedItems.length === 0 ? (
        <div className="p-8 text-center border border-[#DCDCDC] bg-[#FAFAFA] text-xs text-[#666666]">
          {dataSourceLabel === 'Custom Input' && activeRecords.length === 0
            ? 'No custom lines entered yet. Paste text above to populate the inverted index.'
            : 'No indexed records match your active query and type filter.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {matchedItems.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-[#E5E5E0] hover:border-[#999999] p-3.5 rounded-xs flex flex-col justify-between transition-colors"
            >
              <div>
                <div className="flex items-center justify-between text-[10px] font-mono text-[#777777] mb-1">
                  <span>{item.refCode}</span>
                  <span className="text-[#1B4332] font-semibold">{item.kind}</span>
                </div>
                <h4 className="text-xs font-semibold text-[#171717] leading-snug mb-1.5">
                  {item.title}
                </h4>
                <p className="text-[11px] text-[#555555] mb-3 line-clamp-3 leading-relaxed">
                  {item.summary}
                </p>
                <div className="flex flex-wrap gap-1 mb-3">
                  {item.tags.slice(0, 4).map((t, i) => (
                    <span
                      key={i}
                      className="text-[10px] font-mono px-1.5 py-0.5 bg-[#F4F4F2] border border-[#E5E5E0] text-[#444444]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-[#F2F2EF] text-[11px] font-mono text-[#555555]">
                <span className="inline-flex items-center gap-1">
                  <Cpu className="w-3 h-3 text-[#1B4332]" />
                  <span>Posting #{item.id}</span>
                </span>

                {item.route ? (
                  <button
                    onClick={() => navigate(item.route!)}
                    className="inline-flex items-center gap-1 text-[#1B4332] font-semibold hover:underline"
                  >
                    <FileText className="w-3 h-3" />
                    <span>Read</span>
                  </button>
                ) : item.externalUrl ? (
                  <a
                    href={item.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#1B4332] font-semibold hover:underline"
                  >
                    <span>Source</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <button
                    onClick={() =>
                      scrollToSection(
                        item.kind === 'Skill'
                          ? 'skills'
                          : item.kind === 'Experience'
                          ? 'experience'
                          : 'projects'
                      )
                    }
                    className="inline-flex items-center gap-1 text-[#1B4332] font-semibold hover:underline"
                  >
                    <span>Inspect</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

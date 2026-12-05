import React, { useEffect, useState } from 'react';
import { CaseStudy, Project } from '../types';
import { api } from '../services/api';
import {
  X,
  Github,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  GitBranch,
  BarChart2,
  Play,
  ArrowRight,
} from 'lucide-react';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
  onLaunchDemo?: (demoSlug: string) => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  onClose,
  onLaunchDemo,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'architecture' | 'benchmarks'>('overview');
  const [caseStudy, setCaseStudy] = useState<CaseStudy | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (project) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
      setActiveTab('overview');
      api.getCaseStudyByProjectId(project.id).then(setCaseStudy);
    } else {
      setCaseStudy(null);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  const hasArchitectureTab = Boolean(
    caseStudy &&
      ((caseStudy.architectureFlow && caseStudy.architectureFlow.length > 0) ||
        (caseStudy.architecturalDecisions && caseStudy.architecturalDecisions.length > 0))
  );
  const hasBenchmarksTab = Boolean(
    caseStudy && caseStudy.metricsAchieved && caseStudy.metricsAchieved.length > 0
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/45 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-white border border-[#DCDCDC] shadow-xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1 text-[#666666] hover:text-[#171717] transition-colors focus-visible:outline-2 focus-visible:outline-[#1B4332]"
          aria-label="Close project modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Metadata */}
        <div className="flex items-center gap-2 text-xs font-mono text-[#666666] mb-2">
          <span>{project.year}</span>
          <span aria-hidden="true">&middot;</span>
          <span className="text-[#1B4332] font-semibold">{project.status}</span>
          <span aria-hidden="true">&middot;</span>
          <span>{project.category}</span>
        </div>

        <h2 id="project-modal-title" className="text-2xl font-semibold text-[#171717] mb-2">
          {project.name}
        </h2>

        <p className="text-sm text-[#444444] leading-relaxed mb-5">
          {caseStudy ? caseStudy.executiveSummary : project.description}
        </p>

        {/* Tabs when real Case Study architecture or metrics exist */}
        {(hasArchitectureTab || hasBenchmarksTab) && (
          <div className="flex items-center gap-1 border-b border-[#E5E5E0] mb-6 overflow-x-auto">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'overview'
                  ? 'border-[#171717] text-[#171717]'
                  : 'border-transparent text-[#666666] hover:text-[#171717]'
              }`}
            >
              Problem &amp; Overview
            </button>

            {hasArchitectureTab && (
              <button
                onClick={() => setActiveTab('architecture')}
                className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
                  activeTab === 'architecture'
                    ? 'border-[#171717] text-[#171717]'
                    : 'border-transparent text-[#666666] hover:text-[#171717]'
                }`}
              >
                <GitBranch className="w-3.5 h-3.5" />
                <span>Architecture Blueprint</span>
              </button>
            )}

            {hasBenchmarksTab && (
              <button
                onClick={() => setActiveTab('benchmarks')}
                className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
                  activeTab === 'benchmarks'
                    ? 'border-[#171717] text-[#171717]'
                    : 'border-transparent text-[#666666] hover:text-[#171717]'
                }`}
              >
                <BarChart2 className="w-3.5 h-3.5" />
                <span>Verified Telemetry</span>
              </button>
            )}
          </div>
        )}

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="p-4 bg-[#F8F8F7] border-l-2 border-[#1B4332]">
              <h3 className="text-xs uppercase tracking-wider font-mono text-[#171717] mb-1.5 flex items-center gap-1.5 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-[#1B4332]" />
                Problem Solved
              </h3>
              <p className="text-xs text-[#555555] leading-relaxed">
                {caseStudy ? caseStudy.problemStatement : project.problemSolved}
              </p>
            </div>

            {project.architectureHighlights && project.architectureHighlights.length > 0 && (
              <div>
                <h3 className="text-xs uppercase tracking-wider font-mono text-[#666666] mb-3 font-semibold">
                  Technical &amp; Architectural Highlights
                </h3>
                <ul className="space-y-2">
                  {project.architectureHighlights.map((highlight, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs text-[#444444]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#1B4332] shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h3 className="text-xs uppercase tracking-wider font-mono text-[#666666] mb-2.5 font-semibold">
                Technology Stack
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {project.technologies.map((tech, idx) => (
                  <span
                    key={idx}
                    className="font-mono text-[11px] px-2.5 py-1 bg-[#F4F4F2] border border-[#E5E5E0] text-[#333333]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ARCHITECTURE BLUEPRINT */}
        {activeTab === 'architecture' && caseStudy && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xs uppercase tracking-wider font-mono text-[#666666] mb-3 font-semibold">
                System Dataflow Topology
              </h3>
              {/* Connected Visual Topology Bar */}
              <div className="mb-4 p-3.5 bg-[#171717] text-[#F4F4F2] rounded-xs overflow-x-auto">
                <div className="flex items-center gap-2 min-w-max">
                  {caseStudy.architectureFlow.map((node, idx) => (
                    <React.Fragment key={idx}>
                      <div className="px-3 py-2 bg-[#222222] border border-[#383838] rounded-xs">
                        <div className="font-mono text-[10px] text-emerald-400">
                          {node.protocolTag || node.stage}
                        </div>
                        <div className="text-[11px] font-semibold text-white whitespace-nowrap">
                          {node.component}
                        </div>
                      </div>
                      {idx < caseStudy.architectureFlow.length - 1 && (
                        <ArrowRight className="w-3.5 h-3.5 text-[#888888] shrink-0" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {caseStudy.architectureFlow.map((node, idx) => (
                  <div key={idx} className="p-3.5 bg-[#F9F9F8] border border-[#E5E5E0] rounded-xs">
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#1B4332] font-semibold mb-1">
                      <span>{node.stage}</span>
                      {node.protocolTag && (
                        <span className="text-[10px] text-[#666666]">{node.protocolTag}</span>
                      )}
                    </div>
                    <div className="text-xs font-semibold text-[#171717] mb-1">{node.component}</div>
                    <p className="text-[11px] text-[#555555] leading-relaxed">{node.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs uppercase tracking-wider font-mono text-[#666666] mb-3 font-semibold">
                Key Architectural Decisions &amp; Trade-offs
              </h3>
              <div className="space-y-3">
                {caseStudy.architecturalDecisions.map((ad, idx) => (
                  <div key={idx} className="p-4 border border-[#E5E5E0] bg-white rounded-xs space-y-2 text-xs">
                    <div className="font-semibold text-[#171717]">{ad.decision}</div>
                    <p className="text-[#444444] leading-relaxed">
                      <span className="font-mono text-[11px] text-[#1B4332] font-semibold mr-1">
                        Rationale:
                      </span>
                      {ad.rationale}
                    </p>
                    <p className="text-[#666666] text-[11px] leading-relaxed">
                      <span className="font-mono text-[#888888] mr-1">Rejected Alternative:</span>
                      {ad.alternativeConsidered}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: BENCHMARKS & TELEMETRY */}
        {activeTab === 'benchmarks' && caseStudy && (
          <div className="space-y-4">
            <h3 className="text-xs uppercase tracking-wider font-mono text-[#666666] font-semibold">
              Measured Production &amp; Benchmark Impact
            </h3>

            <div className="border border-[#DCDCDC] rounded-xs overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8F8F7] border-b border-[#DCDCDC] font-mono text-[11px] uppercase text-[#666666]">
                  <tr>
                    <th className="py-2.5 px-4">Metric</th>
                    <th className="py-2.5 px-4">Baseline</th>
                    <th className="py-2.5 px-4">Achieved</th>
                    <th className="py-2.5 px-4 text-right">Delta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F0EE]">
                  {caseStudy.metricsAchieved.map((m, idx) => (
                    <tr key={idx}>
                      <td className="py-3 px-4 font-medium text-[#171717]">{m.metric}</td>
                      <td className="py-3 px-4 font-mono text-[#666666] tabular-nums">{m.before}</td>
                      <td className="py-3 px-4 font-mono font-semibold text-[#171717] tabular-nums">
                        {m.after}
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-[#1B4332] text-right tabular-nums">
                        {m.percentageImprovement}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {caseStudy.testimonial && (
              <div className="p-4 bg-[#F9F9F8] border border-[#E5E5E0] border-l-2 border-l-[#1B4332] rounded-xs space-y-2">
                <p className="text-xs text-[#333333] leading-relaxed italic">
                  &ldquo;{caseStudy.testimonial.quote}&rdquo;
                </p>
                <div className="text-[11px] font-mono text-[#666666]">
                  <span className="font-semibold text-[#171717]">{caseStudy.testimonial.author}</span>
                  {' · '}
                  <span>{caseStudy.testimonial.title}, {caseStudy.testimonial.company}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-6 mt-6 border-t border-[#E5E5E0]">
          <div className="flex flex-wrap items-center gap-3">
            {project.demoSlug && onLaunchDemo && (
              <button
                onClick={() => {
                  const slug = project.demoSlug!;
                  onClose();
                  onLaunchDemo(slug);
                }}
                className="px-4 py-2 text-xs font-medium text-white bg-[#1B4332] hover:bg-[#171717] transition-colors rounded-xs flex items-center gap-2"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Launch Live Sandbox</span>
              </button>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 text-xs font-medium text-white bg-[#171717] hover:bg-[#1B4332] transition-colors rounded-xs flex items-center gap-2"
              >
                <Github className="w-3.5 h-3.5" />
                <span>View on GitHub</span>
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 text-xs font-medium text-[#171717] bg-white border border-[#DCDCDC] hover:border-[#171717] transition-colors rounded-xs flex items-center gap-2"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#666666]" />
                <span>Live Demo</span>
              </a>
            )}
          </div>

          <button
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-medium text-[#666666] hover:text-[#171717] transition-colors"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
};

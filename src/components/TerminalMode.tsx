import React, { useEffect, useRef, useState } from 'react';
import { api } from '../services/api';
import { useRouter } from '../hooks/useRouter';
import { Terminal, X, CornerDownLeft } from 'lucide-react';

interface TerminalLine {
  id: string;
  type: 'input' | 'output' | 'accent' | 'error';
  text: string;
}

interface TerminalModeProps {
  isOpen: boolean;
  onClose: () => void;
  onLaunchDemo: (slug: string) => void;
}

const WELCOME_LINES: TerminalLine[] = [
  {
    id: 'w-1',
    type: 'accent',
    text: 'PORTFOLIO V2 // INTERACTIVE DEMONSTRATION SHELL',
  },
  {
    id: 'w-2',
    type: 'output',
    text: 'Type "help" for available commands, or run "whoami", "projects", "demos", "blog".',
  },
];

export const TerminalMode: React.FC<TerminalModeProps> = ({
  isOpen,
  onClose,
  onLaunchDemo,
}) => {
  const { navigate } = useRouter();
  const [lines, setLines] = useState<TerminalLine[]>(WELCOME_LINES);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const pushOutput = (entries: Omit<TerminalLine, 'id'>[]) => {
    const stamp = Date.now();
    setLines((prev) => [
      ...prev,
      ...entries.map((entry, idx) => ({ ...entry, id: `${stamp}-${idx}-${Math.random()}` })),
    ]);
  };

  const executeCommand = async (rawCmd: string) => {
    const cmd = rawCmd.trim();
    if (!cmd) return;

    setHistory((prev) => [cmd, ...prev]);
    setHistoryIdx(-1);
    pushOutput([{ type: 'input', text: `$ ${cmd}` }]);

    const parts = cmd.split(/\s+/);
    const root = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ').toLowerCase();

    if (root === 'clear' || root === 'cls') {
      setLines([]);
      return;
    }

    if (root === 'exit' || root === 'quit') {
      onClose();
      return;
    }

    if (root === 'help' || root === '?') {
      pushOutput([
        { type: 'accent', text: 'AVAILABLE COMMANDS:' },
        { type: 'output', text: '  whoami              Engineer profile, stack, and availability' },
        { type: 'output', text: '  services            List commercial engineering offerings & timelines' },
        { type: 'output', text: '  demos               List live browser sandboxes' },
        { type: 'output', text: '  launch <slug>       Open sandbox (portfolio-search | latency-monitor | consensus-visualizer)' },
        { type: 'output', text: '  projects            List case studies & engineering highlights' },
        { type: 'output', text: '  blog                List published engineering essays' },
        { type: 'output', text: '  read <slug>         Navigate directly to an article' },
        { type: 'output', text: '  benchmark           Run live 10,000-element inverted-index intersection benchmark' },
        { type: 'output', text: '  hire                Navigate to Hire Me & Candidate Profile' },
        { type: 'output', text: '  clear               Clear terminal output' },
      ]);
      return;
    }

    if (root === 'whoami') {
      const settings = await api.getSettings();
      pushOutput([
        { type: 'accent', text: `${settings.name} — ${settings.role}` },
        { type: 'output', text: `Location: ${settings.location}` },
        { type: 'output', text: `Status:   ${settings.statusTicker}` },
        { type: 'output', text: `Building: ${settings.currentlyBuilding}` },
        { type: 'output', text: `Email:    ${settings.email}` },
      ]);
      return;
    }

    if (root === 'services') {
      const services = await api.getServices();
      pushOutput([
        { type: 'accent', text: `COMMERCIAL SERVICES (${services.length}):` },
        ...services.map((s, i) => ({
          type: 'output' as const,
          text: `  0${i + 1}. ${s.title} | ${s.typicalTimeline} | ${s.startingPriceIndicator || 'Custom'}`,
        })),
      ]);
      return;
    }

    if (root === 'demos') {
      const demos = await api.getDemos(false);
      pushOutput([
        { type: 'accent', text: `ACTIVE DEMONSTRATION SANDBOXES (${demos.length}):` },
        ...demos.map((d) => ({
          type: 'output' as const,
          text: `  - ${d.slug}: ${d.title}`,
        })),
        { type: 'output', text: 'Run "launch <slug>" to open any sandbox.' },
      ]);
      return;
    }

    if (root === 'launch') {
      const demos = await api.getDemos(false);
      const normalizedArg = arg === 'portfolio-search' ? 'ecommerce-catalog' : arg;
      const match = demos.find(
        (d) => d.slug === normalizedArg || d.demoType.includes(normalizedArg)
      );
      if (!match) {
        pushOutput([
          {
            type: 'error',
            text: `Sandbox "${arg || '(empty)'}" not found. Try: launch portfolio-search`,
          },
        ]);
        return;
      }
      pushOutput([{ type: 'accent', text: `Launching ${match.title}...` }]);
      onLaunchDemo(match.slug);
      onClose();
      return;
    }

    if (root === 'projects' || root === 'ls') {
      const projects = await api.getProjects();
      pushOutput([
        { type: 'accent', text: `CASE STUDIES & SYSTEMS (${projects.length}):` },
        ...projects.map((p) => ({
          type: 'output' as const,
          text: `  [${p.year}] ${p.name} (${p.status}) — ${p.technologies.slice(0, 4).join(', ')}`,
        })),
      ]);
      return;
    }

    if (root === 'blog' || root === 'articles') {
      const posts = await api.getPosts();
      if (posts.length === 0) {
        pushOutput([{ type: 'output', text: 'No published articles yet.' }]);
        return;
      }
      pushOutput([
        { type: 'accent', text: `PUBLISHED ARTICLES (${posts.length}):` },
        ...posts.map((p) => ({
          type: 'output' as const,
          text: `  ${p.publishedAt} | ${p.slug} (${p.readingTime})`,
        })),
        { type: 'output', text: 'Run "read <slug>" to open an article.' },
      ]);
      return;
    }

    if (root === 'read') {
      const posts = await api.getPosts();
      const found = posts.find((p) => p.slug === arg || p.slug.includes(arg));
      if (!found) {
        pushOutput([{ type: 'error', text: `Article slug "${arg}" not found.` }]);
        return;
      }
      navigate(`/blog/${found.slug}`);
      onClose();
      return;
    }

    if (root === 'hire' || root === 'hire-me') {
      navigate('/hire-me');
      onClose();
      return;
    }

    if (root === 'benchmark') {
      // Live in-browser sorted array intersection over 10,000 IDs
      const t0 = performance.now();
      const a = new Uint16Array(5000);
      const b = new Uint16Array(4200);
      for (let i = 0; i < a.length; i++) a[i] = i * 2;
      for (let i = 0; i < b.length; i++) b[i] = i * 3;
      const tBuild = performance.now();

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
      const tEnd = performance.now();
      pushOutput([
        { type: 'accent', text: 'LIVE BROWSER MICRO-BENCHMARK (TypedArray Posting Intersect):' },
        { type: 'output', text: `  Dataset:        10,000 SKU IDs (Uint16Array)` },
        { type: 'output', text: `  Build Time:     ${(tBuild - t0).toFixed(3)} ms` },
        { type: 'output', text: `  Intersect Time: ${(tEnd - tBuild).toFixed(3)} ms (${out.length} matches)` },
      ]);
      return;
    }

    pushOutput([
      { type: 'error', text: `Unknown command: "${cmd}". Type "help" for available commands.` },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = input;
    setInput('');
    executeCommand(val);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0) {
        const nextIdx = Math.min(history.length - 1, historyIdx + 1);
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx > 0) {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      } else {
        setHistoryIdx(-1);
        setInput('');
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-100"
      role="dialog"
      aria-modal="true"
      aria-label="Interactive Terminal Mode"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#141414] border border-[#333333] shadow-2xl rounded-xs overflow-hidden text-[#E5E5E5] font-mono text-xs"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Terminal Title Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#1D1D1D] border-b border-[#2E2E2E]">
          <div className="flex items-center gap-2 text-[#CCCCCC]">
            <Terminal className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[11px] font-semibold">gitanuj993@portfolio:~</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] text-[#888888] hidden sm:inline">ESC to close</span>
            <button
              onClick={onClose}
              className="text-[#999999] hover:text-white transition-colors"
              aria-label="Close terminal mode"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Output Buffer */}
        <div
          ref={scrollRef}
          className="p-4 h-80 overflow-y-auto space-y-1.5 leading-relaxed"
          onClick={() => inputRef.current?.focus()}
        >
          {lines.map((line) => (
            <div
              key={line.id}
              className={
                line.type === 'input'
                  ? 'text-white font-semibold pt-1'
                  : line.type === 'accent'
                  ? 'text-emerald-400 font-semibold'
                  : line.type === 'error'
                  ? 'text-red-400'
                  : 'text-[#BDBDBD] whitespace-pre-wrap'
              }
            >
              {line.text}
            </div>
          ))}
        </div>

        {/* Quick Command Pills */}
        <div className="px-4 py-2 bg-[#1A1A1A] border-t border-[#2A2A2A] flex flex-wrap items-center gap-2 text-[11px]">
          <span className="text-[#777777]">Quick run:</span>
          {['help', 'whoami', 'projects', 'benchmark', 'hire'].map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => executeCommand(q)}
              className="px-2 py-0.5 bg-[#242424] hover:bg-[#1B4332] text-[#D4D4D4] hover:text-white rounded-xs transition-colors"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Prompt Input */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 px-4 py-3 bg-[#101010] border-t border-[#2E2E2E]"
        >
          <span className="text-emerald-400 font-semibold">$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter command (e.g. help, benchmark, launch latency-monitor)..."
            className="flex-1 bg-transparent text-white placeholder-[#666666] focus:outline-none text-xs"
            autoComplete="off"
            spellCheck={false}
          />
          <button
            type="submit"
            className="text-[#888888] hover:text-white transition-colors"
            aria-label="Execute command"
          >
            <CornerDownLeft className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};

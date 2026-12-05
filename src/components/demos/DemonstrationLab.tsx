import React, { useState, useEffect } from 'react';
import { InteractiveDemoConfig } from '../../types';
import { api } from '../../services/api';
import { EcommerceCatalogDemo } from './EcommerceCatalogDemo';
import { LatencySimulatorDemo } from './LatencySimulatorDemo';
import { RaftConsensusDemo } from './RaftConsensusDemo';
import { useRouter } from '../../hooks/useRouter';
import { Maximize2, Minimize2, Github, Terminal, ArrowRight, X } from 'lucide-react';

interface DemonstrationLabProps {
  activeSlug?: string;
  onSelectDemo?: (slug: string) => void;
  onScopeService?: (serviceId?: string) => void;
}

export const DemonstrationLab: React.FC<DemonstrationLabProps> = ({
  activeSlug,
  onSelectDemo,
  onScopeService,
}) => {
  const { navigate } = useRouter();
  const [demos, setDemos] = useState<InteractiveDemoConfig[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>(activeSlug || 'ecommerce-catalog');
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    api.getDemos(false).then((list) => {
      setDemos(list);
      if (list.length > 0 && !list.some((d) => d.slug === selectedSlug)) {
        setSelectedSlug(list[0].slug);
      }
    });
  }, []);

  useEffect(() => {
    if (activeSlug) {
      setSelectedSlug(activeSlug);
    }
  }, [activeSlug]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && fullscreen) setFullscreen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [fullscreen]);

  const currentDemo = demos.find((d) => d.slug === selectedSlug) || demos[0];

  const handleSwitchDemo = (slug: string) => {
    setSelectedSlug(slug);
    onSelectDemo?.(slug);
  };

  const renderActiveSandbox = () => {
    if (!currentDemo) return null;
    if (currentDemo.demoType === 'ecommerce-catalog') {
      return <EcommerceCatalogDemo />;
    }
    if (currentDemo.demoType === 'latency-monitor') {
      return <LatencySimulatorDemo />;
    }
    if (currentDemo.demoType === 'consensus-visualizer') {
      return <RaftConsensusDemo />;
    }
    return <EcommerceCatalogDemo />;
  };

  const sandboxPanel = (
    <div className="bg-white border border-[#DCDCDC] rounded-sm shadow-2xs overflow-hidden">
      {/* Sandbox Top Header */}
      <div className="bg-[#F8F8F7] border-b border-[#DCDCDC] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Terminal className="w-4 h-4 text-[#1B4332]" />
          <div>
            <span className="text-[11px] font-mono text-[#1B4332] font-semibold uppercase tracking-wider mr-2">
              Live Sandbox
            </span>
            <span className="text-xs sm:text-sm font-semibold text-[#171717]">
              {currentDemo?.title}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {currentDemo?.githubRepoUrl && (
            <a
              href={currentDemo.githubRepoUrl}
              target="_blank"
              rel="noreferrer"
              className="px-2.5 py-1 text-[11px] font-mono text-[#555555] hover:text-[#171717] bg-white border border-[#DCDCDC] rounded-xs inline-flex items-center gap-1 transition-colors"
            >
              <Github className="w-3 h-3" />
              <span>Source</span>
            </a>
          )}
          <button
            onClick={() => setFullscreen(!fullscreen)}
            className="px-2.5 py-1 text-[11px] font-mono text-[#555555] hover:text-[#171717] bg-white border border-[#DCDCDC] rounded-xs inline-flex items-center gap-1 transition-colors"
            aria-label={fullscreen ? 'Exit fullscreen sandbox' : 'Open fullscreen sandbox'}
          >
            {fullscreen ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
            <span>{fullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
          </button>
        </div>
      </div>

      {/* Sandbox Subtitle & Telemetry Strip */}
      {currentDemo && (
        <div className="px-5 py-4 border-b border-[#F0F0EE] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <p className="text-xs text-[#555555] max-w-2xl leading-relaxed">
            {currentDemo.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            {currentDemo.telemetryPoints.slice(0, 3).map((tp, idx) => (
              <div key={idx} className="text-xs border-l border-[#DCDCDC] pl-3">
                <span className="text-[10px] font-mono text-[#777777] block">{tp.label}</span>
                <span className="font-mono font-semibold text-[#171717] tabular-nums">
                  {tp.value} {tp.unit || ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Interactive Sandbox */}
      <div className="p-5 sm:p-6 bg-[#FCFCFB]">
        {renderActiveSandbox()}
      </div>

      {/* Sandbox Bottom CTA Bar */}
      <div className="bg-[#F8F8F7] border-t border-[#DCDCDC] px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="font-mono text-[11px] text-[#666666]">
          Running live in browser &middot; Real portfolio data, browser timings, and interactive state
        </span>
        <button
          onClick={() => navigate('/contact')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332] hover:underline underline-offset-4"
        >
          <span>Want to discuss engineering or roles? Start Conversation</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );

  return (
    <section id="demonstrations" className="py-20 md:py-28 border-b border-[#DCDCDC] bg-[#F4F4F2]">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header + Demo Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#666666] font-semibold mb-2">
              01 &middot; Interactive Demonstration Lab
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#171717]">
              Live Systems &amp; Proof-of-Work Sandboxes
            </h2>
            <p className="text-sm text-[#666666] mt-2 max-w-2xl">
              Test engineering primitives directly in your browser. Search live portfolio records via an in-memory inverted index, measure real HTTP and Firestore round-trip latency, and step through Raft quorum state transitions.
            </p>
          </div>

          {/* Demo Switcher Tabs */}
          <div className="inline-flex flex-wrap items-center p-1 bg-white border border-[#DCDCDC] rounded-sm gap-1 self-start lg:self-auto">
            {demos.map((demo) => (
              <button
                key={demo.id}
                onClick={() => handleSwitchDemo(demo.slug)}
                className={`px-3 py-1.5 text-xs font-medium rounded-xs transition-colors whitespace-nowrap ${
                  currentDemo?.slug === demo.slug
                    ? 'bg-[#171717] text-white'
                    : 'text-[#666666] hover:text-[#171717]'
                }`}
              >
                {demo.demoType === 'ecommerce-catalog'
                  ? 'Portfolio Index Search'
                  : demo.demoType === 'latency-monitor'
                  ? 'Live Latency Probe'
                  : 'Raft State Machine'}
              </button>
            ))}
          </div>
        </div>

        {/* Inline Sandbox */}
        {sandboxPanel}
      </div>

      {/* Fullscreen Sandbox Modal */}
      {fullscreen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto flex items-start justify-center"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-6xl my-auto relative">
            <button
              onClick={() => setFullscreen(false)}
              className="mb-2 ml-auto flex items-center gap-1.5 px-3 py-1.5 bg-white text-[#171717] text-xs font-mono border border-[#DCDCDC] rounded-xs hover:bg-[#171717] hover:text-white transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              <span>Close Fullscreen (ESC)</span>
            </button>
            {sandboxPanel}
          </div>
        </div>
      )}
    </section>
  );
};

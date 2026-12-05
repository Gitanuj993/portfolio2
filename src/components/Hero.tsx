import React from 'react';
import { SiteSettings } from '../types';
import { useRouter } from '../hooks/useRouter';
import { Play, Briefcase, BookOpen, Github, Linkedin } from 'lucide-react';

interface HeroProps {
  settings: SiteSettings;
}

export const Hero: React.FC<HeroProps> = ({ settings }) => {
  const { navigate, scrollToSection } = useRouter();

  return (
    <section className="pt-16 pb-20 md:pt-24 md:pb-28 border-b border-[#DCDCDC] bg-[#F4F4F2]">
      <div className="max-w-6xl mx-auto px-6">
        {/* Restrained technical status line */}
        <div className="inline-flex items-center gap-2 mb-6 text-xs font-mono text-[#555555]">
          <span className="w-2 h-2 rounded-full bg-[#1B4332]" aria-hidden="true" />
          <span>{settings.statusTicker}</span>
        </div>

        {/* Primary Role & Headline */}
        <div className="max-w-3xl">
          <p className="text-xs uppercase tracking-widest text-[#666666] font-semibold mb-3">
            {settings.role}
          </p>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-[#171717] leading-[1.15] mb-6 text-balance">
            {settings.headline}
          </h1>

          <p className="text-base sm:text-lg text-[#555555] leading-relaxed mb-8 max-w-2xl">
            {settings.bioShort}
          </p>

          {/* Demonstration Channel Action Switcher */}
          <div className="flex flex-wrap items-center gap-3 mb-10">
            <button
              onClick={() => scrollToSection('demonstrations')}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#171717] hover:bg-[#1B4332] rounded-xs transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Test Live Demos</span>
            </button>

            <button
              onClick={() => scrollToSection('hire-me')}
              className="px-4 py-2.5 text-sm font-medium text-[#171717] bg-white border border-[#DCDCDC] hover:border-[#171717] rounded-xs transition-colors flex items-center gap-2 shadow-2xs whitespace-nowrap"
            >
              <Briefcase className="w-3.5 h-3.5 text-[#666666]" />
              <span>Hire Me</span>
            </button>

            <button
              onClick={() => navigate('/blog')}
              className="px-4 py-2.5 text-sm font-medium text-[#555555] hover:text-[#171717] rounded-xs transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Technical Writing</span>
            </button>
          </div>

          {/* Proof-of-Work Quick Metrics Strip (Tabular Figures) */}
          <div className="pt-6 border-t border-[#E5E5E0] flex flex-wrap items-center gap-x-8 gap-y-3 text-xs text-[#666666]">
            <div className="font-mono">
              <span className="text-[#171717] font-semibold tabular-nums">3</span> Featured Projects
            </div>
            <div className="font-mono">
              <span className="text-[#171717] font-semibold">Backend &amp; Full-Stack</span> Focus
            </div>
            <div className="font-mono">
              <span className="text-[#171717] font-semibold">SWE / SDE</span> Internships &amp; Roles
            </div>

            <div className="flex items-center gap-4 sm:ml-auto">
              <a
                href={settings.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#171717] transition-colors"
              >
                <Github className="w-3.5 h-3.5" />
                <span>GitHub</span>
              </a>
              <a
                href={settings.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#171717] transition-colors"
              >
                <Linkedin className="w-3.5 h-3.5" />
                <span>LinkedIn</span>
              </a>
              <span className="font-mono text-[11px] text-[#666666] hidden sm:inline">
                {settings.location}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

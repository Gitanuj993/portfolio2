import React, { useState } from 'react';
import { useRouter } from '../hooks/useRouter';
import { SiteSettings } from '../types';
import { Menu, X, Github, Linkedin, Terminal } from 'lucide-react';

interface NavbarProps {
  settings: SiteSettings;
  onOpenTerminal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ settings, onOpenTerminal }) => {
  const { path, navigate, scrollToSection } = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    target: string,
    isHash: boolean
  ) => {
    e.preventDefault();
    if (isHash) {
      scrollToSection(target);
    } else {
      navigate(target);
    }
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#F4F4F2]/95 backdrop-blur-sm border-b border-[#DCDCDC] transition-all">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Single Text Wordmark */}
          <a
            href="/"
            onClick={(e) => handleNavClick(e, '/', false)}
            className="text-base font-semibold tracking-tight text-[#171717] hover:text-[#1B4332] transition-colors whitespace-nowrap shrink-0"
          >
            {settings.name}
          </a>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-[#666666]">
            <a
              href="/demonstrations"
              onClick={(e) => handleNavClick(e, '/demonstrations', false)}
              className={`hover:text-[#171717] transition-colors whitespace-nowrap ${
                path === '/demonstrations' ? 'text-[#171717] font-semibold' : ''
              }`}
            >
              Live Demos
            </a>
            <a
              href="#projects"
              onClick={(e) => handleNavClick(e, 'projects', true)}
              className="hover:text-[#171717] transition-colors whitespace-nowrap"
            >
              Projects
            </a>
            <a
              href="/blog"
              onClick={(e) => handleNavClick(e, '/blog', false)}
              className={`hover:text-[#171717] transition-colors whitespace-nowrap ${
                path.startsWith('/blog') ? 'text-[#171717] font-semibold' : ''
              }`}
            >
              Writing
            </a>
            <a
              href="/hire-me"
              onClick={(e) => handleNavClick(e, '/hire-me', false)}
              className={`hover:text-[#171717] transition-colors whitespace-nowrap ${
                path === '/hire-me' || path === '/opportunities' ? 'text-[#171717] font-semibold' : ''
              }`}
            >
              Hire Me
            </a>
          </nav>

          {/* Zone 3: 1-2 Primary Actions */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            {onOpenTerminal && (
              <button
                type="button"
                onClick={onOpenTerminal}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-mono text-[#555555] hover:text-[#171717] bg-white border border-[#DCDCDC] hover:border-[#171717] rounded-xs transition-colors whitespace-nowrap"
                title="Open Interactive Terminal Mode (⌘K)"
                aria-label="Open Terminal Mode"
              >
                <Terminal className="w-3.5 h-3.5 text-[#1B4332]" />
                <span>CLI</span>
              </button>
            )}

            <a
              href={settings.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="text-[#666666] hover:text-[#171717] transition-colors p-1.5"
              aria-label="GitHub Profile"
            >
              <Github className="w-4 h-4" />
            </a>

            <button
              onClick={() => navigate('/contact')}
              className="px-4 py-2 text-xs font-medium text-white bg-[#171717] hover:bg-[#1B4332] rounded-xs transition-colors whitespace-nowrap shrink-0"
            >
              Start Conversation
            </button>
          </div>

          {/* Mobile Hamburger Toggle */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-[#171717] hover:text-[#1B4332] transition-colors"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-16 z-30 bg-[#F4F4F2] md:hidden border-b border-[#DCDCDC] overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="max-w-md mx-auto px-6 py-8 flex flex-col gap-6">
            <div className="flex flex-col gap-3.5 text-base font-medium text-[#171717]">
              <a
                href="/"
                onClick={(e) => handleNavClick(e, '/', false)}
                className="py-1.5 border-b border-[#E5E5E0] hover:text-[#1B4332]"
              >
                Home Overview
              </a>
              <a
                href="/demonstrations"
                onClick={(e) => handleNavClick(e, '/demonstrations', false)}
                className="py-1.5 border-b border-[#E5E5E0] hover:text-[#1B4332]"
              >
                Interactive Demonstration Lab
              </a>
              <a
                href="#projects"
                onClick={(e) => handleNavClick(e, 'projects', true)}
                className="py-1.5 border-b border-[#E5E5E0] hover:text-[#1B4332]"
              >
                Selected Projects
              </a>
              <a
                href="/hire-me"
                onClick={(e) => handleNavClick(e, '/hire-me', false)}
                className="py-1.5 border-b border-[#E5E5E0] hover:text-[#1B4332]"
              >
                Hire Me &amp; Resume
              </a>
              <a
                href="/blog"
                onClick={(e) => handleNavClick(e, '/blog', false)}
                className="py-1.5 border-b border-[#E5E5E0] hover:text-[#1B4332]"
              >
                Technical Writing
              </a>
              <a
                href="#about"
                onClick={(e) => handleNavClick(e, 'about', true)}
                className="py-1.5 border-b border-[#E5E5E0] hover:text-[#1B4332]"
              >
                About &amp; Experience
              </a>
              <a
                href="#contact"
                onClick={(e) => handleNavClick(e, 'contact', true)}
                className="py-1.5 border-b border-[#E5E5E0] hover:text-[#1B4332]"
              >
                Direct Contact
              </a>
            </div>

            <div className="pt-2 flex flex-col gap-3">
              {onOpenTerminal && (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenTerminal();
                  }}
                  className="w-full py-2 px-4 text-xs font-mono font-medium text-[#171717] bg-white border border-[#DCDCDC] hover:border-[#171717] rounded-xs transition-colors flex items-center justify-center gap-2"
                >
                  <Terminal className="w-3.5 h-3.5 text-[#1B4332]" />
                  <span>Open Terminal Mode</span>
                </button>
              )}

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/contact');
                }}
                className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#171717] hover:bg-[#1B4332] rounded-xs transition-colors text-center"
              >
                Start Conversation
              </button>

              <div className="grid grid-cols-2 gap-2 pt-1 text-center text-xs text-[#666666]">
                <a
                  href={settings.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 border border-[#DCDCDC] bg-white rounded-xs hover:text-[#171717] flex items-center justify-center gap-1.5"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>GitHub</span>
                </a>
                <a
                  href={settings.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 border border-[#DCDCDC] bg-white rounded-xs hover:text-[#171717] flex items-center justify-center gap-1.5"
                >
                  <Linkedin className="w-3.5 h-3.5" />
                  <span>LinkedIn</span>
                </a>
              </div>

              <div className="pt-3 text-center">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('/admin');
                  }}
                  className="text-xs text-[#888888] hover:text-[#171717] underline underline-offset-4"
                >
                  Admin Console
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

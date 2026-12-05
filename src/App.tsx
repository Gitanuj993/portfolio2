import React, { useState, useEffect } from 'react';
import { RouterProvider, useRouter } from './hooks/useRouter';
import { ToastProvider } from './hooks/useToast';
import {
  SiteSettings,
  BlogPost,
  Project,
  Experience as ExperienceType,
  ServiceOffering,
} from './types';
import { api } from './services/api';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { DemonstrationLab } from './components/demos/DemonstrationLab';
import { Projects } from './components/Projects';
import { FeaturedBlog } from './components/FeaturedBlog';
import { OpportunityPortal } from './components/OpportunityPortal';
import { About } from './components/About';
import { Experience } from './components/Experience';
import { Skills } from './components/Skills';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { BlogPage } from './pages/BlogPage';
import { BlogArticlePage } from './pages/BlogArticlePage';
import { AdminDashboard } from './pages/AdminDashboard';
import { TerminalMode } from './components/TerminalMode';
import { ErrorBoundary } from './components/ErrorBoundary';
import { INITIAL_SETTINGS } from './data/seedData';

const MainContent: React.FC = () => {
  const { path, params, navigate, scrollToSection } = useRouter();
  const [settings, setSettings] = useState<SiteSettings>(INITIAL_SETTINGS);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [experiences, setExperiences] = useState<ExperienceType[]>([]);
  const [services, setServices] = useState<ServiceOffering[]>([]);

  const [activeDemoSlug, setActiveDemoSlug] = useState<string>('ecommerce-catalog');
  const [preselectedService, setPreselectedService] = useState<ServiceOffering | null>(null);
  const [terminalOpen, setTerminalOpen] = useState<boolean>(false);

  const refreshSiteData = async () => {
    try {
      const [sData, pList, projList, expList, srvList] = await Promise.all([
        api.getSettings(),
        api.getPosts(),
        api.getProjects(),
        api.getExperiences(),
        api.getServices(),
      ]);
      setSettings(sData);
      setPosts(pList);
      setProjects(projList);
      setExperiences(expList);
      setServices(srvList);
    } catch (err) {
      console.error('Failed to load portfolio state', err);
    }
  };

  useEffect(() => {
    refreshSiteData();
  }, [path]);

  useEffect(() => {
    const handleGlobalShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setTerminalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalShortcut);
    return () => window.removeEventListener('keydown', handleGlobalShortcut);
  }, []);

  const handleLaunchDemo = (demoSlug: string) => {
    setActiveDemoSlug(demoSlug);
    if (path === '/demonstrations' || path === '/') {
      scrollToSection('demonstrations');
    } else {
      navigate('/demonstrations');
    }
  };

  const handleScopeService = (service: ServiceOffering) => {
    setPreselectedService(service);
    if (path === '/hire-me' || path === '/opportunities' || path === '/') {
      scrollToSection('hire-me');
    } else {
      navigate('/hire-me');
    }
  };

  const handleScopeByServiceId = (serviceId?: string) => {
    if (serviceId) {
      const found = services.find((s) => s.id === serviceId);
      if (found) setPreselectedService(found);
    }
    if (path === '/hire-me' || path === '/opportunities' || path === '/') {
      scrollToSection('hire-me');
    } else {
      navigate('/hire-me');
    }
  };

  // Route: Admin Console
  if (path === '/admin') {
    return <AdminDashboard />;
  }

  const terminalOverlay = (
    <TerminalMode
      isOpen={terminalOpen}
      onClose={() => setTerminalOpen(false)}
      onLaunchDemo={handleLaunchDemo}
    />
  );

  // Route: Single Blog Article
  if (path === '/blog/:slug') {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar settings={settings} onOpenTerminal={() => setTerminalOpen(true)} />
        <main className="flex-1">
          <BlogArticlePage
            slug={params.slug}
            onLaunchDemo={handleLaunchDemo}
            onScopeService={handleScopeService}
          />
        </main>
        <Footer settings={settings} posts={posts} projects={projects} />
        {terminalOverlay}
      </div>
    );
  }

  // Route: Full Blog Archive
  if (path === '/blog') {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar settings={settings} onOpenTerminal={() => setTerminalOpen(true)} />
        <main className="flex-1">
          <BlogPage />
        </main>
        <Footer settings={settings} posts={posts} projects={projects} />
        {terminalOverlay}
      </div>
    );
  }

  // Route: Dedicated Interactive Demonstration Lab Page
  if (path === '/demonstrations') {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar settings={settings} onOpenTerminal={() => setTerminalOpen(true)} />
        <main className="flex-1">
          <DemonstrationLab
            activeSlug={activeDemoSlug}
            onSelectDemo={setActiveDemoSlug}
            onScopeService={handleScopeByServiceId}
          />
          <Projects initialProjects={projects} onLaunchDemo={handleLaunchDemo} />
        </main>
        <Footer settings={settings} posts={posts} projects={projects} />
        {terminalOverlay}
      </div>
    );
  }

  // Route: Dedicated Hire Me & Resume Page
  if (path === '/hire-me' || path === '/opportunities') {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar settings={settings} onOpenTerminal={() => setTerminalOpen(true)} />
        <main className="flex-1">
          <OpportunityPortal settings={settings} preselectedService={preselectedService} />
          <Contact settings={settings} />
        </main>
        <Footer settings={settings} posts={posts} projects={projects} />
        {terminalOverlay}
      </div>
    );
  }

  // Route: Dedicated Direct Contact Page
  if (path === '/contact') {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar settings={settings} onOpenTerminal={() => setTerminalOpen(true)} />
        <main className="flex-1">
          <Contact settings={settings} />
        </main>
        <Footer settings={settings} posts={posts} projects={projects} />
        {terminalOverlay}
      </div>
    );
  }

  // Default Route: Full V2 Demonstration Channel Homepage
  return (
    <div className="flex flex-col min-h-screen selection:bg-[#1B4332] selection:text-white">
      <Navbar settings={settings} onOpenTerminal={() => setTerminalOpen(true)} />
      <main className="flex-1">
        <Hero settings={settings} />
        <DemonstrationLab
          activeSlug={activeDemoSlug}
          onSelectDemo={setActiveDemoSlug}
          onScopeService={handleScopeByServiceId}
        />
        <Projects initialProjects={projects} onLaunchDemo={handleLaunchDemo} />
        <FeaturedBlog initialPosts={posts} />
        <OpportunityPortal settings={settings} preselectedService={preselectedService} />
        <About settings={settings} />
        <Experience initialExperiences={experiences} />
        <Skills />
        <Contact settings={settings} />
      </main>
      <Footer settings={settings} posts={posts} projects={projects} />
      {terminalOverlay}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <RouterProvider>
        <ToastProvider>
          <MainContent />
        </ToastProvider>
      </RouterProvider>
    </ErrorBoundary>
  );
}

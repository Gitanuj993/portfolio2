import React, { useState, useEffect } from 'react';
import {
  BlogPost,
  Experience,
  Project,
  SiteSettings,
  AdminUser,
  ServiceOffering,
  InteractiveDemoConfig,
  OpportunityLead,
  CaseStudy,
  NewsletterSubscriber,
} from '../types';
import { api } from '../services/api';
import { useRouter } from '../hooks/useRouter';
import { useToast } from '../hooks/useToast';
import {
  Lock,
  LogOut,
  ArrowLeft,
  Plus,
  Edit2,
  Trash2,
  Eye,
  FileText,
  Briefcase,
  Settings,
  BarChart3,
  RefreshCw,
  Layers,
  AlertTriangle,
  EyeOff,
  Save,
  X,
  Inbox,
  Terminal,
  Wrench,
} from 'lucide-react';

type AdminTab =
  | 'overview'
  | 'leads'
  | 'services'
  | 'posts'
  | 'projects'
  | 'experience'
  | 'settings';

export const AdminDashboard: React.FC = () => {
  const { navigate } = useRouter();
  const { toast } = useToast();

  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Auth UI state
  const [loginLoading, setLoginLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Data states
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [services, setServices] = useState<ServiceOffering[]>([]);
  const [demos, setDemos] = useState<InteractiveDemoConfig[]>([]);
  const [leads, setLeads] = useState<OpportunityLead[]>([]);
  const [caseStudies, setCaseStudies] = useState<CaseStudy[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  // Leads filter & detail state
  const [leadTrackFilter, setLeadTrackFilter] = useState<string>('all');
  const [selectedLead, setSelectedLead] = useState<OpportunityLead | null>(null);

  // Service Editor modal
  const [isEditingService, setIsEditingService] = useState(false);
  const [editingService, setEditingService] = useState<Partial<ServiceOffering>>({});

  // Demo Telemetry Editor modal
  const [isEditingDemo, setIsEditingDemo] = useState(false);
  const [editingDemo, setEditingDemo] = useState<InteractiveDemoConfig | null>(null);

  // Case Study Editor modal
  const [isEditingCaseStudy, setIsEditingCaseStudy] = useState(false);
  const [editingCaseStudy, setEditingCaseStudy] = useState<CaseStudy | null>(null);

  // Post Editor modal state
  const [isEditingPost, setIsEditingPost] = useState(false);
  const [editingPost, setEditingPost] = useState<Partial<BlogPost>>({});
  const [postPreviewMode, setPostPreviewMode] = useState(false);

  // Project Editor modal state
  const [isEditingProject, setIsEditingProject] = useState(false);
  const [editingProject, setEditingProject] = useState<Partial<Project>>({});

  // Experience Editor modal state
  const [isEditingExp, setIsEditingExp] = useState(false);
  const [editingExp, setEditingExp] = useState<Partial<Experience>>({});

  // Delete confirmation modal state
  const [deleteModal, setDeleteModal] = useState<{
    open: boolean;
    type: 'post' | 'project' | 'experience' | 'service' | 'lead' | null;
    id: string;
    title: string;
  }>({ open: false, type: null, id: '', title: '' });

  useEffect(() => {
    const unsubscribe = api.subscribeToAuthState(async (currentUser) => {
      setUser(currentUser);
      setLoading(false);
      if (currentUser) {
        try {
          await api.ensureFirestoreSeeded();
          await loadData();
        } catch (err) {
          console.error('Failed to sync admin Firestore data', err);
          toast('Failed to sync admin Firestore data.', 'error');
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const loadData = async () => {
    const [pList, projList, expList, sData, srvList, dList, lList, csList, subList] =
      await Promise.all([
        api.getPosts({ includeDrafts: true }),
        api.getProjects(),
        api.getExperiences(),
        api.getSettings(),
        api.getServices(),
        api.getDemos(true),
        api.getLeads(),
        api.getCaseStudies(),
        api.getSubscribers(),
      ]);
    setPosts(pList);
    setProjects(projList);
    setExperiences(expList);
    setSettings(sData);
    setServices(srvList);
    setDemos(dList);
    setLeads(lList);
    setCaseStudies(csList);
    setSubscribers(subList);
  };

  const handleGoogleSignIn = async () => {
    setLoginLoading(true);
    setAuthError(null);
    try {
      const signedInUser = await api.signInWithGoogle();
      setUser(signedInUser);
      await api.ensureFirestoreSeeded();
      await loadData();
      toast('Authenticated with verified Google Admin session', 'success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Authentication failed or cancelled.';
      setAuthError(msg);
      toast(msg, 'error');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    toast('Signed out of Admin Console', 'info');
  };

  // --- Lead CRM Operations ---
  const handleLeadStatusChange = async (id: string, status: OpportunityLead['status']) => {
    await api.updateLead(id, { status });
    toast(`Lead status updated to "${status}"`, 'success');
    loadData();
  };

  const handleSaveLeadNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead) return;
    await api.updateLead(selectedLead.id, {
      notes: selectedLead.notes,
      status: selectedLead.status,
    });
    toast('Lead CRM notes saved', 'success');
    setSelectedLead(null);
    loadData();
  };

  // --- Service & Demo Operations ---
  const handleOpenNewService = () => {
    setEditingService({
      title: '',
      slug: '',
      shortDescription: '',
      detailedScope: ['End-to-end architecture & implementation'],
      deliverables: ['Production repository & CI/CD'],
      technologies: ['TypeScript', 'React', 'PostgreSQL'],
      idealFor: 'Product teams & startups',
      typicalTimeline: '2 – 4 Weeks',
      startingPriceIndicator: '$5,000 – $12,000',
      order: services.length + 1,
    });
    setIsEditingService(true);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService.title || !editingService.slug) {
      toast('Service title and slug are required.', 'error');
      return;
    }
    if (editingService.id) {
      await api.updateService(editingService.id, editingService);
      toast('Service offering updated', 'success');
    } else {
      await api.createService(editingService as Omit<ServiceOffering, 'id'>);
      toast('Service offering created', 'success');
    }
    setIsEditingService(false);
    loadData();
  };

  const handleToggleDemoEnabled = async (demo: InteractiveDemoConfig) => {
    await api.updateDemo(demo.id, { enabled: !demo.enabled });
    toast(`${demo.title} ${!demo.enabled ? 'enabled' : 'hidden'} in Demonstration Lab`, 'info');
    loadData();
  };

  const handleSaveDemo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDemo) return;
    await api.updateDemo(editingDemo.id, {
      title: editingDemo.title,
      subtitle: editingDemo.subtitle,
      telemetryPoints: editingDemo.telemetryPoints,
    });
    toast(`Updated telemetry benchmarks for ${editingDemo.title}`, 'success');
    setIsEditingDemo(false);
    setEditingDemo(null);
    loadData();
  };

  const handleSaveCaseStudy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCaseStudy) return;
    await api.updateCaseStudy(editingCaseStudy.id, {
      clientOrContext: editingCaseStudy.clientOrContext,
      executiveSummary: editingCaseStudy.executiveSummary,
      problemStatement: editingCaseStudy.problemStatement,
      metricsAchieved: editingCaseStudy.metricsAchieved,
      testimonial: editingCaseStudy.testimonial,
    });
    toast('Case study blueprint & telemetry updated', 'success');
    setIsEditingCaseStudy(false);
    setEditingCaseStudy(null);
    loadData();
  };

  // --- Post Operations ---
  const handleOpenNewPost = () => {
    setEditingPost({
      title: '',
      slug: '',
      category: 'Backend',
      excerpt: '',
      content: '## Introduction\n\nWrite your technical analysis here...\n\n```python\nprint("Hello World")\n```',
      tags: ['Engineering', 'Architecture'],
      status: 'draft',
      publishedAt: new Date().toISOString().split('T')[0],
      readingTime: '5 min read',
      author: {
        name: settings?.name || '@Gitanuj993 | AT',
        role: settings?.role || 'Software Engineer',
      },
    });
    setPostPreviewMode(false);
    setIsEditingPost(true);
  };

  const handleEditPost = (post: BlogPost) => {
    setEditingPost({ ...post });
    setPostPreviewMode(false);
    setIsEditingPost(true);
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost.title || !editingPost.slug) {
      toast('Title and slug are required.', 'error');
      return;
    }
    if (editingPost.id) {
      await api.updatePost(editingPost.id, editingPost);
      toast('Post updated successfully', 'success');
    } else {
      await api.createPost(editingPost as Omit<BlogPost, 'id' | 'views'>);
      toast('Post created successfully', 'success');
    }
    setIsEditingPost(false);
    loadData();
  };

  const togglePostStatus = async (post: BlogPost) => {
    const newStatus = post.status === 'published' ? 'draft' : 'published';
    await api.updatePost(post.id, { status: newStatus });
    toast(`Post marked as ${newStatus}`, 'info');
    loadData();
  };

  // --- Project Operations ---
  const handleOpenNewProject = () => {
    setEditingProject({
      name: '',
      slug: '',
      category: 'Backend & Systems',
      description: '',
      problemSolved: '',
      architectureHighlights: ['High-throughput execution model'],
      technologies: ['Python', 'FastAPI'],
      githubUrl: 'https://github.com',
      liveUrl: '',
      featured: false,
      status: 'In Progress',
      year: new Date().getFullYear().toString(),
      order: projects.length + 1,
    });
    setIsEditingProject(true);
  };

  const handleEditProject = (proj: Project) => {
    setEditingProject({ ...proj });
    setIsEditingProject(true);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject.name || !editingProject.slug) {
      toast('Project name and slug are required.', 'error');
      return;
    }
    if (editingProject.id) {
      await api.updateProject(editingProject.id, editingProject);
      toast('Project updated', 'success');
    } else {
      await api.createProject(editingProject as Omit<Project, 'id'>);
      toast('Project created', 'success');
    }
    setIsEditingProject(false);
    loadData();
  };

  // --- Experience Operations ---
  const handleOpenNewExp = () => {
    setEditingExp({
      organization: '',
      role: '',
      location: 'Remote',
      duration: '2025 — Present',
      startDate: '2025',
      endDate: 'Present',
      description: '',
      responsibilities: ['Architected backend services'],
      achievements: ['Increased throughput by 40%'],
      technologies: ['Python', 'Go', 'Docker'],
      order: experiences.length + 1,
    });
    setIsEditingExp(true);
  };

  const handleEditExp = (exp: Experience) => {
    setEditingExp({ ...exp });
    setIsEditingExp(true);
  };

  const handleSaveExp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExp.organization || !editingExp.role) {
      toast('Organization and role are required.', 'error');
      return;
    }
    if (editingExp.id) {
      await api.updateExperience(editingExp.id, editingExp);
      toast('Experience entry updated', 'success');
    } else {
      await api.createExperience(editingExp as Omit<Experience, 'id'>);
      toast('Experience entry created', 'success');
    }
    setIsEditingExp(false);
    loadData();
  };

  // --- Deletion Execution ---
  const confirmDelete = async () => {
    const { type, id } = deleteModal;
    if (!type || !id) return;

    if (type === 'post') await api.deletePost(id);
    else if (type === 'project') await api.deleteProject(id);
    else if (type === 'experience') await api.deleteExperience(id);
    else if (type === 'service') await api.deleteService(id);
    else if (type === 'lead') await api.deleteLead(id);

    toast('Item removed successfully', 'info');
    setDeleteModal({ open: false, type: null, id: '', title: '' });
    loadData();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    await api.updateSettings(settings);
    toast('Site configuration updated across portfolio', 'success');
  };

  const handleResetData = async () => {
    if (window.confirm('Reset all V2 data (leads, services, demos, posts, projects) to defaults?')) {
      try {
        await api.resetDatabase();
        toast('Database reset to initial V2 seed state', 'info');
        await loadData();
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to reset Firestore database.';
        toast(msg, 'error');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F4F2] flex items-center justify-center font-mono text-xs text-[#666666]">
        Verifying administrative session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F4F4F2] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md px-6">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-mono text-[#666666] hover:text-[#171717] mb-6 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Portfolio</span>
          </button>

          <div className="w-10 h-10 rounded-sm bg-[#171717] text-white flex items-center justify-center mb-4">
            <Lock className="w-5 h-5" />
          </div>

          <h2 className="text-2xl font-semibold tracking-tight text-[#171717]">
            Admin Console V2
          </h2>
          <p className="mt-1 text-xs text-[#666666]">
            Authenticate to manage inbound opportunity leads, services, demos, and publications.
          </p>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-6">
          <div className="bg-white py-8 px-6 border border-[#DCDCDC] shadow-2xs rounded-sm sm:px-10 space-y-5">
            <div className="space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#1B4332] font-semibold block">
                Firebase Auth &middot; Verified Admin Access
              </span>
              <p className="text-xs text-[#555555] leading-relaxed">
                Sign in with your authorized Google account to manage leads, services, live sandbox telemetry, and Firestore-backed content.
              </p>
            </div>

            {authError && (
              <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-800 rounded-xs leading-relaxed">
                {authError}
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loginLoading}
              className="w-full py-2.5 px-4 text-xs font-medium text-white bg-[#171717] hover:bg-[#1B4332] rounded-xs transition-colors disabled:opacity-50 flex items-center justify-center gap-2.5"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              <span>{loginLoading ? 'Verifying Google Session...' : 'Sign in with Google'}</span>
            </button>

            <div className="pt-4 border-t border-[#F0F0EE] text-[11px] font-mono text-[#777777]">
              Protected by Firebase Authentication &amp; Firestore Security Rules.
            </div>
          </div>
        </div>
      </div>
    );
  }

  const totalViews = posts.reduce((acc, p) => acc + (p.views || 0), 0);
  const newLeadsCount = leads.filter((l) => l.status === 'new').length;
  const filteredLeads =
    leadTrackFilter === 'all'
      ? leads
      : leads.filter((l) => l.engagementType === leadTrackFilter);

  return (
    <div className="min-h-screen bg-[#F4F4F2] flex flex-col">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#DCDCDC] px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-1.5 text-xs text-[#666666] hover:text-[#171717] transition-colors font-mono"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Live Site</span>
          </button>
          <div className="h-4 w-[1px] bg-[#DCDCDC]" />
          <span className="font-semibold text-xs text-[#171717] uppercase tracking-wider font-mono">
            Business &amp; Showcase Console
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-[#666666] hidden sm:inline">{user.email}</span>
          <button
            onClick={handleLogout}
            className="p-1.5 text-[#666666] hover:text-[#171717] transition-colors flex items-center gap-1 text-xs"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto w-full px-6 py-8 flex-1">
        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-[#DCDCDC] pb-4 mb-8 overflow-x-auto">
          {[
            { id: 'overview' as const, label: 'Overview', icon: BarChart3 },
            { id: 'leads' as const, label: `Hiring & Inquiries (${leads.length})`, icon: Inbox },
            { id: 'services' as const, label: `Demos & Tracks (${services.length})`, icon: Wrench },
            { id: 'posts' as const, label: `Articles (${posts.length})`, icon: FileText },
            { id: 'projects' as const, label: `Case Studies (${projects.length})`, icon: Layers },
            { id: 'experience' as const, label: `Experience (${experiences.length})`, icon: Briefcase },
            { id: 'settings' as const, label: 'Settings', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-xs transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-[#171717] text-white'
                    : 'text-[#666666] hover:text-[#171717] hover:bg-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* --- TAB 1: OVERVIEW --- */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white border border-[#DCDCDC] p-5 rounded-sm">
                <span className="text-[11px] font-mono uppercase text-[#666666] block mb-1">
                  Inbound Inquiries
                </span>
                <div className="text-2xl font-semibold text-[#171717] tabular-nums">
                  {leads.length}
                </div>
                <div className="text-[11px] text-[#1B4332] font-mono mt-1">
                  {newLeadsCount} unread new
                </div>
              </div>

              <div className="bg-white border border-[#DCDCDC] p-5 rounded-sm">
                <span className="text-[11px] font-mono uppercase text-[#666666] block mb-1">
                  Focus Tracks
                </span>
                <div className="text-2xl font-semibold text-[#171717] tabular-nums">
                  {services.length}
                </div>
                <div className="text-[11px] text-[#888888] mt-1">
                  {demos.filter((d) => d.enabled).length} live sandboxes active
                </div>
              </div>

              <div className="bg-white border border-[#DCDCDC] p-5 rounded-sm">
                <span className="text-[11px] font-mono uppercase text-[#666666] block mb-1">
                  Published Articles
                </span>
                <div className="text-2xl font-semibold text-[#171717] tabular-nums">
                  {posts.filter((p) => p.status === 'published').length}
                </div>
                <div className="text-[11px] text-[#888888] mt-1">
                  {totalViews.toLocaleString()} cumulative reads
                </div>
              </div>

              <div className="bg-white border border-[#DCDCDC] p-5 rounded-sm">
                <span className="text-[11px] font-mono uppercase text-[#666666] block mb-1">
                  Case Studies
                </span>
                <div className="text-2xl font-semibold text-[#171717] tabular-nums">
                  {projects.length}
                </div>
                <div className="text-[11px] text-[#888888] mt-1">
                  {projects.filter((p) => p.featured).length} featured
                </div>
              </div>
            </div>

            {/* Lead Funnel Analytics & Subscribers */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Funnel Breakdown by Track & Stage */}
              <div className="lg:col-span-7 bg-white border border-[#DCDCDC] p-6 rounded-sm space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#171717]">
                    Opportunity Funnel Analytics
                  </h3>
                  <span className="font-mono text-[11px] text-[#666666] tabular-nums">
                    {leads.length} Total Inquiries
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { key: 'freelance', label: 'Freelance' },
                    { key: 'consulting', label: 'Consulting' },
                    { key: 'fulltime', label: 'Full-Time' },
                    { key: 'speaking', label: 'Speaking' },
                  ].map((track) => {
                    const count = leads.filter((l) => l.engagementType === track.key).length;
                    const pct = leads.length ? Math.round((count / leads.length) * 100) : 0;
                    return (
                      <div key={track.key} className="p-3 bg-[#F9F9F8] border border-[#E5E5E0]">
                        <div className="font-mono text-[10px] uppercase text-[#666666]">
                          {track.label}
                        </div>
                        <div className="text-lg font-semibold text-[#171717] tabular-nums mt-0.5">
                          {count}
                        </div>
                        <div className="font-mono text-[10px] text-[#1B4332] tabular-nums">
                          {pct}% share
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-[#F0F0EE] flex flex-wrap items-center gap-4 text-xs font-mono text-[#555555]">
                  <span>New: <strong className="text-[#171717] tabular-nums">{leads.filter((l) => l.status === 'new').length}</strong></span>
                  <span>Contacted: <strong className="text-[#171717] tabular-nums">{leads.filter((l) => l.status === 'contacted').length}</strong></span>
                  <span>Scoping: <strong className="text-[#171717] tabular-nums">{leads.filter((l) => l.status === 'scoping').length}</strong></span>
                  <span>Won: <strong className="text-[#1B4332] tabular-nums">{leads.filter((l) => l.status === 'won').length}</strong></span>
                </div>
              </div>

              {/* Technical Dispatch Subscribers */}
              <div className="lg:col-span-5 bg-white border border-[#DCDCDC] p-6 rounded-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#171717]">
                    Technical Dispatch Subscribers
                  </h3>
                  <span className="font-mono text-[11px] text-[#1B4332] font-semibold tabular-nums">
                    {subscribers.length} Active
                  </span>
                </div>

                {subscribers.length === 0 ? (
                  <p className="text-xs text-[#666666] py-6 text-center bg-[#F9F9F8] border border-[#E5E5E0]">
                    No subscribers recorded yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[#F0F0EE] max-h-44 overflow-y-auto">
                    {subscribers.map((sub) => (
                      <div key={sub.id} className="py-2 flex items-center justify-between text-xs">
                        <span className="font-mono text-[#171717] truncate">{sub.email}</span>
                        <span className="font-mono text-[10px] text-[#666666] shrink-0 ml-2">
                          {sub.source}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Recent Leads Preview */}
            <div className="bg-white border border-[#DCDCDC] p-6 rounded-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#171717]">
                  Latest Inbound Opportunity Pipeline
                </h3>
                <button
                  onClick={() => setActiveTab('leads')}
                  className="text-xs font-semibold text-[#1B4332] hover:underline"
                >
                  Open Full CRM &rarr;
                </button>
              </div>
              <div className="divide-y divide-[#F0F0EE]">
                {leads.slice(0, 4).map((lead) => (
                  <div key={lead.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <span className="font-semibold text-[#171717] mr-2">{lead.clientName}</span>
                      <span className="font-mono text-[11px] text-[#666666]">
                        {lead.engagementType.toUpperCase()} &middot; {lead.serviceInterest}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[11px] text-[#171717] tabular-nums">
                        {lead.estimatedBudgetRange}
                      </span>
                      <span className="font-mono text-[10px] uppercase px-2 py-0.5 bg-[#F4F4F2] border border-[#DCDCDC]">
                        {lead.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* --- TAB 2: OPPORTUNITY CRM --- */}
        {activeTab === 'leads' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-[#171717]">Hiring &amp; Role Inquiries</h3>
                <p className="text-xs text-[#666666]">
                  Track internship, SDE, backend role, and engineering collaboration messages.
                </p>
              </div>

              <div className="inline-flex flex-wrap p-1 bg-white border border-[#DCDCDC] rounded-xs gap-1 self-start">
                {['all', 'fulltime', 'consulting', 'speaking'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setLeadTrackFilter(t)}
                    className={`px-3 py-1 text-xs font-mono capitalize rounded-xs transition-colors ${
                      leadTrackFilter === t
                        ? 'bg-[#171717] text-white'
                        : 'text-[#666666] hover:text-[#171717]'
                    }`}
                  >
                    {t === 'fulltime' ? 'Hiring' : t}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[#DCDCDC] rounded-sm overflow-x-auto shadow-2xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8F8F7] border-b border-[#DCDCDC] text-[#666666] font-mono text-[11px] uppercase">
                  <tr>
                    <th className="py-3 px-4">Contact &amp; Organization</th>
                    <th className="py-3 px-4">Track</th>
                    <th className="py-3 px-4">Role Type &amp; Focus</th>
                    <th className="py-3 px-4">Pipeline Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F0EE]">
                  {filteredLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-[#FAFAFA]">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#171717]">{lead.clientName}</div>
                        <div className="font-mono text-[10px] text-[#666666]">
                          {lead.clientEmail}
                          {lead.companyOrProjectName ? ` · ${lead.companyOrProjectName}` : ''}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] uppercase text-[#1B4332]">
                        {lead.engagementType}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-mono text-[11px] text-[#171717] tabular-nums">
                          {lead.estimatedBudgetRange || 'Unspecified'}
                          {lead.scheduledSlot ? (
                            <span className="text-[#1B4332] ml-2">&middot; {lead.scheduledSlot}</span>
                          ) : null}
                        </div>
                        <div className="text-[10px] text-[#666666] truncate max-w-xs">
                          {lead.serviceInterest}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={lead.status}
                          onChange={(e) =>
                            handleLeadStatusChange(
                              lead.id,
                              e.target.value as OpportunityLead['status']
                            )
                          }
                          aria-label={`Status for ${lead.clientName}`}
                          className="px-2 py-1 text-[11px] font-mono bg-[#F8F8F7] border border-[#DCDCDC] rounded-xs"
                        >
                          <option value="new">New Lead</option>
                          <option value="contacted">Contacted</option>
                          <option value="scoping">Scoping</option>
                          <option value="won">Won / Active</option>
                          <option value="closed">Closed</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => setSelectedLead({ ...lead })}
                          className="px-2 py-1 text-[11px] font-mono border border-[#DCDCDC] hover:border-[#171717] rounded-xs"
                        >
                          Brief &amp; Notes
                        </button>
                        <button
                          onClick={() =>
                            setDeleteModal({
                              open: true,
                              type: 'lead',
                              id: lead.id,
                              title: lead.clientName,
                            })
                          }
                          className="p-1 text-red-600 hover:text-red-800"
                          title="Delete lead"
                        >
                          <Trash2 className="w-3.5 h-3.5 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- TAB 3: SERVICES & DEMOS MANAGER --- */}
        {activeTab === 'services' && (
          <div className="space-y-10">
            {/* Commercial Services */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-[#171717]">Services Catalog CMS</h3>
                  <p className="text-xs text-[#666666]">
                    Edit turnkey offerings, timelines, price bands, and deliverables.
                  </p>
                </div>
                <button
                  onClick={handleOpenNewService}
                  className="px-3.5 py-2 text-xs font-medium text-white bg-[#171717] hover:bg-[#1B4332] rounded-xs flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Service</span>
                </button>
              </div>

              <div className="space-y-3">
                {services.map((srv) => (
                  <div
                    key={srv.id}
                    className="bg-white border border-[#DCDCDC] p-5 rounded-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4"
                  >
                    <div>
                      <h4 className="text-sm font-semibold text-[#171717]">{srv.title}</h4>
                      <p className="text-xs font-mono text-[#666666] mt-0.5">
                        {srv.typicalTimeline} &middot; {srv.startingPriceIndicator}
                        {srv.featuredDemoSlug ? ` · Demo: ${srv.featuredDemoSlug}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setEditingService({ ...srv });
                          setIsEditingService(true);
                        }}
                        className="px-3 py-1 text-xs border border-[#DCDCDC] hover:border-[#171717] rounded-xs"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() =>
                          setDeleteModal({
                            open: true,
                            type: 'service',
                            id: srv.id,
                            title: srv.title,
                          })
                        }
                        className="px-2.5 py-1 text-xs text-red-700 hover:bg-red-50 rounded-xs"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Demos Toggle */}
            <div className="space-y-4 pt-6 border-t border-[#DCDCDC]">
              <div>
                <h3 className="text-lg font-semibold text-[#171717] flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-[#1B4332]" />
                  <span>Interactive Demonstration Sandboxes</span>
                </h3>
                <p className="text-xs text-[#666666]">
                  Toggle visibility of live in-browser sandboxes in the Demonstration Lab.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {demos.map((demo) => (
                  <div
                    key={demo.id}
                    className="bg-white border border-[#DCDCDC] p-5 rounded-sm flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-mono mb-2">
                        <span className="text-[#666666]">{demo.demoType}</span>
                        <span className={demo.enabled ? 'text-[#1B4332] font-semibold' : 'text-[#888888]'}>
                          {demo.enabled ? 'ACTIVE' : 'HIDDEN'}
                        </span>
                      </div>
                      <h4 className="text-sm font-semibold text-[#171717] mb-1">{demo.title}</h4>
                      <p className="text-xs text-[#555555] line-clamp-2 mb-3">{demo.subtitle}</p>
                      <div className="space-y-1 pt-2 border-t border-[#F0F0EE] text-[11px] font-mono">
                        {demo.telemetryPoints.map((tp, idx) => (
                          <div key={idx} className="flex justify-between text-[#555555]">
                            <span>{tp.label}</span>
                            <span className="text-[#171717] font-semibold tabular-nums">
                              {tp.value} {tp.unit}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => {
                          setEditingDemo(JSON.parse(JSON.stringify(demo)));
                          setIsEditingDemo(true);
                        }}
                        className="py-1.5 text-xs font-medium rounded-xs border border-[#DCDCDC] bg-white hover:border-[#171717] text-[#171717] transition-colors"
                      >
                        Edit Telemetry
                      </button>
                      <button
                        onClick={() => handleToggleDemoEnabled(demo)}
                        className={`py-1.5 text-xs font-medium rounded-xs border transition-colors ${
                          demo.enabled
                            ? 'bg-[#F4F4F2] border-[#DCDCDC] text-[#171717] hover:bg-red-50'
                            : 'bg-[#171717] border-[#171717] text-white'
                        }`}
                      >
                        {demo.enabled ? 'Disable' : 'Enable'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* --- TAB 4: BLOG MANAGEMENT --- */}
        {activeTab === 'posts' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-[#171717]">Blog Management</h3>
                <p className="text-xs text-[#666666]">
                  Create, edit, draft, publish, or remove technical articles.
                </p>
              </div>
              <button
                onClick={handleOpenNewPost}
                className="px-3.5 py-2 text-xs font-medium text-white bg-[#171717] hover:bg-[#1B4332] rounded-xs flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create New Post</span>
              </button>
            </div>

            <div className="bg-white border border-[#DCDCDC] rounded-sm overflow-x-auto shadow-2xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8F8F7] border-b border-[#DCDCDC] text-[#666666] font-mono text-[11px] uppercase">
                  <tr>
                    <th className="py-3 px-4">Title &amp; Slug</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Views</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F0EE]">
                  {posts.map((post) => (
                    <tr key={post.id} className="hover:bg-[#FAFAFA]">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#171717] max-w-md truncate">
                          {post.title}
                        </div>
                        <div className="text-[10px] font-mono text-[#888888] truncate">
                          /blog/{post.slug}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#555555] font-mono text-[11px]">
                        {post.category}
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => togglePostStatus(post)}
                          className={`px-2 py-0.5 text-[10px] font-mono rounded-xs border ${
                            post.status === 'published'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {post.status}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-[#666666] font-mono text-[11px]">
                        {post.publishedAt}
                      </td>
                      <td className="py-3 px-4 text-[#666666] font-mono text-[11px] tabular-nums">
                        {post.views || 0}
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          onClick={() => navigate(`/blog/${post.slug}`)}
                          className="p-1 text-[#666666] hover:text-[#171717]"
                          title="View"
                        >
                          <Eye className="w-3.5 h-3.5 inline" />
                        </button>
                        <button
                          onClick={() => handleEditPost(post)}
                          className="p-1 text-[#666666] hover:text-[#171717]"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5 inline" />
                        </button>
                        <button
                          onClick={() =>
                            setDeleteModal({
                              open: true,
                              type: 'post',
                              id: post.id,
                              title: post.title,
                            })
                          }
                          className="p-1 text-red-600 hover:text-red-800"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- TAB 5: PROJECT MANAGEMENT --- */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-[#171717]">Case Studies &amp; Projects</h3>
                <p className="text-xs text-[#666666]">
                  Manage software projects, linked demos, and case study status.
                </p>
              </div>
              <button
                onClick={handleOpenNewProject}
                className="px-3.5 py-2 text-xs font-medium text-white bg-[#171717] hover:bg-[#1B4332] rounded-xs flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Project</span>
              </button>
            </div>

            <div className="bg-white border border-[#DCDCDC] rounded-sm overflow-x-auto shadow-2xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8F8F7] border-b border-[#DCDCDC] text-[#666666] font-mono text-[11px] uppercase">
                  <tr>
                    <th className="py-3 px-4">Name &amp; Category</th>
                    <th className="py-3 px-4">Year</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Stack</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F0EE]">
                  {projects.map((proj) => {
                    const matchedStudy = caseStudies.find((c) => c.projectId === proj.id);
                    return (
                      <tr key={proj.id} className="hover:bg-[#FAFAFA]">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#171717]">{proj.name}</div>
                          <div className="text-[10px] text-[#888888] font-mono">{proj.category}</div>
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-[#666666] tabular-nums">
                          {proj.year}
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-mono text-[10px] px-2 py-0.5 bg-[#F4F4F2] border border-[#E5E5E0]">
                            {proj.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-[10px] text-[#666666] max-w-xs truncate">
                          {proj.technologies.join(', ')}
                        </td>
                        <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                          {matchedStudy && (
                            <button
                              onClick={() => {
                                setEditingCaseStudy(JSON.parse(JSON.stringify(matchedStudy)));
                                setIsEditingCaseStudy(true);
                              }}
                              className="px-2 py-1 text-[10px] font-mono border border-[#DCDCDC] hover:border-[#1B4332] text-[#1B4332] rounded-xs"
                              title="Edit Case Study Blueprint & Telemetry"
                            >
                              Case Study
                            </button>
                          )}
                          <button
                            onClick={() => handleEditProject(proj)}
                            className="p-1 text-[#666666] hover:text-[#171717]"
                            title="Edit Project"
                          >
                            <Edit2 className="w-3.5 h-3.5 inline" />
                          </button>
                          <button
                            onClick={() =>
                              setDeleteModal({
                                open: true,
                                type: 'project',
                                id: proj.id,
                                title: proj.name,
                              })
                            }
                            className="p-1 text-red-600 hover:text-red-800"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5 inline" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- TAB 6: EXPERIENCE --- */}
        {activeTab === 'experience' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-[#171717]">Career Experience Timeline</h3>
                <p className="text-xs text-[#666666]">Add or adjust work history and research milestones.</p>
              </div>
              <button
                onClick={handleOpenNewExp}
                className="px-3.5 py-2 text-xs font-medium text-white bg-[#171717] hover:bg-[#1B4332] rounded-xs flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Milestone</span>
              </button>
            </div>

            <div className="space-y-4">
              {experiences.map((exp) => (
                <div
                  key={exp.id}
                  className="bg-white border border-[#DCDCDC] p-5 rounded-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4"
                >
                  <div>
                    <h4 className="font-semibold text-sm text-[#171717]">{exp.role}</h4>
                    <p className="text-xs text-[#555555] font-mono mt-0.5">
                      {exp.organization} &middot; {exp.location} &middot; {exp.duration}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleEditExp(exp)}
                      className="px-2.5 py-1 text-xs border border-[#DCDCDC] hover:border-[#171717] rounded-xs"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() =>
                        setDeleteModal({
                          open: true,
                          type: 'experience',
                          id: exp.id,
                          title: `${exp.role} at ${exp.organization}`,
                        })
                      }
                      className="px-2.5 py-1 text-xs text-red-600 hover:bg-red-50 rounded-xs"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* --- TAB 7: SITE SETTINGS --- */}
        {activeTab === 'settings' && settings && (
          <div className="bg-white border border-[#DCDCDC] p-6 sm:p-8 rounded-sm space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-[#171717]">Website Profile &amp; Metadata</h3>
              <p className="text-xs text-[#666666]">
                Configure developer identity, availability ticker, social links, and SEO tags.
              </p>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-[#555555] mb-1">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={settings.name}
                    onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-[#FDFDFD] border border-[#DCDCDC] rounded-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-[#555555] mb-1">
                    Availability Status Line
                  </label>
                  <input
                    type="text"
                    value={settings.statusTicker}
                    onChange={(e) => setSettings({ ...settings, statusTicker: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-[#FDFDFD] border border-[#DCDCDC] rounded-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-[#555555] mb-1">
                  Hero Headline
                </label>
                <input
                  type="text"
                  value={settings.headline}
                  onChange={(e) => setSettings({ ...settings, headline: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-[#FDFDFD] border border-[#DCDCDC] rounded-xs"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#F0F0EE]">
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-medium text-white bg-[#171717] hover:bg-[#1B4332] rounded-xs flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Settings</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetData}
                  className="px-3.5 py-2 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xs flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reset V2 Seed Data</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* --- LEAD DETAIL & CRM NOTES MODAL --- */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white border border-[#DCDCDC] w-full max-w-xl p-6 rounded-sm shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#F0F0EE] pb-3">
              <div>
                <span className="font-mono text-[10px] uppercase text-[#1B4332] font-semibold">
                  {selectedLead.engagementType} Lead
                </span>
                <h3 className="text-base font-semibold text-[#171717]">{selectedLead.clientName}</h3>
              </div>
              <button onClick={() => setSelectedLead(null)} className="text-[#666666] hover:text-[#171717]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs space-y-2 bg-[#F8F8F7] p-4 border border-[#E5E5E0]">
              <div><strong>Email:</strong> {selectedLead.clientEmail}</div>
              <div><strong>Service / Role:</strong> {selectedLead.serviceInterest}</div>
              <div>
                <strong>Budget / Scope:</strong> {selectedLead.estimatedBudgetRange} &middot;{' '}
                {selectedLead.desiredTimeline}
              </div>
              {selectedLead.scheduledSlot && (
                <div className="text-[#1B4332] font-mono">
                  <strong>Requested Call Slot:</strong> {selectedLead.scheduledSlot}
                </div>
              )}
              <div className="pt-2 border-t border-[#E5E5E0] text-[#333333] leading-relaxed">
                {selectedLead.projectDescription}
              </div>
            </div>

            <form onSubmit={handleSaveLeadNotes} className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono uppercase text-[#555555] mb-1">
                  Internal CRM Notes
                </label>
                <textarea
                  rows={3}
                  value={selectedLead.notes || ''}
                  onChange={(e) => setSelectedLead({ ...selectedLead, notes: e.target.value })}
                  placeholder="Call notes, next follow-up date..."
                  className="w-full p-2.5 text-xs border border-[#DCDCDC] rounded-xs"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedLead(null)}
                  className="px-3 py-1.5 text-xs text-[#666666]"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-medium bg-[#171717] text-white rounded-xs"
                >
                  Save Notes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- SERVICE EDITOR MODAL --- */}
      {isEditingService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white border border-[#DCDCDC] w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl rounded-sm">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#DCDCDC]">
              <h3 className="font-semibold text-sm text-[#171717]">
                {editingService.id ? 'Edit Service Offering' : 'Create Service Offering'}
              </h3>
              <button onClick={() => setIsEditingService(false)} className="text-[#666666]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveService} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-[#555555] mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    value={editingService.title || ''}
                    onChange={(e) => {
                      const title = e.target.value;
                      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                      setEditingService((prev) => ({ ...prev, title, slug: prev.slug || slug }));
                    }}
                    className="w-full px-3 py-2 text-xs border border-[#DCDCDC] rounded-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-[#555555] mb-1">Slug *</label>
                  <input
                    type="text"
                    required
                    value={editingService.slug || ''}
                    onChange={(e) => setEditingService({ ...editingService, slug: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-mono border border-[#DCDCDC] rounded-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-[#555555] mb-1">Timeline</label>
                  <input
                    type="text"
                    value={editingService.typicalTimeline || ''}
                    onChange={(e) => setEditingService({ ...editingService, typicalTimeline: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#DCDCDC] rounded-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-[#555555] mb-1">Price Indicator</label>
                  <input
                    type="text"
                    value={editingService.startingPriceIndicator || ''}
                    onChange={(e) => setEditingService({ ...editingService, startingPriceIndicator: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#DCDCDC] rounded-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-[#555555] mb-1">Short Description</label>
                <textarea
                  rows={2}
                  value={editingService.shortDescription || ''}
                  onChange={(e) => setEditingService({ ...editingService, shortDescription: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#DCDCDC] rounded-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-[#555555] mb-1">
                  Deliverables (one per line)
                </label>
                <textarea
                  rows={3}
                  value={editingService.deliverables?.join('\n') || ''}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      deliverables: e.target.value.split('\n').filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-2 text-xs font-mono border border-[#DCDCDC] rounded-xs"
                />
              </div>

              <div className="pt-4 border-t border-[#F0F0EE] flex justify-end gap-3">
                <button type="button" onClick={() => setIsEditingService(false)} className="px-4 py-2 text-xs text-[#666666]">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 text-xs font-medium text-white bg-[#171717] rounded-xs">
                  Save Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- POST EDITOR MODAL --- */}
      {isEditingPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white border border-[#DCDCDC] w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl rounded-sm">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#DCDCDC]">
              <h3 className="font-semibold text-sm text-[#171717]">
                {editingPost.id ? 'Edit Article Publication' : 'Create Technical Note'}
              </h3>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPostPreviewMode(!postPreviewMode)}
                  className="text-xs text-[#666666] hover:text-[#171717] flex items-center gap-1 border border-[#DCDCDC] px-2 py-1 rounded-xs"
                >
                  {postPreviewMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{postPreviewMode ? 'Edit Mode' : 'Preview'}</span>
                </button>
                <button onClick={() => setIsEditingPost(false)} className="text-[#666666]">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSavePost} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-[#555555] mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    value={editingPost.title || ''}
                    onChange={(e) => {
                      const title = e.target.value;
                      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                      setEditingPost((prev) => ({ ...prev, title, slug: prev.slug || slug }));
                    }}
                    className="w-full px-3 py-2 text-xs border border-[#DCDCDC] rounded-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-[#555555] mb-1">URL Slug *</label>
                  <input
                    type="text"
                    required
                    value={editingPost.slug || ''}
                    onChange={(e) => setEditingPost({ ...editingPost, slug: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-mono border border-[#DCDCDC] rounded-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-[#555555] mb-1">Category</label>
                  <select
                    value={editingPost.category || 'Backend'}
                    onChange={(e) => setEditingPost({ ...editingPost, category: e.target.value as BlogPost['category'] })}
                    className="w-full px-3 py-2 text-xs border border-[#DCDCDC] rounded-xs"
                  >
                    <option value="Backend">Backend</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Architecture">Architecture</option>
                    <option value="AI / ML">AI / ML</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-[#555555] mb-1">Status</label>
                  <select
                    value={editingPost.status || 'draft'}
                    onChange={(e) => setEditingPost({ ...editingPost, status: e.target.value as BlogPost['status'] })}
                    className="w-full px-3 py-2 text-xs border border-[#DCDCDC] rounded-xs"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-[#555555] mb-1">Reading Time</label>
                  <input
                    type="text"
                    value={editingPost.readingTime || '5 min read'}
                    onChange={(e) => setEditingPost({ ...editingPost, readingTime: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#DCDCDC] rounded-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-[#555555] mb-1">Excerpt</label>
                  <textarea
                    rows={2}
                    value={editingPost.excerpt || ''}
                    onChange={(e) => setEditingPost({ ...editingPost, excerpt: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#DCDCDC] rounded-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-[#555555] mb-1">
                    Linked Service Slug (CTA Bridge)
                  </label>
                  <select
                    value={editingPost.relatedServiceSlug || ''}
                    onChange={(e) =>
                      setEditingPost({
                        ...editingPost,
                        relatedServiceSlug: e.target.value || undefined,
                      })
                    }
                    className="w-full px-3 py-2 text-xs font-mono border border-[#DCDCDC] rounded-xs"
                  >
                    <option value="">None (Generic Advisory CTA)</option>
                    {services.map((srv) => (
                      <option key={srv.id} value={srv.slug}>
                        {srv.title} ({srv.slug})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-[#555555] mb-1">Content (Markdown)</label>
                {postPreviewMode ? (
                  <div className="p-4 bg-[#FBFBFA] border border-[#DCDCDC] rounded-xs text-xs max-h-72 overflow-y-auto whitespace-pre-wrap">
                    {editingPost.content}
                  </div>
                ) : (
                  <textarea
                    rows={10}
                    value={editingPost.content || ''}
                    onChange={(e) => setEditingPost({ ...editingPost, content: e.target.value })}
                    className="w-full p-3 text-xs font-mono border border-[#DCDCDC] rounded-xs"
                  />
                )}
              </div>

              <div className="pt-4 border-t border-[#F0F0EE] flex justify-end gap-3">
                <button type="button" onClick={() => setIsEditingPost(false)} className="px-4 py-2 text-xs text-[#666666]">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 text-xs font-medium text-white bg-[#171717] rounded-xs">
                  Save Post
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- PROJECT EDITOR MODAL --- */}
      {isEditingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white border border-[#DCDCDC] w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl rounded-sm">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#DCDCDC]">
              <h3 className="font-semibold text-sm text-[#171717]">
                {editingProject.id ? 'Edit Project' : 'Add Project Showcase'}
              </h3>
              <button onClick={() => setIsEditingProject(false)} className="text-[#666666]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-[#555555] mb-1">Project Name *</label>
                  <input
                    type="text"
                    required
                    value={editingProject.name || ''}
                    onChange={(e) => {
                      const name = e.target.value;
                      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                      setEditingProject((prev) => ({ ...prev, name, slug: prev.slug || slug }));
                    }}
                    className="w-full px-3 py-2 text-xs border border-[#DCDCDC] rounded-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-[#555555] mb-1">Slug *</label>
                  <input
                    type="text"
                    required
                    value={editingProject.slug || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, slug: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-mono border border-[#DCDCDC] rounded-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-[#555555] mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editingProject.description || ''}
                  onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#DCDCDC] rounded-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-[#555555] mb-1">Problem Solved</label>
                <textarea
                  rows={2}
                  value={editingProject.problemSolved || ''}
                  onChange={(e) => setEditingProject({ ...editingProject, problemSolved: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#DCDCDC] rounded-xs"
                />
              </div>

              <div className="pt-4 border-t border-[#F0F0EE] flex justify-end gap-3">
                <button type="button" onClick={() => setIsEditingProject(false)} className="px-4 py-2 text-xs text-[#666666]">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 text-xs font-medium text-white bg-[#171717] rounded-xs">
                  Save Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- EXPERIENCE EDITOR MODAL --- */}
      {isEditingExp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white border border-[#DCDCDC] w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl rounded-sm">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#DCDCDC]">
              <h3 className="font-semibold text-sm text-[#171717]">
                {editingExp.id ? 'Edit Experience Milestone' : 'Add Experience Entry'}
              </h3>
              <button onClick={() => setIsEditingExp(false)} className="text-[#666666]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveExp} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-[#555555] mb-1">Organization *</label>
                  <input
                    type="text"
                    required
                    value={editingExp.organization || ''}
                    onChange={(e) => setEditingExp({ ...editingExp, organization: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#DCDCDC] rounded-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-[#555555] mb-1">Role *</label>
                  <input
                    type="text"
                    required
                    value={editingExp.role || ''}
                    onChange={(e) => setEditingExp({ ...editingExp, role: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#DCDCDC] rounded-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-[#555555] mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingExp.description || ''}
                  onChange={(e) => setEditingExp({ ...editingExp, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#DCDCDC] rounded-xs"
                />
              </div>

              <div className="pt-4 border-t border-[#F0F0EE] flex justify-end gap-3">
                <button type="button" onClick={() => setIsEditingExp(false)} className="px-4 py-2 text-xs text-[#666666]">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 text-xs font-medium text-white bg-[#171717] rounded-xs">
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- DEMO TELEMETRY EDITOR MODAL --- */}
      {isEditingDemo && editingDemo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white border border-[#DCDCDC] w-full max-w-xl max-h-[90vh] flex flex-col shadow-2xl rounded-sm">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#DCDCDC]">
              <h3 className="font-semibold text-sm text-[#171717]">
                Edit Sandbox Telemetry — {editingDemo.slug}
              </h3>
              <button onClick={() => setIsEditingDemo(false)} className="text-[#666666]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDemo} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase text-[#555555] mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={editingDemo.title}
                  onChange={(e) => setEditingDemo({ ...editingDemo, title: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#DCDCDC] rounded-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase text-[#555555] mb-1">Subtitle</label>
                <textarea
                  rows={2}
                  value={editingDemo.subtitle}
                  onChange={(e) => setEditingDemo({ ...editingDemo, subtitle: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#DCDCDC] rounded-xs"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono uppercase text-[#555555]">
                  Telemetry Benchmark Points
                </label>
                {editingDemo.telemetryPoints.map((tp, idx) => (
                  <div key={idx} className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={tp.label}
                      placeholder="Metric Label"
                      onChange={(e) => {
                        const updated = [...editingDemo.telemetryPoints];
                        updated[idx] = { ...updated[idx], label: e.target.value };
                        setEditingDemo({ ...editingDemo, telemetryPoints: updated });
                      }}
                      className="px-2.5 py-1.5 text-xs border border-[#DCDCDC] rounded-xs"
                    />
                    <input
                      type="text"
                      value={tp.value}
                      placeholder="Value"
                      onChange={(e) => {
                        const updated = [...editingDemo.telemetryPoints];
                        updated[idx] = { ...updated[idx], value: e.target.value };
                        setEditingDemo({ ...editingDemo, telemetryPoints: updated });
                      }}
                      className="px-2.5 py-1.5 text-xs font-mono border border-[#DCDCDC] rounded-xs"
                    />
                    <input
                      type="text"
                      value={tp.unit || ''}
                      placeholder="Unit"
                      onChange={(e) => {
                        const updated = [...editingDemo.telemetryPoints];
                        updated[idx] = { ...updated[idx], unit: e.target.value };
                        setEditingDemo({ ...editingDemo, telemetryPoints: updated });
                      }}
                      className="px-2.5 py-1.5 text-xs font-mono border border-[#DCDCDC] rounded-xs"
                    />
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[#F0F0EE] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditingDemo(false)}
                  className="px-4 py-2 text-xs text-[#666666]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-[#171717] rounded-xs"
                >
                  Save Sandbox Config
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- CASE STUDY BLUEPRINT EDITOR MODAL --- */}
      {isEditingCaseStudy && editingCaseStudy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white border border-[#DCDCDC] w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl rounded-sm">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#DCDCDC]">
              <h3 className="font-semibold text-sm text-[#171717]">
                Edit Case Study Blueprint &amp; Testimonial
              </h3>
              <button onClick={() => setIsEditingCaseStudy(false)} className="text-[#666666]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCaseStudy} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase text-[#555555] mb-1">
                  Client / Deployment Context
                </label>
                <input
                  type="text"
                  value={editingCaseStudy.clientOrContext}
                  onChange={(e) =>
                    setEditingCaseStudy({ ...editingCaseStudy, clientOrContext: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-[#DCDCDC] rounded-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-[#555555] mb-1">
                  Executive Summary
                </label>
                <textarea
                  rows={2}
                  value={editingCaseStudy.executiveSummary}
                  onChange={(e) =>
                    setEditingCaseStudy({ ...editingCaseStudy, executiveSummary: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-[#DCDCDC] rounded-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-[#555555] mb-1">
                  Problem Statement
                </label>
                <textarea
                  rows={2}
                  value={editingCaseStudy.problemStatement}
                  onChange={(e) =>
                    setEditingCaseStudy({ ...editingCaseStudy, problemStatement: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-[#DCDCDC] rounded-xs"
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-[#F0F0EE]">
                <label className="block text-xs font-mono uppercase text-[#555555]">
                  Verified Telemetry Outcomes
                </label>
                {editingCaseStudy.metricsAchieved.map((m, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      value={m.metric}
                      onChange={(e) => {
                        const updated = [...editingCaseStudy.metricsAchieved];
                        updated[idx] = { ...updated[idx], metric: e.target.value };
                        setEditingCaseStudy({ ...editingCaseStudy, metricsAchieved: updated });
                      }}
                      className="px-2.5 py-1.5 text-xs border border-[#DCDCDC] rounded-xs"
                      placeholder="Metric"
                    />
                    <input
                      type="text"
                      value={m.before}
                      onChange={(e) => {
                        const updated = [...editingCaseStudy.metricsAchieved];
                        updated[idx] = { ...updated[idx], before: e.target.value };
                        setEditingCaseStudy({ ...editingCaseStudy, metricsAchieved: updated });
                      }}
                      className="px-2.5 py-1.5 text-xs font-mono border border-[#DCDCDC] rounded-xs"
                      placeholder="Before"
                    />
                    <input
                      type="text"
                      value={m.after}
                      onChange={(e) => {
                        const updated = [...editingCaseStudy.metricsAchieved];
                        updated[idx] = { ...updated[idx], after: e.target.value };
                        setEditingCaseStudy({ ...editingCaseStudy, metricsAchieved: updated });
                      }}
                      className="px-2.5 py-1.5 text-xs font-mono border border-[#DCDCDC] rounded-xs"
                      placeholder="After"
                    />
                    <input
                      type="text"
                      value={m.percentageImprovement || ''}
                      onChange={(e) => {
                        const updated = [...editingCaseStudy.metricsAchieved];
                        updated[idx] = {
                          ...updated[idx],
                          percentageImprovement: e.target.value,
                        };
                        setEditingCaseStudy({ ...editingCaseStudy, metricsAchieved: updated });
                      }}
                      className="px-2.5 py-1.5 text-xs font-mono border border-[#DCDCDC] rounded-xs"
                      placeholder="Delta"
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-2 border-t border-[#F0F0EE]">
                <label className="block text-xs font-mono uppercase text-[#555555]">
                  Attributable Testimonial (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Client or engineering leader quote..."
                  value={editingCaseStudy.testimonial?.quote || ''}
                  onChange={(e) =>
                    setEditingCaseStudy({
                      ...editingCaseStudy,
                      testimonial: {
                        quote: e.target.value,
                        author: editingCaseStudy.testimonial?.author || '',
                        title: editingCaseStudy.testimonial?.title || '',
                        company: editingCaseStudy.testimonial?.company || '',
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-[#DCDCDC] rounded-xs"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Author"
                    value={editingCaseStudy.testimonial?.author || ''}
                    onChange={(e) =>
                      setEditingCaseStudy({
                        ...editingCaseStudy,
                        testimonial: {
                          quote: editingCaseStudy.testimonial?.quote || '',
                          author: e.target.value,
                          title: editingCaseStudy.testimonial?.title || '',
                          company: editingCaseStudy.testimonial?.company || '',
                        },
                      })
                    }
                    className="px-2.5 py-1.5 text-xs border border-[#DCDCDC] rounded-xs"
                  />
                  <input
                    type="text"
                    placeholder="Role / Title"
                    value={editingCaseStudy.testimonial?.title || ''}
                    onChange={(e) =>
                      setEditingCaseStudy({
                        ...editingCaseStudy,
                        testimonial: {
                          quote: editingCaseStudy.testimonial?.quote || '',
                          author: editingCaseStudy.testimonial?.author || '',
                          title: e.target.value,
                          company: editingCaseStudy.testimonial?.company || '',
                        },
                      })
                    }
                    className="px-2.5 py-1.5 text-xs border border-[#DCDCDC] rounded-xs"
                  />
                  <input
                    type="text"
                    placeholder="Company"
                    value={editingCaseStudy.testimonial?.company || ''}
                    onChange={(e) =>
                      setEditingCaseStudy({
                        ...editingCaseStudy,
                        testimonial: {
                          quote: editingCaseStudy.testimonial?.quote || '',
                          author: editingCaseStudy.testimonial?.author || '',
                          title: editingCaseStudy.testimonial?.title || '',
                          company: e.target.value,
                        },
                      })
                    }
                    className="px-2.5 py-1.5 text-xs border border-[#DCDCDC] rounded-xs"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#F0F0EE] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditingCaseStudy(false)}
                  className="px-4 py-2 text-xs text-[#666666]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-[#171717] rounded-xs"
                >
                  Save Case Study
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- DELETE CONFIRMATION MODAL --- */}
      {deleteModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white border border-[#DCDCDC] p-6 max-w-md w-full rounded-sm shadow-xl space-y-4">
            <div className="flex items-center gap-3 text-red-700">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3 className="font-semibold text-sm text-[#171717]">Confirm Irreversible Deletion</h3>
            </div>
            <p className="text-xs text-[#555555] leading-relaxed">
              Permanently remove <span className="font-semibold text-[#171717]">&quot;{deleteModal.title}&quot;</span>?
            </p>
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#F0F0EE]">
              <button
                onClick={() => setDeleteModal({ open: false, type: null, id: '', title: '' })}
                className="px-3.5 py-1.5 text-xs text-[#666666]"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-1.5 text-xs font-medium text-white bg-red-700 hover:bg-red-800 rounded-xs"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

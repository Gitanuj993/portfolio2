import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  isAuthorizedAdmin,
  OperationType,
} from '../firebase';
import {
  AdminUser,
  BlogPost,
  CaseStudy,
  ContactMessage,
  EmploymentProfile,
  Experience,
  InteractiveDemoConfig,
  NewsletterSubscriber,
  OpportunityLead,
  Project,
  ServiceOffering,
  SiteSettings,
} from '../types';
import {
  INITIAL_CASE_STUDIES,
  INITIAL_DEMOS,
  INITIAL_EMPLOYMENT_PROFILE,
  INITIAL_EXPERIENCES,
  INITIAL_LEADS,
  INITIAL_POSTS,
  INITIAL_PROJECTS,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
} from '../data/seedData';

const INITIAL_SUBSCRIBERS: NewsletterSubscriber[] = [];

const LEGACY_CASE_STUDY_CONTEXTS = new Set([
  'Browser Hardware & Software Diagnostics (LaptopCheck)',
  'Frictionless Resume Platform (Create-Resumes)',
  'Infrastructure Overrun Prediction (PRAVYON)',
]);

const LEGACY_POST_SLUGS = new Set([
  'zero-lag-ecommerce-search-index',
  'zero-lag-in-memory-inverted-index',
  'architecting-predictable-latency-microservices',
  'building-raft-consensus-from-first-principles',
  'python-fastapi-database-concurrency',
  'learning-rust-for-cpp-engineers',
]);

const LEGACY_SUBSCRIBER_EMAILS = new Set([
  'alex.mercer@stripe-alumni.dev',
  'lin.wei@distributedweekly.io',
]);

let seedingPromise: Promise<void> | null = null;

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

function clampString(val: string | undefined, max: number): string | undefined {
  if (val === undefined) return undefined;
  return val.trim().slice(0, max);
}

function makeValidId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function normalizeTimestamp(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') {
    return val;
  }
  return new Date().toISOString();
}

export const api = {
  // --- Site Settings ---
  async getSettings(): Promise<SiteSettings> {
    const path = 'settings/site';
    try {
      const snap = await getDoc(doc(db, 'settings', 'site'));
      if (!snap.exists()) return INITIAL_SETTINGS;
      const data = snap.data() as SiteSettings;
      if (data.headline === 'Building reliable software, interactive product systems, and high-throughput backends.') {
        return INITIAL_SETTINGS;
      }
      return data;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  },

  async updateSettings(settings: Partial<SiteSettings>): Promise<SiteSettings> {
    const path = 'settings/site';
    try {
      const current = await api.getSettings();
      const updated: SiteSettings = {
        ...current,
        ...settings,
        name: clampString(settings.name ?? current.name, 120) || current.name,
        headline: clampString(settings.headline ?? current.headline, 300) || current.headline,
        role: clampString(settings.role ?? current.role, 120) || current.role,
        email: clampString(settings.email ?? current.email, 160) || current.email,
        statusTicker: clampString(settings.statusTicker ?? current.statusTicker, 200) || current.statusTicker,
      };
      await setDoc(doc(db, 'settings', 'site'), stripUndefined(updated as unknown as Record<string, unknown>));
      return updated;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  // --- Services (V2 Pillar 1) ---
  async getServices(): Promise<ServiceOffering[]> {
    const path = 'services';
    try {
      const snap = await getDocs(collection(db, path));
      if (snap.empty) {
        return [...INITIAL_SERVICES].sort((a, b) => a.order - b.order);
      }
      const list = snap.docs.map((d) => ({ ...(d.data() as ServiceOffering), id: d.id }));
      return list.sort((a, b) => a.order - b.order);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },

  async createService(service: Omit<ServiceOffering, 'id'>): Promise<ServiceOffering> {
    const id = makeValidId('srv');
    const path = `services/${id}`;
    try {
      const created: ServiceOffering = {
        ...service,
        id,
        title: clampString(service.title, 160) || 'Untitled Service',
        shortDescription: clampString(service.shortDescription, 600) || '',
      };
      await setDoc(doc(db, 'services', id), stripUndefined(created as unknown as Record<string, unknown>));
      return created;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async updateService(id: string, updates: Partial<ServiceOffering>): Promise<ServiceOffering> {
    const path = `services/${id}`;
    try {
      const services = await api.getServices();
      const existing = services.find((s) => s.id === id);
      if (!existing) throw new Error(`Service ${id} not found`);
      const merged: ServiceOffering = { ...existing, ...updates, id };
      await setDoc(doc(db, 'services', id), stripUndefined(merged as unknown as Record<string, unknown>));
      return merged;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async deleteService(id: string): Promise<boolean> {
    const path = `services/${id}`;
    try {
      await deleteDoc(doc(db, 'services', id));
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  // --- Interactive Demos (V2 Pillar 2) ---
  async getDemos(includeDisabled: boolean = false): Promise<InteractiveDemoConfig[]> {
    const path = 'demos';
    try {
      const snap = await getDocs(collection(db, path));
      const rawDemos = snap.empty
        ? INITIAL_DEMOS
        : snap.docs.map((d) => ({ ...(d.data() as InteractiveDemoConfig), id: d.id }));
      const hasLegacyDemo = rawDemos.some(
        (d) =>
          d.githubRepoUrl?.includes('github.com/example') ||
          d.title === 'High-Speed Inverted Index Search Engine'
      );
      const demos = hasLegacyDemo ? INITIAL_DEMOS : rawDemos;
      return includeDisabled ? demos : demos.filter((d) => d.enabled);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },

  async updateDemo(id: string, updates: Partial<InteractiveDemoConfig>): Promise<InteractiveDemoConfig> {
    const path = `demos/${id}`;
    try {
      const demos = await api.getDemos(true);
      const existing = demos.find((d) => d.id === id);
      if (!existing) throw new Error(`Demo ${id} not found`);
      const merged: InteractiveDemoConfig = { ...existing, ...updates, id };
      await setDoc(doc(db, 'demos', id), stripUndefined(merged as unknown as Record<string, unknown>));
      return merged;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  // --- Case Studies (V2 Pillar 2) ---
  async getCaseStudies(): Promise<CaseStudy[]> {
    const path = 'caseStudies';
    try {
      const snap = await getDocs(collection(db, path));
      if (snap.empty) return INITIAL_CASE_STUDIES;
      const list = snap.docs
        .map((d) => ({ ...(d.data() as CaseStudy), id: d.id }))
        .filter(
          (c) =>
            !c.clientOrContext?.includes('ProjectLens') &&
            !LEGACY_CASE_STUDY_CONTEXTS.has(c.clientOrContext || '')
        );
      return list;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },

  async getCaseStudyByProjectId(projectId: string): Promise<CaseStudy | null> {
    const list = await api.getCaseStudies();
    return list.find((c) => c.projectId === projectId) || null;
  },

  async updateCaseStudy(id: string, updates: Partial<CaseStudy>): Promise<CaseStudy> {
    const path = `caseStudies/${id}`;
    try {
      const list = await api.getCaseStudies();
      const existing = list.find((c) => c.id === id);
      if (!existing) throw new Error(`CaseStudy ${id} not found`);
      const merged: CaseStudy = { ...existing, ...updates, id };
      await setDoc(doc(db, 'caseStudies', id), stripUndefined(merged as unknown as Record<string, unknown>));
      return merged;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  // --- Opportunity Leads & CRM (V2 Pillar 4) ---
  async getLeads(): Promise<OpportunityLead[]> {
    const path = 'leads';
    try {
      const snap = await getDocs(collection(db, path));
      const leads = snap.docs.map((d) => {
        const raw = d.data();
        return {
          ...(raw as Omit<OpportunityLead, 'id' | 'createdAt'>),
          id: d.id,
          createdAt: normalizeTimestamp(raw.createdAt),
        } as OpportunityLead;
      });
      return leads.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },

  async createLead(
    lead: Omit<OpportunityLead, 'id' | 'createdAt' | 'status'>
  ): Promise<OpportunityLead> {
    const id = makeValidId('lead');
    const path = `leads/${id}`;
    try {
      const payload = stripUndefined({
        id,
        createdAt: serverTimestamp(),
        engagementType: lead.engagementType,
        clientName: clampString(lead.clientName, 120) || 'Anonymous',
        clientEmail: clampString(lead.clientEmail, 160) || '',
        companyOrProjectName: clampString(lead.companyOrProjectName, 160),
        serviceInterest: clampString(lead.serviceInterest, 240),
        estimatedBudgetRange: clampString(lead.estimatedBudgetRange, 120),
        desiredTimeline: clampString(lead.desiredTimeline, 120),
        scheduledSlot: clampString(lead.scheduledSlot, 120),
        projectDescription: clampString(lead.projectDescription, 4000) || '',
        status: 'new',
      });
      await setDoc(doc(db, 'leads', id), payload);
      return {
        ...lead,
        id,
        createdAt: new Date().toISOString(),
        status: 'new',
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async updateLead(id: string, updates: Partial<OpportunityLead>): Promise<OpportunityLead> {
    const path = `leads/${id}`;
    try {
      const patch = stripUndefined({
        status: updates.status,
        notes: updates.notes !== undefined ? clampString(updates.notes, 4000) ?? '' : undefined,
      });
      await updateDoc(doc(db, 'leads', id), patch);
      const snap = await getDoc(doc(db, 'leads', id));
      const raw = snap.data() || {};
      return {
        ...(raw as Omit<OpportunityLead, 'id' | 'createdAt'>),
        id,
        createdAt: normalizeTimestamp(raw.createdAt),
      } as OpportunityLead;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async deleteLead(id: string): Promise<boolean> {
    const path = `leads/${id}`;
    try {
      await deleteDoc(doc(db, 'leads', id));
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  // --- Employment Profile ---
  async getEmploymentProfile(): Promise<EmploymentProfile> {
    const path = 'employment/profile';
    try {
      const snap = await getDoc(doc(db, 'employment', 'profile'));
      if (!snap.exists()) return INITIAL_EMPLOYMENT_PROFILE;
      const data = snap.data() as EmploymentProfile;
      if (data.targetRoles?.includes('Senior / Staff Software Engineer (Backend & Systems)')) {
        return INITIAL_EMPLOYMENT_PROFILE;
      }
      return data;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  },

  async updateEmploymentProfile(updates: Partial<EmploymentProfile>): Promise<EmploymentProfile> {
    const path = 'employment/profile';
    try {
      const current = await api.getEmploymentProfile();
      const updated = { ...current, ...updates };
      await setDoc(doc(db, 'employment', 'profile'), stripUndefined(updated as unknown as Record<string, unknown>));
      return updated;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  // --- Projects ---
  async getProjects(): Promise<Project[]> {
    const path = 'projects';
    try {
      const snap = await getDocs(collection(db, path));
      const projects = snap.empty
        ? INITIAL_PROJECTS
        : snap.docs.map((d) => ({ ...(d.data() as Project), id: d.id }));
      if (projects.some((p) => p.id === 'proj-1' && p.name === 'ProjectLens')) {
        return [...INITIAL_PROJECTS].sort((a, b) => a.order - b.order);
      }
      return [...projects]
        .map((p) =>
          p.id === 'proj-1' && p.demoSlug === 'ecommerce-catalog'
            ? { ...p, demoSlug: undefined }
            : p
        )
        .sort((a, b) => a.order - b.order);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },

  async getProjectBySlug(slug: string): Promise<Project | null> {
    const projects = await api.getProjects();
    return projects.find((p) => p.slug === slug) || null;
  },

  async createProject(project: Omit<Project, 'id'>): Promise<Project> {
    const id = makeValidId('proj');
    const path = `projects/${id}`;
    try {
      const newProject: Project = {
        ...project,
        id,
        name: clampString(project.name, 160) || 'Untitled Project',
        description: clampString(project.description, 1000) || '',
      };
      await setDoc(doc(db, 'projects', id), stripUndefined(newProject as unknown as Record<string, unknown>));
      return newProject;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async updateProject(id: string, updates: Partial<Project>): Promise<Project> {
    const path = `projects/${id}`;
    try {
      const projects = await api.getProjects();
      const existing = projects.find((p) => p.id === id);
      if (!existing) throw new Error(`Project with ID ${id} not found`);
      const updated = { ...existing, ...updates, id };
      await setDoc(doc(db, 'projects', id), stripUndefined(updated as unknown as Record<string, unknown>));
      return updated;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async deleteProject(id: string): Promise<boolean> {
    const path = `projects/${id}`;
    try {
      await deleteDoc(doc(db, 'projects', id));
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  // --- Blog Posts ---
  async getPosts(options?: {
    includeDrafts?: boolean;
    category?: string;
    tag?: string;
    search?: string;
  }): Promise<BlogPost[]> {
    const path = 'posts';
    try {
      const isAdmin = await isAuthorizedAdmin(auth.currentUser);
      const q =
        options?.includeDrafts && isAdmin
          ? collection(db, path)
          : query(collection(db, path), where('status', '==', 'published'));

      const snap = await getDocs(q);
      const rawPosts: BlogPost[] = snap.empty
        ? [...INITIAL_POSTS]
        : snap.docs.map((d) => ({ ...(d.data() as BlogPost), id: d.id }));
      let posts: BlogPost[] = rawPosts.filter((p) => !LEGACY_POST_SLUGS.has(p.slug));

      if (!options?.includeDrafts) {
        posts = posts.filter((p) => p.status === 'published');
      }

      if (options?.category && options.category !== 'All') {
        posts = posts.filter((p) => p.category.toLowerCase() === options.category!.toLowerCase());
      }

      if (options?.tag) {
        posts = posts.filter((p) => p.tags.some((t) => t.toLowerCase() === options.tag!.toLowerCase()));
      }

      if (options?.search) {
        const qStr = options.search.toLowerCase();
        posts = posts.filter(
          (p) =>
            p.title.toLowerCase().includes(qStr) ||
            p.excerpt.toLowerCase().includes(qStr) ||
            p.tags.some((t) => t.toLowerCase().includes(qStr))
        );
      }

      return [...posts].sort(
        (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },

  async getPostBySlug(slug: string): Promise<BlogPost | null> {
    if (LEGACY_POST_SLUGS.has(slug)) return null;
    const path = 'posts';
    try {
      const isAdmin = await isAuthorizedAdmin(auth.currentUser);
      const q = isAdmin
        ? query(collection(db, path), where('slug', '==', slug))
        : query(collection(db, path), where('slug', '==', slug), where('status', '==', 'published'));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const d = snap.docs[0];
        return { ...(d.data() as BlogPost), id: d.id };
      }
      const fallback = INITIAL_POSTS.find((p) => p.slug === slug);
      if (!fallback) return null;
      if (fallback.status !== 'published' && !isAdmin) return null;
      return fallback;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  },

  async createPost(post: Omit<BlogPost, 'id' | 'views'>): Promise<BlogPost> {
    const id = makeValidId('post');
    const path = `posts/${id}`;
    try {
      const newPost: BlogPost = {
        ...post,
        id,
        title: clampString(post.title, 240) || 'Untitled Post',
        excerpt: clampString(post.excerpt, 600) || '',
        content: clampString(post.content, 60000) || '',
        views: 1,
      };
      await setDoc(doc(db, 'posts', id), stripUndefined(newPost as unknown as Record<string, unknown>));
      return newPost;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async updatePost(id: string, updates: Partial<BlogPost>): Promise<BlogPost> {
    const path = `posts/${id}`;
    try {
      const posts = await api.getPosts({ includeDrafts: true });
      const existing = posts.find((p) => p.id === id);
      if (!existing) throw new Error(`Post with ID ${id} not found`);
      const updated = { ...existing, ...updates, id };
      await setDoc(doc(db, 'posts', id), stripUndefined(updated as unknown as Record<string, unknown>));
      return updated;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async deletePost(id: string): Promise<boolean> {
    const path = `posts/${id}`;
    try {
      await deleteDoc(doc(db, 'posts', id));
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  async incrementPostViews(slug: string): Promise<void> {
    try {
      const isAdmin = await isAuthorizedAdmin(auth.currentUser);
      if (!isAdmin) return;
      const post = await api.getPostBySlug(slug);
      if (!post) return;
      await setDoc(
        doc(db, 'posts', post.id),
        stripUndefined({ ...post, views: (post.views || 0) + 1 } as unknown as Record<string, unknown>)
      );
    } catch {
      // Non-critical telemetry increment
    }
  },

  // --- Experiences ---
  async getExperiences(): Promise<Experience[]> {
    const path = 'experiences';
    try {
      const snap = await getDocs(collection(db, path));
      const exps = snap.empty
        ? INITIAL_EXPERIENCES
        : snap.docs.map((d) => ({ ...(d.data() as Experience), id: d.id }));
      if (exps.some((e) => e.id === 'exp-1' && e.organization === 'Meridian Cloud Labs')) {
        return [...INITIAL_EXPERIENCES].sort((a, b) => a.order - b.order);
      }
      return [...exps].sort((a, b) => a.order - b.order);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },

  async createExperience(exp: Omit<Experience, 'id'>): Promise<Experience> {
    const id = makeValidId('exp');
    const path = `experiences/${id}`;
    try {
      const newExp: Experience = {
        ...exp,
        id,
        organization: clampString(exp.organization, 160) || '',
        role: clampString(exp.role, 160) || '',
      };
      await setDoc(doc(db, 'experiences', id), stripUndefined(newExp as unknown as Record<string, unknown>));
      return newExp;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async updateExperience(id: string, updates: Partial<Experience>): Promise<Experience> {
    const path = `experiences/${id}`;
    try {
      const exps = await api.getExperiences();
      const existing = exps.find((e) => e.id === id);
      if (!existing) throw new Error(`Experience with ID ${id} not found`);
      const updated = { ...existing, ...updates, id };
      await setDoc(doc(db, 'experiences', id), stripUndefined(updated as unknown as Record<string, unknown>));
      return updated;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async deleteExperience(id: string): Promise<boolean> {
    const path = `experiences/${id}`;
    try {
      await deleteDoc(doc(db, 'experiences', id));
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  // --- Real Firebase Authentication ---
  async signInWithGoogle(): Promise<AdminUser> {
    const result = await signInWithPopup(auth, googleProvider);
    const firebaseUser = result.user;
    const authorized = await isAuthorizedAdmin(firebaseUser);
    if (!authorized) {
      await signOut(auth);
      throw new Error(
        `Access denied for ${firebaseUser.email || 'this account'}. Sign in with the verified admin account (${BOOTSTRAPPED_ADMIN_EMAIL}).`
      );
    }
    return {
      id: firebaseUser.uid,
      email: firebaseUser.email || BOOTSTRAPPED_ADMIN_EMAIL,
      role: 'admin',
    };
  },

  async logout(): Promise<void> {
    await signOut(auth);
  },

  async getCurrentUser(): Promise<AdminUser | null> {
    await auth.authStateReady();
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) return null;
    const authorized = await isAuthorizedAdmin(firebaseUser);
    if (!authorized) return null;
    return {
      id: firebaseUser.uid,
      email: firebaseUser.email || BOOTSTRAPPED_ADMIN_EMAIL,
      role: 'admin',
    };
  },

  subscribeToAuthState(callback: (user: AdminUser | null) => void): () => void {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        callback(null);
        return;
      }
      const authorized = await isAuthorizedAdmin(firebaseUser);
      if (!authorized) {
        callback(null);
        return;
      }
      callback({
        id: firebaseUser.uid,
        email: firebaseUser.email || BOOTSTRAPPED_ADMIN_EMAIL,
        role: 'admin',
      });
    });
  },

  // --- Contact Messages ---
  async submitContact(data: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }): Promise<ContactMessage> {
    const id = makeValidId('msg');
    const path = `contactMessages/${id}`;
    try {
      const payload = {
        id,
        name: clampString(data.name, 120) || 'Visitor',
        email: clampString(data.email, 160) || '',
        subject: clampString(data.subject, 240) || 'Portfolio Inquiry',
        message: clampString(data.message, 4000) || '',
        createdAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'contactMessages', id), payload);
      return {
        id,
        name: payload.name,
        email: payload.email,
        subject: payload.subject,
        message: payload.message,
        createdAt: new Date().toISOString(),
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  // --- Newsletter Subscribers ---
  async getSubscribers(): Promise<NewsletterSubscriber[]> {
    const path = 'subscribers';
    try {
      const snap = await getDocs(collection(db, path));
      const list = snap.docs
        .map((d) => {
          const raw = d.data();
          return {
            id: d.id,
            email: String(raw.email || ''),
            source: String(raw.source || 'blog'),
            createdAt: normalizeTimestamp(raw.createdAt),
          } as NewsletterSubscriber;
        })
        .filter((s) => !LEGACY_SUBSCRIBER_EMAILS.has(s.email.toLowerCase()));
      return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },

  async subscribeNewsletter(email: string, source: string = 'blog'): Promise<NewsletterSubscriber> {
    const cleanEmail = clampString(email.toLowerCase(), 160) || '';
    const cleanSource = clampString(source, 160) || 'blog';
    const id = makeValidId('sub');
    const path = `subscribers/${id}`;
    try {
      await setDoc(doc(db, 'subscribers', id), {
        id,
        email: cleanEmail,
        source: cleanSource,
        createdAt: serverTimestamp(),
      });
      return {
        id,
        email: cleanEmail,
        source: cleanSource,
        createdAt: new Date().toISOString(),
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  // --- Seed / Reset Firestore Database (Admin-Only) ---
  async ensureFirestoreSeeded(): Promise<void> {
    if (seedingPromise) return seedingPromise;
    seedingPromise = (async () => {
      const isAdmin = await isAuthorizedAdmin(auth.currentUser);
      if (!isAdmin) return;
      const [settingsSnap, demoSnap, postZeroSnap, postOneSnap, csOneSnap] = await Promise.all([
        getDoc(doc(db, 'settings', 'site')),
        getDoc(doc(db, 'demos', 'demo-ecom')),
        getDoc(doc(db, 'posts', 'post-0')),
        getDoc(doc(db, 'posts', 'post-1')),
        getDoc(doc(db, 'caseStudies', 'cs-1')),
      ]);
      const legacyHeadline =
        settingsSnap.exists() &&
        settingsSnap.data()?.headline ===
          'Building reliable software, interactive product systems, and high-throughput backends.';
      const legacyDemo =
        demoSnap.exists() &&
        (String(demoSnap.data()?.githubRepoUrl || '').includes('github.com/example') ||
          demoSnap.data()?.title === 'High-Speed Inverted Index Search Engine');
      const legacyPost =
        (postZeroSnap.exists() && LEGACY_POST_SLUGS.has(String(postZeroSnap.data()?.slug || ''))) ||
        (postOneSnap.exists() && LEGACY_POST_SLUGS.has(String(postOneSnap.data()?.slug || '')));
      const legacyCaseStudy =
        csOneSnap.exists() &&
        (String(csOneSnap.data()?.clientOrContext || '').includes('ProjectLens') ||
          LEGACY_CASE_STUDY_CONTEXTS.has(String(csOneSnap.data()?.clientOrContext || '')));
      if (!settingsSnap.exists() || legacyHeadline || legacyDemo || legacyPost || legacyCaseStudy) {
        await api.resetDatabase();
      }
    })();
    try {
      await seedingPromise;
    } finally {
      seedingPromise = null;
    }
  },

  async resetDatabase(): Promise<void> {
    const path = 'resetDatabase';
    try {
      const [existingLeadsSnap, existingSubsSnap] = await Promise.all([
        getDocs(collection(db, 'leads')),
        getDocs(collection(db, 'subscribers')),
      ]);
      const existingLeadCreatedAt = new Map<string, unknown>();
      existingLeadsSnap.docs.forEach((d) => existingLeadCreatedAt.set(d.id, d.data().createdAt));
      const existingSubCreatedAt = new Map<string, unknown>();
      existingSubsSnap.docs.forEach((d) => existingSubCreatedAt.set(d.id, d.data().createdAt));

      const batch = writeBatch(db);
      batch.set(
        doc(db, 'settings', 'site'),
        stripUndefined(INITIAL_SETTINGS as unknown as Record<string, unknown>)
      );
      batch.set(
        doc(db, 'employment', 'profile'),
        stripUndefined(INITIAL_EMPLOYMENT_PROFILE as unknown as Record<string, unknown>)
      );

      for (const srv of INITIAL_SERVICES) {
        batch.set(
          doc(db, 'services', srv.id),
          stripUndefined(srv as unknown as Record<string, unknown>)
        );
      }
      batch.delete(doc(db, 'services', 'srv-ecommerce'));
      batch.delete(doc(db, 'services', 'srv-ai'));
      batch.delete(doc(db, 'services', 'srv-audits'));
      for (const demo of INITIAL_DEMOS) {
        batch.set(
          doc(db, 'demos', demo.id),
          stripUndefined(demo as unknown as Record<string, unknown>)
        );
      }
      for (const cs of INITIAL_CASE_STUDIES) {
        batch.set(
          doc(db, 'caseStudies', cs.id),
          stripUndefined(cs as unknown as Record<string, unknown>)
        );
      }
      for (const legacyCsId of ['cs-1', 'cs-2', 'cs-3', 'cs-4']) {
        batch.delete(doc(db, 'caseStudies', legacyCsId));
      }
      for (const proj of INITIAL_PROJECTS) {
        batch.set(
          doc(db, 'projects', proj.id),
          stripUndefined(proj as unknown as Record<string, unknown>)
        );
      }
      batch.delete(doc(db, 'projects', 'proj-4'));
      batch.delete(doc(db, 'projects', 'proj-5'));
      for (const exp of INITIAL_EXPERIENCES) {
        batch.set(
          doc(db, 'experiences', exp.id),
          stripUndefined(exp as unknown as Record<string, unknown>)
        );
      }
      for (const post of INITIAL_POSTS) {
        batch.set(
          doc(db, 'posts', post.id),
          stripUndefined(post as unknown as Record<string, unknown>)
        );
      }
      for (const legacyPostId of ['post-0', 'post-1', 'post-2', 'post-3', 'post-4']) {
        batch.delete(doc(db, 'posts', legacyPostId));
      }
      for (const lead of INITIAL_LEADS) {
        batch.set(
          doc(db, 'leads', lead.id),
          stripUndefined({
            ...lead,
            createdAt:
              existingLeadCreatedAt.get(lead.id) || Timestamp.fromDate(new Date(lead.createdAt)),
          } as unknown as Record<string, unknown>)
        );
      }
      for (const sub of INITIAL_SUBSCRIBERS) {
        batch.set(
          doc(db, 'subscribers', sub.id),
          stripUndefined({
            ...sub,
            createdAt:
              existingSubCreatedAt.get(sub.id) || Timestamp.fromDate(new Date(sub.createdAt)),
          } as unknown as Record<string, unknown>)
        );
      }
      for (const legacySubId of ['sub-1', 'sub-2']) {
        batch.delete(doc(db, 'subscribers', legacySubId));
      }

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },
};

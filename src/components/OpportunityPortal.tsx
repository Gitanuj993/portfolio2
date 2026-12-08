import React, { useEffect, useState } from 'react';
import { EmploymentProfile, Experience, Project, ServiceOffering, SiteSettings } from '../types';
import { api } from '../services/api';
import { useToast } from '../hooks/useToast';
import {
  CheckCircle2,
  FileText,
  Send,
  Check,
  X,
  Printer,
} from 'lucide-react';

interface OpportunityPortalProps {
  settings: SiteSettings;
  preselectedService?: ServiceOffering | null;
}

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const WEB3FORMS_ACCESS_KEY = 'bd4dcc4f-146d-4ec9-acdb-014cfe48b0f3';

export const OpportunityPortal: React.FC<OpportunityPortalProps> = ({
  settings,
}) => {
  const { toast } = useToast();
  const [employment, setEmployment] = useState<EmploymentProfile | null>(null);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [resumeModalMode, setResumeModalMode] = useState<'ats' | 'editorial' | null>(null);

  const [hireForm, setHireForm] = useState({
    name: '',
    email: '',
    company: '',
    roleTitle: '',
    locationMode: 'Remote / Hybrid / On-Site',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hireSubmitted, setHireSubmitted] = useState(false);

  useEffect(() => {
    Promise.all([
      api.getEmploymentProfile(),
      api.getExperiences(),
      api.getProjects(),
    ]).then(([emp, exps, projs]) => {
      setEmployment(emp);
      setExperiences(exps);
      setProjects(projs);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = hireForm.name.trim();
    const trimmedEmail = hireForm.email.trim();
    const trimmedCompany = hireForm.company.trim() || 'Not specified';
    const trimmedRoleTitle = hireForm.roleTitle.trim() || 'Software Engineer / Backend Intern';
    const trimmedMessage = hireForm.message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      toast('Please fill in all required fields.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData(e.currentTarget);
      formData.append('access_key', WEB3FORMS_ACCESS_KEY);
      formData.set('name', trimmedName);
      formData.set('email', trimmedEmail);
      formData.set('company', trimmedCompany);
      formData.set('roleTitle', trimmedRoleTitle);
      formData.set('subject', `Hiring Inquiry: ${trimmedRoleTitle} (${trimmedCompany})`);
      formData.set('message', trimmedMessage);

      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        body: formData,
      });

      const data = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!response.ok || !data?.success) {
        throw new Error(data?.message || 'Web3Forms submission failed');
      }

      // // Best-effort Firestore lead log; never fail the Web3Forms submission if Firestore is unavailable.
      // void api
      //   .createLead({
      //     engagementType: 'fulltime',
      //     clientName: trimmedName,
      //     clientEmail: trimmedEmail,
      //     companyOrProjectName: hireForm.company.trim() || undefined,
      //     serviceInterest: trimmedRoleTitle,
      //     estimatedBudgetRange: 'Internship / Full-Time Role',
      //     desiredTimeline: hireForm.locationMode,
      //     projectDescription: trimmedMessage,
      //   })
      //   .catch(() => {});

      setHireSubmitted(true);
      toast('Hiring inquiry received. Thank you for reaching out.', 'success');
      setHireForm({
        name: '',
        email: '',
        company: '',
        roleTitle: '',
        locationMode: 'Remote / Hybrid / On-Site',
        message: '',
      });
    } catch {
      toast('Failed to dispatch message. Please email me directly.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="hire-me" className="py-20 md:py-28 border-b border-[#DCDCDC] bg-[#F4F4F2]">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header */}
        <div className="mb-10">
          <p className="text-xs uppercase tracking-widest text-[#666666] font-semibold mb-2">
            04 &middot; Hire Me
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#171717]">
            Hire Me &amp; Candidate Profile
          </h2>
          <p className="text-sm text-[#666666] mt-2 max-w-2xl">
            Actively looking for Software Engineering internships, SDE roles, and Backend Development positions. Inspect target roles, engineering principles, and printable resumes below.
          </p>
        </div>

        {employment && (
          <div className="bg-white border border-[#DCDCDC] rounded-sm p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Candidate Profile Card */}
            <div className="lg:col-span-6 space-y-5">
              <div>
                <span className="font-mono text-[11px] uppercase text-[#1B4332] font-semibold block mb-1">
                  Engineering Candidate Profile
                </span>
                <h3 className="text-xl font-semibold text-[#171717]">
                  {settings.name} &mdash; Target Roles &amp; Working Style
                </h3>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="font-mono text-[11px] text-[#666666] uppercase block mb-1">
                    Target Roles
                  </span>
                  <ul className="space-y-1">
                    {employment.targetRoles.map((r, idx) => (
                      <li key={idx} className="font-medium text-[#171717] flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#1B4332] shrink-0" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#F0F0EE]">
                  <div>
                    <span className="font-mono text-[10px] text-[#666666] uppercase block">Location</span>
                    <span className="text-[#171717] font-medium">{employment.locationPreference}</span>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] text-[#666666] uppercase block">Availability</span>
                    <span className="text-[#1B4332] font-semibold">{employment.availability}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#F0F0EE]">
                  <span className="font-mono text-[11px] text-[#666666] uppercase block mb-1.5">
                    Engineering Values
                  </span>
                  <ul className="space-y-1.5 text-[#444444]">
                    {employment.valuesAndStyle.map((val, idx) => (
                      <li key={idx} className="flex items-start gap-2 leading-relaxed">
                        <span className="text-[#1B4332] font-mono">&rsaquo;</span>
                        <span>{val}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Printable Resume Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E5E5E0]">
                <button
                  onClick={() => setResumeModalMode('ats')}
                  className="px-4 py-2 text-xs font-medium bg-[#171717] hover:bg-[#1B4332] text-white rounded-xs transition-colors inline-flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>ATS-Friendly Resume</span>
                </button>
                <button
                  onClick={() => setResumeModalMode('editorial')}
                  className="px-4 py-2 text-xs font-medium bg-white border border-[#DCDCDC] hover:border-[#171717] text-[#171717] rounded-xs transition-colors inline-flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-[#1B4332]" />
                  <span>Editorial Engineering CV</span>
                </button>
              </div>
            </div>

            {/* Direct Recruiter & Hiring Team Outreach */}
            <div className="lg:col-span-6 lg:border-l lg:border-[#E5E5E0] lg:pl-8">
              {hireSubmitted ? (
                <div className="py-12 text-center space-y-3">
                  <div className="w-10 h-10 rounded-full bg-[#1B4332]/10 text-[#1B4332] mx-auto flex items-center justify-center">
                    <Check className="w-5 h-5" />
                  </div>
                  <h4 className="text-base font-semibold text-[#171717]">Role Inquiry Received</h4>
                  <p className="text-xs text-[#555555]">
                    Thank you. I will respond directly with availability for an introductory engineering conversation.
                  </p>
                  <button
                    onClick={() => setHireSubmitted(false)}
                    className="text-xs font-semibold text-[#1B4332] underline"
                  >
                    Send another role note
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h4 className="text-sm font-semibold text-[#171717]">
                    Direct Recruiter &amp; Hiring Team Outreach
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="hire-name" className="block text-[11px] font-mono uppercase text-[#555555] mb-1">
                        Your Name *
                      </label>
                      <input
                        id="hire-name"
                        name="name"
                        type="text"
                        required
                        value={hireForm.name}
                        onChange={(e) => setHireForm({ ...hireForm, name: e.target.value })}
                        placeholder="Hiring Manager"
                        className="w-full px-3 py-2 text-xs bg-[#FDFDFD] border border-[#DCDCDC] rounded-xs focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-[#555555] mb-1">
                        Work Email *
                      </label>
                      <input
                        id="hire-email"
                        name="email"
                        type="email"
                        required
                        value={hireForm.email}
                        onChange={(e) => setHireForm({ ...hireForm, email: e.target.value })}
                        placeholder="recruiting@company.com"
                        className="w-full px-3 py-2 text-xs bg-[#FDFDFD] border border-[#DCDCDC] rounded-xs focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-[#555555] mb-1">
                        Company &amp; Team
                      </label>
                      <input
                        id="hire-company"
                        name="company"
                        type="text"
                        value={hireForm.company}
                        onChange={(e) => setHireForm({ ...hireForm, company: e.target.value })}
                        placeholder="Engineering Team / Organization"
                        className="w-full px-3 py-2 text-xs bg-[#FDFDFD] border border-[#DCDCDC] rounded-xs focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-[#555555] mb-1">
                        Role Title
                      </label>
                      <input
                        id="hire-role-title"
                        name="roleTitle"
                        type="text"
                        value={hireForm.roleTitle}
                        onChange={(e) => setHireForm({ ...hireForm, roleTitle: e.target.value })}
                        placeholder="Software Engineer Intern / Backend Developer"
                        className="w-full px-3 py-2 text-xs bg-[#FDFDFD] border border-[#DCDCDC] rounded-xs focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="hire-message" className="block text-[11px] font-mono uppercase text-[#555555] mb-1">
                      Role Context / Interview Details *
                    </label>
                    <textarea
                      id="hire-message"
                      name="message"
                      required
                      rows={4}
                      value={hireForm.message}
                      onChange={(e) => setHireForm({ ...hireForm, message: e.target.value })}
                      placeholder="Share team focus, engineering challenges, or link to role description..."
                      className="w-full px-3 py-2 text-xs bg-[#FDFDFD] border border-[#DCDCDC] rounded-xs focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2.5 text-xs font-medium bg-[#171717] hover:bg-[#1B4332] disabled:opacity-50 text-white rounded-xs transition-colors inline-flex items-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSubmitting ? 'Sending...' : 'Send Role Inquiry'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Printable Resume Preview Modal */}
      {resumeModalMode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setResumeModalMode(null)}
        >
          <div
            className="bg-white border border-[#DCDCDC] w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#DCDCDC]">
              <div>
                <span className="font-mono text-[11px] uppercase text-[#1B4332] font-semibold">
                  {resumeModalMode === 'ats' ? 'ATS-Optimized Plain Layout' : 'Editorial Engineering CV'}
                </span>
                <h3 className="text-xl font-semibold text-[#171717]">{settings.name}</h3>
                <p className="text-xs text-[#666666] font-mono">
                  {settings.email} &middot; {settings.location}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 text-xs font-medium bg-[#171717] text-white rounded-xs inline-flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  onClick={() => setResumeModalMode(null)}
                  className="p-1.5 text-[#666666] hover:text-[#171717]"
                  aria-label="Close resume preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-5 text-xs text-[#333333] leading-relaxed">
              <div>
                <h4 className="font-mono uppercase text-[11px] text-[#666666] border-b border-[#EFEFED] pb-1 mb-2">
                  Summary
                </h4>
                <p>{settings.bioShort}</p>
              </div>

              <div>
                <h4 className="font-mono uppercase text-[11px] text-[#666666] border-b border-[#EFEFED] pb-1 mb-2">
                  Experience &amp; Engineering Focus
                </h4>
                <div className="space-y-3">
                  {experiences.map((exp) => (
                    <div key={exp.id}>
                      <div className="flex justify-between font-semibold text-[#171717] gap-2">
                        <span>{exp.organization} — {exp.role}</span>
                        <span className="font-mono text-[11px] shrink-0">{exp.duration}</span>
                      </div>
                      <p className="mt-1">{exp.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-mono uppercase text-[11px] text-[#666666] border-b border-[#EFEFED] pb-1 mb-2">
                  Selected Projects
                </h4>
                <ul className="space-y-1.5">
                  {projects.map((proj) => (
                    <li key={proj.id}>
                      <strong>{proj.name}:</strong> {proj.description}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-mono uppercase text-[11px] text-[#666666] border-b border-[#EFEFED] pb-1 mb-2">
                  Core Stack
                </h4>
                <p className="font-mono text-[11px]">{employment?.preferredStack.join(' · ')}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

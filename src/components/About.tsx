import React from 'react';
import { SiteSettings } from '../types';
import { Compass, Layers } from 'lucide-react';

interface AboutProps {
  settings: SiteSettings;
}

export const About: React.FC<AboutProps> = ({ settings }) => {
  const whatIBring = [
    {
      name: 'Problem Solving & CS Fundamentals',
      desc: 'Breaking real-world problems into manageable tasks with OOP, Data Structures, Algorithms, and database mastery.',
    },
    {
      name: 'Backend Engineering & APIs',
      desc: 'Designing FastAPI & Node.js REST APIs with clean authentication, validation, error handling, and third-party integrations.',
    },
    {
      name: 'Database Design & SQL',
      desc: 'Relational modeling, joins, indexes, normalization, and query optimization across PostgreSQL, MySQL, and Supabase.',
    },
    {
      name: 'Full-Stack Product Development',
      desc: 'Turning concepts and user requirements into responsive React.js & Tailwind CSS applications deployed to production.',
    },
    {
      name: 'Applied AI & Machine Learning',
      desc: 'Data preprocessing with NumPy/Pandas, predictive modeling in Scikit-learn, and practical AI API integration.',
    },
    {
      name: 'Analytical Thinking & Iteration',
      desc: 'Debugging unexpected behavior, tracing root causes, and improving continuously through experimentation and feedback.',
    },
  ];

  const philosophies = [
    {
      title: 'Understand why it works',
      body: "Good engineering isn't just making code work—it is understanding how systems behave under the hood, recognizing their limits, and anticipating failure modes.",
    },
    {
      title: 'Strong fundamentals over shortcuts',
      body: 'Solid mastery of Data Structures, Algorithms, OOP, and relational databases provides a durable foundation as tools and frameworks evolve.',
    },
    {
      title: 'Practical implementation',
      body: 'Passive learning only goes so far. Real understanding comes from shipping working products like LaptopCheck, Create-Resumes, and PRAVYON.',
    },
    {
      title: 'Feedback-driven improvement',
      body: 'Iterating on real feedback and debugging root causes analytically rather than stopping the moment a feature first compiles.',
    },
  ];

  return (
    <section id="about" className="py-20 md:py-28 border-b border-[#DCDCDC] bg-[#F4F4F2]">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header */}
        <div className="mb-14">
          <p className="text-xs uppercase tracking-widest text-[#666666] font-semibold mb-2">
            05 &middot; Background &amp; Philosophy
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#171717]">
            About Me &amp; Engineering Philosophy
          </h2>
        </div>

        {/* 2-Column Editorial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left Column: Biography & Philosophy */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            <div className="space-y-4 text-base text-[#444444] leading-relaxed">
              {settings.bioFull.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            {/* Education Highlight */}
            <div className="pt-6 border-t border-[#E5E5E0]">
              <h3 className="text-xs uppercase tracking-wider text-[#666666] font-mono mb-3">
                Academic Focus
              </h3>
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                <div>
                  <h4 className="text-base font-semibold text-[#171717]">
                    Computer Science &amp; Engineering
                  </h4>
                  <p className="text-sm text-[#555555]">
                    Backend Engineering, Full-Stack Development, AI/ML &amp; System Design
                  </p>
                </div>
                <span className="text-xs font-mono text-[#1B4332] font-semibold shrink-0">
                  SWE Internships &amp; SDE Roles
                </span>
              </div>
            </div>

            {/* Engineering Philosophy */}
            <div className="pt-6 border-t border-[#E5E5E0]">
              <h3 className="text-xs uppercase tracking-wider text-[#666666] font-mono mb-4">
                Engineering Philosophy
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {philosophies.map((item, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <h4 className="text-sm font-semibold text-[#171717] flex items-center gap-1.5">
                      <span className="text-xs font-mono text-[#1B4332]">0{idx + 1}.</span>
                      {item.title}
                    </h4>
                    <p className="text-xs text-[#555555] leading-relaxed">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-6 p-4 bg-white border-l-2 border-[#1B4332] text-xs text-[#444444] leading-relaxed">
                <span className="font-mono uppercase text-[11px] font-semibold text-[#171717] mr-2">
                  Long-Term Goal:
                </span>
                To grow into an engineer capable of understanding complex systems deeply, solving meaningful problems, and building technology that creates measurable value.
              </div>
            </div>
          </div>

          {/* Right Column: Currently & What I Bring */}
          <div className="lg:col-span-5 flex flex-col gap-8">
            {/* Currently Block */}
            <div className="bg-white border border-[#DCDCDC] p-6 rounded-sm shadow-2xs space-y-5">
              <h3 className="text-xs uppercase tracking-wider text-[#171717] font-semibold flex items-center gap-2">
                <Compass className="w-3.5 h-3.5 text-[#1B4332]" />
                Currently Exploring &amp; Building
              </h3>

              <div className="space-y-4 text-xs">
                <div>
                  <span className="font-mono text-[#666666] block mb-1">Building</span>
                  <p className="text-[#171717] font-medium leading-snug">
                    {settings.currentlyBuilding}
                  </p>
                </div>

                <div className="border-t border-[#F0F0EE] pt-3">
                  <span className="font-mono text-[#666666] block mb-1">Learning</span>
                  <p className="text-[#171717] font-medium leading-snug">
                    {settings.currentlyLearning}
                  </p>
                </div>

                <div className="border-t border-[#F0F0EE] pt-3">
                  <span className="font-mono text-[#666666] block mb-1">Exploring</span>
                  <p className="text-[#171717] font-medium leading-snug">
                    {settings.currentlyExploring}
                  </p>
                </div>
              </div>
            </div>

            {/* What I Bring */}
            <div className="bg-white border border-[#DCDCDC] p-6 rounded-sm shadow-2xs space-y-4">
              <h3 className="text-xs uppercase tracking-wider text-[#171717] font-semibold flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-[#1B4332]" />
                What I Bring
              </h3>

              <ul className="space-y-3">
                {whatIBring.map((area, idx) => (
                  <li key={idx} className="text-xs">
                    <div className="font-semibold text-[#171717]">{area.name}</div>
                    <div className="text-[#666666] mt-0.5 leading-relaxed">{area.desc}</div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

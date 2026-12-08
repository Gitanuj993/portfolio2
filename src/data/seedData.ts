import {
  BlogPost,
  CaseStudy,
  EmploymentProfile,
  Experience,
  InteractiveDemoConfig,
  OpportunityLead,
  Project,
  ServiceOffering,
  SkillCategory,
  SiteSettings,
} from '../types';

export const INITIAL_SETTINGS: SiteSettings = {
  name: '@Gitanuj993 | AT',
  role: 'Software Engineer | Backend & Full-Stack Development | Problem Solving',
  headline: 'Turning ideas into working software products.',
  subheadline: 'Background in Computer Science & Engineering works on backend APIs, and system design — purpose of building reliable software that solves real-world problems.',
  bioShort: 'In Computer Science Engineering focused on backend engineering, full-stack development, application architecture, and applied AI/ML. Open to SWE internships,Database development, SDE roles, and backend opportunities.',
  bioFull: [
    'I turn ideas into working software products by combining problem-solving, solid engineering fundamentals, and practical implementation.',
    'I am a Computer Science Engineering student focused on software engineering, backend development, and building technology that solves real-world problems. I like understanding how systems work under the hood: breaking down complex problems, comparing approaches, and turning them into functional, maintainable solutions.',
    'My work spans Backend Engineering, Full-Stack Development, Application Architecture, Artificial Intelligence, and System Design. I am actively looking for Software Engineering internships, SDE roles, and Backend Development opportunities, and I am always glad to collaborate with engineers and product builders.'
  ],
  currentlyBuilding: 'LaptopCheck, Create-Resumes & PRAVYON — practical diagnostics, web tools, and ML pipelines',
  currentlyLearning: 'Data Structures & Algorithms, backend API design (auth, validation, testing), and SQL optimization',
  currentlyExploring: 'System design, software architecture, scalable applications, and applied AI / Machine Learning',
  email: 'gleuser83@gmail.com',
  githubUrl: 'https://github.com/Gitanuj993',
  linkedinUrl: 'https://linkedin.com/in/gitanuj993',
  xUrl: 'https://x.com/gitanuj993',
  resumeUrl: '#hire-me',
  location: 'Computer Science Engineering · Open to Remote & Relocation',
  seoTitle: '@Gitanuj993 | AT — Software Engineer | Backend & Full-Stack Developer',
  seoDescription: 'Portfolio of @Gitanuj993 | AT: Computer Science Engineering student building LaptopCheck, Create-Resumes, and PRAVYON with backend APIs, full-stack systems, and AI/ML.',
  statusTicker: 'Open to SWE Internships, SDE Roles & Backend Engineering Opportunities'
};

export const INITIAL_SERVICES: ServiceOffering[] = [
  {
    id: 'srv-fullstack',
    slug: 'high-performance-web-apps',
    title: 'High-Performance Web Apps & Full-Stack Systems',
    shortDescription: 'End-to-end web products engineered with strict TypeScript contracts, clean interfaces, and reliable state management.',
    detailedScope: [
      'Accessible React.js and Tailwind CSS interfaces backed by TypeScript',
      'Clean REST API contracts and relational PostgreSQL schemas',
      'Authentication, input validation, and structured testing'
    ],
    deliverables: [
      'Full-stack web application repository',
      'API schema documentation & unit tests'
    ],
    technologies: ['React.js', 'TypeScript', 'Node.js', 'FastAPI', 'PostgreSQL', 'Tailwind CSS'],
    idealFor: 'Engineering teams building user-facing developer tools and web applications.',
    typicalTimeline: 'Engineering Track',
    featuredDemoSlug: 'ecommerce-catalog',
    order: 1
  },
  {
    id: 'srv-backend',
    slug: 'distributed-systems-apis',
    title: 'Backend Engineering & API Architecture',
    shortDescription: 'Structured REST APIs, database schemas, and backend services built for reliability and maintainability.',
    detailedScope: [
      'API design with FastAPI and Node.js/Express',
      'Relational data modeling in PostgreSQL and MySQL',
      'Authentication, request validation, and error handling'
    ],
    deliverables: [
      'Backend service codebase',
      'SQL schema & query benchmarks'
    ],
    technologies: ['Python', 'FastAPI', 'Node.js', 'PostgreSQL', 'Docker'],
    idealFor: 'Backend engineering internships and SDE roles.',
    typicalTimeline: 'Engineering Track',
    featuredDemoSlug: 'consensus-visualizer',
    order: 2
  }
];

export const INITIAL_DEMOS: InteractiveDemoConfig[] = [
  {
    id: 'demo-ecom',
    title: 'Live Portfolio Inverted Index Search',
    slug: 'ecommerce-catalog',
    subtitle: 'In-memory prefix-token inverted index built directly from live portfolio projects, articles, case studies, skills, and experience with zero query RPCs.',
    demoType: 'ecommerce-catalog',
    enabled: true,
    telemetryPoints: [
      { label: 'Data Source', value: 'Live Portfolio', unit: 'Firestore' },
      { label: 'Index Strategy', value: 'Prefix Postings', unit: 'In-Memory' },
      { label: 'Query RPCs', value: '0', unit: 'Client-Side' }
    ],
    githubRepoUrl: 'https://github.com/Gitanuj993'
  },
  {
    id: 'demo-latency',
    title: 'Live Browser & Network Latency Probe',
    slug: 'latency-monitor',
    subtitle: 'Real-time HTTP fetch() and Firestore round-trip profiler computing true P50, P95, and P99 percentiles via performance.now() and Navigation Timing.',
    demoType: 'latency-monitor',
    enabled: true,
    telemetryPoints: [
      { label: 'Clock Source', value: 'performance.now()', unit: 'High-Res' },
      { label: 'Probe Targets', value: 'Origin & Firestore', unit: 'Live I/O' },
      { label: 'Timing API', value: 'Navigation', unit: 'Browser' }
    ],
    githubRepoUrl: 'https://github.com/Gitanuj993'
  },
  {
    id: 'demo-raft',
    title: 'Raft Consensus State Machine',
    slug: 'consensus-visualizer',
    subtitle: 'Interactive 5-node Raft state machine starting from a clean WAL: commit user commands, inject network partitions, and step through quorum elections.',
    demoType: 'consensus-visualizer',
    enabled: true,
    telemetryPoints: [
      { label: 'Cluster Quorum', value: '3 / 5', unit: 'Nodes' },
      { label: 'Consistency Model', value: 'Linearizable', unit: 'Raft' },
      { label: 'Fault Tolerance', value: 'N/2 - 1', unit: 'Nodes' }
    ],
    githubRepoUrl: 'https://github.com/Gitanuj993'
  }
];

export const INITIAL_CASE_STUDIES: CaseStudy[] = [];

export const INITIAL_LEADS: OpportunityLead[] = [
  {
    id: 'lead-1',
    createdAt: '2026-11-16T14:20:00Z',
    engagementType: 'fulltime',
    clientName: 'Hiring Team',
    clientEmail: 'recruiting@example.dev',
    companyOrProjectName: 'Backend Engineering Internship',
    serviceInterest: 'Software Engineering Intern (Backend / APIs)',
    estimatedBudgetRange: 'Internship Role',
    desiredTimeline: 'Immediate / Upcoming Cohort',
    projectDescription: 'Interested in discussing backend engineering internship opportunities working on FastAPI/Node.js REST APIs, PostgreSQL schemas, and production reliability.',
    status: 'new',
    notes: 'Sample inbound role inquiry — review and respond via Contact or Hire Me.'
  },
  {
    id: 'lead-2',
    createdAt: '2026-11-18T11:10:00Z',
    engagementType: 'fulltime',
    clientName: 'Engineering Recruiter',
    clientEmail: 'talent@example.dev',
    companyOrProjectName: 'SDE / Full-Stack Team',
    serviceInterest: 'Software Development Engineer (Entry-Level / Full-Stack)',
    estimatedBudgetRange: 'Full-Time SDE',
    desiredTimeline: 'Flexible',
    projectDescription: 'Reaching out regarding an entry-level SDE role spanning React.js frontends, REST APIs, and SQL database modeling.',
    status: 'contacted',
    notes: 'Sample role inquiry.'
  }
];

export const INITIAL_EMPLOYMENT_PROFILE: EmploymentProfile = {
  targetRoles: [
    'Software Engineering Intern (SDE / Backend)',
    'Software Development Engineer (SDE / Entry-Level)',
    'Backend & Full-Stack Developer'
  ],
  workAuthorization: 'Open to SWE Internships, Full-Time SDE Roles & Collaborations',
  availability: 'Available for Internships, SDE Roles & Engineering Projects',
  locationPreference: 'Remote / Hybrid / On-Site',
  preferredStack: ['Python', 'C++', 'JavaScript', 'FastAPI', 'Node.js', 'React.js', 'PostgreSQL', 'Scikit-learn'],
  valuesAndStyle: [
    'Strong fundamentals over shortcuts: Data Structures, Algorithms, OOP, and clean database design.',
    'Practical implementation over passive learning: breaking real-world problems into buildable engineering tasks.',
    'Feedback-driven improvement: debugging root causes analytically and iterating until solutions stay reliable.'
  ],
  resumePdfUrl: '/resume-editorial',
  atsResumePdfUrl: '/resume-ats'
};

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    name: 'LaptopCheck',
    slug: 'laptopcheck',
    description: 'A browser-based diagnostic platform helping people evaluate second-hand and refurbished Windows laptops before buying—with zero extra software installation.',
    problemSolved: 'Evaluating used or refurbished Windows laptops usually requires installing untrusted utilities or guessing component health. LaptopCheck delivers accessible hardware and software diagnostic workflows straight in the browser.',
    architectureHighlights: [
      'Zero-install browser diagnostics covering display, keyboard, audio, webcam, and hardware verification flows.',
      'Guided evaluation workflow built for quick, reliable pre-purchase inspections on Windows devices.',
      'Clean product design and edge deployment optimized for instant load times.'
    ],
    technologies: ['React.js', 'JavaScript', 'Tailwind CSS', 'Web APIs', 'Vercel'],
    githubUrl: 'https://github.com/Gitanuj993',
    liveUrl: undefined,
    featured: true,
    status: 'Featured',
    year: '2026',
    category: 'Developer Tools',
    order: 1
  },
  {
    id: 'proj-2',
    name: 'Create-Resumes',
    slug: 'create-resumes',
    description: 'A full-stack resume-building platform making clean resume creation simple and accessible, with no mandatory account registration.',
    problemSolved: 'Most resume tools lock previews or exports behind mandatory account creation. Create-Resumes removes onboarding friction so users can draft, preview, and format ATS-ready resumes immediately.',
    architectureHighlights: [
      'Frictionless no-registration onboarding with immediate structured section editing and live preview.',
      'Full-stack architecture connecting clean React UI state with REST API and relational database persistence.',
      'Accessible typography and layout structure tailored for real-world job applications.'
    ],
    technologies: ['React.js', 'Tailwind CSS', 'Node.js', 'REST APIs', 'PostgreSQL'],
    githubUrl: 'https://github.com/Gitanuj993',
    liveUrl: undefined,
    featured: true,
    status: 'Featured',
    year: '2026',
    category: 'Web & Frontend',
    order: 2
  },
  {
    id: 'proj-3',
    name: 'PRAVYON',
    slug: 'pravyon',
    description: 'An applied AI/ML platform that uses historical infrastructure project data and machine learning models to predict potential cost and schedule overruns.',
    problemSolved: 'Infrastructure projects often face delayed recognition of budget and schedule slips. PRAVYON preprocesses historical project records and trains predictive ML models to surface overrun risk early.',
    architectureHighlights: [
      'Structured data preprocessing pipeline handling cleaning, feature extraction, and normalization in NumPy and Pandas.',
      'Predictive modeling workflow evaluated with Scikit-learn to estimate cost and schedule overrun risk.',
      'API-ready inference architecture supporting backend integration and iterative model evaluation.'
    ],
    technologies: ['Python', 'Scikit-learn', 'Pandas', 'NumPy', 'FastAPI'],
    githubUrl: 'https://github.com/Gitanuj993',
    liveUrl: undefined,
    featured: true,
    status: 'Open Source',
    year: '2025',
    category: 'Machine Learning',
    order: 3
  }
];

export const INITIAL_EXPERIENCES: Experience[] = [
  {
    id: 'exp-1',
    organization: 'Backend & API Engineering',
    role: 'Application & Backend Developer (Projects & Systems)',
    location: 'Python · Node.js · SQL',
    duration: '2024 — Present',
    startDate: '2024-01',
    endDate: 'Present',
    description: 'Designing and implementing backend APIs, relational schemas, authentication flows, and third-party API integrations across full-stack products.',
    responsibilities: [
      'Built REST APIs with FastAPI and Node.js focusing on input validation, error handling, authentication, and clean application logic.',
      'Modeled relational schemas and optimized SQL queries (joins, indexing, normalization) across PostgreSQL, MySQL, and Supabase.',
      'Integrated automated deployment pipelines across Vercel, Render, Railway, and Cloudflare.'
    ],
    technologies: ['Python', 'FastAPI', 'Node.js', 'REST APIs', 'PostgreSQL', 'MySQL', 'Supabase'],
    achievements: [
      'Shipped end-to-end applications combining backend API integration, database connectivity, and clean user-facing UIs.',
      'Applied systematic root-cause debugging and feedback-driven iteration across every build.'
    ],
    order: 1
  },
  {
    id: 'exp-2',
    organization: 'PRAVYON & Applied AI/ML Work',
    role: 'Machine Learning & Data Engineering Builder',
    location: 'Python · Scikit-learn · Pandas',
    duration: '2025 — Present',
    startDate: '2025-01',
    endDate: 'Present',
    description: 'Developing predictive machine learning workflows and data preprocessing pipelines over historical infrastructure project datasets.',
    responsibilities: [
      'Cleaned, normalized, and engineered features from historical project cost and schedule records using NumPy and Pandas.',
      'Trained and evaluated predictive overrun models using Scikit-learn and connected inference workflows to backend APIs.',
      'Explored practical AI API integrations to enhance product intelligence with reliable validation boundaries.'
    ],
    technologies: ['Python', 'NumPy', 'Pandas', 'Scikit-learn', 'AI API Integration', 'FastAPI'],
    achievements: [
      'Built PRAVYON end-to-end from raw historical infrastructure data preprocessing through predictive modeling.',
      'Grounded model evaluation in measurable error analysis rather than black-box assumptions.'
    ],
    order: 2
  },
  {
    id: 'exp-3',
    organization: 'Computer Science & Engineering',
    role: 'CS Engineering Student · Fundamentals & System Design',
    location: 'Core CS & Software Architecture',
    duration: 'Ongoing',
    startDate: '2023-08',
    endDate: 'Present',
    description: 'Strengthening core computer science fundamentals—Data Structures & Algorithms, OOP, DBMS, and System Design—while turning concepts into real-world tools like LaptopCheck and Create-Resumes.',
    responsibilities: [
      'Practicing Data Structures & Algorithms and analytical problem solving in C++, Python, and JavaScript.',
      'Studying system design patterns, software architecture boundaries, and maintainable application structure.',
      'Building user-facing tools with React.js and Tailwind CSS focused on accessibility and frictionless UX.'
    ],
    technologies: ['C++', 'Python', 'JavaScript', 'Java', 'React.js', 'Tailwind CSS', 'Git', 'GitHub'],
    achievements: [
      'Maintained a fundamentals-first engineering approach prioritizing why code works and how it behaves under edge cases.',
      'Actively preparing for Software Engineering internships, SDE roles, and Backend Development opportunities.'
    ],
    order: 3
  }
];

export const INITIAL_SKILLS: SkillCategory[] = [
  {
    category: 'Core Programming',
    description: 'Primary programming languages used across systems logic, backend APIs, and problem solving.',
    items: [
      { name: 'Python', note: 'Backend APIs, data & ML' },
      { name: 'C++', note: 'DSA, problem solving' },
      { name: 'JavaScript', note: 'Full-stack web apps' },
      { name: 'Java', note: 'OOP & CS fundamentals' }
    ]
  },
  {
    category: 'CS Fundamentals',
    description: 'Foundational computer science principles applied to reliable software architecture.',
    items: [
      { name: 'Object-Oriented Programming', note: 'Design & modularity' },
      { name: 'Data Structures & Algorithms', note: 'Complexity & problem solving' },
      { name: 'Analytical Debugging', note: 'Root-cause investigation' }
    ]
  },
  {
    category: 'Frontend',
    description: 'Clean, responsive, accessible user-facing web interfaces and component architecture.',
    items: [
      { name: 'React.js', note: 'Component state & hooks' },
      { name: 'HTML5 & CSS3', note: 'Semantic markup & layout' },
      { name: 'Tailwind CSS', note: 'Utility-first UI systems' }
    ]
  },
  {
    category: 'Backend',
    description: 'APIs, application logic, validation, authentication, and third-party service integration.',
    items: [
      { name: 'FastAPI', note: 'Typed Python REST APIs' },
      { name: 'Node.js', note: 'Server-side JavaScript' },
      { name: 'REST APIs', note: 'Auth, validation, error handling' },
      { name: 'API Integration', note: 'Third-party services & webhooks' }
    ]
  },
  {
    category: 'Databases',
    description: 'Relational data modeling, indexing, joins, normalization, and query optimization.',
    items: [
      { name: 'SQL', note: 'Joins, indexes, normalization' },
      { name: 'PostgreSQL', note: 'Relational production DB' },
      { name: 'MySQL', note: 'Structured data storage' },
      { name: 'Supabase', note: 'Managed Postgres & auth' }
    ]
  },
  {
    category: 'Data Science',
    description: 'Tabular data manipulation, vectorized computation, and dataset preparation.',
    items: [
      { name: 'NumPy', note: 'Numerical array pipelines' },
      { name: 'Pandas', note: 'Cleaning & transformation' }
    ]
  },
  {
    category: 'AI / ML',
    description: 'Applied predictive modeling, data preprocessing, and practical AI integrations.',
    items: [
      { name: 'Scikit-learn', note: 'Classification & regression' },
      { name: 'Predictive Modeling', note: 'Cost & schedule risk (PRAVYON)' },
      { name: 'Data Preprocessing', note: 'Feature prep & scaling' },
      { name: 'AI API Integration', note: 'Structured intelligent workflows' }
    ]
  },
  {
    category: 'Tools',
    description: 'Daily version control, collaboration, and local engineering environments.',
    items: [
      { name: 'Git & GitHub', note: 'Version control & workflows' },
      { name: 'VS Code', note: 'Full-stack development' },
      { name: 'PyCharm', note: 'Python & ML engineering' }
    ]
  },
  {
    category: 'Deployment',
    description: 'Cloud hosting, edge routing, and production web/backend deployment targets.',
    items: [
      { name: 'Vercel', note: 'Frontend & edge deployment' },
      { name: 'Render & Railway', note: 'Backend API & DB hosting' },
      { name: 'Cloudflare', note: 'DNS, CDN & edge protection' }
    ]
  }
];

export const INITIAL_POSTS: BlogPost[] = [];

// ─────────────────────────────────────────────────────────────
//  EDIT THIS FILE. Everything the visitor reads lives here.
//  The 3D world, the captions, the project panel and the
//  accessible "plain view" are all generated from this object.
// ─────────────────────────────────────────────────────────────
export const content = {
  name: 'Ragini Sarkar',
  role: 'Full Stack Developer',
  initials: 'RS',
  email: 'raginisarkarwork@gmail.com',
  location: 'Mumbai, India',
  coords: '19.0760°N · 72.8777°E',
  availability: 'Open to roles',
  modes: 'Onsite · Hybrid · Remote',

  // First screen: the details that sit to the left and right of the name.
  opening: {
    sub: 'Node.js · React · Next.js',
    stat: { value: '1+', unit: 'yr', label: 'Shipping to production' },
    stack: ['Node.js', 'React', 'Next.js', 'TypeScript', 'MongoDB', 'PostgreSQL'],
  },

  // Each skill becomes a monolith in the world. (9 fits the layout best.)
  skills: [
    { name: 'JavaScript & TypeScript', note: 'The two languages everything else is built in.' },
    { name: 'React & Next.js', note: 'Component-driven UIs; static sites migrated to Next.js.' },
    { name: 'Node.js & Express', note: 'REST APIs, webhooks and background jobs that stay up.' },
    { name: 'NestJS & Microservices', note: 'Structured services when a project outgrows one app.' },
    { name: 'Auth & RBAC', note: 'JWT, OAuth, OTP login, refresh-token rotation, multi-role access.' },
    { name: 'Databases', note: 'MongoDB (Mongoose), MySQL, PostgreSQL, Firebase, Prisma.' },
    { name: 'Integrations', note: 'Zoho Inventory sync, Razorpay checkout, webhooks.' },
    { name: 'DevOps', note: 'PM2, Docker, Linux VPS, AWS S3, Vercel, Cloudflare Tunnel.' },
    { name: 'UI Systems', note: 'Tailwind CSS, Bootstrap, Redux, responsive layouts.' },
  ],

  // Each project becomes a portal. 3–6 recommended.
  projects: [
    {
      title: 'Bansal NX',
      type: 'E-commerce · Fashion',
      blurb:
        'An e-commerce and fashion platform. I worked on frontend development, UI implementation and the application’s functionality.',
      stack: ['Frontend', 'UI implementation', 'E-commerce'],
      link: 'https://share.google/ioOHhRhKQbQFpLh3T',
      hue: 0.92,
    },
    {
      title: 'AskTrucker',
      type: 'Logistics platform',
      blurb:
        'A trucking and logistics platform that connects verified trucking companies with drivers.',
      stack: ['Logistics', 'Marketplace', 'Web app'],
      link: 'https://www.asktrucker-f.dotlinkertech.com/about',
      hue: 0.1,
    },
    {
      title: 'Nova Global Trade Solutions',
      type: 'B2B sourcing & trading',
      blurb:
        'A B2B sourcing and trading platform. I built frontend features and worked on API integration, authentication, role-based access and business workflows.',
      stack: ['API integration', 'Authentication', 'RBAC'],
      link: 'https://novagts.com/',
      hue: 0.58,
    },
    {
      title: 'WowBible',
      type: 'Web app · Admin panel',
      blurb:
        'Migrated the public website and admin panel to Next.js with reusable React components, integrated APIs in the dashboard and managed the GitLab-based deployment workflow.',
      stack: ['Next.js', 'React', 'GitLab'],
      link: 'https://wowbible.org/',
      hue: 0.78,
    },
    {
      title: 'Synk Health',
      type: 'Healthcare platform',
      blurb:
        'A healthcare platform. I worked on the admin panel and the lab partner dashboard, covering frontend development and API integration.',
      stack: ['Admin panel', 'Lab partner dashboard', 'API integration'],
      link: 'https://synk-health-l.dotlinkertech.com/',
      hue: 0.4,
    },
  ],

  // Each entry becomes a light on the water.
  timeline: [
    {
      year: '2023',
      title: 'MCA',
      place: 'Meghnad Saha Institute of Technology',
      note: 'Master of Computer Applications, 2023–2025. CGPA 7.96.',
      points: ['Master of Computer Applications (MAKAUT), 2023–2025, CGPA 7.96'],
    },
    {
      year: 'Jul 2025',
      title: 'Backend Intern',
      place: 'Macco Tech',
      note: 'JWT backend APIs, Firebase real-time workflows, AWS S3.',
      points: [
        'Built JWT-based backend APIs and Firebase-powered real-time workflows.',
        'Contributed to React/Next.js UI work.',
        'Managed AWS S3, PostgreSQL and MongoDB across production systems.',
      ],
    },
    {
      year: 'Oct 2025',
      title: 'Full Stack Developer',
      place: 'Homeeloan · Kayapalat SaaS',
      note: 'End-to-end features, RBAC, a multi-role CRM and VPS deployments.',
      points: [
        'Owned features end-to-end on homeeloan.com using Next.js, React, Node.js, Express, MySQL and MongoDB.',
        'Implemented JWT authentication with role-based access (Admin, Sales Admin, Super Admin) and built REST APIs for property listings, advertisements and lead management.',
        'Managed production deployments on a Linux VPS (PM2), including SMTP setup and CORS/auth fixes; mentored interns and reviewed their code.',
        'Kayapalat SaaS (kayapalat.co): built frontend/backend features, authentication and dashboards, and a CRM covering referrals, multiple payment methods and cold-calling workflows with multi-role access.',
      ],
    },
    {
      year: 'Apr 2026',
      title: 'Associate Software Developer',
      place: 'Dotlinker Technologies',
      note: 'Bidirectional Zoho Inventory sync for the Nova ERP backend.',
      points: [
        'Built a bidirectional integration between the Nova ERP backend (Node.js, MongoDB) and Zoho Inventory covering product, pricing and inventory sync.',
        'Designed a reusable Mongoose plugin that triggers Zoho sync on save without modifying existing core models or controllers.',
        'Diagnosed and fixed a webhook failure that was dropping inventory updates, restoring reliable delivery.',
        'Added a nightly reconciliation job that auto-retries failed syncs, reducing manual intervention.',
        'Audited all Mongoose models against Zoho’s data model to scope further integration work.',
      ],
    },
    {
      year: 'Now',
      title: 'Open to what’s next',
      place: 'Mumbai · onsite, hybrid or remote',
      note: 'Looking for a team that ships real products.',
      points: ['Open to onsite, hybrid or remote roles.'],
    },
  ],

  // Shown in the scene captions (short) and in plain view (full).
  about:
    'I build Node.js APIs and React/Next.js apps, along with the integrations, role-based auth and deployments real products depend on.',
  summary:
    'Full Stack Developer with 1+ year of experience building Node.js/Express APIs and React/Next.js applications. Strong in third-party integrations (Zoho Inventory, Razorpay) and secure role-based systems (JWT, OAuth, RBAC). Experienced in deploying and maintaining production apps on Linux VPS using PM2 and Docker. Based in Mumbai; open to onsite, hybrid or remote roles.',

  // Other work from the resume, shown in plain view.
  otherProjects: [
    'MyMoneyOrder: full-stack build with admin panel, JWT, OAuth (Google/Facebook), OTP login, refresh-token rotation and RBAC; payment and transaction logic in progress.',
    'No-Code Page Builder (CMS, freelance, Feb–Apr 2026): template-driven CMS that lets non-technical users assemble pages from an admin panel and publish to site navigation.',
    'E-commerce platform: static storefront converted to Next.js with a Node.js/Express backend; product, cart, wishlist and order architecture with variants, discounts and inventory tracking; Razorpay checkout.',
  ],

  education: [
    'MCA, 2023–2025: Meghnad Saha Institute of Technology, MAKAUT (CGPA 7.96)',
    'B.Sc. Mathematics: The Heritage College, Calcutta University (CGPA 8.256)',
  ],
  certs: [
    'Data Science, Smartknower (2022)',
    'Problem Solving Through Programming in C, NPTEL (2025)',
    'Privacy and Security in Online Social Media, NPTEL (2025)',
  ],
  languages: 'English (fluent), Bengali (fluent), Hindi (conversational)',

  links: [
    // TODO: replace these two with your real profile URLs.
    { label: 'GitHub', url: 'https://github.com/' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/' },
    { label: 'Résumé', url: '/Ragini_Sarkar_Resume.pdf' },
  ],

  // Typography that appears over each scene. *asterisks* = gold italic.
  captions: {
    index: {
      kicker: '01 — Index',
      title: ['Nine tools.', '*Used in production.*'],
      body: 'Hover or tap them. They answer.',
    },
    works: {
      kicker: '02 — Works',
      title: ['Five live products.', '*Walk through any.*'],
      body: 'Click or tap a portal to step inside.',
    },
    tide: {
      kicker: '03 — Tide',
      title: ['Backends that', '*keep their promises.*'],
      body: null, // falls back to `about`
    },
    gate: {
      kicker: '04 — Gate',
      title: ['Let’s build something', '*that ships.*'],
      body: 'Open to onsite, hybrid or remote roles. Based in Mumbai.',
    },
  },

  // Shown once the visitor has hovered every monolith.
  secret: 'You looked closely. That is how I debug.',

  // Secret triggered when exploring both backend database and frontend prism
  fullStackSecret: 'Back end, front end. That is the full stack.',

  // Interactive Backend Architecture: Nova ERP <-> Zoho Inventory
  backendSync: {
    kicker: 'Backend Integration Architecture',
    title: 'Nova ERP ↔ Zoho Inventory',
    subtitle: 'Bidirectional sync pipeline with Mongoose hooks, webhooks & automated reconciliation',
    nodes: [
      {
        id: 'nova',
        badge: 'Source · Node.js & MongoDB',
        title: 'Nova ERP Backend',
        desc: 'Core business management system handling orders, stock mutations, and SKU catalogs.',
        detail: 'Product and inventory records in MongoDB. Uses Express REST controllers for standard CRUD operations.',
      },
      {
        id: 'hook',
        badge: 'Middleware · Mongoose Plugin',
        title: 'Reusable Post-Save Hook',
        desc: 'Decoupled plugin intercepting document lifecycle events on save.',
        detail: 'Designed a non-intrusive Mongoose plugin that triggers Zoho sync automatically without modifying core application controllers.',
      },
      {
        id: 'zoho',
        badge: 'External API · REST',
        title: 'Zoho Inventory API',
        desc: 'Third-party cloud inventory service managing multi-channel stock levels.',
        detail: 'Handles rate limiting, OAuth 2.0 token refreshes, and structured SKU updates across warehouse channels.',
      },
      {
        id: 'webhook',
        badge: 'Ingress · Webhook Listener',
        title: 'Webhook Feedback Loop',
        desc: 'Real-time delivery receipts confirming updates back into Nova database.',
        detail: 'Diagnosed and resolved a webhook failure that was previously dropping inventory notifications, restoring 100% update delivery.',
      },
      {
        id: 'cron',
        badge: 'Reliability · Background Job',
        title: 'Nightly Reconciliation Cron',
        desc: 'Automated self-healing scheduler for failed or lagged transactions.',
        detail: 'Scheduled cron worker that audits Mongoose documents against Zoho records, automatically retrying failures and preventing stock drift.',
      },
    ],
  },

  // Interactive Frontend Architecture: Role-Based Access, Project Browser & Architecture Inspector
  frontendPrism: {
    kicker: 'Frontend Systems & Architecture',
    title: 'The Prismatic Frontend',
    subtitle: 'Role-Based Access Control, live client portals, and site architecture',
    tabs: [
      { id: 'rbac', label: '1. Roles & RBAC' },
      { id: 'browser', label: '2. Live Projects' },
      { id: 'inspect', label: '3. Inspect This Site' },
    ],
    rbac: {
      title: 'Multi-Role Access Control Matrix',
      desc: 'Real role-based permissions implemented for Homeeloan.com and Kayapalat SaaS, powered by JWT tokens, refresh-token rotation, and middleware authorization guards.',
      roles: [
        { id: 'admin', name: 'Admin', desc: 'Standard business operator managing property listings, customer leads, and local advertising.' },
        { id: 'sales', name: 'Sales Admin', desc: 'Sales pipeline manager overseeing lead distribution, cold-calling workflows, and referral commissions.' },
        { id: 'super', name: 'Super Admin', desc: 'Full root access over the system: global users, RBAC permissions, SMTP credentials, and PM2 VPS deployment.' },
      ],
      modules: [
        { name: 'Property Listings & Inventory', admin: 'Full Create / Edit / Delete', sales: 'Read-only access', super: 'Full Management & Bulk Archive' },
        { name: 'Lead Pipeline & CRM', admin: 'Assigned Leads Only', sales: 'Full Team Pipeline & Cold-calling', super: 'All Leads, Reassignment & CSV Export' },
        { name: 'Advertising & Campaigns', admin: 'Submit & View Status', sales: 'View Performance Analytics', super: 'Approval, Budgeting & Publishing' },
        { name: 'Referrals & Payment Methods', admin: 'Restricted', sales: 'Active Deals & Tracking', super: 'Full Commission & Gateway Setup' },
        { name: 'User Management & Roles', admin: 'Locked', sales: 'Locked', super: 'Grant, Revoke & Audit Roles' },
        { name: 'VPS Server & PM2 Logs', admin: 'Locked', sales: 'Locked', super: 'PM2 Restart, SMTP & VPS Monitoring' },
      ],
    },
    specs: {
      title: 'Portfolio Architecture & Engine Specs',
      desc: 'How this portfolio was engineered for 60fps performance and responsive fidelity.',
      stack: [
        { label: '3D Graphics', value: 'Three.js (WebGL2 + Custom GLSL Shaders)' },
        { label: 'Motion & Physics', value: 'GSAP (GreenSock) Timelines' },
        { label: 'Inertial Scrolling', value: 'Lenis Smooth Scroll' },
        { label: 'Build & Bundling', value: 'Vite 8.3 + ES Modules' },
        { label: 'Typography', value: 'Fraunces Serif & JetBrains Mono' },
        { label: 'Accessibility', value: 'Screen-reader semantic structure + dedicated Plain View' },
      ],
      viewports: [
        { name: 'Desktop Ultra', res: '1440 × 900', note: 'Full stereoscopic 3D space with dual flanking objects and deep celestial field.' },
        { name: 'Tablet / Medium', res: '768 × 1024', note: 'Adaptive layout stacking HUD columns neatly without obscuring typography.' },
        { name: 'Mobile / Narrow', res: '390 × 844', note: 'Touch-optimized raycasting, thumb-friendly modal sheets, and streamlined 3D geometry.' },
      ],
    },
  },
};

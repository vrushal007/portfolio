// Facts come from make_cv.py. Do not add numbers, skills or clients that are not in the CV.
// Text wrapped in ** is shown in bold.

export type Project = {
  slug: string;
  title: string;
  tag: string;
  label?: string;
  // One sentence and one outcome for the home page. The rest is on the project page.
  summary: string;
  highlight: string;
  problem: string;
  built?: string[];
  result: string;
  tech: string[];
  // Each inner list is one step of the diagram. Boxes in the same step sit side by side.
  diagram: string[][];
  streamDemo?: boolean;
  // Shown on the project page only.
  context: string;
  details: { title: string; text: string }[];
  code?: string;
  github?: string;
  npm?: string;
};

export type EarlierProject = {
  title: string;
  description: string;
  github?: string;
  live?: string;
  liveLabel?: string;
};

const projects: Project[] = [
  {
    slug: "silver-erp",
    title: "Silver ERP",
    tag: "Retail and wholesale",
    summary: "Billing, stock and ledgers for a silver wholesale and retail business, in rupees and in grams of silver.",
    highlight: "One bill updates the balance and the stock together.",
    problem:
      "Billing, stock and customer ledgers were managed with conventional methods, which was slow and easy to get wrong. Wholesale was the hardest part, because a client can owe money, silver, or both, and rates change daily. Checking a balance or finding a piece in stock took time.",
    built: [
      "Retail and wholesale billing. Prices and totals are worked out on the server. Retail uses the day's rate.",
      "A ledger for every customer, wholesale client and manufacturer, in rupees and in grams of silver.",
      "Purchase bills, payments and silver received all post to the same ledger. Mistakes are reversed, never deleted.",
      "Exact decimal maths for weights and money, with no floating point numbers.",
      "Field visibility by role, so counter staff cannot see cost or purity.",
      "Inventory where each piece has an exact weight and its own code for a QR tag. Billing a piece takes it out of stock.",
    ],
    result:
      "Billing, stock and ledgers are in one system, so a bill updates the balance and the stock together. The ledger, pricing, stock and billing APIs are built and tested, along with the reports.",
    tech: ["NestJS", "React", "PostgreSQL", "TypeScript"],
    diagram: [
      ["React web app"],
      ["NestJS API: prices, totals, roles"],
      ["Append-only ledger", "Stock movements"],
      ["PostgreSQL"],
    ],
    context: "Billing, stock and ledgers",
    details: [
      {
        title: "One ledger for rupees and silver",
        text: "Every bill, payment and adjustment adds rows to the same ledger. A balance is the sum of those rows, for each unit. The database itself blocks edits and deletes on the ledger tables.",
      },
      {
        title: "Edits and cancellations",
        text: "A bill keeps its number when it is edited. The old entry is reversed and a new one is added, in a single database transaction. The earlier version is kept.",
      },
      {
        title: "Exact numbers",
        text: "Money is stored in whole rupees and weights with two decimals. Rounding is done one way across the whole system. The API sends decimals as text, so nothing is lost on the way to the browser.",
      },
      {
        title: "Roles",
        text: "There are three roles: owner, counter and tagging. The server removes cost and purity from the response for counter staff, so hiding them does not depend on the screen.",
      },
      {
        title: "Stock",
        text: "Each piece has an exact weight and an 8-character code. One character is a check digit, so a mistyped code is rejected. Pieces can be imported from CSV with a dry run first.",
      },
    ],
  },
  {
    slug: "multi-tenant-saas",
    title: "Multi-tenant SaaS platform",
    tag: "Kitchen365",
    label: "Work project, code is private",
    summary: "One platform for 50+ tenants. Pages are built from JSON, payments go through one service, and each integration runs on its own.",
    highlight: "New pages and forms launch about **40%** faster.",
    problem:
      "One platform serves 50+ tenants. New pages, payment providers and integrations had to be quick to add, and one failure could not take down the rest.",
    result:
      "New pages and forms launch about **40%** faster. Adding a payment provider takes about **50%** less time. Sync uptime is over **99%**.",
    tech: ["Next.js", "Node.js", "NestJS", "PostgreSQL", "AWS SNS/SQS"],
    diagram: [
      ["Next.js UI from JSON"],
      ["Tenant shards", "Payment service", "SNS/SQS connectors"],
    ],
    context: "Software Engineer at Kitchen365",
    details: [
      {
        title: "Pages from JSON",
        text: "Pages and forms are described in JSON and built from configurable blocks. Routes are resolved at runtime. This cut the time to launch a new page or form by about **40%**.",
      },
      {
        title: "Tenant sharding",
        text: "I designed the database sharding by tenant for **50+ tenants**. The p95 query time stays under **100 ms**.",
      },
      {
        title: "One payment service",
        text: "Stripe, PayPal and Authorize.net sit behind one service. Adding a new provider takes about **50%** less time.",
      },
      {
        title: "Connectors that fail alone",
        text: "Freshsales, QuickBooks and inventory sync through events on AWS SNS/SQS, with over **99%** sync uptime. One failing integration no longer breaks the others.",
      },
      {
        title: "Keeping it stable",
        text: "I cut pod crashes on AWS EKS by about **80%** with memory monitoring tied to node limits. I also introduced PR review standards that lowered production defects by about **30%**.",
      },
    ],
  },
  {
    slug: "ai-document-search",
    title: "AI document search",
    tag: "Sunbots",
    label: "Work project, code is private",
    summary: "Helps blind and visually impaired users find answers inside their documents.",
    highlight: "The first chat response takes about **20 ms**, down from 3 to 4 seconds.",
    problem:
      "Blind and visually impaired users needed to find answers inside documents. The AI chat also took 3 to 4 seconds to start replying.",
    result: "The first chat response now arrives in about **20 ms**.",
    tech: ["OpenAI API", "RAG", "Vector Search", "SSE"],
    diagram: [
      ["Documents"],
      ["OpenAI embeddings"],
      ["Vector search"],
      ["Answer streamed over SSE"],
    ],
    streamDemo: true,
    context: "Software Engineer at Sunbots",
    details: [
      {
        title: "Search by meaning",
        text: "Documents are turned into OpenAI embeddings. A question is matched to the closest parts with vector search, and the answer is written from those parts. This is known as RAG.",
      },
      {
        title: "Checking the answers",
        text: "I evaluated the answers against the source documents.",
      },
      {
        title: "Streaming the reply",
        text: "Before, users waited 3 to 4 seconds for the first response. With Server-Sent Events the reply is sent as it is written, so it starts in about **20 ms**.",
      },
    ],
  },
  {
    slug: "unifypay",
    title: "UnifyPay",
    tag: "Open source npm library",
    summary: "A TypeScript library that puts Stripe and Razorpay behind one interface.",
    highlight: "Published on npm and open source.",
    problem:
      "Stripe and Razorpay have different APIs. Supporting both means writing the payment code twice.",
    result: "Published on npm. The code is open source.",
    tech: ["TypeScript", "Node.js", "Stripe", "Razorpay"],
    npm: "https://www.npmjs.com/package/unified-pay-node",
    github: "https://github.com/DarshilChauhan1/unified-pay",
    diagram: [["Your app"], ["UnifyPay"], ["Stripe", "Razorpay"]],
    context: "Open source, co-authored",
    details: [
      {
        title: "One interface",
        text: "You create one UnifiedPay object with the gateways you need. Each call names the provider, so an app can use Stripe and Razorpay side by side.",
      },
      {
        title: "What it covers",
        text: "Orders, plans and subscriptions.",
      },
      {
        title: "Typed inputs and shared errors",
        text: "Every input and result has a TypeScript type. Errors come back in the same shape for both gateways.",
      },
    ],
    code: `const pay = new UnifiedPay([
  { type: GatewayProvider.Stripe, config: { apiKey } },
  { type: GatewayProvider.Razorpay, config: { keyId, keySecret } },
]);

await pay.plans.create({
  provider: GatewayProvider.Stripe,
  payload: {
    name: "Pro Plan",
    currency: "USD",
    amount: 2000,
    active: true,
    interval: "month",
  },
});`,
  },
];

const earlierProjects: EarlierProject[] = [
  {
    title: "Course Commerce",
    description: "Course enrollment app with JWT login, roles and course management.",
    github: "https://github.com/vrushal007/course-commerce-client",
    live: "https://drive.google.com/file/d/1UAxtD6_qGh-cpz3LcrC1r6_nJQixjh0V/view?usp=drive_link",
    liveLabel: "Demo video",
  },
  {
    title: "Hotel Management",
    description: "Room booking admin panel with checks for double bookings and a refund flow.",
    github: "https://github.com/vrushal007/Hotel-Management-Admin-App",
    live: "https://hotelmanagementadminapp.vercel.app/",
    liveLabel: "Live site",
  },
];

export const profile = {
  siteUrl: "https://portfolio-sable-seven-47.vercel.app",
  name: "Vrushal Patel",
  role: "Software Engineer",
  email: "vrushalkpatel007@gmail.com",
  github: "https://github.com/vrushal007",
  linkedin: "https://www.linkedin.com/in/vrushalpatel/",
  intro: "I build multi-tenant SaaS products with React, Next.js, Node.js and NestJS.",
  experienceNote: "4 years, including internships",
  location: "Kadi, Gujarat, near Ahmedabad",
  badge: "Available now, open to relocation",
  resumes: {
    general: "/assets/Vrushal_Patel_CV_General.pdf",
    backend: "/assets/Vrushal_Patel_CV_Backend.pdf",
    frontend: "/assets/Vrushal_Patel_CV_Frontend.pdf",
  },
  nav: [
    { label: "Projects", id: "projects" },
    { label: "Experience", id: "experience" },
    { label: "Skills", id: "skills" },
    { label: "About", id: "about" },
    { label: "Contact", id: "contact" },
  ],
  stats: [
    { value: "50+", label: "tenants on the SaaS platform" },
    { value: "10,000+", label: "users on the RBAC panel" },
    { value: "40+", label: "organizations on the RBAC panel" },
    { value: "~20 ms", label: "first AI chat response, down from 3 to 4 seconds" },
  ],
  // The three slabs in the hero. The keys are the object names in layers.glb.
  layers: [
    {
      key: "interface",
      label: "Interface",
      tools: "React, Next.js",
      text: "Pages and forms built from JSON. New ones launch about **40%** faster.",
    },
    {
      key: "api",
      label: "API",
      tools: "Node.js, NestJS",
      text: "One payment service for Stripe, PayPal and Authorize.net. A new provider takes about **50%** less time to add.",
    },
    {
      key: "database",
      label: "Database",
      tools: "PostgreSQL",
      text: "Data split by tenant for **50+ tenants**, with p95 query time under **100 ms**.",
    },
  ],
  marquee: ["React", "Next.js", "Node.js", "NestJS", "TypeScript", "PostgreSQL", "AWS"],
  projects,
  earlierProjects,
  experience: [
    {
      role: "Software Engineer",
      company: "Kitchen365 Technologies",
      place: "Ahmedabad",
      period: "Apr 2025 to Present",
      bullets: [
        "Worked as the only backend developer for **6 months**, from design to production.",
        "Designed the tenant-based database sharding for **50+ tenants**, keeping p95 query time under **100 ms**.",
        "Cut pod crashes on AWS EKS (Kubernetes) by about **80%** with memory monitoring tied to node limits.",
        "Introduced PR review standards that lowered production defects by about **30%**.",
      ],
    },
    {
      role: "Software Engineer",
      company: "Sunbots Innovations",
      place: "Ahmedabad",
      period: "Jun 2023 to Nov 2024",
      bullets: [
        "Built an RBAC admin panel from scratch with column-level permissions for **40+ organizations** and **10,000+ users**. It saves 5+ engineering hours a week.",
        "Cut the AI chat's first response from 3 to 4 seconds to about **20 ms** by streaming replies.",
        "Built an AI document search for blind and visually impaired users.",
        "Added Google Analytics dashboards with date filters, cutting manual reporting for leadership by **60%**.",
      ],
    },
    {
      role: "Front End Developer Intern",
      company: "Obligate Solutions",
      period: "Jun 2022 to Dec 2022",
      bullets: [
        "Built responsive React.js components from designs.",
        "Connected REST APIs.",
        "Fixed cross-browser issues in a live product.",
      ],
    },
    {
      role: "Mobile App Developer Intern",
      company: "Veybit Technologies",
      period: "Jan 2022 to Feb 2022",
      bullets: [
        "Built screens for an Android app module.",
        "Tested them across devices before release.",
      ],
    },
  ] as { role: string; company: string; place?: string; period: string; bullets: string[] }[],
  education: {
    degree: "B.Tech, Computer Science and Engineering",
    school: "Lovely Professional University",
    period: "2020 to 2024",
    grade: "CGPA 8.41/10",
  },
  mainStack: ["React.js", "Next.js", "Node.js", "NestJS", "TypeScript", "PostgreSQL"],
  skillGroups: [
    {
      title: "Frontend",
      skills: ["React.js", "Next.js", "Redux Toolkit", "TypeScript", "JavaScript", "HTML", "CSS", "MUI", "Tailwind CSS", "Bootstrap", "GSAP"],
    },
    {
      title: "Backend",
      skills: ["Node.js", "NestJS", "Express.js", "TypeScript", "REST APIs", "GraphQL", "Microservices", "RabbitMQ", "Swagger", "RBAC/ABAC (CASL)"],
    },
    {
      title: "Databases",
      skills: ["PostgreSQL", "MySQL", "MongoDB", "Redis", "TypeORM", "Prisma"],
    },
    {
      title: "Cloud and DevOps",
      skills: ["AWS (EKS, SNS, SQS, EventBridge, CloudWatch, RDS, EC2)", "Kubernetes", "Docker", "Git"],
    },
    {
      title: "GenAI",
      skills: ["OpenAI API", "RAG", "Embeddings", "Vector Search", "Claude Code"],
    },
    {
      title: "Testing and Monitoring",
      skills: ["Jest", "Datadog"],
    },
  ],
  about: [
    "I started with internships in mobile and front end work, then moved to both frontend and backend. I have worked full time for 3 years.",
    "I like to understand the problem before I write code. Then I ship a small working version, measure it and improve it. I write code that the next developer can follow.",
  ],
};

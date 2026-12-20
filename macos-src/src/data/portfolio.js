// Single source of truth for everything personal in the simulator.
// Every app (Messages, Notes, Finder, Safari, Terminal, Maps, Mail, Phone, Calendar,
// Reminders, Contacts and the showcase apps) reads from here.
// The main page takes its text from here as well: scripts/sync-site.mjs copies it into index.html and
// projects-data.js (npm run sync, and before every build). Articles live in ../blogs-data.js.
// It began as two sources: the portfolio's index.html (profile, bio, experience, education,
// projects, publications), and facts Sivanesh supplied directly for the simulator
// (the "Supplied by Sivanesh" section below: EXL systems, patent, dodi, side quests, places).
// Nothing here is invented: where a date, figure or link was not supplied it is left out.
// Paths are relative to macos/index.html (vite base './').

// Career start (Serendebyte, June 2018). Years of experience are derived, not typed.
const CAREER_START = new Date(2018, 5, 1);
export function yearsSince(start = CAREER_START, now = new Date()) {
  let y = now.getFullYear() - start.getFullYear();
  if (now.getMonth() < start.getMonth()) y--;
  return y;
}
const YEARS = `${yearsSince()}+`;

/** @typedef {{ company: string, role: string, period: string, start: string, bullets: string[] }} Job */
/** @typedef {{ id: string, title: string, subtitle: string, summary: string, tags: string[], image: string, repo: string }} Project */
/** @typedef {{ id: string, title: string, summary: string, url: string }} PortfolioApp */

export const profile = {
  name: "Sivanesh S",
  handle: "narc-kany",
  headline: "Senior AI Engineer",
  role: "Senior Machine Learning Engineer",
  company: "EXL Service",
  experienceYears: YEARS,
  experienceSummary:
    `Senior AI Engineer with ${YEARS} years of experience delivering enterprise-scale AI solutions, with a primary focus on Agentic AI, autonomous systems, and intelligent process orchestration.`,
  location: "Chennai, Tamil Nadu, India",
  email: "sivanesh.developer69@gmail.com",
  github: "https://github.com/narc-kany",
  linkedin: "https://www.linkedin.com/in/sivaneshs",
  medium: "https://medium.com/@sivanesh.developer69",
  mediumHandle: "@sivanesh.developer69",
  latentSpace: "https://medium.com/latent-space",
  avatar: "./avatar.webp",
  resume: "../assets/Sivanesh - AIML Engineer.pdf",
  portfolio: "../index.html",
};

export const bio = [
  `Senior AI Engineer with ${YEARS} years of experience delivering enterprise-scale AI solutions, with a primary focus on Agentic AI, autonomous systems, and intelligent process orchestration. I design and deploy AI agents that can reason, plan, collaborate, and act across complex business environments, enabling organizations to automate high-value cognitive workflows and accelerate decision-making. My expertise spans multi-agent architectures, LLM-powered systems, AI orchestration frameworks, cloud-native platforms, and production-grade machine learning. I have successfully led the development of scalable AI solutions across healthcare, insurance, and financial services, transforming traditional automation into adaptive, goal-driven intelligent systems that deliver measurable business impact.`,
  "I earned my M.Tech in Artificial Intelligence and Machine Learning from BITS Pilani, specializing in Natural Language Processing and Generative AI. My academic research and professional experience have shaped a deep expertise in developing intelligent, autonomous AI systems that transform enterprise operations through advanced language understanding, reasoning, and workflow orchestration.",
];

export const contactBlurb =
  "I believe in open collaboration, research-backed innovation, and AI that resonates with the complexities of the real world. The future lies not in systems that simply automate tasks, but in systems that understand context, augment human potential, and create lasting impact.";

/** @type {Job[]} */
export const experience = [
  {
    company: "EXL",
    role: "Senior Machine Learning Engineer",
    period: "March 2022 - Present",
    start: "2022-03",
    bullets: [
      "Agentic AI & Orchestration: Architected and deployed LangChain-powered autonomous agents equipped with modular tools, memory routing, and dynamic retrieval strategies to automate complex, multi-step cognitive workflows.",
      "Spearheaded LLM-driven document automation pipelines using OpenAI models on Azure AI Studio, drastically enhancing intelligent summarization and data extraction.",
      "Engineered scalable vector-augmented RAG systems using FAISS and Azure Cognitive Search to maximize response precision and lower inference latency.",
      "Designed and fine-tuned Transformer architectures (BioGPT, ChemBERTa) for specialized NER and semantic matching.",
      "Drove internal research on quantum-classical hybrid sequence models (Pennylane + PyTorch) for precision medicine.",
    ],
  },
  {
    company: "TTEC",
    role: "Senior Software Developer",
    period: "January 2019 - March 2022",
    start: "2019-01",
    bullets: [
      "Designed and implemented enterprise-grade RPA solutions using Automation Anywhere A360 across finance, healthcare, and telecom domains.",
      "Developed and fine-tuned IQ Bots for intelligent document processing, automating extraction from semi-structured data with high STP accuracy.",
      "Acted as an RPA technology SME, conducting training workshops, delivering high-impact PoCs, and driving automation opportunity assessments.",
    ],
  },
  {
    company: "Serendebyte Inc.",
    role: "Software Developer",
    period: "June 2018 - January 2019",
    start: "2018-06",
    bullets: [
      "Developed intelligent automation solutions using Pega v7.x/v8.x and Pega Robotics within agile SDLC environments.",
      "Engineered custom JavaScript modules and integration connectors (REST, SOAP, SQL) to enhance UI behaviors and data integrity.",
    ],
  },
];

export const education = [
  {
    school: "BITS Pilani",
    degree: "Master of Technology (MTech)",
    field: "Artificial Intelligence and Machine Learning",
    period: "2023 - 2025",
    bullets: [
      "Published 2 research papers in highly-regarded international journals.",
      "Served as a Student Coordinator, driving advanced research activities and academic initiatives.",
      "Founded and actively manage Latent Space, a dedicated publication house on Medium focused on AI & ML insights.",
      "Conducted rigorous coursework experiments focusing on Quantum-Enhanced architectures and scalable LLM fine-tuning.",
    ],
  },
  {
    school: "Anna University",
    degree: "Bachelor of Engineering (BE)",
    field: "Electrical and Electronics Engineering",
    period: "2014 - 2018",
    bullets: [
      "Core contributor to the eBAJA SAEINDIA team, designing and developing electric all-terrain vehicles.",
      "Achieved official certification and worked as a Pega Senior System Architect, delivering production-ready enterprise solutions.",
      'Hosted "Impulse", a highly successful National Level Technical Symposium for the Electrical and Electronics Engineering department.',
      "Secured 1st Prize at the Quality Circle Forum of India (QCFI) competition for operational excellence and innovation.",
      "Pioneered early foundational projects in intelligent automation and RPA ecosystems.",
    ],
  },
];

// Grouped from the tools named in the experience, publications and projects above.
export const skills = [
  { group: "Agentic AI", items: ["LangChain", "LangGraph", "Multi-agent systems", "MCP tool calling", "Google ADK", "RAG"] },
  { group: "LLMs & NLP", items: ["OpenAI on Azure AI Studio", "Gemini", "BioGPT", "ChemBERTa", "NER", "Fine-tuning"] },
  { group: "ML & Research", items: ["PyTorch", "PennyLane", "RDKit", "Quantum ML", "Diffusion models"] },
  { group: "Data & Cloud", items: ["PostgreSQL", "AWS S3", "GCP", "Azure", "FAISS", "Azure Cognitive Search"] },
  { group: "Automation", items: ["Automation Anywhere A360", "IQ Bots", "Pega v7.x/v8.x", "Pega Robotics", "Selenium"] },
  { group: "Languages", items: ["Python", "JavaScript", "SQL", "REST", "SOAP"] },
];

export const publications = [
  {
    title: "Bhogar: Quantum-Enhanced AI",
    venue: "IRJET - Volume 12, Issue 08",
    url: "https://www.irjet.net/archives/V12/i8/IRJET-V12I849.pdf",
    summary:
      "A hybrid approach that integrates Quantum Enhanced Machine Learning (QEML) with Transformer based Large Language Models for molecular modelling, drug target prediction, and patient stratification.",
  },
  {
    title: "A Multidimensional Framework for Resilient Data Infrastructure",
    venue: "Latent Space (Medium)",
    url: "https://medium.com/@sivanesh.developer69/a-multidimensional-framework-for-resilient-data-infrastructure-d047615fa3a1",
    summary:
      "A Modular Multi-Agent Ensemble: classifier, funding-expert and compliance & risk agents that stress-test research data infrastructure funding models.",
  },
];

/** @type {Project[]} */
// Optional: spine (short title for the book's spine), brief (one line for the chat), date and isNew (updates bar).
export const projects = [
  {
    id: "pdf-extractor-pro",
    title: "PDF Extractor Pro",
    subtitle: "AGENT SKILL · MCP",
    brief: "Deterministic, verified bulk PDF extraction as a drop-in agent skill, with a CLI and a native MCP server.",
    summary:
      "Most LLM workflows fall apart the moment you hand them a messy PDF—layouts scramble, tables lose alignment, and you have no proof nothing got dropped along the way. I built PDF Extractor Pro as a drop-in AI agent skill that brings deterministic, verified bulk extraction straight into Claude Code, Claude Desktop, Codex, Cursor, Windsurf, and Cline. It ships with a formal SKILL.md spec, predictable Python execution modules, and a native MCP server (pdfx-mcp) you can launch via uvx, while the pdfx CLI handles remote SharePoint, Google Drive, S3, Qdrant, and Neo4j pipelines.",
    tags: ["Agent Skill", "MCP", "Python", "CLI"],
    image: "../assets/projects/agent-skill-cover.png",
    repo: "https://github.com/narc-kany/pdf_extractor_pro_skill",
    date: "2026-11-22",
    isNew: true,
  },
  {
    id: "dag-orchestrator-skill",
    title: "DAG Orchestrator Skill",
    spine: "DAG Orchestrator",
    subtitle: "MULTI-AGENT DAG",
    brief: "Turns compound questions into a validated, bounded DAG, runs it in parallel over MCP and answers with grounded provenance.",
    summary:
      "When a compound question needs several tools working together, letting an agent stumble through them one by one gets slow and unreliable fast. The DAG Orchestrator Skill turns those requests into a validated, bounded Directed Acyclic Graph, fans independent work out in parallel over MCP, and brings the answers back together with grounded provenance. The reference setup targets a 3,000 ms latency budget—capping execution at 2,600 ms and keeping 400 ms for synthesis—backed by a four-tier epistemic hierarchy that settles conflicting evidence deterministically, enforces confidence thresholds, and abstains instead of guessing. The MCP transport is pluggable, with an in-process transport included for offline evaluation.",
    tags: ["Multi-agent", "DAG", "MCP", "Agent Skill"],
    image: "../assets/projects/agent-skill-cover.png",
    repo: "https://github.com/narc-kany/dag_orchestrator_skill",
    date: "2026-11-20",
    isNew: true,
  },
  {
    id: "payroll-automation",
    title: "Enterprise Payroll Process Automation",
    spine: "Payroll Automation",
    subtitle: "AGENTIC IPA · MCP",
    brief: "A typed MCP payroll workflow: language models handle free text, deterministic code handles the money.",
    summary:
      "Classic payroll RPA just replays mouse clicks through an HR screen—it cannot tell a $1,846 prorated paycheck from a $184,600 typo, breaks the moment a vendor moves a button, and leaves a screen recording instead of a real audit trail. I replaced that click-choreography with a modular, typed MCP workflow built around a simple split of trust: language models handle free text, and deterministic code handles the money. Inputs clear guardrails and a closed schema first, then Decimal arithmetic takes over against a data-driven compliance table. It handles batch payroll across federal, CA, NY, and TX rules (FICA, SDI, federal weekly and CA daily 1.5x/2x overtime, bonus supplemental withholding, 401(k) caps, garnishments, and proration), pauses for human review on anomalies (confidence below 0.85, variance above $10,000, or tax rate outside 5–55%), and simulates encrypted payslip delivery restricted to corporate mailboxes.",
    tags: ["Agentic IPA", "MCP", "Human in the loop", "Guardrails"],
    image: "../assets/projects/agent-skill-cover.png",
    repo: "https://github.com/narc-kany/payroll-automation-skill",
    date: "2026-11-18",
    isNew: true,
  },
  {
    id: "dharma",
    title: "Dharma: AI-Powered Legal GraphRAG",
    spine: "Dharma",
    subtitle: "LEGAL GRAPHRAG",
    brief: "Legal GraphRAG for Indian legal frameworks, pairing vector similarity with a structured knowledge graph.",
    summary:
      "Legal questions rarely live inside a single paragraph—one statute points to an amendment, which ties into a precedent or procedural rule. Vector search alone finds similar phrasing, but misses how those pieces actually connect. I built Dharma as an end-to-end Legal GraphRAG system for Indian legal frameworks, pairing vector similarity with a structured knowledge graph so retrieval captures both wording and the relationships behind it.",
    tags: ["GraphRAG", "Knowledge graph", "Vector search", "Legal"],
    image: "../assets/blogs/legal.png",
    repo: "https://github.com/narc-kany/dharma",
    date: "2026-06-08",
    isNew: false,
  },
  {
    id: "bhogar",
    title: "Bhogar",
    subtitle: "Quantum AI",
    summary:
      "A hybrid classical-quantum pipeline for intelligent drug discovery, designed to identify novel therapeutic candidates for complex neurological disorders like Alzheimer's.",
    tags: ["PennyLane", "PyTorch", "RDKit", "Quantum ML"],
    image: "../assets/projects/Bhogar.png",
    repo: "https://github.com/narc-kany/Bhogar",
  },
  {
    id: "pas-fdr",
    title: "PAS-FDR",
    subtitle: "Sustainable AI",
    summary:
      "Sustainability Architect is a multi-agent, AI-powered framework designed to support sustainable financial data reuse infrastructure.",
    tags: ["Multi-agent", "LLM", "Data infrastructure"],
    image: "../assets/projects/PAS-FDR.png",
    repo: "https://github.com/narc-kany/Pluriformic-Architecture-for-Sustainable-Financial-Data-Reuse-PAS-FDR-",
  },
  {
    id: "marketing-system",
    title: "Marketing System",
    subtitle: "AdTech Agents",
    summary:
      "Multi-agent AI system designed to automate marketing campaign creation using Google ADK and language models like Gemini-2.0.",
    tags: ["Google ADK", "Gemini 2.0", "MCP", "Multi-agent"],
    image: "../assets/projects/Multi-Agent-Marketing.png",
    repo: "https://github.com/narc-kany/Multi-Agent-Marketing-Workflow-using-Google-ADK-Gemini-and-MCP-Tools",
  },
  {
    id: "sahadev",
    title: "SAHADEV",
    subtitle: "Vedic Astrology",
    summary:
      "Detects basic yogas & provides Vimshottari dasa placeholders (integrates with pyjhora or VedicAstro if installed).",
    tags: ["Python", "pyjhora", "VedicAstro"],
    image: "../assets/projects/Sahadev.png",
    repo: "https://github.com/narc-kany/Sahadev",
  },
  {
    id: "mdm",
    title: "MDM",
    subtitle: "Generative AI",
    summary:
      "Matryoshka Diffusion Models: A unified, nested diffusion framework that handles multiple resolutions within a single model for high-fidelity image generation.",
    tags: ["Diffusion", "Generative AI", "PyTorch"],
    image: "../assets/projects/Matryoshka.png",
    repo: "https://github.com/narc-kany/Matryoshka-Diffusion-Models",
  },
];

/** The live /apps/ catalogue (assets/js/apps.js), minus the simulator itself. @type {PortfolioApp[]} */
export const apps = [
  {
    id: "dag-visualizer",
    title: "DAG Visualizer",
    summary: "Step through a task graph, watch parallel execution waves and catch dependency cycles.",
    url: "../apps/dag-visualizer/index.html",
  },
  {
    id: "attention-sandbox",
    title: "Attention Sandbox",
    summary: "See how scaled dot-product attention spreads weight across tokens, using illustrative seeded vectors.",
    url: "../apps/attention-sandbox/index.html",
  },
];

export const appsCatalogue = "../apps/index.html";

/** Resolve a site-relative path against the page, for window.open. */
export const resolveUrl = (path) => new URL(path, window.location.href).href;

/** Open an external or site URL in a new tab without handing it our window. */
export function openExternal(url) {
  const href = /^(https?:|mailto:)/.test(url) ? url : resolveUrl(url);
  window.open(href, "_blank", "noopener,noreferrer");
}

/** Find a project or app by loose name (terminal `open`, chat links). */
export function findItem(query) {
  const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const q = norm(query);
  if (!q) return null;
  const pick = (list) =>
    list.find((x) => norm(x.id) === q || norm(x.title) === q) ||
    list.find((x) => norm(x.title).startsWith(q) || norm(x.id).startsWith(q));
  const p = pick(projects);
  if (p) return { kind: "project", item: p };
  const a = pick(apps);
  return a ? { kind: "app", item: a } : null;
}

// ---- Supplied by Sivanesh ---------------------------------------------------------------
// Facts given directly for the simulator (they reached index.html later). Undated items stay undated.

export const instagram = "https://www.instagram.com/quantum_tachyon/"; // from index.html

export const persona = {
  tagline: "AI Engineer by profession and professional bug creator by accident.",
  stance: "First-principles skeptic and deterministic systems architect.",
  mission:
    "Replacing probabilistic LLM guesswork with deterministic DAGs, strict schemas and evaluation rubrics.",
  about: `${YEARS} years bridging enterprise decisioning and production GenAI.`,
  availability: "Available for AI Architecture & Senior MLE chats",
  timezone: { label: "IST", offset: "UTC+5:30", iana: "Asia/Kolkata" },
};

/** Systems architected at EXL Service. */
export const exlSystems = [
  {
    id: "jev",
    name: "Jev System-1",
    kind: "Routing models",
    summary:
      "System-1 decision routing: every request is classified and sent to the right skill, tool or model before any expensive reasoning runs.",
  },
  {
    id: "skill-studio",
    name: "Skill Studio & Portal",
    kind: "Evaluation",
    summary: "Cognitive skill authoring and governance, scored by automated LLM-as-a-Judge rubrics.",
  },
  {
    id: "sentinel",
    name: "Sentinel AI",
    kind: "Vision",
    summary: "Real-time CCTV spatiotemporal anomaly detection, taken to production.",
  },
  {
    id: "arb",
    name: "ARB GenAI",
    kind: "GenAI",
    summary: "Enterprise GenAI delivery at EXL Service.",
  },
  {
    id: "multi-agent",
    name: "Enterprise multi-agent pipelines",
    kind: "Agents",
    summary: "Multi-agent pipelines across AWS, GCP, Azure and PostgreSQL, reached through governed MCP tool calls.",
  },
];

export const patent = {
  title: "U.S. Track 1 non-provisional patent",
  role: "Named inventor",
};

export const certifications = [
  { issuer: "IIT Roorkee", title: "AI / Deep Learning certification" },
  { issuer: "ADaSci", title: "Generative AI tracks" },
];

export const capstone = {
  title: "Bhogar",
  summary: "Hybrid Quantum ML API, M.Tech. capstone at BITS Pilani, published in IRJET.",
};

export const coreStack = [
  "Python", "TypeScript", "Next.js", "FastAPI", "LangGraph", "MCP", "System-1 Routing (Jev)",
  "AWS (S3, Textract)", "GCP", "Azure OpenAI", "PostgreSQL", "Qdrant", "Neo4j", "LanceDB", "PennyLane", "Docker",
];

export const dodi = {
  name: "dodi",
  meaning: "dope digit",
  summary:
    "My AI/ML studio: no hype, just how modern AI systems work under the hood, as deep dives, infographics and short-form visual explainers.",
  channels: [
    { id: "latent-space", label: "Latent Space (Medium)", href: profile.latentSpace },
    { id: "medium", label: `Medium ${profile.mediumHandle}`, href: profile.medium },
    { id: "linkedin", label: "LinkedIn", href: profile.linkedin },
    { id: "instagram", label: "Instagram", href: instagram },
  ],
};

export const sideQuests = [
  { id: "dodi", name: "dodi", summary: "Founder. “dope digit”: AI/ML explainers on Medium (Latent Space) and YouTube." },
  { id: "sahadeva", name: "Sahadeva", summary: "Deterministic AST-based Vedic astrology engine." },
  { id: "thirukkural", name: "Thirukkural Vectorless RAG", summary: "Retrieval over the Thirukkural without a vector store." },
  { id: "sutra", name: "Sutra", summary: "MCP marketplace." },
  { id: "garuda", name: "Garuda", summary: "EHS (environment, health & safety) vision." },
];

/** Reminders: the active build & ship list. */
export const buildList = [
  { id: "pdfx", title: "PDF Extractor Pro (pdfx-mcp)", note: "Lossless PDF extraction exposed as an MCP server." },
  { id: "dag", title: "DAG Orchestrator", note: "Deterministic DAG execution in place of free-form agent loops." },
  { id: "vtrg", title: "Sahadeva VTRG Compiler", note: "Compiler stage for the Sahadeva astrology engine." },
  { id: "sutra", title: "Sutra MCP Marketplace", note: "A marketplace for MCP tools." },
  { id: "garuda", title: "Garuda EHS Vision", note: "Computer vision for environment, health & safety." },
];

/** Maps: places that matter, with coordinates. No network lookups. */
export const places = [
  {
    id: "chennai",
    role: "Home Base",
    name: "Chennai, India",
    region: "Chennai, Tamil Nadu, India",
    lat: 13.0827,
    lon: 80.2707,
    tz: { label: "IST", offset: "UTC+5:30", minutes: 330 },
    note: "Where I architect & ship production AI systems (EXL Service · BITS Pilani M.Tech. AI/ML).",
  },
  {
    id: "hyderabad",
    role: "Engineering Hub",
    name: "Hyderabad, India",
    region: "Hyderabad, Telangana, India",
    lat: 17.385,
    lon: 78.4867,
    tz: { label: "IST", offset: "UTC+5:30", minutes: 330 },
    note: "Enterprise AI & multi-agent delivery collaboration.",
  },
  {
    id: "dubai",
    role: "Next Destination",
    name: "Dubai, UAE",
    region: "Dubai, United Arab Emirates",
    lat: 25.2048,
    lon: 55.2708,
    tz: { label: "GST", offset: "UTC+4", minutes: 240 },
    note: "International horizon — exploring AI engineering leadership & enterprise GenAI deployments in the Gulf.",
  },
];

/** Great-circle distance in km (haversine, mean Earth radius). */
export function distanceKm(a, b) {
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** "1h 30m behind" style offset between two places' time zones. */
export function tzDelta(from, to) {
  const diff = to.tz.minutes - from.tz.minutes;
  const abs = Math.abs(diff);
  const text = `${Math.floor(abs / 60)}h${abs % 60 ? ` ${abs % 60}m` : ""}`;
  return diff === 0 ? "same time" : `${text} ${diff < 0 ? "behind" : "ahead"}`;
}

/** Calendar: dated milestones (from index.html and LinkedIn) and undated ones (supplied). */
export const milestones = [
  { id: "serendebyte", date: "2018-06", title: "Joined Serendebyte Inc.", detail: "Software Developer · Pega v7/v8 and Pega Robotics.", kind: "career" },
  { id: "ttec", date: "2019-01", title: "Joined TTEC", detail: "Senior Software Developer · Automation Anywhere A360 and IQ Bots.", kind: "career" },
  { id: "rec-inderpreet", date: "2021-10", title: "Recommendation from Inderpreet Singh Arora", detail: "LinkedIn.", kind: "people" },
  { id: "exl", date: "2022-03", title: "Joined EXL Service", detail: "Senior Machine Learning Engineer → Senior AI Engineer.", kind: "career" },
  { id: "rec-boopathy", date: "2022-09", title: "Recommendation from Boopathy Kumar", detail: "LinkedIn.", kind: "people" },
  { id: "bits-start", date: "2023", title: "Started M.Tech. AI & ML at BITS Pilani", detail: "NLP and Generative AI.", kind: "education" },
  { id: "rec-ramar", date: "2025-03", title: "Recommendation from Ramar Periyaraju", detail: "LinkedIn.", kind: "people" },
  { id: "irjet", date: "2025-08", title: "Bhogar published in IRJET", detail: "Volume 12, Issue 08.", kind: "shipping" },
  { id: "bits-done", date: "2025", title: "M.Tech. AI & ML, BITS Pilani", detail: "Capstone: Bhogar hybrid Quantum ML API.", kind: "education" },
];

/** Shipped, but the dates are not published. Shown as a separate list, never on a day. */
export const undatedMilestones = [
  { id: "sentinel", title: "Sentinel AI production rollout", detail: "Real-time CCTV spatiotemporal anomaly detection.", kind: "shipping" },
  { id: "jev", title: "Skill Studio & Jev System-1", detail: "System-1 routing with LLM-as-a-Judge rubrics.", kind: "shipping" },
  { id: "patent", title: "U.S. patent filing", detail: "Track 1 non-provisional, named inventor.", kind: "career" },
  { id: "dodi", title: "dodi launch", detail: "“dope digit” on Medium (Latent Space) and YouTube.", kind: "shipping" },
  { id: "dubai", title: "Dubai horizon", detail: "Next: AI engineering leadership in the Gulf.", kind: "horizon" },
];

/** Pages: writing. Articles without a published link point at the Medium profile. */
export const articles = [
  {
    id: "resilient-data",
    title: publications[1].title,
    source: publications[1].venue,
    summary: publications[1].summary,
    href: publications[1].url,
  },
  {
    id: "bhogar-paper",
    title: publications[0].title,
    source: publications[0].venue,
    summary: publications[0].summary,
    href: publications[0].url,
  },
  {
    id: "thirukkural",
    title: "Thirukkural Vectorless RAG",
    source: "Latent Space · Medium",
    summary: "Retrieval-augmented answers over the Thirukkural without a vector database.",
    href: profile.medium,
    viaProfile: true,
  },
  {
    id: "legal-graphrag",
    title: "Legal Tech GraphRAG",
    source: "Latent Space · Medium",
    summary: "GraphRAG for legal documents: entities and relations first, generation second.",
    href: profile.medium,
    viaProfile: true,
  },
  {
    id: "dodi-breakdowns",
    title: "dodi breakdowns",
    source: "dodi · Latent Space",
    summary: "Visual deep dives into agent internals, GraphRAG, MCP and Vectorless RAG.",
    href: profile.latentSpace,
    viaProfile: true,
  },
];

/** Keynote: architecture cards, stage by stage. Only stages already described elsewhere. */
export const architectures = [
  {
    id: "sentinel",
    title: "Sentinel AI",
    subtitle: "Real-time CCTV anomaly detection",
    stages: ["CCTV streams", "Spatiotemporal modelling", "Anomaly detection", "Real-time alerts"],
  },
  {
    id: "jev",
    title: "Skill Studio & Jev",
    subtitle: "System-1 routing with evaluation built in",
    stages: ["Request", "Jev System-1 router", "Skill · tool · model (MCP)", "LLM-as-a-Judge rubric"],
  },
  {
    id: "bhogar",
    title: "Bhogar Quantum ML",
    subtitle: "Hybrid classical-quantum drug discovery",
    stages: ["Molecules (RDKit)", "Hybrid PennyLane + PyTorch", "Property prediction", "Live API"],
  },
];

/** Contacts: Sivanesh plus the people behind the Messages threads. No phone numbers or emails for others. */
export const contactPeople = [
  { id: "anish-goswami", name: "Anish Goswami", role: "AI & GenAI Lead", relation: "Team feedback · Agentic systems & Jev System-1" },
  { id: "gaurav-devarani", name: "Gaurav Devarani", role: "Engineering Manager", relation: "Manager feedback · Cloud AI & enterprise delivery" },
  { id: "ramar-periyaraju", name: "Ramar Periyaraju", role: "Analyst at Scotiabank", relation: "LinkedIn recommendation · managed Sivanesh directly" },
  { id: "boopathy-kumar", name: "Boopathy Kumar", role: "Founder - Technology Advisory", relation: "LinkedIn recommendation · managed Sivanesh directly" },
  { id: "inderpreet-singh-arora", name: "Inderpreet Singh Arora", role: "Senior Manager - Intelligent Automation @ JLL", relation: "LinkedIn recommendation · managed Sivanesh directly" },
];

/** Mail: inbox and compose presets. */
export const mailPresets = [
  "Senior AI / ML Engineer Opportunity",
  "GenAI / MCP Architecture Discussion",
  "dodi Collaboration",
];

export const callTopics = ["Multi-Agent & MCP Systems", "System-1 Routing (Jev)", "Advisory / Roles"];

export const mailInbox = [
  {
    id: "welcome",
    from: profile.name,
    subject: "Welcome — you found the simulator",
    preview: "Hi, I'm Sivanesh. This whole desktop is my portfolio…",
    body: [
      `Hi, I'm ${profile.name}, ${profile.headline} at EXL Service in Chennai. ${persona.tagline}`,
      `I'm a ${persona.stance.toLowerCase()} ${persona.mission}`,
      "Everything on this desktop is real: Messages has what colleagues said, Notes has the résumé, Maps shows where I work, and Reminders is what I'm building right now.",
      "If something here is relevant to you, hit Reply. The compose pane is already addressed to me.",
    ],
    tag: "Pinned",
  },
  {
    id: "sentinel",
    from: "Project digest",
    subject: "Sentinel AI · real-time CCTV anomaly detection",
    preview: "Spatiotemporal anomaly detection over live CCTV, in production…",
    body: [
      "Sentinel AI watches CCTV streams and flags spatiotemporal anomalies in real time.",
      "It went from an ambiguous brief to a production rollout at EXL Service: a running architecture, not a slide deck.",
    ],
    tag: "EXL",
  },
  {
    id: "jev",
    from: "Project digest",
    subject: "Jev System-1 · route first, reason second",
    preview: "Every request is classified and routed before expensive reasoning runs…",
    body: [
      exlSystems[0].summary,
      "Routes are scored by automated LLM-as-a-Judge rubrics in Skill Studio, so quality is measured per decision instead of eyeballed.",
      "Tools are reached over MCP against PostgreSQL and AWS S3, with latency, determinism and failure modes designed in from the start.",
    ],
    tag: "EXL",
  },
  {
    id: "bhogar",
    from: "Project digest",
    subject: "Bhogar · hybrid quantum ML, shipped as an API",
    preview: "RDKit features into a PennyLane + PyTorch model…",
    body: [
      projects.find((p) => p.id === "bhogar").summary,
      "RDKit turns molecules into features, a hybrid PennyLane + PyTorch model predicts molecular properties, and the pipeline is served as a live API.",
      `Published in ${publications[0].venue}.`,
    ],
    tag: "Research",
    href: publications[0].url,
  },
  {
    id: "dodi",
    from: "dodi",
    subject: "dodi · “dope digit”",
    preview: "No AI hype. Just how the systems actually work…",
    body: [dodi.summary, "Every piece is backed by shipped code: Vectorless RAG, GraphRAG, MCP extractors, DAG orchestrators and browser-native AI playgrounds."],
    tag: "dodi",
    href: profile.latentSpace,
  },
];

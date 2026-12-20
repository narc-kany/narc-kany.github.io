// The Messages self-chat. Deterministic and client-side: an ordered list of topics, each
// with a keyword pattern; the first topic whose pattern matches the question answers it.
// Answers are built from data/portfolio.js so they never drift from Notes or Terminal.
//
// reply(query) → { topic, text: string[], actions: Action[] }
// Action = { label, href }  external or site link, opened in a new tab
//        | { label, open }  in-simulator target: "notes:<id>", "finder:<path>", "safari",
//                           "terminal", "thread:<id>" or "ask:<question>"

import { profile, experience, education, skills, projects, apps, publications, appsCatalogue } from "./portfolio.js";
import { selfChat } from "./recommendations.js";

const link = (label, href) => ({ label, href });
const open = (label, target) => ({ label, open: target });
const ask = (q) => open(q, `ask:${q}`);

const bhogar = projects.find((p) => p.id === "bhogar");
const paper = publications[0];

const TOPICS = [
  {
    topic: "greeting",
    match: /^\s*(hi|hey|hello|yo|hola|namaste|vanakkam|good (morning|afternoon|evening))\b/,
    answer: () => ({
      text: [
        `Hey! I'm ${profile.name.split(" ")[0]}, ${profile.headline} at ${profile.company}. Ask me anything about my work, or tap a chip below.`,
      ],
      actions: selfChat.chips.slice(0, 3).map(ask),
    }),
  },
  {
    topic: "resume",
    match: /\b(resume|résumé|cv|curriculum)\b/,
    answer: () => ({
      text: [`Here's my résumé as a PDF. The short version: ${profile.experienceYears} years, from RPA to production Agentic AI.`],
      actions: [link("Open Resume.pdf", profile.resume), open("About folder", "finder:/portfolio/about")],
    }),
  },
  {
    topic: "connect",
    match: /\b(connect|contact|e-?mail|mail|reach|hire|hiring|linkedin|github|talk|message you)\b/,
    answer: () => ({
      text: [
        `Happy to talk about agentic systems, applied ML or a role. I'm based in ${profile.location}.`,
        `Email is fastest: ${profile.email}.`,
      ],
      actions: [
        link("Email", `mailto:${profile.email}`),
        link("LinkedIn", profile.linkedin),
        link("GitHub", profile.github),
        link("Medium", profile.medium),
        open("Contact card", "notes:contact"),
      ],
    }),
  },
  {
    topic: "jev",
    match: /\bjev\b|system[\s-]?1|llm[\s-]?as[\s-]?a[\s-]?judge|\brout(e|ing)\b|rubric/,
    answer: () => ({
      text: [
        "Jev System-1 is the decision-routing layer: each request is classified and routed to the right skill, tool or model before any expensive reasoning runs.",
        "Routes are scored by automated LLM-as-a-Judge rubrics, so quality is measured per decision instead of eyeballed.",
        "Tools are reached over MCP against PostgreSQL and AWS S3, with latency, determinism and failure modes designed in from the start.",
      ],
      actions: [open("Team feedback", "thread:anish-goswami"), ask("Multi-Agent & MCP"), ask("AWS · GCP · Postgres")],
    }),
  },
  {
    topic: "bhogar",
    match: /bhogar|quantum|pennylane|rdkit|\bdrug|molecul|irjet|alzheimer/,
    answer: () => ({
      text: [
        `${bhogar.title}: ${bhogar.summary}`,
        "Architecture: RDKit turns molecules into features, a hybrid PennyLane + PyTorch model (quantum circuit layers inside a classical network) predicts molecular properties, and the pipeline is served as a live API.",
        `Published in ${paper.venue.replace(" - ", ", ")}: “${paper.title}”.`,
      ],
      actions: [link("GitHub repo", bhogar.repo), link("IRJET paper", paper.url), open("Academic note", "thread:bits-faculty")],
    }),
  },
  {
    topic: "dodi",
    match: /\bdodi\b|dope digit|latent space|medium|blog|article|writ(e|ing)|publication|youtube|reels/,
    answer: () => ({
      text: [
        "dodi (“dope digit”) is my AI/ML studio: no hype, just how modern AI systems work under the hood.",
        "Deep dives go out on Medium, including the Latent Space publication I founded, with visual breakdowns and infographics on LinkedIn and short-form explainers.",
        "Every piece is backed by shipped code: Vectorless RAG, GraphRAG, MCP extractors, DAG orchestrators and browser-native AI playgrounds.",
      ],
      actions: [
        link("Latent Space", profile.latentSpace),
        link(`Medium ${profile.mediumHandle}`, profile.medium),
        open("Reading List", "safari"),
        open("dodi thread", "thread:dodi"),
      ],
    }),
  },
  {
    topic: "agents",
    match: /multi[\s-]?agent|\bmcp\b|langgraph|langchain|\bagents?\b|agentic|orchestrat|\badk\b/,
    answer: () => ({
      text: [
        "LangGraph orchestrates the agents as an explicit graph: planner, specialist and reviewer nodes with shared state, so every step is inspectable and retryable.",
        "MCP standardises tool access, so agents call databases, document stores and APIs through one governed interface instead of bespoke glue.",
        "At EXL that means LangChain agents with modular tools, memory routing and dynamic retrieval; in the open, the Marketing System runs Google ADK + Gemini with MCP tools.",
      ],
      actions: [
        link("Marketing System repo", projects.find((p) => p.id === "marketing-system").repo),
        open("DAG Visualizer", "finder:/portfolio/apps"),
        ask("Jev & System-1 AI"),
      ],
    }),
  },
  {
    topic: "cloud",
    match: /\baws\b|\bgcp\b|google cloud|azure|postgres|\bs3\b|\bcloud\b|infra|database|\bsql\b|pipeline/,
    answer: () => ({
      text: [
        "PostgreSQL is the relational backbone, AWS S3 holds documents and artefacts, and GCP runs the cloud pipelines around them, all reached by agents through MCP tool calls.",
        "The same pattern carries vision and document-intelligence pipelines from prototype to enterprise delivery; on Azure it's OpenAI on Azure AI Studio with FAISS + Azure Cognitive Search for RAG.",
      ],
      actions: [open("Manager feedback", "thread:gaurav-devarani"), open("Skills & Tools", "notes:skills")],
    }),
  },
  {
    topic: "education",
    match: /educat|degree|\bbits\b|pilani|universit|college|stud(y|ied)|m\.?\s?tech|\bbe\b|anna|dissertation/,
    answer: () => ({
      text: education.map((e) => `${e.school}: ${e.degree}, ${e.field} (${e.period}).`),
      actions: [open("Education", "notes:education"), ask("Bhogar (Quantum ML)")],
    }),
  },
  {
    topic: "experience",
    match: /\bwork(ing|ed)?\b|\bjob\b|experience|company|employ|\bexl\b|ttec|serendebyte|career|current(ly)?|\brole\b/,
    answer: () => ({
      text: [
        `I'm a ${experience[0].role} at ${experience[0].company} (${experience[0].period}).`,
        ...experience.slice(1).map((j) => `Before that: ${j.role} at ${j.company} (${j.period}).`),
      ],
      actions: [open("Experience", "notes:experience"), open("Recommendations", "thread:ramar-periyaraju")],
    }),
  },
  {
    topic: "apps",
    match: /\bapps?\b|demo|playground|interactive|\btry\b|visuali[sz]er|sandbox/,
    answer: () => ({
      text: [
        "Live, in-browser tools you can try right now:",
        ...apps.map((a) => `• ${a.title}: ${a.summary}`),
      ],
      actions: [open("Apps folder", "finder:/portfolio/apps"), link("Apps catalogue", appsCatalogue)],
    }),
  },
  {
    topic: "location",
    match: /\bbased\b|location|\blive in\b|where do you live|located|chennai|\bcity\b|where are you/,
    answer: () => ({
      text: [`I'm based in ${profile.location}, and open to remote collaboration.`],
      actions: [ask("Let's Connect")],
    }),
  },
  {
    topic: "projects",
    match: /project|built|\bbuild|portfolio|repo|shipped/,
    answer: () => ({
      text: [
        "Flagship builds:",
        ...projects.map((p) => `• ${p.title} (${p.subtitle}): ${p.brief ?? p.summary}`),
      ],
      actions: [open("Projects folder", "finder:/portfolio/projects"), link("GitHub", profile.github)],
    }),
  },
  {
    topic: "skills",
    match: /skill|stack|\btech|tools?\b|language|framework|know/,
    answer: () => ({
      text: skills.map((s) => `${s.group}: ${s.items.join(", ")}.`),
      actions: [open("Skills & Tools", "notes:skills")],
    }),
  },
];

const fallback = () => ({
  topic: "fallback",
  text: ["I don't have a scripted answer for that one. Try one of these, or ask about my experience, projects, education or résumé."],
  actions: selfChat.chips.map(ask),
});

export function reply(query) {
  const q = String(query || "").toLowerCase().trim();
  if (!q) return fallback();
  for (const t of TOPICS) {
    if (t.match.test(q)) return { topic: t.topic, ...t.answer() };
  }
  return fallback();
}

export const TOPIC_IDS = TOPICS.map((t) => t.topic);

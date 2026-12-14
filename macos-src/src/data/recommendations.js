// Messages sidebar content, as supplied by Sivanesh. Thread order is the sidebar order.
// kind "linkedin" = verbatim LinkedIn recommendation; kind "note" = team / manager /
// academic / brand note. The header badge styles the two differently.

export const selfChat = {
  id: "me",
  name: "Sivanesh S",
  preview: "Ask about Jev System-1 models, AWS/GCP/Postgres AI stacks, dodi, or tap a chip...",
  chips: [
    "Jev & System-1 AI",
    "AWS · GCP · Postgres",
    "What is dodi?",
    "Bhogar (Quantum ML)",
    "Multi-Agent & MCP",
    "Let's Connect",
  ],
};

export const threads = [
  {
    id: "anish-goswami",
    name: "Anish Goswami",
    role: "AI & GenAI Lead",
    badge: "Team Feedback · Agentic Systems & Jev System-1",
    kind: "note",
    preview: "Built System-1 routing (Jev) + MCP governance + Postgres/AWS from zero.",
    messages: [
      "Most engineers stop at wrapper demos — Sivanesh actually architects production cognitive systems from first principles.",
      "Watching him wire up Jev System-1 decision routing models, automated LLM-as-a-Judge scoring rubrics, and MCP tool-calling across PostgreSQL and AWS S3 completely raised the bar for our GenAI stack.",
      "Whether it's LangGraph multi-agent orchestration or cognitive skill governance, he thinks about latency, determinism, and failure modes before anyone else asks.",
      "Rare mix of deep ML instincts and hardcore backend systems engineering.",
    ],
  },
  {
    id: "gaurav-devarani",
    name: "Gaurav Devarani",
    role: "Engineering Manager",
    badge: "Manager Feedback · Cloud AI & Enterprise Delivery",
    kind: "note",
    preview: "Gave him a blank slate on AWS/GCP/Postgres — he shipped real-time vision AI.",
    messages: [
      "Honestly was pleasantly surprised working with Sivanesh — you hand him an ambiguous AI problem and he comes back with a running architecture instead of a slide deck.",
      "He's just as comfortable tuning multi-agent vision and document intelligence pipelines as he is hardening the underlying infra across AWS, GCP, and PostgreSQL.",
      "Zero hand-holding, zero ego, and he consistently turns tight enterprise timelines into clean, patent-grade engineering.",
    ],
  },
  {
    id: "dodi",
    name: "dodi (Dope Digit)",
    role: "Founder's AI/ML Lab · Technical Writing, Visuals & Open Source",
    badge: "Brand & Community · @sivanesh.developer69",
    kind: "note",
    preview: "No AI hype. Just Vectorless RAG, GraphRAG & agent internals made visual.",
    messages: [
      "dodi ('dope digit') is Sivanesh's AI/ML studio — built to strip away buzzwords and show how modern AI systems actually work under the hood.",
      "On Medium (including Latent Space), LinkedIn, YouTube, and Reels, dodi breaks down gnarly architectures into crisp deep dives, infographics, and short-form visual explainers.",
      "Every concept is backed by shipped code: Vectorless RAG engines, Neo4j + LanceDB GraphRAG apps, lossless MCP PDF extractors, DAG orchestrators, and browser-native AI playgrounds.",
      "Want the receipts? Open Safari for the articles or Finder to inspect the live builds.",
    ],
    actions: [
      { label: "Open Safari", open: "safari" },
      { label: "Open Finder", open: "finder:/portfolio/apps" },
    ],
  },
  {
    id: "bits-faculty",
    name: "BITS Pilani Faculty Advisor",
    role: "M.Tech. AI & ML Dissertation Review · BITS Pilani",
    badge: "Academic Note · Final Year Capstone (Bhogar)",
    kind: "note",
    preview: "Quantum ML + drug discovery shipped as a live API? Instant standout.",
    messages: [
      "Sivanesh's final-year M.Tech. capstone, Bhogar, caught our attention immediately during the dissertation defense.",
      "Instead of leaving hybrid Quantum Machine Learning in a static notebook, he combined PennyLane, PyTorch, and RDKit for molecular property prediction and drug discovery — and shipped it as a live deployed API.",
      "Seeing Bhogar go on to research publication in IRJET was completely earned.",
    ],
  },
  {
    id: "ramar-periyaraju",
    name: "Ramar Periyaraju",
    role: "Analyst at Scotiabank",
    badge: "LinkedIn Recommendation · Managed Sivanesh directly (Mar 2025)",
    kind: "linkedin",
    preview: "1.5+ years direct report — \"exceptional technical skills\" on complex systems.",
    messages: [
      "I had the pleasure of working with Sivanesh, who reported directly to me for over 1.5 years.",
      "His technical skills are exceptional, and he has extensive hands-on experience in solving complex Robotics automation issues. Sivanesh excels in both Automation (Selenium) and Robotic Automation.",
      "Keep up the great work, Sivanesh!",
    ],
  },
  {
    id: "boopathy-kumar",
    name: "Boopathy Kumar",
    role: "Founder - Technology Advisory | Digital Process Automation Expert",
    badge: "LinkedIn Recommendation · Managed Sivanesh directly (Sep 2022)",
    kind: "linkedin",
    preview: "Picked up 3 entire tech platforms from scratch — owned them solo.",
    messages: [
      "Sivanesh is a quick learner in the technology space. His capability to self-learn technology in a short time is something I have seen firsthand.",
      "In the span of time he worked with me, he picked up 3 different technology platforms from scratch and was able to handle things by himself without additional support.",
    ],
  },
  {
    id: "inderpreet-singh-arora",
    name: "Inderpreet Singh Arora, PRINCE2®",
    role: "Senior Manager - Intelligent Automation @ JLL | Gen AI | RPA CoE",
    badge: "LinkedIn Recommendation · Managed Sivanesh directly (Oct 2021)",
    kind: "linkedin",
    preview: "Adapts to any stack, coaches teammates, and tackles any challenge head-on.",
    messages: [
      "It was fantastic to work with Sivanesh — an exceptional AA/Pega Developer with a hands-on approach to career coaching, a powerful personality, and genuine loyalty.",
      "He is always capable of adapting to new work environments and taking on any automation challenge.",
      "Very positive attitude towards work. Keep rocking!",
    ],
  },
];

/** Initials for the avatar disc, e.g. "Inderpreet Singh Arora, PRINCE2®" → "IS". */
export function initials(name) {
  return name
    .replace(/\(.*?\)|,.*$/g, "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

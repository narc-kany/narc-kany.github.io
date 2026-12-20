/* Generated from macos-src/src/data/portfolio.js by macos-src/scripts/sync-site.mjs: edit there, not here.
   Read by the Projects shelf and the rolling updates bar. */
window.PROJECTS_DATA = [
  {
    "title": "PDF Extractor Pro",
    "subtitle": "AGENT SKILL · MCP",
    "description": "Most LLM workflows fall apart the moment you hand them a messy PDF—layouts scramble, tables lose alignment, and you have no proof nothing got dropped along the way. I built PDF Extractor Pro as a drop-in AI agent skill that brings deterministic, verified bulk extraction straight into Claude Code, Claude Desktop, Codex, Cursor, Windsurf, and Cline. It ships with a formal SKILL.md spec, predictable Python execution modules, and a native MCP server (pdfx-mcp) you can launch via uvx, while the pdfx CLI handles remote SharePoint, Google Drive, S3, Qdrant, and Neo4j pipelines.",
    "tags": [
      "Agent Skill",
      "MCP",
      "Python",
      "CLI"
    ],
    "image": "./assets/projects/agent-skill-cover.png",
    "link": "https://github.com/narc-kany/pdf_extractor_pro_skill",
    "date": "2026-11-22",
    "isNew": true
  },
  {
    "title": "DAG Orchestrator Skill",
    "spine": "DAG Orchestrator",
    "subtitle": "MULTI-AGENT DAG",
    "description": "When a compound question needs several tools working together, letting an agent stumble through them one by one gets slow and unreliable fast. The DAG Orchestrator Skill turns those requests into a validated, bounded Directed Acyclic Graph, fans independent work out in parallel over MCP, and brings the answers back together with grounded provenance. The reference setup targets a 3,000 ms latency budget—capping execution at 2,600 ms and keeping 400 ms for synthesis—backed by a four-tier epistemic hierarchy that settles conflicting evidence deterministically, enforces confidence thresholds, and abstains instead of guessing. The MCP transport is pluggable, with an in-process transport included for offline evaluation.",
    "tags": [
      "Multi-agent",
      "DAG",
      "MCP",
      "Agent Skill"
    ],
    "image": "./assets/projects/agent-skill-cover.png",
    "link": "https://github.com/narc-kany/dag_orchestrator_skill",
    "date": "2026-11-20",
    "isNew": true
  },
  {
    "title": "Enterprise Payroll Process Automation",
    "spine": "Payroll Automation",
    "subtitle": "AGENTIC IPA · MCP",
    "description": "Classic payroll RPA just replays mouse clicks through an HR screen—it cannot tell a $1,846 prorated paycheck from a $184,600 typo, breaks the moment a vendor moves a button, and leaves a screen recording instead of a real audit trail. I replaced that click-choreography with a modular, typed MCP workflow built around a simple split of trust: language models handle free text, and deterministic code handles the money. Inputs clear guardrails and a closed schema first, then Decimal arithmetic takes over against a data-driven compliance table. It handles batch payroll across federal, CA, NY, and TX rules (FICA, SDI, federal weekly and CA daily 1.5x/2x overtime, bonus supplemental withholding, 401(k) caps, garnishments, and proration), pauses for human review on anomalies (confidence below 0.85, variance above $10,000, or tax rate outside 5–55%), and simulates encrypted payslip delivery restricted to corporate mailboxes.",
    "tags": [
      "Agentic IPA",
      "MCP",
      "Human in the loop",
      "Guardrails"
    ],
    "image": "./assets/projects/agent-skill-cover.png",
    "link": "https://github.com/narc-kany/payroll-automation-skill",
    "date": "2026-11-18",
    "isNew": true
  },
  {
    "title": "Dharma: AI-Powered Legal GraphRAG",
    "spine": "Dharma",
    "subtitle": "LEGAL GRAPHRAG",
    "description": "Legal questions rarely live inside a single paragraph—one statute points to an amendment, which ties into a precedent or procedural rule. Vector search alone finds similar phrasing, but misses how those pieces actually connect. I built Dharma as an end-to-end Legal GraphRAG system for Indian legal frameworks, pairing vector similarity with a structured knowledge graph so retrieval captures both wording and the relationships behind it.",
    "tags": [
      "GraphRAG",
      "Knowledge graph",
      "Vector search",
      "Legal"
    ],
    "image": "./assets/blogs/legal.png",
    "link": "https://github.com/narc-kany/dharma",
    "date": "2026-06-08",
    "isNew": false
  },
  {
    "title": "Bhogar",
    "subtitle": "Quantum AI",
    "description": "A hybrid classical-quantum pipeline for intelligent drug discovery, designed to identify novel therapeutic candidates for complex neurological disorders like Alzheimer's.",
    "tags": [
      "PennyLane",
      "PyTorch",
      "RDKit",
      "Quantum ML"
    ],
    "image": "./assets/projects/Bhogar.png",
    "link": "https://github.com/narc-kany/Bhogar"
  },
  {
    "title": "PAS-FDR",
    "subtitle": "Sustainable AI",
    "description": "Sustainability Architect is a multi-agent, AI-powered framework designed to support sustainable financial data reuse infrastructure.",
    "tags": [
      "Multi-agent",
      "LLM",
      "Data infrastructure"
    ],
    "image": "./assets/projects/PAS-FDR.png",
    "link": "https://github.com/narc-kany/Pluriformic-Architecture-for-Sustainable-Financial-Data-Reuse-PAS-FDR-"
  },
  {
    "title": "Marketing System",
    "subtitle": "AdTech Agents",
    "description": "Multi-agent AI system designed to automate marketing campaign creation using Google ADK and language models like Gemini-2.0.",
    "tags": [
      "Google ADK",
      "Gemini 2.0",
      "MCP",
      "Multi-agent"
    ],
    "image": "./assets/projects/Multi-Agent-Marketing.png",
    "link": "https://github.com/narc-kany/Multi-Agent-Marketing-Workflow-using-Google-ADK-Gemini-and-MCP-Tools"
  },
  {
    "title": "SAHADEV",
    "subtitle": "Vedic Astrology",
    "description": "Detects basic yogas & provides Vimshottari dasa placeholders (integrates with pyjhora or VedicAstro if installed).",
    "tags": [
      "Python",
      "pyjhora",
      "VedicAstro"
    ],
    "image": "./assets/projects/Sahadev.png",
    "link": "https://github.com/narc-kany/Sahadev"
  },
  {
    "title": "MDM",
    "subtitle": "Generative AI",
    "description": "Matryoshka Diffusion Models: A unified, nested diffusion framework that handles multiple resolutions within a single model for high-fidelity image generation.",
    "tags": [
      "Diffusion",
      "Generative AI",
      "PyTorch"
    ],
    "image": "./assets/projects/Matryoshka.png",
    "link": "https://github.com/narc-kany/Matryoshka-Diffusion-Models"
  }
];

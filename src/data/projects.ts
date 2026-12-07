// Every number shown on the site is a Figure with a stated basis.
// Check a claim against the prototype's code before adding it here.

export type EvidenceLabel = "Sourced" | "Modelled" | "Simulated" | "Illustrative";

export interface Figure {
  value: string;
  caption: string;
  label: EvidenceLabel;
  basis: string;
  url?: string;
}

export type GroupId = "revenue" | "access" | "safety";

export const GROUPS: { id: GroupId; title: string; blurb: string }[] = [
  { id: "revenue", title: "Protect revenue", blurb: "Denials, revenue cycle and value-based care." },
  { id: "access", title: "Speed up access", blurb: "Prior authorization and hospital at home." },
  { id: "safety", title: "Deploy AI safely", blurb: "Governance, decision support, interoperability and test data." },
];

export type Tag = "Clinical Intelligence" | "Financial Optimization" | "Strategic Governance";

export interface Project {
  slug: string;
  name: string;
  group: GroupId;
  tag: Tag;
  question: string;
  problem: string;
  market?: Figure;
  decision: string;
  built: string;
  shows: string;
  figure?: Figure;
  grounding: { text: string; url?: string };
  approach: string;
  stack: string[];
  limits: string[];
  related: string;
  github: string;
  live: string | null;
  simulation?: string;
  // Demo URL that is dead or asleep. Move it back to `live` once redeployed.
  offlineDemo?: string;
}

const KFF_2024 = "https://www.kff.org/medicare/medicare-advantage-insurers-made-nearly-53-million-prior-authorization-determinations-in-2024/";
const PREMIER_2023 = "https://premierinc.com/newsroom/blog/claims-adjudication-costs-providers-25-7-billion";
const CMS_0057 = "https://www.cms.gov/newsroom/fact-sheets/cms-interoperability-prior-authorization-final-rule-cms-0057-f";
const AZURE_FHIR = "https://learn.microsoft.com/en-us/azure/healthcare-apis/fhir/fhir-faq";
const HAIRA_PREPRINT = "https://www.medrxiv.org/content/10.1101/2024.12.30.24319785.full.pdf";

export const projects: Project[] = [
  {
    slug: "claims-denial",
    name: "Claims Denial Workflow Agent",
    group: "revenue",
    tag: "Financial Optimization",
    question: "Where can we stop denials before they happen?",
    problem: "Most denial work starts after the claim has already bounced. Teams rework the same root causes month after month.",
    market: {
      value: "$25.7B",
      caption: "Estimated US provider spend on claims adjudication in 2023",
      label: "Sourced",
      basis: "Premier survey of 280 hospitals, extrapolated nationally.",
      url: PREMIER_2023,
    },
    decision: "A revenue cycle leader chooses between more staff on the denial queue and prevention before submission. Prevention only pays if the root causes are ones the front end can change.",
    built: "A denial taxonomy, a workflow that sorts denials by root cause and a savings calculator.",
    shows: "At the calculator's default settings, preventing a fifth of denials is worth about $1.0M a year. The result is driven by claim value and write-off rate far more than by rework cost.",
    figure: {
      value: "$1.0M",
      caption: "Annual value at default settings",
      label: "Modelled",
      basis: "15,000 denials a year, 20% prevented, $35 rework cost each, $2,000 average claim, 15% otherwise written off.",
    },
    grounding: { text: "CARC and RARC denial codes as reported on the X12 835 remittance advice." },
    approach: "Synthetic claims flow through intake, analysis, remediation and scoring steps. A Streamlit dashboard shows the results.",
    stack: ["Python", "FastAPI", "Streamlit"],
    limits: [
      "The claim risk score is a random placeholder. No prediction model is trained.",
      "The agent steps are simple stand-ins and call no language model.",
      "All claims are synthetic. A real rollout needs remittance history and a measured baseline.",
    ],
    related: "hcls-revenue-cycle",
    github: "https://github.com/basebattle/claims-denial-agent",
    live: null,
    offlineDemo: "https://claims-denial-agent.streamlit.app",
  },
  {
    slug: "hcls-revenue-cycle",
    name: "Revenue Cycle Dashboard",
    group: "revenue",
    tag: "Financial Optimization",
    question: "Where is revenue leaking before month-end reports show it?",
    problem: "Month-end reporting finds leakage weeks after the chance to correct it has passed.",
    decision: "A CFO chooses between faster reporting on the same measures and spending on anomaly detection. Detection is only worth it if someone owns the follow-up.",
    built: "A dashboard of revenue cycle measures with anomaly flags and plain-language questions.",
    shows: "A finance leader can see the standard measures and the outliers in one place, then ask follow-up questions without waiting for an analyst.",
    grounding: { text: "HFMA revenue cycle measure definitions." },
    approach: "Synthetic claims feed a measure calculator and an anomaly check. A language model parses questions when an API key is present.",
    stack: ["Python", "Streamlit", "Pandas", "Claude API"],
    limits: [
      "All data is synthetic.",
      "Some measures use fixed placeholder constants, and trend arrows are random.",
      "Without an API key the answers are canned.",
    ],
    related: "claims-denial",
    github: "https://github.com/basebattle/revenue-cycle-dashboard",
    live: null,
    offlineDemo: "https://payvider-dashboard.streamlit.app",
  },
  {
    slug: "vbc-analyzer",
    name: "VBC Reimbursement Analyzer",
    group: "revenue",
    tag: "Financial Optimization",
    question: "Should we take on downside risk in a value-based contract?",
    problem: "Downside risk gets signed before anyone has modelled cost per episode against the benchmark.",
    decision: "Finance and service line leaders choose between upside-only, two-sided risk or staying in fee for service. A wrong call shows up as a repayment a year later.",
    built: "An oncology episode cost model with sliders for benchmark, risk adjustment and payment terms.",
    shows: "Moving the benchmark and risk factor shows how quickly a contract flips from shared savings to repayment.",
    grounding: { text: "Episode-based oncology payment design. CMS ran this as the Oncology Care Model, followed by the Enhancing Oncology Model." },
    approach: "A dbt pipeline on DuckDB builds episodes from claims. A Streamlit page runs the scenarios.",
    stack: ["dbt", "DuckDB", "Streamlit", "Python"],
    limits: [
      "Risk weights are hand-set for a few diagnoses. This is not the CMS-HCC model.",
      "Data is synthetic and the dashboard falls back to dummy values without the database.",
      "A real decision needs the contract terms and two or more years of claims.",
    ],
    related: "claims-denial",
    github: "https://github.com/basebattle/vbc-analyzer",
    live: null,
    offlineDemo: "https://vbc-analyzer.streamlit.app",
  },
  {
    slug: "prior-auth",
    name: "Prior Authorization Pipeline",
    group: "access",
    tag: "Clinical Intelligence",
    question: "Can prior auth be automated without adding clinical risk?",
    problem: "Staff assemble evidence by hand, and care waits while they do it. Few denials are appealed, yet most appeals succeed.",
    market: {
      value: "80.7%",
      caption: "Share of appealed Medicare Advantage prior auth denials overturned in 2024",
      label: "Sourced",
      basis: "KFF analysis of CMS data. Only 11.5% of the 4.1 million denials were appealed.",
      url: KFF_2024,
    },
    decision: "Operations and clinical leaders choose which steps an agent may do alone and which need a clinician. Automating the judgement step is where the clinical risk sits.",
    built: "A multi-step agent workflow from intake to a draft decision or appeal.",
    shows: "Evidence gathering, provider checks and drafting can run as separate, inspectable steps. A person can review each one before anything is sent.",
    grounding: {
      text: "The CMS Interoperability and Prior Authorization Final Rule (CMS-0057-F). Impacted payers have had 72 hour and 7 day decision limits since January 2026, and their prior authorization APIs are due in January 2027.",
      url: CMS_0057,
    },
    approach: "A LangGraph workflow with steps for triage, provider verification, clinical validation, medical necessity, denial risk, decision drafting and appeals.",
    stack: ["Python", "LangGraph", "Claude API", "FastAPI", "Next.js"],
    limits: [
      "Guideline lookup, record retrieval and document reading are simulated.",
      "No turnaround or approval rate has been measured.",
      "A real rollout needs payer policy content, EHR integration and clinical sign-off.",
    ],
    related: "fhir-mcp-bridge",
    github: "https://github.com/basebattle/prior-auth-pipeline",
    live: "https://prior-auth-pipeline.vercel.app",
  },
  {
    slug: "hah-monitoring",
    name: "Hospital-at-Home Intelligence Layer",
    group: "access",
    tag: "Clinical Intelligence",
    question: "Are we ready to run hospital at home under the CMS waiver?",
    problem: "Home monitoring produces vital signs. It does not say who needs a nurse in the next hour or whether the programme meets its conditions.",
    decision: "A health system chooses whether to run acute care at home and what staffing and escalation it takes to do it safely.",
    built: "A monitoring view with early warning scores, escalation alerts and a waiver checklist.",
    shows: "A standard early warning score can drive triage across a home census, with the waiver conditions tracked next to it.",
    grounding: { text: "NEWS2, the National Early Warning Score, and the CMS Acute Hospital Care at Home waiver conditions." },
    approach: "A Python simulator produces vital signs. Rules score and flag each patient in Streamlit.",
    stack: ["Python", "Streamlit", "NEWS2", "FHIR R4"],
    limits: [
      "Vital signs are simulated. No devices are connected.",
      "Escalation accuracy has not been tested against outcomes.",
      "NEWS2 comes from the UK. A US programme needs its own clinical governance.",
    ],
    related: "synthea-cohorts",
    github: "https://github.com/basebattle/hah-intelligence",
    live: null,
    offlineDemo: "https://hah-intelligence.streamlit.app",
  },
  {
    slug: "haira",
    name: "HAIRA Governance Assessment Tool",
    group: "safety",
    tag: "Strategic Governance",
    question: "Is the organisation ready to put AI into clinical workflows?",
    problem: "Governance checklists rarely say how mature an organisation is or what to fix first.",
    decision: "Executives choose whether to scale clinical AI now or close governance gaps first.",
    built: "A web assessment that scores seven domains on a five-level scale and lists priority actions.",
    shows: "A leadership team can get a first maturity profile in one sitting and see where it is weakest.",
    figure: {
      value: "35",
      caption: "Questions across seven governance domains",
      label: "Sourced",
      basis: "Question set in the tool's public repository.",
      url: "https://github.com/basebattle/haira-assessment",
    },
    grounding: { text: "HAIRA, the Healthcare AI Governance Readiness Assessment maturity model by Hussein and colleagues.", url: HAIRA_PREPRINT },
    approach: "A Next.js app with the question set, scoring rules, a radar chart and recommendations.",
    stack: ["Next.js", "Supabase", "Recharts", "Tailwind"],
    limits: [
      "The domain names and questions are my adaptation and differ from the published model.",
      "The peer benchmarks are placeholder values, not survey data.",
      "Self-assessment is a starting point, not an audit.",
    ],
    related: "cds-hooks",
    github: "https://github.com/basebattle/haira-assessment",
    live: "https://haira-assessment.vercel.app",
  },
  {
    slug: "cds-hooks",
    name: "CDS Hooks Reasoning Engine",
    group: "safety",
    tag: "Clinical Intelligence",
    question: "Can a clinician see why AI decision support fired?",
    problem: "Rule-based alerts give little reason for firing, and clinicians learn to dismiss them.",
    decision: "A clinical informatics leader chooses whether generated rationales belong in the ordering workflow and who answers for them.",
    built: "A CDS Hooks service that returns cards with a plain-language rationale.",
    shows: "A rationale and its source can travel with the alert inside the standard card format.",
    grounding: {
      text: "HL7 CDS Hooks. ONC's HTI-1 rule introduced transparency requirements for certified decision support, and the HTI-5 final rule of October 2026 removed the model card requirements for predictive tools. Buyers now have to ask for that transparency themselves.",
    },
    approach: "A FastAPI service answers the hook, with a Next.js front end to inspect the cards.",
    stack: ["CDS Hooks", "FHIR R4", "FastAPI", "Next.js"],
    limits: [
      "The reasoning engine is a stand-in that returns scripted cards. No language model is called.",
      "Alert specificity and acceptance have not been measured.",
    ],
    related: "haira",
    github: "https://github.com/basebattle/cds-analytics",
    live: "https://cds-analytics-app.vercel.app",
  },
  {
    slug: "synthea-cohorts",
    name: "Synthetic Patient Cohort Generator",
    group: "safety",
    tag: "Clinical Intelligence",
    question: "How do we test AI without touching patient data?",
    problem: "Privacy review slows every early test, long before anyone knows whether an idea is worth it.",
    decision: "Data and compliance leaders choose what can be proven on synthetic records and what must wait for real ones.",
    built: "A generator for three synthetic cohorts as FHIR bundles.",
    shows: "Oncology, readmission and hospital-at-home test records can be produced and inspected with no patient data involved.",
    grounding: { text: "HL7 FHIR R4 bundles." },
    approach: "A Python script writes the bundles and a Streamlit app browses and exports them.",
    stack: ["Python", "Streamlit", "FHIR R4"],
    limits: [
      "Records come from a simple random generator, not from the Synthea simulator.",
      "The cohorts have not been validated against CMS data.",
      "Synthetic data can test plumbing. It cannot prove clinical performance.",
    ],
    related: "fhir-llm-gateway",
    github: "https://github.com/basebattle/synthea-cohort-generator",
    live: null,
    offlineDemo: "https://synthea-cohort-generator.streamlit.app",
  },
  {
    slug: "fhir-mcp-bridge",
    name: "Agentic FHIR-MCP Bridge",
    group: "safety",
    tag: "Clinical Intelligence",
    question: "How do we connect AI agents to the EHR without a custom build per vendor?",
    problem: "Each new AI use case tends to bring its own EHR integration project.",
    decision: "A CIO chooses between point integrations and one governed access layer that every agent uses.",
    built: "A Model Context Protocol server over FHIR, with a simulator that shows each step an agent takes.",
    shows: "Agents can call a small set of defined tools, and every call can be traced.",
    grounding: { text: "HL7 FHIR R4 and the Model Context Protocol." },
    approach: "A Python MCP server with typed inputs and terminology lookups, plus a Next.js simulator.",
    stack: ["Python", "FastMCP", "Pydantic", "Next.js"],
    limits: [
      "Runs against test data, not a production EHR.",
      "Integration effort and latency have not been benchmarked.",
      "A real rollout needs consent, access control and audit review.",
    ],
    related: "fhir-llm-gateway",
    github: "https://github.com/basebattle/FHIR-MCP-data-bridge",
    live: "https://v3-ehr-simulator.vercel.app/",
    simulation: "https://v3-ehr-simulator.vercel.app/simulator",
  },
  {
    slug: "fhir-llm-gateway",
    name: "FHIR-to-LLM Clinical Data Gateway",
    group: "safety",
    tag: "Clinical Intelligence",
    question: "Can an LLM work against our FHIR server under enterprise security?",
    problem: "A demo against open test data says little about authentication and access control.",
    decision: "A CTO chooses which FHIR platform and authentication pattern agents will be allowed to use.",
    built: "A gateway that switches between static data, a hosted FHIR server and a local one, with a request and trace viewer.",
    shows: "The same agent tools can run against different FHIR backends, including one behind OAuth client credentials.",
    grounding: {
      text: "HL7 FHIR R4 and OAuth 2.0. Microsoft retired the Azure API for FHIR on 30 September 2026 in favour of the FHIR service in Azure Health Data Services.",
      url: AZURE_FHIR,
    },
    approach: "A FastAPI client with three modes and a Next.js playground.",
    stack: ["FastAPI", "Medplum", "OAuth 2.0", "Next.js"],
    limits: [
      "Uses test data only.",
      "It has not been through a security assessment.",
      "SMART on FHIR user launch is not demonstrated.",
    ],
    related: "fhir-mcp-bridge",
    github: "https://github.com/basebattle/fhir-llm-gateway",
    live: "https://fhir-llm-gateway.vercel.app",
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

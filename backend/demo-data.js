export const demoArticle = {
  id: "fed-fomc-2024-07-31",
  headline: "Federal Reserve issues FOMC statement",
  publisher: "Federal Reserve",
  source_url: "https://www.federalreserve.gov/newsevents/pressreleases/monetary20240731a.htm",
  published_at: "2024-07-31T18:00:00Z",
  retrieved_at: "2027-01-01T18:21:56Z",
  data_origin: "demo",
  freshness: "historical",
  excerpt: "The Federal Open Market Committee decided to maintain the target range for the federal funds rate at 5-1/4 to 5-1/2 percent."
};

export const demoAnalysis = {
  headline: "Federal Reserve issues FOMC statement",
  event_category: "MONETARY_POLICY",
  summary: "The Federal Open Market Committee maintained the federal funds rate target range at 5-1/4 to 5-1/2 percent. The decision is a verified fact from the official Federal Reserve release; its market effect remains uncertain.",
  key_facts: [
    { claim_id: "fact_001", claim_type: "VERIFIED_FACT", claim: "The Federal Open Market Committee decided to maintain the target range for the federal funds rate at 5-1/4 to 5-1/2 percent.", source_ids: ["source_001"], confidence: "HIGH", evidence_status: "SUPPORTED" }
  ],
  interpretations: [
    { claim_id: "interp_001", claim_type: "AI_INTERPRETATION", claim: "Maintaining the target range may support a stable policy-rate environment, which can influence discount rates used to value growth stocks.", source_ids: ["source_001"], confidence: "MEDIUM", evidence_status: "PARTIAL" }
  ],
  scenarios: [
    { claim_id: "scenario_001", claim_type: "SCENARIO", claim: "If investors interpret the decision as delaying cuts, technology valuations could face pressure because higher discount rates may reduce the present value of future earnings.", source_ids: [], confidence: "LOW", evidence_status: "NO_SOURCE" },
    { claim_id: "scenario_002", claim_type: "SCENARIO", claim: "If investors expect future cuts and inflation continues to cool, growth stocks could benefit from lower expected discount rates.", source_ids: [], confidence: "LOW", evidence_status: "NO_SOURCE" }
  ],
  risks: [
    { claim_id: "risk_001", claim_type: "UNCERTAINTY", claim: "Market expectations may already reflect the decision, so the announcement may not produce a large price move.", source_ids: [], confidence: "MEDIUM", evidence_status: "NO_SOURCE" },
    { claim_id: "risk_002", claim_type: "UNCERTAINTY", claim: "Future economic data could change the policy path and overturn current expectations.", source_ids: [], confidence: "MEDIUM", evidence_status: "NO_SOURCE" }
  ],
  uncertainties: [
    { claim_id: "uncert_001", claim_type: "UNCERTAINTY", claim: "The actual market effect of this decision is uncertain and depends on investor expectations, inflation data, employment data, and other shocks.", source_ids: [], confidence: "LOW", evidence_status: "NO_SOURCE" }
  ],
  entities: [
    { name: "Federal Reserve", type: "ORGANIZATION", relationship: "Central bank that announced the policy decision" },
    { name: "Technology sector", type: "SECTOR", relationship: "Potentially sensitive to discount-rate and growth-valuation assumptions" },
    { name: "NVIDIA", type: "COMPANY", relationship: "Example growth company; relationship is a general mechanism, not event-specific evidence" },
    { name: "Apple", type: "COMPANY", relationship: "Example growth/large-cap company; relationship is a general mechanism, not event-specific evidence" }
  ],
  graph_nodes: [
    { id: "event", label: "Fed policy decision", type: "EVENT", x: 80, y: 215 },
    { id: "factor", label: "Interest-rate expectations", type: "FACTOR", x: 285, y: 215 },
    { id: "sector", label: "Technology sector", type: "SECTOR", x: 490, y: 215 },
    { id: "nvidia", label: "NVIDIA", type: "COMPANY", x: 695, y: 110 },
    { id: "apple", label: "Apple", type: "COMPANY", x: 695, y: 320 },
    { id: "asset", label: "Growth-stock valuations", type: "ASSET", x: 900, y: 215 }
  ],
  graph_edges: [
    { from: "event", to: "factor", explanation: "A policy-rate decision can change investor expectations about future rates, but the announcement does not guarantee a future move.", evidence_status: "PARTIAL", is_general_mechanism: true },
    { from: "factor", to: "sector", explanation: "Interest-rate expectations can affect discount rates and valuations, especially for companies whose value depends on long-duration future earnings.", evidence_status: "PARTIAL", is_general_mechanism: true },
    { from: "sector", to: "nvidia", explanation: "NVIDIA is shown as an example technology company. This edge is a general economic mechanism, not evidence that this Fed decision specifically caused NVIDIA's price to move.", evidence_status: "UNSUPPORTED", is_general_mechanism: true },
    { from: "sector", to: "apple", explanation: "Apple is shown as an example technology company. This edge is a general economic mechanism, not event-specific evidence.", evidence_status: "UNSUPPORTED", is_general_mechanism: true },
    { from: "nvidia", to: "asset", explanation: "A change in expected discount rates may influence growth-stock valuations, but company-specific earnings and other factors may dominate.", evidence_status: "UNSUPPORTED", is_general_mechanism: true },
    { from: "apple", to: "asset", explanation: "A change in expected discount rates may influence large-cap growth valuations, but company-specific earnings and other factors may dominate.", evidence_status: "UNSUPPORTED", is_general_mechanism: true }
  ],
  sources: [
    { source_id: "source_001", title: "Federal Reserve issues FOMC statement", publisher: "Federal Reserve", source_url: "https://www.federalreserve.gov/newsevents/pressreleases/monetary20240731a.htm", published_at: "2024-07-31T18:00:00Z", retrieved_at: "2027-01-01T18:21:56Z", excerpt: "The Federal Open Market Committee decided to maintain the target range for the federal funds rate at 5-1/4 to 5-1/2 percent." }
  ],
  overall_assessment: "The official decision is clear, but the market effect is uncertain. Investors should distinguish the verified policy decision from interpretations about valuations and scenarios about future rate expectations."
};

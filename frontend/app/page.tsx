"use client";

import { useEffect, useState } from "react";

type Claim = {
  claim_id: string;
  claim_type: "VERIFIED_FACT" | "AI_INTERPRETATION" | "SCENARIO" | "UNCERTAINTY";
  claim: string;
  source_ids: string[];
  confidence: "LOW" | "MEDIUM" | "HIGH";
  evidence_status: "SUPPORTED" | "PARTIAL" | "UNSUPPORTED" | "NO_SOURCE";
};

type Source = {
  source_id: string;
  title: string;
  publisher: string;
  source_url: string;
  published_at: string;
  retrieved_at: string;
  excerpt: string;
};

type GraphNode = {
  id: string;
  label: string;
  type: "EVENT" | "FACTOR" | "SECTOR" | "COMPANY" | "ASSET";
  x: number;
  y: number;
};

type GraphEdge = {
  from: string;
  to: string;
  explanation: string;
  evidence_status: "SUPPORTED" | "PARTIAL" | "UNSUPPORTED";
  is_general_mechanism: boolean;
};

type Analysis = {
  headline: string;
  event_category: string;
  summary: string;
  key_facts: Claim[];
  interpretations: Claim[];
  scenarios: Claim[];
  risks: Claim[];
  uncertainties: Claim[];
  entities: { name: string; type: string; relationship: string }[];
  graph_nodes: GraphNode[];
  graph_edges: GraphEdge[];
  sources: Source[];
  overall_assessment: string;
};

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const demoArticle = {
  headline: "Federal Reserve issues FOMC statement",
  publisher: "Federal Reserve",
  source_url: "https://www.federalreserve.gov/newsevents/pressreleases/monetary20240731a.htm",
  published_at: "2024-07-31T18:00:00Z",
  text: "The Federal Open Market Committee decided to maintain the target range for the federal funds rate at 5-1/4 to 5-1/2 percent."
};

function formatPublishedAt(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return "Unknown";
  return `${date.toISOString().slice(0, 10)} ${date.toISOString().slice(11, 19)} UTC`;
}

function ClaimCard({ claim, sources }: { claim: Claim; sources: Source[] }) {
  const evidence = claim.source_ids.map((id) => sources.find((s) => s.source_id === id)).filter(Boolean) as Source[];
  return (
    <article className="claim-card">
      <div className="claim-top">
        <span className={`badge ${claim.claim_type.toLowerCase()}`}>{claim.claim_type.replace("_", " ")}</span>
        <span className={`status ${claim.evidence_status.toLowerCase()}`}>{claim.evidence_status}</span>
      </div>
      <p>{claim.claim}</p>
      <div className="claim-meta">
        <span>Confidence: {claim.confidence}</span>
        <span>{evidence.length ? `${evidence.length} source${evidence.length > 1 ? "s" : ""}` : "No source"}</span>
      </div>
      {evidence.map((source) => (
        <a key={source.source_id} href={source.source_url} target="_blank" rel="noreferrer" className="source-link">
          {source.publisher} · {source.title}
        </a>
      ))}
    </article>
  );
}

function ImpactGraph({ analysis }: { analysis: Analysis }) {
  const [selected, setSelected] = useState<string | null>(null);
  const selectedEdge = analysis.graph_edges.find((edge) => `${edge.from}-${edge.to}` === selected);
  return (
    <div className="graph-wrap">
      <svg viewBox="0 0 1000 430" role="img" aria-label="News-to-market impact graph">
        {analysis.graph_edges.map((edge) => {
          const from = analysis.graph_nodes.find((node) => node.id === edge.from);
          const to = analysis.graph_nodes.find((node) => node.id === edge.to);
          if (!from || !to) return null;
          return (
            <g key={`${edge.from}-${edge.to}`}>
              <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} className="edge" />
              <circle
                cx={(from.x + to.x) / 2}
                cy={(from.y + to.y) / 2}
                r="8"
                className="edge-hit"
                onClick={() => setSelected(`${edge.from}-${edge.to}`)}
              />
            </g>
          );
        })}
        {analysis.graph_nodes.map((node) => (
          <g key={node.id} transform={`translate(${node.x},${node.y})`} className="graph-node">
            <circle r="46" className={`node-circle ${node.type.toLowerCase()}`} />
            <text textAnchor="middle" dy="-4" className="node-label">{node.label.split(" ").slice(0, 2).join(" ")}</text>
            <text textAnchor="middle" dy="13" className="node-type">{node.type}</text>
          </g>
        ))}
      </svg>
      <div className="graph-detail">
        {selectedEdge ? (
          <>
            <strong>Why this relationship exists</strong>
            <p>{selectedEdge.explanation}</p>
            <span className="status supported">{selectedEdge.evidence_status}</span>
            {selectedEdge.is_general_mechanism && <span className="badge ai_interpretation">GENERAL ECONOMIC MECHANISM</span>}
          </>
        ) : (
          <p>Click a graph edge to inspect its economic mechanism and evidence status.</p>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [chat, setChat] = useState<{ role: "user" | "assistant"; text: string }[]>([]);
  const [question, setQuestion] = useState("");
  const [mode, setMode] = useState("demo");

  async function runAnalysis() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ headline: demoArticle.headline, text: demoArticle.text, source_url: demoArticle.source_url })
      });
      if (!response.ok) throw new Error(`Analysis failed (${response.status})`);
      const data = await response.json();
      setAnalysis(data.analysis);
      setMode(data.mode);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  }

  async function ask() {
    if (!question.trim() || !analysis) return;
    const current = question.trim();
    setQuestion("");
    setChat((items) => [...items, { role: "user", text: current }]);
    try {
      const response = await fetch(`${API}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: current, analysis })
      });
      if (!response.ok) throw new Error("Chat failed");
      const data = await response.json();
      setChat((items) => [...items, { role: "assistant", text: data.answer }]);
    } catch {
      setChat((items) => [...items, { role: "assistant", text: "Chat is unavailable. Please retry." }]);
    }
  }

  useEffect(() => {
    runAnalysis();
  }, []);

  return (
    <main>
      <nav>
        <a className="brand" href="#">ALPHA<span>LENS</span> AI</a>
        <div className="nav-links"><a href="#analyzer">Analyzer</a><a href="#graph">Impact graph</a><a href="#chat">Ask AlphaLens</a></div>
        <span className={`mode ${mode}`}>{mode.toUpperCase()} · HISTORICAL EVENT</span>
      </nav>

      <section className="hero">
        <div>
          <span className="eyebrow">FINANCIAL NEWS INTELLIGENCE ENGINE</span>
          <h1>Financial News.<br /><em>Finally Explained.</em></h1>
          <p>Understand what moved the market with evidence-backed analysis, economic relationships, and explicit uncertainty.</p>
          <a href="#analyzer" className="cta">Explore Market Intelligence <span>→</span></a>
        </div>
        <div className="hero-panel">
          <span className="panel-label">EVIDENCE-GROUNDED WORKFLOW</span>
          <div className="workflow"><b>01</b><div><strong>Read the event</strong><small>Publisher, timestamp, original source</small></div></div>
          <div className="workflow"><b>02</b><div><strong>Separate claims</strong><small>Facts, interpretations, scenarios, uncertainty</small></div></div>
          <div className="workflow"><b>03</b><div><strong>Trace the evidence</strong><small>Claim-to-source mapping</small></div></div>
          <div className="workflow"><b>04</b><div><strong>Explain the mechanism</strong><small>Event → factor → sector → company → asset</small></div></div>
        </div>
      </section>

      <section id="analyzer" className="section">
        <div className="section-heading">
          <div><span className="eyebrow">PRIMARY DEMONSTRATION</span><h2>AI News Analyzer</h2></div>
          <span className="demo-pill">DEMO · HISTORICAL REAL EVENT</span>
        </div>
        <div className="article-card">
          <div>
            <span className="source-chip">{demoArticle.publisher}</span>
            <h3>{demoArticle.headline}</h3>
            <p>{demoArticle.text}</p>
          </div>
          <div className="article-meta">
            <small>PUBLISHED</small><b>{formatPublishedAt(demoArticle.published_at)}</b>
            <small>ORIGINAL SOURCE</small><a href={demoArticle.source_url} target="_blank" rel="noreferrer">Open Federal Reserve release ↗</a>
            <button onClick={runAnalysis} disabled={loading}>{loading ? "Analyzing…" : "Analyze this event"}</button>
          </div>
        </div>
        {error && <div className="error">{error}</div>}
        {analysis && (
          <div className="analysis-grid">
            <div className="analysis-main">
              <span className="eyebrow">EXECUTIVE ASSESSMENT</span>
              <h2>{analysis.summary}</h2>
              <p className="overall">{analysis.overall_assessment}</p>
              <div className="entities">{analysis.entities.map((entity) => <span key={entity.name}>{entity.name} · {entity.type}</span>)}</div>
            </div>
            <div className="analysis-side">
              <small>EVENT CATEGORY</small><b>{analysis.event_category}</b>
              <small>DATA ORIGIN</small><b>DEMO · HISTORICAL</b>
              <small>PROVIDER</small><b>CURATED FEDERAL RESERVE RELEASE</b>
            </div>
          </div>
        )}
        {analysis && (
          <div className="claims-section">
            <h3>Key facts</h3>
            <div className="claims-grid">{analysis.key_facts.map((claim) => <ClaimCard key={claim.claim_id} claim={claim} sources={analysis.sources} />)}</div>
            <h3>Interpretations and scenarios</h3>
            <div className="claims-grid">{[...analysis.interpretations, ...analysis.scenarios].map((claim) => <ClaimCard key={claim.claim_id} claim={claim} sources={analysis.sources} />)}</div>
            <h3>Risks and uncertainties</h3>
            <div className="claims-grid">{[...analysis.risks, ...analysis.uncertainties].map((claim) => <ClaimCard key={claim.claim_id} claim={claim} sources={analysis.sources} />)}</div>
          </div>
        )}
      </section>

      {analysis && (
        <section id="graph" className="section graph-section">
          <div className="section-heading"><div><span className="eyebrow">NEWS-TO-MARKET IMPACT GRAPH</span><h2>See the mechanism, not just the headline.</h2></div></div>
          <ImpactGraph analysis={analysis} />
        </section>
      )}

      {analysis && (
        <section id="chat" className="section chat-section">
          <div><span className="eyebrow">ASK ALPHALENS</span><h2>Follow the reasoning.</h2><p>Answers use the current analysis and evidence context only.</p></div>
          <div className="chat-box">
            <div className="messages">
              {chat.length === 0 && <p className="chat-empty">Try: “How could this affect technology stocks?”</p>}
              {chat.map((item, index) => <div key={index} className={`message ${item.role}`}>{item.text}</div>)}
            </div>
            <div className="chat-input"><input value={question} onChange={(event) => setQuestion(event.target.value)} onKeyDown={(event) => event.key === "Enter" && ask()} placeholder="Ask about this event…" /><button onClick={ask}>Ask</button></div>
          </div>
        </section>
      )}

      <footer>
        <div><b>ALPHA<span>LENS</span> AI</b><p>Evidence-grounded financial news intelligence.</p></div>
        <p>Financial education, not individualized investment advice. Potential impacts are scenarios, not predictions or guarantees.</p>
      </footer>
    </main>
  );
}

import test from "node:test";
import assert from "node:assert/strict";
import { demoAnalysis, demoArticle } from "../demo-data.js";

test("demo article is explicitly historical and sourced", () => {
  assert.equal(demoArticle.data_origin, "demo");
  assert.equal(demoArticle.freshness, "historical");
  assert.match(demoArticle.source_url, /^https:\/\/www\.federalreserve\.gov\//);
});

test("demo analysis separates facts, scenarios, and uncertainties", () => {
  assert.equal(demoAnalysis.key_facts[0].claim_type, "VERIFIED_FACT");
  assert.equal(demoAnalysis.scenarios[0].claim_type, "SCENARIO");
  assert.equal(demoAnalysis.uncertainties[0].claim_type, "UNCERTAINTY");
  assert.deepEqual(demoAnalysis.key_facts[0].source_ids, ["source_001"]);
  assert.deepEqual(demoAnalysis.scenarios[0].source_ids, []);
});

test("graph company edges are explicitly general mechanisms", () => {
  const companyEdges = demoAnalysis.graph_edges.filter((edge) => edge.to === "nvidia" || edge.to === "apple");
  assert.ok(companyEdges.length > 0);
  assert.ok(companyEdges.every((edge) => edge.is_general_mechanism));
});

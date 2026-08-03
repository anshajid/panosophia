#!/usr/bin/env node
/* Validator for the prototype graph. Separate from scripts/validate-data.js on purpose:
 * the live tree's rules (single parent_id, roots attach to trunks) do not apply here.
 *
 *   node experiments/dag/scripts/validate-v2.js
 */

const fs = require("fs");
const path = require("path");

const DATA = path.join(__dirname, "..", "data", "nodes.v2.json");
const KINDS = ["root", "work", "field"];
const ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const errors = [];
const warnings = [];
const err = (id, m) => errors.push(`  ✗ ${id}: ${m}`);
const warn = (id, m) => warnings.push(`  ! ${id}: ${m}`);

let doc;
try {
  doc = JSON.parse(fs.readFileSync(DATA, "utf8"));
} catch (e) {
  console.error(`\nCould not parse nodes.v2.json:\n  ${e.message}\n`);
  process.exit(1);
}

const nodes = doc && doc.nodes;
if (!Array.isArray(nodes)) {
  console.error("\nnodes.v2.json must have a \"nodes\" array.\n");
  process.exit(1);
}

const seen = new Map();
for (const [i, n] of nodes.entries()) {
  const label = n && n.id ? n.id : `nodes[${i}]`;

  if (typeof n.id !== "string" || !ID_RE.test(n.id || "")) err(label, "id must be lowercase-kebab-case.");
  else if (seen.has(n.id)) err(label, `duplicate id (also nodes[${seen.get(n.id)}]).`);
  else seen.set(n.id, i);

  if (typeof n.title !== "string" || !n.title.trim()) err(label, "missing \"title\".");
  if (typeof n.description !== "string" || !n.description.trim()) err(label, "missing \"description\".");
  if (!KINDS.includes(n.kind)) err(label, `kind must be one of ${KINDS.join(", ")}.`);

  // year drives layout, so it is mandatory and must be a number
  if (!Number.isInteger(n.year)) err(label, "\"year\" is required and must be a whole number (negative for BCE). It sets vertical position.");

  if (!Array.isArray(n.parent_ids)) err(label, "\"parent_ids\" must be an array (empty for a root).");

  if (typeof n.citation !== "string" || !n.citation.trim()) err(label, "missing \"citation\".");
  if (typeof n.citation_url !== "string" || !/^https?:\/\//.test(n.citation_url || "")) {
    err(label, "\"citation_url\" must start with http:// or https://.");
  }
  if (n.verified !== undefined && typeof n.verified !== "boolean") err(label, "\"verified\" must be a boolean.");
  if (!n.era) warn(label, "has no \"era\" string for display.");
}

const byId = new Map(nodes.filter((n) => n && typeof n.id === "string").map((n) => [n.id, n]));

for (const n of nodes) {
  if (!n || typeof n.id !== "string" || !Array.isArray(n.parent_ids)) continue;

  if (n.kind === "root") {
    if (n.parent_ids.length) err(n.id, "is a root, so parent_ids must be empty. A root is originating work — if it has an antecedent on the graph it is not a root.");
  } else if (!n.parent_ids.length) {
    err(n.id, "has no parents. Only a root may have none.");
  }

  for (const pid of n.parent_ids) {
    if (pid === n.id) { err(n.id, "lists itself as a parent."); continue; }
    const p = byId.get(pid);
    if (!p) { err(n.id, `parent_ids references "${pid}", which does not exist.`); continue; }
    // Time must run one way. This also makes cycles impossible.
    if (Number.isInteger(p.year) && Number.isInteger(n.year) && p.year >= n.year) {
      err(n.id, `parent "${pid}" is dated ${p.year}, which is not older than this node's ${n.year}. A parent must precede its child.`);
    }
  }
}

// cycle detection, in case years are missing and the ordering rule could not fire
const state = new Map();
function visit(id, trail) {
  if (state.get(id) === "done") return;
  if (state.get(id) === "open") { err(id, `is part of a cycle: ${trail.concat(id).join(" -> ")}`); return; }
  state.set(id, "open");
  const n = byId.get(id);
  (n && n.parent_ids || []).forEach((p) => { if (byId.has(p)) visit(p, trail.concat(id)); });
  state.set(id, "done");
}
byId.forEach((_, id) => visit(id, []));

// connectivity: the whole point is one structure, not islands
if (!errors.length && byId.size) {
  const adj = new Map();
  byId.forEach((_, id) => adj.set(id, new Set()));
  nodes.forEach((n) => (n.parent_ids || []).forEach((p) => {
    if (adj.has(p)) { adj.get(n.id).add(p); adj.get(p).add(n.id); }
  }));
  const seenC = new Set();
  const components = [];
  byId.forEach((_, id) => {
    if (seenC.has(id)) return;
    const stack = [id], comp = [];
    seenC.add(id);
    while (stack.length) {
      const c = stack.pop(); comp.push(c);
      adj.get(c).forEach((k) => { if (!seenC.has(k)) { seenC.add(k); stack.push(k); } });
    }
    components.push(comp);
  });
  if (components.length > 1) {
    warn("graph", `is in ${components.length} disconnected pieces. That is expected while the earliest roots have no descendants yet, but the goal is one connected structure: ${components.map((c) => c.length).join(" + ")} nodes.`);
  }
}

if (warnings.length) {
  console.log(`\n${warnings.length} warning(s):`);
  console.log(warnings.join("\n"));
}
if (errors.length) {
  console.error(`\n${errors.length} error(s):`);
  console.error(errors.join("\n"));
  console.error("");
  process.exit(1);
}

const roots = nodes.filter((n) => n.kind === "root").length;
const multi = nodes.filter((n) => (n.parent_ids || []).length > 1);
const unver = nodes.filter((n) => n.verified === false);
const years = nodes.map((n) => n.year).filter(Number.isInteger);
console.log(`\n✓ nodes.v2.json is valid — ${nodes.length} nodes (${roots} roots), ` +
  `${multi.length} with multiple parents, spanning ${Math.min(...years)} to ${Math.max(...years)}.`);
if (multi.length) console.log(`  multi-parent: ${multi.map((n) => n.id + " <- [" + n.parent_ids.join(", ") + "]").join("; ")}`);
if (unver.length) console.log(`  ${unver.length} marked "verified": false — ${unver.map((n) => n.id).join(", ")}`);
console.log("");

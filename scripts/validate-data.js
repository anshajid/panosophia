#!/usr/bin/env node
/* Panosophia — data validator
 *
 * Checks data/nodes.json against the rules in data/schema.json plus the tree
 * rules a JSON Schema cannot express (unique ids, parents that exist, no cycles).
 *
 * Zero dependencies. Run it before opening a pull request:
 *
 *     node scripts/validate-data.js
 */

const fs = require("fs");
const path = require("path");

const DATA = path.join(__dirname, "..", "data", "nodes.json");
const TYPES = ["root", "trunk", "branch", "leaf"];
const ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const errors = [];
const warnings = [];

const err = (id, msg) => errors.push(`  ✗ ${id}: ${msg}`);
const warn = (id, msg) => warnings.push(`  ! ${id}: ${msg}`);

let doc;
try {
  doc = JSON.parse(fs.readFileSync(DATA, "utf8"));
} catch (e) {
  console.error(`\nCould not parse data/nodes.json:\n  ${e.message}\n`);
  console.error("A trailing comma after the last entry is the usual cause.\n");
  process.exit(1);
}

const nodes = doc && doc.nodes;
if (!Array.isArray(nodes)) {
  console.error("\ndata/nodes.json must be an object with a \"nodes\" array.\n");
  process.exit(1);
}

// ---- per-node field checks ------------------------------------------------

const seen = new Map();

for (const [i, n] of nodes.entries()) {
  const label = n && n.id ? n.id : `nodes[${i}]`;

  if (!n || typeof n !== "object" || Array.isArray(n)) {
    err(label, "is not an object.");
    continue;
  }

  if (typeof n.id !== "string" || !n.id) err(label, "is missing an \"id\".");
  else if (!ID_RE.test(n.id)) err(label, `id must be lowercase-kebab-case (got "${n.id}").`);
  else if (seen.has(n.id)) err(label, `duplicate id, already used by nodes[${seen.get(n.id)}].`);
  else seen.set(n.id, i);

  if (typeof n.title !== "string" || !n.title.trim()) err(label, "is missing a \"title\".");
  if (typeof n.description !== "string" || !n.description.trim()) err(label, "is missing a \"description\".");
  if (!TYPES.includes(n.type)) err(label, `type must be one of ${TYPES.join(", ")} (got ${JSON.stringify(n.type)}).`);
  if (!("parent_id" in n)) err(label, "must declare \"parent_id\" (use null for a trunk).");
  else if (n.parent_id !== null && typeof n.parent_id !== "string") err(label, "parent_id must be a string or null.");

  // Every claim on the tree has to be traceable to a real source.
  if (typeof n.citation !== "string" || !n.citation.trim()) {
    err(label, "is missing a \"citation\". Every node must name a real source — a primary text edition, an academic work, a reputable encyclopedia entry, or a library/museum catalogue record.");
  }
  if (typeof n.citation_url !== "string" || !n.citation_url.trim()) {
    err(label, "is missing a \"citation_url\". Link to the source named in \"citation\".");
  } else if (!/^https?:\/\//.test(n.citation_url)) {
    err(label, `citation_url must start with http:// or https:// (got "${n.citation_url}").`);
  }

  if (n.verified !== undefined && typeof n.verified !== "boolean") {
    err(label, "\"verified\" must be true or false.");
  }

  if (n.links !== undefined) {
    if (!Array.isArray(n.links)) {
      err(label, "\"links\" must be an array.");
    } else {
      n.links.forEach((l, j) => {
        if (!l || typeof l.label !== "string" || typeof l.url !== "string") {
          err(label, `links[${j}] needs both a "label" and a "url".`);
        } else if (!/^https?:\/\//.test(l.url)) {
          err(label, `links[${j}] url must start with http:// or https://.`);
        }
      });
    }
  }

  if (n.type === "root" && !n.author && !n.source) {
    warn(label, "is a root node with no \"author\" or \"source\" — foundational texts should credit their origin.");
  }
  if (!n.era) warn(label, "has no \"era\".");
}

// ---- structural checks ----------------------------------------------------

const byId = new Map(nodes.filter((n) => n && typeof n.id === "string").map((n) => [n.id, n]));

// Iterate the raw array, not byId: when two entries share an id the map keeps only
// the last one, which would hide a broken parent reference on the shadowed entry.
for (const n of nodes) {
  if (!n || typeof n.id !== "string") continue;

  if (n.parent_id === null || n.parent_id === undefined) {
    if (n.type !== "trunk") err(n.id, `has no parent, so its type should be "trunk" (got "${n.type}").`);
    continue;
  }

  const parent = byId.get(n.parent_id);
  if (!parent) {
    err(n.id, `parent_id "${n.parent_id}" does not match any node.`);
    continue;
  }
  if (parent.id === n.id) err(n.id, "is its own parent.");
  if (n.type === "trunk") err(n.id, "is a trunk, so its parent_id must be null.");
  if (n.type === "root" && parent.type !== "trunk") {
    warn(n.id, `is a foundational text hanging off a "${parent.type}". Roots normally attach to a trunk.`);
  }
  if (n.type !== "root" && parent.type === "root") {
    err(n.id, "cannot grow out of a root node — foundational texts sit below ground.");
  }
}

// cycle detection
for (const start of byId.values()) {
  const chain = new Set([start.id]);
  let cur = start;
  while (cur && cur.parent_id) {
    if (chain.has(cur.parent_id)) { err(start.id, "is part of a parent_id cycle."); break; }
    chain.add(cur.parent_id);
    cur = byId.get(cur.parent_id);
  }
}

// ---- report ---------------------------------------------------------------

const trunkCount = nodes.filter((n) => n && n.type === "trunk").length;
if (!trunkCount) err("tree", "has no trunk nodes, so nothing can be rendered.");

if (warnings.length) {
  console.log(`\n${warnings.length} warning(s):`);
  console.log(warnings.join("\n"));
}

if (errors.length) {
  console.error(`\n${errors.length} error(s):`);
  console.error(errors.join("\n"));
  console.error("\nFix the errors above, then run this again.\n");
  process.exit(1);
}

const unverified = nodes.filter((n) => n.verified === false);
if (unverified.length) {
  console.log(`${unverified.length} node(s) marked "verified": false — disputed date or attribution, awaiting review:`);
  console.log(unverified.map((n) => `  ? ${n.id} (${n.era || "no era"})`).join("\n"));
  console.log("These render normally but must be listed in NOTES.md rather than treated as settled fact.\n");
}

const counts = TYPES.map((t) => `${nodes.filter((n) => n.type === t).length} ${t}`).join(", ");
console.log(`\n✓ data/nodes.json is valid — ${nodes.length} nodes (${counts}).\n`);

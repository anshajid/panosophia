# DAG + timeline prototype

**This is a prototype. It is not the live site.** Nothing in this folder is loaded by
`/index.html`, and it does not touch `/data/nodes.json`, `/data/schema.json` or `/js/app.js`.
The live tree keeps running unchanged until this model is proven and migrated deliberately.

Run it the same way as the main site, then open `/experiments/dag/`:

```bash
python3 -m http.server 8000
```

## What is different

| | Live tree | This prototype |
| --- | --- | --- |
| Parentage | one `parent_id` | `parent_ids` array — a node can have several true parents |
| Shape | a tree (10 separate trunks) | one connected DAG |
| Vertical position | computed from tree depth | read from each node's `year` |
| Layout engine | `d3.hierarchy` + `d3.tree` | custom layered DAG solver |
| Roots | sit below a soil line | start at whatever height their date puts them |

## Why not d3-dag

`d3-dag` was the obvious candidate and was evaluated first. It **is** usable here — version 1.2.2
ships an IIFE build (`dist/d3-dag.iife.min.js`), so the no-build-step constraint is not the
objection I initially assumed it would be.

It was still not chosen, for a narrower reason: **we would use one of its three phases and override
the other two.**

Sugiyama-style layout is layering → crossing reduction → coordinate assignment. In this project:

- **Layering is ours.** Layers must be literal time bands derived from `year`. `d3-dag`'s layering
  operators (simplex, longest-path, topological) all derive rank from graph structure, which is
  exactly what we are replacing. We would have to supply a custom layering operator anyway.
- **Y is ours.** Vertical position comes from `timescale.js`, a non-linear year→pixel function.
  `d3-dag` assigns uniform layer spacing, so its Y output would be discarded and its dummy-node
  routing recomputed.
- **X is partly ours.** Horizontal spacing has to respect rendered label widths, which no generic
  coordinate operator knows about.

That leaves crossing reduction — the most standard and smallest part, an iterative two-layer
barycenter/median sweep of about sixty lines. Vendoring a second library to use one phase of it,
while fighting its assumptions in the other two, is worse than owning the sixty lines.

The one thing genuinely given up is `d3-dag`'s `decrossOpt`, which finds a provably optimal ordering
for small graphs. That is worth revisiting if crossings become a visible problem — but it is
exponential and unusable at the scale this project is heading for, so the heuristic is what we would
end up running anyway.

## Files

```
js/timescale.js    year -> y pixels. Isolated on purpose; the curve is tunable here and nowhere else.
js/dag-layout.js   layering by time band, dummy nodes, barycenter decrossing, label-aware x.
js/app.js          rendering, pan/zoom, detail panel.
data/nodes.v2.json the graph.
data/schema.v2.json
scripts/validate-v2.js
```

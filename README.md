# Panosophia — the Knowledge Tree

An explorable map of human knowledge, drawn literally as a tree.

- **Roots** are the foundational texts everything grew out of — *Elements*, the *Analects*, *Al-Jabr*.
- **Trunks** are broad domains — Mathematics, Philosophy.
- **Branches** are fields within a domain — Geometry, Ethics, Logic.
- **Leaves** are where we are now — Zero-Knowledge Proofs, AI Ethics, Formal Verification.

The point is lineage. Clicking your way from *Organon* up to Formal Verification should make the
2,300-year line between them feel like one continuous thing, because it is.

> **Status: early.** The data model and renderer are proven, and the tree is now populated with
> **104 real, cited nodes covering the ancient world through roughly 1200 CE** — Mesopotamian,
> Egyptian, Vedic and Indian, Chinese, Greek, Roman, Persian, Hebrew, early Christian and Islamic
> Golden Age scholarship. Every node carries a working citation. See
> [What this is not, yet](#what-this-is-not-yet).

Coverage is deliberately **broad rather than deep** at this stage: foundational texts, domains and
fields, with modern leaf-level topics still to come. Known gaps and disputed entries are tracked
openly in [NOTES.md](NOTES.md).

## Run it locally

There is no build step, no package manager and no backend. You need any static web server —
the page loads `data/nodes.json` with `fetch`, which browsers block on `file://` URLs, so
opening `index.html` directly will not work.

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

Any equivalent works — `npx serve`, `php -S localhost:8000`, VS Code's Live Server extension.

## Using the tree

The page opens focused on a single domain at a readable zoom. At 104 nodes the whole tree is
roughly 14:1 — legible only once you zoom into part of it — so the full view is something you ask
for rather than what you land on.

| Action | How |
| --- | --- |
| Find anything | Type in the search box, or press **/**. Diacritics are optional — `aryabhatiya` finds *Āryabhaṭīya*. Picking a result pans to that node, selects it and opens its details, expanding any collapsed branch on the way. |
| Pan | Drag the background |
| Zoom | Scroll, or pinch on a trackpad |
| See details | Click a node — title, era, source, description, citation and links open in the side panel |
| Collapse a subtree | Click the small **−** badge on the node's stem |
| Expand it again | Click the **+** badge |
| See everything at once | **Whole tree** — zooms out to fit all 104 nodes |

Collapsing a trunk hides both its branches *and* its roots — the whole domain folds away.

## Repository layout

```
data/
  nodes.json      ← the tree. This is the file contributors edit.
  schema.json     ← JSON Schema describing one node
index.html        ← the whole app shell
css/style.css
js/app.js         ← D3 renderer
vendor/d3.v7.min.js   ← vendored so the site works offline and needs no CDN
scripts/
  validate-data.js    ← zero-dependency checker, also runs on every PR
```

## Adding to the tree

Adding a book, a field or a topic means adding **one object to one JSON file**. You do not need
to know JavaScript, install anything, or run the site. You can do it entirely in the GitHub web
interface.

Read **[CONTRIBUTING.md](CONTRIBUTING.md)** — it walks through it start to finish.

If you do want to check your work locally:

```bash
node scripts/validate-data.js
```

## How the data model works

Every node is a flat entry in an array, connected to its parent by `parent_id`:

```json
{
  "id": "brahmasphutasiddhanta",
  "title": "Brāhmasphuṭasiddhānta",
  "type": "root",
  "parent_id": "mathematics",
  "era": "628 CE",
  "description": "Gives rules for arithmetic with zero and with negative quantities, treating debt and fortune as signed numbers.",
  "source": "Brāhmasphuṭasiddhānta",
  "author": "Brahmagupta",
  "citation": "MacTutor History of Mathematics Archive, 'Brahmagupta'",
  "citation_url": "https://mathshistory.st-andrews.ac.uk/Biographies/Brahmagupta/",
  "verified": true,
  "links": []
}
```

**Every node must carry a real, working citation** — a primary text edition, an academic reference,
a reputable encyclopedia entry, or an institutional catalogue record. The validator rejects any node
without one. Where a date or attribution is genuinely disputed, the node is marked
`"verified": false` and listed in [NOTES.md](NOTES.md) rather than presented as settled fact.

Flat, not nested, on purpose. Nested JSON means every contribution touches a deeply indented
region of a huge file and conflicts with every other open pull request. A flat array means one
new node is one new object appended to the list, and two people adding different topics almost
never collide.

The renderer rebuilds the hierarchy from `parent_id` at load time. It lays out two trees that
share a canvas: an upward one for trunks, branches and leaves, and a downward one per domain for
its foundational texts, shifted horizontally to sit directly beneath its trunk.

## Deploying

It is a static site, so GitHub Pages serves it as is: **Settings → Pages → Deploy from a branch →
`main` / `root`**. No build, no CI step, no configuration.

## What this is not, yet

Deliberately out of scope for this proof of concept, to keep the contribution path simple while
the model is still settling:

- accounts, authentication, or a database
- voting, ranking, or an in-app review system
- theming or a light mode
- search and filtering — increasingly missed at 100+ nodes
- **anything after ~1200 CE.** The tree currently stops in the high medieval period. No Renaissance,
  no scientific revolution, no modern topics at the leaves.
- **whole traditions still missing** — Mesoamerican, Japanese, Korean, Tibetan, sub-Saharan African,
  and the Buddhist canon. These are gaps to be filled, not judgements about significance; each is
  logged in [NOTES.md](NOTES.md).

## Licence

[MIT](LICENSE) for the code.

Contributed node text is released under the same licence. Write descriptions in your own words —
please do not paste in encyclopedia entries or copyrighted material.

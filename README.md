# Panosophia — the Knowledge Tree

An explorable map of human knowledge, drawn literally as a tree.

- **Roots** are the foundational texts everything grew out of — *Elements*, the *Analects*, *Al-Jabr*.
- **Trunks** are broad domains — Mathematics, Philosophy.
- **Branches** are fields within a domain — Geometry, Ethics, Logic.
- **Leaves** are where we are now — Zero-Knowledge Proofs, AI Ethics, Formal Verification.

The point is lineage. Clicking your way from *Organon* up to Formal Verification should make the
2,300-year line between them feel like one continuous thing, because it is.

> **Status: proof of concept.** The data model and the rendering pipeline work end to end, on a
> deliberately small seed dataset of 24 nodes across two domains. Content scale, review workflow
> and everything else come after. See [What this is not, yet](#what-this-is-not-yet).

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

| Action | How |
| --- | --- |
| Pan | Drag the background |
| Zoom | Scroll, or pinch on a trackpad |
| See details | Click a node — title, era, source, description and links open in the side panel |
| Collapse a subtree | Click the small **−** badge on the node's stem |
| Expand it again | Click the **+** badge |
| Refit the view | **Recentre** |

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
  "id": "group-theory",
  "title": "Group Theory",
  "type": "leaf",
  "parent_id": "algebra",
  "era": "1830s - present",
  "description": "The mathematics of symmetry: the set of transformations that leave something unchanged.",
  "source": null,
  "author": null,
  "links": []
}
```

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
- search and filtering
- hundreds of nodes — the seed data is sized to test the renderer, not to be comprehensive

Content scale comes next, once the schema has survived contact with real contributors.

## Licence

[MIT](LICENSE) for the code.

Contributed node text is released under the same licence. Write descriptions in your own words —
please do not paste in encyclopedia entries or copyrighted material.

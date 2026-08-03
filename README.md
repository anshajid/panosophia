# Panosophia — the Knowledge Tree

**Live: <https://panosophia.vercel.app>**

[![Validate tree data](https://github.com/anshajid/panosophia/actions/workflows/validate-data.yml/badge.svg)](https://github.com/anshajid/panosophia/actions/workflows/validate-data.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

An explorable map of human knowledge, drawn literally as a tree.

- **Roots** are the foundational texts everything grew out of — *Elements*, the *Analects*, *Al-Jabr*.
- **Trunks** are the ten broad domains — Mathematics, Philosophy, Medicine, Astronomy, Law &
  Governance, History, Language, Religion, Economics & Trade, Technology & Engineering.
- **Branches** are fields within a domain — Geometry, Ethics, Logic, Political Economy.
- **Leaves** are where we are now — Zero-Knowledge Proofs, AI Ethics, Formal Verification.

The point is lineage. Clicking your way from *Organon* up to Formal Verification should make the
2,300-year line between them feel like one continuous thing, because it is.

> **Status: early.** The data model and renderer are proven, and the tree is now populated with
> **164 real, cited nodes across 10 domains, covering the ancient world through roughly 1800 CE** —
> Mesopotamian, Egyptian, Vedic and Indian, Chinese, Greek, Roman, Persian, Hebrew, early Christian,
> Islamic Golden Age and post-Mongol scholarship, West African manuscript culture, Ethiopian law,
> Mesoamerican and Andean records, Edo Japan, and European scholasticism, humanism and the
> Scientific Revolution as regions among several rather than the centre. Plus **17 cited
> cross-connections** tracing how those traditions actually reached each other. Every node and
> every connection carries a working citation. See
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

The page opens focused on a single domain at a readable zoom. At 164 nodes the whole tree is
roughly 10:1 — legible only once you zoom into part of it — so the full view is something you ask
for rather than what you land on.

| Action | How |
| --- | --- |
| Find anything | Type in the search box, or press **/**. Diacritics are optional — `aryabhatiya` finds *Āryabhaṭīya*. Picking a result pans to that node, selects it and opens its details, expanding any collapsed branch on the way. |
| Pan | Drag the background |
| Zoom | Scroll, or pinch on a trackpad |
| See details | Click a node — title, era, source, description, citation and links open in the side panel |
| Collapse a subtree | Click the small **−** badge on the node's stem |
| Expand it again | Click the **+** badge |
| Show cross-civilisational links | **Connections** — off by default. See below. |
| See everything at once | **Whole tree** — zooms out to fit every node |

### Connections

The tree hierarchy says where a work *sits*. It cannot say that Ibn Rushd was read by Latin
Scholastics, that Euclid reached Europe through Arabic and the Toledo translators, or that
al-Khwarizmi's algebra ended up in a Pisan merchant's handbook. Those are the links this project
mostly exists to show, and they run sideways across the tree rather than up and down it.

**Connections** draws them as a separate overlay: thin dashed violet arcs with an arrowhead
pointing from the earlier work to the later one. Hover for what actually passed between the two.

It is off by default — at this many nodes an always-on overlay is noise — and it is purely
cosmetic: turning it on never moves a node. An arc appears only when both of its endpoints are
visible, so collapsing a domain takes its connections with it.

Collapsing a trunk hides both its branches *and* its roots — the whole domain folds away.

## Repository layout

```
data/
  nodes.json      ← the tree. This is the file contributors edit.
  schema.json     ← JSON Schema for a node and for a connection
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

**Every pull request gets checked and previewed automatically:**

- **CI validation** — `scripts/validate-data.js` runs on any PR touching `/data`. It is a required
  check, so a node with a missing citation, a broken `parent_id`, a duplicate id or a malformed
  connection cannot be merged. You get a plain-language error naming the node and the problem.
- **A live preview** — Vercel builds your branch and posts a URL on the PR. You can see your node
  on the actual tree before anyone reviews it, and so can the reviewer.

You do not have to run anything locally for either of these to work.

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

### Connections are a second, separate structure

`parent_id` says where a work sits. It deliberately cannot express "this was translated into Latin
at Toledo" — that link crosses the tree sideways. Those live in their own array:

```json
{
  "from_id": "ptolemy-almagest",
  "to_id": "gherard-toledo-translations",
  "type": "translated",
  "note": "Gerard travelled to Toledo specifically because no Latin Almagest existed, learned Arabic to read it, and stayed to translate.",
  "citation": "MacTutor History of Mathematics Archive, 'Gherard of Cremona'",
  "citation_url": "https://mathshistory.st-andrews.ac.uk/Biographies/Gherard/"
}
```

The arrow always runs from the **earlier** work to the later one. `type` is one of `translated`,
`built_on`, `refuted`, `influenced`, `transmitted`, `commented_on`.

Connections never affect layout — every node sits exactly where the hierarchy puts it, whether the
overlay is on or off. A connection needs a citation just as a node does, and the validator rejects
any edge that merely restates a `parent_id` relationship.

## Deploying

It is a static site with no build step, so it deploys as-is.

**Production** is on Vercel at <https://panosophia.vercel.app>, connected to this repo: a push to
`main` redeploys, and every pull request gets its own preview URL. There is no build command, no
framework preset and no `vercel.json` — Vercel serves the files exactly as they sit in the repo.

GitHub Pages works equally well if you would rather self-host: **Settings → Pages → Deploy from a
branch → `main` / `root`**.

## What this is not, yet

Deliberately out of scope for this proof of concept, to keep the contribution path simple while
the model is still settling:

- accounts, authentication, or a database
- voting, ranking, or an in-app review system
- theming or a light mode
- **anything after ~1800 CE.** The tree stops around the end of the eighteenth century. No industrial
  era, no modern science, no modern topics at the leaves.
- **no leaves at all yet.** Everything so far is roots, trunks and branches. The renderer handles
  arbitrary depth — an earlier pass tested four levels — but no current node exercises it.
- **whole traditions still missing** — Japanese, Korean, Tibetan, sub-Saharan African beyond
  Timbuktu, and the Buddhist canon. Several individually significant works are also absent purely
  because no citation could be confirmed for them, Ibn al-Nafīs and Rashīd al-Dīn among them. These
  are gaps to be filled, not judgements about significance; each is logged in [NOTES.md](NOTES.md).

## Licence

[MIT](LICENSE) for the code.

Contributed node text is released under the same licence. Write descriptions in your own words —
please do not paste in encyclopedia entries or copyrighted material.

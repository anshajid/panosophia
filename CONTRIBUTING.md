# Contributing to Panosophia

**You do not need to know how to code to add to this tree.**

Everything on the tree lives in a single file, [`data/nodes.json`](data/nodes.json). Adding a
book, a field or a topic means adding one entry to that file. This guide assumes you have never
opened a pull request before.

---

## The five-minute version

1. Open **[`data/nodes.json`](data/nodes.json)** on GitHub.
2. Click the **pencil icon** (✏️ *Edit this file*) in the top right.
3. Scroll to the bottom of the list. Find the last `}` before the closing `]`.
4. Add a comma after that `}`, then paste your new entry (templates below).
5. Scroll down, choose **"Create a new branch for this commit and start a pull request"**.
6. Give it a title like `Add Newton's Principia` and click **Propose changes**.

That is the whole process. A maintainer will review it. An automated check runs on your pull
request and will tell you plainly if something is malformed.

---

## What goes where

The tree is a real tree, and the metaphor decides the `type`:

| `type` | What it means | Example |
| --- | --- | --- |
| `root` | A **foundational text** — a book the field grew out of. Drawn below the soil line. | *Elements*, the *Analects* |
| `trunk` | A **broad domain**. Sits on the ground and holds everything up. | Mathematics, Philosophy |
| `branch` | A **field** inside a domain. | Geometry, Ethics |
| `leaf` | A **specific topic**, usually modern. | Zero-Knowledge Proofs, AI Ethics |

A leaf can hang off another leaf when a topic is a sub-topic of another — Zero-Knowledge Proofs
grows out of Public-Key Cryptography. Depth is unlimited.

---

## Copy-paste templates

### Adding a foundational text (a root)

```json
{
  "id": "newton-principia",
  "title": "Philosophiæ Naturalis Principia Mathematica",
  "type": "root",
  "parent_id": "mathematics",
  "era": "1687",
  "description": "Stated the laws of motion and universal gravitation, and showed that the same mathematics governs a falling apple and an orbiting moon.",
  "source": "Philosophiæ Naturalis Principia Mathematica",
  "author": "Isaac Newton",
  "citation": "MacTutor History of Mathematics Archive, 'Sir Isaac Newton'",
  "citation_url": "https://mathshistory.st-andrews.ac.uk/Biographies/Newton/",
  "verified": true,
  "links": [
    { "label": "Full text (Project Gutenberg)", "url": "https://www.gutenberg.org/ebooks/28233" }
  ]
}
```

### Adding a field (a branch)

```json
{
  "id": "number-theory",
  "title": "Number Theory",
  "type": "branch",
  "parent_id": "mathematics",
  "era": "Ancient - present",
  "description": "The study of the integers and their properties, especially primes and divisibility.",
  "source": null,
  "author": null,
  "citation": "MacTutor History of Mathematics Archive, 'Prime numbers'",
  "citation_url": "https://mathshistory.st-andrews.ac.uk/HistTopics/Prime_numbers/",
  "verified": true,
  "links": []
}
```

### Adding a topic (a leaf)

```json
{
  "id": "elliptic-curves",
  "title": "Elliptic Curves",
  "type": "leaf",
  "parent_id": "number-theory",
  "era": "19th century - present",
  "description": "Curves whose points form a group. Central to modern cryptography and to the proof of Fermat's Last Theorem.",
  "source": null,
  "author": null,
  "citation": "MacTutor History of Mathematics Archive, 'Fermat's last theorem'",
  "citation_url": "https://mathshistory.st-andrews.ac.uk/HistTopics/Fermat's_last_theorem/",
  "verified": true,
  "links": []
}
```

---

## The fields, one by one

| Field | Required | What to put |
| --- | --- | --- |
| `id` | yes | A unique, permanent name in `lowercase-with-hyphens`. Letters, numbers and hyphens only. **Never change an id after it is merged** — other nodes point at it. |
| `title` | yes | What appears on the tree. Keep it short where you can. |
| `type` | yes | One of `root`, `trunk`, `branch`, `leaf`. See the table above. |
| `parent_id` | yes | The `id` of the node this hangs off. Use `null` **only** for a trunk. |
| `description` | yes | One or two plain sentences, written for a curious non-specialist. Say what it is and why it belongs here. |
| `citation` | **yes** | The source backing your facts. Name the work, editor and publisher where relevant — not just a bare website name. See [Sources](#sources-what-counts-and-what-does-not). |
| `citation_url` | **yes** | A working link to that source. It must actually resolve. |
| `era` | recommended | Free text: `"c. 300 BCE"`, `"1687"`, `"1970s - present"`. Use `c.` when approximate, and give a range rather than a false single date. |
| `verified` | optional | `false` if the date or attribution is genuinely disputed. Defaults to `true`. See [When you are not sure](#when-you-are-not-sure). |
| `source` | roots | The title of the work. `null` for everything else. |
| `author` | roots | Who wrote it. `"Unknown"`, `"Traditionally attributed to X"` or `"Compiled over generations"` is fine — and is much better than a confident guess. `null` for everything else. |
| `links` | optional | Further reading, on top of the required citation. Prefer stable, free, non-paywalled sources. Use `[]` if you have none. |

---

## Adding a connection between two works

`parent_id` places a work in its field. It cannot say that one work was *translated*, *refuted* or
*built on* by another somewhere else on the tree — and those cross-civilisational links are much of
the point of this project.

They live in a second array, `connections`, at the bottom of the same file. Scroll past the closing
`]` of `nodes` and you will find it.

```json
{
  "from_id": "al-jabr",
  "to_id": "fibonacci-liber-abaci",
  "type": "transmitted",
  "note": "Al-Khwarizmi's reckoning reached Latin Europe through translation — his treatise on Hindu-Arabic numerals survives only as the Latin Algoritmi de numero Indorum. Liber Abaci is where that arithmetic enters European commercial practice.",
  "citation": "MacTutor History of Mathematics Archive, 'Abu Ja'far Muhammad ibn Musa Al-Khwarizmi'",
  "citation_url": "https://mathshistory.st-andrews.ac.uk/Biographies/Al-Khwarizmi/"
}
```

| Field | What to put |
| --- | --- |
| `from_id` | The id of the **earlier** work — the one the idea came from. |
| `to_id` | The id of the **later** work that received it. The arrow always runs earlier → later. |
| `type` | One of `translated`, `built_on`, `refuted`, `influenced`, `transmitted`, `commented_on`. |
| `note` | What actually passed between the two. "Related to" is not good enough — say what happened. |
| `citation` / `citation_url` | Required, exactly as for a node. A connection is a historical claim. |

**What makes a good connection**

- A real, documented line of transmission — a translation, a commentary, a named refutation, a
  method one author took from another.
- Most valuable when it crosses a civilisation, a language or a domain. Greek → Arabic → Latin is
  the archetype.

**What is not a connection**

- A parent-child relationship. If `to_id` already has `from_id` as its `parent_id`, the tree
  already shows it and the validator will reject the edge.
- Vague thematic resemblance — "both are about ethics" — or "these were written in the same
  century". Contemporaneity is not influence.
- A claim your citation does not actually make. Check that your source really asserts the link,
  not merely that both works exist. Several plausible-sounding links were dropped while building
  the current set for exactly this reason.

---

## Sources: what counts, and what does not

Every node needs a real source. This is the one rule with no exceptions — a node without a working
`citation` and `citation_url` is rejected automatically and cannot be merged.

### Acceptable

- **Primary text editions** — a scholarly edition or translation of the work itself.
  *Project Gutenberg, Perseus Digital Library, Sefaria, Internet Archive scans of printed editions.*
- **Academic references** — university-hosted reference works, peer-reviewed articles, monographs
  from academic presses.
  *Stanford Encyclopedia of Philosophy, MacTutor History of Mathematics Archive.*
- **Reputable encyclopedias** — editorially reviewed, with named contributors.
  *World History Encyclopedia, Encyclopaedia Britannica, Encyclopaedia Iranica.*
- **Institutional catalogues** — museum, library and archive records for a specific object or
  manuscript.
  *Louvre collections, British Museum, Library of Congress, Bodleian, Cambridge Digital Library.*

### Not acceptable

- **Blogs, Medium posts, Substacks, personal sites** — regardless of how good they are.
- **Unsourced claims** — a page asserting a date with nothing behind it.
- **AI-generated summaries** without an underlying source. If you used a chatbot to find something,
  that is fine, but cite the *source it led you to*, after you have opened it and read it. Language
  models invent citations and mis-date things confidently; several plausible-looking sources were
  rejected while assembling the current dataset for exactly this reason.
- **Content farms, SEO listicles, "top 10 ancient books" pages.**
- **Wikipedia** as the citation itself. It is a fine place to *start*; cite what its references
  point to instead.
- **Circular sources** — anything that got its facts from this project.

### Check your link before you submit

Open it in a private window and confirm it loads and says what you think it says. **A page loading
is not evidence that it is the right page.** Every one of these has actually happened while
building this dataset:

- **A site can return "200 OK" for an article that does not exist.** World History Encyclopedia
  silently redirects an unknown slug to its search page. `/Ibn_Khaldun/` looks like a working
  article URL; there is no such article. Check the URL in the address bar *after* the page settles —
  if it now says `/search/`, the article is not there.
- **A valid id can be a completely different work.** One article number checked during this pass
  returned a real, well-formed page about a Lycian tomb rather than the Toledo School of
  Translators. Digital-library identifiers are easy to mistype and rarely fail loudly.
- **Do not assume a URL pattern.** MacTutor has a biography for many figures but not all — there is
  none for Ibn al-Shāṭir. Guessing the pattern gives you a 404 at best and the wrong person at worst.
- **Search the page for something only your subject would contain.** Searching a World History
  Encyclopedia page for "encyclopedia" matches the site's own name in the header. Search for
  "Yongle Dadian", not "encyclopedia".

---

## When you are not sure

**Do not guess, and do not round a contested date into a confident one.** A wrong date presented
as fact is worse than no node at all, because the next person will copy it.

If the date or attribution is genuinely disputed:

1. Set `"verified": false`.
2. Say so plainly in the `description` and in `author` — for example
   `"Traditionally attributed to Laozi; authorship disputed"`.
3. Give a range in `era` rather than a single year.
4. Add a row to the table in [NOTES.md](NOTES.md) saying what is disputed and what would settle it.

The node still renders normally. The flag means "this is on the tree, but it is not settled" —
and the validator prints every flagged node on each run so they do not get quietly forgotten.

If you cannot find an acceptable source at all, do not add the node. Open an issue instead, or add
it to the "researched but not merged" table in NOTES.md so someone else can finish it.

### Rules the automated check enforces

- Every node has a non-empty `citation` and a `citation_url` starting with `http://` or `https://`.
- Every `id` is unique and lowercase-kebab-case.
- Every `parent_id` matches a node that actually exists.
- Only `trunk` nodes may have `parent_id: null`, and every trunk must.
- Nothing grows out of a `root` — foundational texts sit below ground, they do not sprout branches.
- No cycles: a node cannot end up being its own ancestor.
- `verified`, if present, is `true` or `false`.
- Every `links` entry has a `label` and an `http(s)` `url`.

It will also *warn* — without blocking — when a root has no author or source, or when a node has
no era.

---

## What makes a good addition

**Do**

- Write the description in your own words.
- Attach a topic to the most specific existing parent, not to the trunk.
- Prefer one well-written node over five thin ones.
- Add a foundational text when it genuinely seeded a field, not merely because it is famous.
- Draw on any tradition. The tree is not a Western tree — the *Nine Chapters* and the *Analects*
  are roots exactly as much as *Elements* is.

**Do not**

- Paste in Wikipedia, an encyclopedia, or any copyrighted text.
- Add living people, organisations or products as nodes. This maps ideas, not résumés.
- Rename or delete an existing `id` in the same pull request as an addition — split those up.
- Add a whole domain in one pull request. Open an issue first so we can talk about the shape of it.

---

## Checking your work before you submit

Optional — the automated check does this for you — but it is faster than waiting on CI.

```bash
node scripts/validate-data.js
```

A successful run prints:

```
✓ data/nodes.json is valid — 164 nodes (115 root, 10 trunk, 39 branch, 0 leaf), 17 cross-connections.
```

It also lists every node currently flagged `"verified": false`, so disputed entries stay visible.

To see your node on the actual tree:

```bash
python3 -m http.server 8000
```

then open <http://localhost:8000>.

---

## If something goes wrong

**"Expected ',' or ']'"** — a JSON syntax error. Almost always one of:

- a missing comma between two entries, or
- a *trailing* comma after the very last entry, which JSON does not allow, or
- curly quotes (`"like this"`) instead of straight quotes (`"like this"`), which happens when
  you draft in a word processor.

**"is missing a citation"** — the node has no `citation` or no `citation_url`. Both are required on
every node, including trunks and branches. See [Sources](#sources-what-counts-and-what-does-not).

**"parent_id does not match any node"** — a typo in the parent's id, or you are pointing at a
node that does not exist yet. Add the parent in the same pull request, or point at an existing one.

**Your node does not appear on the tree** — check that its parent is not collapsed, and hit
**Expand all**.

**You edited a file and the page looks unchanged** — browsers cache `app.js`, `style.css` and
`index.html` aggressively on `localhost`. Hard-refresh (<kbd>Cmd/Ctrl</kbd> + <kbd>Shift</kbd> +
<kbd>R</kbd>), or open the dev tools and tick "Disable cache". Editing `data/nodes.json` alone
usually refreshes fine; editing the code often does not.

Still stuck? Open an issue with what you tried. A malformed pull request is not a problem;
it is the automated check doing its job.

---

## Changing the code

Same flow — fork, branch, pull request. Keep it dependency-free: no build step, no framework,
no package manager. If a change needs a bundler, it is probably the wrong change for this project.
Please open an issue before starting anything large.

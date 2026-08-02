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
| `era` | recommended | Free text: `"c. 300 BCE"`, `"1687"`, `"1970s - present"`. Use `c.` when approximate. |
| `source` | roots | The title of the work. `null` for everything else. |
| `author` | roots | Who wrote it. `"Unknown"` or `"Attributed to X"` is fine. `null` for everything else. |
| `links` | optional | Further reading. Prefer stable, free, non-paywalled sources. Use `[]` if you have none. |

### Rules the automated check enforces

- Every `id` is unique and lowercase-kebab-case.
- Every `parent_id` matches a node that actually exists.
- Only `trunk` nodes may have `parent_id: null`, and every trunk must.
- Nothing grows out of a `root` — foundational texts sit below ground, they do not sprout branches.
- No cycles: a node cannot end up being its own ancestor.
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
✓ data/nodes.json is valid — 24 nodes (6 root, 2 trunk, 6 branch, 10 leaf).
```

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

**"parent_id does not match any node"** — a typo in the parent's id, or you are pointing at a
node that does not exist yet. Add the parent in the same pull request, or point at an existing one.

**Your node does not appear on the tree** — check that its parent is not collapsed, and hit
**Expand all**.

Still stuck? Open an issue with what you tried. A malformed pull request is not a problem;
it is the automated check doing its job.

---

## Changing the code

Same flow — fork, branch, pull request. Keep it dependency-free: no build step, no framework,
no package manager. If a change needs a bundler, it is probably the wrong change for this project.
Please open an issue before starting anything large.

# Review notes

Working notes for maintainers: nodes whose date or attribution is **not settled**, entries that
were **researched but not merged**, known **coverage gaps**, and the **layout and navigation**
decisions that the current node count forced, along with the traps found along the way.

Nothing in this file is a to-do for contributors in general — if you want to help with something
here, say so on the issue first so two people don't redo the same research.

---

## 1. Nodes flagged `"verified": false`

These render on the tree like any other node, but their era or authorship is genuinely disputed in
the scholarship. They are **not** to be cited elsewhere as settled fact, and the descriptions are
worded to avoid asserting more than is known.

The validator prints this list on every run.

| Node | What is disputed | What would settle it |
| --- | --- | --- |
| `epic-of-gilgamesh` | The Standard Babylonian version is *traditionally* ascribed to Sîn-lēqi-unninni; the ascription is late and not independently confirmed. Date ranges for the Sumerian precursors vary widely. | A current Assyriological edition (e.g. George's critical edition) cited directly for both the attribution and the layer dating. |
| `babylonian-astronomical-diaries` | The overall span is given differently across sources; the earliest diaries' dating is uncertain. | Cite Sachs & Hunger, *Astronomical Diaries and Related Texts from Babylonia*, for the actual attested range. |
| `avesta` | Dating the Gāthās is one of the most contested questions in Iranian studies; proposals range across several centuries. | An Avestan-studies reference stating the range and naming the competing positions. |
| `i-ching` | The core *Zhou yi* dating is approximate, and the traditional attributions (Fu Xi, King Wen) are legendary rather than historical. | A sinological reference distinguishing the core text's date from the later Ten Wings. |
| `daodejing` | Whether "Laozi" was a single historical person is unresolved; the Guodian finds pushed the text's history around. | A current reference discussing the Guodian and Mawangdui manuscripts. |
| `art-of-war` | Authorship and date are both debated; the received text may be a compilation. | A scholarly edition addressing the Yinqueshan manuscript evidence. |
| `arthashastra` | Layered text; the attribution to Kauṭilya as Chandragupta's minister is disputed, and the compilation window is wide. | Olivelle's translation and dating study, or equivalent. |
| `charaka-samhita` | A redaction of older material with no secure date for either layer. | An Ayurvedic-studies reference distinguishing the layers. |
| `sushruta-samhita` | Dating ranges over roughly a millennium depending on which layer is meant. | Same as above — a source that separates core from redaction. |
| `nyaya-sutras` | The date range is broad and the attribution to Akṣapāda Gautama is traditional. | A reference on the Nyāya school's textual history. |
| `dresden-codex` | The holding library itself hedges: the codex was "probably created in the north or northeast of Yucatán" in the "later post-classical period (ca. 1300-1521)". The dating rests on stylistic inference, not archaeological evidence. | A Maya-studies reference giving the current scholarly range and the basis for it. |
| `sayana-rigveda-commentary` | The commentary itself is not in doubt, but the citation is a text edition and does not establish Sāyaṇa's dates or the usual attribution of his work to Vijayanagara patronage. The node asserts only "14th century". | A scholarly source for Sāyaṇa's dates and his position under Vijayanagara. |
| `tarikh-al-fattash` | Authorship and layering are contested. Parts of the received text appear to have been reworked in the nineteenth century, and the attribution to Maḥmūd Ka'ti is not secure. | A source addressing the manuscript recensions and the nineteenth-century interpolations directly. |
| `fetha-nagast` | The Ge'ez translation's date is given variously; the node asserts only that it was in use by the sixteenth century. The underlying Arabic compilation is earlier. | A source dating the Ge'ez translation and separating it from the Arabic original. |

Anything moved to `"verified": true` should have its row deleted from this table in the same
pull request.

---

## 2. Researched but not merged

Each of these belongs on the tree on merit. None were added, because **the citation requirement is
absolute** and I could not confirm a working, non-blocked source link for them in this pass. They
are listed with what is needed so someone can finish the job.

| Intended node | Domain | What is needed |
| --- | --- | --- |
| Institutes of Gaius (c. 161 CE) | Law | A verified edition link. The Perseus document id tried for this returned a real page that was *not* Gaius, so it was rejected. |
| Quintilian, *Institutio Oratoria* (c. 95 CE) | Language / Rhetoric | A citation that resolves; the obvious candidates were bot-blocked or ambiguous. |
| Dioscorides, *De Materia Medica* (c. 50–70 CE) | Medicine / Pharmacology | A catalogue record or scholarly edition. Archive.org search returned only unrelated works. |
| al-Rāzī, *Kitāb al-Ḥāwī* (d. 925 CE) | Medicine | Any verified academic or catalogue link. This is a significant omission from the Islamic Golden Age coverage. |
| al-Zahrāwī, *Kitāb al-Taṣrīf* (c. 1000 CE) | Medicine / Surgery | Same. The foundational surgical text of the period. |
| Ibn al-Nadīm, *Kitāb al-Fihrist* (987 CE) | Language / Encyclopedism | Same. |
| al-Idrīsī, *Tabula Rogeriana* (1154 CE) | Geography | Same — and see the missing-trunk note below. |
| *Huangdi Neijing* (c. 100 BCE–200 CE) | Medicine | Same. Chinese medicine is currently unrepresented, which is a real hole. |
| *Shennong Bencao Jing* (c. 200 CE) | Medicine / Pharmacology | Same. |
| MUL.APIN and Enūma Anu Enlil | Astronomy | Same. Mesopotamian astronomy is represented only by the Diaries. |
| Instructions of Ptahhotep | Philosophy / Ethics | Same. Egyptian wisdom literature is unrepresented. |
| *Zhoubi Suanjing* (c. 100 BCE) | Astronomy / Mathematics | Dropped only to keep this pass near its size target; the citation is available. |

Added during the 1200–1500 pass:

| Intended node | Domain | What is needed |
| --- | --- | --- |
| Ibn al-Shāṭir, *Nihāyat al-Suʾl* (d. 1375) | Astronomy | MacTutor has no biography, and the accessible discussions are arXiv preprints rather than reference works. His non-Ptolemaic lunar and planetary models are a significant omission — they are the closest known precedent for Copernicus's device. |
| Ibn al-Nafīs, commentary on the *Canon* (c. 1242) | Medicine | No verified citation found on the domains that resolve. This is the pulmonary-transit text and its absence is the biggest hole in the post-1200 medicine coverage. |
| Rashīd al-Dīn, *Jāmiʿ al-Tawārīkh* (1307) | History | Same. An Ilkhanid world history that is arguably the first attempt at a genuinely global one. |
| Kabīr, and Bhakti devotional poetry generally (15th c.) | Religion | No entry on the reference sites checked. The Indian subcontinent is currently represented in this window by mathematics (Mādhava) and by Sāyaṇa's commentary, but not by the Bhakti movement the brief called for. |
| Vijayanagara-era scholarship as such | Several | No World History Encyclopedia article at the obvious slug; needs a different reference work. |
| *Huangdi Neijing*, *Shennong Bencao Jing* | Medicine | Still outstanding from the previous pass. Chinese medicine remains unrepresented. |

Added during the 1500–1800 pass:

| Intended node | Domain | What is needed |
| --- | --- | --- |
| Aḥmad Bābā al-Tinbuktī (1556–1627) | Law / History | Named directly in the brief and still missing. Hunwick's Ta'rīkh al-Sūdān volume discusses him at length and would support a node, but a citation that squarely establishes *his own* works and dates would be better. Worth doing properly rather than approximately. |
| Taqī al-Dīn, Istanbul observatory (1577) | Astronomy | No verified citation found. MacTutor has no biography and the reference sites checked returned nothing usable. Ottoman astronomy is currently represented only by Ali Qushjī, a century earlier. |
| Kangxi Dictionary (1716) and *Siku Quanshu* (1782) | Language | Both would fit `lexicography-encyclopedism` exactly. The obvious World History Encyclopedia slug redirects to a search page. |
| Nebrija, *Gramática castellana* (1492) | Language | Archive.org search returned nothing under the expected titles. This is the first grammar of a modern European vernacular and its absence is felt. |
| Sir William Jones, Third Anniversary Discourse (1786) | Language | Same. The Indo-European argument is a natural cross-connection to the Sanskrit material already on the tree. |
| Quesnay, *Tableau économique* (1758) | Economics | Archive.org search returned nothing. The physiocrats are therefore missing from `political-economy`. |
| Telescope and spinning jenny as their own nodes | Technology | Galileo's telescopic work is covered under `galileo-sidereus-nuncius`, but the instrument itself has no node; the obvious article slugs 404 or redirect. Textile machinery is entirely absent. |

---

## 3. Coverage gaps

**Coverage now runs to c. 1500.** The 1200–1500 pass added post-Mongol Islamic scholarship
(Ibn Khaldūn, Ibn Baṭṭūṭa, al-Ṭūsī, al-Kāshī, Ulugh Beg, Rūmī), early Ottoman work (Ali Qushjī),
West Africa (the Timbuktu manuscript tradition), Yuan and Ming China (Guo Shoujing, Zhu Shijie,
the *Yongle Dadian*), India (Mādhava's Kerala school, Sāyaṇa), Mesoamerica (the Dresden Codex,
flagged as disputed) and Europe as one region among several rather than the centre (Aquinas,
Ockham, Cusanus, Ficino, Petrarch, Fibonacci, Oresme, the Toledo translations).

**Whole traditions still missing.** The brief called for breadth beyond the Western canon, and
this pass delivers Mesopotamian, Egyptian, Indian, Chinese, Greek, Roman, Persian, Hebrew, early
Christian and Islamic material. Still absent:

- **Mesoamerican** — Maya astronomy and calendrics (the Dresden Codex). Deliberately excluded
  rather than guessed at: the codex's dating is contested and I had no verified citation.
- **African beyond Egypt** — Aksumite and Nubian scholarship, the Ethiopian textual tradition.
- **Japanese and Korean** — within the ≤1200 CE window, e.g. the *Kojiki* (712 CE).
- **Central Asian and Tibetan** — Buddhist scholastic traditions.
- **Buddhist canonical texts generally** — the Pali Canon is a conspicuous absence given that
  Vedic and Upanishadic material is present.

**Structural gaps.**

- There is no **Engineering & Technology** trunk. *De Architectura* was left out for this reason,
  and al-Idrīsī has no natural home either. Geography and engineering probably need one trunk
  between them.
- **No leaves.** This pass is roots, trunks and branches only, as scoped. The renderer supports
  arbitrary depth — the previous phase tested four levels — but nothing here exercises it.
- Several branches currently have **no root texts attached** (e.g. `trigonometry`, `metaphysics`,
  `writing-systems`). That is expected at this stage: roots attach to trunks, not branches.

---

## 4. Layout and navigation at this scale

Going from 24 to 104 nodes broke the layout, and the fix is worth understanding before the tree
grows again.

**What broke.** Root systems are laid out per trunk and then slid under their trunk, but `d3.tree`
only spaces *aerial* sibling subtrees apart — it knows nothing about what hangs below. Philosophy
has 6 branches above and 19 foundational texts below, so its root system was roughly four times
wider than its branches and ran straight through the neighbouring domains. Measured at 104 nodes:
**36 overlapping labels**, the worst pair overlapping by 126px.

**What changed.**

1. `spreadTrunks()` walks the trunks left to right and pushes each one right until neither its
   branches nor its root system collides with the previous trunk's. Shifts are cumulative, so they
   can never introduce a new collision behind them.
2. Root siblings are staggered across `ROOT_ROWS` (3) rows instead of sitting in one rank. Titles
   like *The Compendious Book on Calculation by Completion and Balancing* need ~220px of clear
   width; staggering means same-row neighbours are `3 × DX_DOWN` apart, which let `DX_DOWN` drop
   from 235 to 105.

Result: **0 label collisions**, and the tree is 8,139px wide rather than the 16,488px that trunk
spreading alone would have required.

### The detached-link regression

The trunk-spreading pass above shipped with a bug: **54 of 96 links were drawn from stale
coordinates**, all at their source end, all root links. Mathematics — the leftmost trunk, which
never moves — was correct, and the error grew with each trunk's cumulative shift, reaching 1,892px
at Religion & Theology.

Cause: a root system is built with `d3.hierarchy(h.data, …)`, which creates a **new root node
object** that merely wraps the same data as the aerial trunk node. `spreadTrunks()` moved the
trunk and the books but skipped that anchor copy, on the mistaken assumption it was the same
object as the trunk. Links had already copied their source coordinate off it.

Fixed at the source rather than patched: `link()` now records only `sourceId`/`targetId`, and
coordinates are resolved from the finished node positions at the end of `layout()`. A link can no
longer disagree with the node it joins, whatever repositioning pass runs later. (The anchor copy
is also shifted correctly now, so the two hierarchies stay consistent.)

Verified at 0 detached links across initial load, subtree collapse, re-expand, collapse-all,
expand-all and window resize.

### Retuning for 127 nodes

Going from 104 to 127 nodes (86 foundational texts, Philosophy alone carrying 24) widened the
tree from 8,139px to **10,542px**, a 16.2:1 aspect ratio. Measured at that point: still **0 label
collisions and 0 detached links**, so nothing was actually broken — the spreading and staggering
held. Widening the spacing further would only have made the ratio worse.

The useful move was the opposite one: pack the root fans *tighter* by staggering them over more
rows. Same-row neighbours stay `ROOT_ROWS × DX_DOWN` apart, so adding a row buys a smaller
horizontal step at no cost in clearance. Measured:

| Config | Width | Ratio | Label collisions |
| --- | --- | --- | --- |
| `ROOT_ROWS 3, DX_DOWN 105` (as inherited) | 10,542px | 16.2:1 | 0 |
| `ROOT_ROWS 4, DX_DOWN 82` | 8,888px | 12.6:1 | 0 |
| **`ROOT_ROWS 5, DX_DOWN 68`** (shipped) | **7,933px** | **10.4:1** | **0** |

So the tree is now *narrower with 23 more nodes than it was before* — 7,933px against the old
8,139px — and the aspect ratio is better than it has ever been. The cost is a deeper root block
(769px tall against 649px), which is cheap: vertical space was empty anyway.

### Cross-connections

A second relationship type, entirely separate from `parent_id`: `doc.connections`, an array of
`{from_id, to_id, type, note, citation, citation_url}`. The arrow always runs from the earlier
work to the later one, and `type` is one of `translated`, `built_on`, `refuted`, `influenced`,
`transmitted`, `commented_on`.

**They cannot affect the layout, by construction.** `layout()` never sees them. `renderCross()`
reads finished node positions out of the frame and draws into its own `<g>` between the links and
the nodes. Verified by capturing every node transform with the overlay off and on: byte-identical,
and the view transform is untouched too.

Other properties worth keeping true if this is extended:

- **Off by default.** At 127 nodes an always-on overlay is noise; it is a thing you ask for.
- An edge draws only when *both* endpoints are visible, so collapsing a domain takes its
  cross-links with it (collapsing Mathematics drops 10 edges to 8; collapse-all drops to 0).
- The validator rejects an edge that merely restates a `parent_id` relationship — that is what
  makes this a genuinely separate structure rather than a second way to say the same thing.
- Cross-links use `vector-effect: non-scaling-stroke`. Euclid to Toledo spans over 6,000px, so at
  a zoom that fits both ends a normal stroke renders sub-pixel and the overlay silently vanishes.

### Retuning again for 164 nodes and 10 trunks

Two new trunks and 29 new foundational texts took the tree from 127 to 164 nodes. With the
inherited configuration the layout still held — **0 collisions, 0 detached links** — but width went
from 7,933px to 10,205px and the ratio from 10.4:1 back out to 13.3:1. Same remedy as last time,
measured the same way:

| Config | Width | Ratio | Collisions | Root block depth |
| --- | --- | --- | --- | --- |
| `ROOT_ROWS 5, DX_DOWN 68` (inherited) | 10,205px | 13.3:1 | 0 | — |
| `ROOT_ROWS 6, DX_DOWN 58` | 9,333px | 11.3:1 | 0 | — |
| **`ROOT_ROWS 7, DX_DOWN 50`** (shipped) | **8,738px** | **9.9:1** | **0** | 468px |
| `ROOT_ROWS 8, DX_DOWN 44` | 8,327px | 8.9:1 | 0 | 526px |

Eight rows measured better on every number, and was still rejected. The canopy is only 355px deep,
so at eight rows the root block is about 1.5× the height of the tree above ground and the thing
stops reading as a tree. Seven rows captures most of the gain and keeps roots and canopy in
proportion. **This is the one place in the layout where the metaphor overrules the measurement**,
and it is worth knowing that the next pass will face the same trade-off harder.

Note the ratio is now better than it was at 127 nodes (9.9 against 10.4) despite 37 more nodes.

### Navigation: what was decided

The aspect ratio itself is unchanged — the tree is still about **13.8:1**, because all 64
foundational texts sit at essentially one depth. What changed is that fitting all of it is no
longer the default:

- **The page opens on one domain** (the first trunk) at a readable zoom, via `focusDomain()`.
- **Search / jump-to-node** is in the top bar, focusable with `/`. It folds diacritics, so
  `aryabhatiya` finds *Āryabhaṭīya* and `susruta` finds *Suśruta Saṃhitā*; it also matches on
  author. Choosing a result expands any collapsed ancestor, centres the node, selects it and opens
  its detail panel.
- **"Recentre" became "Whole tree"** — the same fit-everything action, now framed as a deliberate
  zoom-out rather than the state you land in.
- **Resize no longer refits.** It used to snap back to the whole tree, which would now throw a
  reader out of the domain they were reading. **"Expand all" no longer refits** either, for the
  same reason; "Collapse all" still does, because with only trunks left there is nothing to see at
  the previous zoom.

Still open, if the tree gets wider:

- Let a domain's roots wrap into a deeper block instead of a wide fan.
- Reconsider whether 8 trunks on one horizontal ground line is the right top-level arrangement at
  all. A radial layout would trade width for density.

**Densest trunks today** (roots attached): Philosophy 19, Religion & Theology 10, Mathematics 10,
Medicine 7, Law & Governance 6, History 6, Astronomy 3, Language 3. Philosophy is the one to watch —
it is already carrying most of the width, and it is the trunk most likely to grow next.

### Two traps that cost time here

- **The top bar wraps if you are not careful.** Adding the search box pushed the buttons onto a
  second row that overlapped the canvas, and `align-content: stretch` then inflated the first row
  to 77px tall, putting controls where nothing looked clickable. `.controls` is now
  `flex-wrap: nowrap` with the input absorbing the squeeze. Check the top bar at ~620px wide after
  touching it.
- **Browsers cache `app.js` and `index.html` hard on localhost**, and a stale script makes a
  correct fix look like a failed one — it did exactly that twice here. `.claude/dev-server.js`
  (gitignored) serves the site with `no-store` for verification runs; `.claude/launch.json` points
  at it. Contributors using `python3 -m http.server` should hard-refresh after editing code.

---

## 5. The 1500–1800 pass: taxonomy decision

Three clusters were requested — economics/trade, invention/technology, and language. The question
was whether each needed a new top-level trunk or fitted under an existing one. Two got trunks, one
did not.

**Language: no new trunk.** `language-rhetoric` already carries `grammar` and
`lexicography-encyclopedism`, which is exactly what dictionary and grammar codification is. Johnson's
Dictionary sits there without strain. A "Linguistics" trunk would have duplicated a trunk that
already exists, and split `translation-transmission` away from the grammar work it belongs beside.

**Economics & Trade: new trunk.** Without one the domain scatters three ways — Smith to
`philosophy/political-philosophy` (he held a moral philosophy chair, so this is defensible), Mun to
`law-governance/statecraft`, Pacioli to `mathematics` (the *Summa* genuinely is an arithmetic
textbook). Each placement is individually arguable and collectively wrong: it would hide the fact
that these became one subject during precisely this window. Branches: `accounting-finance`,
`political-economy`, `trade-networks`.

**Technology & Engineering: new trunk.** This was already logged as a structural gap in §3 — *De
Architectura* and al-Idrīsī were left out of earlier passes for want of a home. Of the four items in
this cluster, three have nowhere else to go at all: the steam engine, *Tiangong Kaiwu*, and the press
itself. Only the telescope has a plausible alternative home (astronomy), and putting it there would
misrepresent an instrument whose reach went well past astronomy. Branches: `printing-media`,
`scientific-instruments`, `power-machinery`.

**No third trunk for geography or exploration.** Trade-route documentation goes to
`economics-trade/trade-networks`; voyage and ethnographic accounts follow the precedent already set
by Ibn Baṭṭūṭa's *Riḥla* under `history-historiography/biography-ethnography`. That keeps the trunk
count at ten rather than eleven, and neither node type looked strained in the new home.

### Representing the colonial period

The brief asked that the Age of Exploration not be flattened into a progress narrative, and two
nodes carry that weight rather than a disclaimer. The **Florentine Codex** is described as surviving
*because* the same colonial project that produced it was destroying the books it replaced —
preservation and destruction by the same hands. **Guamán Poma's Corónica** is knowledge produced by
the colonised about the colonisers, and ignored for three centuries. Both are cited to primary
editions. This is a start, not sufficient: the extraction side of the period is still
under-represented relative to the production side.

---

## 6. Deployment and CI

The site is live at <https://panosophia.vercel.app>, deployed from `main` on Vercel with **no build
configuration at all** — no build command, no framework preset, no `vercel.json`. The static-site
decision from the first phase held: the repo deploys exactly as it sits.

**Parity was measured, not eyeballed.** Local and live were both fingerprinted — node count, link
count, detached links, label collisions, tree extent, and a hash of all 127 node titles and
positions to two decimal places. The position hash was identical (`de725489`). The only difference
was `getBBox().height`, 765 vs 767, which is text-ink rasterisation: the layout-only node extent
was 707 on both.

### Things worth knowing

- **Preview deployments were gated behind Vercel SSO.** The team default is
  `ssoProtection: all_except_custom_domains`, which leaves production public but makes every PR
  preview redirect to `vercel.com/login`. An outside contributor would have got a preview URL
  neither they nor a reviewer could open, which defeats the point. SSO protection is now off for
  this project. If previews ever start asking for a login again, that setting has been re-enabled.
- **Branch protection does nothing to admins unless you say so.** `enforce_admins: false` meant the
  owner could merge straight through a failing required check — which happened during testing, and
  a deliberately-broken test node briefly landed on `main` before being removed. It is now
  `enforce_admins: true`, and a merge attempt against a failing check returns
  `405 Required status check "validate" is failing`. Production never served the bad data.
- **Vercel opens an unsolicited PR** to install Web Analytics, which edits `index.html`. It was
  closed and its branch deleted. Expect it to reappear if the integration is re-enabled.
- **`innerWidth` is not the CSS layout width** in the automation browser used for testing — it
  reported 542 for a 375px viewport. Measure responsive behaviour with
  `document.documentElement.clientWidth`. An earlier version of the mobile check compared against
  `innerWidth` and wrongly reported the top bar as fitting.
- **The opening zoom is computed once at load.** If the viewport is still settling at that moment
  the tree can open smaller than intended (0.55 rather than 0.89 was seen once). Fresh loads are
  consistent at 0.887. This follows from the deliberate decision that resizing does not refit; it is
  not new, and it is still far more readable than the fit-everything view.

### Mobile

The top bar genuinely broke at phone widths and was fixed. Five controls need about 490px on one
row; `flex-wrap: nowrap` — added earlier to stop the buttons wrapping over the canvas — does not
shrink them, it pushes them off-screen. At 375px the last two controls sat at x=447 and x=542 on a
375px-wide viewport, completely unreachable.

Wrapping is now re-enabled below 640px only, with `align-content: flex-start` so the wrapped rows
cannot stretch (that stretching was the original reason for `nowrap`). Measured after the fix:

| Width | Rows | Off-screen controls | Overlaps | Horizontal scroll |
| --- | --- | --- | --- | --- |
| 375px | 3 | none | none | 0px |
| 414px | 2 | none | none | 0px |
| 1280px | 1 | none | none | 0px |

Desktop is untouched. Mouse panning was verified at 414px; **touch panning could not be verified**
— the automation browser cannot construct `TouchEvent` — though `touch-action: none` is set on the
canvas, which is what d3-zoom needs. Worth a real-device check before promoting the link widely.

---

## 7. Notes on citation sources

Practical findings from assembling this pass, worth knowing before you spend an afternoon on it:

- **Reliable and checkable**: Stanford Encyclopedia of Philosophy, MacTutor (St Andrews),
  World History Encyclopedia, Project Gutenberg, Sefaria, Internet Archive, Louvre collections.
- **Bot-blocked (403)**: Encyclopaedia Britannica, the British Museum, the Library of Congress,
  Wellcome Collection. The pages are real and fine to *read*; they just cannot be checked
  automatically, so they were not used.
- **World History Encyclopedia rate-limits** aggressively. Space requests out or you will get 403s
  that look like dead links but are not.
- **Perseus returns HTTP 200 for document ids that do not exist**, and serves near-identical
  boilerplate. Never trust a status code there — fetch the page and grep for the work's title.
  This is exactly how the bad Gaius citation was caught.
- **Project Gutenberg ebook ids are easy to get wrong.** One candidate id checked during this pass
  turned out to be a First World War battalion history rather than the Rig Veda. Always confirm
  the title on the page.

Found during the 1200–1500 pass — all three are ways a citation can look fine and be wrong:

- **World History Encyclopedia silently redirects unknown slugs to its search page**, with HTTP
  **200**. `/Ibn_Khaldun/` looks like a working article URL and is not one; there is no such
  article. Checking the status code alone would have merged it. Always compare the *final* URL
  against the one you asked for, and reject anything landing on `/search/`. All 104 citations
  inherited from the previous pass were re-checked this way and are clean — the redirects they do
  have go to real `disambiguation/` or case-normalised pages.
- **A 200 can be an entirely different article.** `worldhistory.org/article/1584/...` returned a
  real page about a Lycian tomb, not the Toledo School of Translators. Article ids are not stable
  guesses.
- **Keyword checks can match site furniture rather than content.** Grepping a World History
  Encyclopedia page for "encyclopedia" matches the site's own name in every header and footer. When
  checking that a page really covers your subject, grep for something that could only appear in the
  body — "Yongle Dadian", not "encyclopedia".
- **UNESCO (`whc.unesco.org`) returns 403** to automated checks, like Britannica and the British
  Museum. The Timbuktu node cites World History Encyclopedia instead.
- **MacTutor has no biography for every figure you would expect** — Ibn al-Shāṭir has none. Do not
  assume a URL pattern that works for one name works for another; check it.

Found during the 1500–1800 pass — a fourth trap, and some outstanding debt:

- **Disambiguation pages are not sources.** `worldhistory.org/Vesalius/` returns 200, contains the
  word "Vesalius", and passes every check described above — but the page is literally *"There are
  multiple pages about 'Vesalius' on our website. Here's a list."* It is an index with no content.
  The real article is at `/Andreas_Vesalius/`. Any check should reject a final URL containing
  `/disambiguation/`, and the disambiguation link lists are JS-rendered, so you cannot scrape the
  target — search for the full-name slug instead.
- **13 existing citations point at disambiguation pages** and need replacing. They were passed over
  in the previous round's audit because the redirect looked benign. Outstanding:
  `astronomy`, `medicine`, `law-governance`, `history-historiography`, `pharmacology`,
  `lexicography-encyclopedism`, `cosmogony-myth`, `edwin-smith-papyrus`, `ebers-papyrus`,
  `ibn-sina-canon`, `isidore-etymologiae`, `epic-of-gilgamesh`, `i-ching`. None is factually wrong —
  each points at the right *subject* — but an index page does not evidence anything, and this
  project's whole claim is that every node is traceable. **This is the highest-value cleanup
  outstanding.**
- **Archive.org's `advancedsearch.php` API is far better than guessing identifiers**, which failed on
  five of six attempts. Query it with `title:("...")` and read back identifier, title and year. Still
  confirm the item: a search for *Kaitai Shinsho* returned a **PlayStation 2 game guide** as the top
  hit, and a search for Aḥmad Bābā returned a paper on actinomycetes in salt lakes.
- **Guessed article ids silently land on other articles.** `worldhistory.org/article/2166/the-invention-of-the-telescope/`
  resolves to an article about the steam engine in the British Industrial Revolution. It was useful —
  but it is not a telescope citation.

---

## 8. DAG / timeline prototype (`experiments/dag/`)

A separate model, built on the `arch/dag-timeline` branch to be judged before anything is migrated.
It does not touch `data/nodes.json`, `data/schema.json`, `js/app.js` or the live page — verified by
hash before and after. Its data, schema, validator and renderer are its own.

**What changes:** `parent_ids` array instead of `parent_id`; vertical position read from a required
`year` field instead of computed from tree depth; one connected graph instead of ten trunks; roots
are originating works at whatever date, not a layer below a soil line.

**Layout.** `d3.hierarchy`/`d3.tree` cannot express this — both are single-parent and depth-driven.
`d3-dag` was evaluated and rejected, but not for the reason expected: it *does* ship an IIFE build,
so the no-build constraint was not the blocker. The reason is that we would use one of its three
phases and override the other two — layering must come from time, Y from the timescale, and X must
respect label widths. That leaves crossing reduction, which is a sixty-line median sweep. Reasoning
in `experiments/dag/README.md`.

**Time curve.** y is linear in `log10(age)`. At the shipped settings that gives 1,750px to the
1.74 million years from Acheulean toolmaking to the Ishango bone, and 373px to the 3,200 years from
Uruk to 0 CE — so recent time is expanded roughly 200x per year relative to deep prehistory, out of
one constant rather than a table of hand-tuned era boundaries. The known limit is that the curve
cannot represent the present: age → 0 sends y → −∞, so it will need a linear splice for the last
century once modern topics arrive.

**Measured at phase 1** (14 nodes, 6 edges): 0 label overlaps by full rectangle intersection, 0
broken links (worst endpoint gap 0.00px), 0 edge crossings, vertical span 2,466px across 12 distinct
Y positions — taller than wide, so genuinely a timeline rather than a band.

### Phase 1 nodes flagged `"verified": false`

| Node | What is disputed |
| --- | --- |
| `controlled-fire` | Whether Acheulean-era fire evidence shows deliberate control or opportunistic use is argued site by site; the commonly cited range spans 1,000,000–400,000 years ago. The node carries a single representative year of −790,000 for layout only, and says so. |
| `songline-tradition` | Oral-tradition dating is genuinely contested and the "30,000+ years" figure is not established the way a radiocarbon date is. Included because omitting a major non-written knowledge system would misrepresent the period more than including it with a flag does. |
| `epic-of-gilgamesh-v2` | Carried over from the live tree: the Sîn-lēqi-unninni ascription is late, and the Sumerian layer's dating is wide. |

### Phase 1 gaps — named in the brief, not merged

| Intended node | What is needed |
| --- | --- |
| Lebombo bone (c. 44,000 BCE) | No citation found on any domain that resolves. The South African History Online page 404s and the artefact has no equivalent of the Smithsonian's Ishango page. |
| Clay counting tokens (c. 8000 BCE) | Schmandt-Besserat's UT Austin pages are the authoritative source and timed out repeatedly; the Met Museum's writing-origins page rate-limited (429). Structurally this is the missing bridge from counting to proto-cuneiform and is worth a dedicated attempt. |

Two more wrong-article traps were caught while researching this phase, both HTTP 200:
`worldhistory.org/article/26/writing-in-ancient-sumer/` resolves to the **Roman Forum**, and
`worldhistory.org/article/1058/the-sumerian-pantheon/` to **women's work in ancient Egypt**.

### Not done, deliberately

Phase 2 (0–100 CE) has not been started. Multi-parent links were not manufactured to demonstrate the
feature: exactly one node has two parents (`babylonian-astronomy`, which needs both the script to
record and sexagesimal arithmetic to compute). Genuine multi-parent cases arrive once traditions
start meeting, which is later.

# Review notes

Working notes for maintainers. Three things live here: nodes whose date or attribution is
**not settled**, entries that were **researched but not merged**, and known **coverage gaps**.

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

---

## 3. Coverage gaps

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

## 5. Layout at this scale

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

**What is still unresolved.** The tree is about **13.8:1** — very wide and very short, because all
64 foundational texts sit at essentially one depth. "Recentre" fits the whole width, which at this
aspect ratio means everything is too small to read. Options, roughly in order of effort:

- Make the default view open at a readable zoom on one domain rather than fitting everything.
- Add search / jump-to-node — the most-missed feature at this size.
- Let a domain's roots wrap into a deeper block instead of a wide fan.
- Reconsider whether 8 trunks on one horizontal ground line is the right top-level arrangement
  at all. A radial layout would trade width for density.

**Densest trunks today** (roots attached): Philosophy 19, Religion & Theology 10, Mathematics 10,
Medicine 7, Law & Governance 6, History 6, Astronomy 3, Language 3. Philosophy is the one to watch —
it is already carrying most of the width, and it is the trunk most likely to grow next.

---

## 4. Notes on citation sources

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

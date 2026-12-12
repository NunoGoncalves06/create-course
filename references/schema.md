# Data schema

The source of truth is `schema/course.js` in the platform: extra, missing or overlong fields are errors, reported with their exact path. Files are JSON in UTF-8.

Field names and fixed values (types, shapes, tones, levels) stay in English, whatever the language of the course. Only the text you write changes language. The interface translates the fixed values it shows, such as the level.

`**bold**`, `*italic*` and `` `code` `` work in `text`, `list`, `note.text`, `uncertain`, questions, options and explanations. Titles and labels are plain text. For subscripts and superscripts use Unicode characters (CO₂, x²).

In this page a number in brackets is the maximum length in characters.

## course.json (the course)

| Field | Rule |
|---|---|
| `id` | same as the folder name: lowercase letters, numbers and hyphens |
| `title`, `description` | up to 60 and 240 characters |
| `language` | language of the content, e.g. `en` (the default), `es` or `pt-PT` |
| `level` | `beginner`, `intermediate` or `advanced` |
| `icon` | a name from [lucide.dev/icons](https://lucide.dev/icons), e.g. `flower-2` |
| `updated` | last update, `YYYY-MM-DD` |
| `modules[]` | `{ id, title (40), color, lessons: [lesson ids in order] }` |
| `sources[]` | `{ id, title, author, type, url, accessed }`. `type` is `provided` (given by the user) or `verified` (found and opened by you, `url` required). `accessed` is the date you opened it |
| `searches[]` | up to 8 words suggested when a search finds nothing. They must appear in the text of the lessons |
| `glossary[]` | `{ term, definition, aliases }`: the acronyms and concepts of the course. Each step lists below its text the terms that appear in it, and the *Glossary* view lists them all. `term` up to 40 characters, `definition` up to 240. `aliases` are the exact words to look for: an alias with capitals only counts written that way, an all-lowercase one ignores capitalisation. Do not use a short alias that is also a common word |

## `<lesson>.json` (one per lesson)

| Field | Rule |
|---|---|
| `id` | same as the file name |
| `title`, `summary` | up to 48 and 170 |
| `minutes`, `level` | whole number from 1 to 60; one of the three levels |
| `objectives[]` | 3 to 5 × `{ text (70), step }`; `step` is the step number, from 1 |
| `indicators[]` | up to 3 × `{ id, label (22), icon }`: the tiles above the diagram |
| `legend[]` | up to 5 × `{ text (24), icon, tone }` |
| `scene` | `{ elements: { id: … }, links: { id: … } }`: everything that can appear in the lesson |
| `steps[]` | 5 to 14 |
| `quiz[]` | 3 to 10 questions |

**Tones** (`tone`, also `color` in modules): `blue` `ochre` `green` `purple` `orange` `turquoise` `pink` `red` `gray`. Green reads as good and red as bad.

### Scene elements

`{ shape, at: [x, y], label (26), tone, scale, text (8), icon, tag: { text (28), icon, tone } }`. Only `shape` and `at` are required. `label` goes below the drawing, `scale` is its size (0.6 to 1.8). `tag` goes above, for states ("closed").

| Shape | Shows inside the drawing |
|---|---|
| `tile` | `icon` or `text` (or both). It is the shape for abstract concepts |
| `block` `slab` `cylinder` `monument` `book` `document` `screen` | `icon` |
| `sphere` `drop` `flask` `coin` `clock` | `text` |
| `person` `crowd` `house` `building` `factory` `tree` `plant` `leaf` `flower` `sun` `cloud` `mountain` `server` `radio` `vehicle` `armored` (military vehicle) `boat` `globe` | nothing: the icon only appears next to the label |

**Layout.** `x` and `y` go from 0 to 100 and mark the base of the drawing (y grows downwards). Use x between 12 and 90 and y between 25 and 95. Keep elements at least 22 apart in x or 36 in y. The camera frames whatever is visible, so fewer elements look bigger: 3 to 7 at a time. A link with a `label` needs more room. `npm run validate` warns when things overlap.

### Links

`{ from, to, tone, label (22), dashed, both, flow: { icon, text (4), tone, reverse } }`. `from` and `to` are element ids. `both` puts an arrow on both ends. `flow` moves tokens along the line, and `reverse` sends them backwards. A link is only visible when both elements are.

### Steps

```json
{
  "short": "Hot day", "type": "example", "title": "August, 38 °C, no rain",
  "text": ["A paragraph.", { "list": ["point one", "point two"] }],
  "note": { "type": "warning", "text": "…" },
  "uncertain": "What is not known for sure, and according to whom.",
  "sources": ["source-id"],
  "changes": [{ "op": "~", "text": "stoma closed" }],
  "scene": {
    "show": ["sun"], "hide": ["air"], "focus": ["leaf"],
    "update": { "stoma": { "tone": "red", "tag": { "text": "closed", "icon": "lock", "tone": "red" } } }
  },
  "indicators": { "stoma": { "value": "closed", "tone": "red" } },
  "card": { "title": "…", "icon": "scale", "table": [{ "label": "Carbon", "value": "6 = 6", "tone": "green" }] }
}
```

- `short` (16) is the name in the step timeline. `title` up to 60.
- `type`: `context`, `idea`, `problem`, `technique`, `example`, `result` or `summary`. At least one `example`; the last one is `summary`.
- `text`: 1 to 4 blocks, paragraphs up to 520 characters or lists of 2 to 6 points (200 each).
- `note`: `warning`, `tip` (good to know), `idea` (the key idea) or `next` (leads to the next lesson). Its text, and `uncertain`, go up to 420.
- `changes`: what changed (up to 5 × 60 characters, `op` is `+`, `~` or `-`).
- **The scene accumulates** from step to step: what you `show` stays until you `hide` it, what you `update` stays updated. To remove a tag, a flow or a label: `null`. `focus` only highlights, in this step.
- `card` has a `title` (40), an `icon` and **one** of these: `lines` (up to 6 × `{ text (46), tone }`), `table` (up to 6 × `{ label (34), value (18), icon, tone }`) or `bars` (2 to 7 × `{ label (20), value, text (12), tone }`).

### Questions

```json
{ "type": "single", "question": "…", "sources": ["id"], "options": [{ "text": "…", "correct": true, "why": "…" }, { "text": "…", "why": "…" }] }
{ "type": "multiple", "question": "…", "options": ["…"] }
{ "type": "order", "question": "…", "items": [{ "text": "first", "why": "…" }] }
```

`single` and `multiple` choice: 2 to 6 options, all with `why`. `correct` marks the right ones. `order`: 3 to 6 items written **in the right order**; the app shuffles them. Limits: question 320, option 220 with `why` 420, item 160 with `why` 320.

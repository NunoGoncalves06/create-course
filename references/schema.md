# Data schema

The source of truth is `schema/curso.js` in the platform: extra, missing or overlong fields are errors, reported with their exact path. Files are JSON in UTF-8.

Field names and fixed values are in Portuguese, whatever the language of the course. Only the text you write changes language. The interface translates the fixed values it shows, such as the level.

`**bold**`, `*italic*` and `` `code` `` work in `texto`, `lista`, `nota.texto`, `incerto`, questions, options and explanations. Titles and labels are plain text. For subscripts and superscripts use Unicode characters (CO₂, x²).

## curso.json (the course)

| Field | Rule |
|---|---|
| `id` | same as the folder name: lowercase letters, numbers and hyphens |
| `titulo`, `descricao` | title and description, up to 60 and 240 characters |
| `idioma` | language of the content, e.g. `en`, `es` or `pt-PT` (the default) |
| `nivel` | level: `Iniciante` (beginner), `Intermédio` (intermediate) or `Avançado` (advanced) |
| `icone` | a name from [lucide.dev/icons](https://lucide.dev/icons), e.g. `flower-2` |
| `atualizado` | last update, `YYYY-MM-DD` |
| `modulos[]` | modules: `{ id, titulo (40), cor, aulas: [lesson ids in order] }` |
| `fontes[]` | sources: `{ id, titulo, autor, tipo, url, consultada }`. `tipo` is `fornecida` (given by the user) or `verificada` (found and opened by you, `url` required). `consultada` is the access date |
| `pesquisas[]` | up to 8 words suggested when a search finds nothing. They must appear in the text of the lessons |

## <aula>.json (one per lesson)

| Field | Rule |
|---|---|
| `id` | same as the file name |
| `titulo`, `resumo` | title and summary, up to 48 and 170 |
| `minutos`, `nivel` | whole number; one of the three levels |
| `objetivos[]` | objectives, 3 to 5 × `{ texto (70), passo }`; `passo` is the step number, from 1 |
| `indicadores[]` | up to 3 × `{ id, rotulo (22), icone }`: the tiles above the diagram |
| `legenda[]` | legend, up to 5 × `{ texto (24), icone, tom }` |
| `cena` | scene, `{ elementos: { id: … }, ligacoes: { id: … } }`: everything that can appear in the lesson |
| `passos[]` | steps, 5 to 14 |
| `questionario[]` | quiz, 3 to 10 questions |

**Tones** (`tom`, also `cor` in modules): `azul` blue, `ocre` ochre, `verde` green, `roxo` purple, `laranja` orange, `turquesa` turquoise, `rosa` pink, `vermelho` red, `cinza` grey. Green reads as good and red as bad.

### Scene elements

`{ forma, em: [x, y], rotulo (26), tom, escala, texto (8), icone, etiqueta: { texto (28), icone, tom } }`. Only `forma` (shape) and `em` (position) are required. `rotulo` is the label below, `escala` the size (0.6 to 1.8). `etiqueta` is a tag above, for states ("closed").

| Shape | Shows inside the drawing |
|---|---|
| `azulejo` (tile) | `icone` or `texto` (or both). It is the shape for abstract concepts |
| `bloco` (block) `laje` (slab) `cilindro` (cylinder) `monumento` (monument) `livro` (book) `documento` (document) `ecra` (screen) | `icone` |
| `esfera` (sphere) `gota` (drop) `frasco` (flask) `moeda` (coin) `relogio` (clock) | `texto` |
| `pessoa` (person) `multidao` (crowd) `casa` (house) `edificio` (building) `fabrica` (factory) `arvore` (tree) `planta` (plant) `folha` (leaf) `flor` (flower) `sol` (sun) `nuvem` (cloud) `montanha` (mountain) `servidor` (server) `radio` `veiculo` (vehicle) `blindado` (armoured vehicle) `barco` (boat) `globo` (globe) | nothing: the icon only appears next to the label |

**Layout.** `x` and `y` go from 0 to 100 and mark the base of the drawing (y grows downwards). Use x between 12 and 90 and y between 25 and 95. Keep elements at least 22 apart in x or 36 in y. The camera frames whatever is visible, so fewer elements look bigger: 3 to 7 at a time. A link with a `rotulo` needs more room. `npm run validate` warns when things overlap.

### Links

`{ de, para, tom, rotulo (22), tracejada, ambos, fluxo: { icone, texto (4), tom, inverso } }`. `de` and `para` are the from and to elements. `tracejada` makes it dashed, `ambos` puts an arrow on both ends. `fluxo` moves tokens along the line, and `inverso` reverses them. A link is only visible when both elements are.

### Steps

```json
{
  "curto": "Hot day", "tipo": "exemplo", "titulo": "August, 38 °C, no rain",
  "texto": ["A paragraph.", { "lista": ["point one", "point two"] }],
  "nota": { "tipo": "aviso", "texto": "…" },
  "incerto": "What is not known for sure, and according to whom.",
  "fontes": ["source-id"],
  "mudancas": [{ "op": "~", "texto": "stoma closed" }],
  "cena": {
    "mostra": ["sun"], "esconde": ["air"], "foco": ["leaf"],
    "altera": { "stoma": { "tom": "vermelho", "etiqueta": { "texto": "closed", "icone": "lock", "tom": "vermelho" } } }
  },
  "indicadores": { "stoma": { "valor": "closed", "tom": "vermelho" } },
  "cartao": { "titulo": "…", "icone": "scale", "tabela": [{ "rotulo": "Carbon", "valor": "6 = 6", "tom": "verde" }] }
}
```

- `curto` (16) is the name in the step timeline. `titulo` up to 60.
- `tipo`: `contexto` (setup), `ideia`, `problema`, `tecnica`, `exemplo`, `resultado` or `resumo` (recap). At least one `exemplo`; the last one is `resumo`.
- `texto`: 1 to 4 blocks, paragraphs up to 520 characters or lists of 2 to 6 points.
- `nota`: `aviso` (watch out), `saber` (good to know), `ideia` (key idea) or `seguinte` (up next).
- `mudancas`: what changed (up to 5, `op` is `+`, `~` or `-`).
- **The scene accumulates** from step to step: what is shown (`mostra`) stays until it is hidden (`esconde`), what is altered (`altera`) stays altered. To remove a tag, a flow or a label: `null`. `foco` only highlights, in this step.
- `cartao` (card) has **one** of these: `linhas` (lines, up to 6 × `{ texto (46), tom }`), `tabela` (table, up to 6 × `{ rotulo (34), valor (18), icone, tom }`) or `barras` (bars, 2 to 7 × `{ rotulo (20), valor, texto (12), tom }`).

### Questions

```json
{ "tipo": "unica", "pergunta": "…", "fontes": ["id"], "opcoes": [{ "texto": "…", "certa": true, "porque": "…" }, { "texto": "…", "porque": "…" }] }
{ "tipo": "multipla", "pergunta": "…", "opcoes": [] }
{ "tipo": "ordenar", "pergunta": "…", "itens": [{ "texto": "first", "porque": "…" }] }
```

`unica` (single choice) and `multipla` (multiple choice): 2 to 6 options, all with `porque` (why). `certa` marks the correct ones. `ordenar` (put in order): 3 to 6 items written **in the right order**; the app shuffles them.

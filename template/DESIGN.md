# Sebenta's visual identity

Starting point: Miro's visual system, because it is a diagram product with blue and yellow on a light background. What stayed is the logic (light surfaces, colour with a job, outlined drawings). Colours, typefaces, name, text and drawings are its own. The layout follows `references/ui-inventory.md` in the skill.

**Idea:** the Portuguese *azulejo* tile. Each course gets a tile drawn from its `id`, and the floor of the diagrams is tiled.

## Colours

The values live in `src/index.css`. What they are for:

| Name | Purpose |
|---|---|
| `--tinta` (dark cobalt) | text and outlines |
| `--fundo`, `--cartao`, `--palco` | three light surfaces, no shadows |
| `--ativo` (ochre) | where I am: current tab, lesson and step. Used for nothing else |
| `--primario` (cobalt) | the main action, one per view |
| nine tones (`azul` to `cinza`) | content. Each has five grades: `1` `2` `3` for drawings, `f` for tag backgrounds, `c` for text |

The dark theme uses the violet-brown of manganese glaze. Text has a contrast of at least 4.5:1 in both themes.

## Typefaces

- **Gabarito**: titles and values.
- **Atkinson Hyperlegible Next**: everything else. It was designed to be easy to read.

## Rules

- The diagram is the strong element. Everything around it is calm: thin lines, 7 to 10 px corners.
- Capitals only at the start of a sentence. No decorative labels above titles.
- Motion explains a change (something comes in, a token moves). With reduced motion on, it starts paused.
- Everything works with a keyboard, and the focus is always visible.

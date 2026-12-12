# Esquema dos dados

A fonte de verdade é `schema/curso.js` na plataforma: campos a mais, a menos ou demasiado longos são erros, com o caminho exato. Os ficheiros são JSON em UTF-8.

`**negrito**`, `*itálico*` e `` `código` `` funcionam em `texto`, `lista`, `nota.texto`, `incerto`, perguntas, opções e explicações. Títulos e rótulos são texto simples. Índices e expoentes: usa carateres Unicode (CO₂, x²).

## curso.json

| Campo | Regra |
|---|---|
| `id` | igual ao nome da pasta: minúsculas, números e hífenes |
| `titulo`, `descricao` | até 60 e 240 carateres |
| `idioma` | opcional, por omissão `pt-PT` |
| `nivel` | `Iniciante`, `Intermédio` ou `Avançado` |
| `icone` | nome em [lucide.dev/icons](https://lucide.dev/icons), ex.: `flower-2` |
| `atualizado` | `AAAA-MM-DD` |
| `modulos[]` | `{ id, titulo (40), cor, aulas: [ids por ordem] }` |
| `fontes[]` | `{ id, titulo, autor, tipo: "fornecida" ou "verificada", url, consultada }`. `url` é obrigatório nas verificadas |
| `pesquisas[]` | até 8 palavras sugeridas quando a pesquisa não encontra nada. Têm de aparecer no texto das aulas |

## <aula>.json

| Campo | Regra |
|---|---|
| `id` | igual ao nome do ficheiro |
| `titulo`, `resumo` | até 48 e 170 |
| `minutos`, `nivel` | número inteiro; um dos três níveis |
| `objetivos[]` | 3 a 5 × `{ texto (70), passo }`; `passo` começa em 1 |
| `indicadores[]` | até 3 × `{ id, rotulo (22), icone }`: as caixas no topo do diagrama |
| `legenda[]` | até 5 × `{ texto (24), icone, tom }` |
| `cena` | `{ elementos: { id: … }, ligacoes: { id: … } }`: tudo o que pode aparecer na aula |
| `passos[]` | 5 a 14 |
| `questionario[]` | 3 a 10 perguntas |

**Tons** (cores, também em `cor` dos módulos): `azul ocre verde roxo laranja turquesa rosa vermelho cinza`. Verde lê-se como bom e vermelho como mau.

### Elementos da cena

`{ forma, em: [x, y], rotulo (26), tom, escala, texto (8), icone, etiqueta: { texto (28), icone, tom } }`. Só `forma` e `em` são obrigatórios. `etiqueta` aparece por cima e serve para estados ("fechado").

| Forma | Mostra dentro do desenho |
|---|---|
| `azulejo` | `icone` ou `texto` (ou ambos). É a forma para conceitos abstratos |
| `bloco` `laje` `cilindro` `monumento` `livro` `documento` `ecra` | `icone` |
| `esfera` `gota` `frasco` `moeda` `relogio` | `texto` |
| `pessoa` `multidao` `casa` `edificio` `fabrica` `arvore` `planta` `folha` `flor` `sol` `nuvem` `montanha` `servidor` `radio` `veiculo` `blindado` `barco` `globo` | nada: o ícone só aparece junto ao rótulo |

**Dispor.** `x` e `y` vão de 0 a 100 e marcam a base do desenho (y cresce para baixo). Usa x entre 12 e 90 e y entre 25 e 95. Afasta os elementos pelo menos 22 em x ou 36 em y. A câmara enquadra sozinha o que estiver visível, por isso menos elementos ficam maiores: 3 a 7 de cada vez. Uma ligação com `rotulo` precisa de mais espaço. `npm run validar` avisa quando algo se sobrepõe.

### Ligações

`{ de, para, tom, rotulo (22), tracejada, ambos, fluxo: { icone, texto (4), tom, inverso } }`. `ambos` põe seta nos dois lados. `fluxo` faz circular fichas ao longo da linha. Uma ligação só se vê quando os dois elementos estão visíveis.

### Passos

```json
{
  "curto": "Dia quente", "tipo": "exemplo", "titulo": "Agosto, 38 graus, sem chuva",
  "texto": ["Um parágrafo.", { "lista": ["ponto um", "ponto dois"] }],
  "nota": { "tipo": "aviso", "texto": "…" },
  "incerto": "O que não se sabe ao certo, e segundo quem.",
  "fontes": ["id-da-fonte"],
  "mudancas": [{ "op": "~", "texto": "estoma fechado" }],
  "cena": {
    "mostra": ["sol"], "esconde": ["ar"], "foco": ["folha"],
    "altera": { "estoma": { "tom": "vermelho", "etiqueta": { "texto": "fechado", "icone": "lock", "tom": "vermelho" } } }
  },
  "indicadores": { "estoma": { "valor": "fechados", "tom": "vermelho" } },
  "cartao": { "titulo": "…", "icone": "scale", "tabela": [{ "rotulo": "Carbono", "valor": "6 = 6", "tom": "verde" }] }
}
```

- `curto` (16) é o nome na linha de passos. `titulo` até 60.
- `tipo`: `contexto ideia problema tecnica exemplo resultado resumo`. Pelo menos um `exemplo`; o último é `resumo`.
- `texto`: 1 a 4 blocos, parágrafos até 520 carateres ou listas de 2 a 6 pontos.
- `mudancas` (até 5, `op` é `+`, `~` ou `-`).
- **A cena acumula-se** de passo para passo: o que se mostra fica até ser escondido, o que se altera fica alterado. Para tirar uma etiqueta, um fluxo ou um rótulo: `null`. `foco` só realça, neste passo.
- `cartao` tem **um** destes: `linhas` (até 6 × `{ texto (46), tom }`), `tabela` (até 6 × `{ rotulo (34), valor (18), icone, tom }`) ou `barras` (2 a 7 × `{ rotulo (20), valor, texto (12), tom }`).

### Perguntas

```json
{ "tipo": "unica", "pergunta": "…", "fontes": ["id"], "opcoes": [{ "texto": "…", "certa": true, "porque": "…" }, { "texto": "…", "porque": "…" }] }
{ "tipo": "multipla", "pergunta": "…", "opcoes": [] }
{ "tipo": "ordenar", "pergunta": "…", "itens": [{ "texto": "primeiro", "porque": "…" }] }
```

`unica` e `multipla`: 2 a 6 opções, todas com `porque`. `ordenar`: 3 a 6 itens escritos **na ordem certa**; a aplicação baralha-os.

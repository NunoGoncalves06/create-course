# Identidade da Sebenta

Ponto de partida: o sistema visual do Miro, por ser um produto de diagramas com azul e amarelo sobre fundo claro. Ficaram a lógica (superfícies claras, cor com função, desenhos com contorno). Cores, letras, nome, textos e desenhos são próprios. A disposição segue `references/inventario.md` da skill.

**Ideia:** o azulejo português. Cada curso recebe um azulejo desenhado a partir do seu `id`, e o chão dos diagramas é um ladrilho.

## Cores

Os valores vivem em `src/index.css`. As funções:

| Nome | Para quê |
|---|---|
| `--tinta` (cobalto escuro) | texto e contornos |
| `--fundo`, `--cartao`, `--palco` | três planos claros, sem sombras |
| `--ativo` (ocre) | onde estou: separador, aula e passo atuais. Não se usa para mais nada |
| `--primario` (cobalto) | a ação principal, uma por vista |
| nove tons (`azul` a `cinza`) | conteúdo. Cada um tem cinco graus: `1` `2` `3` para desenhos, `f` para fundo de etiqueta, `c` para texto |

O tema escuro usa o castanho-violeta do manganês. Texto com contraste mínimo de 4,5:1 nos dois temas.

## Letras

- **Gabarito**: títulos e valores.
- **Atkinson Hyperlegible Next**: todo o resto. Foi desenhada para leitura fácil.

## Regras

- O diagrama é o elemento forte. À volta dele tudo é calmo: linhas finas, cantos de 7 a 10 px.
- Maiúsculas só no início da frase. Sem etiquetas decorativas por cima dos títulos.
- O movimento explica uma mudança (algo entra, uma ficha circula). Com movimento reduzido no sistema, começa parado.
- Tudo funciona com teclado e o foco vê-se sempre.

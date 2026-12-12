# Inventário da referência

O que foi observado em [well-kept-secrets.vercel.app](https://well-kept-secrets.vercel.app/) a 12 de dezembro de 2026, com um Chrome real a 1440×900, 1024×768 e 390×844, e a percorrer as 80 aulas. Serve para manter a mesma experiência quando a plataforma mudar. O código, as aulas, as imagens e a marca são do autor do site: aqui só se descreve comportamento.

## Estrutura

- **Topo:** logótipo (volta à última aula), quatro separadores com ícone (Learn, Challenges, Sandbox, Case Files), pesquisa com `Ctrl K`, menu de idioma (21 línguas), botão claro/escuro, crédito do autor. Só Learn abre uma vista. Os outros três mostram um aviso "coming soon".
- **Painel lateral:** título do curso e número de aulas; 14 módulos como pastas coloridas com feitas/total; um só aberto de cada vez, e podem fechar-se todos; aulas em árvore; aula ativa realçada; aula concluída com um visto. Em baixo, "Progress x/80" expande-se para uma barra e uma lista por módulo, e lembra-se de que ficou aberto.
- **Centro:** caminho (módulo / aula x de y), título, três etiquetas (minutos, nível, passos), resumo, palco com diagrama isométrico, linha de passos.
- **Palco:** até 3 indicadores com tom (neutro, bom, mau), Replay, Pause/Play, Fit (só quando aproximado), legenda, cartão sobreposto (linhas, tabela ou barras).
- **Direita:** passo n/N, etiqueta do tipo, título, texto, caixas (Watch out, Good to know, Key idea, Up next), "What changed" com + ~ −, Back e "Next: nome do passo", atalhos, e "You'll learn", que se vai marcando.

## Comportamento

- A aula fica concluída ao chegar ao último passo. No fim, o botão leva à aula seguinte. Na última aula, "Finish lesson" não tem efeito visível.
- Atalhos: `←` `→` passo (sem sair da aula), `R` repetir, `Espaço` pausar, `Ctrl K` e `/` pesquisar, `Esc` fechar.
- Pesquisa vazia: recentes e todas as aulas. Com texto: aulas e passos (25 de N) com realce. Sem resultados: sugestões. Rodapé com atalhos e contagem.
- `Ctrl` + roda aproxima, arrastar move quando aproximado. No telemóvel, deslizar no palco muda de passo.
- Guardado no browser: recentes, concluídas, último passo, tema, painel de progresso, idioma.
- Endereço inválido: mostra a primeira aula.

## Tamanhos de ecrã

A plataforma segue os dois primeiros. Não tem versão de telemóvel: num ecrã pequeno aparece a versão de computador, reduzida.

- **≥1200 px:** painel de 255 px, centro, guia de 300 px; a página não desliza.
- **960 a 1199 px:** sem painel fixo nem separadores no topo; abrem numa gaveta.
- **<960 px:** uma coluna; Back e Next fixos em baixo; só o nome do passo atual na linha; cartão dentro do texto; palco em ecrã inteiro com sugestão de virar o telemóvel. Gaveta com separadores, curso, progresso e idioma.

## O que não existe na referência

Em 80 aulas e 934 passos não há nenhuma pergunta nem questionário. Os questionários da plataforma são desenho original.

Não verificado: aproximar com dois dedos num ecrã tátil.

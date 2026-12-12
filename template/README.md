# Sebenta

Plataforma de estudo com aulas passo a passo, diagramas e questionários.

**Abrir:** `npm start` (instala o que faltar e abre o browser). Precisa do Node 22.12 ou mais recente.

**Cursos:** cada pasta em `cursos/` é um curso, só com ficheiros JSON. Para criar ou mudar cursos, pede ao Claude com a skill `criar-curso`. `npm run validar` diz o que está mal num curso.

**Ecrã:** feita para computador, a partir de 960 px de largura. Num telemóvel aparece a mesma página, reduzida.

**Progresso:** fica guardado neste browser, sem conta. Em *Cursos* podes exportá-lo para um ficheiro e importá-lo noutro dispositivo. Importar junta os dois: fica a melhor nota de cada questionário.

**Publicar na Vercel:** põe esta pasta num repositório e importa-o em vercel.com/new, ou corre `npx vercel` aqui dentro. A Vercel reconhece o Vite sozinha: não há nada para configurar. O site fica público para quem tiver o endereço.

**Testar:** `npm test` compila e percorre tudo num Chrome real. `npm run fotos` grava uma imagem de cada passo em `fotos/`.

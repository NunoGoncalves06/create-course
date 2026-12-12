# criar-curso

[![CI](https://github.com/NunoGoncalves06/criar-curso/actions/workflows/ci.yml/badge.svg)](https://github.com/NunoGoncalves06/criar-curso/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/NunoGoncalves06/criar-curso)](https://github.com/NunoGoncalves06/criar-curso/releases)
[![Licença MIT](https://img.shields.io/github/license/NunoGoncalves06/criar-curso)](LICENSE)

Uma skill para o [Claude Code](https://code.claude.com/docs/en/overview) que transforma um tema, ou os teus apontamentos, num curso completo. Pedes "cria um curso sobre X" e recebes uma aplicação web com aulas passo a passo, diagramas animados e questionários explicados, sem tocar no código.

> **In English:** a Claude Code skill that turns any topic, or your own notes, into a ready-to-use learning app with step-by-step lessons, animated diagrams and explained quizzes. The docs and generated courses are in European Portuguese by default. Ask for another language and the course is written in it; the app interface itself is available in Portuguese and English.

![Uma aula: painel lateral, diagrama, linha de passos e explicação](docs/aula.png)

## Funcionalidades

- **Aulas em passos curtos**, cada um com um diagrama que muda para mostrar a ideia.
- **Questionários** de escolha única, múltipla e ordenar, com explicação de todas as respostas.
- **Fontes à vista**: cada passo cita de onde vem o que afirma, e o que é incerto aparece marcado.
- **Progresso sem conta**, guardado no browser, com exportação e importação.
- **Vários cursos** na mesma aplicação, pesquisa, atalhos de teclado e temas claro e escuro.
- **Conteúdo separado do código**: um curso são ficheiros JSON validados por um esquema. Um curso com erros não compila, e a mensagem diz onde está o problema.

| Questionário | Tema escuro |
|---|---|
| ![Questionário com a explicação de cada resposta](docs/questionario.png) | ![Aula no tema escuro](docs/tema-escuro.png) |

## Pré-requisitos

- [Claude Code](https://code.claude.com/docs/en/overview)
- [Node.js](https://nodejs.org/) 22.12 ou mais recente
- [Git](https://git-scm.com/)
- Google Chrome, só para os testes e as capturas. Para usar o Edge, define `PW_CHANNEL=msedge`.

## Instalação

Funciona igual em PowerShell, macOS e Linux:

```bash
git clone https://github.com/NunoGoncalves06/criar-curso.git "$HOME/.claude/skills/criar-curso"
```

Abre uma nova sessão do Claude Code e escreve `/criar-curso` para confirmar que aparece. Para instalar só num projeto, clona para `.claude/skills/criar-curso` dentro dele.

Para atualizar:

```bash
git -C "$HOME/.claude/skills/criar-curso" pull
```

## Utilização

Fala com o Claude normalmente:

```text
Cria um curso sobre a Revolução Industrial, nível intermédio.
```

```text
Transforma estes apontamentos num curso: ./apontamentos/redes.pdf
```

```text
Acrescenta ao curso de redes uma aula sobre DNS.
```

O Claude recolhe as fontes, mostra-te o plano de módulos e aulas, e só depois do teu sim escreve, valida e testa o curso. O resultado fica na pasta `sebenta/`. Para o abrir:

```bash
cd sebenta
npm start
```

O [README da plataforma](template/README.md) explica como a publicar na Vercel.

### Ver os exemplos sem o Claude

O repositório traz dois cursos: [Fotossíntese](exemplos/fotossintese/curso.json) e [25 de Abril](exemplos/25-de-abril/curso.json).

```bash
git clone https://github.com/NunoGoncalves06/criar-curso.git
cd criar-curso
cp -r exemplos/* template/cursos/
cd template
npm start
```

## Estrutura do projeto

```text
SKILL.md        instruções que o Claude segue
references/     esquema dos dados, regras pedagógicas e inventário da interface
exemplos/       dois cursos completos
template/       a aplicação (React e Vite), copiada para cada plataforma nova
  cursos/       vazia: é aqui que entram os cursos
  schema/       esquema e validador dos dados
  src/          interface
  tests/        testes de lógica e no browser
scripts/        verificação da estrutura deste repositório
```

## Limites conhecidos

- A interface foi feita para computador, a partir de 960 px de largura. Num telemóvel aparece a mesma página, reduzida.
- O conteúdo é escrito por um modelo de linguagem. A skill obriga a citar fontes e a conferir factos, mas revê um curso antes de o usares para ensinar ou para um exame.

## Contribuir

Erros, ideias e cursos de exemplo são bem-vindos. Começa pelo [guia de contribuição](CONTRIBUTING.md) e pelo [código de conduta](CODE_OF_CONDUCT.md). Para dúvidas, usa as [Discussions](https://github.com/NunoGoncalves06/criar-curso/discussions). Para vulnerabilidades, segue a [política de segurança](SECURITY.md).

As alterações de cada versão estão no [CHANGELOG](CHANGELOG.md).

## Licença e créditos

Distribuído com a [licença MIT](LICENSE).

- A forma de navegar inspira-se no [Well-Kept Secrets](https://well-kept-secrets.vercel.app/). O código, os textos, os desenhos e a identidade visual deste projeto são originais, e os dois projetos não têm ligação.
- Os componentes em `template/src/components/ui/` vêm do [shadcn/ui](https://ui.shadcn.com/), com [licença MIT própria](template/src/components/ui/LICENSE.md).
- As fontes dos cursos de exemplo estão listadas em cada `curso.json` e na vista *Fontes* da aplicação.

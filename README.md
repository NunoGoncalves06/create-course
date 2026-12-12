# create-course

[![CI](https://github.com/NunoGoncalves06/create-course/actions/workflows/ci.yml/badge.svg)](https://github.com/NunoGoncalves06/create-course/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/NunoGoncalves06/create-course)](https://github.com/NunoGoncalves06/create-course/releases)
[![MIT license](https://img.shields.io/github/license/NunoGoncalves06/create-course)](LICENSE)

A [Claude Code](https://code.claude.com/docs/en/overview) skill that turns a topic, or your own notes, into a complete course. Ask for "a course on X" and you get a web app with step-by-step lessons, animated diagrams and explained quizzes, without touching any code.

The skill writes courses in the language you speak to it. *Também funciona em português: pede "cria um curso sobre X".*

![A lesson: sidebar, diagram, step timeline and explanation](docs/lesson.png)

## Features

- **Lessons in short steps**, each with a diagram that changes to show the idea and links that show which way information moves.
- **Quizzes** with single choice, multiple choice and ordering, and an explanation for every answer.
- **Visible sources**: each step cites where its claims come from, and anything uncertain is marked.
- **Glossary**: acronyms and concepts are explained under each step where they appear, and all together in their own tab.
- **Progress without an account**, saved in the browser, with export and import.
- **Several courses** in the same app, with search, keyboard shortcuts and light and dark themes.
- **English and Portuguese interface**, following your browser. Courses can be in any left-to-right language.
- **Content separate from code**: a course is a set of JSON files checked against a schema. A course with errors does not build, and the message says where the problem is.

| Quiz | Dark theme |
|---|---|
| ![A quiz with an explanation for each answer](docs/quiz.png) | ![A lesson in the dark theme](docs/dark-theme.png) |

## Requirements

- [Claude Code](https://code.claude.com/docs/en/overview)
- [Node.js](https://nodejs.org/) 22.12 or later
- [Git](https://git-scm.com/)
- Google Chrome, only for the tests and screenshots. To use Edge, set `PW_CHANNEL=msedge`.

## Installation

The same command works in PowerShell, macOS and Linux:

```bash
git clone https://github.com/NunoGoncalves06/create-course.git "$HOME/.claude/skills/create-course"
```

Open a new Claude Code session and type `/create-course` to check that it shows up. To install it in a single project, clone it into `.claude/skills/create-course` inside that project.

To update:

```bash
git -C "$HOME/.claude/skills/create-course" pull
```

## Usage

Just talk to Claude:

```text
Create a course on the Industrial Revolution, intermediate level.
```

```text
Turn these notes into a course: ./notes/networks.pdf
```

```text
Add a lesson on DNS to the networks course.
```

Claude collects the sources, shows you a plan of modules and lessons, and only after your yes writes, validates and tests the course. The result is in the `create-course/` folder. To open it:

```bash
cd create-course
npm start
```

The [platform README](template/README.md) explains how to publish it to Vercel.

### See the examples without Claude

The repository comes with two courses: [Photosynthesis](examples/photosynthesis/course.json) in English and [25 de Abril](examples/25-de-abril/course.json), on Portugal's Carnation Revolution, in Portuguese.

```bash
git clone https://github.com/NunoGoncalves06/create-course.git
cd create-course
cp -r examples/* template/courses/
cd template
npm start
```

## Project structure

```text
SKILL.md        instructions Claude follows
references/     data schema, teaching rules and interface inventory
examples/       two complete courses
template/       the app (React and Vite), copied for each new platform
  courses/      empty: this is where courses go
  schema/       data schema and validator
  src/          interface
  tests/        logic and browser tests
scripts/        structure check for this repository
```

## Known limits

- The interface is made for computers, from 960 px wide. A phone shows the same page, scaled down.
- The content is written by a language model. The skill requires sources and a fact check, but review a course before you teach with it or study from it for an exam.

## Contributing

Bug reports, ideas and example courses are welcome. Start with the [contributing guide](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md). For questions, use [Discussions](https://github.com/NunoGoncalves06/create-course/discussions). For vulnerabilities, follow the [security policy](SECURITY.md).

Changes in each version are in the [changelog](CHANGELOG.md).

## License and credits

Released under the [MIT license](LICENSE).

- The way you navigate is inspired by [Well-Kept Secrets](https://well-kept-secrets.vercel.app/). The code, text, drawings and visual identity of this project are original, and the two projects are not affiliated.
- The components in `template/src/components/ui/` come from [shadcn/ui](https://ui.shadcn.com/), under [their own MIT license](template/src/components/ui/LICENSE.md).
- The sources of the example courses are listed in each `course.json` and in the app's *Sources* view.

# Changelog

All notable changes to this project are recorded here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Continuous directional flow animations and communication pulses on diagram links
- Keyboard shortcuts: Pause/Space, Repeat/R
- `prefers-reduced-motion` support for animations

### Changed

- Responsive right panel up to 600px (`min(600px, 52%)` / `min(600px, 54%)`)
- Increased text panel padding (p-5)
- Lesson title size adjusted for narrower center panel (26px / 28px desktop)
- Guide typography: title 23px, body 16px, max-width 62ch
- Objectives (You will learn) in 2-column grid
- Timeline auto-splits into 2 aligned rows when >6 points
- Max diagram scale reduced to 0.95
- Icon threshold increased to 1.7
- Card layout chooses right or bottom strip for best scale
- More compact and centered diagram area

## [0.3.0] - 2026-12-12

Everything is now in English: the name of the skill, the course files and the code.

### Changed

- **Breaking:** the skill is called `create-course` (it was `criar-curso`), and so is the repository. GitHub redirects the old address. To update an installed copy, delete `~/.claude/skills/criar-curso` and follow the [installation steps](README.md#installation).
- **Breaking:** course files use English names. The folder is `courses/`, the main file is `course.json`, and every field, type, shape, tone and level has an English name, listed in [the schema](references/schema.md). Courses written for an earlier version do not validate in the new template.
- **Breaking:** progress saved or exported by an earlier version is not read by the new template.
- Names, comments and tests in the app code are in English.
- A course with no `language` is now taken as English.

Platforms you already have keep working as they are, and the skill can still add courses to them.

## [0.2.0] - 2026-12-12

The project is now in English, for a wider audience. Portuguese still works.

### Added

- Courses are written in the language you speak to Claude.
- The Photosynthesis example is in English. The 25 de Abril example stays in Portuguese.

### Changed

- The skill instructions, references, documentation and validator messages are in English.
- The app interface follows the browser: Portuguese, or English for every other language. A language you have already chosen is kept.
- The level of a course ("Beginner") is translated with the interface.
- In the platform, `npm run validar` is now `npm run validate` and `npm run fotos` is now `npm run screenshots`. Existing platforms keep working as they are.

### Fixed

- Screen readers now read the lesson text in the language of the course, also when the interface is in another language.

## [0.1.0] - 2026-12-12

First public version.

### Added

- `criar-curso` skill: collects sources, proposes a plan, writes the course, checks the facts and tests the app.
- App template: step-by-step lessons with diagrams, quizzes, search, progress saved in the browser, light and dark themes, interface in Portuguese and English.
- Validated schema for courses, with the exact path of each error and warnings about overlapping elements in the diagrams.
- Export and import of progress.
- Two example courses: Photosynthesis and 25 de Abril.
- Logic and browser tests.

[Unreleased]: https://github.com/NunoGoncalves06/create-course/compare/v0.3.0...HEAD
[0.3.0]: https://github.com/NunoGoncalves06/create-course/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/NunoGoncalves06/create-course/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/NunoGoncalves06/create-course/releases/tag/v0.1.0

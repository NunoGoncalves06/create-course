# Changelog

All notable changes to this project are recorded here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Courses can have a `glossary`. Each step explains below its text the terms that appear in it, and a new *Glossary* tab, between *Quizzes* and *Courses*, lists them all with the steps where they appear. The validator warns about a term that never appears.

### Changed

- The platform is now called Create Course, with a new look: neutral surfaces, one coral accent, a new mark and typeface, and no tile patterns. The default folder is `create-course/`. Saved progress is kept.
- Links in the diagrams show which way information moves, with pulses, and running highlights on solid links; new ones stand out. Pause and reduced motion stop them.
- The text panel of a lesson grows with the screen (320px to 600px) with larger type, and the diagram is more compact.
- With more than six points, "In this lesson" takes two rows where one does not fit, and "You will learn" takes two columns where there is room.
- The diagram card goes below the diagram, not beside it, when that leaves the diagram larger.

### Fixed

- In a short diagram, the card no longer covers an element.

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

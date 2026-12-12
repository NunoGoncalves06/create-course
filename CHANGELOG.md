# Changelog

All notable changes to this project are recorded here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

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

[Unreleased]: https://github.com/NunoGoncalves06/criar-curso/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/NunoGoncalves06/criar-curso/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/NunoGoncalves06/criar-curso/releases/tag/v0.1.0

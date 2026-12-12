# Contributing

Thanks for your interest. You can contribute fixes, app improvements, teaching rules or example courses. By taking part, you accept the [code of conduct](CODE_OF_CONDUCT.md).

Issues and pull requests are welcome in English or Portuguese.

## Before you start

- **Bug:** open an [issue](https://github.com/NunoGoncalves06/criar-curso/issues/new/choose) with the steps to reproduce it.
- **Big change:** open an issue first, so we can agree on the approach before you write code.
- **Vulnerability:** do not open an issue. Follow the [security policy](SECURITY.md).

## Set up

You need Node.js 22.12 or later and Google Chrome.

```bash
git clone https://github.com/NunoGoncalves06/criar-curso.git
cd criar-curso
npm ci
cp -r examples/* template/cursos/
cd template
npm ci
npm run dev
```

Git ignores the courses you copy into `template/cursos/`: the template ships empty.

## Check your change

At the root:

```bash
npm run lint
npm run check
```

In `template/`:

```bash
npm run validate
npm test
```

CI runs exactly these commands on every pull request.

## Project rules

- **A course is only data.** A new course must never need changes in `template/src/` or `template/schema/`.
- **Names in the code are Portuguese**, and so are the fields in the course files. Follow the code around you. [references/schema.md](references/schema.md) works as a glossary.
- **Did you change the schema?** Update [references/schema.md](references/schema.md) and the examples too.
- **New example course:** follow the [teaching rules](references/pedagogy.md), cite verifiable sources and write in your own words.
- **Interface:** it must work with a keyboard, in both themes, and have its text in English and Portuguese in `template/src/lib/textos.js`.
- **New logic** comes with a test.

## Commits and pull requests

1. Create a branch from `main`.
2. Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/), in the imperative: `feat: add matching questions`.
3. Add a line under "Unreleased" in the [changelog](CHANGELOG.md) if people who use the skill will notice the change.
4. Open the pull request and fill in the template. It can only be merged with green CI.

Contributions are released under the project's [MIT license](LICENSE).

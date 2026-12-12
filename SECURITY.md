# Security policy

## Supported versions

| Version | Supported |
|---|---|
| 0.3.x | Yes |
| Earlier | No |

Only the latest version gets security fixes.

## Reporting a vulnerability

**Do not open a public issue.** Use [GitHub's private form](https://github.com/NunoGoncalves06/create-course/security/advisories/new). Only you and the maintainer can see the report. You can write in English or Portuguese.

If you can, include:

- the version or commit;
- the steps to reproduce the problem;
- the impact you see.

The aim is to reply within 7 days and agree on a disclosure date with you. The project is maintained in spare time, so there is no guaranteed deadline. If you want, you will be credited in the advisory.

## What is in scope

- The app in `template/`: for example, a course or an imported progress file that manages to run code.
- The instructions in `SKILL.md` and `references/`: for example, a source with hidden instructions that leads the agent to act outside the request.
- The workflows in this repository.

Problems in Claude Code or in a dependency should go to those projects. Tell us too if this skill makes them worse.

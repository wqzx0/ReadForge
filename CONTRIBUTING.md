# Contributing to ReadForge

Use Node.js 22.12 or newer. Fork the repository, create a focused branch, and run `npm ci` followed by `npm run dev`.

- Keep Markdown generation, templates and badge handling in their respective modules under `src/`.
- Use strict TypeScript and preserve keyboard access. Check both themes and narrow screens for interface changes.
- Keep Markdown rendering sanitized. Add regression cases for changes to imports, export, HTML handling or section ordering.
- Run `npm test` and `npm run build` before opening a pull request. Include reproduction steps, test results and screenshots for visual changes.
- Commit the lockfile with dependency changes. Leave generated bundles and local dependencies out of the repository.

Contributions are released under the project's MIT license.

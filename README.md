# ReadForge

A visual README editor for GitHub projects, built by [WQZX](https://github.com/wqzx0). Write in Markdown or edit sections through forms, then copy or download a ready-to-commit `README.md`.

![ReadForge showing the Markdown editor and rendered preview side by side](docs/preview.png)

## Features

- Live GitHub-flavored Markdown preview with highlighted code, task lists, tables and sanitized HTML.
- 19 section types with drag-and-drop ordering, duplication, editing and removal.
- Nine templates covering Python CLI tools, cybersecurity tools, desktop apps, JavaScript libraries, REST APIs, FiveM resources, GitHub profiles, portfolios and open-source projects.
- Shields.io badge builder with technology, license, GitHub statistics and custom badges.
- Multiple locally saved projects, undo and redo, dark and light themes, and responsive layouts.

## Local setup

Use Node.js 22.12 or newer and npm. From the repository directory, run

```sh
npm ci
npm run dev
```

Open the URL Vite prints. The app runs in the browser with no server API, account or API key. The stack includes React, strict TypeScript, Vite, Tailwind CSS, CodeMirror, Lucide, Markdown-it and DOMPurify.

## Usage

1. Edit the included Python CLI example, select **Templates** to start a new project, or use **Import** to open a UTF-8 Markdown file up to 2 MB. Imports create separate projects.
2. Select a section to jump to it. Use its menu to edit, duplicate, move or remove it. Drag the grip to reorder, or use the keyboard with Space and the arrow keys.
3. Choose **Badge generator** to create and preview badges. Edit the source directly for custom Markdown.
4. Choose **Editor**, **Split** or **Preview**. Use **Copy** or **Export** when finished.

| Action | Shortcut |
| --- | --- |
| Undo | Ctrl/Cmd + Z |
| Redo | Ctrl/Cmd + Shift + Z or Ctrl + Y |
| Export | Ctrl/Cmd + S |

## Storage and privacy

Projects and theme preferences are stored in localStorage for the current browser and site. Clearing site data removes these projects. Export important work before changing devices or browsers. Undo history lasts for the current session.

Markdown is processed locally. The preview loads HTTPS images and Shields.io badges from their hosts, which receive image requests. Relative image paths remain in the Markdown and display their alternative text in the preview. Commit those assets alongside the README. GitHub may render some formatting differently.

## Testing and deployment

```sh
npm test
npm run build
npm run preview
```

The build produces a static `dist/` directory using relative URLs. To publish on GitHub Pages, push the repository to GitHub and select **Settings → Pages → Source → GitHub Actions**. The [deployment workflow](.github/workflows/pages.yml) runs tests, builds the site and publishes it only when you select **Actions → Build and deploy ReadForge → Run workflow**.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the development workflow. ReadForge is licensed under the [MIT License](LICENSE).

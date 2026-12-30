import { section, type Kind, type Section } from './sections'

type Block = Kind | [Kind, string]
type Template = { name: string; title: string; description: string; blocks: Block[] }
const code = (language: string, value: string) => '```' + language + '\n' + value + '\n```'
const install = (cmd: string): Block => ['Installation', '## Installation\n\n' + code('bash', cmd)]
const usage = (cmd: string, language = 'bash'): Block => ['Usage', '## Usage\n\n' + code(language, cmd)]
const features = (...items: string[]): Block => ['Features', '## Features\n\n' + items.map(t => '- ' + t).join('\n')]
const license: Block = 'License'

export const templates: Template[] = [
  {
    name: 'Python CLI tools', title: 'Orbit CLI',
    description: 'A lightweight command-line tool for organizing and tracking your development projects.',
    blocks: [
      ['Badges', '![Python](https://img.shields.io/badge/Python-3.11%2B-3776AB?logo=python&logoColor=white) ![License](https://img.shields.io/badge/License-MIT-22a06b) ![Version](https://img.shields.io/badge/Version-1.0.0-8b5cf6)'],
      features('Initialize projects from reusable templates', 'Track tasks directly from the terminal', 'Export reports in JSON or Markdown'),
      install('pip install orbit-cli'),
      usage('orbit init my-project\norbit task add "Write documentation"\norbit status'),
      ['Configuration', '## Configuration\n\nSet your default output format in `orbit.toml`.\n\n' + code('toml', 'format = "markdown"')],
      'Contributing', license,
    ],
  },
  {
    name: 'Cybersecurity tools', title: 'AuditKit',
    description: 'Review local configuration files for common security mistakes.',
    blocks: [features('Scan local configuration files', 'Export findings as JSON'),
      ['Requirements', '## Requirements\n\n- Python 3.11 or later'],
      install('python -m pip install -r requirements.txt'), usage('python audit.py ./config --report report.json'),
      ['Custom Markdown', '## Scope\n\nUse this tool only on files you own or have permission to review.'], license],
  },
  {
    name: 'Desktop applications', title: 'Desk Notes', description: 'A desktop notebook with local storage and offline search.',
    blocks: ['Screenshots', features('Organize notes by tag', 'Search offline'), install('python -m pip install -r requirements.txt'),
      usage('python main.py'), ['Technology stack', '## Technology stack\n\n- Python\n- PySide6\n- SQLite'], license],
  },
  {
    name: 'JavaScript libraries', title: 'Tiny Dates', description: 'Small date formatting helpers for JavaScript and TypeScript.',
    blocks: [install('npm install tiny-dates'), usage("import { formatDate } from 'tiny-dates'\n\nformatDate(new Date(), 'YYYY-MM-DD')", 'js'),
      ['API documentation', '## API documentation\n\n`formatDate(date, pattern)` returns a formatted string using the local time zone.'], 'Contributing', license],
  },
  {
    name: 'REST APIs', title: 'Tasks API', description: 'A JSON API for creating tasks and tracking completion.',
    blocks: [install('npm ci\nnpm run dev'), ['Configuration', '## Configuration\n\nSet `PORT` to choose the HTTP port. The default is 3000.'],
      ['API documentation', '## API documentation\n\n| Method | Route | Purpose |\n| --- | --- | --- |\n| GET | `/tasks` | List tasks |\n| POST | `/tasks` | Create a task |'],
      usage('curl http://localhost:3000/tasks'), license],
  },
  {
    name: 'FiveM resources', title: 'City Garage', description: 'A configurable vehicle storage resource for FiveM servers.',
    blocks: [['Requirements', '## Requirements\n\n- FXServer\n- ESX Legacy\n- ox_lib'],
      ['Installation', '## Installation\n\nCopy the resource into your server’s `resources` directory and add these lines to `server.cfg`.\n\n' + code('txt', 'ensure ox_lib\nensure city_garage')],
      ['Configuration', '## Configuration\n\nEdit `config.lua` to set garage locations and access roles.'],
      ['Usage', '## Usage\n\nApproach a garage and press **E** to open the vehicle list.'], license],
  },
  {
    name: 'Personal GitHub profiles', title: 'Hi, I’m Your Name', description: 'I build developer tools and contribute to open-source projects.',
    blocks: [['Custom Markdown', '## Current projects\n\n- [Project name](https://github.com/username/project) — a short project summary.'],
      'Technology stack', 'Contact'],
  },
  {
    name: 'Portfolio websites', title: 'Developer portfolio', description: 'A collection of selected projects, experiments and writing.',
    blocks: ['Screenshots', 'Technology stack', install('npm ci'), usage('npm run dev'), ['Custom Markdown', '## Deployment\n\nBuild with `npm run build` and publish the `dist` directory.'], 'Contact'],
  },
  {
    name: 'Open-source projects', title: 'Project name', description: 'Explain the problem your project solves and why it matters.',
    blocks: ['Features', 'Installation', 'Usage', 'Roadmap', 'FAQ', 'Contributing', 'Contributors', license],
  },
]

export function fromTemplate(template: Template): Section[] {
  return [section('Project title', '# ' + template.title), section('Description', template.description),
    ...template.blocks.map(block => typeof block === 'string' ? section(block) : section(...block))]
}

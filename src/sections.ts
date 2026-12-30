import {
  Heading1, AlignLeft, Image, Images, ListChecks, Download, Terminal, SlidersHorizontal,
  ListFilter, Braces, Layers, BadgeCheck, Milestone, CircleHelp, Users, GitPullRequest,
  Scale, Mail, FileCode, type LucideIcon,
} from 'lucide-react'
import MarkdownIt from 'markdown-it'

export const catalog = {
  'Project title': [Heading1, '# Project name'],
  Description: [AlignLeft, 'A short description of what this project does and who it helps.'],
  Banner: [Image, '![Project banner](./assets/banner.png)'],
  Screenshots: [Images, '## Screenshots\n\n![Application screenshot](./assets/screenshot.png)'],
  Features: [ListChecks, '## Features\n\n- Fast setup\n- Custom configuration\n- Cross-platform support'],
  Installation: [Download, '## Installation\n\n```bash\nnpm install\n```'],
  Usage: [Terminal, '## Usage\n\n```bash\nnpm start\n```'],
  Configuration: [SlidersHorizontal, '## Configuration\n\n| Option | Default | Description |\n| --- | --- | --- |\n| mode | production | Runtime mode |'],
  Requirements: [ListFilter, '## Requirements\n\n- Node.js 22 or later'],
  'API documentation': [Braces, '## API documentation\n\n| Method | Endpoint | Description |\n| --- | --- | --- |\n| GET | `/health` | Check service health |'],
  'Technology stack': [Layers, '## Technology stack\n\n- TypeScript\n- React\n- Vite'],
  Badges: [BadgeCheck, '![License](https://img.shields.io/badge/license-MIT-blue)'],
  Roadmap: [Milestone, '## Roadmap\n\n- [ ] Publish the first release\n- [ ] Add usage examples'],
  FAQ: [CircleHelp, '## FAQ\n\n**Where can I report a bug?**\n\nOpen an issue with steps to reproduce it.'],
  Contributors: [Users, '## Contributors\n\nThanks to everyone who contributed to this project.'],
  Contributing: [GitPullRequest, '## Contributing\n\nSee the [contribution guide](CONTRIBUTING.md) to get started.'],
  License: [Scale, '## License\n\nDistributed under the [MIT License](LICENSE).'],
  Contact: [Mail, '## Contact\n\nReach out via [email](mailto:hello@example.com).'],
  'Custom Markdown': [FileCode, '## Notes\n\nAdd your own Markdown here.'],
} satisfies Record<string, [LucideIcon, string]>

export type Kind = keyof typeof catalog
export const kinds = Object.keys(catalog) as Kind[]
export type Section = { id: string; kind: Kind; body: string; joined?: boolean }
export const uid = () => globalThis.crypto.randomUUID?.() ?? crypto.getRandomValues(new Uint32Array(4)).join('-')
export function section(kind: Kind, body = catalog[kind][1]): Section {
  return { id: uid(), kind, body }
}

export function markdown(sections: Section[]) {
  return sections.reduce((result, { body, joined }) => {
    if (!result || !body || joined) return result + body
    const breaks = (result.match(/(?:\r?\n)*$/)?.[0].split('\n').length ?? 1)
      + (body.match(/^(?:\r?\n)*/)?.[0].split('\n').length ?? 1) - 2
    return result + '\n'.repeat(Math.max(0, 2 - breaks)) + body
  }, '')
}

export function heading(item: Section) {
  return item.body.match(/^#{1,6}\s+(.+)$/m)?.[1]?.trim() || item.kind
}

const parser = new MarkdownIt({ html: true })
export function splitMarkdown(text: string): Section[] {
  const lines = text.split(/(?<=\n)/)
  const boundaries: { line: number; kind: Kind }[] = []
  const tokens = parser.parse(text, {})
  for (const [index, token] of tokens.entries()) {
    if (token.level !== 0 || !token.map) continue
    const line = token.map[0]
    const value = tokens[index + 1]?.content ?? ''
    if (token.type === 'heading_open' && ['h1', 'h2'].includes(token.tag)) {
      const match = kinds.find(k => k.toLowerCase() === value.trim().toLowerCase())
      boundaries.push({ line, kind: token.tag === 'h1' ? 'Project title' : match ?? 'Custom Markdown' })
    } else if (token.type === 'paragraph_open' && /img\.shields\.io/i.test(value)) {
      boundaries.push({ line, kind: 'Badges' })
    } else if (token.type === 'paragraph_open' && /^!\[.*\]\(/.test(value) && line === 0) {
      boundaries.push({ line, kind: 'Banner' })
    } else if (token.type === 'paragraph_open' && (!boundaries.length || ['Project title', 'Badges', 'Banner'].includes(boundaries.at(-1)!.kind))) {
      boundaries.push({ line, kind: 'Description' })
    }
  }
  if (boundaries[0]?.line !== 0) boundaries.unshift({ line: 0, kind: 'Custom Markdown' })
  return boundaries.map(({ line, kind }, i) => ({
    ...section(kind, lines.slice(line, boundaries[i + 1]?.line).join('')), joined: true,
  }))
}

export function exportFile(sections: Section[]) {
  return new File([markdown(sections)], 'README.md', { type: 'text/markdown;charset=utf-8' })
}

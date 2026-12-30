// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { exportFile, markdown, section, splitMarkdown, kinds } from '../src/sections'
import { renderMarkdown } from '../src/markdown'
import { fromTemplate, templates } from '../src/templates'
import { makeBadge } from '../src/badges'

describe('README generation', () => {
  it('inserts separation between sections and respects their order', () => {
    const title = section('Project title', '# Café')
    const body = section('Description', 'A short description.')
    expect(markdown([title, body])).toBe('# Café\n\nA short description.')
    expect(markdown([body, title])).toBe('A short description.\n\n# Café')
    expect(markdown([])).toBe('')
  })

  it('round-trips an imported document without splitting headings in code fences', () => {
    const text = '# Project\r\nDescription\r\n\r\n## Usage\r\n\r\n```bash\r\n## Comment\r\n```\r\n'
    const sections = splitMarkdown(text)
    expect(sections.map(s => s.kind)).toEqual(['Project title', 'Description', 'Usage'])
    expect(markdown(sections)).toBe(text)
  })

  it('exports exact UTF-8 bytes with the correct filename and MIME type', async () => {
    const content = '# Déjà vu\n\n## Usage\n\n日本語\n'
    const file = exportFile(splitMarkdown(content))
    expect(file.name).toBe('README.md')
    expect(file.type).toBe('text/markdown;charset=utf-8')
    const bytes = await new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as ArrayBuffer)
      reader.onerror = reject
      reader.readAsArrayBuffer(file)
    })
    expect(new TextDecoder().decode(bytes)).toBe(content)
  })

  it('generates all 19 section types and nine distinct templates', () => {
    expect(kinds).toHaveLength(19)
    expect(templates).toHaveLength(9)
    for (const template of templates) {
      const text = markdown(fromTemplate(template))
      expect(text).toContain('# ' + template.title)
      expect(markdown(splitMarkdown(text))).toBe(text)
    }
  })
})

describe('preview', () => {
  it('renders GitHub-style task lists, tables, strike-through and highlighted code', () => {
    const html = renderMarkdown('- [x] Done\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n\n~~old~~\n\n```js\nconst x = 1\n```')
    expect(html).toContain('checked')
    expect(html).toContain('disabled')
    expect(html).toContain('<table>')
    expect(html).toContain('<s>old</s>')
    expect(html).toContain('hljs-keyword')
  })

  it('removes unsafe markup, event handlers and URL schemes', () => {
    const html = renderMarkdown('<script>alert(1)</script><img src="https://example.org/a.png" onerror="bad()"><a href="javascript:bad()">Link</a>')
    expect(html).not.toMatch(/script|onerror|javascript:/)
    expect(html).toContain('noopener noreferrer')
  })
})

describe('badge generator', () => {
  const badge = { label: 'release-tag', value: 'v1+2', color: 'abcdef', logo: 'python', type: 'Custom', style: 'flat' }
  it('encodes badge segments and style parameters', () => {
    const url = new URL(makeBadge(badge))
    expect(url.pathname).toBe('/badge/release--tag-v1%2B2-abcdef')
    expect(url.searchParams.get('logo')).toBe('python')
  })
  it('validates repository names and uses the GitHub statistics route', () => {
    const repo = { ...badge, type: 'GitHub', label: 'stars', value: 'WQZX/ReadForge' }
    expect(makeBadge(repo)).toContain('/github/stars/WQZX/ReadForge?')
    expect(makeBadge({ ...repo, value: '../../bad' })).toBe('')
  })
})

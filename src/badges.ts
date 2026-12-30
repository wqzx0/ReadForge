export const styles = ['flat', 'flat-square', 'plastic', 'for-the-badge', 'social']
export const technologies: Record<string, string> = {
  Python: '3776ab', TypeScript: '3178c6', JavaScript: 'c9a412', React: '087ea4',
  Rust: '994626', Go: '0089ab', Docker: '2496ed', Lua: '2c2d72', Nodejs: '339933',
}
export const statistics = ['stars', 'forks', 'issues', 'watchers', 'contributors', 'last-commit', 'release']

export type Badge = {
  type: string; label: string; value: string; color: string; style: string; logo: string
}

export function makeBadge({ type, label, value, color, style, logo }: Badge) {
  const safe = (value: string) => encodeURIComponent(value.trim().replaceAll('-', '--').replaceAll('_', '__'))
  const repo = type === 'GitHub'
  if (repo && !/^[\w.-]+\/[\w.-]+$/.test(value)) return ''
  if (!label.trim() || !value.trim() || !/^[0-9a-f]{6}$/i.test(color)) return ''
  const route = repo ? 'github/' + label + '/' + value : 'badge/' + safe(label) + '-' + safe(value) + '-' + color
  const query = new URLSearchParams({ style })
  if (repo) query.set('color', color)
  if (logo) {
    query.set('logo', logo)
    query.set('logoColor', 'white')
  }
  return 'https://img.shields.io/' + route + '?' + query
}

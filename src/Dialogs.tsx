import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, FilePlus2, Plus, Search, Trash2, X } from 'lucide-react'
import { catalog, kinds, section, type Section } from './sections'
import { templates, fromTemplate } from './templates'
import { makeBadge, statistics, styles, technologies, type Badge } from './badges'
import { project, type Project } from './workspace'

export type Dialog = 'Sections' | 'Templates' | 'Badge generator' | 'Projects' | 'Edit section'

export function SectionForm({ item, save }: { item: Section; save: (body: string) => void }) {
  const text = item.body.trim()
  const heading = text.match(/^(#{1,6}) (.*?)(?:\r?\n|$)/)
  const rest = heading ? text.slice(heading[0].length).trim() : text
  const image = rest.match(/^!\[([^\]]*)\]\(([^)]+)\)$/)
  const code = rest.match(/^```([^\n]*)\n([\s\S]*?)\n```$/)
  const list = rest.split('\n').every(line => line.startsWith('- '))
  const [name, rename] = useState(heading?.[2] ?? '')
  const [value, set] = useState(image?.[2] ?? code?.[2] ?? (list ? rest.replace(/^- /gm, '') : rest))
  const [caption, setCaption] = useState(image?.[1] ?? '')
  const [language, setLanguage] = useState(code?.[1] ?? '')
  function submit() {
    let body = value
    if (image) body = '![' + caption.replaceAll(']', '\\]') + '](' + value.trim().replaceAll(' ', '%20') + ')'
    if (code) body = '```' + language.trim() + '\n' + value + '\n```'
    if (list) body = value.split('\n').filter(Boolean).map(line => '- ' + line).join('\n')
    if (heading) body = heading[1] + ' ' + name.trim() + (body ? '\n\n' + body : '')
    save(body + (item.body.match(/\s*$/)?.[0] ?? ''))
  }
  return <>
    {heading && <label>Heading<input className="field" value={name} onChange={e => rename(e.target.value)} /></label>}
    {image && <label>Alternative text<input className="field" value={caption} onChange={e => setCaption(e.target.value)} /></label>}
    {code && <label>Language<input className="field" value={language} onChange={e => setLanguage(e.target.value)} /></label>}
    {image ? <label>Image URL or repository path<input className="field" value={value} onChange={e => set(e.target.value)} /></label>
      : <label>{list ? 'One item per line' : code ? 'Code' : 'Content'}
        <textarea className="field" rows={6} value={value} onChange={e => set(e.target.value)} /></label>}
    <button className="btn primary" disabled={!!heading && !name.trim()} onClick={submit}>Save changes</button>
  </>
}

export function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = ref.current!
    node.showModal()
    return () => node.close()
  }, [])
  return <dialog ref={ref} aria-label={title} onCancel={close} onClick={e => {
    if (e.target === ref.current) close()
  }}>
    <div className="dialog-content">
      <header className="flex items-center justify-between"><h2>{title}</h2>
        <button className="icon" aria-label="Close dialog" onClick={close}><X /></button>
      </header>
      {children}
    </div>
  </dialog>
}

export function SectionPicker({ add }: { add: (value: Section) => void }) {
  const [query, set] = useState('')
  const options = kinds.filter(k => k.toLowerCase().includes(query.toLowerCase()))
  return <>
    <div className="field flex items-center gap-2"><Search size={16} /><input className="flex-1"
      placeholder="Search sections" aria-label="Search sections" value={query} onChange={e => set(e.target.value)} /></div>
    <div className="grid grid-cols-2 gap-2">{options.map(kind => {
      const Icon = catalog[kind][0]
      return <button className="choice" key={kind} onClick={() => add(section(kind))}><Icon />{kind}</button>
    })}</div>
    {!options.length && <p>No matching sections</p>}
  </>
}

export function Templates({ open }: { open: (value: Project) => void }) {
  return <><p>Start a new project from a template.</p>
    <div className="grid gap-2 sm:grid-cols-2">{templates.map(t => <button className="choice" key={t.name}
      onClick={() => open(project(t.title, fromTemplate(t)))}>
      <FilePlus2 />{t.name}
    </button>)}</div>
  </>
}

export function Projects({ all, active, select, remove, create, rename }: {
  all: Project[]; active: string; select: (id: string) => void; remove: (id: string) => void
  create: (p: Project) => void; rename: (name: string) => void
}) {
  const [name, set] = useState(all.find(p => p.id === active)!.name)
  return <>
    <form className="flex gap-2" onSubmit={e => { e.preventDefault(); rename(name.trim()) }}>
      <input className="field flex-1 min-w-0" aria-label="Current project name" maxLength={100} value={name}
        onChange={e => set(e.target.value)} />
      <button className="btn" disabled={!name.trim()}>Rename</button>
    </form>
    <div className="grid gap-2">{all.map(p => <div className="flex gap-2" key={p.id}>
      <button className="choice flex-1 min-w-0" onClick={() => select(p.id)}>
        {p.id === active ? <Check /> : <FilePlus2 />}<span className="truncate">{p.name}</span>
      </button>
      <button className="icon danger" aria-label={'Delete ' + p.name} onClick={() => {
        if (confirm('Delete “' + p.name + '” from this browser?')) remove(p.id)
      }}><Trash2 /></button>
    </div>)}</div>
    <button className="primary btn" onClick={() => create(project('Untitled', [section('Project title')]))}>
      <Plus />New project
    </button>
  </>
}

const defaults: Record<string, Partial<Badge>> = {
  Custom: { label: 'build', value: 'passing', color: '2ea44f', logo: '' },
  Technology: { label: 'Python', value: '3.11+', color: '3776ab', logo: 'python' },
  License: { label: 'License', value: 'MIT', color: '2563eb', logo: '' },
  GitHub: { label: 'stars', value: 'WQZX/ReadForge', color: '777777', logo: 'github' },
}

export function BadgeMaker({ add }: { add: (badge: string) => void }) {
  const [badge, set] = useState<Badge>({ ...defaults.Custom, type: 'Custom', style: 'flat' } as Badge)
  const [error, fail] = useState(false)
  const url = makeBadge(badge)
  const update = (patch: Partial<Badge>) => { set({ ...badge, ...patch }); fail(false) }
  const options = badge.type === 'GitHub' ? statistics : Object.keys(technologies)
  return <>
    <div className="grid grid-cols-2 gap-3">
      <label>Badge type<select value={badge.type} onChange={e => update({ ...defaults[e.target.value], type: e.target.value })}>
        {Object.keys(defaults).map(t => <option key={t}>{t}</option>)}
      </select></label>
      <label>Style<select value={badge.style} onChange={e => update({ style: e.target.value })}>
        {styles.map(style => <option key={style}>{style}</option>)}
      </select></label>
      {['Technology', 'GitHub'].includes(badge.type)
        ? <label>{badge.type === 'GitHub' ? 'Statistic' : 'Technology'}
            <select value={badge.label} onChange={e => update(badge.type === 'GitHub'
              ? { label: e.target.value } : { label: e.target.value, logo: e.target.value.toLowerCase(), color: technologies[e.target.value] })}>
              {options.map(t => <option key={t}>{t}</option>)}
            </select></label>
        : <label>Label<input className="field" value={badge.label} onChange={e => update({ label: e.target.value })} /></label>}
      <label>{badge.type === 'GitHub' ? 'Owner/repository' : 'Value'}
        <input className="field" value={badge.value} onChange={e => update({ value: e.target.value })} /></label>
      <label>Color<input type="color" value={'#' + badge.color} onChange={e => update({ color: e.target.value.slice(1) })} /></label>
      <label>Logo (optional)<input className="field" value={badge.logo} onChange={e => update({ logo: e.target.value })} /></label>
    </div>
    <div className="badge-preview">
      {!url ? 'Enter a label and value or a valid owner/repository.' : error ? 'Shields.io preview unavailable' :
        <img key={url} src={url} alt={badge.label} referrerPolicy="no-referrer" onError={() => fail(true)} />}
    </div>
    <button className="btn primary" disabled={!url} onClick={() => add('![' + badge.label.replace(/[\[\]\\]/g, '') + '](' + url + ')')}>
      <Plus />Insert badge
    </button>
  </>
}

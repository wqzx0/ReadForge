import { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BadgeCheck, Check, ChevronDown, Columns2, Copy, Download, Eye, FileText, FolderOpen,
  Layers2, LayoutTemplate, Menu, Moon, Plus, Redo2, Sun, Undo2, Upload, X, CodeXml,
} from 'lucide-react'
import { Editor } from './Editor'
import { Outline } from './Outline'
import { BadgeMaker, Modal, Projects, SectionPicker, Templates, SectionForm, type Dialog } from './Dialogs'
import { exportFile, heading, markdown, section, splitMarkdown, type Section } from './sections'
import { renderMarkdown } from './markdown'
import { project, useWorkspace } from './workspace'
import './style.css'

type Layout = 'Editor' | 'Split' | 'Preview'
const layouts = [['Editor', CodeXml], ['Split', Columns2], ['Preview', Eye]] as const

function App() {
  const { current, state, set, edit, update, replay, history, saved, open, remove } = useWorkspace()
  const { sections } = current
  const text = useMemo(() => markdown(sections), [sections])
  const html = useMemo(() => renderMarkdown(text), [text])
  const [dialog, show] = useState<Dialog | null>(null)
  const [custom, customize] = useState<Section | null>(null)
  const [selected, select] = useState('')
  const [jump, setJump] = useState({ id: '', count: 0 })
  const [drawer, toggleDrawer] = useState(false)
  const [layout, setLayout] = useState<Layout>('Split')
  const [toast, notify] = useState('')
  const file = useRef<HTMLInputElement>(null)
  const preview = useRef<HTMLDivElement>(null)
  const active = sections.find(s => s.id === selected) ?? sections[0]

  useEffect(() => {
    document.title = current.name + ' · ReadForge'
    document.documentElement.dataset.theme = state.light ? 'light' : 'dark'
  }, [current.name, state.light])
  useEffect(() => {
    if (!toast) return
    const handle = window.setTimeout(() => notify(''), 2600)
    return () => clearTimeout(handle)
  }, [toast])
  useEffect(() => {
    if (!jump.id || !preview.current) return
    const box = preview.current
    const target = sections.find(s => s.id === jump.id)
    if (!target) return
    const title = heading(target)
    const node = Array.from(box.querySelectorAll('h1,h2,h3,h4,h5,h6')).find(h => h.textContent === title)
    if (node) box.scrollTop += node.getBoundingClientRect().top - box.getBoundingClientRect().top - 24
    else if (['Description', 'Project title', 'Badges', 'Banner'].includes(target.kind)) box.scrollTop = 0
  }, [jump])
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') toggleDrawer(false)
      if (dialog || !(event.ctrlKey || event.metaKey)) return
      const key = event.key.toLowerCase()
      if (key === 's') {
        event.preventDefault()
        download()
      } else if (key === 'z' || key === 'y') {
        event.preventDefault()
        replay(key === 'y' || event.shiftKey)
      }
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  })
  const close = () => { show(null); customize(null) }
  const navigate = (id: string) => {
    select(id)
    toggleDrawer(false)
    setJump({ id, count: jump.count + 1 })
  }
  const add = (item: Section) => {
    edit([...sections, item])
    close()
    navigate(item.id)
  }
  const insertBadge = (badge: string) => {
    const group = sections.find(s => s.kind === 'Badges')
    if (group) {
      edit(sections.map(s => s === group ? { ...s, body: s.body.replace(/\s*$/, whitespace => ' ' + badge + whitespace) } : s))
      navigate(group.id)
    } else {
      const item = section('Badges', badge)
      const index = sections.findLastIndex(s => ['Project title', 'Description', 'Banner'].includes(s.kind))
      edit(sections.toSpliced(index + 1, 0, item))
      navigate(item.id)
    }
    close()
  }
  async function importFile(input: File) {
    try {
      if (input.size > 2_000_000) throw Error('Choose a Markdown file smaller than 2 MB.')
      const source = await input.text()
      const blocks = splitMarkdown(source)
      const title = blocks.find(s => s.kind === 'Project title')
      open(project(title ? heading(title) : input.name.replace(/\.md$/i, ''), blocks))
      notify('README imported as a new project')
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Could not read the file')
    }
  }
  function download() {
    const href = URL.createObjectURL(exportFile(sections))
    const link = document.createElement('a')
    link.href = href
    link.download = 'README.md'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(href), 1000)
    notify('README.md exported')
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      notify('Markdown copied')
    } catch {
      notify('Clipboard unavailable. Select the Markdown and copy manually.')
    }
  }
  const pick = (name: Dialog) => { show(name); toggleDrawer(false) }
  return <div className="app flex h-dvh">
    {drawer && <button className="scrim" onClick={() => toggleDrawer(false)} aria-label="Close navigation" />}
    <aside className={drawer ? 'drawer open' : 'drawer'}>
      <div className="brand flex items-center gap-2.5">
        <span className="logo"><Layers2 strokeWidth={2.2} /></span>ReadForge
        <button className="icon mobile ml-auto" onClick={() => toggleDrawer(false)} aria-label="Close sidebar"><X /></button>
      </div>
      <button className="project" onClick={() => pick('Projects')} aria-label={'Projects, ' + current.name}>
        <FolderOpen /><span className="truncate">{current.name}</span><ChevronDown className="ml-auto" />
      </button>
      <div className="section-header flex items-center justify-between">
        <span>Sections</span>
        <button className="icon" aria-label="Add section" title="Add section" onClick={() => pick('Sections')}><Plus /></button>
      </div>
      <nav className="section-list flex-1 min-h-0 overflow-y-auto" aria-label="README sections">
        <Outline sections={sections} select={navigate} active={active?.id} edit={edit}
          customize={item => { customize(item); pick('Edit section') }} />
      </nav>
      <button className="add-section" onClick={() => pick('Sections')}><Plus />Add section</button>
      <div className="sidebar-bottom">
        <button onClick={() => pick('Templates')}><LayoutTemplate />Templates</button>
        <button onClick={() => pick('Badge generator')}><BadgeCheck />Badge generator</button>
        <button onClick={() => set({ ...state, light: !state.light })}>
          {state.light ? <Moon /> : <Sun />}{state.light ? 'Dark mode' : 'Light mode'}
        </button>
      </div>
    </aside>
    <main className="flex-1 min-w-0 flex flex-col">
      <header className="topbar flex items-center">
        <button className="icon mobile" aria-label="Open navigation" onClick={() => toggleDrawer(true)}><Menu /></button>
        <div className="filename flex items-center gap-2"><FileText />README.md</div>
        <span className={'saved flex items-center gap-1.5 ' + (saved ? '' : 'warning')}>
          {saved && <Check />}{saved ? 'Saved' : 'Save failed'}
        </span>
        <div className="ml-auto flex items-center gap-2 actions">
          <button className="icon" title="Undo" aria-label="Undo" disabled={!history.undo.length} onClick={() => replay(false)}><Undo2 /></button>
          <button className="icon" title="Redo" aria-label="Redo" disabled={!history.redo.length} onClick={() => replay(true)}><Redo2 /></button>
          <div className="divider" />
          <input ref={file} type="file" accept=".md,.markdown,.txt" hidden onChange={event => {
            const input = event.target.files?.[0]
            if (input) void importFile(input)
            event.target.value = ''
          }} />
          <button className="btn" aria-label="Import" title="Import" onClick={() => file.current?.click()}><Upload /><span>Import</span></button>
          <button className="btn" aria-label="Copy Markdown" title="Copy Markdown" onClick={copy}><Copy /><span>Copy</span></button>
          <button className="btn primary" aria-label="Export README.md" onClick={download}><Download /><span>Export</span></button>
        </div>
      </header>
      <div className="workbar flex items-center justify-between">
        <span className="context truncate">{current.name}<span className="slash">/</span>{active?.kind ?? 'Empty document'}</span>
        <div className="switch flex" aria-label="View mode">
          {layouts.map(([mode, Icon]) => <button key={mode} aria-pressed={layout === mode} onClick={() => setLayout(mode)}>
            <Icon />{mode}
          </button>)}
        </div>
      </div>
      <div className={'panes flex flex-1 min-h-0 ' + layout.toLowerCase()} key={current.id}>
        <section className="pane source flex-1 min-w-0 flex flex-col" aria-label="Source">
          <header><CodeXml />Markdown</header>
          <Editor sections={sections} select={select} edit={edit} jump={jump} light={state.light}
            undo={() => replay(false)} redo={() => replay(true)} />
        </section>
        <section className="pane result flex-1 min-w-0 flex flex-col" aria-label="Rendered document">
          <header><Eye />Preview</header>
          <div ref={preview} className="rendered flex-1 min-h-0 overflow-auto" dangerouslySetInnerHTML={{ __html: html }} />
        </section>
      </div>
      <footer className="flex items-center justify-between">
        <span>{sections.length} sections</span>
        <span>{text.trim() ? text.trim().split(/\s+/).length : 0} words<span className="slash">·</span>{text.length} characters</span>
      </footer>
    </main>
    {dialog && <Modal title={dialog} close={close}>
      {dialog === 'Edit section' && custom && <SectionForm item={custom} save={body => {
        edit(sections.map(s => s.id === custom.id ? { ...s, body } : s))
        navigate(custom.id)
        close()
      }} />}
      {dialog === 'Sections' && <SectionPicker add={add} />}
      {dialog === 'Templates' && <Templates open={p => { open(p); close() }} />}
      {dialog === 'Badge generator' && <BadgeMaker add={insertBadge} />}
      {dialog === 'Projects' && <Projects all={state.projects} active={current.id}
        select={id => { set({ ...state, active: id }); close() }}
        remove={id => { remove(id); close() }} create={p => { open(p); close() }}
        rename={name => { update({ name }); close() }} />}
    </Modal>}
    {toast && <div role="status" className="toast">{toast}</div>}
  </div>
}

createRoot(document.getElementById('root')!).render(<App />)

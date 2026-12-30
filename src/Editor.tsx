import { useEffect, useMemo, useRef } from 'react'
import CodeMirror, { EditorView, type ReactCodeMirrorRef } from '@uiw/react-codemirror'
import { markdown as markdownLanguage } from '@codemirror/lang-markdown'
import { Bold, Code2, Heading, Italic, Link, List, SquareCode } from 'lucide-react'
import { markdown, splitMarkdown, type Section } from './sections'

const extensions = [
  markdownLanguage(), EditorView.lineWrapping,
  EditorView.contentAttributes.of({ 'aria-label': 'Markdown editor' }),
  EditorView.theme({ '&': { height: '100%' }, '.cm-scroller': { overflow: 'auto' } }),
]

function position(sections: Section[], index: number) {
  const section = sections[index]
  return markdown(sections.slice(0, index + 1)).length - section.body.length
}

export function Editor({ sections, edit, select, jump, undo, redo, light }: {
  sections: Section[]; edit: (sections: Section[], typing?: boolean) => void; select: (id: string) => void
  jump: { id: string; count: number }; undo: () => void; redo: () => void; light: boolean
}) {
  const ref = useRef<ReactCodeMirrorRef>(null)
  const text = useMemo(() => markdown(sections), [sections])
  const latest = useRef(sections)
  latest.current = sections
  const onChange = (next: string) => {
    if (next === markdown(latest.current)) return
    const parts = splitMarkdown(next)
    const previous = latest.current
    const used = new Set<string>()
    for (const [i, part] of parts.entries()) {
      const match = previous.find(s => !used.has(s.id) && s.body.trim() === part.body.trim())
        ?? previous.find(s => !used.has(s.id) && s.kind === part.kind && s.id === previous[i]?.id)
      if (match) {
        part.id = match.id
        if (match.kind !== 'Custom Markdown') part.kind = match.kind
        used.add(match.id)
      }
    }
    edit(parts, true)
  }
  const format = (start: string, end = '', fallback = 'text') => {
    const view = ref.current?.view
    if (!view) return
    const { from, to } = view.state.selection.main
    const content = view.state.sliceDoc(from, to) || fallback
    view.dispatch({ changes: { from, to, insert: start + content + end },
      selection: { anchor: from + start.length, head: from + start.length + content.length }, scrollIntoView: true })
    view.focus()
  }
  const tools = [
    [Heading, 'Heading', () => format('## ', '', 'Heading')],
    [Bold, 'Bold', () => format('**', '**')], [Italic, 'Italic', () => format('_', '_')],
    [List, 'List', () => format('- ', '', 'Item')], [Link, 'Link', () => format('[', '](https://)')],
    [Code2, 'Inline code', () => format('`', '`')], [SquareCode, 'Code block', () => format('```\n', '\n```', 'code')],
  ] as const
  const lastJump = useRef(0)
  const onUpdate = (view: EditorView) => {
    const index = latest.current.findLastIndex((_, i) => position(latest.current, i) <= view.state.selection.main.head)
    if (index >= 0) select(latest.current[index].id)
  }
  // Apply section navigation after CodeMirror has synchronized the controlled value.
  useEffect(() => {
    if (!jump.count || jump.count === lastJump.current) return
    lastJump.current = jump.count
    requestAnimationFrame(() => {
      const view = ref.current?.view
      const index = latest.current.findIndex(s => s.id === jump.id)
      if (view && index >= 0) {
        const at = Math.min(view.state.doc.length, position(latest.current, index))
        view.dispatch({ selection: { anchor: at }, effects: EditorView.scrollIntoView(at, { y: 'start', yMargin: 20 }) })
        view.focus()
      }
    })
  }, [jump])
  return <>
    <div className="format flex items-center gap-1">
      {tools.map(([Icon, name, action]) => <button key={name} title={name} aria-label={name}
        className="icon" onClick={action}><Icon /></button>)}
    </div>
    <div className="editor flex-1 min-h-0" onKeyDownCapture={event => {
      if (!(event.metaKey || event.ctrlKey)) return
      const key = event.key.toLowerCase()
      if (key === 'z' || key === 'y') {
        event.preventDefault()
        event.stopPropagation()
        if (event.shiftKey || key === 'y') redo()
        else undo()
      }
    }}>
      <CodeMirror ref={ref} value={text} height="100%" theme={light ? 'light' : 'dark'}
        extensions={extensions} onChange={onChange}
        basicSetup={{ history: false, foldGutter: false, highlightActiveLineGutter: false,
          highlightActiveLine: false, autocompletion: false, bracketMatching: false }}
        onUpdate={event => { if (event.selectionSet && !event.docChanged) onUpdate(event.view) }} />
    </div>
  </>
}

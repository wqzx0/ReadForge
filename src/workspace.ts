import { useEffect, useRef, useState } from 'react'
import { type Section, uid } from './sections'
import { fromTemplate, templates } from './templates'

export type Project = { id: string; name: string; sections: Section[] }
export type Workspace = { projects: Project[]; active: string; light: boolean }
type History = { undo: Section[][]; redo: Section[][]; last: number }

const key = 'readforge.v1'
export function project(name: string, sections: Section[]): Project {
  return { id: uid(), name, sections }
}

function initial(): Workspace {
  const first = project(templates[0].title, fromTemplate(templates[0]))
  try {
    const saved: Workspace = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (saved?.projects?.some(p => p.id === saved.active) && saved.projects.every(p =>
      typeof p.name === 'string' && Array.isArray(p.sections) && p.sections.every(s => typeof s.body === 'string')
    )) return saved
  } catch {
    // Storage can be disabled or contain an obsolete format.
  }
  return { projects: [first], active: first.id, light: false }
}

export function useWorkspace() {
  const [state, set] = useState(initial)
  const [saved, markSaved] = useState(true)
  const histories = useRef(new Map<string, History>())
  const current = state.projects.find(p => p.id === state.active)!
  const history = histories.current.get(current.id) ?? { undo: [], redo: [], last: 0 }
  histories.current.set(current.id, history)
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state))
      markSaved(true)
    } catch { markSaved(false) }
  }, [state])
  function update(patch: Partial<Project>) {
    set({ ...state, projects: state.projects.map(p => p.id === current.id ? { ...p, ...patch } : p) })
  }
  function edit(sections: Section[], typing = false) {
    const now = Date.now()
    if (!typing || now - history.last > 650) history.undo = [...history.undo.slice(-79), current.sections]
    history.last = typing ? now : 0
    history.redo = []
    update({ sections })
  }
  function replay(redo: boolean) {
    const source = redo ? history.redo : history.undo
    const target = redo ? history.undo : history.redo
    const previous = source.pop()
    if (previous) {
      target.push(current.sections)
      history.last = 0
      update({ sections: previous })
    }
  }
  function open(next: Project) {
    set({ ...state, projects: [next, ...state.projects], active: next.id })
  }
  function remove(id: string) {
    const projects = state.projects.filter(p => p.id !== id)
    if (!projects.length) projects.push(project('Untitled', []))
    histories.current.delete(id)
    set({ ...state, projects, active: id === current.id ? projects[0].id : state.active })
  }
  return { state, set, current, edit, update, replay, history, open, remove, saved }
}

import { useState } from 'react'
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Copy, Ellipsis, GripVertical, Trash2, ArrowUp, ArrowDown, Pencil } from 'lucide-react'
import { catalog, uid, type Section } from './sections'

function Item({ item, active, select, action, first, last }: {
  item: Section; active: boolean; select: () => void; action: (type: string) => void; first: boolean; last: boolean
}) {
  const [menu, set] = useState(false)
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id })
  const Icon = catalog[item.kind][0]
  return <div ref={setNodeRef} className={'outline-item ' + (active ? 'active' : '')}
    style={{ transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 5 : undefined }}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) set(false) }}
    onKeyDown={e => { if (e.key === 'Escape') set(false) }}>
    <button className="grip" {...attributes} {...listeners} aria-label={'Reorder ' + item.kind}><GripVertical /></button>
    <button className="section-name" onClick={select} aria-current={active ? 'true' : undefined}>
      <Icon /><span className="truncate">{item.kind}</span>
    </button>
    <button className="icon options" aria-expanded={menu} aria-label={item.kind + ' options'}
      onClick={() => set(!menu)}><Ellipsis /></button>
    {menu && <div className="menu">
      {([['Edit section', Pencil], ['Duplicate', Copy], ['Move up', ArrowUp], ['Move down', ArrowDown], ['Remove', Trash2]] as const).map(([name, Symbol]) =>
        <button key={name} disabled={(first && name === 'Move up') || (last && name === 'Move down')}
          className={name === 'Remove' ? 'danger' : ''} onClick={() => { action(name); set(false) }}>
          <Symbol />{name}
        </button>)}
    </div>}
  </div>
}

export function Outline({ sections, active, select, edit, customize }: {
  customize: (item: Section) => void
  sections: Section[]; active: string; select: (id: string) => void; edit: (values: Section[]) => void
}) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }))
  const move = (from: number, to: number) => edit(arrayMove(sections, from, to).map(s => ({ ...s, joined: false })))
  return <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={({ active, over }) => {
    if (over && active.id !== over.id) move(sections.findIndex(s => s.id === active.id), sections.findIndex(s => s.id === over.id))
  }}>
    <SortableContext items={sections} strategy={verticalListSortingStrategy}>
      {sections.map((item, index) => <Item key={item.id} item={item} active={item.id === active}
        first={index === 0} last={index === sections.length - 1} select={() => select(item.id)}
        action={name => {
          if (name === 'Edit section') customize(item)
          if (name === 'Remove') edit(sections.filter(s => s !== item))
          if (name === 'Duplicate') {
            const copy = { ...item, id: uid(), joined: false }
            edit(sections.toSpliced(index + 1, 0, copy))
            select(copy.id)
          }
          if (name === 'Move up') move(index, index - 1)
          if (name === 'Move down') move(index, index + 1)
        }} />)}
    </SortableContext>
  </DndContext>
}

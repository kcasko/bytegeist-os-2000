import { useContext, useEffect, useRef, useState } from 'react'
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react'
import { files, isComplete } from '../ByteWire/model'
import { ByteWireSession } from '../ByteWire/session'
import './commander.css'

type PaneId = 'left' | 'right'
type ColumnId = 'name' | 'size' | 'date' | 'type'
type Widths = Record<ColumnId, number>
type Paths = Record<PaneId, string>
type Histories = Record<PaneId, string[]>
type CommanderState = { widths: Record<PaneId, Widths>; paths: Paths; histories: Histories }
type Entry = { name: string; size: string; date: string; type: string; folder: boolean; path?: string }

const storageKey = 'bytegeist-commander-v1'
const columns: { id: ColumnId; label: string; min: number }[] = [
  { id: 'name', label: 'Name', min: 120 },
  { id: 'size', label: 'Size', min: 64 },
  { id: 'date', label: 'Date', min: 96 },
  { id: 'type', label: 'Type', min: 100 },
]
const defaults: CommanderState = {
  widths: {
    left: { name: 220, size: 72, date: 112, type: 140 },
    right: { name: 220, size: 72, date: 112, type: 140 },
  },
  paths: { left: 'C:\\Downloads', right: 'C:\\' },
  histories: { left: ['C:\\Downloads'], right: ['C:\\'] },
}
const knownPaths = new Set(['C:\\', 'C:\\Downloads', 'C:\\Documents', 'C:\\Projects', 'C:\\Projects\\ByteGeist'])
const clampWidth = (column: ColumnId, width: number) => Math.round(Math.max(columns.find(item => item.id === column)!.min, Math.min(480, width)))

function readState(): CommanderState {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return defaults
    const saved = JSON.parse(raw) as Partial<CommanderState>
    const paths: Paths = {
      left: knownPaths.has(saved.paths?.left ?? '') ? saved.paths!.left : defaults.paths.left,
      right: knownPaths.has(saved.paths?.right ?? '') ? saved.paths!.right : defaults.paths.right,
    }
    const widths = { left: { ...defaults.widths.left }, right: { ...defaults.widths.right } }
    for (const pane of ['left', 'right'] as const) {
      for (const column of columns) {
        const value = saved.widths?.[pane]?.[column.id]
        if (typeof value === 'number' && Number.isFinite(value)) widths[pane][column.id] = clampWidth(column.id, value)
      }
    }
    const histories: Histories = { left: [], right: [] }
    for (const pane of ['left', 'right'] as const) {
      const values = saved.histories?.[pane]
      histories[pane] = Array.isArray(values) ? [...new Set(values.filter((path): path is string => typeof path === 'string' && knownPaths.has(path)))].slice(0, 20) : []
      histories[pane] = [paths[pane], ...histories[pane].filter(path => path !== paths[pane])].slice(0, 20)
    }
    return { paths, widths, histories }
  } catch {
    return defaults
  }
}

function getEntries(path: string, completed: Entry[]): Entry[] {
  const parentPath = path.slice(0, path.lastIndexOf('\\'))
  const parent = path === 'C:\\' ? [] : [{ name: '..', size: '', date: '', type: 'File Folder', folder: true, path: parentPath.length <= 2 ? 'C:\\' : parentPath }]
  const entries: Record<string, Entry[]> = {
    'C:\\': [
      { name: 'Documents', size: '', date: '12/27/2026', type: 'File Folder', folder: true, path: 'C:\\Documents' },
      { name: 'Downloads', size: '', date: '12/27/2026', type: 'File Folder', folder: true, path: 'C:\\Downloads' },
      { name: 'Projects', size: '', date: '12/27/2026', type: 'File Folder', folder: true, path: 'C:\\Projects' },
    ],
    'C:\\Documents': [{ name: 'Welcome.txt', size: '1 KB', date: '12/27/2026', type: 'Text Document', folder: false }],
    'C:\\Downloads': completed,
    'C:\\Projects': [{ name: 'ByteGeist', size: '', date: '12/27/2026', type: 'File Folder', folder: true, path: 'C:\\Projects\\ByteGeist' }],
    'C:\\Projects\\ByteGeist': [{ name: 'README.md', size: '4 KB', date: '12/27/2026', type: 'Markdown File', folder: false }],
  }
  return [...parent, ...(entries[path] ?? [])]
}

function fitWidth(column: ColumnId, entries: Entry[]) {
  const label = columns.find(item => item.id === column)!.label
  const values = [label, ...entries.map(entry => String(entry[column] ?? ''))]
  return clampWidth(column, Math.max(...values.map(value => value.length * 7.2 + 32)))
}

export function Commander() {
  const session = useContext(ByteWireSession)
  const [state, setState] = useState(readState)
  const [openHistory, setOpenHistory] = useState<PaneId | null>(null)
  const drag = useRef<{ pane: PaneId; column: ColumnId; mode: 'mouse' | 'touch'; pointerId?: number; startX: number; startWidth: number } | null>(null)
  const completed: Entry[] = (session?.state.consent ? files.filter(file => isComplete(session.state, file.id)) : []).map(file => ({
    name: file.fullName,
    size: file.size,
    date: '12/27/2026',
    type: file.type,
    folder: false,
  }))

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(state)) } catch { /* Storage can be disabled by the browser. */ }
  }, [state])

  useEffect(() => {
    const updateWidth = (clientX: number) => {
      const current = drag.current
      if (!current) return
      setState(previous => ({ ...previous, widths: { ...previous.widths, [current.pane]: { ...previous.widths[current.pane], [current.column]: clampWidth(current.column, current.startWidth + clientX - current.startX) } } }))
    }
    const moveMouse = (event: MouseEvent) => { if (drag.current?.mode === 'mouse') updateWidth(event.clientX) }
    const finishMouse = () => { if (drag.current?.mode === 'mouse') drag.current = null }
    const moveTouch = (event: PointerEvent) => { if (drag.current?.mode === 'touch' && drag.current.pointerId === event.pointerId) updateWidth(event.clientX) }
    const finishTouch = (event: PointerEvent) => { if (drag.current?.mode === 'touch' && drag.current.pointerId === event.pointerId) drag.current = null }
    window.addEventListener('mousemove', moveMouse)
    window.addEventListener('mouseup', finishMouse)
    window.addEventListener('pointermove', moveTouch)
    window.addEventListener('pointerup', finishTouch)
    window.addEventListener('pointercancel', finishTouch)
    return () => {
      window.removeEventListener('mousemove', moveMouse)
      window.removeEventListener('mouseup', finishMouse)
      window.removeEventListener('pointermove', moveTouch)
      window.removeEventListener('pointerup', finishTouch)
      window.removeEventListener('pointercancel', finishTouch)
    }
  }, [])

  const navigate = (pane: PaneId, path: string) => {
    if (!knownPaths.has(path)) return
    setState(previous => ({
      ...previous,
      paths: { ...previous.paths, [pane]: path },
      histories: { ...previous.histories, [pane]: [path, ...previous.histories[pane].filter(item => item !== path)].slice(0, 20) },
    }))
    setOpenHistory(null)
  }

  const startMouseResize = (event: ReactMouseEvent<HTMLButtonElement>, pane: PaneId, column: ColumnId) => {
    event.preventDefault()
    drag.current = { pane, column, mode: 'mouse', startX: event.clientX, startWidth: state.widths[pane][column] }
  }
  const startTouchResize = (event: ReactPointerEvent<HTMLButtonElement>, pane: PaneId, column: ColumnId) => {
    if (event.pointerType === 'mouse') return
    event.preventDefault()
    drag.current = { pane, column, mode: 'touch', pointerId: event.pointerId, startX: event.clientX, startWidth: state.widths[pane][column] }
  }

  const panes = (['left', 'right'] as const).map(pane => {
    const label = pane === 'left' ? 'Left' : 'Right'
    const path = state.paths[pane]
    const entries = getEntries(path, completed)
    return <section className="commander-pane" aria-label={`${label} pane`} key={pane}>
      <header className="commander-pane-title"><strong>{label} pane</strong><span>{entries.length} items</span></header>
      <div className="commander-pathbar"><span>Path</span><strong title={path}>{path}</strong><button type="button" aria-label={`Show recent folders for ${label} pane`} aria-expanded={openHistory === pane} onClick={() => setOpenHistory(current => current === pane ? null : pane)}>▾</button>
        {openHistory === pane && <div className="commander-history" role="menu" aria-label={`${label} pane recent folders`}>{state.histories[pane].map(recent => <button type="button" role="menuitem" key={recent} onClick={() => navigate(pane, recent)}>{recent}</button>)}</div>}
      </div>
      <div className="commander-list-wrap"><table className="commander-list" aria-label={`${label} pane files`}><colgroup>{columns.map(column => <col key={column.id} style={{ width: state.widths[pane][column.id] }} />)}</colgroup>
        <thead><tr>{columns.map(column => <th key={column.id} scope="col"><span>{column.label}</span><button type="button" className="commander-resizer" aria-label={`Resize ${label} ${column.label} column`} title={`Drag to resize ${column.label}; double-click to fit content`} onMouseDown={event => startMouseResize(event, pane, column.id)} onPointerDown={event => startTouchResize(event, pane, column.id)} onDoubleClick={() => setState(previous => ({ ...previous, widths: { ...previous.widths, [pane]: { ...previous.widths[pane], [column.id]: fitWidth(column.id, entries) } } }))} onKeyDown={event => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); const offset = event.key === 'ArrowRight' ? 16 : -16; setState(previous => ({ ...previous, widths: { ...previous.widths, [pane]: { ...previous.widths[pane], [column.id]: clampWidth(column.id, previous.widths[pane][column.id] + offset) } } })) } }} /></th>)}</tr></thead>
        <tbody>{entries.map((entry, index) => <tr key={`${entry.name}-${index}`}><td><button type="button" className={entry.folder ? 'commander-entry commander-folder' : 'commander-entry'} aria-label={`${entry.folder ? 'Folder' : 'File'} ${entry.name}`} onDoubleClick={() => { if (entry.folder && entry.path) navigate(pane, entry.path) }}><span aria-hidden="true">{entry.folder ? '📁' : '📄'}</span>{entry.name}</button></td><td>{entry.size}</td><td>{entry.date}</td><td>{entry.type}</td></tr>)}</tbody>
      </table>{entries.length === 0 && <p className="commander-empty">This folder is empty.</p>}</div>
      <footer className="commander-pane-status">{path}</footer>
    </section>
  })

  return <div className="commander-app"><header className="commander-toolbar"><div><strong>ByteGeist Commander</strong><small>Two-pane file manager · simulated files only</small></div><span>Fictional folders · Nothing on your device is accessed</span></header><div className="commander-panes">{panes}</div></div>
}

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'

const DragCtx = createContext({ dragging: null, selected: null, setSelected: () => {}, begin: () => {}, end: () => {} })
export const useDrag = () => useContext(DragCtx)

/* DragProvider: tracks a pointer drag from a tray item and dispatches a
   'vslab-drop' CustomEvent on the drop target found under the pointer. */
export function DragProvider({ children }) {
  const [dragging, setDragging] = useState(null)   // { tool, x, y }
  const [selected, setSelected] = useState(null)   // tool id (tap-tap mode)
  const stateRef = useRef({ tool: null, moved: false, startX: 0, startY: 0 })

  const end = useCallback(() => setDragging(null), [])

  const begin = useCallback((tool, ev) => {
    stateRef.current = { tool, moved: false, startX: ev.clientX, startY: ev.clientY }
    setDragging({ tool, x: ev.clientX, y: ev.clientY })
    setSelected(tool.id)
  }, [])

  useEffect(() => {
    if (!dragging) return
    const move = (e) => {
      const s = stateRef.current
      if (Math.abs(e.clientX - s.startX) > 6 || Math.abs(e.clientY - s.startY) > 6) s.moved = true
      setDragging(d => (d ? { ...d, x: e.clientX, y: e.clientY } : d))
      // highlight target under pointer
      const el = document.elementFromPoint(e.clientX, e.clientY)
      const zone = el && el.closest ? el.closest('[data-drop-id]') : null
      document.querySelectorAll('[data-drop-id].dz-on').forEach(n => { if (n !== zone) n.classList.remove('dz-on') })
      if (zone) zone.classList.add('dz-on')
    }
    const up = (e) => {
      const s = stateRef.current
      document.querySelectorAll('[data-drop-id].dz-on').forEach(n => n.classList.remove('dz-on'))
      if (s.moved) {
        const el = document.elementFromPoint(e.clientX, e.clientY)
        const zone = el && el.closest ? el.closest('[data-drop-id]') : null
        if (zone && s.tool) {
          zone.dispatchEvent(new CustomEvent('vslab-drop', { detail: { toolId: s.tool.id }, bubbles: true }))
        } else if (s.tool) {
          window.dispatchEvent(new CustomEvent('vslab-drop-miss', { detail: { toolId: s.tool.id } }))
        }
      }
      setDragging(null)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [dragging])

  return (
    <DragCtx.Provider value={{ dragging, selected, setSelected, begin, end }}>
      {children}
      {dragging ? <div className="drag-ghost" style={{ left: dragging.x, top: dragging.y }}>{dragging.tool.ar}</div> : null}
    </DragCtx.Provider>
  )
}

export function DraggableTool({ tool, used, disabled, children }) {
  const { begin, selected, setSelected } = useDrag()
  const onPointerDown = (e) => {
    if (used || disabled) return
    e.preventDefault()
    begin(tool, e)
  }
  const onClick = () => {
    if (used || disabled) return
    setSelected(tool.id)
  }
  return (
    <div
      role="button"
      tabIndex={0}
      className={'tray-item' + (used ? ' used' : '') + (selected === tool.id ? ' sel' : '')}
      onPointerDown={onPointerDown}
      onClick={onClick}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick() } }}
      title={used ? 'تم استخدام هذه الأداة' : 'اسحبها إلى مسرح العمل أو اضغطها ثم اضغط مكانها'}
    >
      {children}
    </div>
  )
}

/* DropTarget: a positioned area over the stage art. Fires onDrop(toolId)
   either from a pointer drag or from a tap when a tool is selected. */
export function DropTarget({ id, onDrop, style, className = '', children, hint }) {
  const ref = useRef(null)
  const { dragging, selected, setSelected } = useDrag()
  const cb = useRef(onDrop)
  cb.current = onDrop
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const handler = (e) => { cb.current && cb.current(e.detail.toolId) }
    el.addEventListener('vslab-drop', handler)
    return () => el.removeEventListener('vslab-drop', handler)
  }, [])
  const click = () => {
    if (selected) {
      cb.current && cb.current(selected)
      setSelected(null)
    }
  }
  return (
    <div
      ref={ref}
      data-drop-id={id}
      onClick={click}
      role="button"
      tabIndex={-1}
      aria-label={hint || id}
      className={'dropzone ' + className + (dragging ? ' dz-on' : '')}
      style={{ position: 'absolute', ...style }}
    >
      {children}
    </div>
  )
}

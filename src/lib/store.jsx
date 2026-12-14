import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

const KEY = 'vslab-progress-v1'
const ProgressCtx = createContext(null)

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch { return {} }
}

export function ProgressProvider({ children }) {
  const [data, setData] = useState(load)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(data)) } catch {}
  }, [data])

  const api = useMemo(() => ({
    data,
    expState: (id) => data[id] || { steps: [], completed: false, quiz: null },
    markStep(id, stepId, total) {
      setData(prev => {
        const cur = prev[id] || { steps: [], completed: false, quiz: null }
        if (cur.steps.includes(stepId)) return prev
        const steps = [...cur.steps, stepId]
        const completed = total ? steps.length >= total : cur.completed
        return { ...prev, [id]: { ...cur, steps, completed } }
      })
    },
    setSteps(id, steps, total) {
      setData(prev => {
        const cur = prev[id] || { steps: [], completed: false, quiz: null }
        return { ...prev, [id]: { ...cur, steps, completed: total ? steps.length >= total : cur.completed } }
      })
    },
    resetExp(id) {
      setData(prev => ({ ...prev, [id]: { steps: [], completed: false, quiz: (prev[id] || {}).quiz || null } }))
    },
    saveQuiz(id, score, total, answers) {
      setData(prev => {
        const cur = prev[id] || { steps: [], completed: false, quiz: null }
        const best = cur.quiz && cur.quiz.score >= score ? cur.quiz : { score, total, answers, at: Date.now() }
        return { ...prev, [id]: { ...cur, quiz: best } }
      })
    },
    resetAll() { setData({}) }
  }), [data])

  return <ProgressCtx.Provider value={api}>{children}</ProgressCtx.Provider>
}

export function useProgress() {
  const ctx = useContext(ProgressCtx)
  if (!ctx) throw new Error('useProgress outside provider')
  return ctx
}

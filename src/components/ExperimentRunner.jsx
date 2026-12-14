import React, { useEffect, useMemo, useRef, useState } from 'react'
import { DragProvider, DraggableTool } from '../lib/dnd.jsx'
import { useProgress } from '../lib/store.jsx'
import { sims } from '../sims/index.js'
import { equipmentById } from '../data/equipment.js'
import ToolIcon from './Icons.jsx'
import Quiz from './Quiz.jsx'
import { go } from '../lib/router.js'

export default function ExperimentRunner({ exp }) {
  const { markStep, resetExp, expState } = useProgress()
  const [done, setDone] = useState([])
  const [used, setUsed] = useState([])
  const [fb, setFb] = useState(null)
  const [resetKey, setResetKey] = useState(0)
  const [showQuiz, setShowQuiz] = useState(false)
  const fbTimer = useRef(null)

  useEffect(() => {
    setDone(expState(exp.id).steps || [])
    setUsed([]); setFb(null); setResetKey(k => k + 1)
  }, [exp.id])

  useEffect(() => () => clearTimeout(fbTimer.current), [])

  const pushFb = (type, text) => {
    setFb({ type, text, k: Date.now() })
    clearTimeout(fbTimer.current)
    fbTimer.current = setTimeout(() => setFb(null), 6000)
  }

  const api = useMemo(() => ({
    done(id) {
      setDone(prev => {
        if (prev.includes(id)) return prev
        const next = [...prev, id]
        markStep(exp.id, id, exp.steps.length)
        return next
      })
    },
    warn: (t) => pushFb('warn', t),
    ok: (t) => pushFb('ok', t),
    info: (t) => pushFb('info', t),
    use(id) { setUsed(prev => prev.includes(id) ? prev : [...prev, id]) }
  }), [exp.id])

  const Sim = sims[exp.sim]
  const currentStep = exp.steps.find(s => !done.includes(s.id))
  const complete = done.length >= exp.steps.length
  const grade = exp.grade === 1 ? 'الصف الأول الإعدادي' : 'الصف الثاني الإعدادي'

  function reset() {
    setDone([]); setUsed([]); setFb(null); setResetKey(k => k + 1); resetExp(exp.id)
    pushFb('info', 'أعدنا التجربة من البداية. كل الخطوات صفرت.')
  }

  return (
    <div className="wrap exp-wrap" style={{ paddingBottom: 20 }}>
      <div className="exp-top" style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', margin: '16px 0 6px' }}>
        <button className="btn ghost sm" onClick={() => go('/experiments')}>→ كل التجارب</button>
        <span className="pill">{grade}</span>
        <span className="pill violet">التجربة <span className="num">{exp.num}</span> من <span className="num">7</span></span>
        {complete ? <span className="pill green">أُكملت التجربة ✓</span> : null}
      </div>
      <h1 style={{ fontSize: '1.6rem', margin: '4px 0 6px' }}>{exp.title}</h1>
      <p className="muted exp-sub" style={{ margin: 0 }}>{exp.en}</p>

      <div className="grid g2 exp-info" style={{ marginTop: 14 }}>
        <div className="panel">
          <h4>الهدف التعليمي</h4>
          <p style={{ margin: 0, fontSize: '.9rem' }}>{exp.objective}</p>
        </div>
        <div className="panel">
          <h4>الأدوات والمواد المطلوبة</h4>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {exp.equipmentIds.map(id => {
              const eq = equipmentById[id]
              if (!eq) return null
              return (
                <span key={id} className="pill grey" title={eq.en}>
                  <ToolIcon name={eq.icon} size={15} /> {eq.ar} <span style={{ fontSize: '.66rem', opacity: .75 }} className="ltr">{eq.en}</span>
                </span>
              )
            })}
          </div>
        </div>
      </div>

      <div className="runner">
        <div className="bench">
          <div className="bench-head">
            <h3>مسرح العمل التفاعلي</h3>
            <span className="pill amber" style={{ marginInlineStart: 'auto' }}>
              الخطوات: <span className="num">{done.length}</span> من <span className="num">{exp.steps.length}</span>
            </span>
            <button className="btn ghost sm" onClick={reset}>إعادة التجربة</button>
          </div>
          <div className="bench-body">
            <DragProvider>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {Sim ? <Sim api={api} resetKey={resetKey} /> : <div className="notice">هذه التجربة غير متاحة.</div>}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '.84rem', marginBottom: 6 }}>صندوق الأدوات — اسحب الأداة إلى مكانها في المسرح (أو اضغطها ثم اضغط مكانها)</div>
                <div className="tray">
                  {exp.tray.map(t => (
                    <DraggableTool key={t.id} tool={t} used={used.includes(t.id)}>
                      <ToolIcon name={t.icon} size={24} /> {t.ar}
                    </DraggableTool>
                  ))}
                </div>
              </div>
            </DragProvider>

            {fb ? <div className={'toast ' + fb.type} key={fb.k}>{fb.type === 'warn' ? '⚠️' : fb.type === 'ok' ? '✅' : 'ℹ️'} <span>{fb.text}</span></div> : null}

            {complete ? (
              <div className="panel" style={{ borderColor: '#b9ebc9', background: 'linear-gradient(180deg,#f2fdf6,#eafaf0)' }}>
                <h4 style={{ color: 'var(--green)' }}>🎉 أكملت التجربة بنجاح</h4>
                <p style={{ margin: '0 0 8px', fontSize: '.9rem' }}>هذه هي النتيجة العلمية التي حصلت عليها:</p>
                <ul style={{ fontSize: '.9rem' }}>
                  {exp.results.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
                  <button className="btn sm" onClick={() => { setShowQuiz(true); document.getElementById('quiz-anchor')?.scrollIntoView({ behavior: 'smooth' }) }}>اختبر نفسك في هذه التجربة</button>
                  <button className="btn ghost sm" onClick={reset}>أعد التجربة</button>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="panel">
            <h4>خطوات التجربة</h4>
            <ol className="steps">
              {exp.steps.map((s, i) => {
                const isDone = done.includes(s.id)
                const isActive = currentStep && currentStep.id === s.id
                return (
                  <li key={s.id} className={'step' + (isDone ? ' done' : '') + (isActive ? ' active' : '')}>
                    <span className="dot">{isDone ? '✓' : <span className="num">{i + 1}</span>}</span>
                    <span>{s.text}{isActive ? <small>{s.hint}</small> : null}</span>
                  </li>
                )
              })}
            </ol>
            <div className="progress-line" style={{ marginTop: 12 }}>
              <i style={{ width: `${(done.length / exp.steps.length) * 100}%` }} />
            </div>
          </div>

          <div className="panel">
            <h4>الملاحظات العلمية</h4>
            <ul style={{ fontSize: '.85rem', margin: 0 }}>
              {exp.observations.map((o, i) => <li key={i}>{o}</li>)}
            </ul>
          </div>
        </div>
      </div>

      <div className="grid g2 exp-results" style={{ marginTop: 16 }}>
        <div className="panel">
          <h4>النتائج المتوقعة</h4>
          <ul style={{ fontSize: '.88rem', margin: 0 }}>{exp.results.map((r, i) => <li key={i}>{r}</li>)}</ul>
        </div>
        <div className="panel">
          <h4>التفسير العلمي</h4>
          <p style={{ fontSize: '.88rem', margin: 0 }}>{exp.explanation}</p>
        </div>
      </div>

      <div className="notice" style={{ marginTop: 14 }}>
        <span>🛡️</span><span><b>أمان المعمل:</b> {exp.safety}</span>
      </div>

      <div id="quiz-anchor" style={{ marginTop: 26 }}>
        {showQuiz ? <Quiz exp={exp} /> : (
          <div className="panel" style={{ display: 'flex', gap: 14, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <div>
              <h4 style={{ margin: 0 }}>تقييم سريع للتجربة</h4>
              <p className="muted" style={{ margin: 0, fontSize: '.86rem' }}><span className="num">{exp.quiz.length}</span> أسئلة اختيار من متعدد وصواب/خطأ، بتصحيح تلقائي وشرح.</p>
            </div>
            <button className="btn" onClick={() => setShowQuiz(true)}>ابدأ التقييم</button>
          </div>
        )}
      </div>
    </div>
  )
}

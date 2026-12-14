import React, { useMemo, useState } from 'react'
import { useProgress } from '../lib/store.jsx'

const LETTERS = ['أ', 'ب', 'ج', 'د']

export default function Quiz({ exp }) {
  const { saveQuiz, expState } = useProgress()
  const [answers, setAnswers] = useState({})
  const [checked, setChecked] = useState(false)

  const total = exp.quiz.length
  const score = useMemo(() => exp.quiz.reduce((s, q, i) => s + (answers[q.id] === q.answer ? 1 : 0), 0), [answers, exp])
  const answeredAll = exp.quiz.every(q => answers[q.id] !== undefined)
  const saved = expState(exp.id).quiz

  function check() {
    if (!answeredAll) return
    setChecked(true)
    saveQuiz(exp.id, score, total, answers)
  }
  function retry() { setAnswers({}); setChecked(false) }

  const pct = Math.round((score / total) * 100)

  return (
    <div>
      <div className="section-head" style={{ marginBottom: 12 }}>
        <div>
          <h3 style={{ margin: 0 }}>أسئلة تقييم: {exp.title}</h3>
          <p>{total} أسئلة (اختيار من متعدد وصواب/خطأ) — التصحيح تلقائي مع شرح لكل إجابة.</p>
        </div>
        {saved ? <span className="pill green">أفضل نتيجة سابقة: <span className="num">{saved.score}/{saved.total}</span></span> : null}
      </div>

      <div className="grid" style={{ gap: 12 }}>
        {exp.quiz.map((q, qi) => {
          const picked = answers[q.id]
          return (
            <div className="q-card" key={q.id}>
              <h4><span className="exp-num" style={{ display: 'inline-grid', marginInlineEnd: 8 }}>{qi + 1}</span>{q.q}</h4>
              {q.type === 'mcq' ? (
                <div className="opts">
                  {q.options.map((op, oi) => {
                    let cls = 'opt'
                    if (checked && oi === q.answer) cls += ' right'
                    else if (checked && picked === oi) cls += ' wrong'
                    else if (picked === oi) cls += ' picked'
                    return (
                      <button key={oi} className={cls} onClick={() => !checked && setAnswers(a => ({ ...a, [q.id]: oi }))}>
                        <span className="k">{LETTERS[oi]}</span>{op}
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div className="opts">
                  {['صح', 'خطأ'].map((op, oi) => {
                    let cls = 'opt'
                    if (checked && oi === q.answer) cls += ' right'
                    else if (checked && picked === oi) cls += ' wrong'
                    else if (picked === oi) cls += ' picked'
                    return (
                      <button key={oi} className={cls} onClick={() => !checked && setAnswers(a => ({ ...a, [q.id]: oi }))}>
                        <span className="k">{oi === 0 ? '✓' : '✕'}</span>{op}
                      </button>
                    )
                  })}
                </div>
              )}
              {checked ? <div className="explain"><b>{picked === q.answer ? 'إجابة صحيحة. ' : 'إجابة غير صحيحة. '}</b>{q.explain}</div> : null}
            </div>
          )
        })}
      </div>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 16, flexWrap: 'wrap' }}>
        {!checked ? (
          <button className="btn" onClick={check} disabled={!answeredAll}>
            {answeredAll ? 'صحّح الإجابات' : `أجب عن كل الأسئلة (${Object.keys(answers).length}/${total})`}
          </button>
        ) : (
          <>
            <div className="panel" style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 14 }}>
              <span className="score-big num">{score}/{total}</span>
              <div>
                <div style={{ fontWeight: 700 }}>{pct >= 80 ? 'ممتاز! فهمت التجربة جيداً.' : pct >= 50 ? 'جيد، راجع الشرح وأعد المحاولة.' : 'راجع التجربة والشرح ثم أعد المحاولة.'}</div>
                <div className="muted" style={{ fontSize: '.8rem' }}>النسبة <span className="num">{pct}%</span> — تم حفظ النتيجة في تقدّمك.</div>
              </div>
            </div>
            <button className="btn ghost" onClick={retry}>أعد المحاولة</button>
          </>
        )}
      </div>
    </div>
  )
}

import React, { useState } from 'react'
import { experiments, grades, byGrade } from '../data/experiments.js'
import { useProgress } from '../lib/store.jsx'
import Quiz from './Quiz.jsx'

export default function QuizPage() {
  const [sel, setSel] = useState(experiments[0].id)
  const { data } = useProgress()
  const exp = experiments.find(e => e.id === sel)
  const totalQ = experiments.reduce((s, e) => s + e.quiz.length, 0)

  return (
    <div className="wrap">
      <div style={{ margin: '22px 0 8px' }}>
        <span className="eyebrow">الاختبارات والتقييم</span>
        <h1 style={{ fontSize: '1.7rem', margin: '4px 0' }}>اختبر فهمك</h1>
        <p className="muted" style={{ margin: 0 }}>
          <span className="num">{totalQ}</span> سؤالاً موزعة على التجارب السبع: اختيار من متعدد وصواب/خطأ، بتصحيح تلقائي وشرح لكل إجابة.
        </p>
      </div>

      {grades.map(g => (
        <div key={g.id} style={{ marginTop: 12 }}>
          <div style={{ fontWeight: 700, fontSize: '.86rem', color: 'var(--muted)', marginBottom: 6 }}>{g.ar}</div>
          <div className="cat-tabs">
            {byGrade(g.id).map(e => {
              const st = data[e.id]
              return (
                <button key={e.id} className={sel === e.id ? 'on' : ''} onClick={() => setSel(e.id)}>
                  {e.num}. {e.title}{st && st.quiz ? ' (' + st.quiz.score + '/' + st.quiz.total + ')' : ''}
                </button>
              )
            })}
          </div>
        </div>
      ))}

      <div style={{ marginTop: 18 }}>
        {exp ? <Quiz exp={exp} key={exp.id} /> : null}
      </div>
    </div>
  )
}

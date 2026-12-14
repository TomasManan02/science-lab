import React from 'react'
import { experiments } from '../data/experiments.js'
import { useProgress } from '../lib/store.jsx'
import { go } from '../lib/router.js'

export default function ProgressPage() {
  const { data, resetAll } = useProgress()
  const totalSteps = experiments.reduce((s, e) => s + e.steps.length, 0)
  const doneSteps = experiments.reduce((s, e) => s + Math.min((data[e.id]?.steps || []).length, e.steps.length), 0)
  const completed = experiments.filter(e => data[e.id]?.completed).length
  const quizzes = experiments.filter(e => data[e.id]?.quiz)
  const quizScore = quizzes.reduce((s, e) => s + data[e.id].quiz.score, 0)
  const quizTotal = quizzes.reduce((s, e) => s + data[e.id].quiz.total, 0)
  const pct = Math.round((doneSteps / totalSteps) * 100)

  return (
    <div className="wrap">
      <div style={{ margin: '22px 0 8px' }}>
        <span className="eyebrow">تقدّم التعلّم</span>
        <h1 style={{ fontSize: '1.7rem', margin: '4px 0' }}>أين وصلت؟</h1>
        <p className="muted" style={{ margin: 0 }}>تُحفظ خطواتك ونتائج اختباراتك على جهازك (في المتصفح) ولا تُرسل لأي مكان.</p>
      </div>

      <div className="grid g4" style={{ marginTop: 14 }}>
        <div className="panel"><div className="muted" style={{ fontSize: '.8rem' }}>الخطوات المكتملة</div><div className="score-big num">{doneSteps}/{totalSteps}</div></div>
        <div className="panel"><div className="muted" style={{ fontSize: '.8rem' }}>تجارب مكتملة</div><div className="score-big num">{completed}/{experiments.length}</div></div>
        <div className="panel"><div className="muted" style={{ fontSize: '.8rem' }}>اختبارات أُجريت</div><div className="score-big num">{quizzes.length}/{experiments.length}</div></div>
        <div className="panel"><div className="muted" style={{ fontSize: '.8rem' }}>مجموع درجات الاختبارات</div><div className="score-big num">{quizScore}{quizTotal ? '/' + quizTotal : ''}</div></div>
      </div>

      <div className="panel" style={{ marginTop: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginBottom: 6 }}>
          <span>نسبة إنجاز الوحدة</span><span className="num">{pct}%</span>
        </div>
        <div className="progress-line"><i style={{ width: pct + '%' }} /></div>
      </div>

      <div className="panel" style={{ marginTop: 14, overflowX: 'auto' }}>
        <table className="table">
          <thead>
            <tr><th>#</th><th>التجربة</th><th>الصف</th><th>الخطوات</th><th>الحالة</th><th>أفضل نتيجة اختبار</th><th></th></tr>
          </thead>
          <tbody>
            {experiments.map(e => {
              const st = data[e.id]
              const d = Math.min((st && st.steps ? st.steps : []).length, e.steps.length)
              return (
                <tr key={e.id}>
                  <td className="num">{e.num}</td>
                  <td>{e.title}</td>
                  <td>{e.grade === 1 ? 'أولى' : 'ثانية'}</td>
                  <td className="num">{d}/{e.steps.length}</td>
                  <td>{st && st.completed ? <span className="badge-done">مكتملة ✓</span> : d ? 'قيد التنفيذ' : 'لم تبدأ'}</td>
                  <td className="num">{st && st.quiz ? st.quiz.score + '/' + st.quiz.total : '—'}</td>
                  <td><button className="btn ghost sm" onClick={() => go('/experiment/' + e.id)}>افتح</button></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button className="btn ghost sm" onClick={() => { if (confirm('هل تريد تصفير كل التقدم والنتائج؟')) resetAll() }}>تصفير كل التقدّم</button>
        <button className="btn sm" onClick={() => go('/quiz')}>اذهب للاختبارات</button>
      </div>
    </div>
  )
}

import React, { useState } from 'react'
import { experiments, byGrade, grades } from '../data/experiments.js'
import { useProgress } from '../lib/store.jsx'
import { go } from '../lib/router.js'
import ToolIcon from './Icons.jsx'

export default function ExperimentList({ gradeFilter }) {
  const [g, setG] = useState(gradeFilter || 0)
  const { data } = useProgress()
  const list = g ? byGrade(g) : experiments

  return (
    <div className="wrap">
      <div style={{ margin: '22px 0 8px' }}>
        <span className="eyebrow">التجارب التفاعلية</span>
        <h1 style={{ fontSize: '1.7rem', margin: '4px 0' }}>
          {g === 1 ? grades[0].ar : g === 2 ? grades[1].ar : 'كل التجارب'}
        </h1>
        <p className="muted" style={{ margin: 0 }}>كل تجربة تُنفّذها بنفسك: اسحب الأدوات، نفّذ الخطوات، وراقب النتيجة العلمية. لا تكتمل الخطوة إلا بفعل صحيح.</p>
      </div>

      <div className="cat-tabs" style={{ marginTop: 12 }}>
        <button className={g === 0 ? 'on' : ''} onClick={() => setG(0)}>كل الصفوف</button>
        {grades.map(x => <button key={x.id} className={g === x.id ? 'on' : ''} onClick={() => setG(x.id)}>{x.ar}</button>)}
      </div>

      <div className="grid g3" style={{ marginTop: 6 }}>
        {list.map(e => {
          const st = data[e.id]
          const doneN = st ? st.steps.length : 0
          return (
            <button key={e.id} className="exp-card" onClick={() => go('/experiment/' + e.id)} style={{ textAlign: 'start' }}>
              <span className="band" />
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="exp-num num">{e.num}</span>
                <span className="pill grey">{e.grade === 1 ? 'أولى إعدادي' : 'ثانية إعدادي'}</span>
                {st && st.completed ? <span className="pill green">مكتملة ✓</span> : doneN ? <span className="pill amber">قيد التنفيذ</span> : null}
              </div>
              <h3>{e.title}</h3>
              <p className="obj">{e.objective}</p>
              <div className="progress-line" style={{ margin: '4px 0 6px' }}><i style={{ width: `${(doneN / e.steps.length) * 100}%` }} /></div>
              <div className="meta">
                <span className="pill"><span className="num">{doneN}</span>/<span className="num">{e.steps.length}</span> خطوة</span>
                <span className="pill amber"><span className="num">{e.quiz.length}</span> أسئلة</span>
                {st && st.quiz ? <span className="pill green">نتيجة: <span className="num">{st.quiz.score}/{st.quiz.total}</span></span> : null}
              </div>
            </button>
          )
        })}
      </div>

      <div className="section">
        <div className="section-head"><div><h2>لماذا تجارب تفاعلية؟</h2><p>لأن الفعل والخطأ المصحوب بتنبيه تعليمي يثبت المفهوم أفضل من المشاهدة.</p></div></div>
        <div className="grid g3">
          {[
            { i: 'beaker', t: 'تسحب وتُجرّب', d: 'كل أداة تُسحب إلى مسرح العمل، والأداة الخطأ لا تُقبل ويظهر تنبيه يشرح السبب.' },
            { i: 'atom', t: 'محاكاة حقيقية', d: 'الدايرة تُحسب فعلياً من التوصيلات، والانكسار يُحسب بقانون سنل، والطفو من الكثافة.' },
            { i: 'trophy', t: 'قياس للتقدم', d: 'خطواتك ونتائج اختباراتك تُحفظ على جهازك في صفحة تقدّم التعلّم.' }
          ].map(x => (
            <div className="tile" key={x.t}><span className="ico"><ToolIcon name={x.i} size={24} /></span><h3>{x.t}</h3><p>{x.d}</p></div>
          ))}
        </div>
      </div>
    </div>
  )
}

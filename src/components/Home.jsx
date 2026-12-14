import React from 'react'
import { experiments, byGrade, grades } from '../data/experiments.js'
import { equipment, categories } from '../data/equipment.js'
import { useProgress } from '../lib/store.jsx'
import ToolIcon from './Icons.jsx'
import { go } from '../lib/router.js'

export default function Home() {
  const { data } = useProgress()
  const completed = experiments.filter(e => data[e.id] && data[e.id].completed).length
  const quizCount = experiments.reduce((s, e) => s + e.quiz.length, 0)

  const tiles = [
    { t: 'الأدوات المعملية', d: `${equipment.length} أداة في ${categories.length} أقسام، بالاسم العربي والإنجليزي وشرح الاستخدام.`, i: 'beaker', to: '/equipment' },
    { t: 'التجارب التفاعلية', d: 'سبع تجارب تنفّذها بنفسك على مسرح العمل خطوة بخطوة.', i: 'flask', to: '/experiments' },
    { t: 'الصف الأول الإعدادي', d: 'الخلايا النباتية، فصل الرمل والملح، الكثافة والطفو.', i: 'microscope', to: '/grade/1' },
    { t: 'الصف الثاني الإعدادي', d: 'الدائرة الكهربية، الأحماض والقواعد، انعكاس الضوء وانكساره.', i: 'bulb', to: '/grade/2' },
    { t: 'إرشادات الأمان', d: 'قواعد السلامة قبل بدء أي تجربة، وحدود المحاكاة الآمنة.', i: 'shield', to: '/safety' },
    { t: 'الاختبارات والتقييم', d: `${quizCount} سؤالاً بتصحيح تلقائي وشرح لكل إجابة.`, i: 'quiz', to: '/quiz' },
    { t: 'تقدّم التعلّم', d: 'خطواتك المكتملة ونتائج اختباراتك محفوظة على جهازك.', i: 'chart', to: '/progress' },
    { t: 'قسم المعلم', d: 'ملاحظة: التجارب مقترحة تعليمياً وتحتاج مراجعة توزيع المنهج.', i: 'book', to: '/safety' }
  ]

  return (
    <div className="wrap">
      <section className="hero">
        <span className="eyebrow" style={{ background: 'rgba(255,255,255,.18)', color: '#eafaff' }}>معمل علوم افتراضي · الصف الأول والثاني الإعدادي</span>
        <h1>المعمل الافتراضي للعلوم</h1>
        <p>
          ادخل معملًا افتراضيًا كاملًا: اختر الأدوات، اسحبها إلى طاولة العمل، ونفّذ التجارب بنفسك.
          المصباح لن يضيء إلا إذا وصلت الدائرة صح، والزيت سيطفو فوق الماء، والضوء سينكسر أمامك عند سطح الماء.
        </p>
        <div className="hero-actions">
          <button className="btn lg" onClick={() => go('/experiments')}>ابدأ التجربة</button>
          <button className="btn ghost" onClick={() => go('/equipment')}>تصفّح الأدوات</button>
          <button className="btn ghost" onClick={() => go('/safety')}>قواعد الأمان أولاً</button>
        </div>
        <div className="hero-stats">
          <div><b className="num">7</b><span>تجارب تفاعلية</span></div>
          <div><b className="num">{equipment.length}</b><span>أداة معملية</span></div>
          <div><b className="num">{categories.length}</b><span>أقسام أدوات</span></div>
          <div><b className="num">{quizCount}</b><span>سؤال تقييم</span></div>
          <div><b className="num">{completed}</b><span>تجربة أكملتها</span></div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div><h2>ماذا يوجد داخل المعمل؟</h2><p>كل جزء من المعمل يعمل فعلياً، وليس صوراً للعرض فقط.</p></div>
        </div>
        <div className="grid g4">
          {tiles.map(t => (
            <button key={t.t} className="tile" onClick={() => go(t.to)} style={{ textAlign: 'start', border: '1px solid var(--line)' }}>
              <span className="ico"><ToolIcon name={t.i} size={24} /></span>
              <h3>{t.t}</h3>
              <p>{t.d}</p>
              <span className="go">افتح ←</span>
            </button>
          ))}
        </div>
      </section>

      {grades.map(g => (
        <section className="section" key={g.id}>
          <div className="section-head">
            <div>
              <h2>{g.ar}</h2>
              <p>{g.id === 1 ? 'ثلاث تجارب أساسية في الأحياء والكيمياء والفيزياء.' : 'أربع تجارب في الكهرباء والكيمياء والضوء.'}</p>
            </div>
            <button className="btn ghost sm" onClick={() => go('/grade/' + g.id)}>كل تجارب الصف</button>
          </div>
          <div className="grid g3">
            {byGrade(g.id).map(e => {
              const st = data[e.id]
              return (
                <button key={e.id} className="exp-card" onClick={() => go('/experiment/' + e.id)} style={{ textAlign: 'start' }}>
                  <span className="band" />
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="exp-num num">{e.num}</span>
                    <span className="pill grey">{g.id === 1 ? 'أولى إعدادي' : 'ثانية إعدادي'}</span>
                    {st && st.completed ? <span className="pill green">مكتملة ✓</span> : null}
                  </div>
                  <h3>{e.title}</h3>
                  <p className="obj">{e.objective}</p>
                  <div className="meta">
                    <span className="pill amber"><span className="num">{e.steps.length}</span> خطوات</span>
                    <span className="pill"><span className="num">{e.quiz.length}</span> أسئلة</span>
                  </div>
                </button>
              )
            })}
          </div>
        </section>
      ))}

      <section className="section">
        <div className="notice">
          <span>📌</span>
          <span>هذه التجارب محاكاة تعليمية مقترحة لتوضيح مفاهيم المنهج، ويجب مراجعة مطابقتها لتوزيع منهج وزارة التربية والتعليم الحالي قبل تقديمها كتجارب مقررة.</span>
        </div>
      </section>
    </div>
  )
}

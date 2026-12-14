import React, { useEffect, useState } from 'react'
import { useRoute, go } from './lib/router.js'
import { experimentsById } from './data/experiments.js'
import Home from './components/Home.jsx'
import EquipmentLibrary from './components/EquipmentLibrary.jsx'
import ExperimentList from './components/ExperimentList.jsx'
import ExperimentRunner from './components/ExperimentRunner.jsx'
import Safety from './components/Safety.jsx'
import ProgressPage from './components/ProgressPage.jsx'
import QuizPage from './components/QuizPage.jsx'
import ToolIcon from './components/Icons.jsx'

const NAV = [
  { to: '/', label: 'الرئيسية' },
  { to: '/experiments', label: 'التجارب' },
  { to: '/equipment', label: 'الأدوات' },
  { to: '/quiz', label: 'الاختبارات' },
  { to: '/safety', label: 'الأمان' },
  { to: '/progress', label: 'تقدّمي' }
]

export default function App() {
  const route = useRoute()
  const [open, setOpen] = useState(false)

  useEffect(() => { setOpen(false) }, [route.page, route.parts.join('/')])

  let page = null
  if (route.page === 'home') page = <Home />
  else if (route.page === 'equipment') page = <EquipmentLibrary />
  else if (route.page === 'experiments') page = <ExperimentList />
  else if (route.page === 'grade') {
    const g = Number(route.parts[0]) === 2 ? 2 : 1
    page = <ExperimentList key={'grade-' + g} gradeFilter={g} />
  }
  else if (route.page === 'experiment') {
    const exp = experimentsById[route.parts[0]]
    page = exp ? <ExperimentRunner exp={exp} key={exp.id} /> : <NotFound />
  }
  else if (route.page === 'safety') page = <Safety />
  else if (route.page === 'progress') page = <ProgressPage />
  else if (route.page === 'quiz') page = <QuizPage />
  else page = <NotFound />

  const activeFor = (to) => {
    if (to === '/') return route.page === 'home'
    if (to === '/experiments') return ['experiments', 'grade', 'experiment'].includes(route.page)
    return '/' + route.page === to
  }

  return (
    <div>
      <header className="topbar">
        <div className="topbar-in">
          <a href="#/" className="brand">
            <span className="logo"><ToolIcon name="flask" size={22} /></span>
            <span>
              المعمل الافتراضي للعلوم
              <small>Virtual Science Lab · إعدادي</small>
            </span>
          </a>
          <button className="menu-btn" onClick={() => setOpen(o => !o)} aria-label="القائمة">☰ القائمة</button>
          <nav className={'nav' + (open ? ' open' : '')}>
            {NAV.map(n => (
              <a key={n.to} href={'#' + n.to} className={activeFor(n.to) ? 'active' : ''}>{n.label}</a>
            ))}
          </nav>
        </div>
      </header>

      <main style={{ minHeight: '62vh' }}>{page}</main>

      <footer className="footer">
        <div className="footer-in">
          <div>
            <b style={{ color: 'var(--ink)' }}>المعمل الافتراضي للعلوم</b> — محاكاة تعليمية تفاعلية لتلاميذ الصف الأول والثاني الإعدادي.
            <div style={{ marginTop: 4 }}>اللغة: العربية · اتجاه الكتابة: من اليمين إلى اليسار · يُعرض الاسم الإنجليزي للأدوات والمصطلحات العلمية بجانب العربي.</div>
          </div>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <a href="#/safety">السلامة</a>
            <a href="#/progress">تقدّمي</a>
            <a href="#/equipment">الأدوات</a>
            <button className="btn ghost sm" onClick={() => go('/experiments')}>ابدأ التجربة</button>
          </div>
        </div>
      </footer>
    </div>
  )
}

function NotFound() {
  return (
    <div className="wrap" style={{ padding: '60px 18px', textAlign: 'center' }}>
      <h1>الصفحة غير موجودة</h1>
      <p className="muted">ربما تغيّر الرابط. ارجع إلى الصفحة الرئيسية واختر من القائمة.</p>
      <a className="btn" href="#/">الصفحة الرئيسية</a>
    </div>
  )
}

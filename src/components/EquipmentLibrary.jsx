import React, { useMemo, useState } from 'react'
import { equipment, categories, byCategory } from '../data/equipment.js'
import { experimentsById } from '../data/experiments.js'
import ToolIcon from './Icons.jsx'
import { go } from '../lib/router.js'

export default function EquipmentLibrary() {
  const [cat, setCat] = useState('all')
  const [q, setQ] = useState('')

  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    // a typed search looks across the whole library, not just the open category
    if (s) return equipment.filter(e => (e.ar + ' ' + e.en + ' ' + e.desc + ' ' + e.usage).toLowerCase().includes(s))
    return cat === 'all' ? equipment : byCategory(cat)
  }, [cat, q])

  return (
    <div className="wrap">
      <div style={{ margin: '22px 0 8px' }}>
        <span className="eyebrow">مكتبة الأدوات</span>
        <h1 style={{ fontSize: '1.7rem', margin: '4px 0' }}>الأدوات المعملية</h1>
        <p className="muted" style={{ margin: 0 }}>
          <span className="num">{equipment.length}</span> أداة في <span className="num">{categories.length}</span> أقسام. لكل أداة اسمها العربي والإنجليزي، ووظيفتها، وطريقة استخدامها، والتجارب التي تُستخدم فيها.
        </p>
      </div>

      <div className="panel" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginTop: 12 }}>
        <input
          value={q} onChange={e => setQ(e.target.value)}
          placeholder="ابحث باسم الأداة… (مثال: مجهر / beaker)"
          style={{ flex: '1 1 220px', padding: '10px 14px', borderRadius: 12, border: '1px solid var(--line)', fontFamily: 'inherit', fontSize: '.9rem' }}
        />
        <span className="pill grey">النتائج: <span className="num">{list.length}</span>{q.trim() ? ' (في كل الأقسام)' : ''}</span>
      </div>

      <div className="cat-tabs" style={{ marginTop: 14 }}>
        <button className={cat === 'all' ? 'on' : ''} onClick={() => setCat('all')}>كل الأقسام</button>
        {categories.map(c => (
          <button key={c.id} className={cat === c.id ? 'on' : ''} onClick={() => setCat(c.id)}>
            <ToolIcon name={c.icon} size={15} /> {c.ar}
          </button>
        ))}
      </div>

      <div className="eq-grid">
        {list.map(e => (
          <div className="eq-card" key={e.id}>
            <div className="eq-thumb"><ToolIcon name={e.icon} size={46} /></div>
            <div style={{ minWidth: 0 }}>
              <p className="eq-name">{e.ar}</p>
              <span className="eq-en">{e.en}</span>
              <p className="eq-desc">{e.desc}</p>
              <p className="eq-desc" style={{ color: 'var(--muted)' }}><b>الاستخدام:</b> {e.usage}</p>
              {e.exps.length ? (
                <div className="eq-tags">
                  {e.exps.map(id => (
                    <span key={id} role="button" tabIndex={0} onClick={() => go('/experiment/' + id)} style={{ cursor: 'pointer' }}>
                      {experimentsById[id] ? experimentsById[id].title : id}
                    </span>
                  ))}
                </div>
              ) : <div className="eq-tags"><span style={{ background: '#f2f5f7', color: '#8a9aa4' }}>لا تُستخدم في تجارب هذه الوحدة</span></div>}
            </div>
          </div>
        ))}
      </div>
      {!list.length ? <div className="notice" style={{ marginTop: 16 }}>لا توجد أداة بهذا الاسم. جرّب كلمة أخرى أو اختر «كل الأقسام».</div> : null}
    </div>
  )
}

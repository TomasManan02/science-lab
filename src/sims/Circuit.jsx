import React, { useEffect, useState } from 'react'
import { DropTarget } from '../lib/dnd.jsx'

const stage = { aspectRatio: '640 / 360' }
const T = {
  batP: { x: 186, y: 250, ar: 'قطب + للبطارية' },
  batN: { x: 66, y: 250, ar: 'قطب − للبطارية' },
  bulbA: { x: 282, y: 168, ar: 'طرف المصباح الأيمن' },
  bulbB: { x: 342, y: 168, ar: 'طرف المصباح الأيسر' },
  swA: { x: 448, y: 252, ar: 'طرف المفتاح الأيمن' },
  swB: { x: 546, y: 252, ar: 'طرف المفتاح الأيسر' }
}
const pct = (k, w = 8.5, h = 13) => ({ left: `${((T[k].x - (w / 100) * 640 / 2) / 640) * 100}%`, top: `${((T[k].y - (h / 100) * 360 / 2) / 360) * 100}%`, width: w + '%', height: h + '%' })

function connected(a, b, wires, swClosed) {
  const adj = {}
  const add = (x, y) => { (adj[x] = adj[x] || []).push(y); (adj[y] = adj[y] || []).push(x) }
  wires.forEach(([x, y]) => add(x, y))
  add('bulbA', 'bulbB')
  if (swClosed) add('swA', 'swB')
  const seen = new Set([a]); const q = [a]
  while (q.length) {
    const n = q.shift()
    if (n === b) return true
    for (const m of adj[n] || []) if (!seen.has(m)) { seen.add(m); q.push(m) }
  }
  return false
}

export default function Circuit({ api, resetKey }) {
  const [placed, setPlaced] = useState({ battery: false, bulb: false, switch: false })
  const [wires, setWires] = useState([])
  const [pending, setPending] = useState(null)
  const [swClosed, setSwClosed] = useState(false)

  useEffect(() => { setPlaced({ battery: false, bulb: false, switch: false }); setWires([]); setPending(null); setSwClosed(false) }, [resetKey])

  const closedNoSw = connected('batP', 'batN', wires, true)
  const closed = connected('batP', 'batN', wires, swClosed)
  const bulbInLoop = closed && ((connected('batP', 'bulbA', wires, swClosed) && connected('bulbB', 'batN', wires, swClosed)) || (connected('batP', 'bulbB', wires, swClosed) && connected('bulbA', 'batN', wires, swClosed)))
  const lit = bulbInLoop && swClosed

  useEffect(() => {
    if (placed.battery) api.done('s1')
    if (placed.battery && placed.bulb && (connected('batP', 'bulbA', wires, false) || connected('batN', 'bulbA', wires, false) || connected('batP', 'bulbB', wires, false) || connected('batN', 'bulbB', wires, false))) api.done('s2')
    if (placed.switch && (connected('swA', 'bulbA', wires, false) || connected('swA', 'bulbB', wires, false) || connected('swB', 'bulbA', wires, false) || connected('swB', 'bulbB', wires, false))) api.done('s3')
    if (closedNoSw) api.done('s4')
    if (lit) api.done('s5')
  }, [placed, wires, swClosed, lit, closedNoSw])

  function place(toolId, slot) {
    if (toolId === slot) {
      if (placed[slot]) return api.warn('هذا المكوّن موضوع بالفعل.')
      setPlaced(p => ({ ...p, [slot]: true }))
      api.ok({ battery: 'البطارية (4.5 فولت) في مكانها كمصدر للطاقة.', bulb: 'المصباح في مكانه كحمل في الدائرة.', switch: 'المفتاح في مكانه للتحكم في مرور التيار.' }[slot])
      return
    }
    api.warn({ battery: 'اسحب «بطارية» إلى مكان البطارية.', bulb: 'اسحب «مصباح» إلى مكان المصباح.', switch: 'اسحب «مفتاح» إلى مكان المفتاح.' }[slot])
  }

  function terminalDrop(toolId, term) {
    if (!placed.battery) return api.warn('ضع البطارية على طاولة العمل أولاً.')
    if (toolId !== 'wire') return api.warn('لتوصيل الأطراف اختر «سلك توصيل» من صندوق الأدوات ثم اضغط على طرفين.')
    if (!pending) { setPending(term); api.info(`بدأت سلكاً عند ${T[term].ar}. اضغط الطرف الآخر لإكمال التوصيل.`); return }
    if (pending === term) { setPending(null); return api.warn('لا يمكن توصيل الطرف بنفسه. اختر طرفاً آخر.') }
    const pair = [pending, term]
    if (wires.some(w => (w[0] === pair[0] && w[1] === pair[1]) || (w[0] === pair[1] && w[1] === pair[0]))) {
      setPending(null); return api.warn('هذان الطرفان موصولان بالفعل بسلك.')
    }
    if ((pair.includes('batP') && pair.includes('batN'))) {
      setPending(null); return api.warn('تحذير: توصيل قطبي البطارية مباشرة يسبب قصراً كهربياً. لا تفعل ذلك.')
    }
    if ((pair.includes('bulbA') && pair.includes('bulbB'))) {
      setPending(null); return api.warn('طرفا المصباح داخل المصباح نفسه؛ لا نصل بينهما بسلك.')
    }
    setWires(w => [...w, pair]); setPending(null)
    api.ok(`تم توصيل ${T[pair[0]].ar} بـ${T[pair[1]].ar}.`)
  }

  function toggleSwitch() {
    if (!placed.switch) return api.warn('ركّب المفتاح في الدائرة أولاً.')
    const next = !swClosed
    setSwClosed(next)
    if (next && !bulbInLoop) {
      api.warn('أغلقت المفتاح لكن الدائرة غير مكتملة: راجع الأسلاك والمصباح حتى يمر التيار.')
    } else if (next && bulbInLoop) {
      api.ok('أغلقت المفتاح فمر التيار وأضاء المصباح. الدائرة مغلقة الآن.')
    } else if (!next) {
      api.info('فتحت المفتاح فقطع التيار وانطفأ المصباح.')
    }
  }

  const wirePath = (a, b) => {
    const A = T[a], B = T[b]
    const midX = (A.x + B.x) / 2
    const topY = Math.min(A.y, B.y) - 70
    return `M${A.x},${A.y} Q${midX},${topY} ${B.x},${B.y}`
  }

  return (
    <>
      <div className="stage" style={stage}>
        <svg viewBox="0 0 640 360" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <defs>
            <radialGradient id="glow"><stop offset="0" stopColor="#fff6c9" stopOpacity="0.95" /><stop offset="1" stopColor="#ffd75e" stopOpacity="0" /></radialGradient>
          </defs>
          <rect x="0" y="292" width="640" height="68" fill="#dfeaf1" /><rect x="0" y="292" width="640" height="4" fill="#c9dae4" />

          {/* wires */}
          {wires.map((w, i) => (
            <path key={i} d={wirePath(w[0], w[1])} fill="none" stroke="#c87f3a" strokeWidth="5" strokeLinecap="round" opacity="0.95" />
          ))}
          {pending ? <circle cx={T[pending].x} cy={T[pending].y} r="10" fill="none" stroke="#0e7490" strokeWidth="3" /> : null}

          {/* battery slot */}
          {placed.battery ? (
            <g>
              <rect x="66" y="226" width="120" height="48" rx="8" fill="#2f4858" />
              <rect x="66" y="226" width="34" height="48" rx="8" fill="#e0a63c" />
              <text x="82" y="256" textAnchor="middle" fontSize="16" fontWeight="700" fill="#3d2a06">+</text>
              <text x="172" y="256" textAnchor="middle" fontSize="16" fontWeight="700" fill="#e8f4f8">−</text>
              <text x="126" y="222" textAnchor="middle" fontSize="11" fill="#5b7b8c">بطارية 4.5 فولت</text>
            </g>
          ) : <rect x="66" y="226" width="120" height="48" rx="8" fill="#eef4f7" stroke="#c3d5df" strokeDasharray="6 5" />}

          {/* bulb slot */}
          {placed.bulb ? (
            <g>
              {lit ? <circle cx="312" cy="120" r="90" fill="url(#glow)" /> : null}
              <circle cx="312" cy="118" r="34" fill={lit ? '#ffe98a' : '#e8f1f5'} stroke="#8fb8c8" strokeWidth="3" />
              <path d="M300 132 q6 -18 12 0 q6 18 12 0" stroke={lit ? '#e0a63c' : '#b8ccd6'} strokeWidth="3" fill="none" />
              <rect x="296" y="150" width="32" height="18" rx="3" fill="#9fb3bf" />
              <path d="M282 168 v10 M342 168 v10" stroke="#9fb3bf" strokeWidth="4" />
              {lit ? <g stroke="#f3b73c" strokeWidth="2.5" strokeLinecap="round"><path d="M312 52 v-18" /><path d="M258 70 l-14 -12" /><path d="M366 70 l14 -12" /></g> : null}
              <text x="312" y="196" textAnchor="middle" fontSize="11" fill="#5b7b8c">{lit ? 'المصباح مضيء' : 'مصباح'}</text>
            </g>
          ) : <circle cx="312" cy="118" r="34" fill="#eef4f7" stroke="#c3d5df" strokeDasharray="6 5" />}

          {/* switch slot */}
          {placed.switch ? (
            <g onClick={toggleSwitch} style={{ cursor: 'pointer' }}>
              <rect x="440" y="236" width="116" height="30" rx="6" fill="#e9f4f8" stroke="#8fb8c8" strokeWidth="2" />
              <circle cx="448" cy="252" r="6" fill="#59707d" /><circle cx="546" cy="252" r="6" fill="#59707d" />
              <line x1="448" y1="252" x2={swClosed ? 546 : 508} y2={swClosed ? 252 : 214} stroke="#c87f3a" strokeWidth="6" strokeLinecap="round" />
              <text x="498" y="218" textAnchor="middle" fontSize="11" fill="#5b7b8c">{swClosed ? 'المفتاح مغلق' : 'المفتاح مفتوح'}</text>
            </g>
          ) : <rect x="440" y="236" width="116" height="30" rx="6" fill="#eef4f7" stroke="#c3d5df" strokeDasharray="6 5" />}


          {/* terminals */}
          {placed.battery ? <g><circle cx={T.batP.x} cy={T.batP.y} r="6" fill="#e0a63c" /><circle cx={T.batN.x} cy={T.batN.y} r="6" fill="#59707d" /></g> : null}
          {placed.bulb ? <g><circle cx={T.bulbA.x} cy={T.bulbA.y} r="6" fill="#9fb3bf" /><circle cx={T.bulbB.x} cy={T.bulbB.y} r="6" fill="#9fb3bf" /></g> : null}
          {placed.switch ? <g><circle cx={T.swA.x} cy={T.swA.y} r="6" fill="#59707d" /><circle cx={T.swB.x} cy={T.swB.y} r="6" fill="#59707d" /></g> : null}
        </svg>

        <DropTarget id="batSlot" onDrop={(t) => place(t, 'battery')} style={{ left: '9%', top: '60%', width: '20%', height: '18%' }} hint="مكان البطارية" />
        <DropTarget id="bulbSlot" onDrop={(t) => place(t, 'bulb')} style={{ left: '42%', top: '22%', width: '14%', height: '26%' }} hint="مكان المصباح" />
        <DropTarget id="swSlot" onDrop={(t) => place(t, 'switch')} style={{ left: '68%', top: '62%', width: '19%', height: '14%' }} hint="مكان المفتاح" />

        {placed.battery ? ['batP', 'batN'].map(k => <DropTarget key={k} id={'t-' + k} onDrop={(t) => terminalDrop(t, k)} style={pct(k)} hint={T[k].ar} />) : null}
        {placed.bulb ? ['bulbA', 'bulbB'].map(k => <DropTarget key={k} id={'t-' + k} onDrop={(t) => terminalDrop(t, k)} style={pct(k)} hint={T[k].ar} />) : null}
        {placed.switch ? ['swA', 'swB'].map(k => <DropTarget key={k} id={'t-' + k} onDrop={(t) => terminalDrop(t, k)} style={pct(k)} hint={T[k].ar} />) : null}
      </div>

      <div className="panel" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <button className="btn sm" onClick={toggleSwitch} disabled={!placed.switch}>{swClosed ? 'افتح المفتاح' : 'أغلق المفتاح'}</button>
        <span className="muted" style={{ fontSize: '.8rem' }}>الأسلاك الموصولة: <b className="num">{wires.length}</b> — {pending ? 'اختر الطرف الثاني للسلك' : 'اختر «سلك توصيل» من الصندوق ثم اضغط طرفين'}</span>
      </div>
    </>
  )
}

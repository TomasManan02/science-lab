import React, { useEffect, useState } from 'react'
import { DropTarget } from '../lib/dnd.jsx'

const stage = { aspectRatio: '640 / 360' }
const OBJECTS = {
  iron: { ar: 'مسمار حديدي', d: 7.8, color: '#7d8a94', shape: 'nail' },
  stone: { ar: 'حجر صغير', d: 2.6, color: '#9c9489', shape: 'stone' },
  wood: { ar: 'مكعب خشب', d: 0.6, color: '#c08a4a', shape: 'cube' },
  plastic: { ar: 'كرة بلاستيك', d: 0.95, color: '#4aa3c0', shape: 'ball' },
  foam: { ar: 'قطعة فلين', d: 0.24, color: '#e3c86b', shape: 'foam' }
}
const WATER_Y = 236 // water surface
const OIL_H = 26
const BOTTOM = 320

export default function Density({ api, resetKey }) {
  const [water, setWater] = useState(false)
  const [oil, setOil] = useState(false)
  const [dropped, setDropped] = useState([]) // {id, float}

  useEffect(() => { setWater(false); setOil(false); setDropped([]) }, [resetKey])

  function drop(toolId) {
    if (toolId === 'water') {
      if (water) return api.warn('الكأس مملوء بالماء بالفعل.')
      setWater(true); api.use('water'); api.done('s1'); api.ok('ملأت الكأس بالماء. كثافة الماء = 1 جم/سم³.')
      return
    }
    if (toolId === 'oil') {
      if (!water) return api.warn('املأ الكأس بالماء أولاً ثم أضف الزيت.')
      if (oil) return api.warn('أضفت الزيت بالفعل.')
      setOil(true); api.use('oil'); api.done('s2'); api.done('s3')
      api.ok('الزيت تكون طبقة عليا فوق الماء لأن كثافته (0.92) أقل من كثافة الماء (1).')
      return
    }
    const obj = OBJECTS[toolId]
    if (obj) {
      if (!water) return api.warn('املأ الكأس بالماء أولاً حتى ترى سلوك الجسم.')
      if (dropped.find(d => d.id === toolId)) return api.warn('هذا الجسم موجود في الكأس بالفعل، جرّب جسماً آخر.')
      const float = obj.d > 0.92 ? (obj.d > 1 ? false : 'oil') : true
      const sink = obj.d > 1
      setDropped(prev => {
        const next = [...prev, { id: toolId, sink }]
        if (next.length >= 1) api.done('s4')
        if (next.length >= 3) api.done('s5')
        return next
      })
      api.use(toolId)
      if (sink) api.ok(`${obj.ar}: كثافته ${obj.d} جم/سم³ أكبر من كثافة الماء، لذلك غاص إلى القاع.`)
      else api.ok(`${obj.ar}: كثافته ${obj.d} جم/سم³ أقل من كثافة الماء، لذلك طفا على السطح.`)
      return
    }
    api.warn('اسحب الماء أو الزيت أو أحد أجسام الاختبار إلى الكأس.')
  }

  const oilTop = WATER_Y - OIL_H
  const floaters = dropped.filter(d => !d.sink)
  const sinkers = dropped.filter(d => d.sink)

  function objShape(id, x, y) {
    const o = OBJECTS[id]
    if (o.shape === 'nail') return <g transform={`translate(${x},${y})`}><rect x="-2.5" y="-14" width="5" height="22" rx="1" fill={o.color} /><rect x="-9" y="-18" width="18" height="5" rx="2" fill={o.color} /><path d={`M-2.5,8 L2.5,8 L0,14 z`} fill={o.color} /></g>
    if (o.shape === 'stone') return <path d={`M${x - 12},${y + 8} l4,-14 12,-4 10,8 -3,10 z`} fill={o.color} stroke="#7c766d" />
    if (o.shape === 'cube') return <g transform={`translate(${x},${y})`}><rect x="-12" y="-12" width="24" height="24" rx="2" fill={o.color} stroke="#9c6c33" /><path d="M-12,-12 l6,-6 h24 l-6,6" fill="#d6a469" stroke="#9c6c33" /></g>
    if (o.shape === 'ball') return <circle cx={x} cy={y} r="13" fill={o.color} stroke="#2b7d97" />
    return <g transform={`translate(${x},${y})`}><rect x="-14" y="-10" width="28" height="20" rx="3" fill={o.color} stroke="#c9ad55" /><circle cx="-5" cy="-2" r="1.6" fill="#fff8dd" /><circle cx="4" cy="3" r="1.6" fill="#fff8dd" /><circle cx="7" cy="-4" r="1.6" fill="#fff8dd" /></g>
  }

  return (
    <>
      <div className="stage" style={stage}>
        <svg viewBox="0 0 640 360" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <defs>
            <linearGradient id="wtr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe6f5" /><stop offset="1" stopColor="#8fd0e6" /></linearGradient>
            <linearGradient id="oilg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f5df8a" /><stop offset="1" stopColor="#e8c85c" /></linearGradient>
          </defs>
          <rect x="0" y="296" width="640" height="64" fill="#dfeaf1" /><rect x="0" y="296" width="640" height="4" fill="#c9dae4" />

          {/* beaker */}
          <g>
            <path d="M240 60 h160 v250 a18 18 0 0 1 -18 18 h-124 a18 18 0 0 1 -18 -18 z" fill="#f4fbfd" stroke="#8fb8c8" strokeWidth="3" />
            {water ? <path d={`M244 ${WATER_Y} h152 v74 a14 14 0 0 1 -14 14 h-124 a14 14 0 0 1 -14 -14 z`} fill="url(#wtr)" /> : null}
            {oil ? <rect x="244" y={oilTop} width="152" height={OIL_H} fill="url(#oilg)" /> : null}
            {water ? <line x1="244" y1={WATER_Y} x2="396" y2={WATER_Y} stroke="#5fb3cf" strokeWidth="1.5" /> : null}
            {oil ? <line x1="244" y1={oilTop} x2="396" y2={oilTop} stroke="#c9a83c" strokeWidth="1.5" /> : null}
            {[...Array(4)].map((_, i) => (
              <g key={i}><line x1="400" y1={110 + i * 50} x2="412" y2={110 + i * 50} stroke="#8fb8c8" strokeWidth="2" />
                <text x="418" y={114 + i * 50} fontSize="9" fill="#7c98a6">{(4 - i) * 100}</text></g>
            ))}
            {oil ? <text x="392" y={oilTop + 17} fontSize="11" fill="#8a6a1f">زيت (0.92)</text> : null}
            {water ? <text x="392" y={WATER_Y + 28} fontSize="11" fill="#2b6b80">ماء (1.00)</text> : null}

            {/* floating objects on the surface */}
            {floaters.map((d, i) => (
              <g key={d.id} style={{ transition: 'transform .8s ease' }}>
                {objShape(d.id, 296 + i * 52, oil ? oilTop - 10 : WATER_Y - 10)}
              </g>
            ))}
            {/* sunk objects at the bottom */}
            {sinkers.map((d, i) => (
              <g key={d.id} style={{ transition: 'transform .8s ease' }}>
                {objShape(d.id, 292 + i * 50, BOTTOM - 14)}
              </g>
            ))}
          </g>

          {/* result card */}
          {dropped.length ? (
            <g>
              <rect x="34" y="66" width="184" height={30 + dropped.length * 26} rx="10" fill="#ffffff" stroke="#d7e5ef" />
              <text x="126" y="88" textAnchor="middle" fontSize="12" fontWeight="700" fill="#25505f">النتيجة</text>
              {dropped.map((d, i) => (
                <text key={d.id} x="206" y={114 + i * 26} fontSize="11" fill={d.sink ? '#c2410c' : '#15803d'}>
                  {OBJECTS[d.id].ar} — {d.sink ? 'غاص' : 'طفا'}
                </text>
              ))}
            </g>
          ) : (
            <text x="126" y="104" textAnchor="middle" fontSize="12" fill="#7c98a6">اسحب جسماً إلى الكأس</text>
          )}
        </svg>

        <DropTarget id="beaker" onDrop={drop} style={{ left: '37%', top: '16%', width: '25%', height: '76%' }} hint="الكأس" />
      </div>
    </>
  )
}

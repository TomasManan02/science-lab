import React, { useEffect, useState } from 'react'
import { DropTarget } from '../lib/dnd.jsx'

const stage = { aspectRatio: '640 / 360' }
const P = { x: 320, y: 262 }
const L = 196
const rad = (d) => (d * Math.PI) / 180

export default function Reflection({ api, resetKey }) {
  const [placed, setPlaced] = useState({ mirror: false, light: false, protractor: false })
  const [angle, setAngle] = useState(30)
  const [readings, setReadings] = useState([])

  useEffect(() => { setPlaced({ mirror: false, light: false, protractor: false }); setAngle(30); setReadings([]) }, [resetKey])

  function drop(toolId) {
    if (toolId === 'mirror' || toolId === 'light' || toolId === 'protractor') {
      if (placed[toolId]) return api.warn('هذه الأداة موضوعة بالفعل.')
      if (toolId === 'light' && !placed.mirror) return api.warn('ضع المرآة أولاً حتى يكون للشعاع سطح يعكسه.')
      if (toolId === 'protractor' && !placed.mirror) return api.warn('ضع المرآة أولاً، ثم اضبط المنقلة عند نقطة السقوط.')
      setPlaced(p => ({ ...p, [toolId]: true }))
      if (toolId === 'mirror') { api.done('s1'); api.ok('المرآة المستوية في وضع رأسي، وسطحها العاكس في مواجهة الشعاع.') }
      if (toolId === 'light') { api.done('s2'); api.ok('مصدر الضوء أمام المرآة، جاهز لتوجيه الشعاع.') }
      if (toolId === 'protractor') { api.done('s3'); api.ok('المنقلة مضبوطة عند نقطة السقوط لقياس الزاويتين.') }
      return
    }
    api.warn('اسحب المرآة أو مصدر الضوء أو المنقلة إلى الحامل.')
  }

  function changeAngle(v) {
    setAngle(v)
    if (!placed.light) return
    api.done('s4')
    setReadings(prev => {
      const next = prev.filter(r => Math.abs(r - v) > 0.5)
      next.push(v)
      const sorted = next.slice(-3)
      if (sorted.length >= 3) api.done('s5')
      return sorted
    })
  }

  const a = rad(angle)
  const A = { x: P.x - L * Math.sin(a), y: P.y - L * Math.cos(a) }
  const B = { x: P.x + L * Math.sin(a), y: P.y - L * Math.cos(a) }
  const arc = (from, to, r = 62) => {
    const x1 = P.x + r * Math.sin(rad(from)), y1 = P.y - r * Math.cos(rad(from))
    const x2 = P.x + r * Math.sin(rad(to)), y2 = P.y - r * Math.cos(rad(to))
    return `M${P.x},${P.y} L${x1},${y1} A${r},${r} 0 0 1 ${x2},${y2} Z`
  }

  return (
    <>
      <div className="stage" style={stage}>
        <svg viewBox="0 0 640 360" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <defs>
            <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#f6c343" stopOpacity="0.95" /><stop offset="1" stopColor="#f59e0b" stopOpacity="0.5" /></linearGradient>
            <linearGradient id="beam2" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#f6c343" stopOpacity="0.95" /><stop offset="1" stopColor="#f59e0b" stopOpacity="0.5" /></linearGradient>
          </defs>
          <rect x="0" y="292" width="640" height="68" fill="#dfeaf1" /><rect x="0" y="292" width="640" height="4" fill="#c9dae4" />

          {/* mirror */}
          {placed.mirror ? (
            <g>
              <rect x="150" y="256" width="340" height="10" rx="3" fill="#bfe6f2" stroke="#5fa7bf" strokeWidth="2" />
              <rect x="150" y="266" width="340" height="8" fill="#59707d" />
              {[...Array(17)].map((_, i) => <line key={i} x1={158 + i * 20} y1="274" x2={150 + i * 20} y2="284" stroke="#8aa0ad" strokeWidth="2" />)}
              <text x="320" y="332" textAnchor="middle" fontSize="11" fill="#5b7b8c">مرآة مستوية</text>
            </g>
          ) : (
            <g><rect x="150" y="256" width="340" height="10" rx="3" fill="#eef4f7" stroke="#c3d5df" strokeDasharray="6 5" /><text x="320" y="286" textAnchor="middle" fontSize="11" fill="#9db6c3">مكان المرآة</text></g>
          )}

          {/* normal + protractor */}
          {placed.mirror ? (
            <g>
              <line x1={P.x} y1="70" x2={P.x} y2="256" stroke="#7c98a6" strokeWidth="2" strokeDasharray="7 6" />
              <text x={P.x + 8} y="80" fontSize="11" fill="#5b7b8c">العمود المقام</text>
            </g>
          ) : null}
          {placed.protractor && placed.mirror ? (
            <g opacity="0.75">
              <path d={`M${P.x - 90},${P.y} A90,90 0 0 1 ${P.x + 90},${P.y}`} fill="none" stroke="#9db6c3" strokeWidth="2" />
              {[...Array(13)].map((_, i) => {
                const deg = i * 15
                const r1 = 90, r2 = i % 3 === 0 ? 78 : 84
                return <line key={i} x1={P.x + r1 * Math.sin(rad(deg))} y1={P.y - r1 * Math.cos(rad(deg))} x2={P.x + r2 * Math.sin(rad(deg))} y2={P.y - r2 * Math.cos(rad(deg))} stroke="#9db6c3" strokeWidth="1.5" />
              })}
            </g>
          ) : null}

          {/* rays */}
          {placed.light ? (
            <g>
              <path d={`M${A.x},${A.y} L${P.x},${P.y}`} stroke="url(#beam)" strokeWidth="6" strokeLinecap="round" />
              <path d={`M${P.x},${P.y} L${B.x},${B.y}`} stroke="url(#beam2)" strokeWidth="6" strokeLinecap="round" />
              <path d={arc(0, angle, 58)} fill="rgba(14,116,144,.14)" />
              <path d={arc(360 - angle, 360, 58)} fill="rgba(21,128,61,.14)" />
              <text x={P.x - 66} y={P.y - 92} textAnchor="middle" fontSize="13" fontWeight="700" fill="#0e7490">i = {angle}°</text>
              <text x={P.x + 66} y={P.y - 92} textAnchor="middle" fontSize="13" fontWeight="700" fill="#15803d">r = {angle}°</text>

              {/* light source */}
              <g transform={`translate(${A.x},${A.y})`}>
                <circle r="14" fill="#2f4858" /><circle r="7" fill="#ffd75e" />
                <path d="M0 0 L34 34" stroke="#2f4858" strokeWidth="6" strokeLinecap="round" />
                <text y="-22" textAnchor="middle" fontSize="11" fill="#5b7b8c">مصدر الضوء</text>
              </g>
              {/* screen */}
              <g transform={`translate(${B.x},${B.y})`}>
                <rect x="-22" y="-26" width="44" height="30" rx="4" fill="#f7fbfd" stroke="#9db6c3" />
                <text y="-32" textAnchor="middle" fontSize="11" fill="#5b7b8c">حاجز الرصد</text>
              </g>
              <circle cx={P.x} cy={P.y} r="5" fill="#c2410c" />
            </g>
          ) : null}
        </svg>

        <DropTarget id="mirrorSlot" onDrop={drop} style={{ left: '22%', top: '68%', width: '55%', height: '14%' }} hint="مكان المرآة" />
        <DropTarget id="lightSlot" onDrop={drop} style={{ left: '8%', top: '18%', width: '22%', height: '26%' }} hint="مكان مصدر الضوء" />
        <DropTarget id="protSlot" onDrop={drop} style={{ left: '44%', top: '30%', width: '14%', height: '22%' }} hint="مكان المنقلة" />
      </div>

      <div className="panel">
        <div className="slider-row">
          <span style={{ fontWeight: 700, fontSize: '.85rem' }}>زاوية السقوط</span>
          <input className="range" type="range" min="10" max="80" value={angle} onChange={(e) => changeAngle(Number(e.target.value))} />
          <b className="num">{angle}°</b>
        </div>
        <div className="legend" style={{ marginTop: 8 }}>
          <span><i style={{ background: '#0e7490' }} />زاوية السقوط i</span>
          <span><i style={{ background: '#15803d' }} />زاوية الانعكاس r</span>
          <span>i = r دائماً</span>
        </div>
        {readings.length ? (
          <table className="table" style={{ marginTop: 10 }}>
            <thead><tr><th>المحاولة</th><th>زاوية السقوط i</th><th>زاوية الانعكاس r</th></tr></thead>
            <tbody>{readings.map((r, i) => <tr key={i}><td className="num">{i + 1}</td><td className="num">{r}°</td><td className="num">{r}°</td></tr>)}</tbody>
          </table>
        ) : null}
      </div>
    </>
  )
}

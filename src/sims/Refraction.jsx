import React, { useEffect, useState } from 'react'
import { DropTarget } from '../lib/dnd.jsx'

const stage = { aspectRatio: '640 / 360' }
const P = { x: 320, y: 200 }
const L1 = 176
const L2 = 150
const N2 = 1.33
const rad = (d) => (d * Math.PI) / 180
const deg = (r) => (r * 180) / Math.PI

export default function Refraction({ api, resetKey }) {
  const [placed, setPlaced] = useState({ water: false, light: false, protractor: false })
  const [angle, setAngle] = useState(30)
  const [readings, setReadings] = useState([])

  useEffect(() => { setPlaced({ water: false, light: false, protractor: false }); setAngle(30); setReadings([]) }, [resetKey])

  function drop(toolId) {
    if (toolId === 'water') {
      if (placed.water) return api.warn('الحوض مملوء بالماء بالفعل.')
      setPlaced(p => ({ ...p, water: true })); api.done('s1')
      api.ok('الحوض مملوء بالماء: الضوء سينتقل من الهواء (n=1.00) إلى الماء (n=1.33).')
      return
    }
    if (toolId === 'light') {
      if (!placed.water) return api.warn('املأ الحوض بالماء أولاً حتى نرى تغيّر مسار الشعاع عند السطح.')
      if (placed.light) return api.warn('مصدر الضوء مركّب بالفعل.')
      setPlaced(p => ({ ...p, light: true })); api.done('s2'); api.ok('مصدر الضوء موجّه إلى سطح الماء.')
      return
    }
    if (toolId === 'protractor') {
      if (!placed.light) return api.warn('ركّب مصدر الضوء أولاً، ثم اضبط المنقلة عند نقطة السقوط.')
      if (placed.protractor) return api.warn('المنقلة مضبوطة بالفعل.')
      setPlaced(p => ({ ...p, protractor: true })); api.done('s3'); api.ok('المنقلة تقيس زاوية السقوط في الهواء وزاوية الانكسار في الماء.')
      return
    }
    api.warn('اسحب الماء أو مصدر الضوء أو المنقلة.')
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

  const t1 = rad(angle)
  const t2 = Math.asin(Math.sin(t1) / N2)
  const A = { x: P.x - L1 * Math.sin(t1), y: P.y - L1 * Math.cos(t1) }
  const B = { x: P.x + L2 * Math.sin(t2), y: P.y + L2 * Math.cos(t2) }
  const reflEnd = { x: P.x + L1 * Math.sin(t1), y: P.y - L1 * Math.cos(t1) }
  const ang2 = Math.round(deg(t2) * 10) / 10

  return (
    <>
      <div className="stage" style={stage}>
        <svg viewBox="0 0 640 360" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <defs>
            <linearGradient id="beam3" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#f6c343" stopOpacity="0.95" /><stop offset="1" stopColor="#f59e0b" stopOpacity="0.55" /></linearGradient>
            <linearGradient id="wtr2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c8ebf7" stopOpacity="0.85" /><stop offset="1" stopColor="#8fd0e6" stopOpacity="0.95" /></linearGradient>
          </defs>
          <rect x="0" y="300" width="640" height="60" fill="#dfeaf1" /><rect x="0" y="300" width="640" height="4" fill="#c9dae4" />

          {/* container */}
          <path d="M140 200 h360 v110 a16 16 0 0 1 -16 16 h-328 a16 16 0 0 1 -16 -16 z" fill="#f4fbfd" stroke="#8fb8c8" strokeWidth="3" />
          {placed.water ? <path d="M144 202 h352 v104 a12 12 0 0 1 -12 12 h-328 a12 12 0 0 1 -12 -12 z" fill="url(#wtr2)" /> : null}
          <line x1="140" y1="200" x2="500" y2="200" stroke="#5fa7bf" strokeWidth="2.5" />
          <text x="500" y="196" fontSize="11" fill="#2b6b80">{placed.water ? 'سطح الماء' : 'حوض زجاجي فارغ'}</text>

          {/* normal */}
          <line x1={P.x} y1="60" x2={P.x} y2="330" stroke="#7c98a6" strokeWidth="2" strokeDasharray="7 6" />
          <text x={P.x + 8} y="72" fontSize="11" fill="#5b7b8c">العمود المقام</text>

          {placed.light ? (
            <g>
              <path d={`M${A.x},${A.y} L${P.x},${P.y}`} stroke="url(#beam3)" strokeWidth="6" strokeLinecap="round" />
              <path d={`M${P.x},${P.y} L${B.x},${B.y}`} stroke="url(#beam3)" strokeWidth="6" strokeLinecap="round" opacity="0.95" />
              <path d={`M${P.x},${P.y} L${reflEnd.x},${reflEnd.y}`} stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="6 6" opacity="0.5" />
              <text x={P.x - 62} y={P.y - 78} textAnchor="middle" fontSize="13" fontWeight="700" fill="#0e7490">i = {angle}°</text>
              <text x={P.x + 74} y={P.y + 112} textAnchor="middle" fontSize="13" fontWeight="700" fill="#b45309">r = {ang2}°</text>
              <g transform={`translate(${A.x},${A.y})`}>
                <circle r="14" fill="#2f4858" /><circle r="7" fill="#ffd75e" />
                <path d="M0 0 L30 30" stroke="#2f4858" strokeWidth="6" strokeLinecap="round" />
                <text y="-22" textAnchor="middle" fontSize="11" fill="#5b7b8c">مصدر الضوء</text>
              </g>
              <circle cx={P.x} cy={P.y} r="5" fill="#c2410c" />
              {placed.protractor ? (
                <g opacity="0.8">
                  <path d={`M${P.x - 80},${P.y} A80,80 0 0 1 ${P.x + 80},${P.y}`} fill="none" stroke="#9db6c3" strokeWidth="2" />
                  <path d={`M${P.x - 70},${P.y} A70,70 0 0 0 ${P.x + 70},${P.y}`} fill="none" stroke="#9db6c3" strokeWidth="2" />
                </g>
              ) : null}
            </g>
          ) : null}
        </svg>

        <DropTarget id="tankSlot" onDrop={drop} style={{ left: '21%', top: '54%', width: '57%', height: '38%' }} hint="الحوض الزجاجي" />
        <DropTarget id="lightSlot" onDrop={drop} style={{ left: '7%', top: '12%', width: '24%', height: '28%' }} hint="مكان مصدر الضوء" />
        <DropTarget id="protSlot" onDrop={drop} style={{ left: '43%', top: '32%', width: '14%', height: '22%' }} hint="مكان المنقلة" />
      </div>

      <div className="panel">
        <div className="slider-row">
          <span style={{ fontWeight: 700, fontSize: '.85rem' }}>زاوية السقوط</span>
          <input className="range" type="range" min="10" max="80" value={angle} onChange={(e) => changeAngle(Number(e.target.value))} />
          <b className="num">{angle}°</b>
        </div>
        <div className="legend" style={{ marginTop: 8 }}>
          <span>معامل انكسار الهواء <b className="num">1.00</b></span>
          <span>معامل انكسار الماء <b className="num">1.33</b></span>
          <span>الشعاع ينكسر مقترباً من العمود المقام</span>
        </div>
        {readings.length ? (
          <table className="table" style={{ marginTop: 10 }}>
            <thead><tr><th>المحاولة</th><th>زاوية السقوط i</th><th>زاوية الانكسار r</th><th>الفرق</th></tr></thead>
            <tbody>{readings.map((r, i) => {
              const rr = Math.round(deg(Math.asin(Math.sin(rad(r)) / N2)) * 10) / 10
              return <tr key={i}><td className="num">{i + 1}</td><td className="num">{r}°</td><td className="num">{rr}°</td><td className="num">{Math.round((r - rr) * 10) / 10}°</td></tr>
            })}</tbody>
          </table>
        ) : null}
      </div>
    </>
  )
}

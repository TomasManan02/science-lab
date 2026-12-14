import React, { useEffect, useState } from 'react'
import { DropTarget } from '../lib/dnd.jsx'

const stage = { aspectRatio: '640 / 360' }
const SAMPLES = {
  vinegar: { ar: 'خل', kind: 'حمض', ph: '2 – 3', color: '#e0505f', note: 'حمض ضعيف، يحوّل الكاشف إلى أحمر وردي.' },
  lemon: { ar: 'عصير ليمون', kind: 'حمض', ph: '2 – 3', color: '#e8697a', note: 'يحتوي حمض الستريك، فيظهر الكاشف أحمر وردياً.' },
  soda: { ar: 'محلول بيكربونات صوديوم', kind: 'قاعدة', ph: '8 – 9', color: '#2f8f83', note: 'قاعدة ضعيفة، فيظهر الكاشف أزرق مخضراً.' }
}
const POS = [{ x: 110 }, { x: 270 }, { x: 430 }]

export default function Cabbage({ api, resetKey }) {
  const [beakers, setBeakers] = useState([{ sample: null, indicator: false }, { sample: null, indicator: false }, { sample: null, indicator: false }])

  useEffect(() => { setBeakers([{ sample: null, indicator: false }, { sample: null, indicator: false }, { sample: null, indicator: false }]) }, [resetKey])

  const placed = beakers.filter(b => b.sample).length
  const withInd = beakers.filter(b => b.indicator).length

  useEffect(() => {
    if (placed === 3) api.done('s1')
    if (withInd === 3) { api.done('s2'); api.done('s3'); api.done('s4') }
  }, [placed, withInd])

  function drop(i, toolId) {
    const b = beakers[i]
    if (toolId === 'indicator') {
      if (!b.sample) return api.warn('ضع عينة في هذا الكأس أولاً، ثم أضف الكاشف.')
      if (b.indicator) return api.warn('أضفت الكاشف إلى هذا الكأس بالفعل.')
      const next = beakers.map((x, k) => k === i ? { ...x, indicator: true } : x)
      setBeakers(next)
      const smp = SAMPLES[b.sample]
      api.ok(`${smp.ar}: تحوّل لون الكاشف إلى ${smp.kind === 'حمض' ? 'الأحمر الوردي' : 'الأزرق المخضر'} (pH ${smp.ph}).`)
      return
    }
    if (SAMPLES[toolId]) {
      if (b.sample) return api.warn('هذا الكأس يحتوي عينة بالفعل. استخدم كأساً آخر.')
      if (beakers.some(x => x.sample === toolId)) return api.warn('هذه العينة موجودة في كأس آخر، ولا نكرّرها.')
      setBeakers(beakers.map((x, k) => k === i ? { ...x, sample: toolId } : x))
      api.ok(`وضعت ${SAMPLES[toolId].ar} في الكأس رقم ${i + 1}.`)
      return
    }
    api.warn('اسحب إحدى العينات أو مستخلص الكرنب الأحمر إلى كأس.')
  }

  return (
    <>
      <div className="stage" style={stage}>
        <svg viewBox="0 0 640 360" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <rect x="0" y="288" width="640" height="72" fill="#dfeaf1" /><rect x="0" y="288" width="640" height="4" fill="#c9dae4" />
          {beakers.map((b, i) => {
            const smp = b.sample ? SAMPLES[b.sample] : null
            const liquid = smp && b.indicator ? smp.color : (smp ? '#dbeef5' : null)
            return (
              <g key={i}>
                <path d={`M${POS[i].x - 60} 110 h120 v150 a16 16 0 0 1 -16 16 h-88 a16 16 0 0 1 -16 -16 z`} fill="#f4fbfd" stroke="#8fb8c8" strokeWidth="3" />
                {liquid ? <path d={`M${POS[i].x - 56} 190 h112 v70 a12 12 0 0 1 -12 12 h-88 a12 12 0 0 1 -12 -12 z`} fill={liquid} style={{ transition: 'fill .6s ease' }} /> : null}
                <text x={POS[i].x} y="102" textAnchor="middle" fontSize="12" fill="#5b7b8c">كأس {i + 1}</text>
                {smp ? <text x={POS[i].x} y="306" textAnchor="middle" fontSize="11" fontWeight="700" fill="#25505f">{smp.ar}</text> : <text x={POS[i].x} y="306" textAnchor="middle" fontSize="11" fill="#9db6c3">فارغ</text>}
                {b.indicator && smp ? (
                  <text x={POS[i].x} y="80" textAnchor="middle" fontSize="11" fontWeight="700" fill={smp.kind === 'حمض' ? '#b8364a' : '#1f6f66'}>
                    {smp.kind === 'حمض' ? 'حمضي' : 'قاعدي'} · pH {smp.ph}
                  </text>
                ) : null}
              </g>
            )
          })}
        </svg>
        {POS.map((p, i) => (
          <DropTarget key={i} id={'beaker' + i} onDrop={(t) => drop(i, t)}
            style={{ left: `${((p.x - 66) / 640) * 100}%`, top: '26%', width: '20.5%', height: '50%' }} hint={'كأس ' + (i + 1)} />
        ))}
      </div>

      {withInd === 3 ? (
        <div className="toast info" style={{ display: 'block' }}>
          <b>مقارنة النتائج:</b>
          <ul style={{ margin: '6px 0 0' }}>
            {beakers.map((b, i) => {
              const s = SAMPLES[b.sample]
              return <li key={i}>{s.ar}: لون الكاشف {s.kind === 'حمض' ? 'أحمر وردي' : 'أزرق مخضر'} ← محلول {s.kind}. {s.note}</li>
            })}
          </ul>
        </div>
      ) : null}
    </>
  )
}

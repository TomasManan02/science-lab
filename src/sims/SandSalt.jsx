import React, { useEffect, useState } from 'react'
import { DropTarget } from '../lib/dnd.jsx'

const stage = { aspectRatio: '640 / 360' }

export default function SandSalt({ api, resetKey }) {
  const [s, setS] = useState({ mixture: false, water: false, stirred: false, funnel: false, filtered: false, dish: false, evaporated: false })

  useEffect(() => { setS({ mixture: false, water: false, stirred: false, funnel: false, filtered: false, dish: false, evaporated: false }) }, [resetKey])

  function beakerDrop(toolId) {
    if (toolId === 'mixture') {
      if (s.mixture) return api.warn('المخلوط موجود في الكأس بالفعل.')
      setS(v => ({ ...v, mixture: true })); api.use('mixture'); api.done('s1'); api.ok('المخلوط (رمل + ملح) داخل الكأس.')
      return
    }
    if (toolId === 'water') {
      if (!s.mixture) return api.warn('ضع المخلوط في الكأس أولاً.')
      if (s.water) return api.warn('أضفت الماء بالفعل.')
      setS(v => ({ ...v, water: true })); api.use('water'); api.done('s2'); api.ok('أضفت الماء: الملح سيذوب، والرمل لن يذوب.')
      return
    }
    if (toolId === 'stirRod') {
      if (!s.water) return api.warn('أضف الماء قبل التقليب حتى يذوب الملح.')
      if (s.stirred) return api.warn('المخلوط مقلّب بالفعل.')
      setS(v => ({ ...v, stirred: true })); api.use('stirRod'); api.done('s3'); api.ok('الملح ذاب تماماً في الماء، والرمل باقٍ في القاع.')
      return
    }
    if (toolId === 'pour') {
      if (!s.funnel) return api.warn('ركّب القمع وورقة الترشيح أولاً.')
      if (!s.stirred) return api.warn('قلّب المخلوط حتى يذوب الملح قبل السكب.')
      if (s.filtered) return api.warn('سكبت المخلوط بالفعل.')
      setS(v => ({ ...v, filtered: true })); api.use('pour'); api.done('s5'); api.ok('الرمل بقي على ورقة الترشيح، والماء المالح مرّ إلى كأس الاستقبال.')
      return
    }
    if (toolId === 'evapDish') {
      if (!s.filtered) return api.warn('لا يوجد محلول راشح بعد. أكمل الترشيح أولاً.')
      setS(v => ({ ...v, dish: true })); api.use('evapDish'); api.done('s6'); api.ok('المحلول في طبق التبخير على الحمام المائي الآمن.')
      return
    }
    api.warn('هذه الأداة لا تُستخدم في هذه الخطوة.')
  }

  function standDrop(toolId) {
    if (toolId === 'funnel') {
      if (s.funnel) return api.warn('القمع مركّب بالفعل.')
      setS(v => ({ ...v, funnel: true })); api.use('funnel'); api.done('s4'); api.ok('القمع وورقة الترشيح جاهزان فوق كأس الاستقبال.')
      return
    }
    api.warn('ضع القمع وورقة الترشيح على الحامل.')
  }

  function evaporate() {
    if (!s.dish) return api.warn('ضع المحلول في طبق التبخير أولاً.')
    setS(v => ({ ...v, evaporated: true })); api.done('s7')
    api.ok('تبخر الماء بهدوء وظهرت بلورات الملح البيضاء. هذه هي المادة الصلبة الذائبة.')
  }

  const liquid = s.filtered ? 26 : (s.water ? 54 : 0)

  return (
    <>
      <div className="stage" style={stage}>
        <svg viewBox="0 0 640 360" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <rect x="0" y="296" width="640" height="64" fill="#dfeaf1" /><rect x="0" y="296" width="640" height="4" fill="#c9dae4" />

          {/* working beaker */}
          <g>
            <path d="M70 130 h110 v120 a14 14 0 0 1 -14 14 h-82 a14 14 0 0 1 -14 -14 z" fill="#eef8fc" stroke="#8fb8c8" strokeWidth="3" />
            <path d={`M74 ${236 - liquid} h102 v${liquid - 8} a10 10 0 0 1 -10 10 h-82 a10 10 0 0 1 -10 -10 z`} fill={s.filtered ? '#dff0f7' : '#e3eef5'} />
            {s.mixture && !s.water ? <path d="M80 246 h90 v8 h-90 z" fill="#c9a97a" /> : null}
            {s.mixture && s.water && !s.stirred ? <g>{[...Array(9)].map((_, i) => <circle key={i} cx={88 + i * 11} cy={244 - (i % 3) * 3} r="3" fill="#c9a97a" />)}</g> : null}
            {s.stirred ? <g opacity="0.9">{[...Array(6)].map((_, i) => <circle key={i} cx={92 + i * 15} cy={250} r="2.4" fill="#c9a97a" />)}</g> : null}
            <text x="100" y="120" textAnchor="middle" fontSize="12" fill="#5b7b8c">كأس زجاجي</text>
            {s.stirred ? <path d="M150 96 l26 128" stroke="#a9cfdd" strokeWidth="6" strokeLinecap="round" /> : null}
          </g>

          {/* stand + funnel + receiving beaker */}
          <g>
            <rect x="300" y="110" width="10" height="190" rx="4" fill="#59707d" />
            <rect x="270" y="292" width="80" height="10" rx="4" fill="#59707d" />
            <rect x="304" y="150" width="96" height="9" rx="4" fill="#59707d" />
            {s.funnel ? (
              <g>
                <path d="M330 160 h96 l-38 52 v34 h-20 v-34 z" fill="#eef8fc" stroke="#8fb8c8" strokeWidth="3" />
                <path d="M334 162 h88 l-34 46 h-20 z" fill="#f7fbfd" stroke="#cfdde5" strokeWidth="1" />
                {s.filtered ? <path d="M348 178 h60 l-24 30 h-12 z" fill="#c9a97a" opacity="0.95" /> : null}
                {s.filtered ? <path d="M368 246 q0 26 0 44" stroke="#bfe6f5" strokeWidth="4" strokeDasharray="5 6" /> : null}
              </g>
            ) : null}
            <g>
              <path d="M340 246 h84 v44 a12 12 0 0 1 -12 12 h-60 a12 12 0 0 1 -12 -12 z" fill="#eef8fc" stroke="#8fb8c8" strokeWidth="3" />
              {s.filtered ? <path d="M344 268 h76 v22 a10 10 0 0 1 -10 10 h-56 a10 10 0 0 1 -10 -10 z" fill="#d8eff8" /> : null}
              <text x="382" y="316" textAnchor="middle" fontSize="11" fill="#5b7b8c">كأس الاستقبال</text>
            </g>
          </g>

          {/* hot plate + evaporating dish */}
          <g>
            <rect x="470" y="250" width="150" height="46" rx="10" fill="#c7d6de" stroke="#a8bcc7" strokeWidth="2" />
            <rect x="486" y="262" width="118" height="8" rx="4" fill="#e9f4f8" />
            <text x="545" y="316" textAnchor="middle" fontSize="11" fill="#5b7b8c">حمام مائي آمن</text>
            {s.dish ? (
              <g>
                <path d="M492 216 h106 a10 10 0 0 1 -10 34 h-86 a10 10 0 0 1 -10 -34 z" fill="#f4fbfd" stroke="#8fb8c8" strokeWidth="3" />
                {s.evaporated ? (
                  <g>{[...Array(7)].map((_, i) => <rect key={i} x={502 + i * 13} y={236} width="7" height="7" fill="#ffffff" stroke="#cfdde5" transform={`rotate(45 ${505 + i * 13} 239)`} />)}</g>
                ) : (
                  <path d="M498 236 h94 v6 a8 8 0 0 1 -8 6 h-78 a8 8 0 0 1 -8 -6 z" fill="#d8eff8" />
                )}
                {s.evaporated ? <g stroke="#bfe6f5" strokeWidth="2" opacity="0.8"><path d="M520 214 q6 -14 0 -26" /><path d="M552 214 q6 -14 0 -26" /><path d="M584 214 q6 -14 0 -26" /></g> : null}
              </g>
            ) : null}
          </g>
        </svg>

        <DropTarget id="beaker" onDrop={beakerDrop} style={{ left: '10%', top: '34%', width: '19%', height: '42%' }} hint="الكأس الزجاجي" />
        <DropTarget id="stand" onDrop={standDrop} style={{ left: '50%', top: '40%', width: '18%', height: '26%' }} hint="الحامل والقمع" />
        <DropTarget id="hotplate" onDrop={beakerDrop} style={{ left: '73%', top: '56%', width: '24%', height: '26%' }} hint="الحمام المائي" />
      </div>

      <div className="panel" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <button className="btn sm" onClick={evaporate} disabled={!s.dish || s.evaporated}>ابدأ التبخير الآمن</button>
        <span className="muted" style={{ fontSize: '.8rem' }}>التبخير على حمام مائي هادئ وتحت إشراف المعلم، بلا لهب مكشوف.</span>
      </div>
    </>
  )
}

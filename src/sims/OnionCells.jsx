import React, { useEffect, useState } from 'react'
import { DropTarget, DraggableTool } from '../lib/dnd.jsx'

const stage = { aspectRatio: '640 / 360' }

export default function OnionCells({ api, resetKey }) {
  const [has, setHas] = useState({ slide: false, onion: false, water: false, cover: false })
  const [onMicro, setOnMicro] = useState(false)
  const [focus, setFocus] = useState(12)

  useEffect(() => {
    setHas({ slide: false, onion: false, water: false, cover: false })
    setOnMicro(false); setFocus(12)
  }, [resetKey])

  const sharp = onMicro && Math.abs(focus - 62) <= 8
  useEffect(() => { if (sharp) api.done('s6') }, [sharp])

  function benchDrop(toolId) {
    if (!has.slide) {
      if (toolId === 'slide') { setHas(h => ({ ...h, slide: true })); api.use('slide'); api.done('s1'); api.ok('وضعت الشريحة الزجاجية على طاولة العمل.') }
      else api.warn('ابدأ بوضع الشريحة الزجاجية النظيفة أولاً، ثم ضع العينة عليها.')
      return
    }
    if (!has.onion) {
      if (toolId === 'onion') { setHas(h => ({ ...h, onion: true })); api.use('onion'); api.done('s2'); api.ok('قطعة بشرة البصل في منتصف الشريحة.') }
      else if (toolId === 'water') api.warn('أضف الماء بعد وضع العينة، وليس قبلها.')
      else if (toolId === 'coverSlip') api.warn('لا تضع الساترة قبل العينة وقطرة الماء.')
      return
    }
    if (!has.water) {
      if (toolId === 'water') { setHas(h => ({ ...h, water: true })); api.use('water'); api.done('s3'); api.ok('أضفت قطرة ماء لتثبيت العينة ومنع جفافها.') }
      else if (toolId === 'coverSlip') api.warn('أضف قطرة الماء أولاً حتى لا تجف العينة تحت الساترة.')
      return
    }
    if (!has.cover) {
      if (toolId === 'coverSlip') { setHas(h => ({ ...h, cover: true })); api.use('coverSlip'); api.done('s4'); api.ok('الساترة نزلت بزاوية 45°، لا فقاعات هوائية.') }
      return
    }
  }

  function microDrop(toolId) {
    if (toolId === 'slideReady') {
      setOnMicro(true); api.done('s5'); api.ok('ثبّتت الشريحة على مسرح المجهر. اضبط البؤرة الآن.')
    } else api.warn('ضع الشريحة الجاهزة على مسرح المجهر.')
  }

  const blur = Math.min(9, Math.abs(focus - 62) / 6)

  return (
    <>
      <div className="stage" style={stage}>
        <svg viewBox="0 0 640 360" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <defs>
            <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#eaf7fb" /><stop offset="1" stopColor="#cfe9f2" />
            </linearGradient>
            <radialGradient id="fov" cx="50%" cy="50%" r="50%">
              <stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#f2fbfd" />
            </radialGradient>
            <clipPath id="fovclip"><circle cx="470" cy="150" r="100" /></clipPath>
          </defs>

          {/* bench top */}
          <rect x="0" y="292" width="640" height="68" fill="#dfeaf1" />
          <rect x="0" y="292" width="640" height="4" fill="#c9dae4" />

          {/* microscope */}
          <g transform="translate(60,20)">
            <rect x="60" y="250" width="130" height="16" rx="6" fill="#2f4858" />
            <path d="M120 250 L120 120" stroke="#2f4858" strokeWidth="16" strokeLinecap="round" />
            <path d="M120 120 q0 -30 40 -30" stroke="#2f4858" strokeWidth="14" fill="none" strokeLinecap="round" />
            <rect x="150" y="60" width="26" height="46" rx="6" fill="#40596b" />
            <rect x="146" y="52" width="34" height="12" rx="4" fill="#22323d" />
            <rect x="120" y="150" width="86" height="10" rx="4" fill="#40596b" />
            <rect x="140" y="160" width="46" height="6" rx="3" fill="#8fb3c4" />
            <circle cx="118" cy="196" r="14" fill="#40596b" /><circle cx="118" cy="196" r="7" fill="#8fb3c4" />
            {onMicro ? <rect x="128" y="154" width="42" height="6" rx="2" fill="#bfe6f2" stroke="#7fb8cc" /> : null}
            <text x="150" y="312" textAnchor="middle" fontSize="12" fill="#5b7b8c">مجهر ضوئي</text>
          </g>

          {/* field of view */}
          <g>
            <circle cx="470" cy="150" r="112" fill="#eef6fa" stroke="#9dc4d4" strokeWidth="6" />
            <circle cx="470" cy="150" r="104" fill="url(#fov)" />
            <g clipPath="url(#fovclip)" style={{ filter: `blur(${blur}px)`, opacity: onMicro ? 1 : 0.25 }}>
              {[...Array(4)].map((_, r) =>
                [...Array(5)].map((__, c) => {
                  const w = 46, h = 58, x = 400 + c * 34 + (r % 2 ? 16 : 0) - 4, y = 78 + r * 40
                  return (
                    <g key={r + '-' + c} opacity={sharp ? 1 : 0.9}>
                      <rect x={x} y={y} width={w} height={h} rx="8" fill="#d7efd9" stroke="#4c8a5a" strokeWidth="3" />
                      <rect x={x + 4} y={y + 4} width={w - 8} height={h - 8} rx="6" fill="none" stroke="#8fc79a" strokeWidth="1.5" />
                      <circle cx={x + w / 2} cy={y + h / 2 - 6} r="5" fill="#7a4b8f" opacity="0.85" />
                      <ellipse cx={x + w / 2} cy={y + h / 2 + 12} rx="12" ry="9" fill="#c8e7f5" opacity="0.9" />
                    </g>
                  )
                })
              )}
            </g>
            {!onMicro ? <text x="470" y="156" textAnchor="middle" fontSize="13" fill="#7c98a6">ضع الشريحة الجاهزة على مسرح المجهر</text> : null}
            {onMicro && !sharp ? <text x="470" y="316" textAnchor="middle" fontSize="12" fill="#8a6a1f">الصورة غير واضحة… اضبط المسمار الضابط</text> : null}
            {sharp ? (
              <g fontSize="11" fill="#25505f">
                <path d="M404 96 L344 62" stroke="#25505f" strokeWidth="1" /><text x="340" y="58" fontSize="11">جدار خلوي</text>
                <path d="M410 128 L344 126" stroke="#25505f" strokeWidth="1" /><text x="340" y="130" fontSize="11">نواة</text>
                <path d="M414 178 L344 196" stroke="#25505f" strokeWidth="1" /><text x="340" y="200" fontSize="11">فجوة عصارية</text>
                <path d="M470 240 L470 268" stroke="#25505f" strokeWidth="1" /><text x="470" y="282" textAnchor="middle" fontSize="11">سيتوبلازم</text>
              </g>
            ) : null}
          </g>

          {/* bench slide area */}
          {has.slide ? (
            <g>
              <rect x="250" y="272" width="120" height="34" rx="4" fill="url(#glass)" stroke="#8fb8c8" />
              {has.onion ? <rect x="288" y="284" width="44" height="12" rx="2" fill="#c9a7d8" opacity="0.85" /> : null}
              {has.water ? <circle cx="310" cy="290" r="13" fill="#bfe6f5" opacity="0.75" /> : null}
              {has.cover ? <rect x="284" y="280" width="52" height="18" rx="2" fill="#e8f7fc" opacity="0.7" stroke="#a9cfdd" /> : null}
            </g>
          ) : (
            <text x="310" y="292" textAnchor="middle" fontSize="12" fill="#8aa7b5">طاولة العمل</text>
          )}
        </svg>

        <DropTarget id="bench" onDrop={benchDrop} style={{ left: '34%', top: '68%', width: '28%', height: '24%' }} hint="طاولة العمل" />
        <DropTarget id="micro" onDrop={microDrop} style={{ left: '12%', top: '38%', width: '20%', height: '18%' }} hint="مسرح المجهر" />
      </div>

      {has.cover ? (
        <div className="tray" style={{ alignItems: 'center' }}>
          <span className="muted" style={{ fontSize: '.82rem', fontWeight: 700 }}>الشريحة جاهزة:</span>
          <DraggableTool tool={{ id: 'slideReady', ar: 'الشريحة الجاهزة' }} disabled={onMicro}>
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="9" width="18" height="6" rx="1" /><rect x="9" y="11" width="6" height="2" /></svg>
            الشريحة الجاهزة
          </DraggableTool>
        </div>
      ) : null}

      <div className="panel" style={{ marginTop: 0 }}>
        <div className="slider-row">
          <span style={{ fontWeight: 700, fontSize: '.85rem' }}>مسمار الضبط البؤري</span>
          <input className="range" type="range" min="0" max="100" value={focus}
            onChange={(e) => { setFocus(Number(e.target.value)); api.info('تحرك المسمار… راقب وضوح الخلايا.'); }} />
          <b className="num">{focus}</b>
        </div>
      </div>
    </>
  )
}

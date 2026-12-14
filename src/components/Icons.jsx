import React from 'react'

const P = {
  beaker: <><path d="M7 3h10M8 3v13a4 4 0 0 0 8 0V3" /><path d="M8 11h8" /></>,
  tube: <><path d="M9 3h6M10 3v13a2 2 0 0 0 4 0V3" /><path d="M10 14h4" /></>,
  rack: <><path d="M4 8h16v3H4z" /><path d="M5 11v9M19 11v9" /><path d="M8 8v5M12 8v5M16 8v5" /></>,
  flask: <><path d="M10 3h4M11 3v5L5 18a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3L13 8V3" /></>,
  cylinder: <><path d="M9 3h6M9 3v16a3 2 0 0 0 6 0V3" /><path d="M9 8h3M9 11h3M9 14h3" /></>,
  dropper: <><path d="M15 3l6 6-3 3-6-6z" /><path d="M12 6L6 12v5h5l6-6" /></>,
  pipette: <><path d="M12 3v12" /><path d="M10 15h4l-2 6z" /><path d="M9 5h6" /></>,
  funnel: <><path d="M4 4h16l-6 8v8h-4v-8z" /></>,
  paper: <><path d="M6 3h9l3 3v15H6z" /><path d="M9 9h6M9 13h6M9 17h4" /></>,
  petri: <><ellipse cx="12" cy="9" rx="8" ry="3" /><path d="M4 9v5c0 1.7 3.6 3 8 3s8-1.3 8-3V9" /></>,
  watchglass: <><path d="M4 13a8 5 0 0 0 16 0" /><path d="M3 13h18" /></>,
  rod: <><path d="M5 19L19 5" /><circle cx="5" cy="19" r="1.5" /><circle cx="19" cy="5" r="1.5" /></>,
  dish: <><path d="M4 12h16a8 6 0 0 1-16 0z" /><path d="M9 12V9" /></>,
  balance: <><rect x="4" y="5" width="16" height="11" rx="2" /><path d="M8 20h8M12 16v4" /><path d="M8 9h8" /></>,
  thermometer: <><path d="M12 4a2 2 0 0 0-2 2v8.5a4 4 0 1 0 4 0V6a2 2 0 0 0-2-2z" /><path d="M12 10v5" /></>,
  ruler: <><rect x="2" y="8" width="20" height="8" rx="1.5" /><path d="M7 8v3M11 8v4M15 8v3M19 8v4" /></>,
  stopwatch: <><circle cx="12" cy="13" r="7" /><path d="M12 13V9M10 3h4M12 3v3" /></>,
  magnifier: <><circle cx="11" cy="11" r="6" /><path d="M15.5 15.5L21 21" /></>,
  microscope: <><path d="M10 3h4l-1 6h-2z" /><path d="M8 9h6v4H8z" /><path d="M6 20h13" /><path d="M10 13v4h4v-4" /><path d="M12 20v-3" /></>,
  slide: <><rect x="3" y="9" width="18" height="6" rx="1" /><rect x="9" y="11" width="6" height="2" /></>,
  coverslip: <><rect x="5" y="10" width="14" height="4" rx="0.7" transform="rotate(-12 12 12)" /></>,
  phmeter: <><rect x="6" y="3" width="12" height="10" rx="2" /><path d="M12 13v7" /><path d="M9 6h6" /></>,
  battery: <><rect x="3" y="8" width="15" height="8" rx="2" /><path d="M18 11h3v2h-3" /><path d="M6 10v4" /><path d="M9 12h3" /></>,
  wire: <><path d="M3 16c3 0 3-8 6-8s3 8 6 8 3-8 6-8" /><circle cx="3" cy="16" r="1" /><circle cx="21" cy="8" r="1" /></>,
  bulb: <><circle cx="12" cy="9" r="5" /><path d="M9 14h6M10 17h4M10 20h4" /></>,
  switch: <><path d="M3 16h5" /><path d="M16 16h5" /><circle cx="8" cy="16" r="1.3" /><circle cx="16" cy="16" r="1.3" /><path d="M9 15l5-5" /></>,
  magnet: <><path d="M7 4v8a5 5 0 0 0 10 0V4" /><path d="M7 4h4v8M17 4h-4v8" /></>,
  compass: <><circle cx="12" cy="12" r="8" /><path d="M12 4v3M12 17v3" /><path d="M9 15l2-5 4 2z" /></>,
  circuit: <><circle cx="6" cy="12" r="2" /><circle cx="18" cy="12" r="2" /><path d="M8 12h8" /><path d="M12 5v3M12 16v3" /></>,
  mirror: <><path d="M12 3v18" /><path d="M12 5l-3 2M12 9l-3 2M12 13l-3 2M12 17l-3 2" /><path d="M9 5v14" /></>,
  protractor: <><path d="M3 16a9 9 0 0 1 18 0z" /><path d="M3 16h18" /><path d="M12 16V9" /></>,
  prism: <><path d="M12 4l8 14H4z" /><path d="M8 14h8" /></>,
  lens: <><path d="M10 4c4 3 4 13 0 16" /><path d="M14 4c-4 3-4 13 0 16" /></>,
  lamp: <><circle cx="12" cy="10" r="4" /><path d="M12 2v2M5 5l1.5 1.5M19 5l-1.5 1.5M3 14h2M19 14h2" /><path d="M9 20h6" /></>,
  container: <><path d="M4 6h16v13H4z" /><path d="M4 11c4 2 12 2 16 0" /></>,
  screen: <><rect x="3" y="4" width="18" height="12" rx="1.5" /><path d="M12 16v4M8 20h8" /></>,
  pulley: <><circle cx="12" cy="8" r="4" /><path d="M12 4V2M8 8H4M20 8h-4" /><path d="M12 12v9" /></>,
  incline: <><path d="M3 19h18" /><path d="M3 19L17 8" /><path d="M17 8v11" /></>,
  spring: <><path d="M12 3c4 2-4 4 0 6s-4 4 0 6" /><path d="M9 15h6v5H9z" /></>,
  hotplate: <><rect x="3" y="10" width="18" height="8" rx="2" /><path d="M7 14h10" /><path d="M9 6c0-2 6-2 6 0" /></>,
  goggles: <><path d="M3 10h18v2a4 4 0 0 1-4 4h-1a3 3 0 0 1-3-2.5 3 3 0 0 0-3 0A3 3 0 0 1 7 16H6a3 3 0 0 1-3-3z" /></>,
  gloves: <><path d="M8 12V6a1.5 1.5 0 0 1 3 0v5" /><path d="M11 11V4.5a1.5 1.5 0 0 1 3 0V11" /><path d="M14 11V6a1.5 1.5 0 0 1 3 0v9a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5v-4" /></>,
  coat: <><path d="M9 3l3 2 3-2 4 3-2 4v11H7V10L5 6z" /><path d="M12 5v16" /></>,
  firstaid: <><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M12 10v6M9 13h6" /></>,
  waste: <><path d="M6 8h12l-1 12H7z" /><path d="M9 8V5h6v3" /><path d="M10 12v5M14 12v5" /></>,
  onion: <><path d="M12 3c5 3 6 8 4 12s-8 5-8 0S7 6 12 3z" /><path d="M12 6v12" /></>,
  water: <><path d="M12 3s6 6.5 6 10a6 6 0 0 1-12 0c0-3.5 6-10 6-10z" /></>,
  oil: <><path d="M9 3h6l-1 4h-4z" /><path d="M8 7h8v13H8z" /><path d="M10 11h4M10 15h4" /></>,
  mixture: <><path d="M4 15h16v4H4z" /><path d="M6 11h2M10 9h2M14 11h2M17 8h2" /></>,
  pour: <><path d="M4 6h7l-1 8H5z" /><path d="M11 10l6 3" /><path d="M16 15c0 2 3 2 3 0" /></>,
  nail: <><path d="M9 3h6l-1 4v12l-2 2-2-2V7z" /></>,
  stone: <><path d="M4 16l3-8 7-3 6 6-2 7H6z" /></>,
  wood: <><rect x="4" y="7" width="16" height="10" rx="1" /><path d="M8 7v10M12 7v10M16 7v10" /></>,
  ball: <><circle cx="12" cy="12" r="8" /><path d="M6 8a8 8 0 0 1 12 8" /></>,
  foam: <><rect x="4" y="6" width="16" height="12" rx="2" /><circle cx="9" cy="11" r="1" /><circle cx="14" cy="10" r="1" /><circle cx="12" cy="15" r="1" /></>,
  vinegar: <><path d="M9 3h6l-1 4h-4z" /><path d="M8 7h8v13H8z" /><path d="M10 12h4" /></>,
  lemon: <><circle cx="12" cy="13" r="7" /><path d="M12 6c1-2 3-2 4-1" /></>,
  soda: <><path d="M10 3h4l-1 4h-2z" /><path d="M8 7h8v13H8z" /><path d="M10 11h4M10 15h4" /></>,
  cabbage: <><circle cx="12" cy="13" r="7" /><path d="M12 6c-3 3-3 8 0 14M12 6c3 3 3 8 0 14" /></>,
  flask2: <><path d="M10 3h4M11 3v5L5 18a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3L13 8V3" /></>,
  drop: <><path d="M12 3s6 6.5 6 10a6 6 0 0 1-12 0c0-3.5 6-10 6-10z" /></>,
  flame: <><path d="M12 3c4 5 6 7 6 10a6 6 0 0 1-12 0c0-3 2-5 6-10z" /><path d="M12 11c1 1 2 2 2 3a2 2 0 1 1-4 0c0-1 1-2 2-3z" /></>,
  atom: <><circle cx="12" cy="12" r="2" /><ellipse cx="12" cy="12" rx="9" ry="4" /><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(60 12 12)" /><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-60 12 12)" /></>,
  chart: <><path d="M4 20V4M4 20h16" /><path d="M8 16v-5M12 16V8M16 16v-8" /></>,
  book: <><path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z" /><path d="M8 3v18" /></>,
  shield: <><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></>,
  quiz: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 1 1 3.6 2.3c-.8.5-1.1 1-1.1 2" /><circle cx="12" cy="17" r="0.9" /></>,
  trophy: <><path d="M7 4h10v5a5 5 0 0 1-10 0z" /><path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3" /><path d="M10 19h4M12 14v5" /></>,
  flaskOut: <><path d="M9 3h6M10 3v6L5 19h14L14 9V3" /></>
}

export default function ToolIcon({ name, className = '', size = 24 }) {
  const body = P[name] || P.beaker
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className}
      fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" focusable="false">
      {body}
    </svg>
  )
}

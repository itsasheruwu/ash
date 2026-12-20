import type { Page } from '../data/notebook'

function Candle() {
  return (
    <g stroke="#884d30">
      <circle cx="54" cy="24" r="22" fill="#ffcf674a" stroke="none" />
      <path d="M31 31l-9 3m13-13-10-2m16-6-5-7m32 9 7-7m-1 15 12-1m-13 9 6 3" stroke="#d68d3a" />
      <path d="M18 78q39-2 73-1M36 81h22" opacity=".55" />
      <path d="M76 60c14-25 30 4 0 9l-5-1c28-6 15-20 7-5" fill="#e9b058" />
      <path d="M27 61q7 12 19 12l-4 4h24l-4-4q14-2 19-12" fill="#d28d48" />
      <ellipse cx="54" cy="61" rx="27" ry="5" fill="#ffe5a6" />
      <path d="M41 34v26q13 5 26 0V34Z" fill="#ffdc9d" />
      <path d="M41 34q7-5 26 0v9q-3 5-5-1v-3q-4-3-5 1v11q-3 6-5 0v-6q-1-4-4-3-8 3-7-8Z" fill="#ffffe6" />
      <path d="M55 30C39 26 57 12 54 6c5 6 15 21 1 24Z" fill="#ffa936" />
      <path d="M54 29q-6-2 2-12 5 12-2 12Z" fill="#fffcd5" stroke="none" />
      <path d="M53 35q3-5 0-9m-6 9q7 2 14 0M35 67l7 3" />
    </g>
  )
}

function BatPendant() {
  return (
    <svg className="reflection-art" viewBox="0 0 180 104" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Draw the wings around the clasp, with the ribs picked out in the paper color. */}
      {[1, -1].map(side => (
        <g key={side} transform={`translate(90 0) scale(${side} 1)`}>
          <path fill="#2c1c31" d="M-4 39Q-20 32-27 14l-1-6-3 6C-47 10-65 13-83 26q22-3 28 14 17-6 22 9 12-5 21 6l9-6Z" />
          <path stroke="#ebb5bf" strokeWidth="1.1" d="M-7 44Q-25 30-29 16q-22-5-44 7m18 13q2-13 26-20-9 10-5 28m5-28q-2 18 14 33" />
          <path d="M-44 46q2 16 25 10m-25-10q7 21 38 13" strokeWidth="1.8" strokeDasharray=".6 3.4" />
          <path d="M-56 53q0 10-6 11 6 1 6 10 1-9 7-10-7-1-7-11Z" fill="#fff3e1" strokeWidth="1.2" />
        </g>
      ))}
      <path d="M80 26l7 6h6l7-6-2 14q3 8-8 16-11-8-8-16Z" fill="#2c1c31" />
      <path d="m84 37 3 2m9-2-3 2" stroke="#f8d0c7" />
      <circle cx="90" cy="56" r="3.5" fill="#c9bbcc" />
      <path fill="var(--pendant-silver, #eee5df)" strokeWidth="2" d="m90 58 4 5-2 6h8l4-3 5 6-5 5-4-3h-8l2 18-4 9-4-9 2-18h-8l-4 3-5-5 5-6 4 3h8l-2-6Z" />
      <path d="M90 63v31M76 72h28" strokeWidth="1" />
      <path fill="#ac254f" d="m90 65 5 7-5 7-5-7Z" />
      <path d="M62 2v8m-4-4h8m64 37v6m-3-3h6M41 76v5m-2-3h4m102-34v5m-2-2h4" />
    </svg>
  )
}

function Mirror() {
  return (
    <g stroke="#564378">
      <g transform="rotate(29 55 43)">
        <path d="M51 51q4 8 0 24c-4 10 12 10 8 0q-4-16 0-24" fill="#efabbb" />
        <ellipse cx="55" cy="31" rx="22" ry="26" fill="#ffd5cd" />
        <ellipse cx="55" cy="31" rx="18" ry="22" fill="#c4d8f3" />
        <path d="M44 30 56 17M45 40l19-21m-9 18 6-7" stroke="#fff" strokeWidth="3" />
        <path d="M48 6q-1-6 5-3l2-3 3 3q6-3 4 3l-7 4Zm0 50q0-6 7-1 7-5 7 1l-7 5Z" fill="#ed9fb1" />
        <path d="M54 74h2m-2-11h2" />
      </g>
      <path d="M24 12q0 12 9 13-9 0-9 13-1-13-10-13 10-1 10-13Zm62 41q0 9 7 10-7 0-7 10-1-10-8-10 8-1 8-10Z" fill="#fff3d5" />
      <path d="M29 46v6m-3-3h6m57-39v8m-4-4h8M69 67v4m-2-2h4" />
    </g>
  )
}

function Paths() {
  return (
    <g stroke="#81473a">
      <circle cx="55" cy="29" r="13" fill="#fa9560" />
      <path d="M55 9V3m-12 9-4-6m28 6 4-6m-34 14-7-4m43 4 7-4" />
      <path d="m6 42 22-19 21 17 24-19 31 23" fill="#dd9778" />
      <path d="m18 32 10-9 9 8-6-1-3 3-3-3Zm43-1 12-10 12 9-9-2-4 4-4-4Z" fill="#fff1d5" />
      <path d="M3 46q26-16 57-2 24-10 47 3M8 51q18-8 34-4m29 2q13-6 29 0M5 60l9-2m80 3 9 1" />
      <path d="M32 77Q65 62 40 58T29 41Q18 50 42 53l13 2c17-12 39-5 28-14 22 11-31 9-15 26l11 10" fill="#fff1d5" />
      <path d="M55 75q15-16-8-19M55 58q6-6 16-8" strokeDasharray="4 5" />
      <path d="M10 72h15m61 2h12M20 68l-5-4m5 4 2-6m66 2 3-4m-3 4-2-6" />
    </g>
  )
}

const illustrations = { lined: Candle, lilac: Mirror, grid: Paths }

export default function ReflectionArt({ paper }: { paper: Page['paper'] }) {
  if (paper === 'night') return <BatPendant />
  const Art = illustrations[paper]
  return (
    <svg className="reflection-art" viewBox="0 0 110 86" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <Art />
    </svg>
  )
}

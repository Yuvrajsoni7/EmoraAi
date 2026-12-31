import type { CSSProperties } from "react";

const heart = "M180 279 C157 261 66 199 66 132 C66 71 144 57 180 119 C216 57 294 71 294 132 C294 199 203 261 180 279Z";

export function TourArtwork({ step }: { step: number }) {
  return <svg className="tour-illustration" viewBox="0 0 360 360" aria-hidden="true">
    <defs>
      <linearGradient id="tour-glass" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#ffe0e9" /><stop offset=".25" stopColor="#f28fbe" />
        <stop offset=".58" stopColor="#a15fc0" /><stop offset="1" stopColor="#562f83" />
      </linearGradient>
      <radialGradient id="tour-pearl" cx="30%" cy="23%" r="78%">
        <stop stopColor="#fff5e9" /><stop offset=".24" stopColor="#ffc0db" />
        <stop offset=".65" stopColor="#d470b2" /><stop offset="1" stopColor="#75478d" />
      </radialGradient>
      <filter id="tour-bloom" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="9" />
      </filter>
    </defs>
    <g className="illustration-orbits" fill="none" stroke="#e79fcf">
      <ellipse cx="180" cy="180" rx="151" ry="89" transform="rotate(-26 180 180)" opacity=".36" />
      <ellipse cx="180" cy="180" rx="157" ry="102" transform="rotate(-26 180 180)" strokeDasharray="2 7" opacity=".22" />
      <circle cx="180" cy="180" r="128" opacity=".13" />
    </g>
    <g className="illustration-stars" fill="#ffd0e6">
      <path d="M49 92 l2 7 7 2 -7 2 -2 7 -2-7 -7-2 7-2Z" />
      <path d="M299 250 l2 6 6 2 -6 2 -2 6 -2-6 -6-2 6-2Z" />
      <circle cx="286" cy="82" r="2.5" /><circle cx="68" cy="250" r="2" /><circle cx="247" cy="308" r="2" />
    </g>
    <g className="illustration-object">
      {step === 0 && <>
        <path d={heart} fill="#f485c7" opacity=".48" filter="url(#tour-bloom)" />
        <path d={heart} transform="translate(0 7)" fill="#65396f" stroke="#bb78a7" strokeWidth="2" />
        <path d={heart} fill="url(#tour-glass)" stroke="#ffc0db" strokeWidth="2" />
        <path d="M78 143 C80 87 143 73 164 116 C129 93 97 109 78 143Z" fill="#ffe5ee" opacity=".65" />
        <path d="M195 121 C226 76 274 91 286 135 C262 105 225 104 195 121Z" fill="#ffe2ed" opacity=".38" />
        <path d="M87 166 Q118 230 180 266 Q240 227 275 167" fill="none" stroke="#ffb8dc" strokeWidth="2" opacity=".6" />
      </>}
      {step === 1 && <>
        {[0, 1, 2, 3].map(i => <g key={i} transform={"translate(0 " + i*24 + ")"}>
          <path d="M57 141 L180 73 L303 141 L180 209Z" transform="translate(0 5)" fill="#563065" stroke="#9a619e" />
          <path d="M57 141 L180 73 L303 141 L180 209Z" fill="url(#tour-glass)" fillOpacity={.9-i*.12} stroke="#f3b3df" strokeOpacity={1-i*.12} />
          <path d="M90 142 L180 94 L269 142 L180 190Z" fill="none" stroke="#ffdbec" opacity=".45" />
        </g>)}
      </>}
      {step === 2 && <>
        <path d="M69 211 L114 111 L203 79 L281 145 L263 238 L166 275 L69 211 L164 173 L114 111 M164 173 L203 79 M164 173 L281 145 M164 173 L263 238 M164 173 L166 275"
          fill="none" stroke="#e4a5d4" strokeWidth="2" />
        {[[69,211],[114,111],[203,79],[281,145],[263,238],[166,275],[164,173]].map(([x,y],i) =>
          <circle key={x} cx={x} cy={y} r={i===6?19:11} fill="url(#tour-pearl)" stroke="#ffcee4" />)}
      </>}
      {step === 3 && <>
        <path d="M64 182 C64 110 119 103 180 182 C241 261 296 254 296 182 C296 110 241 103 180 182 C119 261 64 254 64 182Z"
          fill="none" stroke="#e485cb" strokeWidth="28" opacity=".48" filter="url(#tour-bloom)" />
        <path d="M64 182 C64 110 119 103 180 182 C241 261 296 254 296 182 C296 110 241 103 180 182 C119 261 64 254 64 182Z"
          fill="none" stroke="#633b84" strokeWidth="23" transform="translate(0 7)" />
        <path d="M64 182 C64 110 119 103 180 182 C241 261 296 254 296 182 C296 110 241 103 180 182 C119 261 64 254 64 182Z"
          fill="none" stroke="url(#tour-glass)" strokeWidth="21" />
        <path d="M64 179 C64 110 119 103 180 179 C241 258 296 251 296 179" fill="none" stroke="#ffd2e7" strokeWidth="3" opacity=".8" />
      </>}
    </g>
  </svg>;
}

export function EntranceScene() {
  return <div className="entrance-scene" aria-hidden="true">
    <div className="entrance-bloom" />
    <div className="entrance-stars">{Array.from({length: 36}, (_, i) =>
      <i key={i} style={{"--star-x": ((i*37+11)%100) + "%", "--star-y": ((i*61+7)%100) + "%",
        "--star-delay": ((i%9)*-.13) + "s"} as CSSProperties} />)}</div>
    <div className="entrance-depth">
      {Array.from({length: 15}, (_, i) => <svg key={i} className="entrance-layer" viewBox="0 0 360 360"
        style={{"--layer": i} as CSSProperties}><path d={heart} /></svg>)}
    </div>
    <div className="entrance-center"><svg viewBox="0 0 360 360"><path d={heart} /></svg></div>
  </div>;
}

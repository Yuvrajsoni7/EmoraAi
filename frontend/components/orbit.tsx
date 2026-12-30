// Project a latitude/longitude sphere into a lightweight SVG.
function project(latitude: number, longitude: number): [number, number, number] {
  const x = Math.cos(latitude) * Math.cos(longitude)
  const y = Math.sin(latitude)
  const z = Math.cos(latitude) * Math.sin(longitude)
  const tilt = 0.32
  const py = y * Math.cos(tilt) - z * Math.sin(tilt)
  const depth = y * Math.sin(tilt) + z * Math.cos(tilt)
  return [180 + x * 87, 125 - py * 87, depth]
}

function line(points: [number, number, number][]) {
  return points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ")
}

const latitudes = Array.from({ length: 25 }, (_, i) => {
  const lat = -Math.PI / 2 + (i + 1) * Math.PI / 26
  return line(Array.from({ length: 101 }, (_, j) => project(lat, j * Math.PI * 2 / 100)))
})
const longitudes = Array.from({ length: 38 }, (_, i) =>
  line(Array.from({ length: 61 }, (_, j) => project(-Math.PI / 2 + j * Math.PI / 60, i * Math.PI * 2 / 38))))

export function Orbit() {
  return <svg className="orbit" viewBox="0 0 360 250" aria-hidden="true">
    <defs>
      <radialGradient id="sphere-halo">
        <stop offset="0%" stopColor="#a586ff" stopOpacity=".34" />
        <stop offset="55%" stopColor="#6945e8" stopOpacity=".15" />
        <stop offset="100%" stopColor="#5935c8" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="sphere-wire" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#f0e8ff" />
        <stop offset="38%" stopColor="#b49aff" />
        <stop offset="75%" stopColor="#7552ee" />
        <stop offset="100%" stopColor="#d5c4ff" />
      </linearGradient>
      <filter id="sphere-glow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="2.2" />
      </filter>
      <radialGradient id="sphere-fill" cx="35%" cy="25%">
        <stop offset="0%" stopColor="#45316c" stopOpacity=".65" />
        <stop offset="100%" stopColor="#0c0917" stopOpacity=".9" />
      </radialGradient>
    </defs>
    <ellipse cx="180" cy="125" rx="175" ry="123" fill="url(#sphere-halo)" />
    <g className="orbit-rings" fill="none" stroke="#ac94ff">
      <ellipse cx="180" cy="125" rx="137" ry="41" transform="rotate(-18 180 125)" opacity=".48" />
      <ellipse cx="180" cy="125" rx="146" ry="50" transform="rotate(17 180 125)" opacity=".22" strokeDasharray="2 5" />
    </g>
    <circle cx="180" cy="125" r="86" fill="url(#sphere-fill)" />
    <g className="sphere-grid" fill="none" stroke="url(#sphere-wire)">
      <g opacity=".28" filter="url(#sphere-glow)" strokeWidth="1.8">
        {latitudes.filter((_, i) => i % 4 === 0).map((d, i) => <path key={i} d={d} />)}
      </g>
      {latitudes.map((d, i) => <path key={i} d={d} strokeWidth=".65" opacity=".65" />)}
      {longitudes.map((d, i) => <path key={i} d={d} strokeWidth=".55" opacity=".48" />)}
    </g>
    <g className="orbit-sparks" fill="#e6dcff">
      <circle cx="55" cy="150" r="2.3" /><circle cx="294" cy="82" r="1.9" />
      <circle cx="108" cy="47" r="1.3" /><circle cx="268" cy="205" r="1.4" />
      <path d="M311 143 l1.2 3.8 3.8 1.2 -3.8 1.2 -1.2 3.8 -1.2 -3.8 -3.8 -1.2 3.8 -1.2z" />
    </g>
  </svg>;
}

// A deterministic wireframe torus, projected into the hero illustration.
function point(u: number, v: number): [number, number] {
  const radius = 91 + 35 * Math.cos(v);
  const x = radius * Math.cos(u);
  const y = radius * Math.sin(u);
  const z = 35 * Math.sin(v);
  const yy = y * 0.72 - z * 0.69;
  const zz = y * 0.69 + z * 0.72;
  const xx = x * 0.94 - yy * 0.34;
  const yr = x * 0.34 + yy * 0.94;
  const scale = 430 / (430 - zz);
  return [210 + xx * scale * 1.22, 155 + yr * scale * 1.22];
}

function curve(f: (t: number) => [number, number]) {
  return Array.from({ length: 121 }, (_, i) => {
    const [x, y] = f(i * Math.PI * 2 / 120);
    return `${i ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(" ") + " Z";
}

const rings = Array.from({ length: 44 }, (_, i) => curve(t => point(t, i * Math.PI * 2 / 44)));
const ribs = Array.from({ length: 68 }, (_, i) => curve(t => point(i * Math.PI * 2 / 68, t)));

export function Orbit() {
  return <svg className="orbit" viewBox="0 0 420 310" aria-hidden="true">
    <defs>
      <linearGradient id="wire" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#b7e4ff" />
        <stop offset="42%" stopColor="#40a0ff" />
        <stop offset="100%" stopColor="#2171d7" />
      </linearGradient>
      <radialGradient id="halo">
        <stop offset="0%" stopColor="#258fff" stopOpacity=".34" />
        <stop offset="100%" stopColor="#1266c9" stopOpacity="0" />
      </radialGradient>
      <filter id="glow"><feGaussianBlur stdDeviation="3" /></filter>
    </defs>
    <ellipse cx="210" cy="160" rx="195" ry="140" fill="url(#halo)" />
    <g fill="none" stroke="url(#wire)">
      <g opacity=".35" filter="url(#glow)">{rings.filter((_, i) => i % 4 === 0).map((d, i) => <path key={i} d={d} />)}</g>
      {rings.map((d, i) => <path key={i} d={d} strokeWidth=".85" opacity=".72" />)}
      {ribs.map((d, i) => <path key={i} d={d} strokeWidth=".65" opacity=".52" />)}
    </g>
    <g fill="#a6d9ff">
      <circle cx="62" cy="103" r="1.5" /><circle cx="357" cy="192" r="1.7" />
      <circle cx="281" cy="43" r="1.1" /><circle cx="104" cy="249" r="1.2" />
      <path d="M337 64 l1.3 4.5 4.5 1.3 -4.5 1.3 -1.3 4.5 -1.3 -4.5 -4.5 -1.3 4.5 -1.3z" />
    </g>
  </svg>;
}

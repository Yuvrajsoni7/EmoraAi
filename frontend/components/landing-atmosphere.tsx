"use client";

export function LandingAtmosphere() {
  return <div className="landing-atmosphere" aria-hidden="true">
    <div className="aurora-cloud cloud-rose" />
    <div className="aurora-cloud cloud-violet" />
    <div className="aurora-cloud cloud-peach" />
    <svg className="atmosphere-ribbons" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none">
      <defs>
        <linearGradient id="ambient-ribbon" x2="1" y2=".5">
          <stop stopColor="#ff89bc" stopOpacity="0" />
          <stop offset=".42" stopColor="#ff9acb" stopOpacity=".27" />
          <stop offset=".75" stopColor="#b68aff" stopOpacity=".35" />
          <stop offset="1" stopColor="#b68aff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g className="ribbon-drift" stroke="url(#ambient-ribbon)">
        {Array.from({length: 9}, (_, i) => <path key={i}
          d={`M-220 ${610+i*13} C170 ${380+i*12} 380 ${910+i*8} 760 ${600+i*9} S1190 ${210+i*10} 1660 ${365+i*11}`}
          strokeWidth={i === 4 ? 1.8 : .8} />)}
      </g>
      <g className="ambient-stars">
        {Array.from({length: 48}, (_, i) => {
          const x = (i*173+59)%1440, y = (i*113+37)%900;
          return <circle key={i} cx={x} cy={y} r={i%6===0 ? 2 : 1}
            fill={i%3===0 ? "#dab1ff" : "#ffc0df"} style={{animationDelay: `${-i*.37}s`}} />;
        })}
      </g>
    </svg>
  </div>;
}

export function HeartOrbits() {
  return <svg className="heart-orbits" viewBox="0 0 600 520" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="orbit-light" x2="1" y2="1">
        <stop stopColor="#ffb7dc" stopOpacity=".1" />
        <stop offset=".5" stopColor="#ffc6e6" stopOpacity=".8" />
        <stop offset="1" stopColor="#b28bff" stopOpacity=".15" />
      </linearGradient>
    </defs>
    <g className="heart-orbit-lines" stroke="url(#orbit-light)">
      <ellipse cx="300" cy="260" rx="272" ry="106" transform="rotate(-24 300 260)" />
      <ellipse cx="300" cy="260" rx="255" ry="155" transform="rotate(31 300 260)" opacity=".6" strokeDasharray="2 7" />
    </g>
    <g className="orbit-particles">
      <circle r="3.5" fill="#ffd2e8">
        <animateMotion dur="13s" repeatCount="indefinite" path="M51 361 A272 106 -24 1 1 549 159 A272 106 -24 1 1 51 361" />
      </circle>
      <circle r="2.5" fill="#d2a5ff">
        <animateMotion dur="18s" begin="-7s" repeatCount="indefinite" path="M549 159 A272 106 -24 1 1 51 361 A272 106 -24 1 1 549 159" />
      </circle>
    </g>
  </svg>;
}

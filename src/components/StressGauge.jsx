import { LEVEL_CONFIG} from '../constants/levelConfig'
export function StressGauge({ percent, level }) {
  const cfg = LEVEL_CONFIG[level] || LEVEL_CONFIG.low;
  const angle = -135 + (percent / 100) * 270;
  return (
    <div style={{ position: "relative", width: 200, height: 120, margin: "0 auto" }}>
      <svg width={200} height={140} viewBox="0 0 200 140">
        {/* Background arc */}
        <path d="M 20 120 A 80 80 0 1 1 180 120" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={16} strokeLinecap="round" />
        {/* Color arc */}
        <path d="M 20 120 A 80 80 0 1 1 180 120" fill="none"
          stroke={`url(#gaugeGrad)`} strokeWidth={16} strokeLinecap="round"
          strokeDasharray="251.2" strokeDashoffset={251.2 * (1 - percent / 100)}
          style={{ transition: "stroke-dashoffset 1.4s cubic-bezier(.4,0,.2,1)" }}
        />
        <defs>
          <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="50%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#f87171" />
          </linearGradient>
        </defs>
        {/* Needle */}
        <g transform={`translate(100,120) rotate(${angle})`}>
          <line x1="0" y1="0" x2="0" y2="-65" stroke={cfg.color} strokeWidth="2.5" strokeLinecap="round"
            style={{ transition: "transform 1.4s cubic-bezier(.4,0,.2,1)", filter: `drop-shadow(0 0 6px ${cfg.color})` }} />
          <circle cx="0" cy="0" r="6" fill={cfg.color} style={{ filter: `drop-shadow(0 0 8px ${cfg.color})` }} />
        </g>
        {/* Labels */}
        <text x="14" y="136" fill="#334155" fontSize="10" fontFamily="'Fira Code',monospace">LOW</text>
        <text x="160" y="136" fill="#334155" fontSize="10" fontFamily="'Fira Code',monospace">HIGH</text>
        {/* Center value */}
        <text x="100" y="108" fill={cfg.color} fontSize="22" fontFamily="'Fira Code',monospace" textAnchor="middle" fontWeight="700">
          {percent}%
        </text>
      </svg>
    </div>
  );
}
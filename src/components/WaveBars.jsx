
import { LEVEL_CONFIG} from '../constants/levelConfig'
export function WaveBars({ active, level, recordingDone }) {
  const color = level ? { LEVEL_CONFIG}[level].color : active ? "#818cf8" : "#1e1b4b";
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 3, height: 48 }}>
      {[...Array(24)].map((_, i) => (
        <div key={i} style={{
          width: 3, borderRadius: 2, background: color,
          height: active ? undefined : "4px",
          animation: active ? `wave${i % 4} ${0.4 + (i % 5) * 0.09}s ease-in-out infinite alternate` : "none",
          opacity: active ? 0.7 + (i % 3) * 0.1 : 0.2,
          boxShadow: active ? `0 0 6px ${color}88` : "none",
          transition: "height 0.3s ease, background 0.5s ease",
        }} />
      ))}
      <style>{`
        @keyframes wave0 { from{height:4px} to{height:38px} }
        @keyframes wave1 { from{height:8px} to{height:28px} }
        @keyframes wave2 { from{height:6px} to{height:44px} }
        @keyframes wave3 { from{height:10px} to{height:20px} }
        @keyframes orbPulse { 0%,100%{transform:scale(1);opacity:0.6} 50%{transform:scale(1.08);opacity:1} }
        @keyframes spin { to{transform:rotate(360deg)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        @keyframes scanLine { 0%{transform:translateY(-100%)} 100%{transform:translateY(400px)} }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }
        @keyframes shimmerAni { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
        @keyframes slideIn { from{opacity:0;transform:translateX(-12px)} to{opacity:1;transform:translateX(0)} }
      `}</style>
    </div>
  );
}

import { LEVEL_CONFIG} from '../constants/levelConfig'

export function NeuralOrb({ state, level }) {
  const cfg = level ? { LEVEL_CONFIG}[level] : null;
  const color = cfg?.color || "#818cf8";
  return (
    <div style={{ position: "relative", width: 160, height: 160, margin: "0 auto" }}>
      {/* Outer ring */}
      <div style={{
        position: "absolute", inset: 0, borderRadius: "50%",
        border: `2px solid ${color}44`,
        animation: state === "recording" ? "orbPulse 1.2s ease-in-out infinite" : "none",
      }} />
      {/* Mid ring */}
      <div style={{
        position: "absolute", inset: 12, borderRadius: "50%",
        border: `1px solid ${color}33`,
        animation: state === "recording" ? "orbPulse 1.2s ease-in-out infinite 0.3s" : "none",
      }} />
      {/* Core */}
      <div style={{
        position: "absolute", inset: 24, borderRadius: "50%",
        background: state === "result"
          ? `radial-gradient(circle, ${color}40 0%, ${color}15 60%, transparent 100%)`
          : state === "recording"
          ? "radial-gradient(circle,rgba(239,68,68,0.4) 0%,rgba(239,68,68,0.1) 100%)"
          : "radial-gradient(circle,rgba(129,140,248,0.25) 0%,rgba(99,102,241,0.05) 100%)",
        border: `2px solid ${state === "result" ? color : state === "recording" ? "#ef4444" : "#4f46e5"}55`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: state === "result" ? 38 : 36,
        boxShadow: `0 0 40px ${state === "result" ? cfg.glow : state === "recording" ? "rgba(239,68,68,0.3)" : "rgba(99,102,241,0.2)"}`,
        transition: "all 0.6s ease",
      }}>
        {state === "analyzing" ? "⚙️" : state === "recording" ? "🎙️" : state === "result" ? cfg.icon : "🎤"}
      </div>
      {/* Rotating arc for analyzing */}
      {state === "analyzing" && (
        <div style={{
          position: "absolute", inset: 18, borderRadius: "50%",
          border: "3px solid transparent",
          borderTop: "3px solid #818cf8",
          borderRight: "3px solid #6366f1",
          animation: "spin 0.8s linear infinite",
        }} />
      )}
    </div>
  );
}
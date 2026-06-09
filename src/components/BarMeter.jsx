
export function BarMeter({ value, color, label, min, max, warning, unit }) {
const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
const isHigh = value >= warning;
return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontSize: 11.5, color: "#94a3b8", fontFamily: "'Fira Code', monospace" }}>{label}</span>
        <span style={{ fontSize: 11.5, fontFamily: "'Fira Code', monospace", color: isHigh ? "#f87171" : "#94a3b8" }}>
          {value}{unit}
        </span>
      </div>
      <div style={{ height: 5, borderRadius: 99, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
        <div style={{
          height: "100%", width: `${pct}%`, borderRadius: 99,
          background: isHigh ? "linear-gradient(90deg,#f87171,#ef4444)" : `linear-gradient(90deg,${color}99,${color})`,
          transition: "width 1s cubic-bezier(.4,0,.2,1)",
          boxShadow: `0 0 6px ${isHigh ? "#ef444488" : color + "66"}`,
        }} />
      </div>
    </div>
);
  
}


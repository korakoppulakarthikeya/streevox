export function TipCard({ tip, index, color }) {
  return (
    <div style={{
      background: "rgba(255,255,255,0.03)",
      border: "1px solid rgba(255,255,255,0.07)",
      borderLeft: `3px solid ${color}`,
      borderRadius: "0 12px 12px 0",
      padding: "14px 16px",
      display: "flex", gap: 12, alignItems: "flex-start",
      animation: `slideIn 0.4s ease ${index * 0.08 + 0.2}s both`,
    }}>
      <span style={{ fontSize: 22, flexShrink: 0 }}>{tip.icon}</span>
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 13.5, color: "#e2e8f0" }}>{tip.title}</span>
          <span style={{
            fontSize: 10, padding: "2px 7px", borderRadius: 99,
            background: `${color}22`, color: color, fontFamily: "'Fira Code',monospace",
          }}>{tip.tag}</span>
        </div>
        <p style={{ margin: 0, fontSize: 12.5, color: "#64748b", lineHeight: 1.65 }}>{tip.body}</p>
      </div>
    </div>
  );
}
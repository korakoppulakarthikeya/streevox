import { LEVEL_CONFIG} from '../constants/levelConfig'
export function HistoryDot({ entry }) {
  const cfg =  LEVEL_CONFIG[entry.level];
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 8,
      padding: "8px 12px",
      borderRadius: 10,
      background: "rgba(255,255,255,0.03)",
      border: "1px solid rgba(255,255,255,0.06)",
    }}>
      <div style={{
        width: 8, height: 8, borderRadius: "50%",
        background: cfg.color, flexShrink: 0,
        boxShadow: `0 0 6px ${cfg.color}`,
      }} />
      <span style={{ fontSize: 11, color: "#475569", fontFamily: "'Fira Code',monospace" }}>{entry.time}</span>
      <span style={{ fontSize: 11, color: cfg.color, marginLeft: "auto" }}>{entry.percent}%</span>
    </div>
  );
}

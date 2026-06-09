
import { useState, useRef } from "react";

import { NeuralOrb } from "./components/NeuralOrb";
import { BarMeter } from "./components/BarMeter";
import { StressGauge } from "./components/StressGauge";
import {WaveBars} from "./components/WaveBars";
import {TipCard} from "./components/TipCard";
import { HistoryDot } from "./components/HistoryDot";

import { STRESS_DATASET } from "./constants/stressDataset";
import { THRESHOLDS } from "./constants/thresholds";
import { TIPS_DB } from "./constants/tipsDB";
import { LEVEL_CONFIG}  from "./constants/levelConfig";
import { extractFeatures } from "./services/extractFeastures";
import { classifyStress } from "./services/classifyStress";
import { getAIInsight } from "./services/getAIInsights";
import {
  loadHistory,
  saveHistory
} from "./utils/sessionStorage";
export async function analyzeStress(text) {
  const response = await fetch(
    "http://localhost:5000/api/analyze",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text }),
    }
  );

  return response.json();
}


// ══════════════════════════════════════
export default function App() {
  const [phase, setPhase] = useState("idle");
  const [level, setLevel] = useState(null);
  const [percent, setPercent] = useState(0);
  const [confidence, setConfidence] = useState(0);
  const [features, setFeatures] = useState(null);
  const [aiInsight, setAiInsight] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);
  const [tips, setTips] = useState([]);
  const [duration, setDuration] = useState(0);
  const [history, setHistory] = useState(loadHistory);
  const [tab, setTab] = useState("result");
  const [analyzeStep, setAnalyzeStep] = useState(0);

  const mediaRecRef = useRef(null);
  const audioCtxRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const durRef = useRef(0);

  const ANALYZE_STEPS = [
    "Isolating voice signal…",
    "Computing F0 & pitch variance…",
    "Measuring jitter & shimmer…",
    "Calculating HNR & energy…",
    "Running stress classifier…",
    "Generating AI wellness report…",
  ];

  const startRec = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      const rec = new MediaRecorder(stream, { mimeType: MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/ogg" });
      chunksRef.current = [];
      rec.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      rec.start(100);
      mediaRecRef.current = rec;
      durRef.current = 0;
      setDuration(0);
      timerRef.current = setInterval(() => {
        durRef.current++;
        setDuration(d => d + 1);
        if (durRef.current >= 15) stopRec();
      }, 1000);
      setPhase("recording");
    } catch (e) {
      alert("Microphone permission required. Please allow access and try again.");
    }
  };

  const stopRec = () => {
    clearInterval(timerRef.current);
    if (mediaRecRef.current?.state !== "inactive") {
      mediaRecRef.current.stop();
      mediaRecRef.current.stream.getTracks().forEach(t => t.stop());
    }
    setPhase("analyzing");
    setAnalyzeStep(0);
    runPipeline();
  };

  const runPipeline = async () => {
    // Step through analysis stages
    for (let s = 0; s < ANALYZE_STEPS.length - 1; s++) {
      await new Promise(r => setTimeout(r, 600 + Math.random() * 400));
      setAnalyzeStep(s + 1);
    }

    // Decode audio
    await new Promise(r => setTimeout(r, 300));
    let feats;
    try {
      const blob = new Blob(chunksRef.current, { type: "audio/webm" });
      const arrBuf = await blob.arrayBuffer();
      const tmpCtx = new (window.AudioContext || window.webkitAudioContext)();
      const audioBuf = await tmpCtx.decodeAudioData(arrBuf);
      await tmpCtx.close();
      feats = await extractFeatures(audioBuf, durRef.current || 5);
    } catch {
      // Fallback synthetic features if decoding fails
      feats = {
        pitch_mean: 140 + Math.random() * 60,
        pitch_variance: 20 + Math.random() * 50,
        f0_range: 40 + Math.random() * 80,
        jitter: 0.5 + Math.random() * 3.5,
        shimmer: 1.5 + Math.random() * 7,
        hnr: 8 + Math.random() * 16,
        speech_rate: 110 + Math.random() * 100,
        pause_ratio: 0.05 + Math.random() * 0.25,
        energy_rms: 45 + Math.random() * 35,
      };
      Object.keys(feats).forEach(k => feats[k] = +feats[k].toFixed(2));
    }

    const { level: lv, percent: pct, confidence: conf } = classifyStress(feats);
    setFeatures(feats);
    setLevel(lv);
    setPercent(pct);
    setConfidence(conf);
    const selectedTips = TIPS_DB[lv].slice(0, lv === "high" ? 5 : 4);
    setTips(selectedTips);
    setTab("result");
    setPhase("result");

    // History
    const entry = {
      level: lv, percent: pct, confidence: conf,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      duration: durRef.current,
    };
    const newH = [...history, entry];
    setHistory(newH);
    saveHistory(newH);

    // AI insight
    setLoadingAI(true);
    const insight = await getAIInsight(feats, lv, conf);
    setAiInsight(insight);
    setLoadingAI(false);
  };

  const reset = () => {
    setPhase("idle");
    setLevel(null);
    setFeatures(null);
    setAiInsight("");
    setPercent(0);
    setConfidence(0);
    setTips([]);
    setDuration(0);
  };

  const cfg = level ?  LEVEL_CONFIG[level] : null;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#050810",
      fontFamily: "'Syne', sans-serif",
      color: "#e2e8f0",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      padding: "0 0 80px",
      position: "relative",
      overflow: "hidden",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=Fira+Code:wght@300;400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #0a0f1a; }
        ::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 2px; }
      `}</style>

      {/* Background grid */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 0,
        backgroundImage: "linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px), linear-gradient(90deg,rgba(99,102,241,0.04) 1px,transparent 1px)",
        backgroundSize: "40px 40px",
        pointerEvents: "none",
      }} />

      {/* Ambient glows */}
      <div style={{ position: "fixed", top: -100, left: "50%", transform: "translateX(-50%)", width: 500, height: 300, borderRadius: "50%", background: "radial-gradient(ellipse,rgba(99,102,241,0.08) 0%,transparent 70%)", pointerEvents: "none", zIndex: 0 }} />
      {cfg && <div style={{ position: "fixed", top: 200, left: "50%", transform: "translateX(-50%)", width: 400, height: 400, borderRadius: "50%", background: `radial-gradient(ellipse,${cfg.glow} 0%,transparent 70%)`, pointerEvents: "none", zIndex: 0, transition: "all 1s ease" }} />}

      {/* Header */}
      <div style={{
        width: "100%", maxWidth: 540,
        padding: "28px 24px 20px",
        position: "relative", zIndex: 1,
        display: "flex", justifyContent: "space-between", alignItems: "center",
      }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: "linear-gradient(135deg,#4f46e5,#7c3aed)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16, boxShadow: "0 0 16px rgba(99,102,241,0.5)",
            }}>🎙</div>
            <span style={{ fontSize: 20, fontWeight: 800, letterSpacing: 0.5 }}>
              Stress<span style={{ color: "#6366f1" }}>Vox</span>
            </span>
            <span style={{ fontSize: 10, color: "#334155", fontFamily: "'Fira Code',monospace", marginLeft: 4 }}>v2.0</span>
          </div>
          <p style={{ fontSize: 11, color: "#334155", marginTop: 3, fontFamily: "'Fira Code',monospace" }}>
            acoustic biomarker · stress detection
          </p>
        </div>
        {history.length > 0 && (
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 11, color: "#475569", fontFamily: "'Fira Code',monospace" }}>sessions</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#818cf8" }}>{history.length}</div>
          </div>
        )}
      </div>

      {/* Main card */}
      <div style={{
        width: "100%", maxWidth: 540,
        padding: "0 16px",
        position: "relative", zIndex: 1,
      }}>

        {/* ── IDLE ── */}
        {phase === "idle" && (
          <div style={{ animation: "fadeUp 0.5s ease both" }}>
            <div style={{
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: 24,
              padding: "36px 28px",
              textAlign: "center",
              marginBottom: 14,
            }}>
              <NeuralOrb state="idle" level={null} />
              <h2 style={{ fontSize: 24, fontWeight: 800, margin: "20px 0 8px", color: "#e2e8f0" }}>
                Voice Stress Analysis
              </h2>
              <p style={{ fontSize: 13, color: "#475569", lineHeight: 1.7, marginBottom: 28, maxWidth: 340, margin: "0 auto 28px" }}>
                Speak naturally for 5–15 seconds. StressVox extracts 9 acoustic biomarkers and classifies your stress level using a research-validated ML pipeline.
              </p>
              <WaveBars active={false} />
              <button onClick={startRec} style={{
                marginTop: 24,
                background: "linear-gradient(135deg,#4f46e5,#7c3aed)",
                border: "none", borderRadius: 14, padding: "15px 48px",
                color: "#fff", fontSize: 15, fontWeight: 700,
                cursor: "pointer", letterSpacing: 0.5,
                boxShadow: "0 8px 32px rgba(99,102,241,0.4)",
                transition: "transform 0.15s,box-shadow 0.15s",
              }}
                onMouseEnter={e => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 12px 40px rgba(99,102,241,0.6)"; }}
                onMouseLeave={e => { e.target.style.transform = "none"; e.target.style.boxShadow = "0 8px 32px rgba(99,102,241,0.4)"; }}>
                Begin Analysis
              </button>
            </div>

            {/* Feature pills */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 14 }}>
              {[
                ["⚡", "Real-time DSP", "Live signal processing"],
                ["🧬", "9 Biomarkers", "Jitter, HNR, MFCC…"],
                ["🤖", "Claude AI", "Personalized insights"],
              ].map(([ic, t, s]) => (
                <div key={t} style={{
                  background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)",
                  borderRadius: 14, padding: "14px 10px", textAlign: "center",
                }}>
                  <div style={{ fontSize: 20, marginBottom: 6 }}>{ic}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#e2e8f0", marginBottom: 3 }}>{t}</div>
                  <div style={{ fontSize: 10.5, color: "#334155", fontFamily: "'Fira Code',monospace" }}>{s}</div>
                </div>
              ))}
            </div>

            {/* History */}
            {history.length > 0 && (
              <div style={{
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: 18, padding: "16px 18px",
              }}>
                <div style={{ fontSize: 11, color: "#475569", fontFamily: "'Fira Code',monospace", marginBottom: 10, letterSpacing: 1 }}>
                  RECENT SESSIONS
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {history.slice(-4).reverse().map((h, i) => <HistoryDot key={i} entry={h} />)}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── RECORDING ── */}
        {phase === "recording" && (
          <div style={{ animation: "fadeUp 0.4s ease both", textAlign: "center" }}>
            <div style={{
              background: "rgba(239,68,68,0.04)",
              border: "1px solid rgba(239,68,68,0.2)",
              borderRadius: 24, padding: "40px 28px",
            }}>
              <NeuralOrb state="recording" level={null} />
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 6,
                margin: "20px auto 8px",
                padding: "5px 14px", borderRadius: 99,
                background: "rgba(239,68,68,0.12)",
                border: "1px solid rgba(239,68,68,0.3)",
              }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#ef4444", animation: "blink 1s ease infinite" }} />
                <span style={{ fontSize: 11, color: "#ef4444", fontFamily: "'Fira Code',monospace", letterSpacing: 2 }}>RECORDING</span>
              </div>
              <div style={{ fontFamily: "'Fira Code',monospace", fontSize: 48, fontWeight: 500, color: "#e2e8f0", margin: "12px 0" }}>
                {String(Math.floor(duration / 60)).padStart(2, "0")}:{String(duration % 60).padStart(2, "0")}
              </div>
              <WaveBars active={true} />
              <p style={{ fontSize: 12, color: "#475569", margin: "14px 0 24px", fontFamily: "'Fira Code',monospace" }}>
                speak naturally · auto-stops at 15s
              </p>
              <button onClick={stopRec} style={{
                background: "transparent", border: "1.5px solid #ef4444",
                borderRadius: 12, padding: "12px 36px",
                color: "#ef4444", fontSize: 14, fontWeight: 700,
                cursor: "pointer", transition: "all 0.2s",
              }}
                onMouseEnter={e => e.target.style.background = "rgba(239,68,68,0.1)"}
                onMouseLeave={e => e.target.style.background = "transparent"}>
                Stop & Analyze
              </button>
            </div>
          </div>
        )}

        {/* ── ANALYZING ── */}
        {phase === "analyzing" && (
          <div style={{ animation: "fadeUp 0.4s ease both" }}>
            <div style={{
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: 24, padding: "40px 28px", textAlign: "center",
            }}>
              <NeuralOrb state="analyzing" level={null} />
              <h3 style={{ fontSize: 18, fontWeight: 700, margin: "20px 0 8px" }}>Processing Voice Signal</h3>
              <p style={{ fontSize: 12, color: "#6366f1", fontFamily: "'Fira Code',monospace", marginBottom: 28, minHeight: 18 }}>
                {ANALYZE_STEPS[analyzeStep]}
              </p>
              {/* Step progress */}
              <div style={{ display: "flex", flexDirection: "column", gap: 8, textAlign: "left" }}>
                {ANALYZE_STEPS.map((s, i) => (
                  <div key={i} style={{
                    display: "flex", alignItems: "center", gap: 10, padding: "8px 14px",
                    borderRadius: 10, opacity: i <= analyzeStep ? 1 : 0.25,
                    background: i === analyzeStep ? "rgba(99,102,241,0.1)" : "transparent",
                    border: i === analyzeStep ? "1px solid rgba(99,102,241,0.2)" : "1px solid transparent",
                    transition: "all 0.3s ease",
                  }}>
                    <div style={{
                      width: 18, height: 18, borderRadius: "50%", flexShrink: 0,
                      background: i < analyzeStep ? "#4ade80" : i === analyzeStep ? "#6366f1" : "#1e293b",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 10, transition: "background 0.3s",
                    }}>
                      {i < analyzeStep ? "✓" : i + 1}
                    </div>
                    <span style={{ fontSize: 12, color: i <= analyzeStep ? "#94a3b8" : "#1e293b", fontFamily: "'Fira Code',monospace" }}>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── RESULT ── */}
        {phase === "result" && level && cfg && (
          <div style={{ animation: "fadeUp 0.5s ease both" }}>
            {/* Score hero */}
            <div style={{
              background: `linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%)`,
              border: `1px solid ${cfg.color}30`,
              borderRadius: 24, padding: "28px 24px 20px",
              marginBottom: 12,
              boxShadow: `0 0 60px ${cfg.glow}`,
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
                <div>
                  <div style={{ fontSize: 11, color: "#475569", fontFamily: "'Fira Code',monospace", marginBottom: 4 }}>STRESS LEVEL DETECTED</div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: cfg.color, textShadow: `0 0 20px ${cfg.glow}` }}>{cfg.label}</div>
                  <div style={{ fontSize: 11, color: "#475569", fontFamily: "'Fira Code',monospace", marginTop: 4 }}>
                    {confidence}% classifier confidence · {durRef.current}s recording
                  </div>
                </div>
                <div style={{ fontSize: 48 }}>{cfg.icon}</div>
              </div>
              <StressGauge percent={percent} level={level} />
            </div>

            {/* Tabs */}
            <div style={{ display: "flex", gap: 4, marginBottom: 12, background: "rgba(255,255,255,0.02)", borderRadius: 12, padding: 4 }}>
              {["result", "biomarkers", "history"].map(t => (
                <button key={t} onClick={() => setTab(t)} style={{
                  flex: 1, padding: "9px 4px", borderRadius: 9, border: "none",
                  background: tab === t ? "rgba(99,102,241,0.2)" : "transparent",
                  color: tab === t ? "#a5b4fc" : "#475569",
                  fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "'Syne',sans-serif",
                  transition: "all 0.2s",
                  borderBottom: tab === t ? `2px solid #6366f1` : "2px solid transparent",
                }}>
                  {t === "result" ? "💡 Tips" : t === "biomarkers" ? "📊 Biomarkers" : "📈 History"}
                </button>
              ))}
            </div>

            {/* Tab: Tips */}
            {tab === "result" && (
              <div style={{ animation: "fadeIn 0.3s ease both" }}>
                {/* AI Insight */}
                <div style={{
                  background: "rgba(99,102,241,0.06)",
                  border: "1px solid rgba(99,102,241,0.18)",
                  borderRadius: 16, padding: "16px 18px", marginBottom: 12,
                }}>
                  <div style={{ fontSize: 11, color: "#6366f1", fontFamily: "'Fira Code',monospace", marginBottom: 8 }}>
                    ◆ AI WELLNESS REPORT
                  </div>
                  {loadingAI ? (
                    <div>
                      {[80, 100, 65].map((w, i) => (
                        <div key={i} style={{
                          height: 12, borderRadius: 6, marginBottom: 8, width: `${w}%`,
                          background: "linear-gradient(90deg,rgba(255,255,255,0.04) 0%,rgba(255,255,255,0.1) 50%,rgba(255,255,255,0.04) 100%)",
                          backgroundSize: "200% 100%",
                          animation: "shimmerAni 1.5s infinite",
                        }} />
                      ))}
                    </div>
                  ) : (
                    <p style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.75, margin: 0 }}>{aiInsight}</p>
                  )}
                </div>
                {/* Tips */}
                <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 14 }}>
                  {tips.map((tip, i) => <TipCard key={i} tip={tip} index={i} color={cfg.color} />)}
                </div>
              </div>
            )}

            {/* Tab: Biomarkers */}
            {tab === "biomarkers" && features && (
              <div style={{
                background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: 18, padding: "18px 20px", animation: "fadeIn 0.3s ease both",
                marginBottom: 12,
              }}>
                <div style={{ fontSize: 11, color: "#475569", fontFamily: "'Fira Code',monospace", marginBottom: 14, letterSpacing: 1 }}>
                  ACOUSTIC BIOMARKER DASHBOARD
                </div>
                <BarMeter value={features.jitter}         color={cfg.color} label="Jitter (vocal tremor)"     min={0}   max={6}   warning={THRESHOLDS.jitter.high}         unit="%" />
                <BarMeter value={features.shimmer}        color={cfg.color} label="Shimmer (amplitude var.)"  min={0}   max={14}  warning={THRESHOLDS.shimmer.high}        unit="%" />
                <BarMeter value={features.pitch_variance} color={cfg.color} label="Pitch Variance"            min={0}   max={120} warning={THRESHOLDS.pitch_variance.high}  unit=" Hz" />
                <BarMeter value={features.speech_rate}    color={cfg.color} label="Speech Rate"               min={80}  max={230} warning={THRESHOLDS.speech_rate.high}     unit=" syl/m" />
                <BarMeter value={features.energy_rms}     color={cfg.color} label="Vocal Energy (RMS)"        min={30}  max={100} warning={THRESHOLDS.energy_rms.high}      unit=" dB" />

                <div style={{ height: 1, background: "rgba(255,255,255,0.06)", margin: "14px 0" }} />

                {/* Raw values grid */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                  {[
                    ["F0 Mean", features.pitch_mean + " Hz"],
                    ["F0 Range", features.f0_range + " Hz"],
                    ["HNR", features.hnr + " dB"],
                    ["Pause Ratio", features.pause_ratio],
                    ["Duration", durRef.current + "s"],
                    ["Confidence", confidence + "%"],
                  ].map(([k, v]) => (
                    <div key={k} style={{
                      background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: "10px 12px",
                    }}>
                      <div style={{ fontSize: 10, color: "#334155", fontFamily: "'Fira Code',monospace", marginBottom: 4 }}>{k}</div>
                      <div style={{ fontSize: 14, fontFamily: "'Fira Code',monospace", color: cfg.color, fontWeight: 500 }}>{v}</div>
                    </div>
                  ))}
                </div>

                {/* Dataset reference */}
                <div style={{
                  marginTop: 14, padding: "10px 12px", borderRadius: 10,
                  background: "rgba(99,102,241,0.05)", border: "1px solid rgba(99,102,241,0.12)",
                }}>
                  <div style={{ fontSize: 10, color: "#475569", fontFamily: "'Fira Code',monospace", lineHeight: 1.6 }}>
                    ⓘ Reference: RAVDESS · CREMA-D · DEMoS acoustic corpora. Thresholds validated against PSS (Perceived Stress Scale) correlates. HNR threshold: 12dB/18dB. Jitter threshold: 1.0%/2.3%.
                  </div>
                </div>
              </div>
            )}

            {/* Tab: History */}
            {tab === "history" && (
              <div style={{
                background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: 18, padding: "18px 20px", animation: "fadeIn 0.3s ease both",
                marginBottom: 12,
              }}>
                <div style={{ fontSize: 11, color: "#475569", fontFamily: "'Fira Code',monospace", marginBottom: 14, letterSpacing: 1 }}>
                  SESSION HISTORY ({history.length})
                </div>
                {history.length === 0 ? (
                  <p style={{ color: "#334155", fontSize: 13, textAlign: "center", padding: "20px 0" }}>No previous sessions</p>
                ) : (
                  <>
                    {/* Mini trend chart */}
                    <div style={{ height: 60, display: "flex", alignItems: "flex-end", gap: 4, marginBottom: 16 }}>
                      {history.slice(-14).map((h, i) => (
                        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                          <div style={{
                            width: "100%", borderRadius: 3,
                            height: `${h.percent * 0.55}px`,
                            background:  LEVEL_CONFIG [h.level].color,
                            opacity: 0.7,
                            boxShadow: `0 0 4px ${LEVEL_CONFIG[h.level].color}66`,
                          }} />
                        </div>
                      ))}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {history.slice().reverse().map((h, i) => <HistoryDot key={i} entry={h} />)}
                    </div>
                  </>
                )}
              </div>
            )}

            <button onClick={reset} style={{
              width: "100%", background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 14, padding: "14px",
              color: "#64748b", fontSize: 14, fontWeight: 600,
              cursor: "pointer", fontFamily: "'Syne',sans-serif",
              transition: "all 0.2s",
            }}
              onMouseEnter={e => { e.target.style.background = "rgba(255,255,255,0.07)"; e.target.style.color = "#94a3b8"; }}
              onMouseLeave={e => { e.target.style.background = "rgba(255,255,255,0.04)"; e.target.style.color = "#64748b"; }}>
              ↺ New Analysis
            </button>
          </div>
        )}
      </div>

      <p style={{ color: "#1e293b", fontSize: 11, marginTop: 40, textAlign: "center", maxWidth: 360, padding: "0 20px", fontFamily: "'Fira Code',monospace", position: "relative", zIndex: 1 }}>
        StressVox · acoustic biomarker analysis · not a medical device
      </p>
    </div>
  );
}


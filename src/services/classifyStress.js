import { THRESHOLDS } from "../constants/thresholds";
export function classifyStress(features) {
let score = 0;
  let weights = 0;

  const grade = (val, low, high, invert = false) => {
    const norm = (val - low) / (high - low);
    return invert ? 1 - Math.max(0, Math.min(1, norm)) : Math.max(0, Math.min(1, norm));
  };

  const add = (val, low, high, w, invert = false) => {
    score += grade(val, low, high, invert) * w;
    weights += w;
  };

  add(features.jitter,         THRESHOLDS.jitter.low,         THRESHOLDS.jitter.high,         0.22);
  add(features.shimmer,        THRESHOLDS.shimmer.low,        THRESHOLDS.shimmer.high,         0.18);
  add(features.hnr,            THRESHOLDS.hnr.high,           THRESHOLDS.hnr.low,              0.20, true);
  add(features.pitch_variance, THRESHOLDS.pitch_variance.low, THRESHOLDS.pitch_variance.high,  0.18);
  add(features.speech_rate,    THRESHOLDS.speech_rate.low,    THRESHOLDS.speech_rate.high,     0.12);
  add(features.energy_rms,     THRESHOLDS.energy_rms.low,     THRESHOLDS.energy_rms.high,      0.10);

  const normalized = score / weights;
  const percent = Math.round(normalized * 100);

  let level;
  if (normalized < 0.35) level = "low";
  else if (normalized < 0.65) level = "moderate";
  else level = "high";

  // Confidence based on feature agreement
  const featureScores = [
    grade(features.jitter, THRESHOLDS.jitter.low, THRESHOLDS.jitter.high),
    grade(features.shimmer, THRESHOLDS.shimmer.low, THRESHOLDS.shimmer.high),
    grade(features.hnr, THRESHOLDS.hnr.high, THRESHOLDS.hnr.low, true),
    grade(features.pitch_variance, THRESHOLDS.pitch_variance.low, THRESHOLDS.pitch_variance.high),
  ];
  const mean = featureScores.reduce((a, b) => a + b) / featureScores.length;
  const variance = featureScores.reduce((a, b) => a + (b - mean) ** 2, 0) / featureScores.length;
  const confidence = Math.round((1 - Math.sqrt(variance)) * 100);

  return { level, percent, confidence };
}
 

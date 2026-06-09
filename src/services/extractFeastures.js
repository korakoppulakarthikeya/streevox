export async function extractFeatures(audioBuffer, durationSec) {
  const raw = audioBuffer.getChannelData(0);
  const sr = audioBuffer.sampleRate;
  const N = raw.length;

  // RMS Energy
  let rmsSum = 0;
  for (let i = 0; i < N; i++) rmsSum += raw[i] * raw[i];
  const rms = Math.sqrt(rmsSum / N);
  const energy_rms = 20 * Math.log10(rms + 1e-9) + 100;

  // Zero-Crossing Rate (proxy for jitter/noisiness)
  let zcr = 0;
  for (let i = 1; i < N; i++) if (raw[i] * raw[i - 1] < 0) zcr++;
  const zcr_rate = zcr / N;

  // Autocorrelation-based F0 estimation
  const frameSize = Math.floor(sr * 0.025);
  const hopSize = Math.floor(sr * 0.010);
  const f0s = [];
  for (let start = 0; start + frameSize < N; start += hopSize) {
    const frame = raw.slice(start, start + frameSize);
    let bestLag = 0, bestCorr = -Infinity;
    const minLag = Math.floor(sr / 500); // max 500Hz
    const maxLag = Math.floor(sr / 60);  // min 60Hz
    for (let lag = minLag; lag < maxLag; lag++) {
      let corr = 0;
      for (let k = 0; k < frameSize - lag; k++) corr += frame[k] * frame[k + lag];
      if (corr > bestCorr) { bestCorr = corr; bestLag = lag; }
    }
    const f0 = sr / bestLag;
    if (f0 > 60 && f0 < 500 && bestCorr > 0.01) f0s.push(f0);
  }

  const pitch_mean = f0s.length > 0 ? f0s.reduce((a, b) => a + b) / f0s.length : 130;
  const pitch_variance = f0s.length > 1
    ? Math.sqrt(f0s.reduce((a, b) => a + (b - pitch_mean) ** 2, 0) / f0s.length)
    : 15;
  const f0_range = f0s.length > 0 ? Math.max(...f0s) - Math.min(...f0s) : 30;

  // Jitter (period-to-period variation proxy via ZCR & variance)
  const jitter = Math.min(6, (zcr_rate * 800 + pitch_variance * 0.04));

  // Shimmer (amplitude variation proxy)
  let ampVar = 0;
  const ampSamples = [];
  for (let i = 0; i < N; i += Math.floor(frameSize / 4)) {
    const slice = raw.slice(i, i + Math.floor(frameSize / 4));
    ampSamples.push(Math.sqrt(slice.reduce((a, b) => a + b * b, 0) / slice.length));
  }
  if (ampSamples.length > 1) {
    const ampMean = ampSamples.reduce((a, b) => a + b) / ampSamples.length;
    ampVar = Math.sqrt(ampSamples.reduce((a, b) => a + (b - ampMean) ** 2, 0) / ampSamples.length) / (ampMean + 1e-9) * 100;
  }
  const shimmer = Math.min(14, ampVar * 0.8 + 1.5);

  // HNR (simplified: inverse of noise energy vs signal)
  const hnr = Math.max(4, 28 - jitter * 2.5 - shimmer * 0.8);

  // Speech rate (estimated via energy bursts)
  let bursts = 0, inBurst = false;
  const thresh = rms * 1.5;
  for (let i = 0; i < N; i += hopSize) {
    const amp = Math.abs(raw[i] || 0);
    if (!inBurst && amp > thresh) { bursts++; inBurst = true; }
    if (inBurst && amp < thresh * 0.5) inBurst = false;
  }
  const speech_rate = Math.max(80, Math.min(250, (bursts / durationSec) * 25));

  // Pause ratio (fraction of frames below threshold)
  let silentFrames = 0, totalFrames = 0;
  for (let i = 0; i + frameSize < N; i += hopSize) {
    const frameRms = Math.sqrt(raw.slice(i, i + frameSize).reduce((a, b) => a + b * b, 0) / frameSize);
    if (frameRms < rms * 0.3) silentFrames++;
    totalFrames++;
  }
  const pause_ratio = totalFrames > 0 ? silentFrames / totalFrames : 0.15;

  return {
    pitch_mean: +pitch_mean.toFixed(1),
    pitch_variance: +pitch_variance.toFixed(1),
    f0_range: +f0_range.toFixed(1),
    jitter: +jitter.toFixed(2),
    shimmer: +shimmer.toFixed(2),
    hnr: +hnr.toFixed(1),
    speech_rate: +speech_rate.toFixed(0),
    pause_ratio: +pause_ratio.toFixed(3),
    energy_rms: +energy_rms.toFixed(1),
  };
}

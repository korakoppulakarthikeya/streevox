export const STRESS_DATASET = {
  low: {
    pitch_mean: [100, 160],      // Hz — calm baseline
    pitch_variance: [5, 25],     // Low variance = stable
    jitter: [0.2, 1.0],          // % — smooth vocal cords
    shimmer: [1.0, 3.5],         // % — stable amplitude
    hnr: [18, 28],               // dB — harmonic clarity
    speech_rate: [110, 145],     // syllables/min
    pause_ratio: [0.15, 0.30],   // fraction of silence
    energy_rms: [40, 60],        // dB
    f0_range: [20, 50],          // Hz pitch excursion
    mfcc1: [-8, -2],            // cepstral coefficient
  },
  moderate: {
    pitch_mean: [150, 210],
    pitch_variance: [25, 60],
    jitter: [1.0, 2.5],
    shimmer: [3.5, 6.5],
    hnr: [12, 18],
    speech_rate: [145, 185],
    pause_ratio: [0.08, 0.18],
    energy_rms: [58, 76],
    f0_range: [45, 90],
    mfcc1: [-15, -8],
  },
  high: {
    pitch_mean: [190, 290],
    pitch_variance: [55, 120],
    jitter: [2.3, 5.5],
    shimmer: [6.0, 12.0],
    hnr: [5, 13],
    speech_rate: [175, 230],
    pause_ratio: [0.02, 0.10],
    energy_rms: [72, 95],
    f0_range: [80, 160],
    mfcc1: [-22, -14],
  },
};

// Clinical reference thresholds (PSS-validated mapping)
export const THRESHOLDS = {
  jitter:         { low: 1.0,  high: 2.3  },
  shimmer:        { low: 3.5,  high: 6.0  },
  hnr:            { low: 18,   high: 12   }, // inverted: lower HNR = more noise = stress
  pitch_variance: { low: 25,   high: 55   },
  speech_rate:    { low: 145,  high: 175  },
  energy_rms:     { low: 60,   high: 72   },
};

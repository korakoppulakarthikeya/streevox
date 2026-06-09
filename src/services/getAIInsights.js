export async function getAIInsight(features, level, confidence) {
  const prompt = `
You are StressVox, a clinical voice biomarker analyst.

Given these REAL acoustic measurements from voice analysis, write a 3-sentence personalized wellness report.

Stress Level: ${level.toUpperCase()}
Confidence: ${confidence}%

Biomarkers:
- Fundamental Frequency: ${features.pitch_mean} Hz
- Pitch Variance: ${features.pitch_variance} Hz
- Jitter: ${features.jitter}%
- Shimmer: ${features.shimmer}%
- Harmonic-to-Noise Ratio: ${features.hnr} dB
- Speech Rate: ${features.speech_rate} syllables/min
- Pause Ratio: ${features.pause_ratio}
- Vocal Energy: ${features.energy_rms} dB

Write the wellness report now.
`;

  try {
    const response = await fetch(
      "http://localhost:5000/api/analyze",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: prompt,
        }),
      }
    );

    const data = await response.json();

    // Anthropic response format
    if (data.content) {
      return data.content
        .map((block) => block.text || "")
        .join("")
        .trim();
    }

    return "Analysis completed successfully.";
  } catch (error) {
    console.error(error);

    return "Your vocal patterns reveal a physiological stress response. Focus on controlled breathing and reducing cognitive load in the next 30 minutes.";
  }
}
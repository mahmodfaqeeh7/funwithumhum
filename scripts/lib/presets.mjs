// Voice presets per language come from config/voice.json → langs.<lang>.{model, settings}.
// Extra presets can be added here for A/B tests: --preset=NAME overrides the language default.
export const PRESETS = {
  V2: {model: 'eleven_multilingual_v2', settings: {stability: 0.6, similarity_boost: 0.85, style: 0, use_speaker_boost: true, speed: 1.0}},
};

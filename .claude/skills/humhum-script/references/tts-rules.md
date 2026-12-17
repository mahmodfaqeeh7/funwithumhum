# Writing for the AI voices (lessons carried over from the first channel)

## Both languages
- **Short.** One idea per sentence (≤ ~15 words). A line = 1–2 sentences, ≤ ~25 words.
- «.» ends, «,»/«،» short pause, «…» one deliberate dramatic pause per line max.
- No back-to-back repeated patterns or same first/last word on consecutive lines — the AI voice makes them sound like a glitch.
- No line that only repeats the previous idea.
- Every unusual word/number goes in `config/voice.json → langs.<lang>.pronunciation`; run `npm run voice:check`.

## English
- Calm storyteller, contractions ok ("it's", "didn't"). Avoid ALL-CAPS words (read letter by letter) unless they are abbreviations meant that way.
- Names that could be misread go in the EN map (Humhum → "Hum-hum").

## Arabic (Jordanian)
- Dialect spelling: هاد، هسا، إشي، كتير، شو، رح. Future = «رح», never «حـ».
- Avoid ambiguous unvowelled words (إلها → طعمها…). Shadda only where it prevents a misreading.
- English words: write them in Arabic letters in the voice line or add them to the AR map. The Jordanian primer is added and cut automatically — never write it in the script.

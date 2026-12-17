# Humhum family — Production Playbook (house standard)

Draft v1 (2026-12-17), built from the first channel's locked playbook. Becomes "locked" after episode 1 is approved.
Settings live in `config/`.

---

## 1. Channel
- **Humhum family** — teen story channel (13+, not "Made for Kids"). Every story centres on **Humhum**; the family and a few town characters are the recurring cast.
- Formats: **«In this town…»** (one strange rule → escalating consequences → twist/meaning) and **«What if…»** (a world-changing "what if", told as Humhum's story, grounded in real science/psychology).
- Output: **long episodes 8–12 min** (1 per week to start) + **Shorts 25–55 s** on the days between. Consistency > frequency.
- Every story must mean something (fairness, fear, friendship, honesty, tech, belonging) — felt, not lectured. Vary structure, setting and twist every time (log in `docs/IDEAS.md`) to stay out of the "repetitive / inauthentic" bucket.

## 2. Languages (one picture, two audio tracks)
- **English = main track**, sets all timing. **Arabic (Jordanian/Levantine) = second audio track** uploaded in YouTube Studio (Languages → add audio track). If the account doesn't have multi-language audio yet, upload the Arabic version as its own video (render with `--props='{"lang":"ar"}'`).
- Script: every EN line has `> AR:` under it. The AR clip is fitted inside its EN clip (≤ 1.15× speed, else ⛔ shorten).
- Long episodes have **no burned subtitles** → `.srt` per language from `npm run exports`. Shorts burn captions in the render language.
- On-screen text minimal; prefer drawings, icons, numbers.
- Titles/descriptions: EN main + AR translation added in Studio (Arabic search).

## 3. Brand
- Warm sunset palette (`config/brand.json`); **tomato = one thing per frame**; Humhum's orange hoodie is his alone.
- Fonts: Fredoka (EN display), Nunito (EN body), Baloo Bhaijaan 2 (AR), Lalezar (AR thumbnails). All OFL, in `public/fonts`.
- Intro (5 s): sun rises, Humhum hops in, "Humhum family" wordmark, tagline (EN/AR). Outro (8 s): question + subscribe, left half clear for end-screen elements.
- **Two art styles, alternating per episode**: A cartoon (`Toon`), B blocky/voxel (`Blocky`) — manifest `style`. `npm run new-episode` alternates automatically.

## 4. Voice (ElevenLabs)
- **EN:** calm storyteller from the ElevenLabs library (`ELEVENLABS_VOICE_ID_EN`), `eleven_v4`, no audio tags (v4 timestamps count them as speech).
- **AR:** Jordanian/Levantine voice (`ELEVENLABS_VOICE_ID_AR`), `eleven_v4` + **Jordanian primer before every take** (cut automatically). «هسا» never «هلأ».
- **Chapter takes only** (small takes ≤ ~380 chars, cuts snapped to real pauses): `npm run voice:chapters -- --chapters=all [--lang=ar]`. `--reuse` re-cuts saved takes for 0 credits.
- Cost: ~0.43 credit/char on `eleven_v4` (first channel: a 9–10 min episode ≈ 3,000 credits per language). **Budget 70,000/month for this channel**; logged in `config/credits-log.json`; runs stop before going over (`--over-budget` only after Mahmoud's yes).
- Rough month at budget: 4 long episodes × 2 languages ≈ 24k + ~16 Shorts × 2 ≈ 13k + retakes → room to spare. Music library once ≈ 4.5k (needs a yes).
- Cleanup chain `L` (light) for library voices.

## 5. Script
- Skill `humhum-script`. Cold open → channel intro line (same every episode) → story → mid subscribe ask (~35–45 %, after a payoff) → twist/meaning → callback → comment question → end subscribe ask → sign-off.
- Hook: first 1–2 s (Shorts), first 15 s (long).
- «What if» facts in `research/sources.md`, `[VERIFY]` if unsure.

## 6. Storyboard → `manifest.json`
- One beat ≈ 6–10 s (1–2 lines). Visual = `remotion` component (Character, board run, scene types) with props.
- Characters: `<Character art who expression pose talk>`; expression changes on the key word.
- **Endless board** runs for explanations and "what if" chains (skill `humhum-board`); character scenes for the story.
- Media reveals: Bubble (lists, objects, surprises), PaperTear (places, map), TapeSlap (evidence, notes, "photos" of characters). One style per item, ~4–5/min, SFX 0.5–0.7.
- Pacing: new element every 2–4 s (fast) / 4–6 s (explaining); a breath after reveals. Numbers always drawn (charts/counters).

## 7. Music & SFX
- Library (`config/music.json`): curious · mischief · tension · reflective — generated once with `npm run music` (≈ 4,500 credits, needs a yes). Until then: no music bed or a free alternative.
- SFX: free, synthesized locally (numpy → ffmpeg) into `public/sfx`. Never pay for SFX.

## 8. Render & delivery
- `npm run render` (EN video) · `npm run render -- --lang=ar` (AR .m4a track) · `npm run patch` (only changed beats) · `npm run shorts [-- --lang=ar]` · `npm run solo -- --id=<id>` · `npm run exports` (chapters.txt, subtitles.en.srt, subtitles.ar.srt).
- QC: stills at payoffs, no overlaps/cut words, safe zones in Shorts (bottom 340 px, right 160 px), loudness ≈ −14 LUFS, 1920×1080, Arabic spelling.

## 9. Thumbnails & metadata
- Skill `humhum-thumbnail`: Humhum's expression + the problem object + one giant word. A/B 2–3 ideas. Title ≠ thumbnail text.
- Per video: 3 title options, description with chapters (0:00 first) + search terms in the first lines, tags, pinned comment (a question), Altered content flag decided per video.
- Shorts: "Related video" → the long episode.

## 10. New episode checklist
```
npm run new-episode -- --slug=<slug> --title="In this town… <rule>"
# idea approved → script.md (EN + AR) approved → npm run script:load → storyboard approved
npm run voice:check
npm run voice:chapters -- --chapters=all
npm run voice:chapters -- --chapters=all --lang=ar
npm run render && npm run render -- --lang=ar
npm run shorts && npm run exports
```

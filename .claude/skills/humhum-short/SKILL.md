---
name: humhum-short
description: Make a YouTube Short (25–55 s) for Humhum family — standalone story Shorts on the vertical endless board, or Shorts cut from an episode — with hook in 1–2 s, loop ending, safe zones, EN + AR versions, cover and metadata. Use for any Short request.
---

# Humhum family — Shorts

Two kinds:
- **From an episode:** `episodes/<id>/shorts.json` (existing line ids + optional new hook `{hook, text, ar:{text}}`) → `npm run voice:shorts` (+ `-- --lang=ar`) → `npm run shorts` (+ `-- --lang=ar`).
- **Standalone story Short:** vertical board with `SoloFrame` (src/board/solo.tsx): `soloTimeline` (line start = prev end + 250 ms; 72 ms/char estimate without audio), camera stops, board content. Register in Root (folder per solo) and `config/episodes.json` with `solo: true`. `npm run solo -- --id=<id>` (+ `--lang=ar`).

## Story rules
1. **Frame 0 = the hook already on screen** (Humhum's face + the strange thing). No logo intro, no fade from black. Frame 0 is the feed cover.
2. One situation, one twist. «In this town» Short = rule → Humhum breaks it → twist. «What if» Short = it happens → the surprising consequence → Humhum's clever move.
3. **Loop:** last line flows back into the first; last frame = first frame (camera flies back, extras fade).
4. 65–135 EN words (25–55 s). Too long → cut words, never speed the voice up. Arabic line under each EN line (see humhum-script/bilingual.md).
5. A real idea underneath, even in 40 s.

## Layout (1080×1920)
- Content anchored at (470, 690): content zone ≈ y 120–1250. Captions at top 1300 on a dark band 1150→1300.
- **Keep the bottom 340 px and right 160 px free** (YouTube UI).
- Burned captions follow the render language (EN video = EN captions; AR video = AR captions). Upload EN as the Short; the AR version is a separate upload or, without captions, an AR audio track.

## Publish package
Title ≤ 50 chars, hook-first; 2–3 hashtags; "Related video" = the long episode; pinned comment = a question. Post Shorts on the days between long episodes. Consistency > frequency.

## Check
Stills at each payoff + frame 0 vs last frame; nothing important in the safe zones; Humhum's expression readable at phone size.

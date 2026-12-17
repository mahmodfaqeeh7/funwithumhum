---
name: humhum-board
description: The "endless board" director-way animation for Humhum family, in two alternating art styles — A cartoon (Toon) and B blocky/voxel (Blocky) — with the family cast components, Bubble/PaperTear/TapeSlap reveals and free SFX. Use when planning, storyboarding, building or reviewing any animated beat, board run or character scene in Remotion.
---

# Humhum family — board + cast

Engine copied from the first studio (`src/board/kit.tsx`, `bubble.tsx`, `reveals.tsx`, `vox.tsx`), re-skinned to the warm-sunset brand.
Read `remotion-best-practices` for any Remotion code.

## The two styles (alternate per episode: manifest `style: "toon" | "blocky"`)
- **A — cartoon:** `<Toon>` (src/cast/Toon.tsx). Round shapes, 5 px ink outlines, cream/teal worlds.
- **B — blocky/voxel:** `<Blocky>` (src/cast/Blocky.tsx). Boxes with a light top face and darker side face, pixel faces. **Our own design — never a game's logo, UI, avatar, font or footage.**
- One component for both: `<Character art="toon|blocky" who="humhum" expression="panic" pose="handsUp" />` (src/cast/index.tsx).
- Props: `who` (hum, sara, dad, mom, teta, maya — specs in `src/cast/cast.ts`), `expression` (14: neutral, happy, laughing, proud, aha, thinking, sly, worried, scared, panic, surprised, sad, angry, sleepy), `pose` (8: idle, wave, point, handsUp, chin, cheer, shrug, hips), `look {x,y}`, `talk` 0–1 (mouth flap), `alive` (breathing + blinks), `extras` (sweat, lightbulb, zzz…), `flip`, `relative` (true family sizes in group shots).
- **Life (2.5D, Mahmoud Dec 2026: "more life, feel 3D")**: `turn` −1…1 (3/4 head+body turn: face slides, far eye narrows, ears/hair/cap move, far arm tucks behind), `tilt` (head), `walk` (cycle phase, e.g. `frame/16`: legs swing, body bobs, arms swing), `light {x, strength, rim}` (cel shade on head/body/arms + rim light from lamps/sunset). Laughing shakes the body; talking nods the head. Characters LOOK at whoever speaks (turn toward them) — never stand frozen facing the camera.
- **Sets** (`src/sets/`): `CityStreet` (tall buildings, ≥ 1.5× an adult, boxes in one-point perspective whose side faces turn as the camera pans; three parallax rows; lamps; roof tanks + solar heaters + AC units = Amman feel) and `HomeRoom` (living room in perspective: walls/floor re-shape with `camX`). Both take `tod` day/sunset/night (`src/sets/light.ts`: sky, window glass, lit windows, lamp glow, grade). Stand characters on the floor/sidewalk with feet at y≈1040 (front). Reference: `src/LifeTest.tsx`.
- Review sheets: compositions `Family-toon/blocky`, `Expressions-*`, `Poses-*`.
- New character = a new `CharacterSpec` in `cast.ts` (both styles come free). New expression/pose = add to `types.ts` + `FACE` (Face.tsx) + `ARMS`/`ANG` tables.
- Set dressing (town, school, houses, props) is drawn per story as small SVG components in `src/sets/` — reusable, in both styles when it appears in both.

## Endless-board rules (carried over, accepted on the first channel)
1. One endless surface (`BoardSurface`: deep teal + mustard dot grid), no frames around moments.
2. Camera (`camAt(stops)`) smaller than the board; moves 25–50 % of a screen, previous content stays partly visible.
3. Content made for the board, placed next to earlier content.
4. Nothing is ready when the camera arrives: write-on text, pops, arrows draw, stamps slam. Elements take `at` (frame); `still`/`at=-9999` = already drawn.
5. Arrows lead to the next move. Step back (0.75–0.85) to frame two ideas. Zoom-out recap at the end of a run.
6. **Tomato red = one thing per frame.** Mustard for arrows/glow. Cream text on teal, ink text on cream.
7. Voice/subtitles live on the screen, not on the board.
- Timing: camera move 20 frames, ease `bezier(.65,0,.35,1)`; a moment = 1–2 lines (3–6 s); elements 0.5–0.8 s apart, triggered by word timings.
- Pacing: new element every 2–4 s in fast parts, 4–6 s in explanations; a 2–3 s "breath" after reveals.

## Story beats (this channel is mostly STORY, less explainer)
- Character scenes: `Character` scene (src/scenes/Character.tsx) or characters placed on the board with `Pop`. Use `talk` driven by the line's word timings when a character speaks.
- Emotion first: the expression must change on the key word (worried → aha). Use `extras` for comic timing.
- Camera language: push in on the face for a reaction, step back for the consequence.

## Media reveals (APPROVED, use every video)
| Reveal | Use for | SFX |
|---|---|---|
| **Bubble** (`bubble.tsx`) | lists, objects, surprises, the strange thing of the town | pop / pop_hi / bubble |
| **PaperTear** (`reveals.tsx`) | places, "documentary" images, the town map | paper_rip |
| **TapeSlap** (`reveals.tsx`) | evidence, notes, "photos" of characters, the rule poster | paper_slap + tape |
| ScanReveal | ON HOLD — don't use unless Mahmoud asks | scan |
One style per item, ~4–5 reveals per minute max, SFX 0.5–0.7 under the voice. More SFX: synthesize with numpy → ffmpeg into `public/sfx` (never pay for SFX).

## Numbers
Numbers/prices are always drawn as charts or counters (`StatCounter`, `PriceChart`), never just said.

## Bilingual picture
Both audio tracks share the picture → keep on-screen words few and short; prefer drawings, icons and numbers. No burned subtitles in long episodes (.srt per language from `npm run exports`).

## Check before delivering
Render stills at every payoff; fix overlaps and cut words; check character faces read at thumbnail size.

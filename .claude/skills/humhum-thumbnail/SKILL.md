---
name: humhum-thumbnail
description: Design and render thumbnails and Short covers for Humhum family — Humhum's expression + the problem object + one giant word, A/B sets, EN and AR versions. Use for any thumbnail or cover request.
---

# Humhum family thumbnails

**On this channel the character IS the thumbnail** (the opposite of the first channel): Humhum's expression + the problem object, e.g. Humhum panicking next to the strange thing of the town.

## The formula
1. **Humhum, big, one strong emotion** (panic, aha, sly, scared, laughing) — `character` prop, style matching the episode (toon/blocky).
2. **The problem object** next to him (the rule sign, the broken thing, the sun going out…) — drawn as an SVG/PNG sticker (`stickers`), never a real brand.
3. **One giant heavy word** (≤ 3 words): EN Fredoka 700 (`lang: "en"`), AR Lalezar (`lang: "ar"`, no Latin glyphs — use `font: "Fredoka"` in `texts` for digits/Latin). Tomato red with a hard ink shadow.
4. Plain warm background (cream `paper` or deep teal `night`). Nothing else.
5. Shorts covers: vertical `--width=1080 --height=1920`; hook question small on top + answer big.

Render (composition `ThumbnailWord`):
```
npx remotion still src/index.ts ThumbnailWord episodes/<id>/exports/thumb_A.png --props='{"lines":["NO LAUGHING"],"size":190,"wordY":-170,"character":{"who":"humhum","expression":"panic","pose":"handsUp","height":560,"x":-250}}'
```
Props: `lines, size, wordX, wordY, lineGap, bg, color, lang, character{who,expression,pose,art,height,x,y,flip,behind}, stickers[{src,x,y,size,rotate,behind}], texts[{text,x,y,size,color,font}]`.

## Rules
- Title ≠ thumbnail text (title asks, thumbnail feels). A/B 2–3 really different ideas (Test & Compare).
- Check at 25 % size: face + word readable instantly.
- No known characters, game UI/logos, real people. Original drawings only.
- Metadata per video: 3 title options, description with chapters (0:00 first) and search terms in the first lines, tags, pinned comment; Altered content = Yes only if synthetic voice/visuals look realistic (cartoon usually: No — confirm per video).

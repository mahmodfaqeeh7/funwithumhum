---
name: humhum-script
description: Write, rewrite or review a story script (long episode or Short) for the YouTube channel "Humhum family" — English main track with a Jordanian Arabic line under every English line, «In this town…» and «What if…» formats, teen audience 13+. Use for any new script, Short hooks, fixing lines the AI voice reads badly, or checking a script before voicing.
---

# Humhum family — script writer

A script is good when (1) a 13–17-year-old would keep watching, (2) it MEANS something without a lecture, and (3) both AI voices (EN storyteller, AR Jordanian) read every line cleanly the first time.

## Workflow (in order)
1. **Idea.** Pick the format and the one real idea underneath (fairness, fear, friendship, secrets, tech, honesty, belonging…). Use `claude-youtube` `ideate`/`hook` for options; never reuse a previous structure.
2. **Facts («What if» science, real psychology).** `episodes/<id>/research/sources.md`; mark unverified `[VERIFY]` and don't voice it.
3. **Outline** with `references/structure.md` (escalation ladder for «In this town», chain of consequences for «What if»).
4. **Write English first**, then the **Arabic line under each English line** (`references/bilingual.md`) with `references/tts-rules.md`.
5. **Self-review** with `references/checklist.md` — every box. Then `npm run script:load` + `npm run voice:check`. Mahmoud approves before any voicing.

## House format
```
# Script: <title>
Style: toon | blocky · <length estimate>

**[c0-1]** In this town, laughing is against the law.
> AR: بهاي الحارة، الضحك ممنوع بالقانون.

## Chapter 1: The rule
**[c1-1]** …
> AR: …
```
- `c<chapter>-<n>`; one line = 1–2 short sentences = one voice clip. c0 = cold open (no heading). Headings → YouTube chapters + on-screen tags.
- New lines added to a finished episode: `cx-1`, `cx-2`… so approved chapters are never re-voiced.

## Non-negotiables
- **Humhum causes the problem and Humhum solves it** — with a clever idea, not luck and not an adult rescuing him. Family/town characters complicate or help, but the key move is his.
- **The meaning is felt, not said.** No "and the lesson is…". The viewer gets it from what happens (one line of reflection max, in Humhum's words, near the end).
- **Teen, not kid:** school, friends, secrets, fairness, tech, fear, mystery, embarrassment, belonging. Humour + real stakes. No baby talk, no nursery rhythm, no "kids, remember to…".
- **Vary every episode:** setting, structure, twist type (reversal / reveal / the rule was right / the rule was a cover / Humhum was wrong). Keep a log in `docs/IDEAS.md` of structures used.
- **Original only:** no known characters, superheroes, games, brands as story elements. Our own heroes when a story needs one.
- **Channel intro line** right after the cold open, over the Intro, same every episode (≤ 6 s), describes what the viewer gets:
  EN «Every town has a strange rule. This is the family that keeps breaking them.» / AR «كل حارة إلها قانون غريب… وهاي العيلة اللي دايماً بتكسره.» (proposal — Mahmoud to confirm). In the manifest: its own beat after `introAfter`, `visual.component: "Intro"`.
- **Two subscribe asks, always:** one mid-video after a payoff (~35–45 %), one at the end before the sign-off. One sentence, never begging.
- **End with a question for the comments** («What would YOU have done?»).
- Shorts: hook in the first 1–2 s, loop ending (last line flows into the first).

## Words Mahmoud corrected (Arabic)
- «هسا», never «هلأ / هلّق». Jordanian/Levantine only (no Egyptian «حـ» future → «رح»).
- Terms and abbreviations: Arabic first, then English the first time.

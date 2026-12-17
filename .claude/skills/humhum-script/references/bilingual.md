# Writing the Arabic line under each English line

One picture serves both audio tracks, and **the English voice sets the timing**. The Arabic clip of each line plays at the same moment
and must fit inside the English clip (the tool speeds it up at most 1.15×; beyond that it is flagged ⛔ and must be shortened).

- Arabic says the **same beat**, not a word-for-word translation. Natural Jordanian storytelling: «بهاي الحارة…»، «وهون صارت المشكلة…».
- **Length:** aim for the Arabic (after the pronunciation map) at ≤ ~110 % of the English characters. `npm run voice:check` prints a note when a line is > 125 %.
- Same jokes land differently: replace an English pun with an Arabic joke of the same size, never explain it.
- Names stay the same in both (Humhum = حمحم, Lulu = لولو…). On-screen text is minimal and short so both tracks share it; when a word must show, prefer an icon/drawing or a number over text.
- Numbers: digits on screen, words in the Arabic voice line via the pronunciation map (ar).
- If one line can't fit, split the ENGLISH line into two (the Arabic gets more room) rather than squeezing the Arabic.

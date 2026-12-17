# Humhum family — production studio

Remotion + ElevenLabs (English main track + Jordanian Arabic track) + FFmpeg. Engine adapted from `mahmoud-studio`.
Start with `CLAUDE.md` and `docs/PLAYBOOK.md`.

```
npm install
cp .env.example .env     # add ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID_EN, ELEVENLABS_VOICE_ID_AR
npm run studio           # preview: Cast sheets, Intro, Outro, BuildTest, kit demos
npm run typecheck
npm run render:test      # 10-second engine test → out/build-test.mp4
```

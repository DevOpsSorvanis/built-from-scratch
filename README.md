# built-from-scratch

Source for the Instagram channel **@howitbecomesreal**: faceless "how it's made" reels made fully in code with the
faceless-shorts skill (Inside Out style): script, local Kokoro voice, Whisper word timings, canvas shots, procedural sound.

- `reels/<topic>/`: one complete project per reel (`script.json` with sources, `src/shots.js`, timings). Renders itself.
- `.claude/skills/faceless-shorts/`: the full faceless-shorts skill (all six styles, scripts, examples). Claude Code loads it
  automatically in this repo.
- `kit/`: the shared component kit (`lib.js`, `kit.js`). Copy into a new reel's `src/core/`, and copy back what you add.
- `channel/`: profile picture options, bio, display name.
- `published.md`: what went out, and when.

Videos are not stored in git (they're rebuilt from source). Finished MP4s live on the `media` branch (their raw links are what Buffer posts from).

## Rebuild a reel
From `reels/<topic>/`, after running the skill setup once from the repo root (`bash .claude/skills/faceless-shorts/scripts/setup.sh`):
```
S=../../.claude/skills/faceless-shorts/scripts
$S/py $S/voice.py . && $S/py $S/words.py .
node tools/capture.mjs check && node tools/capture.mjs cues && $S/py tools/mix.py .
node tools/capture.mjs video renders/<topic>.mp4
```

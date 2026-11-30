# Handoff: full-quality 3D renders on a GPU machine

For a Claude Code session running on a computer with a graphics card. Goal: re-render the Deep Dive 3D reel
`reels/how-a-3d-printer-works` at full quality (it was made in a cloud sandbox without a GPU, at 60% resolution, 24 fps).

## 1. One-time setup
1. The faceless-shorts skill ships in this repo at `.claude/skills/faceless-shorts/`, so a Claude Code session opened in the
   repo loads it automatically. No zip needed.
2. From the repo root: `bash .claude/skills/faceless-shorts/scripts/setup.sh` until it prints **All set** (Node 22+, ffmpeg, Chrome, Python 3.10+,
   ~1 GB of voice/Whisper models). Install anything missing the official way; ask the owner before anything needing a password.

## 2. Re-render the 3D printer reel
From `reels/how-a-3d-printer-works/`:
```
S=../../.claude/skills/faceless-shorts/scripts
$S/py $S/voice.py . && $S/py $S/words.py .      # narration.wav is not in git; regenerate it (same script)
node tools/capture.mjs check                     # must print CHECK OK
node tools/capture.mjs cues && $S/py tools/mix.py .
node tools/capture.mjs sheet review/all.jpg 0.5 10   # look at it; fix anything off
node tools/capture.mjs video renders/how-a-3d-printer-works.mp4
```
Do NOT set `SOFTWARE_GL`, `QS` or `FPS`: without them the render is full resolution, anti-aliased, full shadows, 30 fps.
If `voice.py` moves a cut slightly, `src/shots.js` places everything on spoken words, so it follows automatically.

## 3. Publish the file
Commit the MP4 to the `media` branch (not `main`) as `how-a-3d-printer-works.mp4` and push. Its public link is
`https://raw.githubusercontent.com/DevOpsSorvanis/built-from-scratch/media/how-a-3d-printer-works.mp4`.

## 4. Schedule (only when the owner says so)
Buffer → Instagram @howitbecomesreal, type reel, share to feed, AI label on, follow `channel/profile.md` post rules
(no emojis, max 5 hashtags). Caption:

> A spool of plastic, a nozzle hotter than boiling water, and a few hundred layers, each one a fifth of a millimetre
> thick. The surprise is what's inside. This is how it becomes real.
>
> #howitsmade #3dprinting #3dprinter #engineering #technology

Then add a row to `published.md`.

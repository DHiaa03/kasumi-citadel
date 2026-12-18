# Recording the Kasumi trailer

The [finished film](https://dhiaa03.github.io/kasumi-citadel/) uses the game’s Three.js renderer. [director.js](director.js) drives the camera along a sequence of timed shots. [capture.cjs](capture.cjs) inserts those controls into an in-memory build and captures the real map from a second browser page. The published game keeps its regular movement controls.

## Prerequisites

Install the repository dependencies with `npm ci` and build with `npm run build`. The capture script uses Google Chrome, WebGL 2 and FFmpeg with libx264 available on PATH. Set `CHROME_PATH` if needed. The original recordings were made on Windows. The capture script matches specific lines of `world.js` when injecting the camera, so review those matches if you refactor the render loop.

## Record from the repository root

```sh
node trailer/capture.cjs check
node trailer/capture.cjs vertical check
node trailer/capture.cjs
node trailer/capture.cjs vertical
```

The first two commands write sample frames. The full captures write silent `wide.mp4` and `vertical.mp4` masters under `trailer/`. Each records 864 frames at 30 fps. The vertical cut uses its own camera framing. The scripts overwrite previous captures with the same names.

## Score and export

[kasumi.wav](kasumi.wav) is the finished stereo score. To regenerate it, install NumPy and SciPy in a Python environment and run `python trailer/soundtrack.py`. It synthesizes the melody, wind, footsteps and moving screens at 48 kHz.

After both captures, run `node trailer/finish.cjs` from the repository root to combine the video and score. This replaces the finished MP4 files in `docs/`. The animated README preview is a shorter silent edit.

| Time | Shot |
| --- | --- |
| 0–3.6 s | Descent toward Moon House |
| 3.6–7.2 s | Across the bridge and through the screens |
| 7.2–9.45 s | Map selection |
| 9.45–14.4 s | Amber House and the white dove |
| 14.4–18 s | Dusk shifts to night |
| 18–25.2 s | Flight toward the Imperial tower |
| 25.2–28.8 s | Closing title and game address |

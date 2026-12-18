# Kasumi · The Floating Citadel

**[Play in your browser](https://kasumi-citadel.vercel.app/) · [Watch the 29-second trailer with sound](https://dhiaa03.github.io/kasumi-citadel/) · [Watch vertically](https://dhiaa03.github.io/kasumi-citadel/?view=vertical)**

[![A flight through the floating citadel at dusk, a walk across a bridge and a night flight. Select the preview to play the full trailer.](docs/Kasumi-Preview.webp)](https://dhiaa03.github.io/kasumi-citadel/)

Kasumi is a single-player world built with Blender and Three.js. Start on a wooden bridge at dusk. Walk toward the paper doors and they slide open. Follow the lanterns into another house, sit down for a moment, or fly above the rooftops and watch night fall.

The central district has **25 houses, 66 halls and 65 bridges**. There are no objectives or time limits. You choose the route.

[Download the standalone game](https://github.com/DHiaa03/kasumi-citadel/raw/refs/heads/main/Kasumi.html) · [Open the Blender scene](#blender-scenes) · [Build from source](#build-from-source) · [Controls](#controls)

## Take a first walk

1. Select **Enter the castle** or scroll down to descend to the south bridge.
2. Walk straight ahead into **Moon House**. The screens open as you approach them.
3. Press **M** or tap **Map**. Pick **Amber** in the northwest corner, choose **Tea Hall** and walk inside. Look to your left for the white dove.
4. Switch to **Imperial** and visit its seventh floor. Step onto the terrace, press **T** for night, then **F** to fly. Press **R** to return to the bridge.

| The south bridge at dusk | The same approach at night |
| :---: | :---: |
| ![The bridge to Moon House at dusk](docs/walk.jpg) | ![Moon House lit by lanterns at night](docs/night.jpg) |

## Play online or offline

The [live game](https://kasumi-citadel.vercel.app/) runs in a WebGL 2 browser. On a desktop, you can also download [Kasumi.html](https://github.com/DHiaa03/kasumi-citadel/raw/refs/heads/main/Kasumi.html) and open it directly. The file contains the application, geometry, shaders and fonts. No build tools, server or Blender installation are needed to play.

On a phone, open the live link, use the left stick to move and drag elsewhere to look around. The on-screen controls handle sitting, flight, landing and the map. Vertical arrows appear in flight.

### Controls

| Action | Keyboard or mouse |
| --- | --- |
| Walk or steer | **W A S D** |
| Run or fly faster | Hold **Shift** |
| Look around | Drag or use the arrow keys |
| Capture or release the pointer | **L** or **Esc** to release |
| Sit or stand | **E** |
| Toggle flight or land | **F** |
| Rise or descend in flight | **Space** / **Q** |
| Travel to a house and room | **M** |
| Switch between dusk and night | **T** |
| Hide or show the interface | **H** |
| Return to the south bridge | **R** |

### Finding your way

The turquoise arrow shows your position and heading. Use **+** and **−** on the map to see which bridges exist on each floor. Select a house and then a room to travel. Tea halls, archives, armories and floral halls repeat across the district.

Walking respects floors, railings and door openings. Free flight lets you pass through the architecture. Landing places you on a nearby walkable surface in the central district. The distant skyline is scenery.

![White dove in the tea hall of Amber House](docs/tea-hall.jpg)

### Sound

Open the waveform icon between the lighting and fullscreen buttons.

- **Kasumi** plays the original instrumental in the browser, including offline.
- **Audio file** loops a track you select from your device. The game uses a local object URL and does not upload the file.
- **Demon Slayer** loads the Apple Music player for [Akaza Diving Through Infinity Castle by Go Shiina](https://music.apple.com/us/song/1797538355). Press **Play** in the player. Guest playback offered a 30-second preview during testing. This option needs an internet connection.

Minimize the panel with **−** to keep listening, or select **Stop**. The commercial recording is streamed by Apple Music and is not included in the game or trailer.

## Blender scenes

| File | When to open it |
| --- | --- |
| [Kasumi-Amber.blend](https://github.com/DHiaa03/kasumi-citadel/raw/refs/heads/main/Kasumi-Amber.blend) | Start here for the complete citadel and the dove in Amber House. |
| [Kasumi.blend](https://github.com/DHiaa03/kasumi-citadel/raw/refs/heads/main/Kasumi.blend) | Inspect the base architecture, linked modules, horizon and south camera. |

Both files were generated and reopened in **Blender 5.3.1**. The Outliner groups the central district under `COL_Citadel`, the backdrop under `COL_Horizon` and the camera setup under `COL_Cameras`. The complete scene adds `COL_AmberDove`.

Blender shows the modeled geometry and base materials. The browser supplies procedural wood grain, window lattices, lantern glow, atmospheric haze, floating particles, sliding doors and the dove’s head movement.

### Regenerate the scene

Save any hand-edited files under a different name first. The generators overwrite their outputs beside the scripts. With Blender on your PATH, run these commands from the repository root in order.

```sh
blender --background --factory-startup --python-exit-code 1 --python castle.py
blender --background --factory-startup --python-exit-code 1 --python dove.py
npm run build
```

[castle.py](castle.py) generates the architecture, saves the base scene and exports [city.json](city.json). [dove.py](dove.py) reads the base scene, adds the bird and writes the complete scene and [dove.json](dove.json). The browser reads the JSON files. Manual changes saved only to a Blender file will not appear in the web build. Edit the generator or update the corresponding export to carry a change into the game.

## Build from source

With Git, Node.js and npm installed, run the following commands. The build was tested with Node.js 24.

```sh
git clone https://github.com/DHiaa03/kasumi-citadel.git
cd kasumi-citadel
npm ci
npm run build
```

Open `Kasumi.html` after the build. The repository includes both geometry exports, so rebuilding the browser version does not require Blender. The root `index.html` is the source template. For static hosting, copy the generated `Kasumi.html` into an empty deployment directory and name that copy `index.html`. The separate [docs](docs/) directory serves the trailer on GitHub Pages.

### How the world works

| Source | Responsibility |
| --- | --- |
| [world.js](world.js) | Three.js scene, custom shaders, camera, collision checks, flight, doors, particles and lighting |
| [atlas.js](atlas.js) | Interactive SVG map derived from the same house coordinates and bridges as the world |
| [dove.js](dove.js) | Mesh reconstruction, shading and head animation for the dove |
| [music.js](music.js) | Web Audio synthesis, local playback and optional Apple Music embed |
| [index.html](index.html) and [style.css](style.css) | Title screen, map, audio panel, desktop and touch controls |
| [build.cjs](build.cjs) | Bundles JavaScript with esbuild and embeds fonts, styles and notices into one HTML file |

The base city uses 13 mesh templates and 1,482 placements. The renderer groups repeated architecture into instanced meshes and culls instances outside the camera view. The coordinate system uses metres, with Y up in the viewer and Z up in Blender.

### Tests

```sh
npm run test:routes
npm run test:browser
```

The route check traverses every bridge in both directions and checks all four approaches to each hall. The browser tests use Playwright Core with installed Google Chrome. Set `CHROME_PATH` to a compatible executable if Chrome is in a custom location. Run `npm test` for both suites after building.

Browser checks exercise the map, landing, sitting, night mode, Amber House and the audio panel. They also capture phone-sized views. Screenshots are written to the repository root and ignored by Git.

### Troubleshooting

- **Blank screen** — Open the generated game file and check that the browser supports WebGL 2 with graphics acceleration enabled.
- **No sound** — Select **Kasumi** to check offline audio. The Apple Music player requires a connection and a separate press on **Play**.
- **Lost beyond the towers** — Press **F** to land, **R** to reset or use the map to travel.
- **No visible change after editing** — Rebuild the HTML. For geometry changes, regenerate the relevant JSON first.

## Trailer and credits

[Landscape MP4](https://dhiaa03.github.io/kasumi-citadel/Kasumi-Trailer.mp4) · [Portrait MP4](https://dhiaa03.github.io/kasumi-citadel/Kasumi-Vertical.mp4) · [Animated preview](docs/Kasumi-Preview.webp) · [Cover](docs/Kasumi-Cover.jpg) · [Capture and sound tools](trailer/)

The 28.8-second trailer uses a scripted camera in the game renderer, a recorded map interaction and an original stereo arrangement of the Kasumi theme. Both cuts run at 30 fps. The [trailer notes](trailer/README.md) explain how to reproduce them.

Built by [DHiaa03](https://github.com/DHiaa03) with Blender and Three.js. The interactive world is an independent anime-inspired project.

Third-party notices are included for [Three.js](three-license.txt), [Cinzel](cinzel-license.txt) and [Shippori Mincho](jp-license.txt). No separate license has been selected for the original project files.

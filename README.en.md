# Deskbound Gods — The Empty Dish

[简体中文](README.md) · [3D models](models/) · [Development notes (Chinese)](docs/development.md) · [Code license](LICENSE)

**[Download the full RC76 game](https://github.com/Archer-lan/DeskboundGods/raw/refs/heads/main/production/DeskboundGods-RC76-Web.zip)** · [Production sources](production/) · [Blender files](production/BLENDER.md) · [Full playthrough with spoilers](production/showcase/Across.mp4)

![The tabletop village](production/showcase/Cover.jpg)

A child in a yellow cap offers you an empty dish. Across the village, someone is trying to get a cart past a waterway. Watch the six villagers as they work, then answer their prayers with the things on your desk.

This is a desktop 3D puzzle game with a miniature village simulation. The game UI is in Simplified Chinese. RC76 is the current candidate, with Tripo models, music and sound effects. Unzip the download and open index.html in a desktop browser with WebGL 2. The older procedural study remains available without sound. It requires no API keys, private asset packs or hosted backend.

## Run locally

Use Node.js 22.12+ or 24, npm and a desktop browser with WebGL 2.

```sh
git clone https://github.com/Archer-lan/DeskboundGods.git
cd DeskboundGods
npm ci
npm run dev:game
```

Open /play.html on the Vite server. Run `npm run build:game` to rebuild the game and `npm run test:game` for browser regression tests. Choose **倾听祈愿** to follow the child or **直接看全桌** for an overview. Press **V** to see the study. The second page at `/village.html` is an earlier, smaller TypeScript prototype.

## Play

- Click a villager to follow them. Use the arrow keys to switch people.
- Drag an object or click to pick it up, then click where it should go.
- Rotate a held object with the wheel, Shift + wheel for finer steps, or Q / E for 45° turns. Hold Space to pour from a cup.
- With empty hands, right-drag to orbit, middle-drag to pan and scroll to zoom.
- From the room overview, click **逛书房** and use the arrow keys to visit twenty objects. Esc leaves the tour. Home brings you back to the table.

## 3D models

The [model index](models/) pairs [47 game models](models/01-runtime/) with their [47 original Tripo exports](models/02-original/). It also links to the [procedural wood pieces](models/03-procedural/offcuts.glb). All 95 GLB files are in the [repository ZIP](https://github.com/Archer-lan/DeskboundGods/archive/refs/heads/main.zip). The production build uses these runtime assets. The original study demo at / retains its procedural characters.

## Work on the game

`npm run check` runs the type checker, builds both pages and exercises the simulation. Use `npm run preview` to serve the resulting `dist/`. To run the browser tests after a build, set `CHROME` to your local Chromium executable if necessary, then run `npm run test:tour` and `npm run test:routes`.

The study and the prototype share a [fixed timestep](src/clock.ts) and [simulation scheduler](src/sim/schedule.ts). The [study runtime](src/study/study.js) adds daily work, room exploration and cinematics. The [prototype](src/main.ts) is a smaller example of the interaction between actors, geometry and simulation.

The [MIT license](LICENSE) covers the original code, documentation and procedural content. Both sets of Tripo models are excluded from that license. See the [model notes](models/) before reuse. Keep the [Three.js notice](public/licenses/three.txt) with distributed builds. The audio, Blender projects, reference art and recordings are also outside the code license. See [asset information](docs/credits.md).

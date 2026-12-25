# BioShip creature sculptor

Builds the sculpted creatures in `../../sculpt/<key>.json` from code, so every model can be regenerated and edited.

```
npm install          # meshoptimizer 0.22.0 (pinned: its codec matches the decoder inlined in index.html)
node build.mjs talos # or several keys, or "all"
```

- `lib.mjs` signed-distance primitives (sphere, ellipsoid, round cone, capsule, tube, box, torus) and operators (smooth union, smooth cut, displacement, mirror).
- `build.mjs` meshes each part with narrow-band surface nets, projects vertices onto the surface, bakes ambient occlusion against every part, converts authored sRGB colours to the linear vertex colours the game reads, skins each vertex (rigid `bone`, nearest `bones`, or anatomical `regions` so a torso never follows an arm), simplifies with meshoptimizer and writes the compressed JSON.
- `rigs/<key>.json` the skeleton and metadata each creature's animator expects. Keep bone names and positions; the game drives them.
- `figures/<key>.mjs` one file per creature. `figures/_human.mjs` is a parametric human fitted to the 24-bone titan rig (muscle, belly, girth, head size, one eye).

Re-sculpted: every creature (Geryon last, Dec 25), including all ten bosses (Umibōzu, Talos, Polyphemus, Kumbhakarna, Scylla, Hydra, Leviathan, Kraken, Bull of Heaven; Charybdis is a shader vortex in index.html). `figures/_heads.mjs` is the long-jawed head shared by the many-headed bosses.

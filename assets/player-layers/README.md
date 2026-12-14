# Registered layers

The preview draws starter items from `src/player-avatar/PastelLayers.js`. No downloads are needed. The accompanying `pose-check.png` is a visual review sheet, **not** an input layer.

Place optional RGBA PNGs here. Each sheet is 3584 × 512, with 28 columns and four rows of 128 × 128 cells. Rows are down, left, right, up. Zero-based columns are idle 0–3, walk 4–7, attack 8–13, defend 14–17, skill 18–23 and mounted 24–27. Foot origin is (64,104) inside each cell. Use `pose()` from AvatarRig.js for local hand and shoulder coordinates. Export the preview atlas as a registration reference, then hide the reference before saving each transparent layer.

Set an item's `sheets` map in `equipment-catalog.json`. Accepted keys are `main` and (for paired blades) `off` on weapons, `robe`, `leftSleeve` and `rightSleeve` on outfits, or the slot name on the other three slots. Example for an outfit:

```json
{"robe":"orchid-robe.png","leftSleeve":"orchid-left.png","rightSleeve":"orchid-right.png"}
```

Omitted parts use the procedural painter. Keep the rest of each cell transparent. Positive x anchor offsets mirror on left/up rows, positive y goes down. Never bake another item's silhouette into a part. Keep opaque artwork inside the frame including offsets. Layer colors in the catalog affect procedural art only.

For a white matte try the preview's file picker, or call `loadSheet(file,{white:true,threshold:250})`. The utility clears near-white pixels connected to cell edges and preserves enclosed white marks. Pale artwork touching the matte can disappear. Prefer true transparency. Imports persist for the current preview session only.

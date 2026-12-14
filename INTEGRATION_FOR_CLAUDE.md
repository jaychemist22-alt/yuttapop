# Yuttapop • player avatar integration

This is a standalone addition to the 2D Canvas build. The existing game, combat math, save format, original models, 2B data and Pages entry point are untouched. Use the package from branch `codex/player-avatar` on top of your assembly branch.

```sh
git fetch origin codex/player-avatar
git restore --source=FETCH_HEAD -- src/player-avatar assets/player-layers player-equipment-preview.html tests-p9.1-player-avatar.mjs INTEGRATION_FOR_CLAUDE.md
```

## First run

Open `player-equipment-preview.html` locally. This generated file embeds the ES modules, a worker, and catalog. It contains no fetch dependency. Switch looks, select each part, pause, step, change zoom and export the atlas. The file picker lets you try replacement layers. See [PNG format](assets/player-layers/README.md) and [pose check](assets/player-layers/pose-check.png). The review sheet shows idle, walk, attack, defend, skill and mounted columns, with a different weapon in every row.

For the source layout, serve the repo root over localhost and use the following inside the game closure. Keep the original renderer active until setup finishes. The existing scripts use lexical globals, so install the adapter in their scope. Never instantiate one controller per NPC or per frame.

```js
let avatar = null;
async function loadAvatar91() {
  if (leg90()) return;
  const {PlayerAvatarController} = await import('./src/player-avatar/PlayerAvatarController.js');
  const loadout = {weapon:'jian',outfit:'robe',headgear:'hairpin',back:'sash',accessory:'jade'};
  const next = await PlayerAvatarController.load({loadout});
  // Prime the actual game canvas under the loading cover.
  ctx.save();
  ctx.resetTransform();
  next.render(ctx, cv.width/2, cv.height/2);
  ctx.restore();
  avatar?.dispose();
  avatar = next;
}
```

Call after the engine initializes and before the first interactive frame. Catch setup errors and leave the old renderer available. Call `avatar.dispose()` before replacing the player or tearing down the scene. For a subdirectory build change the dynamic import relative to the HTML. Catalog and sheet URLs default to paths relative to the controller module.

**Single-file offline game.** Reuse the module ordering and worker embedding in `src/player-avatar/build-preview.mjs`. Insert the generated `embedded` source and serialized catalog in a private inline module, expose a factory such as `window.makeAvatar91 = loadout => new PlayerAvatarController(catalog,{loadout})`, and call it at startup. Do not copy the preview UI or its loop. If using custom PNGs offline, embed the bytes, decode each Blob with `loadSheet`, and pass `sheets: new Map([['name.png',canvas]])` to the constructor. For hosted builds serve JS with a JavaScript MIME type. Allow same-origin workers, and blob workers for the inline build. Without worker support the baker uses bounded main-thread batches. This path has no measured frame guarantee.

## Simulation and visual states

In `current-modular/09a-main-loop.js`, call the adapter once near the end of `update(dt)` after movement, using seconds. Continue pumping `avatar.update(0)` when a paused inventory shows an equipment preview. Do not schedule a second game loop.

```js
function syncPlayerPose91(f, dt) {
  if (leg90() || !avatar || !f || f.dead) return;
  const x = Math.cos(f.fa), y = Math.sin(f.fa);
  const dir = Math.abs(y) > Math.abs(x) ? (y < 0 ? 'up' : 'down') : (x < 0 ? 'left' : 'right');
  const mounted = f.mounted || (f.isP && RIDE6.on);
  const state = mounted ? 'mounted' :
    f.castT > 0 || f.spinT > 0 ? 'skill' : f.atkT > 0 ? 'attack' :
    f.parry || f.parryHitT > 0 ? 'defend' : f.moving ? 'walk' : 'idle';
  avatar.setState(state,dir);
  avatar.update(dt);
  if (state === 'attack' && f.atkDur > 0)
    avatar.seek(Math.max(0,Math.min(5, Math.floor(6*f.swingT/f.atkDur))));
  if (state === 'defend' && f.parryHitT > 0) avatar.seek(2);
  else if (state === 'defend' && f.parry && avatar.frame >= 1) avatar.seek(1);
}
```

Repeated state requests preserve phase. All sequences loop in the inspector. During play use `seek(0)` on a fresh attack, `seek(3)` for guard recovery during the host's release window, and drive skill phases from the existing cast clock if available. Set the next state when the engine action ends. No atlas frame should ever trigger damage, Qi consumption or invulnerability.

## Draw once at the existing Y-sort position

In `current-modular/06a-render-anim.js` keep culling, transparency, shadow, vertical jump, recoil, hit indicators, labels and effects in `drawFighter(f)`. In the v9.1 cached branch, first bypass `actor91`'s pose cache for the active player with `if (!leg90() && f.isP && avatar) return drawFighter(f);`. At the live `drawBody(f,bob,f.med,...)` call inside the existing translate/rotate/scale block, use the following branch. Leave death, meditation, legacy, Luo Feng transformations and optional 2B on their existing paths.

```js
const useAvatar = !leg90() && avatar && f.isP && !f.dead && !f.med &&
  !f.lfPlay && !f.lfSet && !f._noBody54 &&
  !(typeof RIG2B === 'object' && RIG2B && RIG2B.getMode() === '2B');
if (useAvatar) {
  avatar.render(ctx,0,0,0.68);  // frame is already translated to feet and scaled by CS35
} else {
  drawBody(f,bob,f.med,f.spinT>0 ? (Math.cos(f.spinA)>=0 ? 1 : -1) : 0);
}
```

If a mount wrapper skips the normal body, insert the same call at the rider hook instead, exactly once. Draw the rear mount layer first and reins/foreground last. Mounted seat is (64,76) in the cell, 28 pixels above the foot anchor. Use `avatar.render(ctx,saddleX,saddleY+28*zoom,zoom)` in mount-local coordinates. For a flying sword, align the platform to the mounted feet at y≈84. Do not add another vertical lift. The map grid and collision radius do not depend on the 128-pixel sprite cell.

## Equipment and True Qi

The visual slots are separate from the existing eight inventory slots. Keep the game authoritative. In `07-systems-meta.js` run the following after successful `gChanged()`, initial save restore and set switches, after `wepSync(P,...)`. Trigger the same synchronization on respawn. The existing weapon class mapping uses `dagger` for the paired-blade appearance. Keep unsupported weapon types on the native renderer or give them an explicit art mapping.

```js
const class91 = {sword:'jian',sabre:'dao',staff:'staff',dagger:'twin_blades',fan:'war_fan'};
function syncGear91() {
  if (leg90() || !P || !avatar) return;
  const eq = GEAR.eq;
  avatar.setLoadout({
    weapon: P.noWep ? null : class91[P.wep] ?? null,
    outfit: ({heavy:'armor',scholar:'hanfu',light:'robe'})[eq.body?.t] ?? null,
    headgear: eq.hat ? 'headband' : null,
    back: null, // use a separate cosmetic selection, never consume the off-hand slot
    accessory: eq.neck ? 'jade' : eq.arm ? 'bracers' : null
  });
}
```

For cosmetic-only controls call `avatar.equip('back','cloak')` or `avatar.unequip('back')`. Save only validated IDs, never Canvas objects. For bulk changes use one `setLoadout` with all five keys. The catalog and loadout schemas are in `src/player-avatar/*.schema.json`. Runtime validation also checks ID uniqueness and slot membership. Keep the catalog immutable after construction. Changing an item triggers a new atlas. `loadout` reflects requested items, `displayed` reflects the visible set and `pending` reports an in-flight swap. New requests supersede stale results. `flush()` is synchronous for loading/export only. `exportPNG()` returns a Promise of a Blob.

All starter modifiers are zero. `avatar.stats` returns an aggregate snapshot, never a delta. Leave the real game's `gearCalc → gearSum → stDerive → applyStats` chain and `06s-sect-cultivation.js` passive wrappers in charge. If separately approved bonuses are introduced, derive them from the authoritative inventory. Merge a fresh snapshot once before `GEAR.sum=o` in `gearCalc()`, not in the loop. For example, if an approved bonus uses the existing percentage point unit, `if (!leg90() && avatar) gAdd(o,'atk',avatar.stats.attack)`. Never count an existing item bonus again. Invalidate `GEAR.sum` when changing that input. Guard energy, raw max Qi and affinities have no direct one-to-one mapping to defense, inner strength or regeneration. Pass these through a read-only adapter until their units are specified.

```js
function readQi91(f) {
  if (leg90() || !avatar || !f?.isP) return null;
  const mods = avatar.stats;
  const school = ngOf(f); // yang, yin or taiji
  return {school, affinity: mods[school === 'taiji' ? 'taiChi' : school] ?? 0,
          guardBonus:mods.guard, maxQiBonus:mods.maxQi,
          qi:f.qi, maxQi:f.mqi, guard:f.parryE, maxGuard:f.mParryE,
          passive:typeof CULT86 === 'object' ? CULT86.pas(f) : null};
}
```

## Reproduce the checks

Node and Playwright are development tools only. Run from repository root with Playwright and Chromium available.

```sh
node src/player-avatar/build-preview.mjs
AVATAR_PROOF=poses.png AVATAR_PREVIEW=studio.png node tests-p9.1-player-avatar.mjs
```

Set CHROMIUM_PATH if needed. The test checks schema errors, animation targets, one blit per render, PNG import, chroma key, dirty flags, five loadouts × four directions × 28 frames, and offline HTML controls. It tests boot centers, a continuous head-to-torso alpha line and empty cell borders. A contact sheet supplements those probes. The tests do not prove every equipment permutation or exercise the main game's 60-fighter scene.

On the verification host, 180 standalone 1280×720 frames averaged 0.77 ms, P95 1.10 ms and max 2.40 ms. During five swaps 53 frames averaged 0.70 ms, P95 1.30 ms and max 2.70 ms. The measured loop includes background clear, state update, one player draw and forced readback. Worker bake durations ranged from 103 to 172 ms and the old image remained visible. Initial setup took 230 ms and the first cold draw took 15.4 ms. Warm the renderer before gameplay. These are sampled CPU timings, not display cadence or a device-wide guarantee. The offline check used the generated HTML with networking disabled because this environment blocks direct file navigation.

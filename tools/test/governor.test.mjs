// Unit tests for the adaptive quality governor in index.html (the block between "governor:begin" and "governor:end").
// Run: node --test tools/test/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const a = html.indexOf('const Gov={'), b = html.indexOf('/* governor:end */');
assert.ok(a > 0 && b > a, 'governor block not found in index.html');
const Gov = new Function(html.slice(a, b) + ';return Gov')();

// The same ladder the game builds on a desktop high-tier device.
const ladder = () => [
  { name: 'sharp', n: 5, lvl: 5, needs: 'res' }, { name: 'refl', n: 1 }, { name: 'shadow', n: 1, raise: false },
  { name: 'bloom', n: 1 }, { name: 'res', n: 5 }, { name: 'post', n: 1 },
];
const phoneLadder = () => [
  { name: 'sharp', n: 0, lvl: 0 }, { name: 'refl', n: 1 }, { name: 'shadow', n: 0, raise: false },
  { name: 'bloom', n: 1 }, { name: 'res', n: 3 }, { name: 'post', n: 1 },
];

// Simulates the game loop: `frameMs(g)` gives the drawn-frame interval for the current levels.
function run(g, seconds, frameMs) {
  const log = []; let t = 0;
  while (t < seconds) { const ms = frameMs(g, t); t += ms / 1000; const act = Gov.step(g, ms / 1000); if (act) log.push({ t, ...act }); }
  return log;
}
// Display-quantised frame time for a GPU cost (ms) on a screen with interval `disp` and an optional cap.
const quant = (cost, disp, capMs = 0) => { const need = Math.max(cost, capMs); return Math.max(1, Math.ceil(need / disp - 1e-9)) * disp; };

test('median', () => {
  assert.equal(Gov.median([3, 1, 2]), 2);
  assert.equal(Gov.median([4, 1, 3, 2]), 2.5);
  assert.equal(Gov.median([]), 0);
});

test('a steady 30 fps cap (iPhone Low Power Mode) sheds nothing', () => {
  const g = Gov.create({ cap: 15.5, base: 1000 / 30, steps: phoneLadder() });
  let seed = 7; const jitter = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - .5) * 3;
  const log = run(g, 120, () => 1000 / 30 + jitter());
  assert.deepEqual(log, []);
  assert.equal(Gov.capMs(g), 0, 'no extra cap at 30 Hz');
});

test('90 Hz screen: no cap, stays put', () => {
  const g = Gov.create({ cap: 15.5, base: 1000 / 90, steps: ladder() });
  assert.equal(Gov.capMs(g), 0, 'the 15.5 ms cap only applies on 100 Hz+ screens');
  const log = run(g, 120, () => 1000 / 90);
  assert.ok(log.every(e => e.dir === 'up' && e.name === 'sharp'), JSON.stringify(log));
  assert.equal(g.lvl.refl + g.lvl.bloom + g.lvl.res + g.lvl.post + g.lvl.shadow, 0);
});

test('75 Hz and 144 Hz screens stay put, 144 Hz is capped to whole display frames', () => {
  for (const hz of [75, 120, 144]) {
    const disp = 1000 / hz, g = Gov.create({ cap: 15.5, base: disp, steps: phoneLadder() });
    const cm = Gov.capMs(g);
    if (hz >= 100) assert.ok(cm > 0 && cm < 15.5, `cap applies at ${hz} Hz`); else assert.equal(cm, 0);
    // the game skips rAF callbacks closer than capMs to the last drawn frame
    const drawn = cm ? Math.ceil(cm / disp - 1e-9) * disp : disp;
    if (hz === 120) assert.ok(Math.abs(drawn - 1000 / 60) < 1e-6, '120 Hz draws at 60 fps');
    const log = run(g, 90, () => drawn);
    assert.deepEqual(log, [], `${hz} Hz`);
  }
});

test('real GPU overload drops one step at a time, in order', () => {
  // cost model: 60 Hz screen, each feature adds GPU time
  const cost = g => 10 + (1 - g.lvl.refl) * 6 + (1 - g.lvl.shadow) * 5 + (1 - g.lvl.bloom) * 4 + (5 - g.lvl.res) * 2 + (1 - g.lvl.post) * 3;
  const g = Gov.create({ cap: 15.5, base: 1000 / 60, steps: ladder() });
  const log = run(g, 60, g => quant(cost(g), 1000 / 60));
  const downs = log.filter(e => e.dir === 'down').map(e => e.name);
  assert.deepEqual(downs.slice(0, 3), ['refl', 'shadow', 'bloom']);
  for (let i = 1; i < log.length; i++) assert.ok(log[i].t - log[i - 1].t >= 2.5, 'one step per decision, with a pause between');
  assert.ok(cost(g) <= 1000 / 60, 'ends under budget');
  assert.equal(g.lvl.sharp, 5, 'no extra sharpness while resolution is cut');
  assert.ok(log[log.length - 1].t < 90, 'settles');
});

test('a single long frame or tab switch is ignored', () => {
  const g = Gov.create({ cap: 15.5, base: 1000 / 60, grace: 0, steps: ladder() });
  const log = []; for (let i = 0; i < 600; i++) { const ms = i === 300 ? 400 : i === 301 ? 90 : 1000 / 60; const a = Gov.step(g, ms / 1000); if (a && a.dir === 'down') log.push(a); }
  assert.deepEqual(log, []);
});

test('grace after load / scene change', () => {
  const g = Gov.create({ cap: 15.5, base: 1000 / 60, grace: 3, steps: ladder() });
  const log = run(g, 4.5, () => 40); // heavy compile-time frames inside the grace window
  assert.deepEqual(log, []);
});

test('nothing happens until the display interval is known', () => {
  const g = Gov.create({ cap: 15.5, grace: 0, steps: ladder() });
  assert.deepEqual(run(g, 10, () => 50), []);
  Gov.setBase(g, 1000 / 60);
  assert.ok(run(g, 10, () => 50).length > 0);
});

test('recovery: after the load goes away, dropped steps come back (last dropped first)', () => {
  let heavy = true;
  const g = Gov.create({ cap: 15.5, base: 1000 / 60, steps: ladder() });
  run(g, 12, g => heavy ? 30 : 1000 / 60);
  assert.ok(g.lvl.refl === 1 && g.lvl.shadow === 1, 'dropped under load');
  heavy = false;
  const log = run(g, 90, () => 1000 / 60);
  const ups = log.filter(e => e.dir === 'up').map(e => e.name);
  assert.ok(ups.indexOf('bloom') < ups.indexOf('refl'), ups.join());
  assert.equal(g.lvl.refl, 0); assert.equal(g.lvl.bloom, 0);
  assert.equal(g.lvl.shadow, 1, 'shadows are not re-enabled (that recompiles every material)');
});

test('no oscillation: a step dropped twice stays off, resolution included', () => {
  // reflections are just over budget: with them on the frame is slow, without them it is smooth
  const cost = g => 12 + (1 - g.lvl.refl) * 6;
  const g = Gov.create({ cap: 15.5, base: 1000 / 60, steps: phoneLadder() });
  const log = run(g, 300, g => quant(cost(g), 1000 / 60));
  assert.equal(log.filter(e => e.name === 'refl' && e.dir === 'down').length, 2);
  assert.equal(g.lvl.refl, 1);
  assert.ok(log[log.length - 1].t < 60, 'settled within a minute');

  const r = Gov.create({ cap: 15.5, base: 1000 / 60, steps: [{ name: 'res', n: 3 }] });
  const resCost = g => 14 + (3 - g.lvl.res) * 2; // full res is slow, one notch down is fine
  const rl = run(r, 300, g => quant(resCost(g), 1000 / 60));
  assert.ok(rl.filter(e => e.dir === 'down').length <= 2 + 1);
  assert.ok(rl[rl.length - 1].t < 90, 'resolution stops bouncing');
});

test('never rises above where it started; phones never add resolution', () => {
  const g = Gov.create({ cap: 15.5, base: 1000 / 60, steps: phoneLadder() });
  const log = run(g, 120, () => 8);
  assert.deepEqual(log, []);
  for (const k of g.steps) assert.ok(g.lvl[k] >= 0);
});

test('a step that starts low (desktop extra sharpness) climbs back and stops at its limit', () => {
  const g = Gov.create({ cap: 15.5, base: 1000 / 60, steps: ladder() });
  run(g, 120, () => 1000 / 60);
  assert.equal(g.lvl.sharp, 0);
  assert.equal(g.lvl.refl + g.lvl.res, 0);
});

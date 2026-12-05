import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const start = source.indexOf('  function armCursorIdleTimer()');
const end = source.indexOf('  function setReducedMotion(', start);
assert.ok(start >= 0 && end > start);

function setup(reducedMotion = false) {
  let now = 0, id = 0;
  const timers = new Map(), frames = new Map(), properties = new Map(), classes = new Set();
  const canvas = { width: 0, height: 0, getContext: () => ({ drawImage() {} }), toDataURL() { return `data:image/png;base64,${this.width}x${this.height}`; } };
  const root = {
    classList: { add: (v) => classes.add(v), remove: (v) => classes.delete(v), contains: (v) => classes.has(v) },
    style: { setProperty: (k, v) => properties.set(k, v), removeProperty: (k) => properties.delete(k) }
  };
  const special = { complete: true, naturalWidth: 24, naturalHeight: 24 };
  const context = {
    document: { documentElement: root, hidden: false, baseURI: 'http://localhost/', createElement: () => canvas },
    window: { getComputedStyle: (target) => ({ cursor: target.cursor }) }, URL, reducedMotion,
    cursorIdleTimer: undefined, cursorWakeFrame: undefined, cursorWakeTarget: null, cursorWakeDescriptor: null,
    cursorWakeStartedAt: undefined, cursorWakeLastDraw: 0, cursorWakeCanvas: undefined, cursorFrame: 0,
    cursorFrameImages: [{ complete: true, naturalWidth: 32, naturalHeight: 32 }],
    cursorOtherImages: new Map([['http://localhost/assets/cursor/text-small.png', special]]),
    performance: { now: () => now },
    setTimeout: (fn, delay) => { const key = ++id; timers.set(key, { fn, at: now + delay }); return key; },
    clearTimeout: (key) => timers.delete(key),
    requestAnimationFrame: (fn) => { const key = ++id; frames.set(key, fn); return key; },
    cancelAnimationFrame: (key) => frames.delete(key)
  };
  runInNewContext(`${source.slice(start, end)}\nglobalThis.api = { armCursorIdleTimer, handleCursorMovement };`, context);
  return { context, classes, properties, canvas, advance(ms) {
    now += ms;
    for (const [key, timer] of [...timers]) if (timer.at <= now) { timers.delete(key); timer.fn(); }
    const pending = [...frames.values()]; frames.clear(); pending.forEach((fn) => fn(now));
  } };
}

test('cursor hides after ten idle seconds and scales up and down over one second', () => {
  const env = setup();
  const target = { cursor: 'url("http://localhost/assets/cursor/pursuit/frame-00.png") 5 0, default' };
  env.context.api.armCursorIdleTimer();
  env.advance(9000);
  assert.equal(env.classes.has('cursor-idle'), false);
  env.context.api.handleCursorMovement({ target });
  env.advance(9999);
  assert.equal(env.classes.has('cursor-idle'), false);
  env.advance(1);
  assert.equal(env.classes.has('cursor-idle'), true);
  env.context.api.handleCursorMovement({ target });
  assert.equal(env.classes.has('cursor-idle'), false);
  assert.equal(env.classes.has('cursor-waking'), true);
  assert.equal(env.canvas.width, 32);
  env.advance(120);
  assert.equal(env.canvas.width, 48);
  env.advance(880);
  assert.equal(env.classes.has('cursor-waking'), false);
  assert.equal(env.properties.has('--wake-cursor'), false);
});

test('the wake animation preserves special cursor shapes and respects reduced motion', () => {
  const target = { cursor: 'url("http://localhost/assets/cursor/text-small.png") 12 12, text' };
  const env = setup();
  env.context.api.armCursorIdleTimer();
  env.advance(10000);
  env.context.api.handleCursorMovement({ target });
  env.advance(120);
  assert.equal(env.canvas.width, 36);
  assert.match(env.properties.get('--wake-cursor'), / 18 18, default$/);
  const reduced = setup(true);
  reduced.context.api.armCursorIdleTimer();
  reduced.advance(10000);
  reduced.context.api.handleCursorMovement({ target });
  assert.equal(reduced.classes.has('cursor-idle'), false);
  assert.equal(reduced.classes.has('cursor-waking'), false);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Exercise the same private helpers used by both players without a browser dependency.
const source = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const start = source.indexOf('  function updateBufferedTrack(');
const end = source.indexOf('  function finishLoading()', start);
assert.ok(start >= 0 && end > start, 'video helpers must be present');
function setup() {
  const timers = new Map();
  let nextTimer = 0;
  const elements = [];
  const context = {
    AbortController,
    makeElement(tag, className) {
      const element = { tag, className, hidden: false, children: [],
        setAttribute() {}, append(child) { this.children.push(child); },
        remove() { this.removed = true; } };
      elements.push(element);
      return element;
    },
    setTimeout(callback) { const id = ++nextTimer; timers.set(id, callback); return id; },
    clearTimeout(id) { timers.delete(id); }
  };
  runInNewContext(`${source.slice(start, end)}\nglobalThis.api = { updateBufferedTrack, createBufferingIndicator, watchVideoBuffering };`, context);
  return { ...context.api, elements, flush() { const pending = [...timers.values()]; timers.clear(); pending.forEach((callback) => callback()); } };
}
function video() {
  return Object.assign(new EventTarget(), { paused: false, seeking: false, readyState: 2, error: null, ended: false });
}
function dispatch(target, event) { target.dispatchEvent(new Event(event)); }

test('buffered track represents disjoint ranges and resets for unknown duration', () => {
  const { updateBufferedTrack } = setup();
  const values = new Map();
  const progress = { style: { setProperty: (key, value) => values.set(key, value), removeProperty: (key) => values.delete(key) } };
  const ranges = { length: 2, start: (index) => [0, 60][index], end: (index) => [20, 80][index] };
  updateBufferedTrack(progress, ranges, 100);
  const gradient = values.get('--buffered-ranges');
  assert.match(gradient, /\.65\) 20%, transparent 20%, transparent 60%, rgba\(242, 240, 233, \.65\) 60%/);
  updateBufferedTrack(progress, ranges, NaN);
  assert.equal(values.has('--buffered-ranges'), false);
});

test('spinner appears for sustained playback buffering and clears on playback or pause', () => {
  const env = setup();
  const status = { textContent: '' };
  const container = { append() {} };
  const indicator = env.createBufferingIndicator(container, status);
  const element = env.elements[0];
  const media = video();
  const dispose = env.watchVideoBuffering(media, indicator);
  dispatch(media, 'waiting');
  assert.equal(element.hidden, true);
  env.flush();
  assert.equal(element.hidden, false);
  assert.equal(status.textContent, 'BUFFERING');
  dispatch(media, 'playing');
  assert.equal(element.hidden, true);
  assert.equal(status.textContent, '');
  dispatch(media, 'waiting');
  media.paused = true;
  dispatch(media, 'pause');
  env.flush();
  assert.equal(element.hidden, true);
  dispose();
  assert.equal(element.removed, true);
});

test('seeking while paused shows buffering only while the seek is pending', () => {
  const env = setup();
  const status = { textContent: '' };
  const indicator = env.createBufferingIndicator({ append() {} }, status);
  const media = video();
  media.paused = true;
  media.seeking = true;
  env.watchVideoBuffering(media, indicator);
  dispatch(media, 'seeking');
  env.flush();
  assert.equal(env.elements[0].hidden, false);
  media.seeking = false;
  dispatch(media, 'seeked');
  assert.equal(env.elements[0].hidden, true);
  dispatch(media, 'waiting');
  env.flush();
  assert.equal(env.elements[0].hidden, true);
});

test('a waiting event remains authoritative when decoded frames are still reported', () => {
  const env = setup();
  const status = { textContent: '' };
  const indicator = env.createBufferingIndicator({ append() {} }, status);
  const media = video();
  media.readyState = 3;
  env.watchVideoBuffering(media, indicator);
  dispatch(media, 'waiting');
  env.flush();
  assert.equal(env.elements[0].hidden, false);
  dispatch(media, 'playing');
  assert.equal(env.elements[0].hidden, true);
});

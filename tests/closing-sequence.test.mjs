import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const start = source.indexOf('  function clearClosingEntrance()');
const end = source.indexOf('  function animateClosingEntrance(', start);
assert.ok(start >= 0 && end > start);

function setup() {
  const classes = new Set(['slide--closing']);
  const video = {
    paused: true, hidden: true, muted: true, volume: 1, currentTime: 12, plays: 0,
    play() { this.plays++; this.paused = false; return Promise.resolve(); },
    pause() { this.paused = true; }
  };
  const context = {
    $: () => video, window: {}, closingTimeline: null,
    closingRevealTween: null, closingRevealPending: false,
    experience: { hidden: false, classList: { contains: () => true } },
    slideNode: { classList: { contains: (name) => classes.has(name), add: (name) => classes.add(name), remove: (name) => classes.delete(name) } }
  };
  runInNewContext(`${source.slice(start, end)}\nglobalThis.api = { clearClosingEntrance, startClosingBackground };`, context);
  return { context, video, classes };
}

test('closing background starts immediately from the beginning at 4% volume', () => {
  const env = setup();
  env.context.api.startClosingBackground(true);
  assert.equal(env.video.plays, 1);
  assert.equal(env.video.currentTime, 0);
  assert.equal(env.video.volume, 0.04);
  assert.equal(env.video.muted, false);
});

test('closing video repeats silently after the first playback and resets on re-entry', () => {
  const env = setup();
  env.context.api.startClosingBackground(true);
  assert.equal(env.video.loop, false);
  env.video.onended();
  assert.equal(env.video.muted, true);
  assert.equal(env.video.loop, true);
  assert.equal(env.video.plays, 2);
  env.context.api.startClosingBackground(true);
  assert.equal(env.video.muted, false);
  assert.equal(env.video.loop, false);
});

test('leaving the closing screen stops playback and removes the end handler', () => {
  const env = setup();
  env.context.api.startClosingBackground(true);
  env.context.api.clearClosingEntrance();
  assert.equal(env.video.paused, true);
  assert.equal(env.video.onended, null);
});

test('advancing from the last slide fades out before revealing the ending', () => {
  const begin = source.indexOf('  function revealClosingFromSlide(');
  const finish = source.indexOf('  function skipAhead()', begin);
  const calls = [];
  let fadeOut;
  const experience = {};
  const gsap = {
    to(target, options) { calls.push(['fadeOut', target, options.duration]); fadeOut = options; return { kill() {} }; },
    fromTo(target, from, options) { calls.push(['fadeIn', target, from.opacity, options.opacity, options.duration]); return { kill() {} }; }
  };
  const context = {
    window: { gsap }, reducedMotion: false, closingRevealTween: null, closingRevealPending: false,
    isGtaTransitioning: false, chapterTransitionActive: false, current: 12, experience,
    slides: Array.from({ length: 14 }, (_, i) => i === 13 ? { id: 'closing' } : {}),
    advanceReveal: () => false, render: (index) => calls.push(['render', index])
  };
  runInNewContext(`${source.slice(begin, finish)}\nglobalThis.move = move;`, context);
  context.move(1);
  context.move(1);
  assert.deepEqual(calls, [['fadeOut', experience, 0.48]]);
  fadeOut.onComplete();
  assert.deepEqual(calls, [['fadeOut', experience, 0.48], ['render', 13], ['fadeIn', experience, 0, 1, 0.85]]);
  assert.doesNotMatch(source, /startClosingVideo|closing-video-wrap|end-quote-10-22/);
});

test('reduced motion advances straight to the ending', () => {
  const begin = source.indexOf('  function revealClosingFromSlide(');
  const finish = source.indexOf('  function move(', begin);
  const calls = [];
  const context = { window: { gsap: {} }, reducedMotion: true, render: (index) => calls.push(index) };
  runInNewContext(`${source.slice(begin, finish)}\nglobalThis.revealClosingFromSlide = revealClosingFromSlide;`, context);
  context.revealClosingFromSlide(13);
  assert.deepEqual(calls, [13]);
});

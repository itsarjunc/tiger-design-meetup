import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const start = source.indexOf('  function startClosingBackground(');
const end = source.indexOf('  function animateClosingEntrance(', start);
assert.ok(start >= 0 && end > start);

function media() {
  return Object.assign(new EventTarget(), {
    hidden: false, muted: false, paused: true, currentTime: 0, volume: 1, plays: 0,
    style: { visibility: '', removeProperty() {} },
    play() { this.plays++; this.paused = false; return Promise.resolve(); },
    pause() { this.paused = true; }
  });
}
function setup(reducedMotion = false) {
  const quote = media();
  const ending = media();
  ending.hidden = true;
  ending.currentTime = 14;
  const wrap = { hidden: true };
  const badge = { hidden: true };
  const elements = Array.from({ length: 3 }, () => ({ style: { visibility: 'hidden' } }));
  let timeline;
  const gsap = {
    set() {},
    timeline(options) {
      timeline = { options, steps: [], to(target, vars, position) { this.steps.push({ target, vars, position }); return this; } };
      return timeline;
    }
  };
  const lookup = { 'closing-video': quote, 'closing-video-wrap': wrap, 'closing-game-badge': badge, 'closing-background-video': ending };
  const context = {
    $: (id) => lookup[id], AbortController, window: { gsap }, reducedMotion, soundOn: true,
    closingVideoEvents: null, closingVideoActive: false, closingTimeline: null,
    closingBackgroundAudioEnabled: false, backgroundMusicSuppressed: false,
    syncBackgroundMusic() {}, requestAnimationFrame() {}, experience: { classList: { contains: () => true } }
  };
  runInNewContext(`${source.slice(start, end)}\nglobalThis.api = { startClosingVideo };`, context);
  context.api.startClosingVideo(elements);
  return { quote, ending, wrap, badge, elements, getTimeline: () => timeline, context };
}

test('end video waits for the closing text entrance and quote background fade', () => {
  const env = setup();
  assert.equal(env.quote.plays, 1);
  assert.equal(env.ending.plays, 0);
  assert.equal(env.ending.hidden, true);
  env.quote.dispatchEvent(new Event('ended'));
  assert.equal(env.ending.plays, 0);
  assert.equal(env.wrap.hidden, false);
  const timeline = env.getTimeline();
  assert.equal(timeline.steps[0].target, env.elements);
  assert.equal(timeline.steps[1].target, env.wrap);
  assert.ok(timeline.steps[1].position > timeline.steps[0].vars.duration);
  timeline.options.onComplete();
  assert.equal(env.wrap.hidden, true);
  assert.equal(env.ending.hidden, false);
  assert.equal(env.ending.currentTime, 0);
  assert.equal(env.ending.plays, 1);
});

test('reduced motion starts the end video at the beginning after the quote', () => {
  const env = setup(true);
  env.quote.dispatchEvent(new Event('ended'));
  assert.equal(env.wrap.hidden, true);
  assert.equal(env.ending.currentTime, 0);
  assert.equal(env.ending.plays, 1);
});

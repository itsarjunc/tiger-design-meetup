import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const start = source.indexOf('  function revealGameUxTakeaways(');
const end = source.indexOf('  function makeCameraPoster(', start);
assert.ok(start >= 0 && end > start);

function setup(reducedMotion = false) {
  const animations = [];
  const elements = [];
  const live = { textContent: '' };
  class Element extends EventTarget {
    constructor(tag, name = '') { super(); this.tag = tag; this.name = name; this.children = []; this.attributes = {}; this.classList = { add() {}, remove() {} }; this.style = { setProperty() {} }; this.hidden = false; this.paused = true; this.currentTime = 0; this.duration = 100; }
    append(...children) { this.children.push(...children); }
    prepend(...children) { this.children.unshift(...children); }
    setAttribute(name, value) { this.attributes[name] = value; }
    querySelector(selector) { if (selector === 'use') return new Element('use'); return null; }
    querySelectorAll() { return []; }
    focus() { this.focused = true; }
    matches() { return false; }
    remove() {}
    load() {}
    showModal() { this.open = true; }
    close() { this.open = false; this.dispatchEvent(new Event('close')); }
    play() { this.paused = false; this.dispatchEvent(new Event('playing')); return Promise.resolve(); }
    pause() { this.paused = true; }
  }
  const button = new Element('button');
  const cards = new Element('ul');
  cards.hidden = true;
  cards.children = [new Element('li'), new Element('li')];
  cards.querySelectorAll = () => [{ textContent: 'FIRST' }, { textContent: 'SECOND' }];
  const root = new Element('div');
  root.querySelector = (selector) => ({ '.game-ux__reveal': button, '.game-ux__takeaway-cards': cards })[selector] || null;
  const playButton = new Element('button');
  const experience = new Element('main');
  const context = {
    window: { gsap: { fromTo: (...args) => animations.push(args) } }, reducedMotion,
    $: () => live, experience, slideNode: { querySelector: () => playButton },
    makeElement: (tag, name) => { const el = new Element(tag, name); elements.push(el); return el; },
    makeMaterialIcon: () => new Element('svg'),
    takePreparedVideo: () => new Element('video'), observeGameplayVideo() {},
    createBufferingIndicator: () => ({ hide() {} }), watchVideoBuffering: () => () => {},
    updateBufferedTrack() {}, syncBackgroundMusic() {},
    showClipLoader: (_dialog, _player, ready) => { ready(); return () => {}; },
    setTimeout, clearTimeout
  };
  runInNewContext(`${source.slice(start, end)}\nglobalThis.api = { revealGameUxTakeaways, bindGameUxBackdrop };`, context);
  return { ...context.api, root, button, cards, playButton, elements, animations, live };
}

test('returning from a played example reveals takeaways once with staggered animation', () => {
  const env = setup();
  env.bindGameUxBackdrop(env.root, { game: 'EXAMPLE', video: 'example.mp4' });
  const dialog = env.elements.find((element) => element.tag === 'dialog');
  env.playButton.dispatchEvent(new Event('click'));
  assert.equal(env.cards.hidden, true);
  dialog.close();
  assert.equal(env.cards.hidden, false);
  assert.equal(env.button.hidden, true);
  assert.equal(env.animations.length, 1);
  assert.equal(env.animations[0][2].stagger, .12);
  assert.equal(env.live.textContent, 'Takeaways revealed: FIRST, SECOND.');
  assert.equal(env.playButton.focused, true);
  env.playButton.dispatchEvent(new Event('click'));
  dialog.close();
  assert.equal(env.animations.length, 1);
});

test('manual reveal works without animation when reduced motion is enabled', () => {
  const env = setup(true);
  env.revealGameUxTakeaways(env.root, true);
  assert.equal(env.cards.hidden, false);
  assert.equal(env.cards.focused, true);
  assert.equal(env.animations.length, 0);
});

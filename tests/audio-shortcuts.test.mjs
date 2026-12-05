import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

test('master audio fades both ways, reverses smoothly, and keeps per-media volume', () => {
  const start = source.indexOf('  function connectMediaToMaster(');
  const end = source.indexOf('  function startIntroMedia()', start);
  assert.ok(start >= 0 && end > start);
  let now = 0;
  let frameId = 0;
  const frames = new Map();
  const output = [];
  const gain = { gain: { value: 1 } };
  const media = { volume: 0.04, muted: false };
  let connections = 0;
  const context = {
    audioContext: { createMediaElementSource: () => ({ connect: (target) => { assert.equal(target, gain); connections++; } }) },
    masterAudioGain: gain, connectedMedia: new WeakSet(), masterAudio: { level: 1 },
    externalAudioUpdates: new Set([(level) => output.push(level)]), masterFadeFrame: undefined,
    soundOn: true, syncPreferenceControls() {}, unlockUiAudio() {},
    performance: { now: () => now },
    requestAnimationFrame: (fn) => { const id = ++frameId; frames.set(id, fn); return id; },
    cancelAnimationFrame: (id) => frames.delete(id)
  };
  runInNewContext(`${source.slice(start, end)}\nglobalThis.api = { connectMediaToMaster, setSound };`, context);
  const step = (time) => {
    now = time;
    const pending = [...frames.values()];
    frames.clear();
    pending.forEach((fn) => fn(time));
  };
  context.api.connectMediaToMaster(media);
  context.api.connectMediaToMaster(media);
  assert.equal(connections, 1);
  context.api.setSound(false);
  step(200);
  assert.equal(gain.gain.value, 0.5);
  context.api.setSound(true);
  step(400);
  assert.equal(gain.gain.value, 0.75);
  step(600);
  assert.equal(gain.gain.value, 1);
  context.api.setSound(false);
  step(1000);
  assert.equal(gain.gain.value, 0);
  assert.equal(output.at(-1), 0);
  assert.equal(media.volume, 0.04);
  assert.equal(media.muted, false);
});

test('M and F shortcuts work globally while ignoring editable fields and modifiers', () => {
  const start = source.indexOf("  document.addEventListener('keydown', (event) => {\n    const editable =");
  const end = source.indexOf("\n  document.addEventListener('keydown', (event) => {", start + 10);
  assert.ok(start >= 0 && end > start);
  let handler;
  const calls = [];
  class Input {} class Textarea {} class Select {}
  const context = {
    document: { addEventListener: (_type, callback, capture) => { assert.equal(capture, true); handler = callback; } },
    HTMLInputElement: Input, HTMLTextAreaElement: Textarea, HTMLSelectElement: Select,
    soundOn: true, setSound: (value) => calls.push(['sound', value]), toggleFullscreen: () => calls.push(['fullscreen'])
  };
  runInNewContext(source.slice(start, end), context);
  const press = (key, extra = {}) => handler({ key, target: {}, preventDefault() {}, stopImmediatePropagation() {}, ...extra });
  press('m');
  press('F');
  press('m', { target: new Input() });
  press('m', { ctrlKey: true });
  press('f', { repeat: true });
  assert.deepEqual(calls, [['sound', false], ['fullscreen']]);
});

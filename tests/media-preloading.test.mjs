import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const start = source.indexOf('  function slideVideoSources(');
const end = source.indexOf('  // Keep the presenter in control', start);
assert.ok(start >= 0 && end > start);

class FakeVideo extends EventTarget {
  constructor() {
    super();
    this.networkState = 0;
    this.duration = 20;
    this.bufferEnd = 0;
    this.buffered = { get length() { return this.owner.bufferEnd ? 1 : 0; }, start: () => 0, end: () => this.bufferEnd, owner: this };
    this.source = null;
    this.preload = 'none';
    this.error = null;
  }
  append(source) { this.source = source; }
  querySelector() { return this.source; }
  replaceChildren() { this.source = null; }
  load() { this.networkState = 1; }
  pause() {}
  progress(seconds) { this.bufferEnd = seconds; this.dispatchEvent(new Event('progress')); }
}
function setup() {
  const first = './one.mp4'; const second = './two.mp4'; const third = './three.mp4';
  const makeSlide = (videos) => ({ visual: { cards: videos.map((video) => ({ video })) } });
  const timers = new Map(); let timerId = 0;
  const videos = new Map();
  const context = {
    slides: [makeSlide([]), makeSlide([first, second]), makeSlide([third])], current: 0,
    preparedVideos: videos, preparedVideoQueue: [], activeVideoWarmup: null,
    isGtaTransitioning: false, gtaIntroVideo: {}, HTMLMediaElement: { NETWORK_EMPTY: 0 },
    experience: { querySelectorAll: () => [] },
    document: { baseURI: 'http://localhost/', createElement: (name) => name === 'video' ? new FakeVideo() : {} },
    makeElement: () => new FakeVideo(), URL,
    setTimeout: (fn) => { const id = ++timerId; timers.set(id, fn); return id; },
    clearTimeout: (id) => timers.delete(id)
  };
  runInNewContext(`${source.slice(start, end)}\nglobalThis.api = { prepareUpcomingVideos, takePreparedVideo };`, context);
  return { context, videos, first, second, third, timers };
}

test('prepares upcoming videos sequentially and reuses the buffered element', () => {
  const { context, videos, first, second } = setup();
  context.api.prepareUpcomingVideos(0);
  const firstVideo = videos.get(first); const secondVideo = videos.get(second);
  assert.equal(firstVideo.preload, 'auto');
  assert.equal(secondVideo.preload, 'none');
  firstVideo.progress(8);
  assert.equal(firstVideo.preload, 'metadata');
  assert.equal(secondVideo.preload, 'auto');
  assert.equal(context.api.takePreparedVideo(first, 'player'), firstVideo);
  assert.equal(firstVideo.className, 'player');
});

test('changing slides cancels stale work and advances when an active video is taken', () => {
  const { context, videos, first, second, third, timers } = setup();
  context.api.prepareUpcomingVideos(0);
  const old = videos.get(first);
  context.api.prepareUpcomingVideos(1);
  assert.equal(videos.get(third).preload, 'auto');
  assert.equal(context.api.takePreparedVideo(third, 'player').preload, 'auto');
  assert.equal(videos.get(first), old);
  assert.equal(old.preload, 'auto');
  old.dispatchEvent(new Event('error'));
  assert.equal(videos.get(second).preload, 'auto');
  context.api.prepareUpcomingVideos(2);
  assert.equal(videos.has(first), false);
  assert.equal(videos.has(second), false);
  assert.equal(timers.size, 1);
});

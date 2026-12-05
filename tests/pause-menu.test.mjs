import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const start = source.indexOf("  document.addEventListener('keydown', (event) => {\n    if (event.key !== 'Escape') return;");
const end = source.indexOf("\n  document.addEventListener('keydown', (event) => {", start + 10);
assert.ok(start >= 0 && end > start, 'Escape handler must be present');

function setup(options = {}) {
  const calls = [];
  const dialog = options.dialog ? { close: () => calls.push('dialog') } : null;
  let handler;
  const context = {
    document: {
      fullscreenElement: null,
      addEventListener: (_type, callback) => { handler = callback; },
      querySelectorAll: () => dialog ? [dialog] : [],
      querySelector: () => options.mood ? { click: () => calls.push('mood') } : null
    },
    pauseMenu: options.pauseDialog ? dialog : {}, tick: () => calls.push('click-sound'),
    closePauseMenu: () => { calls.push('exit-animation'); return true; },
    showcaseSequenceActive: false, closingVideoActive: false,
    chapterDropdownOpen: !!options.chapter, helpOpen: !!options.help, sourcesOpen: !!options.sources,
    setChapterDropdownOpen: () => calls.push('chapter'), toggleHelp: () => calls.push('help'),
    toggleSources: () => calls.push('sources'), openPauseMenu: () => { calls.push('pause'); return true; }
  };
  runInNewContext(source.slice(start, end), context);
  return { calls, press(extra = {}) {
    let prevented = false;
    handler({ key: 'Escape', preventDefault() { prevented = true; }, stopImmediatePropagation() {}, ...extra });
    return prevented;
  } };
}

test('Escape closes the active dialog or panel before opening pause', () => {
  for (const [options, expected] of [
    [{ dialog: true, help: true }, 'dialog'], [{ mood: true, chapter: true }, 'mood'],
    [{ chapter: true, help: true }, 'chapter'], [{ help: true, sources: true }, 'help'],
    [{ sources: true }, 'sources'], [{}, 'pause']
  ]) {
    const env = setup(options);
    assert.equal(env.press(), true);
    assert.deepEqual(env.calls, [expected]);
  }
});

test('Escape runs the pause exit transition before closing', () => {
  const env = setup({ dialog: true, pauseDialog: true });
  assert.equal(env.press(), true);
  assert.deepEqual(env.calls, ['exit-animation', 'click-sound']);
});

test('holding Escape does not close additional layers', () => {
  const env = setup({ dialog: true });
  assert.equal(env.press({ repeat: true }), true);
  assert.deepEqual(env.calls, []);
});

test('pause music fades out and cannot stop a newly reopened menu', () => {
  const musicStart = source.indexOf('  function startPauseMusic()');
  const musicEnd = source.indexOf('  function gameplayVideoIsPlaying()', musicStart);
  let tween;
  let pauses = 0;
  const context = {
    soundOn: true, pauseMenu: { open: true }, pauseExiting: true, introActive: false, launch: { hidden: true },
    welcomeVolume: .82, welcomeAudio: { paused: false, volume: .82, pause() { pauses++; this.paused = true; } },
    window: { gsap: { killTweensOf() {}, to(_target, options) { tween = options; } } }
  };
  runInNewContext(`${source.slice(musicStart, musicEnd)}\nglobalThis.api = { startPauseMusic, fadePauseMusicOut };`, context);
  context.api.fadePauseMusicOut();
  assert.equal(tween.volume, 0);
  assert.ok(tween.duration > 0);
  context.pauseExiting = false;
  tween.onComplete();
  assert.equal(pauses, 0);
  context.pauseMenu.open = false;
  tween.onComplete();
  assert.equal(pauses, 1);
});

test('pause music remains ready while the master is muted and suppresses gameplay music', () => {
  const musicStart = source.indexOf('  function startPauseMusic()');
  const musicEnd = source.indexOf('  function gameplayVideoIsPlaying()', musicStart);
  const backgroundStart = source.indexOf('  function shouldPlayBackgroundMusic()');
  const backgroundEnd = source.indexOf('  function primeBackgroundMusic()', backgroundStart);
  assert.ok(musicStart >= 0 && musicEnd > musicStart && backgroundEnd > backgroundStart);
  let plays = 0;
  const context = {
    soundOn: true, pauseMenu: { open: true }, welcomeVolume: 0.82,
    welcomeAudio: { paused: true, volume: 0, play() { plays++; this.paused = false; return Promise.resolve(); } },
    window: {}, gameStarted: true, backgroundMusicSuppressed: false,
    experience: { classList: { contains: () => false } }, gameplayVideoIsPlaying: () => false
  };
  runInNewContext(`${source.slice(musicStart, musicEnd)}\n${source.slice(backgroundStart, backgroundEnd)}\nglobalThis.api = { startPauseMusic, shouldPlayBackgroundMusic };`, context);
  context.api.startPauseMusic();
  assert.equal(plays, 1);
  assert.equal(context.welcomeAudio.volume, 0.82);
  assert.equal(context.api.shouldPlayBackgroundMusic(), false);
  context.pauseMenu.open = false;
  assert.equal(context.api.shouldPlayBackgroundMusic(), true);
  context.pauseMenu.open = true;
  context.soundOn = false;
  context.welcomeAudio.paused = true;
  context.api.startPauseMusic();
  assert.equal(plays, 2);
});

test('pause exit animates before closing, including without GSAP', () => {
  const begin = source.indexOf('  function closePauseMenu(toTitle = false)');
  const finish = source.indexOf("  pauseMenu.addEventListener('close'", begin);
  assert.ok(begin >= 0 && finish > begin);
  for (const hasGsap of [true, false]) {
    const steps = [];
    const classes = [];
    const timeline = { to(target, options, at) { steps.push({ target, options, at }); return this; } };
    const menu = {
      open: true, classList: { add: (value) => classes.push(value) },
      querySelector: (selector) => selector, querySelectorAll: () => ['resume', 'settings', 'credits', 'main menu'],
      close() { steps.push({ closed: true }); }
    };
    const context = {
      pauseMenu: menu, pauseExiting: false, leavingPauseForTitle: false, reducedMotion: false,
      finishPauseEntrance() {}, fadePauseMusicOut() {},
      window: hasGsap ? { gsap: { timeline: (options) => { steps.push({ onComplete: options.onComplete }); return timeline; } } }
        : { setTimeout: (callback, delay) => { steps.push({ callback, delay }); } }
    };
    runInNewContext(`${source.slice(begin, finish)}\nglobalThis.close = closePauseMenu;`, context);
    assert.equal(context.close(), true);
    assert.ok(classes.includes('is-exiting'));
    if (hasGsap) {
      assert.equal(steps[1].target.length, 4);
      assert.equal(steps[1].options.stagger.from, 'end');
      assert.equal(steps[3].at, 0);
      steps[0].onComplete();
    } else {
      assert.ok(classes.includes('pause-menu--css-exit'));
      assert.equal(steps[0].delay, 400);
      steps[0].callback();
    }
    assert.equal(steps.at(-1).closed, true);
    assert.equal(context.close(), false);
  }
});

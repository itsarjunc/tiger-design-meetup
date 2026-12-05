(() => {
  const $ = (id) => document.getElementById(id);
  const slides = Array.isArray(window.BTG_SLIDES) ? window.BTG_SLIDES : [];
  const sources = Array.isArray(window.BTG_SOURCES) ? window.BTG_SOURCES : [];
  const chapterEntries = [];
  slides.forEach((item, index) => {
    if (item.id === 'closing') {
      chapterEntries.push({ name: 'THE END', code: '', startIndex: index, standalone: true });
      return;
    }
    const name = item.chapter || item.section || 'Opening';
    const lastChapter = chapterEntries.at(-1);
    if (lastChapter?.name === name) return;
    const section = item.section || '';
    const sectionNumber = section.match(/\bCHAPTER\s+(\d+)\b/i)?.[1];
    const isOpening = section.toUpperCase().includes('OPENING');
    const chapterNumber = chapterEntries.filter((chapter) => chapter.code !== 'OPENING').length + 1;
    const number = sectionNumber || (isOpening ? '00' : String(chapterNumber).padStart(2, '0'));
    chapterEntries.push({
      name,
      number,
      code: isOpening ? 'OPENING' : `CHAPTER ${number}`,
      startIndex: index
    });
  });
  const launch = $('launch');
  const experience = $('experience');
  const stage = $('deck-stage');
  const slideNode = $('slide');
  const openingCues = $('opening-cues');
  const emptyState = $('empty-state');
  const sourcesPanel = $('sources-panel');
  const helpPanel = $('help-panel');
  const sourcesShade = $('sources-shade');
  const settingsPanel = $('settings-panel');
  const pauseMenu = $('pause-menu');
  const introVideo = $('intro-video');
  const welcomeAudio = $('welcome-audio');
  const gtaTransition = $('gta-transition');
  const gtaTransitionBackdrop = $('gta-transition-backdrop');
  let gtaIntroVideo = $('gta-intro-video');
  let gtaIntroSource = $('gta-intro-source');
  const gtaTransitionCaption = $('gta-transition-caption');
  const gtaTransitionEyebrow = $('gta-transition-eyebrow');
  const gtaTransitionTitle = $('gta-transition-title');
  const gtaTransitionSubtitle = $('gta-transition-subtitle');
  const backgroundMusic = $('background-music');
  const clickSound = new Audio('./assets/audio/ui/click.wav');
  const hoverSound = new Audio('./assets/audio/ui/hover.wav');
  const warningSound = new Audio('./assets/audio/ui/warning.wav');
  const uiSoundElements = { click: clickSound, hover: hoverSound, warning: warningSound };
  const uiSoundBuffers = {};
  const activeUiSources = {};
  const loadingScreen = $('loading-screen');
  const loadingChapter = $('loading-chapter');
  const chapterIntro = $('chapter-intro');
  const chapterIntroLabel = $('chapter-intro-label');
  const chapterIntroTitle = $('chapter-intro-title');
  const chapterIntroContent = [$('chapter-intro-content'), chapterIntro.querySelector('.loading-screen__center'), chapterIntro.querySelector('.loading-screen__tip')];
  const chapterTipText = $('chapter-tip-text');
  const loadingSpinner = $('loading-spinner');
  const loadingTipText = $('loading-tip-text');
  const disclaimerFlow = $('disclaimer-flow');
  const disclaimerBadge = $('interstitial-badge');
  const disclaimerTitle = $('interstitial-title');
  const disclaimerMessage = $('interstitial-message');
  const disclaimerIcon = $('interstitial-icon');
  const disclaimerStep = $('interstitial-step');
  const disclaimerNext = $('interstitial-next');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const uiSoundVolume = .5;
  const disclaimerMusicVolume = .1;
  const welcomeVolume = .82;
  const backgroundMusicVolume = .02;
  const backgroundMusicFadeDuration = 1.4;
  let backgroundMusicSuppressed = false;
  const loadingTips = [
    'NINTENDO STARTED IN 1889 SELLING JAPANESE PLAYING CARDS.',
    'THE FIRST HOME VIDEO GAME CONSOLE ARRIVED IN 1972.',
    'PONG STARTED AS A WARM-UP PROJECT FOR A NEW ATARI ENGINEER.',
    'THE FIRST HOME CONSOLE USED PLASTIC TV OVERLAYS TO ADD COLOR.'
  ];
  let current = 0;
  let revealStep = 0;
  let revealTimer;
  let sourcesOpen = false;
  let helpOpen = false;
  let pausedVideos = [];
  let pauseReturnFocus = null;
  let leavingPauseForTitle = false;
  let pauseEntranceTimeline;
  let pauseExiting = false;
  let chapterDropdownOpen = false;
  let soundOn = true;
  let audioContext;
  let masterAudioGain;
  const connectedMedia = new WeakSet();
  const masterAudio = { level: 1 };
  const externalAudioUpdates = new Set();
  let masterFadeFrame;
  let buttonClickSoundHandled = false;
  let reducedMotion = prefersReducedMotion;
  let cursorFrameTimer;
  let cursorFramesReady = false;
  let cursorFrame = 0;
  const cursorFrames = Array.from({ length: 60 }, (_, index) => `./assets/cursor/pursuit/frame-${String(index).padStart(2, '0')}.png`);
  const cursorFrameImages = [];
  const cursorOtherImages = new Map();
  let cursorIdleTimer;
  let cursorWakeFrame;
  let cursorWakeTarget;
  let cursorWakeDescriptor;
  let cursorWakeStartedAt;
  let cursorWakeLastDraw = 0;
  let cursorWakeCanvas;
  let introActive = true;
  let gameStarted = false;
  let isLoading = false;
  let isGtaTransitioning = false;
  let gtaTransitionCovered = false;
  let gtaTransitionFinishing = false;
  let gtaTransitionFailed = false;
  let showcaseSequenceActive = false;
  let showcaseSequenceStage = '';
  let showcaseSequenceIndex = 0;
  let showcaseSequenceTimer;
  let showcaseClipFailed = false;
  let pendingMetricEntrance = null;
  let pendingLoadingEntrance = null;
  let slideEntranceTargets = [];
  let closingTimeline = null;
  let closingRevealTween = null;
  let closingRevealPending = false;
  let closingIdleTimer;
  let gtaClipHiddenPath = '';
  let gtaClipFullPath = '';
  let loadingTipIndex = 0;
  let loadingTipTimer;
  let loadingFinishTimer;
  let chapterIntroTimer;
  let chapterIntroTypingTimer;
  let chapterTransitionActive = false;
  let loadingTimeline;
  let chapterExitTimeline;
  let loadingEntryTween;
  let chapterEntryTween;
  let chapterEntryBackdrop;
  let loadingTipPair = [];
  let openingTransitionNode;
  let openingTransitionVideo;
  let openingVideoFallbackTimer;
  let openingVideoStarted = false;
  let openingTransitionFinishing = false;
  let loadingRun = 0;
  const preparedVideos = new Map();
  let preparedVideoQueue = [];
  let activeVideoWarmup = null;
  const preparedImages = new Map();
  let gameTypeCleanup = null;
  let cameraCardCleanup = null;
  let moodCarouselCleanup = null;
  let gameUxCleanup = null;
  let youtubeApiPromise = null;
  const observedGameplayVideos = new WeakSet();
  let disclaimerIndex = 0;
  let disclaimerTransitioning = false;
  const disclaimerSteps = [
    {
      title: 'CONTENT DISCLAIMER',
      message: 'SOME VISUAL CONTENT CONTAINS BLOOD, VIOLENCE, AND GORE. VIEWER DISCRETION IS ADVISED.',
      icon: 'warning'
    },
    {
      title: 'AUDIO RECOMMENDED',
      message: 'FOR THE BEST EXPERIENCE, WE RECOMMEND USING HEADPHONES OR EARPHONES WHILE YOU WATCH.',
      icon: 'headphones'
    }
  ];

  function loadYouTubeIframeApi() {
    if (window.YT?.Player) return Promise.resolve(window.YT);
    if (youtubeApiPromise) return youtubeApiPromise;
    youtubeApiPromise = new Promise((resolve) => {
      const previousReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof previousReady === 'function') previousReady();
        resolve(window.YT?.Player ? window.YT : null);
      };
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        youtubeApiPromise = null;
        resolve(null);
      };
      document.head.append(script);
    });
    return youtubeApiPromise;
  }

  const originalIndex = Math.max(0, slides.findIndex((slide) => slide.number === '01'));
  function urlHashId() {
    let id = window.location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch { /* Leave malformed fragments unmatched. */ }
    return id;
  }

  function isIntroUrl() {
    return urlHashId() === 'intro';
  }

  function slideHash(index) {
    const slide = slides[index];
    if (!slide) return '';
    if (slide.id === 'closing') return '#the-end';
    const id = slide.number ? `slide-${slide.number}` : slide.id || `moment-${String(index + 1).padStart(2, '0')}`;
    return `#${encodeURIComponent(id)}`;
  }

  function slideIndexFromUrl() {
    const id = urlHashId();
    if (!id) return null;
    if (id === 'slide-14') {
      const closingIndex = slides.findIndex((slide) => slide.id === 'closing');
      return closingIndex < 0 ? null : closingIndex;
    }
    const index = slides.findIndex((slide, slideIndex) => slideHash(slideIndex).slice(1) === id);
    return index < 0 ? null : index;
  }

  function syncIntroUrl(mode = 'replace') {
    const hash = '#intro';
    if (window.location.hash === hash) return;
    const url = `${window.location.pathname}${window.location.search}${hash}`;
    window.history[mode === 'push' ? 'pushState' : 'replaceState']({ view: 'intro' }, '', url);
  }

  function syncSlideUrl(index, mode = 'push') {
    const hash = slideHash(index);
    if (!hash || window.location.hash === hash) return;
    const url = `${window.location.pathname}${window.location.search}${hash}`;
    window.history[mode === 'replace' ? 'replaceState' : 'pushState']({ slideIndex: index }, '', url);
  }

  let requestedSlideIndex = slideIndexFromUrl();
  if (requestedSlideIndex === null && !isIntroUrl()) syncIntroUrl('replace');
  const versionPatch = String(Math.floor(Math.random() * 90) + 10);
  $('launch-version').textContent = `VERSION 1.0.${versionPatch}`;
  welcomeAudio.volume = welcomeVolume;
  backgroundMusic.volume = 0;
  clickSound.volume = uiSoundVolume;
  hoverSound.volume = uiSoundVolume;
  warningSound.volume = uiSoundVolume;
  clickSound.preload = 'auto';
  hoverSound.preload = 'auto';
  warningSound.preload = 'auto';
  clickSound.load();
  hoverSound.load();
  warningSound.load();
  backgroundMusic.load();
  preloadUiSounds();
  document.querySelectorAll('audio, video').forEach(connectMediaToMaster);
  Object.values(uiSoundElements).forEach(connectMediaToMaster);
  document.addEventListener('play', (event) => {
    if (event.target instanceof HTMLMediaElement) connectMediaToMaster(event.target);
  }, true);

  const menuChoiceResetTimers = new WeakMap();

  if (prefersReducedMotion) document.documentElement.classList.add('reduce-motion');
  Promise.all(cursorFrames.map((src, index) => new Promise((resolve) => {
    const image = new Image();
    cursorFrameImages[index] = image;
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
    image.src = src;
  }))).then((loaded) => {
    cursorFramesReady = loaded.every(Boolean);
    syncCursorAnimation();
  });
  document.addEventListener('visibilitychange', syncCursorAnimation);
  for (const name of ['precision', 'working', 'unavailable', 'text']) {
    const image = new Image();
    image.src = `./assets/cursor/${name}-small.png`;
    cursorOtherImages.set(new URL(image.src, document.baseURI).href, image);
  }
  document.addEventListener('mousemove', handleCursorMovement, true);
  armCursorIdleTimer();
  syncPreferenceControls();
  syncLaunchChoice();
  animateLaunchChoice($('new-game'), true);
  fillSourcesPanel();
  buildChapterMenu();
  syncFullscreenControls();
  document.addEventListener('fullscreenchange', syncFullscreenControls);
  startIntroMedia();

  function setMenuChoice(menu, choice) {
    const previousId = menu.dataset.activeChoice;
    menu.dataset.activeChoice = choice.id;
    if (previousId !== choice.id) {
      animateLaunchChoice($(previousId), false);
      animateLaunchChoice(choice, true);
    }
  }

  function syncMenuChoice(menu, defaultId) {
    clearTimeout(menuChoiceResetTimers.get(menu));
    const hovered = menu.querySelector('.launch__choice:hover');
    const focused = menu.querySelector('.launch__choice:focus-visible');
    const choice = hovered || focused;
    if (choice) {
      setMenuChoice(menu, choice);
    } else if (menu.dataset.activeChoice !== defaultId) {
      menuChoiceResetTimers.set(menu, setTimeout(() => {
        const visible = menu === pauseMenu ? menu.open : !menu.hidden;
        if (visible && !settingsPanel.open &&
            !menu.querySelector('.launch__choice:hover, .launch__choice:focus-visible')) {
          setMenuChoice(menu, $(defaultId));
        }
      }, 3000));
    }
  }
  function syncLaunchChoice() { syncMenuChoice(launch, 'new-game'); }
  function syncPauseChoice() { syncMenuChoice(pauseMenu, 'pause-resume'); }

  function animateLaunchChoice(button, active, pressed = false) {
    if (!button || !window.gsap) return;
    if (reducedMotion) {
      window.gsap.set(button, { clearProps: 'transform' });
      return;
    }
    const arrow = button.querySelector('.button__arrow');
    window.gsap.to(button, {
      y: 0,
      scale: pressed ? .98 : active ? 1.04 : 1,
      duration: pressed ? .08 : .35,
      ease: pressed ? 'power1.in' : 'power2.out',
      overwrite: 'auto'
    });
    if (arrow) window.gsap.to(arrow, { x: pressed ? 0 : active ? 5 : 0, duration: .22, ease: 'power2.out', overwrite: 'auto' });
  }

  function animateControlButton(button, active, pressed = false) {
    if (!button || !window.gsap || button.classList.contains('camera-card') || button.classList.contains('mood-player__surface')) return;
    if (reducedMotion) {
      window.gsap.set(button, { clearProps: 'transform' });
      return;
    }
    const subtle = button.classList.contains('icon-button');
    window.gsap.to(button, {
      y: pressed ? 0 : active ? (subtle ? -1 : -3) : 0,
      scale: pressed ? .96 : active ? (subtle ? 1.025 : 1.035) : 1,
      duration: pressed ? .08 : .2,
      ease: pressed ? 'power1.in' : active ? 'power2.out' : 'power3.out',
      overwrite: 'auto'
    });
  }

  function syncPreferenceControls() {
    const soundToggle = $('sound-toggle');
    const soundSetting = $('sound-setting');
    const motionSetting = $('motion-setting');
    soundToggle.setAttribute('aria-pressed', String(soundOn));
    soundToggle.setAttribute('aria-label', soundOn ? 'Turn sound off' : 'Turn sound on');
    soundToggle.title = soundOn ? 'Mute sound' : 'Turn sound on';
    $('sound-icon').setAttribute('href', `#icon-${soundOn ? 'volume_up' : 'volume_off'}`);
    soundSetting.setAttribute('aria-pressed', String(soundOn));
    soundSetting.textContent = soundOn ? 'ON' : 'OFF';
    motionSetting.setAttribute('aria-pressed', String(reducedMotion));
    motionSetting.textContent = reducedMotion ? 'ON' : 'OFF';
  }

  function syncFullscreenControls() {
    const isFullscreen = Boolean(document.fullscreenElement);
    const label = isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen';
    [$('launch-fullscreen-toggle'), $('fullscreen-toggle')].forEach((button) => {
      button.setAttribute('aria-label', label);
      button.setAttribute('aria-pressed', String(isFullscreen));
      button.title = label;
    });
    const icon = isFullscreen ? 'fullscreen_exit' : 'fullscreen';
    $('launch-fullscreen-icon').setAttribute('href', `#icon-${icon}`);
    $('fullscreen-icon').setAttribute('href', `#icon-${icon}`);
  }

  async function toggleFullscreen() {
    tick();
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else {
        await $('app').requestFullscreen({ keyboardLock: 'browser' });
        // Chromium uses the Keyboard Lock API; other browsers may use the
        // requestFullscreen option above or reserve Escape for themselves.
        if (navigator.keyboard?.lock) {
          try { await navigator.keyboard.lock(['Escape']); } catch { /* Fullscreen still works without keyboard lock. */ }
        }
      }
    } catch { $('live-message').textContent = 'Fullscreen is not available in this browser.'; }
    syncFullscreenControls();
  }

  function connectMediaToMaster(media) {
    if (!audioContext || !masterAudioGain || connectedMedia.has(media)) return;
    try {
      audioContext.createMediaElementSource(media).connect(masterAudioGain);
      connectedMedia.add(media);
    } catch { /* Some browsers cannot route a particular media element. */ }
  }

  function updateMasterAudio() {
    if (masterAudioGain) masterAudioGain.gain.value = masterAudio.level;
    externalAudioUpdates.forEach((update) => update(masterAudio.level));
  }

  function setSound(value) {
    soundOn = Boolean(value);
    syncPreferenceControls();
    unlockUiAudio();
    cancelAnimationFrame(masterFadeFrame);
    const startLevel = masterAudio.level;
    const target = soundOn ? 1 : 0;
    const startTime = performance.now();
    const fade = (now) => {
      const progress = Math.min(1, (now - startTime) / 400);
      masterAudio.level = startLevel + (target - startLevel) * progress;
      updateMasterAudio();
      if (progress < 1) masterFadeFrame = requestAnimationFrame(fade);
    };
    masterFadeFrame = requestAnimationFrame(fade);
  }

  function startIntroMedia() {
    if (!introActive || launch.hidden) return;
    if (reducedMotion) introVideo.pause();
    else if (introVideo.paused) {
      try { introVideo.play()?.catch(() => {}); } catch { /* Background video is optional. */ }
    }
    if (welcomeAudio.paused) {
      try { welcomeAudio.play()?.catch(() => {}); } catch { /* Browser autoplay may need user interaction. */ }
    }
  }

  function stopIntroMedia() {
    introVideo.pause();
    introVideo.currentTime = 0;
    welcomeAudio.pause();
    welcomeAudio.currentTime = 0;
    welcomeAudio.volume = welcomeVolume;
  }

  function startPauseMusic() {
    if (!pauseMenu.open) return;
    window.gsap?.killTweensOf(welcomeAudio);
    if (welcomeAudio.paused) {
      welcomeAudio.volume = 0;
      try { welcomeAudio.play()?.catch(() => {}); } catch { /* Audio is an optional enhancement. */ }
    }
    if (window.gsap) window.gsap.to(welcomeAudio, { volume: welcomeVolume, duration: .6, ease: 'power1.out', overwrite: 'auto' });
    else welcomeAudio.volume = welcomeVolume;
  }

  function fadePauseMusicOut() {
    window.gsap?.killTweensOf(welcomeAudio);
    const finish = () => {
      if (pauseMenu.open && !pauseExiting) return;
      if (introActive && !launch.hidden) return;
      welcomeAudio.pause();
      welcomeAudio.volume = welcomeVolume;
    };
    if (window.gsap && !welcomeAudio.paused) {
      window.gsap.to(welcomeAudio, { volume: 0, duration: .4, ease: 'power1.inOut', overwrite: 'auto', onComplete: finish });
    } else finish();
  }

  function gameplayVideoIsPlaying() {
    if (isGtaTransitioning) return true;
    const audibleOpeningTransition = isLoading && openingTransitionVideo
      && !openingTransitionVideo.paused && !openingTransitionVideo.ended && !openingTransitionVideo.muted;
    const audibleSlideVideoIsPlaying = [...experience.querySelectorAll('video')]
      .some((video) => !video.paused && !video.ended && !video.muted && video.volume > 0);
    return audibleOpeningTransition || audibleSlideVideoIsPlaying;
  }

  function shouldPlayBackgroundMusic() {
    return gameStarted && !pauseMenu.open && !backgroundMusicSuppressed && !experience.classList.contains('experience--closing') && !gameplayVideoIsPlaying();
  }

  function primeBackgroundMusic() {
    if (!backgroundMusic.paused) return;
    backgroundMusic.volume = 0;
    try { backgroundMusic.play()?.catch(() => {}); } catch { /* The browser may still require a fresh user gesture. */ }
  }

  function syncBackgroundMusic(duration = backgroundMusicFadeDuration) {
    const shouldPlay = shouldPlayBackgroundMusic();
    const shouldKeepRunning = gameStarted && !pauseMenu.open;
    window.gsap?.killTweensOf(backgroundMusic);
    if (shouldPlay) {
      if (backgroundMusic.paused) {
        try { backgroundMusic.play()?.catch(() => {}); } catch { /* Background music is an optional enhancement. */ }
      }
      if (window.gsap) {
        window.gsap.to(backgroundMusic, { volume: backgroundMusicVolume, duration, ease: 'power1.inOut', overwrite: 'auto' });
      } else backgroundMusic.volume = backgroundMusicVolume;
      return;
    }

    if (shouldKeepRunning && backgroundMusic.paused) primeBackgroundMusic();
    const pauseWhenSilent = () => {
      if (shouldPlayBackgroundMusic()) return;
      if (gameStarted && !pauseMenu.open) return;
      backgroundMusic.pause();
      if (!gameStarted) {
        try { backgroundMusic.currentTime = 0; } catch { /* Resetting is optional while metadata loads. */ }
      }
    };
    if (backgroundMusic.paused || backgroundMusic.volume === 0) {
      backgroundMusic.volume = 0;
      pauseWhenSilent();
    } else if (window.gsap && duration > 0) {
      window.gsap.to(backgroundMusic, { volume: 0, duration, ease: 'power1.inOut', overwrite: 'auto', onComplete: pauseWhenSilent });
    } else {
      backgroundMusic.volume = 0;
      pauseWhenSilent();
    }
  }

  function observeGameplayVideo(video) {
    if (!video || observedGameplayVideos.has(video)) return;
    observedGameplayVideos.add(video);
    ['play', 'playing', 'pause', 'ended', 'error'].forEach((eventName) => {
      video.addEventListener(eventName, () => syncBackgroundMusic());
    });
  }

  function startOpeningVideoAudio(video = openingTransitionVideo) {
    if (reducedMotion || !video || video.ended) return;
    window.gsap?.killTweensOf(video);
    video.muted = false;
    video.volume = 0;
    if (window.gsap) {
      window.gsap.to(video, { volume: 1, duration: 1.5, ease: 'power1.out', overwrite: 'auto' });
    } else video.volume = 1;
    syncBackgroundMusic();
  }

  function fadeOutOpeningVideoAudio(duration = 2.2, video = openingTransitionVideo) {
    if (!video) return;
    window.gsap?.killTweensOf(video);
    const mute = () => {
      video.volume = 0;
      video.muted = true;
      syncBackgroundMusic();
    };
    if (video.muted || video.volume === 0) {
      mute();
      return;
    }
    if (window.gsap && duration > 0) {
      window.gsap.to(video, {
        volume: 0, duration, ease: 'power1.out', overwrite: 'auto', onComplete: mute
      });
    } else mute();
  }

  function fadeWelcomeMusicForDisclaimer() {
    if (welcomeAudio.paused) return;
    if (window.gsap) {
      window.gsap.to(welcomeAudio, { volume: disclaimerMusicVolume, duration: 1.8, ease: 'power1.out', overwrite: 'auto' });
    } else {
      welcomeAudio.volume = disclaimerMusicVolume;
    }
  }

  function syncCursorAnimation() {
    clearInterval(cursorFrameTimer);
    cursorFrameTimer = undefined;
    if (!cursorFramesReady || reducedMotion || document.hidden) {
      document.documentElement.style.removeProperty('--cursor-art');
      cursorFrame = 0;
      return;
    }
    cursorFrameTimer = setInterval(() => {
      cursorFrame = (cursorFrame + 1) % cursorFrames.length;
      document.documentElement.style.setProperty('--cursor-art', `url("${cursorFrames[cursorFrame]}")`);
    }, 100);
  }

  function armCursorIdleTimer() {
    clearTimeout(cursorIdleTimer);
    cursorIdleTimer = setTimeout(() => {
      stopCursorWake();
      document.documentElement.classList.add('cursor-idle');
    }, 10000);
  }

  function stopCursorWake() {
    cancelAnimationFrame(cursorWakeFrame);
    cursorWakeFrame = undefined;
    cursorWakeTarget = null;
    document.documentElement.classList.remove('cursor-waking');
    document.documentElement.style.removeProperty('--wake-cursor');
  }

  function readCursorWakeDescriptor(target) {
    const root = document.documentElement;
    const waking = root.classList.contains('cursor-waking');
    root.classList.remove('cursor-waking');
    const cursor = window.getComputedStyle(target).cursor;
    if (waking) root.classList.add('cursor-waking');
    const match = cursor.match(/url\(["']?([^"')]+)["']?\)\s*(\d+)\s+(\d+)/);
    if (!match) return { image: null, x: 5, y: 0 };
    const src = new URL(match[1], document.baseURI).href;
    return { image: cursorOtherImages.get(src) || null, x: Number(match[2]), y: Number(match[3]) };
  }

  function drawCursorWake(now) {
    if (reducedMotion || document.hidden) { stopCursorWake(); return; }
    const progress = Math.min(1, (now - cursorWakeStartedAt) / 1000);
    if (progress >= 1) { stopCursorWake(); return; }
    if (now - cursorWakeLastDraw >= 16 || progress === 0) {
      const descriptor = cursorWakeDescriptor;
      const image = descriptor.image || cursorFrameImages[cursorFrame];
      if (!image?.complete || !image.naturalWidth) { stopCursorWake(); return; }
      const elapsed = now - cursorWakeStartedAt;
      const grow = Math.min(1, elapsed / 120);
      const settle = Math.max(0, (elapsed - 120) / 880);
      const emphasis = elapsed < 120 ? 1 - (1 - grow) ** 3 : 1 - settle * settle * (3 - 2 * settle);
      const scale = 1 + .5 * emphasis;
      const canvas = cursorWakeCanvas ||= document.createElement('canvas');
      canvas.width = Math.round(image.naturalWidth * scale);
      canvas.height = Math.round(image.naturalHeight * scale);
      try {
        const context = canvas.getContext('2d');
        if (!context) { stopCursorWake(); return; }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        document.documentElement.style.setProperty('--wake-cursor', `url("${canvas.toDataURL()}") ${Math.round(descriptor.x * scale)} ${Math.round(descriptor.y * scale)}, default`);
      } catch { stopCursorWake(); return; }
      cursorWakeLastDraw = now;
    }
    cursorWakeFrame = requestAnimationFrame(drawCursorWake);
  }

  function handleCursorMovement(event) {
    const root = document.documentElement;
    const wasIdle = root.classList.contains('cursor-idle');
    root.classList.remove('cursor-idle');
    armCursorIdleTimer();
    if ((wasIdle || cursorWakeFrame !== undefined) && event.target !== cursorWakeTarget) {
      cursorWakeTarget = event.target;
      cursorWakeDescriptor = readCursorWakeDescriptor(event.target);
    }
    if (!wasIdle || reducedMotion) return;
    stopCursorWake();
    cursorWakeTarget = event.target;
    cursorWakeDescriptor = readCursorWakeDescriptor(event.target);
    cursorWakeStartedAt = performance.now();
    cursorWakeLastDraw = 0;
    // Draw before overriding the native cursor so a slow asset never leaves it invisible.
    drawCursorWake(cursorWakeStartedAt);
    if (cursorWakeFrame !== undefined) root.classList.add('cursor-waking');
  }

  function setReducedMotion(value) {
    reducedMotion = Boolean(value);
    if (reducedMotion) { stopCursorWake(); finishPauseEntrance(); }
    document.documentElement.classList.toggle('reduce-motion', reducedMotion);
    syncCursorAnimation();
    if (reducedMotion) introVideo.pause();
    else startIntroMedia();
    const openingVideo = slideNode.querySelector('.opening-video');
    if (openingVideo) {
      openingVideo.autoplay = !reducedMotion;
      if (reducedMotion) openingVideo.pause();
      else if (openingVideo.paused && !pauseMenu.open) openingVideo.play()?.catch(() => {});
    }
    if (reducedMotion) {
      fadeOutOpeningVideoAudio(.25, openingTransitionVideo);
    } else if (isLoading && openingTransitionVideo) {
      startOpeningVideoAudio(openingTransitionVideo);
    }
    syncPreferenceControls();
    $('live-message').textContent = reducedMotion ? 'Reduced motion enabled.' : 'Full motion enabled.';
    tick();
  }

  function setMotion(targets, fromVars, toVars) {
    if (window.gsap && !reducedMotion) window.gsap.fromTo(targets, fromVars, toVars);
    else if (window.gsap) window.gsap.set(targets, { autoAlpha: 1, x: 0, y: 0, scale: 1 });
    else {
      for (const target of (targets instanceof Element ? [targets] : targets)) {
        if (!target) continue;
        target.style.opacity = '1';
        target.style.visibility = 'visible';
        target.style.transform = '';
      }
    }
  }

  function preloadUiSounds() {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    try { audioContext ||= new AudioCtor(); } catch { return; }
    const context = audioContext;
    masterAudioGain ||= context.createGain();
    masterAudioGain.connect(context.destination);
    for (const [name, url] of Object.entries({
      click: './assets/audio/ui/click.wav',
      hover: './assets/audio/ui/hover.wav',
      warning: './assets/audio/ui/warning.wav'
    })) {
      fetch(url)
        .then((response) => {
          if (!response.ok) throw new Error(`Unable to load ${name} sound`);
          return response.arrayBuffer();
        })
        .then((data) => context.decodeAudioData(data))
        .then((buffer) => { uiSoundBuffers[name] = buffer; })
        .catch(() => {});
    }
  }

  function unlockUiAudio() {
    if (!audioContext || audioContext.state !== 'suspended') return;
    audioContext.resume().catch(() => {});
  }

  function playUiSound(name) {
    if (!soundOn) return;
    const audio = uiSoundElements[name];
    const buffer = uiSoundBuffers[name];
    if (!audio) return;
    unlockUiAudio();
    if (audioContext && buffer && audioContext.state === 'running') {
      try {
        const now = audioContext.currentTime;
        const previous = activeUiSources[name];
        if (previous) {
          if (name === 'hover') {
            const releaseEnd = now + .055;
            previous.gain.gain.cancelScheduledValues(now);
            previous.gain.gain.setValueAtTime(previous.gain.gain.value, now);
            previous.gain.gain.linearRampToValueAtTime(0, releaseEnd);
            previous.source.stop(releaseEnd + .005);
          } else previous.source.stop(now);
        }
        const source = audioContext.createBufferSource();
        const gain = audioContext.createGain();
        source.buffer = buffer;
        gain.gain.setValueAtTime(uiSoundVolume, now);
        source.connect(gain).connect(masterAudioGain);
        activeUiSources[name] = { source, gain };
        source.onended = () => {
          if (activeUiSources[name]?.source === source) delete activeUiSources[name];
        };
        source.start(now);
        return;
      } catch { /* Fall back to the preloaded audio element. */ }
    }
    try {
      if (name === 'hover') {
        if (!audio.paused) audio.pause();
        if (audio.currentTime > 0) audio.currentTime = 0;
        audio.play()?.catch(() => {});
        return;
      }
      if (!audio.paused) audio.pause();
      if (audio.currentTime > 0) audio.currentTime = 0;
      audio.play()?.catch(() => {});
    } catch { /* Button audio is an optional enhancement. */ }
  }

  function tick() {
    if (buttonClickSoundHandled) return;
    playUiSound('click');
  }

  function hoverTick() { playUiSound('hover'); }

  function playLoadingSound() {
    if (!soundOn) return;
    try {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return;
      audioContext ||= new AudioCtor();
      if (audioContext.state === 'suspended') audioContext.resume();
      const now = audioContext.currentTime;
      [247, 370, 554].forEach((frequency, index) => {
        const start = now + index * .1;
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(frequency * .72, start);
        oscillator.frequency.exponentialRampToValueAtTime(frequency, start + .24);
        gain.gain.setValueAtTime(.0001, start);
        gain.gain.exponentialRampToValueAtTime(.062 * uiSoundVolume, start + .045);
        gain.gain.exponentialRampToValueAtTime(.0001, start + .58);
        oscillator.connect(gain).connect(masterAudioGain);
        oscillator.start(start);
        oscillator.stop(start + .6);
      });
    } catch { /* Loading audio is an optional enhancement. */ }
  }

  function cycleLoadingTip(target = loadingTipText) {
    if (loadingTipIndex >= 1) return;
    loadingTipIndex = 1;
    const showNextTip = () => { target.textContent = loadingTipPair[loadingTipIndex]; };
    if (window.gsap && !reducedMotion) {
      window.gsap.to(target, {
        autoAlpha: 0,
        y: -4,
        duration: .16,
        onComplete: () => {
          showNextTip();
          window.gsap.fromTo(target, { autoAlpha: 0, y: 5 }, { autoAlpha: 1, y: 0, duration: .24, ease: 'power2.out' });
        }
      });
    } else showNextTip();
  }

  function preloadExperienceAssets() {
    if (document.fonts?.load) {
      ['400 20px "BF Body"', '350 14px "BF Utility"', '700 48px "BF Display"', '700 18px "BF Heading"']
        .forEach((font) => document.fonts.load(font).catch(() => {}));
    }
    fetch('./assets/brand/beyond-the-game-logo.svg', { cache: 'force-cache' }).catch(() => {});
    fetch('./assets/brand/beyond-the-game-logo-white.svg', { cache: 'force-cache' }).catch(() => {});
    prepareImage('./assets/images/chap-2.png?v=2');
  }

  function prepareImage(src) {
    if (preparedImages.has(src)) return;
    const image = new Image();
    image.decoding = 'async';
    image.onerror = () => { if (preparedImages.get(src) === image) preparedImages.delete(src); };
    preparedImages.set(src, image);
    image.src = src;
    image.decode?.().catch(() => {});
  }

  function prepareSlideImages(index) {
    const collect = (value, key = '') => {
      if (typeof value === 'string' && /^(image|previewImage|poster|snapshot)$/i.test(key)) {
        prepareImage(value);
      } else if (Array.isArray(value)) value.forEach((item) => collect(item));
      else if (value && typeof value === 'object') Object.entries(value).forEach(([name, item]) => collect(item, name));
    };
    const slide = slides[index];
    collect(slide);
    const backgrounds = {
      '01': ['./assets/images/covers/slide-1-bg.jpg', './assets/images/backgrounds/opening-poster.svg'],
      '02': ['./assets/images/backgrounds/gta-bg.png'],
      '03': ['./assets/images/backgrounds/esports-bg.jpeg']
    };
    (backgrounds[slide?.number] || []).forEach(prepareImage);
    if (slide?.visual?.type === 'camera-cards') {
      ['first-person', 'third-person', 'top-down', 'side-view'].forEach((name) => {
        prepareImage(`./assets/images/camera-views/${name}-generated.png`);
      });
    }
  }

  function slideVideoSources(slide) {
    const visual = slide?.visual;
    if (!visual) return [];
    return [...new Set([
      visual.video?.source,
      ...(visual.cards || []).map((entry) => entry.video),
      ...(visual.games || []).map((entry) => entry.clip),
      ...(visual.examples || []).map((entry) => entry.video)
    ].filter((src) => typeof src === 'string'))];
  }

  // Warm one video at a time and retain its element so playback can reuse its buffer.
  function pumpPreparedVideos() {
    if (activeVideoWarmup) return;
    while (preparedVideoQueue.length) {
      const src = preparedVideoQueue.shift();
      const video = preparedVideos.get(src);
      if (!video || video.error) continue;
      let timer;
      const finish = () => {
        if (activeVideoWarmup?.video !== video) return;
        ['progress', 'canplaythrough', 'error'].forEach((name) => video.removeEventListener(name, check));
        clearTimeout(timer);
        activeVideoWarmup = null;
        if (preparedVideos.get(src) === video) video.preload = 'metadata';
        if (video.error && preparedVideos.get(src) === video) preparedVideos.delete(src);
        pumpPreparedVideos();
      };
      const check = (event) => {
        if (event.type === 'error' || event.type === 'canplaythrough') return finish();
        try {
          const goal = Number.isFinite(video.duration) ? Math.min(8, video.duration) : 8;
          if (video.buffered.length && video.buffered.start(0) <= .1 && video.buffered.end(0) >= goal) finish();
        } catch { /* Metadata and buffered ranges may not be available yet. */ }
      };
      activeVideoWarmup = { video, finish };
      ['progress', 'canplaythrough', 'error'].forEach((name) => video.addEventListener(name, check));
      timer = setTimeout(finish, 12000);
      video.preload = 'auto';
      if (video.networkState === HTMLMediaElement.NETWORK_EMPTY) video.load();
      check({ type: 'progress' });
      return;
    }
  }

  function prepareUpcomingVideos(index = current) {
    // Stop scheduling stale work before switching the lookahead window.
    preparedVideoQueue = [];
    activeVideoWarmup?.finish();
    if (slides[index + 1]?.visual?.type === 'closing') {
      $('closing-background-video').preload = 'auto';
    }
    if (slides[index]?.number === '01' && !isGtaTransitioning) gtaIntroVideo.preload = 'auto';
    const upcomingClips = slideVideoSources(slides[index + 1]);
    const currentClips = slideVideoSources(slides[index]);
    const clips = [...new Set([...upcomingClips, ...currentClips])];
    const wanted = new Set(clips);
    for (const [src, video] of preparedVideos) {
      if (wanted.has(src)) continue;
      video.pause();
      video.replaceChildren();
      video.load();
      preparedVideos.delete(src);
    }
    const activeSources = new Set([...experience.querySelectorAll('video')].flatMap((video) => [
      video.currentSrc, video.src, video.querySelector('source')?.src
    ]).filter(Boolean));
    for (const src of clips) {
      if (activeSources.has(new URL(src, document.baseURI).href)) continue;
      let video = preparedVideos.get(src);
      if (!video) {
        video = document.createElement('video');
        video.preload = 'none';
        video.muted = true;
        video.defaultMuted = true;
        video.playsInline = true;
        const source = document.createElement('source');
        source.src = src;
        source.type = 'video/mp4';
        video.append(source);
        preparedVideos.set(src, video);
      }
      preparedVideoQueue.push(src);
    }
    pumpPreparedVideos();
  }

  function takePreparedVideo(src, className) {
    const video = preparedVideos.get(src) || makeElement('video');
    preparedVideos.delete(src);
    if (activeVideoWarmup?.video === video) activeVideoWarmup.finish();
    video.className = className;
    if (!video.querySelector('source')) {
      const source = makeElement('source');
      source.src = src;
      source.type = 'video/mp4';
      video.append(source);
    }
    return video;
  }

  // Keep the presenter in control if a request fails or stalls.
  function showClipLoader(container, video, onReady = () => {}) {
    const loader = makeElement('span', 'clip-loader');
    loader.setAttribute('role', 'status');
    loader.setAttribute('aria-label', 'Loading video');
    container.append(loader);
    const controller = new AbortController();
    let finished = false;
    let timeout;
    const waiting = () => {
      loader.classList.remove('clip-loader--error');
      loader.setAttribute('aria-label', 'Loading video');
      loader.replaceChildren(makeElement('span', 'clip-loader__spinner'));
      clearTimeout(timeout);
      timeout = setTimeout(problem, 20000);
    };
    const problem = () => {
      if (finished) return;
      clearTimeout(timeout);
      loader.classList.add('clip-loader--error');
      loader.setAttribute('aria-label', 'Video could not be loaded');
      const message = makeElement('span', '', 'VIDEO COULD NOT BE LOADED');
      const retry = makeElement('button', 'clip-loader__retry', 'RETRY VIDEO');
      retry.type = 'button';
      retry.addEventListener('click', () => { waiting(); video.load(); });
      loader.replaceChildren(message, retry);
    };
    const finish = () => {
      if (finished || video.readyState < 2 || video.error) return;
      finished = true;
      clearTimeout(timeout);
      controller.abort();
      loader.remove();
      onReady();
    };
    video.addEventListener('loadeddata', finish, { signal: controller.signal });
    video.addEventListener('canplay', finish, { signal: controller.signal });
    video.addEventListener('error', problem, { signal: controller.signal });
    waiting();
    if (video.error) problem();
    else finish();
    return () => { finished = true; clearTimeout(timeout); controller.abort(); loader.remove(); };
  }

  // Draw every buffered time range, including gaps left by seeking.
  function updateBufferedTrack(progress, ranges, duration) {
    if (!Number.isFinite(duration) || duration <= 0 || !ranges?.length) {
      progress.style.removeProperty('--buffered-ranges');
      return;
    }
    const stops = ['transparent 0%'];
    for (let index = 0; index < ranges.length; index += 1) {
      const start = Math.max(0, Math.min(100, ranges.start(index) / duration * 100));
      const end = Math.max(start, Math.min(100, ranges.end(index) / duration * 100));
      if (end <= start) continue;
      stops.push(`transparent ${start}%`, `rgba(242, 240, 233, .65) ${start}%`,
        `rgba(242, 240, 233, .65) ${end}%`, `transparent ${end}%`);
    }
    stops.push('transparent 100%');
    progress.style.setProperty('--buffered-ranges', `linear-gradient(to right, ${stops.join(', ')})`);
  }

  function createBufferingIndicator(container, status) {
    const indicator = makeElement('div', 'video-buffering');
    indicator.hidden = true;
    indicator.setAttribute('aria-hidden', 'true');
    indicator.append(makeElement('span', 'video-buffering__spinner'));
    container.append(indicator);
    let timer;
    const hide = () => {
      clearTimeout(timer);
      indicator.hidden = true;
      if (status.textContent === 'BUFFERING') status.textContent = '';
    };
    return {
      showIf(check = () => true) {
        clearTimeout(timer);
        timer = setTimeout(() => {
          if (!check()) return;
          indicator.hidden = false;
          status.textContent = 'BUFFERING';
        }, 200);
      },
      hide,
      dispose() { hide(); indicator.remove(); }
    };
  }

  function watchVideoBuffering(video, indicator) {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    const waiting = () => indicator.showIf(() => !video.error && !video.ended &&
      (video.seeking || !video.paused));
    const settled = () => {
      if (!video.seeking && (video.paused || video.readyState >= 3)) indicator.hide();
      else waiting();
    };
    video.addEventListener('waiting', waiting, options);
    video.addEventListener('seeking', waiting, options);
    video.addEventListener('seeked', settled, options);
    video.addEventListener('canplay', settled, options);
    ['playing', 'pause', 'ended', 'error', 'emptied'].forEach((eventName) =>
      video.addEventListener(eventName, () => indicator.hide(), options));
    return () => { controller.abort(); indicator.dispose(); };
  }

  function finishLoading() {
    if (!isLoading || openingTransitionFinishing) return;
    window.clearTimeout(loadingTipTimer);
    window.clearTimeout(loadingFinishTimer);
    window.clearTimeout(openingVideoFallbackTimer);
    const target = $('slide-visual');
    const targetRect = target.getBoundingClientRect();
    const appRect = $('app').getBoundingClientRect();
    const complete = () => {
      const visual = target.querySelector('.visual');
      if (openingTransitionVideo && visual) visual.append(openingTransitionVideo);
      openingTransitionNode?.remove();
      openingTransitionNode = null;
      openingTransitionVideo = null;
      openingVideoStarted = false;
      openingTransitionFinishing = false;
      loadingScreen.hidden = true;
      loadingScreen.setAttribute('aria-hidden', 'true');
      experience.inert = false;
      experience.removeAttribute('aria-hidden');
      isLoading = false;
      gameStarted = true;
      openingCues.classList.remove('opening-cues--pending');
      const startEntrance = pendingLoadingEntrance;
      pendingLoadingEntrance = null;
      startEntrance?.();
      backgroundMusicSuppressed = false;
      syncBackgroundMusic();
      $('slide-title').setAttribute('tabindex', '-1');
      $('slide-title').focus({ preventScroll: true });
    };

    if (!openingTransitionNode || !openingTransitionVideo || reducedMotion || !window.gsap || !targetRect.width || !targetRect.height) {
      backgroundMusicSuppressed = true;
      syncBackgroundMusic(.25);
      fadeOutOpeningVideoAudio(.25, openingTransitionVideo);
      complete();
      return;
    }

    openingTransitionFinishing = true;
    const cut = Math.max(18, Math.min(34, window.innerWidth * .025));
    const cutX = Math.min(48, (cut / targetRect.width) * 100);
    const cutY = Math.min(48, (cut / targetRect.height) * 100);
    const finalClip = `polygon(0% 0%, 100% 0%, 100% ${100 - cutY}%, ${100 - cutX}% 100%, 0% 100%)`;
    window.gsap.set(openingTransitionNode, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 100% 100%, 0% 100%)' });
    window.gsap.to(openingTransitionNode, {
      top: targetRect.top - appRect.top,
      left: targetRect.left - appRect.left,
      width: targetRect.width,
      height: targetRect.height,
      clipPath: finalClip,
      duration: 1.15,
      ease: 'power3.inOut',
      onStart: () => {
        backgroundMusicSuppressed = true;
        syncBackgroundMusic(.25);
        fadeOutOpeningVideoAudio(1.15, openingTransitionVideo);
      },
      onComplete: complete
    });
  }

  function skipOpeningSequence() {
    loadingRun += 1;
    window.clearTimeout(loadingTipTimer);
    window.clearTimeout(loadingFinishTimer);
    window.clearTimeout(chapterIntroTimer);
    window.clearInterval(chapterIntroTypingTimer);
    window.clearTimeout(openingVideoFallbackTimer);
    fadeOutOpeningVideoAudio(.25, openingTransitionVideo);
    loadingTimeline?.kill();
    loadingTimeline = null;
    loadingEntryTween?.kill();
    loadingEntryTween = null;
    finishOpeningChapterEntry();
    resetChapterExit(loadingScreen, [loadingChapter, loadingScreen.querySelector('.loading-screen__center'), loadingScreen.querySelector('.loading-screen__tip')]);
    window.gsap?.killTweensOf(openingTransitionNode);
    window.gsap?.killTweensOf(chapterIntro);
    chapterIntro.hidden = true;
    chapterIntro.style.removeProperty('opacity');
    chapterIntro.style.removeProperty('visibility');
    openingTransitionNode?.remove();
    openingTransitionNode = null;
    openingTransitionVideo = null;
    openingVideoStarted = false;
    openingTransitionFinishing = false;
    window.gsap?.killTweensOf([launch, loadingScreen, loadingTipText, loadingSpinner, disclaimerFlow, disclaimerBadge, disclaimerTitle, disclaimerMessage, disclaimerNext, disclaimerStep, welcomeAudio]);
    isLoading = false;
    try { window.sessionStorage.setItem('btg-content-notice-accepted', 'true'); } catch { /* Session storage is optional. */ }
    disclaimerTransitioning = false;
    introActive = false;
    gameStarted = true;
    backgroundMusicSuppressed = false;
    primeBackgroundMusic();
    stopIntroMedia();
    disclaimerFlow.hidden = true;
    disclaimerFlow.setAttribute('aria-hidden', 'true');
    loadingScreen.hidden = true;
    loadingScreen.setAttribute('aria-hidden', 'true');
    launch.hidden = true;
    launch.inert = true;
    launch.setAttribute('aria-hidden', 'true');
    experience.hidden = false;
    experience.inert = false;
    experience.setAttribute('aria-hidden', 'false');
    setMotion(experience, { autoAlpha: 0 }, { autoAlpha: 1, duration: .25, ease: 'power2.out' });
    render(requestedSlideIndex ?? originalIndex, true);
    syncBackgroundMusic();
    $('live-message').textContent = 'Opening sequence skipped.';
    $('slide-title').setAttribute('tabindex', '-1');
    $('slide-title').focus({ preventScroll: true });
  }

  function setDisclaimerStep(index, animate = false) {
    const updateContent = () => {
      const step = disclaimerSteps[index];
      disclaimerTitle.textContent = step.title;
      disclaimerMessage.textContent = step.message;
      disclaimerNext.textContent = index === disclaimerSteps.length - 1 ? 'START' : 'NEXT';
      disclaimerIcon.setAttribute('href', `#icon-${step.icon}`);
      disclaimerBadge.classList.toggle('interstitial__badge--audio', index === 1);
      disclaimerStep.textContent = `${index + 1}/2`;
      disclaimerStep.setAttribute('aria-label', `Step ${index + 1} of 2`);
      playUiSound('warning');
    };
    const content = [disclaimerBadge, disclaimerTitle, disclaimerMessage, disclaimerNext, disclaimerStep];
    if (!animate || !window.gsap || reducedMotion) {
      updateContent();
      disclaimerTransitioning = false;
      return;
    }
    disclaimerTransitioning = true;
    window.gsap.to(content, {
      autoAlpha: 0,
      y: -5,
      duration: .14,
      stagger: .025,
      onComplete: () => {
        updateContent();
        window.gsap.fromTo(content, { autoAlpha: 0, y: 10 }, {
          autoAlpha: 1,
          y: 0,
          duration: .28,
          stagger: .09,
          ease: 'power2.out',
          onComplete: () => { disclaimerTransitioning = false; }
        });
      }
    });
  }

  function syncDisclaimerMessageHeight() {
    if (disclaimerFlow.hidden) return;
    const messageWidth = disclaimerMessage.getBoundingClientRect().width;
    if (!messageWidth) return;
    const probe = disclaimerMessage.cloneNode(false);
    probe.removeAttribute('id');
    Object.assign(probe.style, {
      position: 'fixed', left: '-10000px', top: '0', display: 'block',
      width: `${messageWidth}px`, maxWidth: 'none',
      height: 'auto', minHeight: '0', flex: 'none', margin: '0', visibility: 'hidden'
    });
    document.body.append(probe);
    let maxHeight = 0;
    for (const step of disclaimerSteps) {
      probe.textContent = step.message;
      maxHeight = Math.max(maxHeight, probe.getBoundingClientRect().height);
    }
    probe.remove();
    disclaimerMessage.style.setProperty('--interstitial-message-height', `${Math.ceil(maxHeight)}px`);
  }

  function showContentWarning() {
    if (isLoading || !experience.hidden || !disclaimerFlow.hidden) return;
    if (settingsPanel.open) settingsPanel.close();
    introActive = false;
    introVideo.pause();
    launch.setAttribute('aria-hidden', 'true');
    launch.inert = true;
    fadeWelcomeMusicForDisclaimer();
    disclaimerIndex = 0;
    disclaimerFlow.hidden = false;
    disclaimerFlow.removeAttribute('aria-hidden');
    setDisclaimerStep(disclaimerIndex);
    syncDisclaimerMessageHeight();
    if (window.gsap && !reducedMotion) {
      const content = [disclaimerBadge, disclaimerTitle, disclaimerMessage, disclaimerNext, disclaimerStep];
      disclaimerTransitioning = true;
      window.gsap.set(content, { autoAlpha: 0, y: 10 });
      window.gsap.fromTo(disclaimerFlow, { autoAlpha: 0 }, { autoAlpha: 1, duration: .24, ease: 'power2.out' });
      window.gsap.to(content, {
        autoAlpha: 1,
        y: 0,
        duration: .28,
        stagger: .09,
        ease: 'power2.out',
        onComplete: () => { disclaimerTransitioning = false; }
      });
    }
    disclaimerNext.focus();
  }

  function advanceDisclaimer() {
    if (disclaimerTransitioning) return;
    tick();
    if (disclaimerIndex === 0) {
      disclaimerIndex = 1;
      setDisclaimerStep(disclaimerIndex, true);
      return;
    }
    try { window.sessionStorage.setItem('btg-content-notice-accepted', 'true'); } catch { /* Session storage is optional. */ }
    startLoading();
  }

  function startLoading(targetIndex = requestedSlideIndex ?? originalIndex, bypassDisclaimer = false) {
    if (isLoading || !experience.hidden || (disclaimerFlow.hidden && !bypassDisclaimer)) return;
    const run = ++loadingRun;
    isLoading = true;
    gameStarted = true;
    backgroundMusicSuppressed = false;
    primeBackgroundMusic();
    openingVideoStarted = false;
    openingTransitionFinishing = false;
    loadingTipIndex = 0;
    const tipStart = Math.floor(Math.random() * loadingTips.length);
    loadingTipPair = [loadingTips[tipStart], loadingTips[(tipStart + 1) % loadingTips.length]];
    loadingTipText.textContent = loadingTipPair[0];
    const showFirstChapter = slides[targetIndex]?.number === '01';
    loadingScreen.classList.toggle('loading-screen--chapter', showFirstChapter);
    loadingChapter.hidden = !showFirstChapter;
    loadingScreen.setAttribute('aria-label', showFirstChapter ? 'CHAPTER 01: ALTERNATE WORLDS. LOADING.' : 'Loading');
    loadingScreen.hidden = false;
    loadingScreen.removeAttribute('aria-hidden');
    loadingScreen.focus({ preventScroll: true });
    playLoadingSound();
    loadingTipTimer = window.setTimeout(cycleLoadingTip, 2200);
    preloadExperienceAssets();
    prepareSlideImages(targetIndex);
    prepareSlideImages(targetIndex + 1);
    stopIntroMedia();
    disclaimerNext.blur();
    const animateFirstChapter = showFirstChapter && window.gsap && !reducedMotion;
    const showDisclaimerDuringEntry = animateFirstChapter && !disclaimerFlow.hidden;
    if (animateFirstChapter && !showDisclaimerDuringEntry) {
      chapterEntryBackdrop = document.createElement('div');
      chapterEntryBackdrop.className = 'chapter-entry-backdrop';
      chapterEntryBackdrop.setAttribute('aria-hidden', 'true');
      $('app').append(chapterEntryBackdrop);
    }
    disclaimerFlow.hidden = !showDisclaimerDuringEntry;
    disclaimerFlow.inert = true;
    disclaimerFlow.setAttribute('aria-hidden', 'true');
    launch.hidden = true;
    launch.inert = true;
    launch.setAttribute('aria-hidden', 'true');
    experience.hidden = false;
    experience.inert = true;
    experience.setAttribute('aria-hidden', 'true');
    if (window.gsap) window.gsap.set(experience, { autoAlpha: 1, clearProps: 'transform' });
    render(targetIndex, true);

    const video = slideNode.querySelector('.opening-video');
    let minimumElapsed = false;
    let openingReady = !video || reducedMotion;
    let started = false;
    const loadingContent = [loadingChapter, loadingScreen.querySelector('.loading-screen__center'), loadingScreen.querySelector('.loading-screen__tip')];
    if (showFirstChapter) loadingEntryTween = animateChapterEntrance(loadingScreen, loadingContent, finishOpeningChapterEntry);
    else finishOpeningChapterEntry();
    const leaveLoading = (next) => {
      const complete = () => {
        loadingScreen.hidden = true;
        loadingScreen.setAttribute('aria-hidden', 'true');
        resetChapterExit(loadingScreen, loadingContent);
        loadingTimeline = null;
        if (run === loadingRun && isLoading) next();
      };
      if (showFirstChapter) loadingTimeline = animateChapterExit(loadingScreen, loadingContent, complete);
      else complete();
    };
    const playOpening = () => {
      if (!video || reducedMotion || video.error || video.readyState < 2) {
        if (video && !reducedMotion && !video.error) {
          try { video.play()?.catch(() => {}); } catch { /* The poster remains visible. */ }
        }
        leaveLoading(finishLoading);
        return;
      }
      openingTransitionVideo = video;
      openingTransitionNode = document.createElement('div');
      openingTransitionNode.className = 'opening-transition';
      openingTransitionNode.setAttribute('role', 'status');
      openingTransitionNode.setAttribute('aria-label', 'Opening video.');
      openingTransitionNode.tabIndex = -1;
      $('app').append(openingTransitionNode);
      openingTransitionNode.append(video);
      video.muted = true;
      video.volume = 0;
      video.loop = true;
      if (window.gsap) {
        window.gsap.killTweensOf(video);
        window.gsap.set(video, { autoAlpha: 1, x: 0, clearProps: 'transform' });
      }
      let revealStarted = false;
      const failOpening = () => {
        if (revealStarted || run !== loadingRun || !isLoading) return;
        revealStarted = true;
        window.clearTimeout(openingVideoFallbackTimer);
        $('slide-visual').querySelector('.visual')?.append(video);
        openingTransitionNode?.remove();
        openingTransitionNode = null;
        openingTransitionVideo = null;
        leaveLoading(finishLoading);
      };
      const revealOpening = () => {
        if (revealStarted || run !== loadingRun || !isLoading || openingTransitionVideo !== video) return;
        revealStarted = true;
        window.clearTimeout(openingVideoFallbackTimer);
        leaveLoading(() => {
          openingVideoStarted = true;
          openingTransitionNode.focus({ preventScroll: true });
          $('live-message').textContent = 'Opening video is playing.';
          startOpeningVideoAudio(video);
          loadingFinishTimer = window.setTimeout(finishLoading, 6000);
        });
      };
      const waitForFirstFrame = () => {
        if (typeof video.requestVideoFrameCallback === 'function') {
          video.requestVideoFrameCallback(revealOpening);
          window.setTimeout(revealOpening, 1200);
        } else revealOpening();
      };
      openingVideoFallbackTimer = window.setTimeout(failOpening, 12000);
      try {
        const playback = video.play();
        if (playback?.then) playback.then(waitForFirstFrame).catch(failOpening);
        else waitForFirstFrame();
      } catch { failOpening(); }
    };
    const beginOpening = () => {
      if (started || run !== loadingRun || !isLoading || !minimumElapsed || !openingReady) return;
      started = true;
      window.clearTimeout(openingVideoFallbackTimer);
      playOpening();
    };
    if (video && !openingReady) {
      const markReady = () => { openingReady = true; beginOpening(); };
      if (video.readyState >= 2 || video.error) markReady();
      else {
        video.addEventListener('loadeddata', markReady, { once: true });
        video.addEventListener('error', markReady, { once: true });
      }
    }
    // Start other media after the opening request has had a head start.
    window.setTimeout(() => { if (run === loadingRun && isLoading) prepareUpcomingVideos(current); }, 1000);
    loadingFinishTimer = window.setTimeout(() => { minimumElapsed = true; beginOpening(); }, 3000);
    openingVideoFallbackTimer = window.setTimeout(() => { openingReady = true; beginOpening(); }, 12000);
  }

  function resetChapterExit(screen, content) {
    if (window.gsap) window.gsap.set([screen, ...content], { clearProps: 'opacity,visibility,transform,clipPath' });
  }

  function finishOpeningChapterEntry() {
    chapterEntryBackdrop?.remove();
    chapterEntryBackdrop = null;
    disclaimerFlow.hidden = true;
    disclaimerFlow.inert = false;
  }

  function animateChapterEntrance(screen, content, onComplete = () => {}) {
    if (!window.gsap || reducedMotion) {
      onComplete();
      return null;
    }
    window.gsap.set(content, { autoAlpha: 0, y: 18 });
    return window.gsap.timeline({ onComplete: () => {
      resetChapterExit(screen, content);
      onComplete();
    } })
      .fromTo(screen, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1, ease: 'power4.inOut' }, 0)
      .to(content, { autoAlpha: 1, y: 0, duration: .55, stagger: .08, ease: 'power3.out' }, .35);
  }

  function animateChapterExit(screen, content, onComplete) {
    if (!window.gsap || reducedMotion) {
      onComplete();
      return null;
    }
    return window.gsap.timeline({ onComplete })
      .to(content, { autoAlpha: 0, y: -18, duration: .38, stagger: .06, ease: 'power2.in' }, 0)
      .to(screen, { clipPath: 'inset(0 100% 0 0)', duration: 1, ease: 'power4.inOut' }, .15);
  }

  function showChapterIntro(label, title) {
    window.clearInterval(chapterIntroTypingTimer);
    chapterIntroLabel.textContent = label;
    chapterIntroTitle.setAttribute('aria-label', title);
    chapterIntroTitle.textContent = title;
    loadingTipIndex = 0;
    const tipStart = Math.floor(Math.random() * loadingTips.length);
    loadingTipPair = [loadingTips[tipStart], loadingTips[(tipStart + 1) % loadingTips.length]];
    chapterTipText.textContent = loadingTipPair[0];
    chapterIntro.hidden = false;
    chapterEntryTween = animateChapterEntrance(chapterIntro, chapterIntroContent);
    loadingTipTimer = window.setTimeout(() => cycleLoadingTip(chapterTipText), 2200);
    chapterIntro.focus({ preventScroll: true });
  }

  function clearChapterTransition() {
    if (!chapterTransitionActive) return;
    chapterTransitionActive = false;
    window.clearTimeout(chapterIntroTimer);
    window.clearTimeout(loadingTipTimer);
    window.clearInterval(chapterIntroTypingTimer);
    chapterExitTimeline?.kill();
    chapterExitTimeline = null;
    chapterEntryTween?.kill();
    chapterEntryTween = null;
    window.gsap?.killTweensOf(chapterIntro);
    window.gsap?.killTweensOf(chapterTipText);
    chapterIntro.hidden = true;
    resetChapterExit(chapterIntro, [...chapterIntroContent, chapterTipText]);
    experience.inert = false;
  }

  function finishChapterTransition() {
    if (!chapterTransitionActive) return;
    if (current !== 7) render(7, false, false, true);
    clearChapterTransition();
    const startEntrance = pendingLoadingEntrance;
    pendingLoadingEntrance = null;
    startEntrance?.();
    $('next-slide').focus({ preventScroll: true });
  }

  function startChapterTransition() {
    chapterTransitionActive = true;
    clearRevealTimer();
    slideNode.querySelectorAll('video').forEach((video) => video.pause());
    experience.inert = true;
    showChapterIntro('CHAPTER 02', 'PSYCHOLOGY AT PLAY');
    prepareUpcomingVideos(7);
    prepareSlideImages(7);
    prepareSlideImages(8);
    chapterIntroTimer = window.setTimeout(() => {
      if (window.gsap && !reducedMotion) {
        render(7, false, false, true, .6);
        chapterExitTimeline = animateChapterExit(chapterIntro, chapterIntroContent, finishChapterTransition);
      } else finishChapterTransition();
    }, 10000);
  }

  function buildChapterMenu() {
    const menu = $('chapter-menu');
    menu.replaceChildren();
    if (!chapterEntries.length) {
      menu.append(makeElement('p', 'chapter-switcher__empty', 'NO CHAPTERS AVAILABLE'));
      return;
    }
    chapterEntries.forEach((chapter, index) => {
      if (chapter.standalone) {
        const option = makeElement('button', 'chapter-switcher__option chapter-switcher__option--standalone', chapter.name);
        option.type = 'button';
        option.dataset.slideIndex = String(chapter.startIndex);
        menu.append(option);
        return;
      }
      const group = makeElement('section', 'chapter-switcher__group');
      const heading = makeElement('div', 'chapter-switcher__group-heading');
      heading.append(
        makeElement('span', 'chapter-switcher__group-code', chapter.code),
        makeElement('span', 'chapter-switcher__group-name', chapter.name)
      );
      group.append(heading);
      const endIndex = chapterEntries[index + 1]?.startIndex ?? slides.length;
      for (let slideIndex = chapter.startIndex; slideIndex < endIndex; slideIndex += 1) {
        const slide = slides[slideIndex];
        const option = makeElement('button', 'chapter-switcher__option');
        option.type = 'button';
        option.dataset.slideIndex = String(slideIndex);
        option.append(
          makeElement('span', 'chapter-switcher__option-code', String(slideIndex + 1).padStart(2, '0')),
          makeElement('span', 'chapter-switcher__option-name', slide.title || 'Untitled slide')
        );
        group.append(option);
      }
      menu.append(group);
    });
  }

  function syncChapterSwitcher(item) {
    const name = item.chapter || item.section || 'Opening';
    const chapterIndex = chapterEntries.findIndex((entry) => entry.name === name);
    const chapter = chapterEntries[chapterIndex];
    if (!chapter) return;
    $('chapter-tag').textContent = chapter.code ? `${chapter.code}:` : '';
    $('chapter-name').textContent = chapter.name;
    $('chapter-select').setAttribute('aria-label', `Choose a chapter. Current: ${[chapter.code, chapter.name].filter(Boolean).join(', ')}`);
    $('chapter-menu').querySelectorAll('.chapter-switcher__option').forEach((option) => {
      if (Number(option.dataset.slideIndex) === current) option.setAttribute('aria-current', 'page');
      else option.removeAttribute('aria-current');
    });
  }

  function setChapterDropdownOpen(open, returnFocus = false) {
    const menu = $('chapter-menu');
    const button = $('chapter-select');
    const chevron = $('chapter-chevron');
    const options = [...menu.querySelectorAll('.chapter-switcher__option')];
    const nextState = Boolean(open);
    const gsap = window.gsap;

    if (chapterDropdownOpen === nextState) {
      if (returnFocus) button.focus({ preventScroll: true });
      return;
    }

    chapterDropdownOpen = nextState;
    button.setAttribute('aria-expanded', String(nextState));
    menu.setAttribute('aria-hidden', String(!nextState));
    $('chapter-switcher').classList.toggle('chapter-switcher--open', nextState);
    if (returnFocus) button.focus({ preventScroll: true });

    if (gsap) {
      gsap.killTweensOf(menu);
      gsap.killTweensOf(options);
      gsap.killTweensOf(chevron);
    }

    if (nextState) {
      menu.hidden = false;
      if (!gsap || reducedMotion) {
        if (gsap) gsap.set(chevron, { rotation: 180 });
        return;
      }
      gsap.set(menu, { height: 0, autoAlpha: 0, y: -8, overflow: 'hidden' });
      gsap.set(options, { autoAlpha: 0, y: -7 });
      gsap.set(chevron, { rotation: 0, transformOrigin: '50% 50%' });
      const timeline = gsap.timeline({
        onComplete: () => {
          gsap.set(menu, { clearProps: 'height,opacity,visibility,transform,overflow' });
          gsap.set(options, { clearProps: 'opacity,visibility,transform' });
        }
      });
      timeline
        .to(menu, { height: 'auto', autoAlpha: 1, y: 0, duration: .26, ease: 'power2.out' }, 0)
        .to(options, { autoAlpha: 1, y: 0, duration: .2, stagger: .025, ease: 'power2.out' }, .06)
        .to(chevron, { rotation: 180, duration: .22, ease: 'power2.out' }, 0);
      return;
    }

    if (!gsap || reducedMotion) {
      menu.hidden = true;
      if (gsap) gsap.set(chevron, { rotation: 0 });
      return;
    }
    const timeline = gsap.timeline({
      onComplete: () => {
        menu.hidden = true;
        gsap.set(menu, { clearProps: 'height,opacity,visibility,transform,overflow' });
        gsap.set(options, { clearProps: 'opacity,visibility,transform' });
      }
    });
    timeline
      .to(options, { autoAlpha: 0, y: -5, duration: .12, stagger: .012, ease: 'power1.in' }, 0)
      .to(menu, { height: 0, autoAlpha: 0, y: -6, duration: .18, ease: 'power2.in' }, .025)
      .to(chevron, { rotation: 0, duration: .18, ease: 'power2.inOut' }, 0);
  }

  function render(index, launchBeat = false, deferMetricCounters = false, preserveChapterTransition = false, entranceDelay = 0) {
    if (!slides.length) return;
    clearClosingEntrance();
    if (!preserveChapterTransition) clearChapterTransition();
    pendingLoadingEntrance = null;
    const deferLoadingEntrance = isLoading || (chapterTransitionActive && preserveChapterTransition);
    clearRevealTimer();
    const previous = slides[current];
    const nextIndex = Math.max(0, Math.min(slides.length - 1, index));
    const changed = nextIndex !== current;
    if (changed) revealStep = 0;
    current = nextIndex;
    requestedSlideIndex = current;
    syncSlideUrl(current, changed ? 'push' : 'replace');
    const item = slides[current];
    const wasOpeningSlide = slideNode.classList.contains('slide--opening');
    if (window.gsap) {
      window.gsap.killTweensOf(slideNode);
      window.gsap.killTweensOf(slideEntranceTargets);
      if (slideEntranceTargets.length) window.gsap.set(slideEntranceTargets, { clearProps: 'opacity,visibility,transform,transition' });
      slideEntranceTargets = [];
      if (previous?.visual?.type === 'game-ux' || previous?.visual?.type === 'mood-carousel') {
        const entranceTargets = slideNode.querySelectorAll('#slide-title, #content-notice, .game-ux__lead, .game-ux__play, .game-ux__points-heading, .game-ux__points > li, .mood-gallery__card');
        window.gsap.killTweensOf(entranceTargets);
        window.gsap.set(entranceTargets, { clearProps: 'opacity,visibility,transform,transition' });
      }
      if (wasOpeningSlide) {
        const openingTargets = slideNode.querySelectorAll('.opening-video, .slide__copy > *, .slide__body > *');
        window.gsap.killTweensOf(openingTargets);
        window.gsap.set(openingTargets, { clearProps: 'opacity,visibility,transform' });
      }
    }
    emptyState.hidden = true;
    slideNode.hidden = false;
    experience.classList.toggle('experience--esports-bg', item.number === '03');
    experience.classList.toggle('experience--nfs-bg', item.number === '01');
    experience.classList.toggle('experience--gta-bg', item.number === '02');
    experience.classList.toggle('experience--closing', item.visual?.type === 'closing');
    syncBackgroundMusic(.25);
    slideNode.classList.toggle('slide--metrics', ['metrics', 'launch-scale', 'launch-showcase'].includes(item.visual?.type));
    slideNode.classList.toggle('slide--esports-bg', item.number === '03');
    slideNode.classList.toggle('slide--launch-sequence', item.visual?.type === 'launch-sequence');
    slideNode.classList.toggle('slide--launch-showcase', item.visual?.type === 'launch-showcase');
    slideNode.classList.toggle('slide--opening', item.number === '01');
    slideNode.classList.toggle('slide--effort-cards', item.visual?.type === 'effort-cards');
    slideNode.classList.toggle('slide--game-type-cards', item.visual?.type === 'game-type-cards');
    slideNode.classList.toggle('slide--camera-cards', item.visual?.type === 'camera-cards');
    slideNode.classList.toggle('slide--game-ux', item.visual?.type === 'game-ux');
    slideNode.classList.toggle('slide--game-ux-backdrop', Boolean(item.visual?.backdrop));
    slideNode.classList.toggle('slide--mood-carousel', item.visual?.type === 'mood-carousel');
    slideNode.classList.toggle('slide--closing', item.visual?.type === 'closing');
    $('closing-background').hidden = item.visual?.type !== 'closing';
    $('closing-menu').hidden = item.visual?.type !== 'closing';
    slideNode.classList.toggle('slide--chapter-content', current >= 3);
    slideNode.classList.toggle('slide--has-notice', Boolean(item.contentNotice));
    $('slide-title').textContent = item.visual?.type === 'effort-cards'
      ? item.visual.heading || 'Effort Involved'
      : item.title || '';
    $('slide-title').before($('content-notice'));
    slideNode.querySelector('.game-ux__intro')?.remove();
    if (item.visual?.type === 'game-ux' && item.visual.backdrop && item.visual.examples?.[0]?.description) {
      const intro = makeElement('div', 'game-ux__intro');
      intro.append(makeElement('p', 'game-ux__lead', item.visual.examples[0].question || item.visual.examples[0].description));
      $('slide-title').after(intro);
    }
    syncChapterSwitcher(item);
    const ordinal = String(current + 1).padStart(2, '0');
    $('slide-count').textContent = `${ordinal} / ${String(slides.length).padStart(2, '0')}`;
    $('progress-fill').style.width = `${((current + 1) / slides.length) * 100}%`;
    $('prev-slide').disabled = current === 0;
    $('next-slide').disabled = current === slides.length - 1;
    const contentNotice = $('content-notice');
    contentNotice.hidden = !item.contentNotice;
    contentNotice.textContent = item.contentNotice || '';
    if (item.visual?.type === 'game-ux' && item.visual.backdrop && item.contentNotice) {
      slideNode.querySelector('.game-ux__intro')?.after(contentNotice);
    }
    const body = $('slide-body');
    body.replaceChildren();
    body.hidden = ['launch-sequence', 'mood-carousel'].includes(item.visual?.type);
    const lines = Array.isArray(item.body) ? item.body : item.body ? [item.body] : [];
    for (const line of lines) {
      const paragraph = document.createElement('p');
      if (item.visual?.type === 'camera-cards' && body.childElementCount === 0) paragraph.append(makeElement('strong', '', line));
      else paragraph.textContent = line;
      body.append(paragraph);
    }
    const promptCues = Array.isArray(item.promptCues) ? item.promptCues : [];
    openingCues.replaceChildren(...promptCues.map((cue) => {
      const card = document.createElement('li');
      const label = document.createElement('span');
      label.textContent = cue.label;
      const illustration = makeElement('img', 'opening-cues__image');
      illustration.src = cue.image;
      illustration.alt = '';
      illustration.setAttribute('aria-hidden', 'true');
      illustration.decoding = 'async';
      illustration.draggable = false;
      card.append(label, illustration);
      return card;
    }));
    openingCues.hidden = promptCues.length === 0;
    openingCues.classList.toggle('opening-cues--pending', item.number === '01' && isLoading);
    prepareSlideImages(current);
    prepareSlideImages(current + 1);
    const startVisualAnimations = drawVisual(item.visual || {}, deferMetricCounters, deferLoadingEntrance);
    if (!isLoading) prepareUpcomingVideos(current);
    if (item.visual?.type === 'closing') {
      startClosingBackground(true);
      resetClosingIdleTimer();
    }
    if (changed && previous?.number === '01') fadeOutOpeningVideoAudio(.25, slideNode.querySelector('.opening-video'));
    if (window.gsap && !reducedMotion) {
      const type = item.visual?.type;
      const visualTargets = {
        'opening-video': ['.opening-video'],
        'launch-showcase': ['.launch-showcase__game', '.launch-showcase__media', '.launch-showcase__caveat', '.launch-showcase__budget-note'],
        metrics: ['.metric-card', '.visual__fine'],
        'effort-cards': ['.effort-card'],
        'camera-cards': ['.camera-views__list .camera-card', '.camera-views__preview'],
        'mood-carousel': ['.mood-gallery__card'],
        'game-ux': ['.game-ux__points-heading', '.game-ux__points > li']
      };
      const entranceElements = [
        ...(type === 'opening-video' && !deferLoadingEntrance ? slideNode.querySelectorAll('.opening-video') : []),
        $('slide-title'),
        ...(!body.hidden && getComputedStyle(body).display !== 'none' ? body.children : []),
        slideNode.querySelector('.game-ux__lead'),
        slideNode.querySelector('.game-ux__play'),
        contentNotice.hidden ? null : contentNotice,
        ...(!openingCues.hidden ? openingCues.children : []),
        ...(type !== 'opening-video' ? (visualTargets[type] || []).flatMap((selector) => [...slideNode.querySelectorAll(selector)]) : [])
      ].filter(Boolean);
      window.gsap.set(slideNode, { autoAlpha: 1, x: 0, y: 0, clearProps: 'transform' });
      if (type === 'closing') {
        const closingElements = [$('slide-title'), ...body.children, $('closing-menu')];
        slideEntranceTargets = closingElements;
        window.gsap.set($('closing-background'), { scale: 1.04 });
        window.gsap.set(closingElements, { autoAlpha: 0, y: 22 });
        const startClosing = () => animateClosingEntrance(closingElements, entranceDelay);
        if (deferLoadingEntrance) pendingLoadingEntrance = startClosing;
        else startClosing();
      } else if (deferLoadingEntrance) {
        window.gsap.set(entranceElements, { autoAlpha: 0, y: -18 });
        slideEntranceTargets = entranceElements;
        pendingLoadingEntrance = () => {
          startVisualAnimations?.();
          animateSlideEntrance(entranceElements);
          if (item.visual?.type === 'launch-sequence' && !isGtaTransitioning) scheduleRevealAdvance();
        };
      } else if (deferMetricCounters && type === 'launch-showcase') {
        window.gsap.set(entranceElements, { autoAlpha: 0, y: -18 });
        slideEntranceTargets = entranceElements;
        const startMetrics = pendingMetricEntrance;
        pendingMetricEntrance = () => { startMetrics?.(); animateSlideEntrance(entranceElements); };
      } else animateSlideEntrance(entranceElements, entranceDelay);
    } else {
      setMotion(slideNode, { autoAlpha: 0 }, { autoAlpha: 1, duration: launchBeat ? .4 : .28, ease: 'power2.out', clearProps: 'transform' });
      if (deferLoadingEntrance) pendingLoadingEntrance = () => {
        startVisualAnimations?.();
        if (item.visual?.type === 'launch-sequence' && !isGtaTransitioning) scheduleRevealAdvance();
      };
    }
    stage.setAttribute('aria-label', `${item.number ? `Slide ${item.number}` : 'Standalone moment'}, ${current + 1} of ${slides.length}: ${item.title}`);
    if (!deferLoadingEntrance && item.visual?.type === 'launch-sequence' && !isGtaTransitioning) scheduleRevealAdvance();
  }

  function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function animateSlideEntrance(elements, delay = 0) {
    if (!window.gsap || reducedMotion || !elements.length) return;
    slideEntranceTargets = elements;
    const transitionCards = elements.filter((element) => element.matches('.mood-gallery__card, .effort-card, .camera-card'));
    if (transitionCards.length) window.gsap.set(transitionCards, { transition: 'none' });
    window.gsap.fromTo(elements, { autoAlpha: 0, y: -18 }, {
      autoAlpha: 1, y: 0, duration: .5, delay, stagger: .12, ease: 'power2.out', clearProps: 'opacity,visibility,transform',
      onComplete: () => { if (transitionCards.length) window.gsap.set(transitionCards, { clearProps: 'transition' }); }
    });
  }

  function clearClosingEntrance() {
    if (closingRevealTween) {
      closingRevealTween.kill();
      closingRevealTween = null;
      closingRevealPending = false;
      window.gsap?.set(experience, { clearProps: 'opacity' });
    }
    clearTimeout(closingIdleTimer);
    closingIdleTimer = undefined;
    slideNode.classList.remove('is-closing-idle');
    closingTimeline?.kill();
    closingTimeline = null;
    const backgroundVideo = $('closing-background-video');
    backgroundVideo.pause();
    backgroundVideo.hidden = false;
    backgroundVideo.muted = true;
    if (window.gsap) window.gsap.set($('closing-background'), { clearProps: 'opacity,visibility,transform,clipPath' });
  }

  function resetClosingIdleTimer() {
    if (experience.hidden || !slideNode.classList.contains('slide--closing')) return;
    clearTimeout(closingIdleTimer);
    slideNode.classList.remove('is-closing-idle');
    closingIdleTimer = setTimeout(() => {
      if (!experience.hidden && slideNode.classList.contains('slide--closing')) {
        slideNode.classList.add('is-closing-idle');
      }
    }, 30000);
  }

  function startClosingBackground(withAudio) {
    const video = $('closing-background-video');
    video.hidden = false;
    video.volume = .04;
    video.muted = !withAudio;
    try { video.currentTime = 0; } catch { /* Playback starts at the beginning when ready. */ }
    video.play().catch(() => {
      // Some browsers require a gesture for audio; keep the visual moving.
      if (!experience.classList.contains('experience--closing')) return;
      video.muted = true;
      video.play().catch(() => {});
    });
  }

  function animateClosingEntrance(elements, delay = 0) {
    const gsap = window.gsap;
    if (!gsap || reducedMotion) return;
    closingTimeline = gsap.timeline({ delay, onComplete: () => {
      gsap.set([$('closing-background'), ...elements], { clearProps: 'opacity,visibility,transform,clipPath' });
      closingTimeline = null;
    } });
    closingTimeline
      .to($('closing-background'), { scale: 1, duration: 1.35, ease: 'power2.out' }, 0)
      .to(elements, { autoAlpha: 1, y: 0, duration: .65, stagger: .16, ease: 'power3.out' }, .12);
  }

  function makeMaterialIcon(name, className = 'material-icon') {
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('class', className);
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `#icon-${name}`);
    icon.append(use);
    return icon;
  }

  function makeLink(link) {
    const anchor = makeElement('a', '', link.label);
    anchor.href = link.url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    return anchor;
  }

  function drawVisual(visual, deferMetricCounters = false, deferLoadingEntrance = false) {
    const slot = $('slide-visual');
    gameTypeCleanup?.();
    gameTypeCleanup = null;
    cameraCardCleanup?.();
    cameraCardCleanup = null;
    moodCarouselCleanup?.();
    moodCarouselCleanup = null;
    gameUxCleanup?.();
    gameUxCleanup = null;
    slot.querySelectorAll('video').forEach((video) => video.pause());
    slot.replaceChildren();
    const isGroupedVisual = ['launch-sequence', 'launch-scale', 'launch-showcase', 'effort-cards', 'game-type-cards', 'camera-cards', 'mood-carousel', 'game-ux', 'closing'].includes(visual.type);
    slot.setAttribute('role', isGroupedVisual ? 'group' : 'img');
    slot.setAttribute('aria-label', visual.alt || 'Original visual graphic.');
    const isLaunchSequence = visual.type === 'launch-sequence';
    const root = makeElement('div', `visual visual--${visual.type || 'question'}`);
    const counters = [];
    const metricCards = [];
    const showcaseKpis = [];
    const heading = (text, className = 'visual__kicker') => makeElement('div', className, text);
    const appendSteps = (items) => {
      const row = makeElement('div', 'step-row');
      const steps = items || [];
      steps.forEach((item, index) => {
        row.append(makeElement('div', 'step-node', item));
        if (index < steps.length - 1) row.append(makeMaterialIcon('arrow_forward', 'material-icon step-arrow'));
      });
      root.append(row);
    };
    const appendCallouts = (items) => {
      if (!items?.length) return;
      const list = makeElement('div', 'callout-list');
      items.forEach((item) => list.append(makeElement('div', 'callout', item)));
      root.append(list);
    };
    switch (visual.type) {
      case 'opening-video': {
        const video = makeElement('video', 'opening-video');
        video.muted = true;
        video.loop = true;
        video.autoplay = !isLoading && !reducedMotion;
        video.playsInline = true;
        video.preload = 'auto';
        video.poster = './assets/images/backgrounds/opening-poster.svg';
        video.tabIndex = -1;
        video.setAttribute('aria-hidden', 'true');
        const source = makeElement('source');
        source.src = './assets/video/presentation/super-mario-bros-intro.mp4';
        source.type = 'video/mp4';
        video.append(source);
        observeGameplayVideo(video);
        video.addEventListener('error', () => fadeOutOpeningVideoAudio(.25, video), { once: true });
        root.append(video);
        break;
      }
      case 'question': {
        root.append(heading(visual.eyebrow));
        root.append(makeElement('div', 'question-mark', '?'));
        const words = makeElement('div', 'question-words');
        visual.words.forEach((word) => words.append(makeElement('span', '', word)));
        root.append(words);
        break;
      }
      case 'metrics': {
        const cards = makeElement('div', 'metrics-grid');
        visual.cards.forEach((card) => {
          const item = makeElement('div', 'metric-card');
          item.append(makeElement('div', 'metric-card__label', card.label));
          const value = makeElement('div', 'metric-card__value', card.value);
          addCounter(value, card.value, counters);
          item.append(value);
          cards.append(item);
          metricCards.push(item);
        });
        root.append(cards);
        if (visual.fine) root.append(heading(visual.fine, 'visual__fine'));
        break;
      }
      case 'launch-scale': {
        const games = makeElement('div', 'launch-scale__games');
        visual.games.forEach((game) => {
          const card = makeElement('article', 'metric-card launch-scale__game');
          card.append(makeElement('div', 'metric-card__top', game.top));
          game.stats.forEach((stat) => {
            const row = makeElement('div', 'launch-scale__stat');
            row.append(makeElement('div', 'launch-scale__stat-value', stat.value));
            const copy = makeElement('div', 'launch-scale__stat-copy');
            copy.append(makeElement('div', 'metric-card__label', stat.label));
            if (stat.detail) copy.append(makeElement('div', 'metric-card__detail', stat.detail));
            row.append(copy);
            card.append(row);
          });
          const budget = makeElement('div', 'launch-scale__budget');
          budget.append(
            makeElement('div', 'metric-card__label', game.budgetLabel),
            makeElement('div', 'launch-scale__budget-value', game.budgetValue),
            makeElement('div', 'metric-card__detail', game.budgetDetail)
          );
          card.append(budget);
          games.append(card);
          metricCards.push(card);
        });
        root.append(games);

        const chart = makeElement('section', 'launch-scale__chart');
        chart.setAttribute('aria-label', 'Day-one worldwide retail sales comparison. GTA V reported more than 800 million dollars in its first 24 hours; GTA VI reported 3.79 billion dollars on day one.');
        chart.append(makeElement('div', 'metric-card__top', visual.chart.title));
        visual.chart.bars.forEach((bar) => {
          const row = makeElement('div', 'launch-scale__bar-row');
          row.append(makeElement('div', 'launch-scale__bar-label', bar.label));
          const track = makeElement('div', 'launch-scale__bar-track');
          const fill = makeElement('div', 'launch-scale__bar-fill');
          fill.style.width = `${bar.width}%`;
          track.append(fill);
          row.append(track, makeElement('div', 'launch-scale__bar-value', bar.value));
          chart.append(row);
        });
        chart.append(
          makeElement('div', 'launch-scale__difference', visual.chart.difference),
          makeElement('div', 'launch-scale__chart-note', visual.chart.note)
        );
        root.append(chart);
        metricCards.push(chart);

        const promotion = makeElement('article', 'metric-card launch-scale__promotion');
        promotion.append(
          makeElement('div', 'metric-card__top', visual.promotion.top),
          makeElement('div', 'launch-scale__promotion-value', visual.promotion.value),
          makeElement('div', 'metric-card__label', visual.promotion.label),
          makeElement('div', 'metric-card__detail', visual.promotion.detail),
          makeElement('div', 'launch-scale__flag', visual.promotion.flag)
        );
        root.append(promotion);
        metricCards.push(promotion);
        if (visual.fine) root.append(heading(visual.fine, 'visual__fine launch-scale__fine'));
        break;
      }
      case 'launch-showcase': {
        const layout = makeElement('div', 'launch-showcase__layout');
        const data = makeElement('section', 'launch-showcase__data');
        data.setAttribute('aria-label', 'Estimated budgets and reported sales');
        const games = makeElement('div', 'launch-showcase__games');

        visual.games.forEach((game) => {
          const card = makeElement('article', 'metric-card launch-showcase__game');
          const cover = makeElement('div', 'launch-showcase__cover');
          const image = makeElement('img', 'launch-showcase__cover-image');
          image.src = game.image;
          image.alt = game.imageAlt || '';
          image.loading = 'lazy';
          cover.append(image, makeElement('span', 'launch-showcase__game-name', game.name));
          card.append(cover);

          game.kpis.forEach((kpi) => {
            const row = makeElement('div', 'launch-showcase__kpi');
            const value = makeElement('div', 'launch-showcase__kpi-value', kpi.value);
            row.append(makeElement('div', 'launch-showcase__kpi-label', kpi.label), value);
            if (kpi.detail) row.append(makeElement('div', 'launch-showcase__kpi-detail', kpi.detail));
            row.setAttribute('aria-label', `${kpi.label}: ${kpi.value}${kpi.detail ? `. ${kpi.detail}` : ''}`);
            showcaseKpis.push({ row, value, text: kpi.value });
            card.append(row);
          });
          games.append(card);
        });
        data.append(games);

        if (visual.caveat) data.append(makeElement('div', 'launch-showcase__caveat', visual.caveat));
        if (visual.budgetNote) data.append(makeElement('div', 'launch-showcase__budget-note', visual.budgetNote));
        layout.append(data);

        const media = makeElement('section', 'launch-showcase__media');
        media.setAttribute('aria-label', 'GTA VI gameplay video');
        const frame = makeElement('div', 'launch-showcase__video-frame');
        const video = takePreparedVideo(visual.video.source, 'launch-showcase__video');
        video.autoplay = !deferLoadingEntrance && !reducedMotion;
        video.muted = true;
        video.defaultMuted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = 'auto';
        video.setAttribute('aria-label', 'GTA VI gameplay video');
        video.poster = './assets/images/covers/gta6-cover.jpg';
        observeGameplayVideo(video);
        frame.append(video, makeElement('div', 'launch-showcase__video-label', 'GTA 6 GAMEPLAY FOOTAGE'));
        showClipLoader(frame, video);
        media.append(frame);
        layout.append(media);
        root.append(layout);
        metricCards.push(media);
        break;
      }
      case 'launch-sequence':
        break;
      case 'effort-cards': {
        visual.cards.forEach((entry) => {
          const card = makeElement('article', 'effort-card');
          const frame = makeElement('span', 'effort-card__frame');
          const image = makeElement('img', 'effort-card__image');
          image.src = entry.image;
          image.alt = '';
          frame.append(image);

          const copy = makeElement('span', 'effort-card__copy');
          copy.append(
            makeElement('span', 'effort-card__title', entry.title),
            makeElement('span', 'effort-card__description', entry.description)
          );
          card.append(frame, copy);
          root.append(card);
        });
        break;
      }
      case 'game-type-cards': {
        visual.cards.forEach((entry, index) => {
          const card = makeElement('button', `game-type-card game-type-card--${entry.id}`);
          card.type = 'button';
          card.setAttribute('aria-haspopup', 'dialog');
          card.setAttribute('aria-label', `${entry.title}. ${entry.activity}. ${entry.camera}. Open interactive scene.`);
          card.dataset.genre = entry.id;

          const art = makeElement('span', `game-type-card__art game-type-card__art--${entry.id}`);
          art.setAttribute('aria-hidden', 'true');
          art.append(
            makeElement('span', 'game-type-card__art-line'),
            makeElement('span', 'game-type-card__art-shape'),
            makeElement('span', 'game-type-card__art-mark', String(index + 1).padStart(2, '0'))
          );
          const copy = makeElement('span', 'game-type-card__copy');
          copy.append(
            makeElement('span', 'game-type-card__title', entry.title),
            makeElement('span', 'game-type-card__meta', entry.camera),
            makeElement('span', 'game-type-card__description', entry.description),
            makeElement('span', 'game-type-card__open', 'OPEN FIELD NOTE  ↗')
          );
          card.append(art, copy);
          root.append(card);
        });
        break;
      }
      case 'camera-cards': {
        const list = makeElement('div', 'camera-views__list');
        list.setAttribute('role', 'group');
        list.setAttribute('aria-label', 'Camera views');
        visual.cards.forEach((entry) => {
          const card = makeElement('button', `camera-card camera-card--${entry.id}`);
          card.type = 'button';
          card.dataset.camera = entry.id;
          if (entry.image) card.style.setProperty('--camera-card-image', `url("${entry.image}")`);
          card.setAttribute('aria-pressed', 'false');
          const copy = makeElement('span', 'camera-card__copy');
          copy.append(makeElement('span', 'camera-card__title', entry.title), makeElement('span', 'camera-card__view', entry.description));
          card.append(copy);
          list.append(card);
        });
        const preview = makeElement('div', 'camera-views__preview');
        preview.setAttribute('role', 'region');
        root.append(list, preview);
        break;
      }
      case 'game-ux': {
        visual.examples.forEach((example) => {
          const section = makeElement('section', 'game-ux__example');
          let video;
          if (!visual.backdrop) {
            video = takePreparedVideo(example.video, 'game-ux__video');
            video.muted = false;
            video.defaultMuted = false;
            video.controls = true;
            video.preload = 'metadata';
            video.playsInline = true;
            video.setAttribute('aria-label', `${example.game} gameplay example`);
          }
          const copy = makeElement('div', 'game-ux__copy');
          if (example.takeawayCards?.length) {
            const revealButton = makeElement('button', 'text-button game-ux__reveal', 'REVEAL TAKEAWAY');
            revealButton.type = 'button';
            revealButton.setAttribute('aria-expanded', 'false');
            const cards = makeElement('ul', 'game-ux__takeaway-cards');
            cards.id = `takeaway-cards-${current}`;
            cards.hidden = true;
            cards.tabIndex = -1;
            cards.setAttribute('aria-label', 'Takeaway cards');
            revealButton.setAttribute('aria-controls', cards.id);
            example.takeawayCards.forEach((item) => {
              const card = makeElement('li', 'game-ux__takeaway-card');
              card.append(makeElement('h3', 'game-ux__takeaway-title', item.title), makeElement('p', 'game-ux__takeaway-description', item.description));
              cards.append(card);
            });
            revealButton.addEventListener('click', () => {
              cards.hidden = false;
              revealButton.hidden = true;
              revealButton.setAttribute('aria-expanded', 'true');
              if (window.gsap && !reducedMotion) {
                window.gsap.fromTo(cards.children, { autoAlpha: 0, y: 16 }, {
                  autoAlpha: 1, y: 0, duration: .45, stagger: .12,
                  ease: 'power2.out', clearProps: 'opacity,visibility,transform'
                });
              }
              cards.focus({ preventScroll: true });
              $('live-message').textContent = `Takeaways revealed: ${example.takeawayCards.map((item) => item.title).join(', ')}.`;
            });
            copy.append(revealButton, cards);
          }
          if (!visual.backdrop) copy.append(makeElement('span', 'game-ux__game', example.game), makeElement('p', 'game-ux__description', example.description));
          if (example.points?.length && !example.takeawayCards?.length) {
            copy.append(makeElement('h3', 'game-ux__points-heading', example.pointsHeading || (visual.backdrop ? 'HOW IT’S DONE' : 'WHAT TO NOTICE / HOW TO USE IT')));
            const points = makeElement('ul', 'game-ux__points');
            example.points.forEach((point) => points.append(makeElement('li', '', point)));
            copy.append(points);
          }
          if (video) section.append(video);
          section.append(copy);
          if (visual.backdrop) {
            const play = makeElement(example.externalVideo ? 'a' : 'button', 'button button--primary game-ux__play');
            if (example.externalVideo) {
              play.href = example.externalVideo;
              play.target = '_blank';
              play.rel = 'noopener noreferrer';
            } else play.type = 'button';
            play.setAttribute('aria-label', example.externalVideo ? `Watch ${example.game} gameplay on YouTube` : `Play ${example.game} gameplay fullscreen`);
            const playIcon = makeElement('span', 'game-ux__play-icon');
            playIcon.append(makeMaterialIcon('play_arrow'));
            play.append(playIcon, makeElement('span', 'game-ux__play-label', example.externalVideo ? 'WATCH ON YOUTUBE' : 'WATCH EXAMPLE'));
            slideNode.querySelector('.game-ux__intro').append(play);
          }
          root.append(section);
        });
        break;
      }
      case 'closing':
        break;
      case 'spotlight': {
        const value = makeElement('div', 'spotlight__value', visual.value);
        addCounter(value, visual.value, counters);
        root.append(value);
        root.append(heading(visual.label, 'spotlight__label'));
        root.append(makeElement('div', 'spotlight__detail', visual.detail));
        root.append(heading(visual.footer, 'spotlight__footer'));
        break;
      }
      case 'process':
      case 'feedback':
      case 'sequence':
      case 'transfer':
        if (visual.steps) appendSteps(visual.steps);
        if (visual.callouts) appendCallouts(visual.callouts);
        if (visual.fine) root.append(heading(visual.fine, 'visual__fine'));
        break;
      case 'split': {
        for (const side of ['left', 'right']) {
          const card = makeElement('section', 'split-card');
          card.append(makeElement('h3', '', visual[`${side}Title`]));
          const list = makeElement('div', 'split-list');
          visual[`${side}Items`].forEach((item) => list.append(makeElement('span', '', item)));
          card.append(list);
          root.append(card);
        }
        root.append(makeElement('div', 'split-equation', visual.center));
        break;
      }
      case 'title-cards': {
        root.append(heading(visual.eyebrow, 'visual__center-label'));
        const cards = makeElement('div', 'title-card-grid');
        visual.items.forEach((item) => cards.append(makeElement('div', 'title-card', item)));
        root.append(cards);
        if (visual.fine) root.append(heading(visual.fine, 'visual__fine'));
        break;
      }
      case 'mood-carousel': {
        const grid = makeElement('div', 'mood-gallery');
        grid.setAttribute('aria-label', 'Choose a game clip');
        visual.games.forEach((game, index) => {
          const card = makeElement('button', 'mood-gallery__card');
          card.type = 'button';
          card.dataset.gameIndex = String(index);
          card.setAttribute('aria-label', `Play ${game.title}`);
          const image = makeElement('img', 'mood-gallery__image');
          image.src = game.snapshot;
          image.alt = '';
          const copy = makeElement('span', 'mood-gallery__copy');
          copy.append(
            makeElement('span', 'mood-gallery__number', `0${index + 1} / GAME CLIP`),
            makeElement('span', 'mood-gallery__title', game.title),
            makeElement('span', 'mood-gallery__action', 'PLAY CLIP  >')
          );
          card.append(image, copy);
          grid.append(card);
        });
        root.append(grid);
        break;
      }
      case 'choices': {
        root.append(heading(visual.title));
        const dots = makeElement('div', 'choice-dots');
        for (let i = 0; i < 20; i += 1) dots.append(makeElement('span', ''));
        root.append(dots);
        const actions = makeElement('div', 'choice-actions');
        visual.items.forEach((item) => actions.append(makeElement('span', '', item)));
        root.append(actions, makeElement('div', 'choice-highlight', visual.highlight));
        break;
      }
      case 'target': {
        const screen = makeElement('div', 'target-screen');
        screen.append(makeElement('div', 'target-label', visual.title));
        screen.append(makeElement('span', 'target-ring'), makeElement('span', 'target-ring'), makeElement('span', 'target-ring'));
        screen.append(makeElement('div', 'target-action', visual.label));
        screen.append(makeElement('div', 'target-detail', visual.detail));
        root.append(screen);
        break;
      }
      case 'needs':
        visual.nodes.forEach((node) => {
          const element = makeElement('div', 'need-node');
          element.append(makeElement('strong', '', node.title), makeElement('span', '', node.subtitle));
          root.append(element);
        });
        break;
      case 'flow': {
        root.append(makeElement('div', 'flow-band'));
        root.append(heading(visual.title, 'flow-label flow-label--title'));
        root.append(heading(visual.x, 'flow-label flow-label--x'));
        root.append(heading(visual.y, 'flow-label flow-label--y'));
        root.append(heading(visual.low, 'flow-label flow-label--low'));
        root.append(heading(visual.high, 'flow-label flow-label--high'));
        root.append(heading(visual.band, 'flow-label flow-label--band'));
        break;
      }
      case 'examples': {
        const cards = makeElement('div', 'example-grid');
        visual.cards.forEach((card) => {
          const item = makeElement('article', 'example-card');
          item.append(makeElement('h3', '', card.title), makeElement('p', '', card.detail));
          cards.append(item);
        });
        root.append(cards);
        break;
      }
      case 'balance': {
        for (const side of ['left', 'right']) {
          const card = makeElement('section', `balance-card${side === 'right' ? ' balance-card--pressure' : ''}`);
          card.append(makeElement('h3', '', visual[`${side}Title`]));
          visual[`${side}Items`].forEach((item) => card.append(makeElement('p', '', item)));
          root.append(card);
        }
        break;
      }
      case 'questions':
        visual.items.forEach((item, index) => {
          const row = makeElement('div', 'question-row');
          row.append(makeElement('span', '', String(index + 1).padStart(2, '0')), makeElement('div', '', item));
          root.append(row);
        });
        break;
      case 'reflection':
        visual.words.forEach((word) => root.append(makeElement('div', 'reflection-word', word)));
        root.append(makeElement('div', 'reflection-footer', visual.footer));
        break;
      default:
        root.append(heading('BEYOND THE GAME'));
    }
    slot.append(root);
    if (visual.type === 'game-type-cards') gameTypeCleanup = bindGameTypeCards(root, visual.cards);
    if (visual.type === 'camera-cards') cameraCardCleanup = bindCameraCards(root, visual.cards);
    if (visual.type === 'mood-carousel') moodCarouselCleanup = bindMoodCarousel(root, visual.games);
    if (visual.type === 'game-ux' && visual.backdrop) gameUxCleanup = bindGameUxBackdrop(root, visual.examples[0]);
    if (isLaunchSequence) renderLaunchSequenceContent(root, visual, revealStep, false);
    const startVisualAnimations = () => {
      if (visual.type === 'launch-showcase' && !reducedMotion) {
        slot.querySelectorAll('.launch-showcase__video').forEach((video) => video.play()?.catch(() => {}));
      }
      if (visual.type === 'launch-showcase') animateShowcaseKpis(root, showcaseKpis, deferMetricCounters);
      else if (visual.revealStyle === 'stacked') animateStackedMetrics(metricCards, counters);
      else {
        animateMetrics(counters, metricCards, deferMetricCounters, visual.revealStagger);
        animateVisualBody(root, visual.type, visual);
      }
    };
    if (deferLoadingEntrance) return startVisualAnimations;
    startVisualAnimations();
  }

  function bindGameUxBackdrop(root, example) {
    const backdrop = makeElement('div', 'game-ux-backdrop');
    backdrop.setAttribute('aria-hidden', 'true');
    if (example.poster) {
      const poster = makeElement('img', 'game-ux-backdrop__poster');
      poster.src = example.poster;
      poster.alt = '';
      backdrop.classList.add('has-poster');
      backdrop.append(poster);
    }
    if (example.externalVideo) {
      experience.prepend(backdrop);
      return () => backdrop.remove();
    }
    const backgroundVideo = takePreparedVideo(example.video, 'game-ux-backdrop__video');
    backgroundVideo.preload = 'auto';
    backgroundVideo.muted = true;
    backgroundVideo.loop = true;
    backgroundVideo.playsInline = true;
    backdrop.append(backgroundVideo);
    experience.prepend(backdrop);

    const dialog = makeElement('dialog', 'game-ux-player');
    dialog.setAttribute('aria-label', `${example.game} gameplay`);
    const player = makeElement('video', 'game-ux-player__video');
    player.src = example.video;
    player.preload = 'metadata';
    player.playsInline = true;
    player.controls = false;
    observeGameplayVideo(player);
    const toolbar = makeElement('header', 'game-ux-player__toolbar');
    toolbar.append(makeElement('div', 'game-ux-player__title', `GAME: ${example.game}`));
    const closeButton = makeElement('button', 'game-ux-player__close', 'CLOSE  X');
    closeButton.type = 'button';
    closeButton.setAttribute('aria-label', 'Close gameplay video');
    toolbar.append(closeButton);
    const controls = makeElement('div', 'mood-controls');
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', 'Video controls');
    const progress = makeElement('input', 'mood-controls__progress');
    progress.type = 'range';
    progress.min = '0';
    progress.max = '1000';
    progress.value = '0';
    progress.disabled = true;
    progress.setAttribute('aria-label', 'Seek video');
    const controlsRow = makeElement('div', 'mood-controls__row');
    const playback = makeElement('button', 'mood-controls__play');
    playback.type = 'button';
    playback.setAttribute('aria-label', 'Pause video');
    playback.append(makeMaterialIcon('pause'));
    const clock = makeElement('span', 'mood-controls__time', '0:00 / --:--');
    const status = makeElement('span', 'mood-controls__status');
    status.setAttribute('aria-live', 'polite');
    const sound = makeElement('div', 'mood-controls__sound');
    const mute = makeElement('button', 'mood-controls__mute');
    mute.type = 'button';
    mute.append(makeMaterialIcon('volume_up'));
    sound.append(mute);
    controlsRow.append(playback, clock, status, sound);
    controls.append(progress, controlsRow);
    dialog.append(player, toolbar, controls);
    const buffering = createBufferingIndicator(dialog, status);
    const stopBuffering = watchVideoBuffering(player, buffering);
    experience.append(dialog);
    const playButton = slideNode.querySelector('.game-ux__play');
    let disposing = false;
    let hasPlayed = false;
    let controlsTimer;
    let cancelPlayerLoading = null;
    const formatTime = (value) => {
      if (!Number.isFinite(value) || value < 0) return '--:--';
      const seconds = Math.floor(value);
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor(seconds / 60) % 60;
      const remaining = String(seconds % 60).padStart(2, '0');
      return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${remaining}` : `${minutes}:${remaining}`;
    };
    const updateProgress = () => {
      const duration = player.duration;
      const valid = Number.isFinite(duration) && duration > 0;
      progress.disabled = !valid;
      updateBufferedTrack(progress, player.buffered, duration);
      if (!valid) return;
      progress.value = String(Math.round(Math.min(1, player.currentTime / duration) * 1000));
      progress.style.setProperty('--progress', `${Number(progress.value) / 10}%`);
      progress.setAttribute('aria-valuetext', `${formatTime(player.currentTime)} of ${formatTime(duration)}`);
      clock.textContent = `${formatTime(player.currentTime)} / ${formatTime(duration)}`;
    };
    const updateSound = () => {
      mute.setAttribute('aria-label', player.muted ? 'Unmute video' : 'Mute video');
      mute.setAttribute('aria-pressed', String(player.muted));
      mute.querySelector('use').setAttribute('href', `#icon-${player.muted ? 'volume_off' : 'volume_up'}`);
    };
    const showControls = () => {
      dialog.classList.remove('is-controls-hidden');
      clearTimeout(controlsTimer);
      if (!player.paused) controlsTimer = setTimeout(() => {
        if (!controls.matches(':hover') && !toolbar.matches(':hover') && !dialog.querySelector(':focus-visible')) {
          dialog.classList.add('is-controls-hidden');
        }
      }, 2500);
    };
    const updatePlayback = () => {
      playback.setAttribute('aria-label', player.paused ? 'Play video' : 'Pause video');
      playback.querySelector('use').setAttribute('href', `#icon-${player.paused ? 'play_arrow' : 'pause'}`);
      showControls();
    };
    const togglePlayback = () => {
      if (dialog.querySelector('.clip-loader')) return;
      if (player.paused) player.play()?.catch(() => { status.textContent = 'PRESS PLAY'; });
      else player.pause();
    };
    playButton.addEventListener('click', () => {
      backgroundVideo.pause();
      player.currentTime = 0;
      player.muted = false;
      updateSound();
      status.textContent = '';
      dialog.showModal();
      closeButton.focus();
      cancelPlayerLoading?.();
      player.load();
      cancelPlayerLoading = showClipLoader(dialog, player, () => {
        if (dialog.open) player.play()?.catch(() => { status.textContent = 'PRESS PLAY'; updatePlayback(); });
      });
    });
    closeButton.addEventListener('click', () => dialog.close());
    playback.addEventListener('click', togglePlayback);
    player.addEventListener('click', togglePlayback);
    mute.addEventListener('click', () => { player.muted = !player.muted; updateSound(); syncBackgroundMusic(); });
    progress.addEventListener('input', () => {
      if (Number.isFinite(player.duration) && player.duration > 0) player.currentTime = player.duration * Number(progress.value) / 1000;
      updateProgress();
    });
    ['loadedmetadata', 'durationchange', 'timeupdate', 'progress', 'seeked', 'emptied'].forEach((eventName) => player.addEventListener(eventName, updateProgress));
    player.addEventListener('playing', () => { hasPlayed = true; });
    backgroundVideo.addEventListener('playing', () => { if (!dialog.open) backdrop.classList.add('is-playing'); });
    backgroundVideo.addEventListener('error', () => backdrop.classList.remove('is-playing'));
    ['play', 'pause', 'ended'].forEach((eventName) => player.addEventListener(eventName, updatePlayback));
    ['pointermove', 'pointerenter', 'focusin', 'keydown'].forEach((eventName) => dialog.addEventListener(eventName, showControls));
    dialog.addEventListener('close', () => {
      clearTimeout(controlsTimer);
      cancelPlayerLoading?.();
      cancelPlayerLoading = null;
      buffering.hide();
      const time = player.currentTime;
      player.pause();
      if (disposing) return;
      if (hasPlayed) {
        try { backgroundVideo.currentTime = player.ended ? 0 : time; } catch { /* Metadata may still be loading. */ }
        backgroundVideo.play()?.catch(() => {});
      }
      playButton.focus();
    });
    return () => {
      disposing = true;
      clearTimeout(controlsTimer);
      if (dialog.open) dialog.close();
      cancelPlayerLoading?.();
      stopBuffering();
      player.pause();
      backgroundVideo.pause();
      dialog.remove();
      backdrop.remove();
    };
  }

  function makeCameraPoster(entry, index = 0) {
    const poster = makeElement('span', `camera-poster camera-poster--${entry.id}`);
    poster.setAttribute('aria-hidden', 'true');
    poster.append(
      makeElement('span', 'camera-poster__horizon'),
      makeElement('span', 'camera-poster__terrain'),
      makeElement('span', 'camera-poster__subject'),
      makeElement('span', 'camera-poster__index', `VIEW 0${index + 1}`),
      makeElement('span', 'camera-poster__label', entry.title)
    );
    return poster;
  }

  function bindCameraCards(root, entries) {
    const cards = [...root.querySelectorAll('.camera-card')];
    const preview = root.querySelector('.camera-views__preview');
    const ambient = makeElement('div', 'camera-ambient');
    const canvas = makeElement('canvas', 'camera-ambient__canvas');
    ambient.setAttribute('aria-hidden', 'true');
    ambient.append(canvas);
    experience.prepend(ambient);
    const context = canvas.getContext('2d');
    const listeners = [];
    let activeEntry = null;
    let cancelLoading = null;
    let stopAmbient = () => {};
    const followVideo = (video) => {
      let frame = 0;
      let lastDraw = 0;
      const draw = () => {
        if (!context || video.readyState < 2 || !video.videoWidth || !video.videoHeight) return;
        const width = 320;
        const height = Math.max(1, Math.round(width * video.videoHeight / video.videoWidth));
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }
        context.drawImage(video, 0, 0, width, height);
        ambient.classList.add('is-ready');
      };
      const tick = (time) => {
        if (video.paused || video.ended) { frame = 0; return; }
        if (time - lastDraw >= 80) { draw(); lastDraw = time; }
        frame = requestAnimationFrame(tick);
      };
      const start = () => { if (!frame) frame = requestAnimationFrame(tick); };
      const stop = () => { cancelAnimationFrame(frame); frame = 0; };
      video.addEventListener('loadeddata', draw);
      video.addEventListener('seeked', draw);
      video.addEventListener('play', start);
      video.addEventListener('pause', stop);
      draw();
      if (!video.paused) start();
      return () => {
        stop();
        video.removeEventListener('loadeddata', draw);
        video.removeEventListener('seeked', draw);
        video.removeEventListener('play', start);
        video.removeEventListener('pause', stop);
      };
    };
    const show = (index, selected = false) => {
      const entry = entries[index];
      stopAmbient();
      ambient.classList.remove('is-ready');
      context?.clearRect(0, 0, canvas.width, canvas.height);
      const previousVideo = preview.querySelector('video');
      if (previousVideo) {
        previousVideo.pause();
        try { previousVideo.currentTime = 0; } catch { /* Metadata may still be loading. */ }
        if (activeEntry?.video && !previousVideo.error) preparedVideos.set(activeEntry.video, previousVideo);
      }
      cancelLoading?.();
      preview.replaceChildren();
      activeEntry = entry;
      preview.setAttribute('aria-label', `${entry.title} example`);
      cards.forEach((card, cardIndex) => card.setAttribute('aria-pressed', String(cardIndex === index)));
      if (entry.video) {
        const video = takePreparedVideo(entry.video, 'camera-views__video');
        video.muted = true;
        video.defaultMuted = true;
        video.loop = true;
        video.playsInline = true;
        video.setAttribute('aria-hidden', 'true');
        preview.append(video);
        stopAmbient = followVideo(video);
        video.preload = 'auto';
        cancelLoading = showClipLoader(preview, video, () => {
          video.classList.add('is-ready');
          if (selected || !reducedMotion) video.play()?.catch(() => {});
        });
      } else {
        preview.append(makeCameraPoster(entry, index));
      }
      if (entry.gameName) preview.append(makeElement('span', 'camera-views__game-name', entry.gameName));
    };
    cards.forEach((card, index) => {
      const select = () => show(index, true);
      card.addEventListener('click', select);
      listeners.push(() => card.removeEventListener('click', select));
    });
    show(0);
    return () => {
      listeners.forEach((remove) => remove());
      cancelLoading?.();
      stopAmbient();
      preview.querySelector('video')?.pause();
      ambient.remove();
    };
  }

  function bindMoodCarousel(root, games) {
    const cards = [...root.querySelectorAll('.mood-gallery__card')];
    const listeners = [];
    let overlay = null;
    let player = null;
    let updateExternalAudio = null;
    let activeCard = null;
    let flightScene = null;
    let closing = false;
    let disposed = false;
    let session = 0;
    let questionTimer = null;
    let progressTimer = null;
    let controlsTimer = null;
    let cancelClipLoading = null;
    let stopBuffering = null;
    const listen = (target, type, handler, options) => {
      target.addEventListener(type, handler, options);
      listeners.push(() => target.removeEventListener(type, handler, options));
    };
    const finishClose = (restoreFocus) => {
      flightScene?.remove();
      flightScene = null;
      root.querySelector('.mood-gallery')?.classList.remove('is-opening');
      activeCard?.classList.remove('is-launching');
      overlay?.remove();
      overlay = null;
      if (restoreFocus && activeCard?.isConnected) activeCard.focus({ preventScroll: true });
      activeCard = null;
      closing = false;
    };
    const close = (restoreFocus = true) => {
      if (!overlay || (closing && restoreFocus)) return;
      closing = true;
      session += 1;
      cancelClipLoading?.();
      cancelClipLoading = null;
      stopBuffering?.();
      stopBuffering = null;
      const closeToken = session;
      clearTimeout(questionTimer);
      clearInterval(progressTimer);
      clearTimeout(controlsTimer);
      progressTimer = null;
      overlay?.querySelector('video')?.pause();
      if (updateExternalAudio) externalAudioUpdates.delete(updateExternalAudio);
      updateExternalAudio = null;
      try { player?.destroy(); } catch { /* The player may already be detached. */ }
      player = null;
      flightScene?.remove();
      flightScene = null;
      if (!restoreFocus || reducedMotion || !activeCard?.isConnected) {
        finishClose(restoreFocus);
        return;
      }
      const card = activeCard;
      const rect = card.getBoundingClientRect();
      const scene = makeElement('div', 'mood-gallery__flight');
      scene.setAttribute('aria-hidden', 'true');
      const front = card.cloneNode(true);
      front.classList.remove('is-launching');
      front.classList.add('mood-gallery__flight-face');
      front.tabIndex = -1;
      scene.append(front);
      Object.assign(scene.style, { left: '0px', top: '0px', width: `${window.innerWidth}px`, height: `${window.innerHeight}px` });
      $('app').append(scene);
      flightScene = scene;
      card.classList.add('is-launching');
      card.parentElement?.classList.add('is-opening');
      overlay.style.pointerEvents = 'none';
      overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: 'forwards' });
      const animation = scene.animate([
        { left: '0px', top: '0px', width: `${window.innerWidth}px`, height: `${window.innerHeight}px`, opacity: 0 },
        { left: '0px', top: '0px', width: `${window.innerWidth}px`, height: `${window.innerHeight}px`, opacity: 1, offset: .18 },
        { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px`, opacity: 1 }
      ], { duration: 700, easing: 'cubic-bezier(.22,.7,.18,1)', fill: 'forwards' });
      animation.finished.then(() => {
        if (closeToken === session && closing) finishClose(true);
      }).catch(() => {
        if (closeToken === session && closing) finishClose(true);
      });
    };
    const open = (index) => {
      if (overlay || disposed) return;
      const game = games[index];
      const card = cards[index];
      const token = ++session;
      let opening = true;
      let localVideo = null;
      let localLoading = false;
      let playerReady = false;
      let playing = false;
      let scrubbing = false;
      let muted = false;
      activeCard = card;
      overlay = makeElement('section', 'mood-player');
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', `${game.title} clip and mood question`);
      overlay.tabIndex = -1;
      const toolbar = makeElement('header', 'mood-player__toolbar');
      const title = makeElement('div', 'mood-player__title', `GAME: ${game.title}`);
      const closeButton = makeElement('button', 'mood-player__close', 'CLOSE  X');
      closeButton.type = 'button';
      closeButton.setAttribute('aria-label', 'Close clip and return to games');
      toolbar.append(title, closeButton);
      const stage = makeElement('div', 'mood-player__stage');
      const media = makeElement('div', 'mood-player__media');
      const surface = makeElement('button', 'mood-player__surface');
      surface.type = 'button';
      surface.setAttribute('aria-label', 'Play video');
      const centerPlay = makeElement('span', 'mood-player__center-play');
      centerPlay.setAttribute('aria-hidden', 'true');
      centerPlay.append(makeMaterialIcon('play_arrow'));
      surface.append(centerPlay);
      media.append(surface);
      const skip = makeElement('button', 'mood-player__skip', 'SKIP TO QUESTION');
      skip.type = 'button';
      const controls = makeElement('div', 'mood-controls');
      controls.setAttribute('role', 'group');
      controls.setAttribute('aria-label', 'Video controls');
      const progress = makeElement('input', 'mood-controls__progress');
      progress.type = 'range';
      progress.min = '0';
      progress.max = '1000';
      progress.value = '0';
      progress.disabled = true;
      progress.setAttribute('aria-label', 'Seek video');
      const controlsRow = makeElement('div', 'mood-controls__row');
      const playButton = makeElement('button', 'mood-controls__play');
      playButton.type = 'button';
      playButton.disabled = true;
      playButton.setAttribute('aria-label', 'Play video');
      playButton.append(makeMaterialIcon('play_arrow'));
      const clock = makeElement('span', 'mood-controls__time', '0:00 / --:--');
      const playerStatus = makeElement('span', 'mood-controls__status', 'LOADING');
      playerStatus.setAttribute('aria-live', 'polite');
      const sound = makeElement('div', 'mood-controls__sound');
      const muteButton = makeElement('button', 'mood-controls__mute');
      muteButton.type = 'button';
      muteButton.disabled = true;
      muteButton.setAttribute('aria-label', 'Mute video');
      muteButton.setAttribute('aria-pressed', 'false');
      muteButton.append(makeMaterialIcon('volume_up'));
      sound.append(muteButton);
      controlsRow.append(playButton, clock, playerStatus, sound, skip);
      controls.append(progress, controlsRow);
      const poll = makeElement('section', 'mood-carousel__poll mood-player__poll');
      poll.hidden = true;
      poll.setAttribute('aria-label', `Mood question for ${game.title}`);
      const questionTitle = makeElement('h3', 'mood-carousel__question-title', 'Which emotions did this clip make you feel?');
      questionTitle.tabIndex = -1;
      poll.append(
        makeElement('span', 'mood-carousel__poll-kicker', 'YOUR IMPRESSION'),
        questionTitle,
        makeElement('p', 'mood-carousel__poll-hint', 'Tap each emotion you felt. Each tap adds a vote.')
      );
      const choices = makeElement('div', 'mood-carousel__choices');
      choices.setAttribute('role', 'group');
      choices.setAttribute('aria-label', 'Vote for any emotions you felt');
      ['JOY', 'FEAR', 'CURIOSITY', 'EXCITEMENT'].forEach((label, choiceIndex) => {
        const choice = makeElement('button', 'mood-carousel__choice');
        choice.type = 'button';
        let votes = 0;
        const count = makeElement('span', 'mood-carousel__choice-count', '0');
        count.setAttribute('aria-hidden', 'true');
        choice.setAttribute('aria-label', `${label}, 0 votes`);
        choice.append(makeElement('span', 'mood-carousel__choice-letter', String.fromCharCode(65 + choiceIndex)), makeElement('span', 'mood-carousel__choice-label', label), count);
        choice.addEventListener('click', () => {
          votes += 1;
          count.textContent = String(votes);
          choice.classList.add('is-voted');
          choice.style.setProperty('--vote-strength', String(Math.min(.08 + votes * .08, .64)));
          choice.setAttribute('aria-label', `${label}, ${votes} ${votes === 1 ? 'vote' : 'votes'}`);
          status.textContent = `${label}: ${votes} ${votes === 1 ? 'VOTE' : 'VOTES'}`;
        });
        choices.append(choice);
      });
      const status = makeElement('p', 'live-message');
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      poll.append(choices, status);
      const buffering = createBufferingIndicator(media, playerStatus);
      stage.append(media, poll);
      overlay.append(toolbar, stage);
      overlay.append(controls);
      $('app').append(overlay);
      overlay.addEventListener('keydown', (event) => {
        if (['ArrowLeft', 'ArrowRight', ' ', 'Home', 'End'].includes(event.key)) event.stopPropagation();
      });
      closeButton.addEventListener('click', () => close());
      let transitioning = false;
      const scheduleControlsHide = () => {
        clearTimeout(controlsTimer);
        if (!playing || transitioning || token !== session) return;
        controlsTimer = setTimeout(() => {
          if (!overlay || token !== session || !playing || transitioning) return;
          const focused = document.activeElement;
          if (controls.matches(':hover') || toolbar.matches(':hover') ||
              ((controls.contains(focused) || toolbar.contains(focused)) && focused.matches(':focus-visible'))) {
            scheduleControlsHide();
            return;
          }
          overlay.classList.add('is-controls-hidden');
        }, 2500);
      };
      const showControls = () => {
        if (!overlay || token !== session || transitioning) return;
        overlay.classList.remove('is-controls-hidden');
        scheduleControlsHide();
      };
      overlay.addEventListener('pointermove', showControls);
      overlay.addEventListener('pointerenter', showControls);
      overlay.addEventListener('pointerleave', scheduleControlsHide);
      overlay.addEventListener('focusin', showControls);
      overlay.addEventListener('focusout', scheduleControlsHide);
      overlay.addEventListener('keydown', showControls);
      const setPlaying = (value) => {
        if (!overlay || token !== session) return;
        playing = value;
        playButton.setAttribute('aria-label', value ? 'Pause video' : 'Play video');
        surface.setAttribute('aria-label', value ? 'Pause video' : 'Play video');
        overlay.classList.toggle('is-paused', !value);
        playButton.querySelector('use').setAttribute('href', `#icon-${value ? 'pause' : 'play_arrow'}`);
        playerStatus.textContent = '';
        showControls();
      };
      const formatTime = (value) => {
        if (!Number.isFinite(value) || value < 0) return '--:--';
        const seconds = Math.floor(value);
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor(seconds / 60) % 60;
        const remaining = String(seconds % 60).padStart(2, '0');
        return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${remaining}` : `${minutes}:${remaining}`;
      };
      const updateProgress = () => {
        if (token !== session || !overlay || transitioning) return;
        let duration = 0;
        let current = 0;
        if (localVideo) { duration = localVideo.duration; current = localVideo.currentTime; }
        else if (playerReady) {
          try { duration = player.getDuration(); current = player.getCurrentTime(); } catch { return; }
        }
        if (localVideo) updateBufferedTrack(progress, localVideo.buffered, duration);
        if (!Number.isFinite(duration) || duration <= 0) return;
        progress.disabled = false;
        if (!scrubbing) progress.value = String(Math.round(Math.min(1, current / duration) * 1000));
        progress.style.setProperty('--progress', `${Number(progress.value) / 10}%`);
        progress.setAttribute('aria-valuetext', `${formatTime(current)} of ${formatTime(duration)}`);
        clock.textContent = `${formatTime(current)} / ${formatTime(duration)}`;
      };
      const setMuted = (value) => {
        muted = value;
        muteButton.setAttribute('aria-label', value ? 'Unmute video' : 'Mute video');
        muteButton.setAttribute('aria-pressed', String(value));
        muteButton.querySelector('use').setAttribute('href', `#icon-${value ? 'volume_off' : 'volume_up'}`);
        if (localVideo) localVideo.muted = value;
        else if (playerReady) { if (value) player.mute(); else player.unMute(); }
      };
      const startPlayback = () => {
        if (transitioning || token !== session || localLoading) return;
        if (localVideo) localVideo.play()?.catch(() => { setPlaying(false); playerStatus.textContent = 'PRESS PLAY'; });
        else if (playerReady) player.playVideo();
      };
      const togglePlayback = () => {
        if (playing) { if (localVideo) localVideo.pause(); else if (playerReady) player.pauseVideo(); }
        else startPlayback();
        showControls();
      };
      playButton.addEventListener('click', togglePlayback);
      surface.addEventListener('click', togglePlayback);
      overlay.addEventListener('keydown', (event) => {
        if ((event.target === overlay || event.target === surface) && (event.key === ' ' || event.key.toLowerCase() === 'k')) {
          event.preventDefault();
          event.stopPropagation();
          togglePlayback();
        }
      });
      progress.addEventListener('pointerdown', () => { scrubbing = true; });
      progress.addEventListener('input', () => {
        let duration = localVideo?.duration;
        if (!localVideo && playerReady) duration = player.getDuration();
        if (!Number.isFinite(duration) || duration <= 0) return;
        const target = duration * Number(progress.value) / 1000;
        if (localVideo) localVideo.currentTime = target;
        else if (playerReady) player.seekTo(target, true);
        clock.textContent = `${formatTime(target)} / ${formatTime(duration)}`;
        progress.style.setProperty('--progress', `${Number(progress.value) / 10}%`);
        progress.setAttribute('aria-valuetext', `${formatTime(target)} of ${formatTime(duration)}`);
      });
      ['change', 'pointerup', 'pointercancel'].forEach((eventName) => progress.addEventListener(eventName, () => { scrubbing = false; updateProgress(); }));
      muteButton.addEventListener('click', () => setMuted(!muted));
      const showQuestion = () => {
        if (!overlay || token !== session || !poll.hidden || transitioning) return;
        transitioning = true;
        clearInterval(progressTimer);
        clearTimeout(controlsTimer);
        progressTimer = null;
        buffering.hide();
        media.querySelector('video')?.pause();
        try { player?.pauseVideo(); } catch { /* The iframe may still be loading. */ }
        media.classList.add('is-fading');
        controls.hidden = true;
        overlay.classList.remove('is-controls-hidden', 'is-paused');
        questionTimer = setTimeout(() => {
          if (!overlay || token !== session) return;
          media.hidden = true;
          poll.hidden = false;
          poll.classList.add('is-entering');
          $('live-message').textContent = `Mood question for ${game.title}. Which emotions did this clip make you feel?`;
          questionTitle.focus({ preventScroll: true });
        }, reducedMotion ? 0 : 420);
      };
      skip.addEventListener('click', showQuestion);
      if (game.clip) {
        const video = takePreparedVideo(game.clip, 'mood-player__video');
        localVideo = video;
        localLoading = true;
        video.muted = false;
        video.defaultMuted = false;
        video.playsInline = true;
        video.controls = false;
        video.volume = 1;
        video.setAttribute('aria-label', `${game.title} gameplay clip`);
        video.addEventListener('ended', showQuestion);
        video.addEventListener('loadedmetadata', updateProgress);
        video.addEventListener('timeupdate', updateProgress);
        video.addEventListener('play', () => setPlaying(true));
        video.addEventListener('pause', () => { if (!transitioning && !video.ended) setPlaying(false); });
        stopBuffering = watchVideoBuffering(video, buffering);
        video.addEventListener('progress', updateProgress);
        video.addEventListener('playing', () => setPlaying(true));
        video.addEventListener('error', () => { playerStatus.textContent = 'VIDEO UNAVAILABLE'; media.append(makeElement('p', 'mood-player__error', 'This clip could not be loaded.')); });
        media.prepend(video);
        video.preload = 'auto';
        cancelClipLoading = showClipLoader(media, video, () => {
          if (token !== session || transitioning) return;
          localLoading = false;
          playButton.disabled = false;
          muteButton.disabled = false;
          if (!opening) startPlayback();
        });
        if (video.readyState >= 1) updateProgress();
      } else {
        stopBuffering = () => buffering.dispose();
        const iframe = makeElement('iframe', 'mood-player__video');
        iframe.title = game.videoTitle;
        iframe.tabIndex = -1;
        iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        iframe.allowFullscreen = true;
        const origin = ['http:', 'https:'].includes(window.location.protocol) ? `&origin=${encodeURIComponent(window.location.origin)}` : '';
        iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(game.youtubeId)}?autoplay=0&controls=0&disablekb=1&rel=0&playsinline=1&enablejsapi=1${origin}`;
        media.prepend(iframe);
        loadYouTubeIframeApi().then((api) => {
          if (disposed || token !== session) return;
          if (!api) { playerStatus.textContent = 'VIDEO UNAVAILABLE'; return; }
          player = new api.Player(iframe, { events: {
            onReady: (event) => {
              if (token !== session) return;
              playerReady = true;
              updateExternalAudio = (level) => {
                try { event.target.setVolume(Math.round(level * 100)); } catch { /* Player may have closed. */ }
              };
              externalAudioUpdates.add(updateExternalAudio);
              updateExternalAudio(masterAudio.level);
              if (muted) event.target.mute(); else event.target.unMute();
              playButton.disabled = false;
              muteButton.disabled = false;
              updateProgress();
              if (!opening && !transitioning) startPlayback();
            },
            onStateChange: (event) => {
              if (token !== session) return;
              if (event.data === api.PlayerState.ENDED) { buffering.hide(); showQuestion(); }
              else if (event.data === api.PlayerState.PLAYING) { buffering.hide(); setPlaying(true); }
              else if (event.data === api.PlayerState.PAUSED) { buffering.hide(); setPlaying(false); }
              else if (event.data === api.PlayerState.BUFFERING) buffering.showIf();
              updateProgress();
            },
            onError: () => { buffering.hide(); playerStatus.textContent = 'VIDEO UNAVAILABLE'; playButton.disabled = true; },
            onAutoplayBlocked: () => { buffering.hide(); setPlaying(false); playerStatus.textContent = 'PRESS PLAY'; }
          }});
        });
      }
      progressTimer = setInterval(updateProgress, 250);
      const rect = card.getBoundingClientRect();
      const scene = makeElement('div', 'mood-gallery__flight');
      scene.setAttribute('aria-hidden', 'true');
      const front = card.cloneNode(true);
      front.classList.add('mood-gallery__flight-face');
      front.tabIndex = -1;
      scene.append(front);
      Object.assign(scene.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
      $('app').append(scene);
      flightScene = scene;
      card.classList.add('is-launching');
      card.parentElement.classList.add('is-opening');
      const duration = reducedMotion ? 0 : 700;
      const animation = scene.animate([
        { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px`, opacity: 1 },
        { left: '0px', top: '0px', width: `${window.innerWidth}px`, height: `${window.innerHeight}px`, opacity: 1 }
      ], { duration, easing: 'cubic-bezier(.22,.7,.18,1)', fill: 'forwards' });
      animation.finished.then(() => {
        scene.remove();
        if (flightScene === scene) flightScene = null;
        if (token !== session || !overlay) return;
        card.classList.remove('is-launching');
        card.parentElement?.classList.remove('is-opening');
        opening = false;
        if (!transitioning) {
          startPlayback();
        }
      }).catch(() => scene.remove());
      overlay.animate([{ opacity: 0 }, { opacity: 0, offset: .85 }, { opacity: 1 }], { duration, fill: 'both' });
      overlay.focus({ preventScroll: true });
      tick();
    };
    cards.forEach((card, index) => listen(card, 'click', () => open(index)));
    listen(document, 'keydown', (event) => {
      if (!overlay) return;
      if (event.key === 'Escape') { event.preventDefault(); event.stopImmediatePropagation(); close(); }
    }, true);
    return () => {
      disposed = true;
      close(false);
      listeners.forEach((remove) => remove());
    };
  }
  function createCameraVideoOverlay(entry, index, onDialogClosed) {
    const id = `camera-video-${entry.id}`;
    const dialog = makeElement('dialog', `camera-video-overlay camera-video-overlay--${entry.id}`);
    dialog.setAttribute('aria-labelledby', `${id}-title`);
    const shell = makeElement('div', 'camera-video-overlay__shell');
    const header = makeElement('header', 'camera-video-overlay__header');
    const title = makeElement('h2', 'camera-video-overlay__title', entry.title);
    title.id = `${id}-title`;
    const closeButton = makeElement('button', 'camera-video-overlay__close', 'CLOSE');
    closeButton.type = 'button';
    closeButton.setAttribute('aria-label', 'Close video and return to the slide');
    header.append(title, closeButton);

    const player = makeElement('div', 'camera-video-overlay__player');
    player.append(makeCameraPoster(entry, index));
    let video = null;
    if (entry.video) {
      video = takePreparedVideo(entry.video, 'camera-video-overlay__video');
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.loop = true;
      video.preload = 'metadata';
      video.setAttribute('aria-label', `${entry.title} camera view example`);
      player.append(video);
      video.addEventListener('loadeddata', () => player.classList.add('camera-video-overlay__player--has-frame'));
      video.addEventListener('timeupdate', () => { if (video.currentTime >= 16) video.currentTime = 0; });
      video.addEventListener('error', () => player.classList.add('camera-video-overlay__player--source-error'));
    }
    shell.append(header, player);
    dialog.append(shell);

    const close = () => {
      if (dialog.open) dialog.close();
      else dialog.remove();
    };
    closeButton.addEventListener('click', close);
    dialog.addEventListener('close', () => {
      video?.pause();
      dialog.remove();
      onDialogClosed();
    }, { once: true });
    dialog.addEventListener('click', (event) => { if (event.target === dialog) close(); });

    return {
      dialog,
      start() {
        if (!video) return;
        video.preload = 'auto';
        if (video.readyState > 0) video.currentTime = 0;
        video.play()?.catch(() => player.classList.add('camera-video-overlay__player--source-error'));
      },
      close() {
        if (dialog.open) dialog.close();
        else { video?.pause(); dialog.remove(); }
      }
    };
  }

  function bindGameTypeCards(root, entries) {
    let openDialog = null;
    const cards = [...root.querySelectorAll('.game-type-card')];
    const listeners = [];
    const listen = (target, type, handler, options) => {
      target.addEventListener(type, handler, options);
      listeners.push(() => target.removeEventListener(type, handler, options));
    };

    cards.forEach((card, index) => {
      listen(card, 'click', () => {
        if (openDialog?.open) openDialog.close();
        openDialog?.remove();
        let demo;
        demo = createGameTypeDemo(entries[index], index, () => {
          demo?.remove();
          if (openDialog === demo) openDialog = null;
          card.classList.remove('is-open');
        });
        openDialog = demo;
        card.classList.add('is-open');
        root.append(openDialog);
        openDialog.showModal();
      });
    });

    return () => {
      listeners.forEach((remove) => remove());
      if (openDialog?.open) openDialog.close();
      openDialog?.remove();
      cards.forEach((card) => card.classList.remove('is-open'));
    };
  }

  function createGameTypeDemo(entry, index, onClose) {
    const dialog = makeElement('dialog', `game-demo game-demo--${entry.id}`);
    dialog.setAttribute('aria-labelledby', `game-demo-title-${entry.id}`);
    const shell = makeElement('div', 'game-demo__shell');
    const header = makeElement('header', 'game-demo__header');
    const headingBlock = makeElement('div', 'game-demo__heading');
    const demoTitle = makeElement('h2', 'game-demo__title', entry.title);
    demoTitle.id = `game-demo-title-${entry.id}`;
    headingBlock.append(
      makeElement('div', 'game-demo__eyebrow', `INTERACTIVE FIELD NOTE · ${String(index + 1).padStart(2, '0')} / 07`),
      demoTitle
    );
    const closeButton = makeElement('button', 'icon-button game-demo__close');
    closeButton.type = 'button';
    closeButton.setAttribute('aria-label', 'Close interactive scene');
    closeButton.append(makeMaterialIcon('close'));
    header.append(headingBlock, closeButton);

    const body = makeElement('div', 'game-demo__body');
    const stage = makeElement('div', `game-demo__stage game-scene game-scene--${entry.id}`);
    stage.tabIndex = 0;
    stage.setAttribute('role', 'group');
    stage.setAttribute('aria-label', `${entry.sceneName}. ${entry.instruction}. Use the arrow keys to move the view.`);
    const world = makeElement('div', 'game-scene__world');
    const farLayer = makeElement('div', 'game-scene__layer game-scene__layer--far');
    const midLayer = makeElement('div', 'game-scene__layer game-scene__layer--mid');
    const nearLayer = makeElement('div', 'game-scene__layer game-scene__layer--near');
    for (let landmark = 0; landmark < 5; landmark += 1) {
      farLayer.append(makeElement('span', 'game-scene__landmark'));
    }
    for (let landmark = 0; landmark < 4; landmark += 1) {
      midLayer.append(makeElement('span', 'game-scene__landmark'));
    }
    world.append(farLayer, midLayer, nearLayer, makeElement('div', 'game-scene__ground'), makeElement('div', 'game-scene__grid'));
    stage.append(world);

    const reticle = makeElement('span', 'game-scene__reticle');
    reticle.setAttribute('aria-hidden', 'true');
    stage.append(reticle);

    if (entry.id === 'fps') {
      const target = makeElement('span', 'game-scene__target');
      target.setAttribute('aria-hidden', 'true');
      target.append(makeElement('span', 'game-scene__target-core'));
      const weapon = makeElement('span', 'fps-weapon');
      weapon.setAttribute('aria-hidden', 'true');
      ['barrel', 'receiver', 'sight', 'grip', 'stock', 'hand fps-weapon__hand--support', 'hand fps-weapon__hand--trigger'].forEach((part) => {
        const [name, ...modifiers] = part.split(' ');
        weapon.append(makeElement('span', [`fps-weapon__${name}`, ...modifiers].join(' ')));
      });
      stage.append(target, weapon);
    } else if (entry.id === 'racing') {
      stage.append(makeElement('span', 'game-scene__road'), makeElement('span', 'game-scene__vehicle'));
      const vehicle = stage.querySelector('.game-scene__vehicle');
      vehicle.append(makeElement('span', 'game-scene__vehicle-glass'), makeElement('span', 'game-scene__vehicle-light game-scene__vehicle-light--left'), makeElement('span', 'game-scene__vehicle-light game-scene__vehicle-light--right'));
    } else if (entry.id === 'sports') {
      stage.append(makeElement('span', 'game-scene__goal'), makeElement('span', 'game-scene__ball'));
    } else if (entry.id === 'puzzle') {
      const board = makeElement('div', 'game-scene__puzzle-board');
      for (let tile = 0; tile < 12; tile += 1) {
        const tileButton = makeElement('button', `game-scene__tile${tile === 5 || tile === 6 ? ' game-scene__tile--lit' : ''}`);
        tileButton.type = 'button';
        tileButton.setAttribute('aria-label', `Rotate puzzle tile ${tile + 1}`);
        tileButton.dataset.rotation = '0';
        tileButton.append(makeElement('span', 'game-scene__tile-path'));
        board.append(tileButton);
      }
      stage.append(board);
    } else if (entry.id === 'strategy') {
      const unitLayer = makeElement('div', 'game-scene__units');
      for (let unit = 0; unit < 3; unit += 1) {
        const unitButton = makeElement('button', `game-scene__unit game-scene__unit--${unit + 1}`);
        unitButton.type = 'button';
        unitButton.setAttribute('aria-label', `Select unit ${unit + 1}`);
        unitButton.append(makeElement('span', 'game-scene__unit-ring'));
        unitLayer.append(unitButton);
      }
      stage.append(unitLayer, makeElement('span', 'game-scene__destination'));
    } else if (entry.id === 'roleplay') {
      stage.append(makeElement('span', 'game-scene__character'), makeElement('button', 'game-scene__discovery', 'EXAMINE'));
      stage.querySelector('.game-scene__discovery').type = 'button';
    } else if (entry.id === 'sandbox') {
      stage.append(makeElement('span', 'game-scene__build-cursor'));
    }

    const sceneHud = makeElement('div', 'game-scene__hud');
    const sceneLabel = makeElement('span', '', entry.sceneName);
    const status = makeElement('span', 'game-scene__status', 'READY');
    status.setAttribute('aria-live', 'polite');
    sceneHud.append(sceneLabel, status);
    stage.append(sceneHud);

    const aside = makeElement('aside', 'game-demo__info');
    aside.append(
      makeElement('div', 'game-demo__info-label', 'WHERE THE CAMERA SITS'),
      makeElement('h3', 'game-demo__camera', entry.camera.replace('CAMERA · ', '')),
      makeElement('p', 'game-demo__lesson', entry.lesson),
      makeElement('div', 'game-demo__activity-label', entry.activity),
      makeElement('p', 'game-demo__instruction', entry.instruction)
    );
    const controls = makeElement('div', 'game-demo__controls');
    const actionButton = makeElement('button', 'button button--primary game-demo__action', entry.action);
    actionButton.type = 'button';
    const resetButton = makeElement('button', 'text-button game-demo__reset', 'RESET SCENE');
    resetButton.type = 'button';
    controls.append(actionButton, resetButton);
    aside.append(controls);
    body.append(stage, aside);
    const footer = makeElement('footer', 'game-demo__footer');
    footer.append(
      makeElement('span', 'game-demo__footer-prompt', `TRY IT · ${entry.instruction.toUpperCase()}`),
      makeElement('span', 'game-demo__footer-key', 'MOUSE · ARROW KEYS · ENTER')
    );
    shell.append(header, body, footer);
    dialog.append(shell);

    const close = () => {
      if (dialog.open) dialog.close();
      else onClose();
    };
    closeButton.addEventListener('click', close);
    dialog.addEventListener('close', onClose, { once: true });

    let aimX = .5;
    let aimY = .5;
    let selectedUnit = null;
    let statusCount = 0;
    const positionView = (x, y) => {
      aimX = Math.max(.06, Math.min(.94, x));
      aimY = Math.max(.08, Math.min(.92, y));
      const nx = (aimX - .5) * 2;
      const ny = (aimY - .5) * 2;
      stage.style.setProperty('--parallax-x', `${-nx * 24}px`);
      stage.style.setProperty('--parallax-y', `${-ny * 13}px`);
      stage.style.setProperty('--parallax-far-x', `${-nx * 9}px`);
      stage.style.setProperty('--parallax-far-y', `${-ny * 5}px`);
      stage.style.setProperty('--parallax-mid-x', `${-nx * 17}px`);
      stage.style.setProperty('--parallax-mid-y', `${-ny * 9}px`);
      reticle.style.left = `${aimX * 100}%`;
      reticle.style.top = `${aimY * 100}%`;
      const vehicle = stage.querySelector('.game-scene__vehicle');
      if (vehicle) vehicle.style.left = `${50 + nx * 15}%`;
      const ball = stage.querySelector('.game-scene__ball');
      if (ball) ball.style.setProperty('--shot-x', `${(aimX - .5) * 180}px`);
      const weapon = stage.querySelector('.fps-weapon');
      if (weapon) weapon.style.transform = `translate3d(${nx * 19}px, ${ny * 13}px, 0) rotate(${nx * 4}deg)`;
      const buildCursor = stage.querySelector('.game-scene__build-cursor');
      if (buildCursor) {
        buildCursor.style.left = `${aimX * 100}%`;
        buildCursor.style.top = `${aimY * 100}%`;
      }
    };
    const updateStatus = (text) => {
      status.textContent = text;
      stage.dataset.actionCount = String(++statusCount);
    };
    const performAction = () => {
      if (entry.id === 'fps') {
        stage.classList.toggle('game-scene--fired');
        const target = stage.querySelector('.game-scene__target');
        const hit = Math.hypot(aimX - .55, aimY - .47) < .14;
        target?.classList.toggle('is-hit', hit);
        updateStatus(hit ? 'TARGET ACQUIRED · SHOT LANDED' : 'SHOT MISSED · ADJUST YOUR AIM');
      } else if (entry.id === 'racing') {
        stage.classList.toggle('game-scene--boosting');
        updateStatus('BOOST ENGAGED · HOLD THE LINE');
      } else if (entry.id === 'sports') {
        stage.classList.toggle('game-scene--shot');
        updateStatus('SHOT AWAY · WATCH THE BALL');
      } else if (entry.id === 'puzzle') {
        const tile = stage.querySelector('.game-scene__tile--lit') || stage.querySelector('.game-scene__tile');
        rotatePuzzleTile(tile);
      } else if (entry.id === 'strategy') {
        if (!selectedUnit) {
          selectedUnit = stage.querySelector('.game-scene__unit');
          selectedUnit?.classList.add('is-selected');
          updateStatus('UNIT SELECTED · CHOOSE A TILE');
        } else {
          const destination = stage.querySelector('.game-scene__destination');
          destination.style.left = `${aimX * 100}%`;
          destination.style.top = `${aimY * 100}%`;
          selectedUnit.style.left = `${aimX * 100}%`;
          selectedUnit.style.top = `${aimY * 100}%`;
          selectedUnit.classList.remove('is-selected');
          selectedUnit = null;
          updateStatus('UNIT MOVED · NEW POSITION SET');
        }
      } else if (entry.id === 'roleplay') {
        stage.classList.toggle('game-scene--discovered');
        updateStatus('PATH FOUND · NEW AREA REVEALED');
      } else if (entry.id === 'sandbox') {
        const pin = makeElement('span', 'game-scene__placed-object');
        pin.setAttribute('aria-hidden', 'true');
        pin.style.left = `${aimX * 100}%`;
        pin.style.top = `${aimY * 100}%`;
        stage.append(pin);
        updateStatus('OBJECT PLACED · YOUR WORLD, YOUR RULES');
      }
    };
    const rotatePuzzleTile = (tile) => {
      if (!tile) return;
      const nextRotation = (Number(tile.dataset.rotation) + 1) % 4;
      tile.dataset.rotation = String(nextRotation);
      tile.style.setProperty('--tile-turn', `${nextRotation * 90}deg`);
      tile.classList.toggle('game-scene__tile--lit', nextRotation === 1 || nextRotation === 3);
      updateStatus('PATH TURNED · KEEP CONNECTING THE SIGNAL');
    };

    stage.addEventListener('pointermove', (event) => {
      const bounds = stage.getBoundingClientRect();
      positionView((event.clientX - bounds.left) / bounds.width, (event.clientY - bounds.top) / bounds.height);
    });
    stage.addEventListener('click', (event) => {
      if (event.target.closest('button')) return;
      const bounds = stage.getBoundingClientRect();
      positionView((event.clientX - bounds.left) / bounds.width, (event.clientY - bounds.top) / bounds.height);
      if (entry.id === 'strategy' && selectedUnit) {
        const destination = stage.querySelector('.game-scene__destination');
        destination.style.left = `${aimX * 100}%`;
        destination.style.top = `${aimY * 100}%`;
        selectedUnit.style.left = `${aimX * 100}%`;
        selectedUnit.style.top = `${aimY * 100}%`;
        selectedUnit.classList.remove('is-selected');
        selectedUnit = null;
        updateStatus('UNIT MOVED · NEW POSITION SET');
      } else if (entry.id !== 'puzzle') performAction();
    });
    stage.addEventListener('keydown', (event) => {
      if (!event.key.startsWith('Arrow')) return;
      event.preventDefault();
      const x = aimX + (event.key === 'ArrowRight' ? .04 : event.key === 'ArrowLeft' ? -.04 : 0);
      const y = aimY + (event.key === 'ArrowDown' ? .04 : event.key === 'ArrowUp' ? -.04 : 0);
      positionView(x, y);
    });
    actionButton.addEventListener('click', performAction);
    resetButton.addEventListener('click', () => {
      aimX = .5;
      aimY = .5;
      positionView(.5, .5);
      stage.classList.remove('game-scene--fired', 'game-scene--boosting', 'game-scene--shot', 'game-scene--discovered');
      stage.querySelector('.game-scene__target')?.classList.remove('is-hit');
      stage.querySelectorAll('.game-scene__placed-object').forEach((pin) => pin.remove());
      stage.querySelectorAll('.game-scene__unit').forEach((unit) => {
        unit.classList.remove('is-selected');
        unit.removeAttribute('style');
      });
      selectedUnit = null;
      stage.querySelector('.game-scene__destination')?.removeAttribute('style');
      stage.querySelectorAll('.game-scene__tile').forEach((tile) => {
        tile.dataset.rotation = '0';
        tile.style.removeProperty('--tile-turn');
        tile.classList.toggle('game-scene__tile--lit', tile === stage.querySelectorAll('.game-scene__tile')[5] || tile === stage.querySelectorAll('.game-scene__tile')[6]);
      });
      updateStatus('READY');
    });
    stage.querySelectorAll('.game-scene__tile').forEach((tile) => tile.addEventListener('click', () => rotatePuzzleTile(tile)));
    stage.querySelectorAll('.game-scene__unit').forEach((unit) => unit.addEventListener('click', () => {
      stage.querySelectorAll('.game-scene__unit').forEach((candidate) => candidate.classList.remove('is-selected'));
      selectedUnit = unit;
      selectedUnit.classList.add('is-selected');
      updateStatus('UNIT SELECTED · CHOOSE A TILE');
    }));
    stage.querySelector('.game-scene__discovery')?.addEventListener('click', () => {
      stage.classList.toggle('game-scene--discovered');
      updateStatus('PATH FOUND · NEW AREA REVEALED');
    });
    positionView(.5, .5);
    return dialog;
  }

  function renderLaunchSequenceContent(root, visual, count, animateLatest = false) {
    const reveals = visual.reveals || [];
    const shown = reveals.slice(0, count);
    root.replaceChildren();
    if (!shown.length) return;

    const entries = shown.map((entry, index) => ({ ...entry, revealIndex: index }));
    let newest;

    const timelineEntries = entries.filter((entry) => entry.group === 'timeline');
    if (timelineEntries.length) {
      const timeline = makeElement('div', 'launch-sequence__timeline');
      timelineEntries.forEach((entry) => {
        const card = makeElement('article', 'launch-sequence__timeline-card');
        card.dataset.revealIndex = String(entry.revealIndex);
        card.append(
          makeElement('div', 'launch-sequence__year', entry.year),
          makeElement('p', 'launch-sequence__timeline-copy', entry.text)
        );
        timeline.append(card);
        newest = card;
      });
      root.append(timeline);
    }

    const metricEntries = entries.filter((entry) => entry.group === 'metrics');
    if (metricEntries.length) {
      const cards = makeElement('div', 'metrics-grid');
      metricEntries.forEach((entry) => {
        const card = makeElement('article', 'metric-card');
        card.dataset.revealIndex = String(entry.revealIndex);
        card.append(
          makeElement('div', 'metric-card__top', entry.top),
          makeElement('div', 'metric-card__value', entry.value),
          makeElement('div', 'metric-card__label', entry.label)
        );
        if (entry.detail) card.append(makeElement('div', 'metric-card__detail', entry.detail));
        cards.append(card);
        newest = card;
      });
      root.append(cards);
    }

    const promotionEntry = entries.find((entry) => entry.group === 'promotion');
    if (promotionEntry) {
      const entry = promotionEntry;
      const card = makeElement('article', 'metric-card launch-sequence__promotion');
      card.dataset.revealIndex = String(entry.revealIndex);
      card.append(
        makeElement('div', 'metric-card__top', entry.top),
        makeElement('div', 'metric-card__value', entry.value),
        makeElement('div', 'metric-card__label', entry.label),
        makeElement('div', 'metric-card__detail', entry.detail)
      );
      root.append(card);
      newest = card;
    }

    const closingEntry = entries.find((entry) => entry.group === 'closing');
    if (closingEntry) {
      const entry = closingEntry;
      const closing = makeElement('p', 'launch-sequence__closing', entry.text);
      closing.dataset.revealIndex = String(entry.revealIndex);
      root.append(closing);
      newest = closing;
    }

    if (animateLatest && newest && window.gsap && !reducedMotion) {
      window.gsap.fromTo(newest, { autoAlpha: 0, y: 9 }, {
        autoAlpha: 1, y: 0, duration: .3, ease: 'power2.out', clearProps: 'transform'
      });
    }
  }

  function clearRevealTimer() {
    window.clearTimeout(revealTimer);
    revealTimer = undefined;
  }

  function updateLaunchReveal(animateLatest = true) {
    const item = slides[current];
    const reveals = item?.visual?.reveals || [];
    const root = $('slide-visual').querySelector('.visual--launch-sequence');
    if (root) renderLaunchSequenceContent(root, item.visual, revealStep, animateLatest);
    const latest = reveals[revealStep - 1];
    $('live-message').textContent = latest
      ? latest.text || [latest.top, latest.value, latest.label, latest.detail].filter(Boolean).join('. ')
      : item?.title || '';
  }

  function scheduleRevealAdvance() {
    clearRevealTimer();
    const item = slides[current];
    const reveals = item?.visual?.reveals;
    if (!Array.isArray(reveals) || revealStep >= reveals.length || experience.hidden || isGtaTransitioning || sourcesOpen || helpOpen || pauseMenu.open) return;
    const delay = Math.max(800, Number(reveals[revealStep].delayMs) || 5000);
    revealTimer = window.setTimeout(() => {
      if (slides[current] !== item || experience.hidden || isGtaTransitioning) return;
      revealStep += 1;
      updateLaunchReveal(true);
      scheduleRevealAdvance();
    }, delay);
  }

  function advanceReveal(delta, userButton = false) {
    const item = slides[current];
    const reveals = item?.visual?.reveals;
    if (!Array.isArray(reveals) || !reveals.length) return false;
    clearRevealTimer();
    if (delta > 0 && revealStep < reveals.length) revealStep += 1;
    else if (delta < 0 && revealStep > 0) revealStep -= 1;
    else return false;

    updateLaunchReveal(delta > 0);
    if (userButton) tick();
    scheduleRevealAdvance();
    return true;
  }

  function addCounter(element, text, counters) {
    const match = String(text).match(/^(About |[>~]*\$?)([\d,]+(?:\.\d+)?)([KMB]| million| billion)?$/i);
    if (!match || reducedMotion || !window.gsap) return;
    const [, prefix, rawNumber, suffix = ''] = match;
    const decimals = rawNumber.split('.')[1]?.length || 0;
    const target = Number(rawNumber.replaceAll(',', ''));
    const increment = 1 / (10 ** decimals);
    const start = target - (increment * 19);
    element.textContent = `${prefix}${start.toFixed(decimals)}${suffix}`;
    counters.push({ element, prefix, suffix, decimals, start, increment, text });
  }

  function animateBodyCards(elements) {
    if (!window.gsap || reducedMotion || elements.length < 2) return;
    const rects = elements.map((element) => element.getBoundingClientRect());
    const origin = rects[0];
    const timeline = window.gsap.timeline({
      onComplete: () => window.gsap.set(elements, { clearProps: 'zIndex' })
    });
    elements.forEach((element, index) => {
      window.gsap.set(element, { zIndex: elements.length - index });
      if (!index) return;
      timeline.fromTo(element,
        { x: origin.left - rects[index].left, y: origin.top - rects[index].top, opacity: 0 },
        { x: 0, y: 0, opacity: 1, duration: .75, ease: 'power2.out', clearProps: 'transform,opacity' },
        .06 + (index - 1) * .2
      );
    });
  }

  function animateVisualBody(root, type, visual) {
    if (!window.gsap || reducedMotion) return;
    let cards;
    switch (type) {
      case 'opening-video':
      case 'launch-sequence':
        return;
      case 'effort-cards':
        return;
      case 'game-type-cards':
        cards = [...root.querySelectorAll('.game-type-card')];
        break;
      case 'camera-cards':
        return;
      case 'mood-carousel':
        return;
      case 'game-ux':
        if (visual.backdrop) return;
        cards = visual.pointsEntrance
          ? [...root.querySelectorAll('.game-ux__points > li')]
          : [...root.querySelectorAll('.game-ux__example')];
        break;
      default:
        cards = [...root.children].filter((element) => !element.hidden);
    }
    animateBodyCards(cards);
  }

  function animateShowcaseKpis(root, kpis, deferEntrance = false) {
    if (!window.gsap || reducedMotion) return;
    const [firstCard, secondCard] = root.querySelectorAll('.launch-showcase__game');
    window.gsap.set(kpis.map((kpi) => kpi.row), { autoAlpha: 0, y: 16 });
    const startEntrance = () => {
      pendingMetricEntrance = null;
      root.querySelector('.launch-showcase__video')?.play()?.catch(() => {});
      const timeline = window.gsap.timeline();
      const cardKpiCounts = new Map();
      kpis.forEach(({ row, value, text }) => {
        const card = row.closest('.launch-showcase__game');
        const index = cardKpiCounts.get(card) || 0;
        cardKpiCounts.set(card, index + 1);
        const start = (card === firstCard ? .08 : .43) + index * .12;
        const state = { progress: 0 };
        const format = () => {
          value.textContent = text.replace(/\d+(?:\.\d+)?/g, (number) => {
            const decimals = number.split('.')[1]?.length || 0;
            return (Number(number) * state.progress).toFixed(decimals);
          });
        };
        format();
        timeline.to(row, { autoAlpha: 1, y: 0, duration: .3, ease: 'power2.out', clearProps: 'transform' }, start);
        timeline.to(state, { progress: 1, duration: 2, ease: 'power1.out', onUpdate: format, onComplete: () => { value.textContent = text; } }, start);
      });
    };
    if (deferEntrance) pendingMetricEntrance = startEntrance;
    else startEntrance();
  }

  function animateStackedMetrics(cards, counters) {
    if (!window.gsap || reducedMotion || !cards.length) return;
    const timeline = window.gsap.timeline();
    counters.forEach((counter) => {
      const cardIndex = cards.indexOf(counter.element.closest('.metric-card'));
      const start = cardIndex === 0 ? .08 : .43 + (cardIndex - 1) * .2;
      const state = { progress: 0 };
      const target = Number(counter.text.match(/[\d,]+(?:\.\d+)?/)[0].replaceAll(',', ''));
      const format = () => {
        counter.element.textContent = `${counter.prefix}${(target * state.progress).toFixed(counter.decimals)}${counter.suffix}`;
      };
      counter.element.setAttribute('aria-label', counter.text);
      format();
      timeline.to(state, { progress: 1, duration: 2, ease: 'power1.out', onUpdate: format, onComplete: () => { counter.element.textContent = counter.text; } }, start);
    });
  }

  function animateMetrics(counters, cards, deferCounters = false, revealStagger = .14) {
    if (!window.gsap || reducedMotion) return;
    const startEntrance = () => {
      pendingMetricEntrance = null;
      if (cards.length) {
        window.gsap.fromTo(cards, { autoAlpha: 0, y: 18 }, {
          autoAlpha: 1, y: 0, duration: .42, delay: .08, stagger: revealStagger, ease: 'power2.out', clearProps: 'transform'
        });
      }
      counters.forEach((counter, index) => {
        const state = { step: 0 };
        let lastStep = -1;
        window.gsap.to(state, {
          step: 19,
          duration: .9,
          delay: .14 + (index * .14),
          ease: 'power1.out',
          onUpdate: () => {
            const step = Math.round(state.step);
            if (step === lastStep) return;
            lastStep = step;
            const value = counter.start + (step * counter.increment);
            counter.element.textContent = `${counter.prefix}${value.toFixed(counter.decimals)}${counter.suffix}`;
          }
        });
      });
    };
    if (deferCounters) pendingMetricEntrance = startEntrance;
    else startEntrance();
  }

  function fillSourcesPanel() {
    const list = $('sources-list');
    sources.forEach((source) => {
      const entry = makeElement('section', 'source-entry');
      entry.append(makeElement('h3', '', source.title));
      entry.append(makeElement('p', '', source.summary));
      source.links.forEach((link) => entry.append(makeLink(link)));
      list.append(entry);
    });
  }

  function closeSources() {
    sourcesOpen = false;
    sourcesPanel.hidden = true;
    sourcesShade.hidden = true;
  }

  function toggleSources(force = !sourcesOpen) {
    sourcesOpen = force;
    sourcesPanel.hidden = !sourcesOpen;
    sourcesShade.hidden = !sourcesOpen;
    if (sourcesOpen) clearRevealTimer();
    else scheduleRevealAdvance();
    tick();
  }

  function toggleHelp(force = !helpOpen) {
    helpOpen = force;
    helpPanel.hidden = !helpOpen;
    $('help-toggle').setAttribute('aria-expanded', String(helpOpen));
    if (helpOpen) clearRevealTimer();
    else scheduleRevealAdvance();
    tick();
    if (helpOpen) $('help-close').focus();
  }

  function getGtaClipGeometry(button) {
    const frame = $('app').getBoundingClientRect();
    const control = button.getBoundingClientRect();
    const x = control.left + control.width / 2 - frame.left;
    const y = control.top + control.height / 2 - frame.top;
    const width = frame.width;
    const height = frame.height;
    const radius = Math.ceil(Math.max(
      Math.hypot(x, y),
      Math.hypot(width - x, y),
      Math.hypot(x, height - y),
      Math.hypot(width - x, height - y)
    ) * 1.04);
    const at = `${x}px ${y}px`;
    gtaClipHiddenPath = `circle(0px at ${at})`;
    gtaClipFullPath = `circle(${radius}px at ${at})`;
  }

  function requestGtaClipPlayback() {
    try {
      const playback = gtaIntroVideo.play();
      playback?.catch(() => {
        if (!isGtaTransitioning) return;
        if (gtaIntroVideo.error) {
          handleGtaClipError();
          return;
        }
        gtaIntroVideo.muted = true;
        gtaIntroVideo.volume = 0;
        try {
          gtaIntroVideo.play()?.catch(() => handleGtaClipError());
        } catch {
          handleGtaClipError();
        }
      });
    } catch {
      handleGtaClipError();
    }
  }

  function startGtaClipTransition(button) {
    if (isGtaTransitioning || !button || current !== 0 || slides.length < 2) return false;
    isGtaTransitioning = true;
    syncBackgroundMusic();
    gtaTransitionCovered = false;
    gtaTransitionFinishing = false;
    gtaTransitionFailed = false;
    getGtaClipGeometry(button);
    gtaTransition.style.clipPath = gtaClipHiddenPath;
    gtaTransition.hidden = false;
    experience.inert = true;
    experience.setAttribute('aria-hidden', 'true');
    gtaIntroVideo.style.opacity = '0';
    gtaIntroVideo.volume = 0;
    gtaIntroVideo.muted = false;
    try { gtaIntroVideo.currentTime = 0; } catch { /* The clip may not have metadata yet. */ }
    // Start from the click gesture with silent audio so playback is ready when the black circle fills the screen.
    requestGtaClipPlayback();

    const showClip = () => {
      if (!isGtaTransitioning) return;
      gtaTransitionCovered = true;
      if (gtaTransitionFailed || gtaIntroVideo.error) {
        finishGtaClipTransition();
        return;
      }
      try { gtaIntroVideo.currentTime = 0; } catch { /* Seeking is optional while metadata loads. */ }
      gtaIntroVideo.muted = false;
      gtaIntroVideo.volume = 1;
      if (window.gsap && !reducedMotion) {
        window.gsap.to(gtaIntroVideo, { opacity: 1, duration: .24, ease: 'power1.out' });
      } else gtaIntroVideo.style.opacity = '1';
      requestGtaClipPlayback();
    };

    if (window.gsap && !reducedMotion) {
      window.gsap.set(gtaTransition, { clipPath: gtaClipHiddenPath });
      window.gsap.to(gtaTransition, {
        clipPath: gtaClipFullPath,
        duration: .82,
        ease: 'power3.in',
        onStart: () => fadeOutOpeningVideoAudio(1.8, slideNode.querySelector('.opening-video')),
        onComplete: showClip
      });
    } else {
      fadeOutOpeningVideoAudio(1.8, slideNode.querySelector('.opening-video'));
      gtaTransition.style.clipPath = gtaClipFullPath;
      showClip();
    }
    $('live-message').textContent = 'PLAYING THE GRAND THEFT AUTO VI INTRO CLIP.';
    return true;
  }

  function finishGtaClipTransition() {
    if (!isGtaTransitioning || !gtaTransitionCovered || gtaTransitionFinishing) return;
    gtaTransitionFinishing = true;
    gtaIntroVideo.pause();

    const revealSlideTwo = () => {
      render(1, true, true);
      const finish = () => {
        gtaTransition.hidden = true;
        gtaTransition.style.clipPath = '';
        gtaIntroVideo.style.opacity = '';
        gtaIntroVideo.volume = 1;
        gtaIntroVideo.muted = false;
        try { gtaIntroVideo.currentTime = 0; } catch { /* Keep the transition cleanup resilient. */ }
        experience.inert = false;
        experience.removeAttribute('aria-hidden');
        isGtaTransitioning = false;
        gtaTransitionCovered = false;
        gtaTransitionFinishing = false;
        gtaTransitionFailed = false;
        backgroundMusicSuppressed = false;
        syncBackgroundMusic();
        pendingMetricEntrance?.();
        $('live-message').textContent = $('slide-title').textContent;
        $('next-slide').focus({ preventScroll: true });
        scheduleRevealAdvance();
      };
      if (window.gsap && !reducedMotion) {
        window.gsap.to(gtaTransition, {
          clipPath: gtaClipHiddenPath,
          duration: .82,
          ease: 'power3.inOut',
          onComplete: finish
        });
      } else {
        gtaTransition.style.clipPath = gtaClipHiddenPath;
        finish();
      }
    };

    if (window.gsap && !reducedMotion) {
      window.gsap.to(gtaIntroVideo, { opacity: 0, duration: .22, ease: 'power1.out', onComplete: revealSlideTwo });
    } else {
      gtaIntroVideo.style.opacity = '0';
      revealSlideTwo();
    }
  }

  function skipGtaClipTransition() {
    if (!isGtaTransitioning) return false;
    window.gsap?.killTweensOf(gtaTransition);
    window.gsap?.killTweensOf(gtaIntroVideo);
    gtaIntroVideo.pause();
    try { gtaIntroVideo.currentTime = 0; } catch { /* Seeking is optional while metadata loads. */ }
    gtaTransition.hidden = true;
    gtaTransition.style.clipPath = '';
    gtaIntroVideo.style.opacity = '';
    gtaIntroVideo.volume = 1;
    gtaIntroVideo.muted = false;
    experience.inert = false;
    experience.removeAttribute('aria-hidden');
    isGtaTransitioning = false;
    gtaTransitionCovered = false;
    gtaTransitionFinishing = false;
    gtaTransitionFailed = false;
    backgroundMusicSuppressed = false;
    syncBackgroundMusic();
    pendingMetricEntrance = null;
    render(1, true);
    $('live-message').textContent = $('slide-title').textContent;
    $('next-slide').focus({ preventScroll: true });
    return true;
  }

  function handleGtaClipError() {
    if (!isGtaTransitioning) return;
    gtaTransitionFailed = true;
    if (gtaTransitionCovered) finishGtaClipTransition();
  }

  const showcaseClips = [
    {
      source: './assets/video/presentation/legends.mp4',
      eyebrow: 'WORLDS 2025 · OPENING CEREMONY',
      title: 'LEAGUE OF LEGENDS',
      subtitle: 'WORLDS 2025 · CHRISSY COSTANZA · LEGENDS NEVER DIE · WARRIORS · PHOENIX',
      announcement: 'Chrissy Costanza performs Legends Never Die, Warriors, and Phoenix at the Worlds 2025 opening ceremony.'
    },
    {
      source: './assets/video/presentation/cs2-champ.mp4',
      eyebrow: 'IEM KATOWICE 2025 · GRAND FINAL',
      title: 'COUNTER-STRIKE 2',
      subtitle: 'VITALITY VS SPIRIT · MATCH HIGHLIGHTS',
      announcement: 'IEM Katowice 2025 CS2 grand final highlights: Vitality versus Spirit.'
    }
  ];

  function setShowcaseClip(index) {
    const clip = showcaseClips[index];
    gtaIntroVideo.pause();
    gtaIntroSource.src = clip.source;
    gtaIntroVideo.load();
    gtaIntroVideo.muted = true;
    gtaIntroVideo.volume = 0;
    gtaIntroVideo.style.opacity = '0';
    try { gtaIntroVideo.currentTime = 0; } catch { /* Metadata may not be ready yet. */ }
    showcaseClipFailed = false;
    try {
      gtaIntroVideo.play()?.catch(() => { showcaseClipFailed = true; });
    } catch {
      showcaseClipFailed = true;
    }
  }

  function animateShowcaseCircle(path, duration, onComplete) {
    if (window.gsap && !reducedMotion) {
      window.gsap.to(gtaTransition, {
        clipPath: path,
        duration,
        ease: 'power3.inOut',
        onComplete
      });
    } else {
      gtaTransition.style.clipPath = path;
      onComplete?.();
    }
  }

  function startShowcaseClip(index) {
    if (!showcaseSequenceActive) return;
    const clip = showcaseClips[index];
    showcaseSequenceIndex = index;
    showcaseSequenceStage = 'playing';
    gtaTransitionEyebrow.textContent = clip.eyebrow;
    gtaTransitionTitle.textContent = clip.title;
    gtaTransitionSubtitle.textContent = clip.subtitle;
    gtaTransitionCaption.hidden = false;
    if (window.gsap) {
      window.gsap.set(gtaTransitionCaption, { autoAlpha: 0, y: 10 });
      window.gsap.to(gtaTransitionCaption, { autoAlpha: 1, y: 0, duration: reducedMotion ? 0 : .35, ease: 'power2.out' });
    } else gtaTransitionCaption.style.opacity = '1';
    $('live-message').textContent = clip.announcement;
    if (showcaseClipFailed) {
      handleShowcaseClipEnd();
      return;
    }
    try { gtaIntroVideo.currentTime = 0; } catch { /* Seeking is optional until metadata arrives. */ }
    gtaIntroVideo.muted = false;
    gtaIntroVideo.volume = 1;
    if (window.gsap && !reducedMotion) {
      window.gsap.to(gtaIntroVideo, { opacity: 1, duration: .24, ease: 'power1.out' });
    } else gtaIntroVideo.style.opacity = '1';
    try {
      gtaIntroVideo.play()?.catch(() => {
        if (!showcaseSequenceActive || showcaseSequenceStage !== 'playing') return;
        gtaIntroVideo.muted = true;
        gtaIntroVideo.volume = 0;
        gtaIntroVideo.play()?.catch(() => handleShowcaseClipError());
      });
    } catch {
      handleShowcaseClipError();
    }
  }

  function restoreShowcaseTransitionLayers() {
    const outgoingVideo = gtaTransition.querySelector('.gta-transition__video');
    if (outgoingVideo && outgoingVideo !== gtaIntroVideo) outgoingVideo.remove();
    gtaTransition.prepend(gtaIntroVideo);
    gtaTransition.append(gtaTransitionCaption);
    gtaTransitionBackdrop.hidden = true;
  }

  function revealSecondShowcaseClip() {
    const outgoingVideo = gtaIntroVideo;
    const incomingVideo = outgoingVideo.cloneNode(false);
    incomingVideo.removeAttribute('id');
    const incomingSource = document.createElement('source');
    incomingSource.type = 'video/mp4';
    incomingVideo.append(incomingSource);
    gtaIntroVideo = incomingVideo;
    gtaIntroSource = incomingSource;
    observeGameplayVideo(incomingVideo);
    bindGtaVideoEvents(incomingVideo);
    gtaTransitionBackdrop.append(incomingVideo, gtaTransitionCaption);
    gtaTransitionBackdrop.hidden = false;

    const reveal = () => {
      if (!showcaseSequenceActive || showcaseSequenceStage !== 'playing' ||
          showcaseSequenceIndex !== 1 || gtaIntroVideo !== incomingVideo ||
          incomingVideo.parentElement !== gtaTransitionBackdrop) return;
      const frame = $('app').getBoundingClientRect();
      const radius = Math.ceil(Math.hypot(frame.width, frame.height) * 1.04);
      gtaTransition.style.clipPath = `circle(${radius}px at 0px 0px)`;
      animateShowcaseCircle('circle(0px at 0px 0px)', .82, () => {
        gtaTransition.hidden = true;
      });
    };
    incomingVideo.addEventListener('playing', reveal, { once: true });
    setShowcaseClip(1);
    startShowcaseClip(1);
  }

  function finishShowcaseSequence() {
    if (!showcaseSequenceActive || showcaseSequenceStage === 'final-shrink') return;
    window.clearTimeout(showcaseSequenceTimer);
    showcaseSequenceTimer = undefined;
    showcaseSequenceStage = 'final-shrink';
    window.gsap?.killTweensOf(gtaTransition);
    window.gsap?.killTweensOf(gtaIntroVideo);
    window.gsap?.killTweensOf(gtaTransitionCaption);
    gtaIntroVideo.pause();
    restoreShowcaseTransitionLayers();
    gtaTransition.hidden = false;
    gtaIntroVideo.style.opacity = '0';
    gtaTransitionCaption.hidden = true;
    render(2, true);
    gtaTransition.style.clipPath = gtaClipFullPath;
    gtaTransitionBackdrop.hidden = true;
    animateShowcaseCircle(gtaClipHiddenPath, .82, () => {
      gtaTransition.hidden = true;
      gtaTransitionBackdrop.hidden = true;
      gtaTransition.style.clipPath = '';
      gtaTransitionCaption.style.opacity = '';
      gtaTransitionCaption.style.transform = '';
      gtaIntroVideo.pause();
      gtaIntroSource.src = './assets/video/presentation/gta6-intro-v3.mp4';
      gtaIntroVideo.load();
      gtaIntroVideo.style.opacity = '';
      gtaIntroVideo.volume = 1;
      gtaIntroVideo.muted = false;
      showcaseSequenceActive = false;
      showcaseSequenceStage = '';
      showcaseClipFailed = false;
      isGtaTransitioning = false;
      gtaTransitionCovered = false;
      backgroundMusicSuppressed = false;
      experience.inert = false;
      experience.removeAttribute('aria-hidden');
      syncBackgroundMusic();
      $('live-message').textContent = $('slide-title').textContent;
      $('next-slide').focus({ preventScroll: true });
      scheduleRevealAdvance();
    });
  }

  function handleShowcaseClipEnd() {
    if (!showcaseSequenceActive || showcaseSequenceStage !== 'playing') return;
    const completedIndex = showcaseSequenceIndex;
    showcaseSequenceStage = 'between-clips';
    window.gsap?.killTweensOf(gtaIntroVideo);
    gtaIntroVideo.pause();
    const continueSequence = () => {
      if (completedIndex === 1) {
        gtaTransitionCaption.hidden = true;
        finishShowcaseSequence();
        return;
      }
      gtaTransitionCaption.hidden = true;
      revealSecondShowcaseClip();
    };
    if (completedIndex === 0) {
      if (window.gsap && !reducedMotion) {
        window.gsap.to(gtaTransitionCaption, { autoAlpha: 0, duration: .2, ease: 'power1.out', onComplete: continueSequence });
      } else continueSequence();
    } else if (window.gsap && !reducedMotion) {
      window.gsap.to([gtaIntroVideo, gtaTransitionCaption], { opacity: 0, duration: .24, ease: 'power1.out', onComplete: continueSequence });
    } else continueSequence();
  }

  function handleShowcaseClipError() {
    if (!showcaseSequenceActive) return;
    showcaseClipFailed = true;
    if (showcaseSequenceStage === 'playing') handleShowcaseClipEnd();
  }

  function startShowcaseSequence(button) {
    if (isGtaTransitioning || !button || current !== 1 || slides[current]?.number !== '02' || slides.length < 3) return false;
    isGtaTransitioning = true;
    showcaseSequenceActive = true;
    showcaseSequenceStage = 'opening-first-clip';
    showcaseSequenceIndex = 0;
    syncBackgroundMusic();
    getGtaClipGeometry(button);
    gtaTransition.style.clipPath = gtaClipHiddenPath;
    gtaTransition.hidden = false;
    gtaTransitionBackdrop.hidden = true;
    gtaTransitionCaption.hidden = true;
    experience.inert = true;
    experience.setAttribute('aria-hidden', 'true');
    setShowcaseClip(0);
    startShowcaseClip(0);
    animateShowcaseCircle(gtaClipFullPath, .82);
    return true;
  }

  function skipShowcaseSequence() {
    if (!showcaseSequenceActive) return false;
    window.clearTimeout(showcaseSequenceTimer);
    showcaseSequenceTimer = undefined;
    window.gsap?.killTweensOf(gtaTransition);
    window.gsap?.killTweensOf(gtaIntroVideo);
    window.gsap?.killTweensOf(gtaTransitionCaption);
    gtaTransitionCaption.hidden = true;
    gtaTransition.style.clipPath = gtaClipFullPath;
    finishShowcaseSequence();
    return true;
  }

  function skipShowcaseClip() {
    if (!showcaseSequenceActive || showcaseSequenceStage === 'final-shrink') return false;
    window.clearTimeout(showcaseSequenceTimer);
    showcaseSequenceTimer = undefined;
    window.gsap?.killTweensOf(gtaTransition);
    window.gsap?.killTweensOf(gtaIntroVideo);
    window.gsap?.killTweensOf(gtaTransitionCaption);

    if (showcaseSequenceStage === 'between-clips') {
      showcaseSequenceIndex = 1;
    } else {
      gtaTransition.style.clipPath = gtaClipFullPath;
      gtaTransitionCaption.hidden = true;
    }
    showcaseSequenceStage = 'playing';
    handleShowcaseClipEnd();
    return true;
  }

  function revealClosingFromSlide(targetIndex) {
    if (!window.gsap || reducedMotion) {
      render(targetIndex);
      return;
    }
    closingRevealPending = true;
    closingRevealTween = window.gsap.to(experience, {
      opacity: 0, duration: .48, ease: 'power2.inOut',
      onComplete: () => {
        closingRevealTween = null;
        closingRevealPending = false;
        render(targetIndex);
        closingRevealTween = window.gsap.fromTo(experience, { opacity: 0 }, {
          opacity: 1, duration: .85, ease: 'power2.inOut', clearProps: 'opacity',
          onComplete: () => { closingRevealTween = null; }
        });
      }
    });
  }

  function move(delta, userButton = false, skipVideo = false) {
    if (isGtaTransitioning || chapterTransitionActive || closingRevealPending) return;
    const before = current;
    if (skipVideo) slideNode.querySelectorAll('video').forEach((video) => video.pause());
    if (skipVideo && delta > 0 && current === 0 && slides[current]?.number === '01') backgroundMusicSuppressed = false;
    if (!skipVideo && delta > 0 && current === 0 && slides[current]?.number === '01') {
      const started = startGtaClipTransition($('next-slide'));
      if (started && userButton) tick();
      return;
    }
    if (!skipVideo && delta > 0 && current === 1 && slides[current]?.number === '02') {
      const started = startShowcaseSequence($('next-slide'));
      if (started && userButton) tick();
      return;
    }
    if (advanceReveal(delta, userButton)) return;
    if (!skipVideo && delta > 0 && current === 6) {
      startChapterTransition();
      if (userButton) tick();
      return;
    }
    if (delta > 0 && slides[current + delta]?.id === 'closing') {
      if (userButton) tick();
      revealClosingFromSlide(current + delta);
      return;
    }
    render(current + delta);
    if (userButton && before !== current) tick();
  }

  function skipAhead() {
    if (settingsPanel.open || (!experience.hidden && helpOpen)) return false;
    if (chapterTransitionActive) { finishChapterTransition(); return true; }
    if (showcaseSequenceActive) return skipShowcaseSequence();
    if (isGtaTransitioning) return skipGtaClipTransition();
    if (isLoading || !disclaimerFlow.hidden || !launch.hidden) {
      skipOpeningSequence();
      return true;
    }
    if (!experience.hidden && slides.length && current < slides.length - 1) {
      move(1, false, true);
      return true;
    }
    return false;
  }

  function showIntroScreen(updateUrl = false, userAction = false) {
    if (isLoading || isGtaTransitioning) return false;
    clearClosingEntrance();
    clearChapterTransition();
    if (!launch.hidden && experience.hidden && disclaimerFlow.hidden) {
      if (updateUrl) syncIntroUrl('replace');
      return true;
    }
    clearRevealTimer();
    gameTypeCleanup?.();
    gameTypeCleanup = null;
    cameraCardCleanup?.();
    cameraCardCleanup = null;
    moodCarouselCleanup?.();
    moodCarouselCleanup = null;
    gameUxCleanup?.();
    gameUxCleanup = null;
    setChapterDropdownOpen(false);
    gameStarted = false;
    backgroundMusicSuppressed = false;
    slideNode.querySelectorAll('video').forEach((video) => video.pause());
    fadeOutOpeningVideoAudio(.25, slideNode.querySelector('.opening-video'));
    syncBackgroundMusic(.25);
    experience.hidden = true;
    experience.inert = true;
    experience.setAttribute('aria-hidden', 'true');
    launch.hidden = false;
    introActive = true;
    if (window.gsap) window.gsap.set(launch, { autoAlpha: 1, scale: 1 });
    launch.inert = false;
    launch.removeAttribute('aria-hidden');
    current = originalIndex;
    requestedSlideIndex = null;
    if (updateUrl) syncIntroUrl('replace');
    helpOpen = false;
    helpPanel.hidden = true;
    closeSources();
    $('help-toggle').setAttribute('aria-expanded', 'false');
    startIntroMedia();
    if (userAction) {
      $('new-game').focus({ preventScroll: true });
      tick();
    }
    return true;
  }

  function bindGtaVideoEvents(video) {
    let stallTimer;
    const clearStall = () => { clearTimeout(stallTimer); stallTimer = undefined; };
    video.addEventListener('waiting', () => {
      clearStall();
      if (!isGtaTransitioning || video !== gtaIntroVideo) return;
      stallTimer = setTimeout(() => {
        if (video !== gtaIntroVideo || !isGtaTransitioning) return;
        if (showcaseSequenceActive) handleShowcaseClipError();
        else handleGtaClipError();
      }, 20000);
    });
    ['playing', 'pause', 'ended', 'error'].forEach((eventName) => video.addEventListener(eventName, clearStall));
    video.addEventListener('ended', () => {
      if (video !== gtaIntroVideo) return;
      if (showcaseSequenceActive) handleShowcaseClipEnd();
      else finishGtaClipTransition();
    });
    video.addEventListener('error', () => {
      if (video !== gtaIntroVideo) return;
      if (showcaseSequenceActive) handleShowcaseClipError();
      else handleGtaClipError();
    });
  }
  observeGameplayVideo(gtaIntroVideo);
  bindGtaVideoEvents(gtaIntroVideo);
  $('new-game').addEventListener('click', () => { tick(); showContentWarning(); });
  function finishPauseEntrance() {
    pauseEntranceTimeline?.kill();
    pauseEntranceTimeline = null;
    if (!window.gsap) return;
    const logo = pauseMenu.querySelector('.launch__content');
    const choices = pauseMenu.querySelectorAll('.pause-menu__row');
    const footer = pauseMenu.querySelector('.launch__footer');
    window.gsap.set([logo, ...choices, footer], { clearProps: 'opacity,visibility,transform' });
  }

  function animatePauseEntrance() {
    finishPauseEntrance();
    if (!window.gsap || reducedMotion) return;
    const logo = pauseMenu.querySelector('.launch__content');
    const choices = pauseMenu.querySelectorAll('.pause-menu__row');
    const footer = pauseMenu.querySelector('.launch__footer');
    pauseEntranceTimeline = window.gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: finishPauseEntrance });
    pauseEntranceTimeline
      .from(logo, { autoAlpha: 0, y: 18, duration: .55 }, 0)
      .from(choices, { autoAlpha: 0, x: -28, duration: .48, stagger: .075 }, .1)
      .from(footer, { autoAlpha: 0, y: 10, duration: .45 }, .24);
  }

  function openPauseMenu() {
    if (pauseMenu.open || experience.hidden || !gameStarted || isLoading || isGtaTransitioning || chapterTransitionActive || !disclaimerFlow.hidden) return false;
    pauseReturnFocus = document.activeElement;
    pausedVideos = [...experience.querySelectorAll('video')].filter((video) => !video.paused && !video.ended);
    clearRevealTimer();
    pauseMenu.showModal();
    pausedVideos.forEach((video) => video.pause());
    syncBackgroundMusic(.25);
    startPauseMusic();
    setMenuChoice(pauseMenu, $('pause-resume'));
    animateLaunchChoice($('pause-resume'), true);
    animatePauseEntrance();
    $('pause-resume').focus();
    tick();
    return true;
  }
  function closePauseMenu(toTitle = false) {
    if (!pauseMenu.open || pauseExiting) return false;
    pauseExiting = true;
    leavingPauseForTitle = toTitle;
    finishPauseEntrance();
    if (!toTitle) fadePauseMusicOut();
    pauseMenu.classList.add('is-exiting');
    pauseMenu.inert = true;
    const complete = () => pauseMenu.close();
    if (reducedMotion) {
      complete();
    } else if (!window.gsap) {
      pauseMenu.classList.add('pause-menu--css-exit');
      window.setTimeout(complete, 400);
    } else {
      const logo = pauseMenu.querySelector('.launch__content');
      const choices = pauseMenu.querySelectorAll('.pause-menu__row');
      const footer = pauseMenu.querySelector('.launch__footer');
      window.gsap.timeline({ defaults: { ease: 'power2.inOut' }, onComplete: complete })
        .to(choices, { autoAlpha: 0, x: -18, duration: .22, stagger: { each: .025, from: 'end' } }, 0)
        .to([logo, footer], { autoAlpha: 0, y: -8, duration: .24 }, .06)
        .to({}, { duration: .4 }, 0);
    }
    return true;
  }
  pauseMenu.addEventListener('close', () => {
    finishPauseEntrance();
    pauseMenu.classList.remove('is-exiting', 'pause-menu--css-exit');
    pauseMenu.inert = false;
    pauseExiting = false;
    const videos = pausedVideos;
    pausedVideos = [];
    if (leavingPauseForTitle) {
      leavingPauseForTitle = false;
      if (showIntroScreen(true)) $('new-game').focus({ preventScroll: true });
      return;
    }
    videos.forEach((video) => {
      if (video.isConnected && !(reducedMotion && video.classList.contains('opening-video'))) video.play()?.catch(() => {});
    });
    syncBackgroundMusic(.25);
    scheduleRevealAdvance();
    if (pauseReturnFocus?.isConnected) pauseReturnFocus.focus({ preventScroll: true });
  });
  $('pause-resume').addEventListener('click', () => closePauseMenu());
  $('pause-title-screen').addEventListener('click', () => closePauseMenu(true));
  const settingsTabs = [...settingsPanel.querySelectorAll('[role="tab"]')];
  function selectSettingsTab(tab, focus = false) {
    settingsTabs.forEach((item) => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      $(item.getAttribute('aria-controls')).hidden = !selected;
    });
    if (focus) tab.focus();
  }
  settingsTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectSettingsTab(tab));
    tab.addEventListener('keydown', (event) => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % settingsTabs.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + settingsTabs.length) % settingsTabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = settingsTabs.length - 1;
      else return;
      event.preventDefault();
      selectSettingsTab(settingsTabs[next], true);
    });
  });
  function openSettings() { tick(); selectSettingsTab(settingsTabs[0]); settingsPanel.showModal(); settingsTabs[0].focus(); }
  $('settings-open').addEventListener('click', openSettings);
  $('pause-settings').addEventListener('click', openSettings);
  $('settings-close').addEventListener('click', () => { tick(); settingsPanel.close(); });
  settingsPanel.addEventListener('close', syncLaunchChoice);
  const creditsScreen = $('credits-screen');
  const creditsViewport = $('credits-viewport');
  const creditsPause = $('credits-pause');
  let creditsFrame = 0;
  let creditsPreviousTime = 0;
  let creditsPosition = 0;
  let creditsScrolling = false;
  sources.forEach((source) => {
    if (!source.links?.length) return;
    const entry = makeElement('div', 'credits-roll__reference');
    entry.append(makeElement('h4', '', source.title));
    source.links.forEach((link) => entry.append(makeLink(link)));
    $('credits-reference-list').append(entry);
  });
  function setCreditsScrolling(playing) {
    cancelAnimationFrame(creditsFrame);
    creditsScrolling = playing;
    creditsPreviousTime = 0;
    creditsPause.textContent = playing ? 'PAUSE SCROLL' : 'RESUME SCROLL';
    if (!playing) return;
    if (creditsViewport.scrollTop >= creditsViewport.scrollHeight - creditsViewport.clientHeight - 1) creditsViewport.scrollTop = 0;
    creditsPosition = creditsViewport.scrollTop;
    const advance = (time) => {
      if (!creditsScreen.open || !creditsScrolling) return;
      if (creditsPreviousTime) creditsPosition += Math.min(time - creditsPreviousTime, 50) * .065;
      creditsPreviousTime = time;
      creditsViewport.scrollTop = creditsPosition;
      if (creditsPosition >= creditsViewport.scrollHeight - creditsViewport.clientHeight) {
        setCreditsScrolling(false);
        creditsPause.textContent = 'REPLAY CREDITS';
      } else creditsFrame = requestAnimationFrame(advance);
    };
    creditsFrame = requestAnimationFrame(advance);
  }
  function openCredits() {
    tick();
    creditsScreen.showModal();
    creditsViewport.scrollTop = 0;
    setCreditsScrolling(!reducedMotion);
    $('credits-close').focus();
  }
  $('credits-open').addEventListener('click', openCredits);
  $('pause-credits').addEventListener('click', openCredits);
  $('credits-close').addEventListener('click', () => creditsScreen.close());
  creditsPause.addEventListener('click', () => setCreditsScrolling(!creditsScrolling));
  creditsScreen.addEventListener('close', () => { setCreditsScrolling(false); syncLaunchChoice(); });
  ['wheel', 'touchstart', 'pointerdown'].forEach((type) => creditsViewport.addEventListener(type, () => {
    if (creditsScrolling) setCreditsScrolling(false);
  }, { passive: true }));
  creditsViewport.addEventListener('focusin', () => { if (creditsScrolling) setCreditsScrolling(false); });
  creditsViewport.addEventListener('keydown', (event) => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key) && creditsScrolling) setCreditsScrolling(false);
  });
  $('interstitial-next').addEventListener('click', advanceDisclaimer);
  window.addEventListener('resize', syncDisclaimerMessageHeight);
  $('prev-slide').addEventListener('click', () => move(-1, true));
  $('next-slide').addEventListener('click', () => move(1, true));
  $('chapter-select').addEventListener('click', () => setChapterDropdownOpen(!chapterDropdownOpen));
  $('chapter-menu').addEventListener('click', (event) => {
    const option = event.target.closest?.('.chapter-switcher__option');
    if (!option) return;
    const targetIndex = Number(option.dataset.slideIndex);
    if (!Number.isInteger(targetIndex) || targetIndex < 0 || targetIndex >= slides.length) return;
    const changed = current !== targetIndex;
    setChapterDropdownOpen(false, true);
    if (changed) render(targetIndex);
    tick();
  });
  $('chapter-switcher').addEventListener('focusout', (event) => {
    if (chapterDropdownOpen && !event.currentTarget.contains(event.relatedTarget)) setChapterDropdownOpen(false);
  });
  $('sources-close').addEventListener('click', () => toggleSources(false));
  $('sources-shade').addEventListener('click', () => toggleSources(false));
  $('help-toggle').addEventListener('click', () => toggleHelp());
  $('help-close').addEventListener('click', () => toggleHelp(false));
  $('sound-toggle').addEventListener('click', () => setSound(!soundOn));
  $('sound-setting').addEventListener('click', () => setSound(!soundOn));
  $('motion-setting').addEventListener('click', () => setReducedMotion(!reducedMotion));
  $('launch-fullscreen-toggle').addEventListener('click', toggleFullscreen);
  $('fullscreen-toggle').addEventListener('click', toggleFullscreen);
  $('back-to-title').addEventListener('click', (event) => {
    event.preventDefault();
    showIntroScreen(true, true);
  });
  $('closing-menu').addEventListener('click', () => showIntroScreen(true, true));
  document.addEventListener('mousemove', resetClosingIdleTimer);
  document.addEventListener('keydown', resetClosingIdleTimer, true);
  document.addEventListener('focusin', resetClosingIdleTimer);

  document.addEventListener('keydown', (event) => {
    const editable = event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement
      || event.target instanceof HTMLSelectElement || event.target?.isContentEditable;
    if (editable || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (key === 'm') {
      event.preventDefault();
      event.stopImmediatePropagation();
      setSound(!soundOn);
    } else if (key === 'f') {
      event.preventDefault();
      event.stopImmediatePropagation();
      toggleFullscreen();
    }
  }, true);

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (event.ctrlKey) return;
    // Prevent the browser's fullscreen action when keyboard lock is available.
    if (document.fullscreenElement) event.preventDefault();
    if (event.repeat) { event.preventDefault(); return; }

    const dialog = [...document.querySelectorAll('dialog[open]')].at(-1);
    const moodClose = document.querySelector('.mood-player .mood-player__close');
    if (dialog) {
      if (dialog === pauseMenu) { if (closePauseMenu()) tick(); }
      else dialog.close();
    }
    else if (moodClose) moodClose.click();
    else if (showcaseSequenceActive) skipShowcaseSequence();
    else if (chapterDropdownOpen) setChapterDropdownOpen(false, true);
    else if (helpOpen) toggleHelp(false);
    else if (sourcesOpen) toggleSources(false);
    else if (!openPauseMenu()) return;

    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  document.addEventListener('keydown', (event) => {
    if (pauseMenu.open) return;
    if (creditsScreen.open) return;
    if (event.target.closest?.('.game-demo[open], .camera-video-overlay[open], .game-ux-player[open]')) return;
    const editableTarget = event.target instanceof HTMLInputElement
      || event.target instanceof HTMLTextAreaElement
      || event.target?.isContentEditable;
    if (event.key.toLowerCase() === 'c' && !event.repeat && !event.altKey && !event.ctrlKey && !event.metaKey && !editableTarget && skipAhead()) {
      event.preventDefault();
      return;
    }
    if (event.key === 'ArrowRight' && !event.repeat && !editableTarget && skipShowcaseClip()) {
      event.preventDefault();
      return;
    }
    if (!disclaimerFlow.hidden) {
      if (event.key === 'Enter' && !event.repeat && !editableTarget) {
        event.preventDefault();
        advanceDisclaimer();
      }
      return;
    }
    if (!launch.hidden) {
      if (event.isTrusted && !event.target.closest?.('#new-game')) startIntroMedia();
      if (event.key === 'Escape' && settingsPanel.open) {
        event.preventDefault();
        settingsPanel.close();
        return;
      }
      if (settingsPanel.open) return;
      if (event.key === 'Enter' && event.target instanceof HTMLButtonElement) { event.preventDefault(); event.target.click(); }
      else if (event.key === 'Enter') { event.preventDefault(); showContentWarning(); }
      if (event.key === '?') event.preventDefault();
      return;
    }
    if (!disclaimerFlow.hidden || isLoading || isGtaTransitioning || chapterTransitionActive) return;
    if (event.key === 'Escape') {
      if (chapterDropdownOpen) setChapterDropdownOpen(false, true);
      else if (helpOpen) toggleHelp(false);
      else if (sourcesOpen) toggleSources(false);
      return;
    }
    if (editableTarget) return;
    if (helpOpen) return;
    if (event.target.closest?.('#chapter-switcher')) return;
    if ((event.key === ' ' || event.key === 'Enter') && event.target instanceof HTMLButtonElement) return;
    if (event.key === 'ArrowRight' || event.key === ' ') { event.preventDefault(); move(1); }
    else if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); }
    else if (event.key === 'Home') { event.preventDefault(); render(0); }
    else if (event.key === 'End') { event.preventDefault(); render(slides.length - 1); }
    else if (event.key.toLowerCase() === 's') toggleSources();
    else if (event.key === '?') toggleHelp(true);
  });

  document.addEventListener('click', (event) => {
    if (chapterDropdownOpen && !event.target.closest?.('#chapter-switcher')) setChapterDropdownOpen(false);
    const button = event.target.closest?.('button');
    if (!button || button.disabled) return;
    if (soundOn) playUiSound('click');
    buttonClickSoundHandled = true;
    queueMicrotask(() => { buttonClickSoundHandled = false; });
  }, { capture: true });

  document.addEventListener('pointerover', (event) => {
    const choice = event.target.closest?.('.launch__choice');
    const menu = choice && (launch.contains(choice) ? launch : pauseMenu.contains(choice) ? pauseMenu : null);
    if (menu && !(event.relatedTarget && choice.contains(event.relatedTarget))) {
      if (menu === launch) syncLaunchChoice();
      else syncPauseChoice();
      hoverTick();
      if (!launch.hidden) startIntroMedia();
      return;
    }
    const button = event.target.closest?.('button');
    if (!button || button.disabled || (event.relatedTarget && button.contains(event.relatedTarget))) return;
    animateControlButton(button, true);
    if (!launch.hidden) startIntroMedia();
    hoverTick();
  });
  document.addEventListener('pointerout', (event) => {
    const button = event.target.closest?.('button');
    if (!button || button.disabled || button.classList.contains('launch__choice') || (event.relatedTarget && button.contains(event.relatedTarget))) return;
    animateControlButton(button, false);
  });
  document.addEventListener('pointerdown', (event) => {
    unlockUiAudio();
    const button = event.target.closest?.('button');
    if (button && !button.classList.contains('launch__choice')) animateControlButton(button, true, true);
    if (!launch.hidden && !event.target.closest?.('#new-game')) startIntroMedia();
  }, { capture: true });
  document.addEventListener('pointerup', (event) => {
    const button = event.target.closest?.('button');
    if (button && !button.classList.contains('launch__choice')) animateControlButton(button, true);
  });
  document.addEventListener('focusin', (event) => {
    const button = event.target.closest?.('button');
    if (button && !button.classList.contains('launch__choice')) animateControlButton(button, true);
  });
  document.addEventListener('focusout', (event) => {
    const button = event.target.closest?.('button');
    if (button && !button.classList.contains('launch__choice')) animateControlButton(button, false);
  });
  document.addEventListener('keydown', unlockUiAudio, { capture: true });
  function bindMenuChoices(menu, syncChoice) {
    menu.addEventListener('pointerout', () => window.requestAnimationFrame(syncChoice));
    menu.addEventListener('focusin', (event) => {
      syncChoice();
      if (event.target.matches?.('.launch__choice:focus-visible')) hoverTick();
    });
    menu.addEventListener('focusout', () => window.requestAnimationFrame(syncChoice));
    menu.querySelectorAll('.launch__choice').forEach((button) => {
      button.addEventListener('pointerdown', () => animateLaunchChoice(button, true, true));
      button.addEventListener('pointerup', () => window.requestAnimationFrame(() => {
        syncChoice();
        animateLaunchChoice(button, menu.dataset.activeChoice === button.id);
      }));
      button.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') animateLaunchChoice(button, true, true);
      });
      button.addEventListener('keyup', () => window.requestAnimationFrame(() => {
        syncChoice();
        animateLaunchChoice(button, menu.dataset.activeChoice === button.id);
      }));
    });
  }
  bindMenuChoices(launch, syncLaunchChoice);
  bindMenuChoices(pauseMenu, syncPauseChoice);

  function restoreSlideFromUrl() {
    clearChapterTransition();
    if (isIntroUrl()) {
      showIntroScreen();
      return;
    }
    const index = slideIndexFromUrl();
    if (index === null || experience.hidden || isLoading || !disclaimerFlow.hidden) return;
    requestedSlideIndex = index;
    if (index !== current) render(index);
  }

  window.addEventListener('popstate', restoreSlideFromUrl);
  window.addEventListener('hashchange', restoreSlideFromUrl);

  if (requestedSlideIndex !== null) {
    let contentNoticeAccepted = false;
    try { contentNoticeAccepted = window.sessionStorage.getItem('btg-content-notice-accepted') === 'true'; } catch { /* Session storage is optional. */ }
    if (contentNoticeAccepted) startLoading(requestedSlideIndex, true);
    else showContentWarning();
  }
})();

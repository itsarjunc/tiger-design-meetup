(() => {
  const $ = (id) => document.getElementById(id);
  const slides = Array.isArray(window.BTG_SLIDES) ? window.BTG_SLIDES : [];
  const sources = Array.isArray(window.BTG_SOURCES) ? window.BTG_SOURCES : [];
  const chapterEntries = [];
  slides.forEach((item, index) => {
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
  const introVideo = $('intro-video');
  const welcomeAudio = $('welcome-audio');
  const gtaTransition = $('gta-transition');
  const gtaTransitionBackdrop = $('gta-transition-backdrop');
  const gtaIntroVideo = $('gta-intro-video');
  const gtaIntroSource = $('gta-intro-source');
  const gtaTransitionCaption = $('gta-transition-caption');
  const gtaTransitionEyebrow = $('gta-transition-eyebrow');
  const gtaTransitionTitle = $('gta-transition-title');
  const gtaTransitionSubtitle = $('gta-transition-subtitle');
  const slide1IntroAudio = $('slide1-intro-audio');
  const backgroundMusic = $('background-music');
  const clickSound = new Audio('./assets/audio/ui/click.wav');
  const hoverSound = new Audio('./assets/audio/ui/hover.wav');
  const warningSound = new Audio('./assets/audio/ui/warning.wav');
  const uiSoundElements = { click: clickSound, hover: hoverSound, warning: warningSound };
  const uiSoundBuffers = {};
  const activeUiSources = {};
  const loadingScreen = $('loading-screen');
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
  let chapterDropdownOpen = false;
  let soundOn = true;
  let audioContext;
  let buttonClickSoundHandled = false;
  let reducedMotion = prefersReducedMotion;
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
  let gtaClipHiddenPath = '';
  let gtaClipFullPath = '';
  let loadingTipIndex = 0;
  let loadingTipTimer;
  let loadingFinishTimer;
  let loadingTimeline;
  let loadingTipPair = [];
  let openingTransitionNode;
  let openingTransitionVideo;
  let openingVideoFallbackTimer;
  let openingVideoStarted = false;
  let openingTransitionFinishing = false;
  let slide1IntroEndingFadeStarted = false;
  let effortCardCleanup = null;
  let gameTypeCleanup = null;
  let cameraCardCleanup = null;
  let moodCarouselCleanup = null;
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
      message: 'FOR A BETTER EXPERIENCE,\nUSE HEADPHONES OR EARPHONES.',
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
    const id = slide.number ? `slide-${slide.number}` : slide.id || `moment-${String(index + 1).padStart(2, '0')}`;
    return `#${encodeURIComponent(id)}`;
  }

  function slideIndexFromUrl() {
    const id = urlHashId();
    if (!id) return null;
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
  slide1IntroAudio.load();
  backgroundMusic.load();
  preloadUiSounds();

  let launchChoiceResetTimer;

  if (prefersReducedMotion) document.documentElement.classList.add('reduce-motion');
  syncPreferenceControls();
  syncLaunchChoice();
  animateLaunchChoice($('new-game'), true);
  fillSourcesPanel();
  buildChapterMenu();
  syncFullscreenControls();
  document.addEventListener('fullscreenchange', syncFullscreenControls);
  startIntroMedia();

  function setLaunchChoice(choice) {
    const previousId = launch.dataset.activeChoice;
    launch.dataset.activeChoice = choice.id;
    if (previousId !== choice.id) {
      animateLaunchChoice($(previousId), false);
      animateLaunchChoice(choice, true);
    }
  }

  function syncLaunchChoice() {
    clearTimeout(launchChoiceResetTimer);
    const hovered = launch.querySelector('.launch__choice:hover');
    const focused = launch.querySelector('.launch__choice:focus-visible');
    const choice = hovered || focused;
    if (choice) {
      setLaunchChoice(choice);
    } else if (launch.dataset.activeChoice !== 'new-game') {
      launchChoiceResetTimer = setTimeout(() => {
        if (!launch.hidden && !settingsPanel.open &&
            !launch.querySelector('.launch__choice:hover, .launch__choice:focus-visible')) {
          setLaunchChoice($('new-game'));
        }
      }, 3000);
    }
  }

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
    if (!button || !window.gsap || button.classList.contains('camera-card')) return;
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
    welcomeAudio.muted = !soundOn;
    soundToggle.setAttribute('aria-pressed', String(soundOn));
    soundToggle.setAttribute('aria-label', soundOn ? 'Turn sound off' : 'Turn sound on');
    soundToggle.title = soundOn ? 'Mute sound' : 'Turn sound on';
    $('sound-icon').setAttribute('href', `./assets/icons/material-icons.svg#${soundOn ? 'volume_up' : 'volume_off'}`);
    soundSetting.setAttribute('aria-pressed', String(soundOn));
    soundSetting.setAttribute('aria-label', soundOn ? 'Turn sound off' : 'Turn sound on');
    soundSetting.textContent = soundOn ? 'ON' : 'OFF';
    motionSetting.setAttribute('aria-pressed', String(reducedMotion));
    motionSetting.setAttribute('aria-label', reducedMotion ? 'Turn reduced motion off' : 'Turn reduced motion on');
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
    $('launch-fullscreen-icon').setAttribute('href', `./assets/icons/material-icons.svg#${icon}`);
    $('fullscreen-icon').setAttribute('href', `./assets/icons/material-icons.svg#${icon}`);
  }

  async function toggleFullscreen() {
    tick();
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await $('app').requestFullscreen();
    } catch { $('live-message').textContent = 'Fullscreen is not available in this browser.'; }
    syncFullscreenControls();
  }

  function setSound(value) {
    const wasOn = soundOn;
    if (wasOn) tick();
    soundOn = Boolean(value);
    syncPreferenceControls();
    gtaIntroVideo.muted = !soundOn;
    if (soundOn && !wasOn) {
      startIntroMedia();
      if (isLoading && openingTransitionVideo) startSlide1IntroAudio(openingTransitionVideo);
      tick();
    } else if (!soundOn) {
      welcomeAudio.pause();
      fadeOutSlide1IntroAudio(.25);
    }
    syncBackgroundMusic(.25);
  }

  function startIntroMedia() {
    if (!introActive || launch.hidden) return;
    if (reducedMotion) introVideo.pause();
    else if (introVideo.paused) {
      try { introVideo.play()?.catch(() => {}); } catch { /* Background video is optional. */ }
    }
    if (soundOn && welcomeAudio.paused) {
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

  function gameplayVideoIsPlaying() {
    if (isGtaTransitioning) return true;
    const introAudioIsPlaying = !slide1IntroAudio.paused && !slide1IntroAudio.ended;
    const audibleSlideVideoIsPlaying = [...experience.querySelectorAll('video')]
      .some((video) => !video.paused && !video.ended && !video.muted && video.volume > 0);
    return introAudioIsPlaying || audibleSlideVideoIsPlaying;
  }

  function shouldPlayBackgroundMusic() {
    return gameStarted && soundOn && !backgroundMusicSuppressed && !gameplayVideoIsPlaying();
  }

  function primeBackgroundMusic() {
    if (!soundOn || !backgroundMusic.paused) return;
    backgroundMusic.volume = 0;
    try { backgroundMusic.play()?.catch(() => {}); } catch { /* The browser may still require a fresh user gesture. */ }
  }

  function syncBackgroundMusic(duration = backgroundMusicFadeDuration) {
    const shouldPlay = shouldPlayBackgroundMusic();
    const shouldKeepRunning = gameStarted && soundOn;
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
      if (gameStarted && soundOn) return;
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

  function startSlide1IntroAudio(openingVideo = openingTransitionVideo || slideNode.querySelector('.opening-video')) {
    if (!soundOn || reducedMotion || openingVideo?.ended) return;
    window.gsap?.killTweensOf(slide1IntroAudio);
    slide1IntroAudio.pause();
    slide1IntroEndingFadeStarted = false;
    try { slide1IntroAudio.currentTime = openingVideo?.currentTime || 0; } catch { /* The track may still be loading. */ }
    slide1IntroAudio.volume = 0;
    try {
      const playback = slide1IntroAudio.play();
      playback?.catch(() => {
        window.gsap?.killTweensOf(slide1IntroAudio);
        slide1IntroAudio.pause();
        slide1IntroAudio.volume = 0;
      });
    } catch {
      slide1IntroAudio.pause();
      return;
    }
    if (window.gsap) {
      window.gsap.to(slide1IntroAudio, { volume: 1, duration: 1.5, ease: 'power1.out' });
    } else slide1IntroAudio.volume = 1;
  }

  function fadeSlide1IntroAudioNearEnd() {
    const duration = slide1IntroAudio.duration;
    if (slide1IntroEndingFadeStarted || slide1IntroAudio.paused || slide1IntroAudio.ended || !Number.isFinite(duration)) return;
    const remaining = duration - slide1IntroAudio.currentTime;
    if (remaining <= 2.4 && remaining > 0) {
      slide1IntroEndingFadeStarted = true;
      fadeOutSlide1IntroAudio(remaining);
    }
  }

  function fadeOutSlide1IntroAudio(duration = 2.2) {
    window.gsap?.killTweensOf(slide1IntroAudio);
    const stop = () => {
      slide1IntroAudio.pause();
      slide1IntroAudio.volume = 0;
      try { slide1IntroAudio.currentTime = 0; } catch { /* Resetting is optional while metadata loads. */ }
    };
    if (slide1IntroAudio.paused || slide1IntroAudio.volume === 0) {
      stop();
      return;
    }
    if (window.gsap && duration > 0) {
      window.gsap.to(slide1IntroAudio, {
        volume: 0, duration, ease: 'power1.out', onComplete: stop
      });
    } else stop();
  }

  function fadeWelcomeMusicForDisclaimer() {
    if (!soundOn || welcomeAudio.paused) return;
    if (window.gsap) {
      window.gsap.to(welcomeAudio, { volume: disclaimerMusicVolume, duration: 1.8, ease: 'power1.out', overwrite: 'auto' });
    } else {
      welcomeAudio.volume = disclaimerMusicVolume;
    }
  }

  function setReducedMotion(value) {
    reducedMotion = Boolean(value);
    document.documentElement.classList.toggle('reduce-motion', reducedMotion);
    if (reducedMotion) introVideo.pause();
    else startIntroMedia();
    const openingVideo = slideNode.querySelector('.opening-video');
    if (openingVideo) {
      openingVideo.autoplay = !reducedMotion;
      if (reducedMotion) openingVideo.pause();
      else if (openingVideo.paused) openingVideo.play()?.catch(() => {});
    }
    if (reducedMotion) slideNode.querySelectorAll('.effort-card__video').forEach((video) => video.pause());
    if (reducedMotion) {
      fadeOutSlide1IntroAudio(.25);
    } else if (isLoading && openingTransitionVideo) {
      startSlide1IntroAudio(openingTransitionVideo);
    }
    syncPreferenceControls();
    $('live-message').textContent = reducedMotion ? 'Reduced motion enabled.' : 'Full motion enabled.';
    tick();
  }

  function setMotion(targets, fromVars, toVars) {
    if (window.gsap && !reducedMotion) window.gsap.fromTo(targets, fromVars, toVars);
    else if (window.gsap) window.gsap.set(targets, { autoAlpha: 1, x: 0, y: 0, scale: 1 });
  }

  function preloadUiSounds() {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    try { audioContext ||= new AudioCtor(); } catch { return; }
    const context = audioContext;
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

  function playUiSound(name, allowMuted = false) {
    if (!soundOn && !allowMuted) return;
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
        source.connect(gain).connect(audioContext.destination);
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
        oscillator.connect(gain).connect(audioContext.destination);
        oscillator.start(start);
        oscillator.stop(start + .6);
      });
    } catch { /* Loading audio is an optional enhancement. */ }
  }

  function cycleLoadingTip() {
    if (loadingTipIndex >= 1) return;
    loadingTipIndex = 1;
    const showNextTip = () => { loadingTipText.textContent = loadingTipPair[loadingTipIndex]; };
    if (window.gsap && !reducedMotion) {
      window.gsap.to(loadingTipText, {
        autoAlpha: 0,
        y: -4,
        duration: .16,
        onComplete: () => {
          showNextTip();
          window.gsap.fromTo(loadingTipText, { autoAlpha: 0, y: 5 }, { autoAlpha: 1, y: 0, duration: .24, ease: 'power2.out' });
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
      backgroundMusicSuppressed = false;
      syncBackgroundMusic();
      $('slide-title').setAttribute('tabindex', '-1');
      $('slide-title').focus({ preventScroll: true });
    };

    if (!openingTransitionNode || !openingTransitionVideo || reducedMotion || !window.gsap || !targetRect.width || !targetRect.height) {
      backgroundMusicSuppressed = true;
      syncBackgroundMusic(.25);
      fadeOutSlide1IntroAudio(.25);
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
        fadeOutSlide1IntroAudio(1.15);
      },
      onComplete: complete
    });
  }

  function skipOpeningSequence() {
    window.clearTimeout(loadingTipTimer);
    window.clearTimeout(loadingFinishTimer);
    window.clearTimeout(openingVideoFallbackTimer);
    fadeOutSlide1IntroAudio(.25);
    loadingTimeline?.kill();
    loadingTimeline = null;
    window.gsap?.killTweensOf(openingTransitionNode);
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
      disclaimerIcon.setAttribute('href', `./assets/icons/material-icons.svg#${step.icon}`);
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
    const copyWidth = disclaimerMessage.parentElement.getBoundingClientRect().width;
    if (!copyWidth) return;
    const probe = disclaimerMessage.cloneNode(false);
    probe.removeAttribute('id');
    Object.assign(probe.style, {
      position: 'fixed', left: '-10000px', top: '0', display: 'block',
      width: `${Math.min(copyWidth, 700)}px`, maxWidth: 'none',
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
    isLoading = true;
    gameStarted = true;
    backgroundMusicSuppressed = false;
    primeBackgroundMusic();
    openingVideoStarted = false;
    openingTransitionFinishing = false;
    loadingScreen.hidden = true;
    loadingScreen.setAttribute('aria-hidden', 'true');
    preloadExperienceAssets();
    stopIntroMedia();
    disclaimerNext.blur();
    disclaimerFlow.hidden = true;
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
    if (!video) {
      isLoading = false;
      experience.inert = false;
      experience.removeAttribute('aria-hidden');
      $('slide-title').focus({ preventScroll: true });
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
    openingTransitionNode.focus({ preventScroll: true });
    $('live-message').textContent = 'Opening video is playing.';
    video.muted = true;
    video.volume = 0;
    video.loop = true;
    if (window.gsap) {
      window.gsap.killTweensOf(video);
      window.gsap.set(video, { autoAlpha: 1, x: 0, clearProps: 'transform' });
    }

    if (reducedMotion) {
      finishLoading();
      return;
    }
    const scheduleReveal = () => {
      if (openingVideoStarted || !isLoading || openingTransitionVideo !== video) return;
      openingVideoStarted = true;
      window.clearTimeout(openingVideoFallbackTimer);
      loadingFinishTimer = window.setTimeout(finishLoading, 6000);
    };
    openingVideoFallbackTimer = window.setTimeout(() => {
      if (!openingVideoStarted) finishLoading();
    }, 12000);
    try {
      const playback = video.play();
      startSlide1IntroAudio(video);
      if (playback?.then) playback.then(scheduleReveal).catch(() => finishLoading());
      else scheduleReveal();
    } catch {
      finishLoading();
    }
  }

  function buildChapterMenu() {
    const menu = $('chapter-menu');
    menu.replaceChildren();
    if (!chapterEntries.length) {
      menu.append(makeElement('p', 'chapter-switcher__empty', 'NO CHAPTERS AVAILABLE'));
      return;
    }
    chapterEntries.forEach((chapter, index) => {
      const chapterOption = makeElement('button', 'chapter-switcher__option');
      chapterOption.type = 'button';
      chapterOption.dataset.chapterIndex = String(index);
      chapterOption.setAttribute('aria-current', 'false');
      chapterOption.append(
        makeElement('span', 'chapter-switcher__option-code', chapter.code),
        makeElement('span', 'chapter-switcher__option-name', chapter.name)
      );
      menu.append(chapterOption);
    });
  }

  function syncChapterSwitcher(item) {
    const name = item.chapter || item.section || 'Opening';
    const chapterIndex = chapterEntries.findIndex((entry) => entry.name === name);
    const chapter = chapterEntries[chapterIndex];
    if (!chapter) return;
    $('chapter-tag').textContent = `${chapter.code}:`;
    $('chapter-name').textContent = chapter.name;
    $('chapter-select').setAttribute('aria-label', `Choose a chapter. Current: ${chapter.code}, ${chapter.name}`);
    $('chapter-menu').querySelectorAll('.chapter-switcher__option').forEach((option, index) => {
      option.setAttribute('aria-current', String(index === chapterIndex));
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

  function render(index, launchBeat = false, deferMetricCounters = false) {
    if (!slides.length) return;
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
    slideNode.classList.toggle('slide--metrics', ['metrics', 'launch-scale', 'launch-showcase'].includes(item.visual?.type));
    slideNode.classList.toggle('slide--esports-bg', item.number === '03');
    slideNode.classList.toggle('slide--launch-sequence', item.visual?.type === 'launch-sequence');
    slideNode.classList.toggle('slide--opening', item.number === '01');
    slideNode.classList.toggle('slide--effort-cards', item.visual?.type === 'effort-cards');
    slideNode.classList.toggle('slide--game-type-cards', item.visual?.type === 'game-type-cards');
    slideNode.classList.toggle('slide--camera-cards', item.visual?.type === 'camera-cards');
    slideNode.classList.toggle('slide--mood-carousel', item.visual?.type === 'mood-carousel');
    slideNode.classList.toggle('slide--chapter-content', current >= 3);
    slideNode.classList.toggle('slide--has-notice', Boolean(item.contentNotice));
    $('slide-title').textContent = item.visual?.type === 'effort-cards'
      ? item.visual.heading || 'Effort Involved'
      : item.title || '';
    syncChapterSwitcher(item);
    const ordinal = String(current + 1).padStart(2, '0');
    $('slide-count').textContent = `${ordinal} / ${String(slides.length).padStart(2, '0')}`;
    $('progress-fill').style.width = `${((current + 1) / slides.length) * 100}%`;
    $('prev-slide').disabled = current === 0;
    $('next-slide').disabled = current === slides.length - 1;
    const contentNotice = $('content-notice');
    contentNotice.hidden = !item.contentNotice;
    contentNotice.textContent = item.contentNotice || '';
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
    drawVisual(item.visual || {}, deferMetricCounters);
    if (changed && previous?.number === '01') fadeOutSlide1IntroAudio();
    const chapterChanged = previous && previous.chapter !== item.chapter;
    const duration = launchBeat ? .4 : chapterChanged ? .38 : .28;
    const direction = chapterChanged ? 20 : 10;
    if (item.number === '01' && window.gsap && !reducedMotion) {
      const entranceElements = [
        $('slide-visual').querySelector('.opening-video'),
        contentNotice.hidden ? null : contentNotice,
        $('slide-title'),
        ...body.children,
        openingCues.hidden ? null : openingCues
      ].filter(Boolean);
      window.gsap.set(slideNode, { autoAlpha: 1, x: 0, y: 0, clearProps: 'transform' });
      window.gsap.fromTo(entranceElements, { autoAlpha: 0, x: -28 }, {
        autoAlpha: 1, x: 0, duration: .5, stagger: .22, ease: 'power2.out', clearProps: 'transform'
      });
    } else {
      setMotion(slideNode, { autoAlpha: 0, x: reducedMotion ? 0 : direction, y: 5 }, {
        autoAlpha: 1, x: 0, y: 0, duration, ease: 'power2.out', clearProps: 'transform'
      });
    }
    stage.setAttribute('aria-label', `${item.number ? `Slide ${item.number}` : 'Standalone moment'}, ${current + 1} of ${slides.length}: ${item.title}`);
    if (item.visual?.type === 'launch-sequence' && !isGtaTransitioning) scheduleRevealAdvance();
  }

  function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function makeMaterialIcon(name, className = 'material-icon') {
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('class', className);
    icon.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `./assets/icons/material-icons.svg#${name}`);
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

  function drawVisual(visual, deferMetricCounters = false) {
    const slot = $('slide-visual');
    effortCardCleanup?.();
    effortCardCleanup = null;
    gameTypeCleanup?.();
    gameTypeCleanup = null;
    cameraCardCleanup?.();
    cameraCardCleanup = null;
    moodCarouselCleanup?.();
    moodCarouselCleanup = null;
    slot.querySelectorAll('video').forEach((video) => video.pause());
    slot.replaceChildren();
    const isGroupedVisual = ['launch-sequence', 'launch-scale', 'launch-showcase', 'effort-cards', 'game-type-cards', 'camera-cards', 'mood-carousel'].includes(visual.type);
    slot.setAttribute('role', isGroupedVisual ? 'group' : 'img');
    slot.setAttribute('aria-label', visual.alt || 'Original visual graphic.');
    const isLaunchSequence = visual.type === 'launch-sequence';
    const root = makeElement('div', `visual visual--${visual.type || 'question'}`);
    const counters = [];
    const metricCards = [];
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
        video.autoplay = !reducedMotion;
        video.playsInline = true;
        video.preload = 'auto';
        video.tabIndex = -1;
        video.setAttribute('aria-hidden', 'true');
        const source = makeElement('source');
        source.src = './assets/video/clips/favorite-game.mp4';
        source.type = 'video/mp4';
        video.append(source);
        observeGameplayVideo(video);
        video.addEventListener('error', () => fadeOutSlide1IntroAudio(.25), { once: true });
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
          item.append(makeElement('div', 'metric-card__top', card.top));
          const value = makeElement('div', 'metric-card__value', card.value);
          addCounter(value, card.value, counters);
          item.append(value);
          item.append(makeElement('div', 'metric-card__label', card.label));
          item.append(makeElement('div', 'metric-card__detail', card.detail));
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
        data.setAttribute('aria-label', 'Launch sales and development-budget estimates');
        const games = makeElement('div', 'launch-showcase__games');

        visual.games.forEach((game) => {
          const card = makeElement('article', 'metric-card launch-showcase__game');
          const cover = makeElement('div', 'launch-showcase__cover');
          const image = makeElement('img', 'launch-showcase__cover-image');
          image.src = game.image;
          image.alt = game.imageAlt || '';
          image.loading = 'lazy';
          cover.append(image);
          card.append(cover);

          game.stats.forEach((stat) => {
            const row = makeElement('div', 'launch-showcase__stat');
            row.append(makeElement('div', 'launch-showcase__stat-value', stat.value));
            const copy = makeElement('div', 'launch-showcase__stat-copy');
            copy.append(makeElement('div', 'metric-card__label', stat.label));
            if (stat.detail) copy.append(makeElement('div', 'metric-card__detail', stat.detail));
            row.append(copy);
            card.append(row);
          });

          const budget = makeElement('div', 'launch-showcase__budget');
          budget.append(
            makeElement('div', 'metric-card__label', game.budgetLabel),
            makeElement('div', 'launch-showcase__budget-value', game.budgetValue),
            makeElement('div', 'metric-card__detail', game.budgetDetail)
          );
          card.append(budget);
          games.append(card);
          metricCards.push(card);
        });
        data.append(games);

        if (visual.caveat) data.append(makeElement('div', 'launch-showcase__caveat', visual.caveat));
        if (visual.budgetNote) data.append(makeElement('div', 'launch-showcase__budget-note', visual.budgetNote));
        layout.append(data);

        const media = makeElement('section', 'launch-showcase__media');
        media.setAttribute('aria-label', 'GTA VI promotional video');
        const frame = makeElement('div', 'launch-showcase__video-frame');
        const video = makeElement('video', 'launch-showcase__video');
        video.autoplay = !reducedMotion;
        video.muted = true;
        video.defaultMuted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = 'metadata';
        video.setAttribute('aria-label', 'GTA VI promotional video');
        const source = makeElement('source');
        source.src = visual.video.source;
        source.type = 'video/mp4';
        video.append(source);
        observeGameplayVideo(video);
        frame.append(video);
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
          const card = makeElement('button', 'effort-card');
          card.type = 'button';
          card.setAttribute('aria-pressed', 'false');

          const frame = makeElement('span', 'effort-card__frame');
          const video = makeElement('video', 'effort-card__video');
          video.muted = true;
          video.defaultMuted = true;
          video.loop = true;
          video.autoplay = false;
          video.playsInline = true;
          video.preload = 'none';
          video.poster = entry.poster;
          video.setAttribute('aria-hidden', 'true');
          const source = makeElement('source');
          source.src = entry.video;
          source.type = 'video/mp4';
          video.append(source);
          frame.append(video);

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
        const tabs = makeElement('div', 'mood-carousel__tabs');
        tabs.setAttribute('role', 'tablist');
        tabs.setAttribute('aria-label', 'Choose a game');
        const viewport = makeElement('div', 'mood-carousel__viewport');
        const panels = [];
        const createPoll = (game, gameIndex, kind) => {
          const poll = makeElement('section', `mood-carousel__poll mood-carousel__poll--${kind}`);
          poll.dataset.kind = kind;
          poll.setAttribute('aria-label', `${game.title} mood question after ${kind === 'local' ? 'local clip' : 'YouTube video'}`);
          poll.append(
            makeElement('span', 'mood-carousel__poll-kicker', kind === 'local' ? 'CLIP 1 / 2 - YOUR VIBE' : 'CLIP 2 / 2 - YOUR VIBE'),
            makeElement('h3', 'mood-carousel__question-title', 'What vibe did you feel?'),
            makeElement('p', 'mood-carousel__poll-hint', 'No right answer. Pick the feeling you got.')
          );
          const choices = makeElement('div', 'mood-carousel__choices');
          choices.setAttribute('role', 'group');
          choices.setAttribute('aria-label', 'Choose the vibe you felt');
          [
            'PLAYFUL / WARM',
            'TENSE / UNEASY',
            'CURIOUS / MYSTERIOUS',
            'GRAND / AWE-INSPIRING'
          ].forEach((label, choiceIndex) => {
            const choice = makeElement('button', 'mood-carousel__choice');
            choice.type = 'button';
            choice.dataset.choiceIndex = String(choiceIndex);
            choice.setAttribute('aria-pressed', 'false');
            choice.append(
              makeElement('span', 'mood-carousel__choice-letter', String.fromCharCode(65 + choiceIndex)),
              makeElement('span', 'mood-carousel__choice-label', label)
            );
            choices.append(choice);
          });
          const status = makeElement('p', 'mood-carousel__vote-status');
          status.setAttribute('aria-live', 'polite');
          status.hidden = true;
          const skip = makeElement('button', 'mood-carousel__skip-vote', 'SKIP THIS VOTE');
          skip.type = 'button';
          const continueButton = makeElement('button', 'mood-carousel__next-step');
          continueButton.type = 'button';
          continueButton.textContent = kind === 'local' ? 'PLAY YOUTUBE VIDEO' : 'DONE WITH THIS GAME';
          poll.append(choices, status, skip, continueButton);
          return poll;
        };

        visual.games.forEach((game, gameIndex) => {
          const tab = makeElement('button', 'mood-carousel__tab', game.title);
          tab.type = 'button';
          tab.id = `mood-game-tab-${gameIndex}`;
          tab.setAttribute('role', 'tab');
          tab.setAttribute('aria-controls', `mood-game-panel-${gameIndex}`);
          tab.setAttribute('aria-selected', String(gameIndex === 0));
          tab.tabIndex = gameIndex === 0 ? 0 : -1;
          tabs.append(tab);

          const panel = makeElement('section', 'mood-carousel__panel');
          panel.id = `mood-game-panel-${gameIndex}`;
          panel.setAttribute('role', 'tabpanel');
          panel.setAttribute('aria-labelledby', tab.id);
          panel.hidden = gameIndex !== 0;
          panel.dataset.gameIndex = String(gameIndex);

          const localStage = makeElement('section', 'mood-carousel__media-stage mood-carousel__media-stage--local');
          localStage.dataset.kind = 'local';
          localStage.append(makeElement('span', 'mood-carousel__clip-kind', game.localClipTitle || 'LOCAL CLIP / 1 OF 2'));
          if (game.localClipNotice) {
            localStage.classList.add('mood-carousel__media-stage--notice');
            localStage.append(makeElement('p', 'mood-carousel__content-note', game.localClipNotice));
          }
          const localFrame = makeElement('div', 'mood-carousel__frame');
          const localVideo = makeElement('video', 'mood-carousel__local-video');
          localVideo.playsInline = true;
          localVideo.preload = 'none';
          localVideo.volume = game.localClipNotice ? 0.35 : 1;
          localVideo.setAttribute('aria-label', game.localClipTitle || `${game.title} local gameplay clip`);
          const source = makeElement('source');
          source.dataset.src = game.localClip;
          source.type = 'video/mp4';
          localVideo.append(source);
          const localPlay = makeElement('button', 'mood-carousel__play');
          localPlay.type = 'button';
          localPlay.dataset.action = 'play-local';
          localPlay.setAttribute('aria-label', `Play ${game.title} local clip`);
          localPlay.append(makeMaterialIcon('play_arrow', 'material-icon'), makeElement('span', '', 'PLAY'));
          const localAsk = makeElement('button', 'mood-carousel__skip-question');
          localAsk.type = 'button';
          localAsk.dataset.action = 'skip-question-local';
          localAsk.textContent = 'SKIP TO QUESTION';
          localAsk.hidden = true;
          const missing = makeElement('div', 'mood-carousel__missing');
          missing.hidden = true;
          missing.append(
            makeElement('span', 'mood-carousel__missing-label', 'LOCAL CLIP NOT AVAILABLE'),
            makeElement('p', 'mood-carousel__missing-copy', 'Add an approved clip here, then play the YouTube video.'),
            makeElement('code', 'mood-carousel__missing-file', game.localClipName || 'Local clip file')
          );
          const skipLocal = makeElement('button', 'mood-carousel__skip-local', 'CONTINUE TO YOUTUBE');
          skipLocal.type = 'button';
          skipLocal.dataset.action = 'skip-local';
          skipLocal.hidden = true;
          localFrame.append(localVideo, localPlay, missing, skipLocal);
          localStage.append(localFrame, localAsk);
          const localPoll = createPoll(game, gameIndex, 'local');
          localPoll.hidden = true;

          const youtubeStage = makeElement('section', 'mood-carousel__media-stage mood-carousel__media-stage--youtube');
          youtubeStage.dataset.kind = 'youtube';
          youtubeStage.hidden = true;
          youtubeStage.append(makeElement('span', 'mood-carousel__clip-kind', 'YOUTUBE VIDEO / 2 OF 2'));
          const youtubeFrame = makeElement('div', 'mood-carousel__frame');
          const youtubeVideo = makeElement('iframe', 'mood-carousel__video');
          youtubeVideo.id = `mood-youtube-player-${gameIndex}`;
          youtubeVideo.title = game.videoTitle;
          youtubeVideo.loading = 'lazy';
          youtubeVideo.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
          youtubeVideo.referrerPolicy = 'strict-origin-when-cross-origin';
          youtubeVideo.allowFullscreen = true;
          const playerOrigin = ['http:', 'https:'].includes(window.location.protocol)
            ? `&origin=${encodeURIComponent(window.location.origin)}`
            : '';
          youtubeVideo.dataset.embedSrc = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(game.youtubeId)}?controls=1&rel=0&playsinline=1&enablejsapi=1${playerOrigin}`;
          const youtubePlay = makeElement('button', 'mood-carousel__play');
          youtubePlay.type = 'button';
          youtubePlay.disabled = true;
          youtubePlay.dataset.action = 'play-youtube';
          youtubePlay.setAttribute('aria-label', `Play ${game.videoTitle}`);
          youtubePlay.append(makeMaterialIcon('play_arrow', 'material-icon'), makeElement('span', '', 'LOADING VIDEO'));
          const youtubeAsk = makeElement('button', 'mood-carousel__skip-question');
          youtubeAsk.type = 'button';
          youtubeAsk.dataset.action = 'skip-question';
          youtubeAsk.textContent = 'SKIP TO QUESTION';
          youtubeAsk.hidden = true;
          youtubeFrame.append(youtubeVideo, youtubePlay);
          youtubeStage.append(youtubeFrame, youtubeAsk);
          const youtubePoll = createPoll(game, gameIndex, 'youtube');
          youtubePoll.hidden = true;

          const done = makeElement('div', 'mood-carousel__done');
          done.hidden = true;
          done.append(
            makeElement('span', 'mood-carousel__poll-kicker', 'VIBE CHECK COMPLETE'),
            makeElement('h3', 'mood-carousel__question-title', 'Choose another game above.')
          );
          panel.append(localStage, localPoll, youtubeStage, youtubePoll, done);
          viewport.append(panel);
        });
        root.append(tabs, viewport);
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
    if (visual.type === 'effort-cards') effortCardCleanup = bindEffortCardPreviews(root);
    if (visual.type === 'game-type-cards') gameTypeCleanup = bindGameTypeCards(root, visual.cards);
    if (visual.type === 'camera-cards') cameraCardCleanup = bindCameraCards(root, visual.cards);
    if (visual.type === 'mood-carousel') moodCarouselCleanup = bindMoodCarousel(root, visual.games);
    if (visual.type === 'launch-showcase' && !reducedMotion) {
      slot.querySelectorAll('.launch-showcase__video').forEach((video) => video.play()?.catch(() => {}));
    }
    if (isLaunchSequence) renderLaunchSequenceContent(root, visual, revealStep, false);
    animateMetrics(counters, metricCards, deferMetricCounters, visual.revealStagger);
  }

  function bindEffortCardPreviews(root) {
    const cards = [...root.querySelectorAll('.effort-card')];
    let hoveredCard = null;
    let focusedCard = null;
    let tappedCard = null;
    let inputMode = 'pointer';

    const update = () => {
      const activeCard = hoveredCard || focusedCard || tappedCard;
      root.dataset.hasActive = String(Boolean(activeCard));
      cards.forEach((card) => {
        const active = card === activeCard;
        const video = card.querySelector('.effort-card__video');
        card.dataset.active = String(active);
        card.setAttribute('aria-pressed', String(active));
        if (active && !reducedMotion) {
          if (video.paused) video.play()?.catch(() => {});
        } else if (!video.paused) {
          video.pause();
        }
      });
    };

    const listeners = [];
    const listen = (target, type, handler, options) => {
      target.addEventListener(type, handler, options);
      listeners.push(() => target.removeEventListener(type, handler, options));
    };

    cards.forEach((card) => {
      listen(card, 'pointerenter', (event) => {
        if (event.pointerType === 'touch') return;
        hoveredCard = card;
        update();
      });
      listen(card, 'pointerleave', (event) => {
        if (event.pointerType === 'touch') return;
        if (hoveredCard === card) hoveredCard = null;
        update();
      });
      listen(card, 'focusin', () => {
        if (inputMode === 'keyboard') focusedCard = card;
        update();
      });
      listen(card, 'focusout', (event) => {
        if (focusedCard !== card) return;
        const nextCard = event.relatedTarget?.closest?.('.effort-card');
        focusedCard = cards.includes(nextCard) ? nextCard : null;
        update();
      });
    });

    const onKeydown = (event) => {
      if (event.key === 'Tab') inputMode = 'keyboard';
    };
    const onPointerdown = (event) => {
      const card = event.target.closest?.('.effort-card');
      inputMode = event.pointerType === 'touch' ? 'touch' : 'pointer';
      if (event.pointerType === 'touch') {
        if (!card) tappedCard = null;
      } else {
        tappedCard = null;
      }
      update();
    };
    const onClick = (event) => {
      const card = event.target.closest?.('.effort-card');
      if (!cards.includes(card)) return;
      if (inputMode === 'touch') {
        tappedCard = tappedCard === card ? null : card;
        if (!tappedCard && document.activeElement === card) card.blur();
      } else if (event.detail === 0) {
        focusedCard = card;
      }
      update();
    };
    listen(document, 'keydown', onKeydown, true);
    listen(document, 'pointerdown', onPointerdown, true);
    listen(root, 'click', onClick);

    return () => {
      listeners.forEach((remove) => remove());
      cards.forEach((card) => card.querySelector('.effort-card__video').pause());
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
    const listeners = [];
    const show = (index) => {
      const entry = entries[index];
      const previousVideo = preview.querySelector('video');
      previousVideo?.pause();
      preview.replaceChildren(makeCameraPoster(entry, index));
      if (entry.previewImage) {
        const image = makeElement('img', 'camera-views__still');
        image.src = entry.previewImage;
        image.alt = '';
        preview.append(image);
      }
      preview.setAttribute('aria-label', `${entry.title} example`);
      cards.forEach((card, cardIndex) => card.setAttribute('aria-pressed', String(cardIndex === index)));
      if (entry.video) {
        const video = makeElement('video', 'camera-views__video');
        video.src = entry.video;
        video.muted = true;
        video.defaultMuted = true;
        video.loop = true;
        video.playsInline = true;
        video.setAttribute('aria-hidden', 'true');
        video.addEventListener('loadeddata', () => video.classList.add('is-ready'));
        preview.append(video);
        if (!reducedMotion) video.play()?.catch(() => {});
      }
    };
    cards.forEach((card, index) => {
      const select = () => show(index);
      card.addEventListener('click', select);
      listeners.push(() => card.removeEventListener('click', select));
    });
    show(0);
    return () => {
      listeners.forEach((remove) => remove());
      preview.querySelector('video')?.pause();
    };
  }

  function bindMoodCarousel(root, games) {
    const tabs = [...root.querySelectorAll('.mood-carousel__tab')];
    const panels = [...root.querySelectorAll('.mood-carousel__panel')];
    const states = games.map(() => ({ mode: 'local', votes: { local: null, youtube: null }, localError: false, transitionTimer: null }));
    const youtubePlayers = Array(games.length).fill(null);
    const youtubeReady = Array(games.length).fill(false);
    const youtubePromises = Array(games.length).fill(null);
    const refs = panels.map((panel) => ({
      localStage: panel.querySelector('.mood-carousel__media-stage--local'),
      localVideo: panel.querySelector('.mood-carousel__local-video'),
      localPlay: panel.querySelector('[data-action="play-local"]'),
      localAsk: panel.querySelector('[data-action="skip-question-local"]'),
      missing: panel.querySelector('.mood-carousel__missing'),
      skipLocal: panel.querySelector('[data-action="skip-local"]'),
      localPoll: panel.querySelector('.mood-carousel__poll--local'),
      youtubeStage: panel.querySelector('.mood-carousel__media-stage--youtube'),
      youtubeFrame: panel.querySelector('.mood-carousel__video'),
      youtubePlay: panel.querySelector('[data-action="play-youtube"]'),
      youtubeAsk: panel.querySelector('[data-action="skip-question"]'),
      youtubePoll: panel.querySelector('.mood-carousel__poll--youtube'),
      done: panel.querySelector('.mood-carousel__done')
    }));
    let activeIndex = -1;
    let disposed = false;
    const listeners = [];
    const listen = (target, type, handler) => {
      target.addEventListener(type, handler);
      listeners.push(() => target.removeEventListener(type, handler));
    };

    const updatePoll = (index, kind) => {
      const poll = kind === 'local' ? refs[index].localPoll : refs[index].youtubePoll;
      const answer = states[index].votes[kind];
      poll.querySelectorAll('.mood-carousel__choice').forEach((choice) => {
        const label = choice.querySelector('.mood-carousel__choice-label').textContent;
        choice.setAttribute('aria-pressed', String(answer === label));
        choice.disabled = Boolean(answer && answer !== 'skipped');
      });
      const status = poll.querySelector('.mood-carousel__vote-status');
      status.hidden = !answer;
      if (answer === 'skipped') status.textContent = 'VOTE SKIPPED';
      else if (answer) status.textContent = 'VOTE LOCKED / ' + answer;
      poll.querySelector('.mood-carousel__skip-vote').hidden = Boolean(answer);
      poll.querySelector('.mood-carousel__next-step').hidden = !answer;
    };

    const transitionToQuestion = (index, kind) => {
      const state = states[index];
      const ref = refs[index];
      if (activeIndex !== index || state.mode !== kind || state.transitionTimer) return;
      if (kind === 'local') ref.localVideo.pause();
      else youtubePlayers[index]?.pauseVideo();
      const stage = kind === 'local' ? ref.localStage : ref.youtubeStage;
      stage.classList.add('is-fading');
      state.transitionTimer = setTimeout(() => {
        state.transitionTimer = null;
        if (state.mode !== kind) return;
        state.mode = kind + '-poll';
        ref.localStage.hidden = state.mode !== 'local';
        ref.localPoll.hidden = state.mode !== 'local-poll';
        ref.youtubeStage.hidden = state.mode !== 'youtube';
        ref.youtubePoll.hidden = state.mode !== 'youtube-poll';
        ref.done.hidden = state.mode !== 'done';
        const poll = kind === 'local' ? ref.localPoll : ref.youtubePoll;
        updatePoll(index, kind);
        if (activeIndex === index) {
          poll.classList.remove('is-entering');
          void poll.offsetWidth;
          poll.classList.add('is-entering');
          setTimeout(() => poll.classList.remove('is-entering'), 520);
          $('live-message').textContent = 'Mood question for ' + games[index].title + '. What vibe did you feel?';
        }
      }, 420);
    };

    const ensureYoutubePlayer = (index) => {
      if (youtubeReady[index]) return Promise.resolve(youtubePlayers[index]);
      if (youtubePromises[index]) return youtubePromises[index];
      youtubePromises[index] = loadYouTubeIframeApi().then((api) => {
        if (!api || disposed) return null;
        return new Promise((resolve) => {
          try {
            youtubePlayers[index] = new api.Player(refs[index].youtubeFrame, {
              events: {
                onReady: (event) => {
                  youtubeReady[index] = true;
                  resolve(event.target);
                  if (states[index].mode === 'youtube') {
                    refs[index].youtubePlay.disabled = false;
                    refs[index].youtubePlay.querySelector('span').textContent = 'PLAY';
                  }
                },
                onStateChange: (event) => {
                  if (event.data === api.PlayerState.ENDED && activeIndex === index && states[index].mode === 'youtube') {
                    transitionToQuestion(index, 'youtube');
                  }
                },
                onError: () => {
                  refs[index].youtubePlay.disabled = false;
                  refs[index].youtubePlay.querySelector('span').textContent = 'PLAY VIDEO';
                  resolve(null);
                }
              }
            });
          } catch {
            resolve(null);
          }
        });
      }).catch(() => null);
      return youtubePromises[index];
    };

    const setMode = (index, mode, entering = false) => {
      const state = states[index];
      const ref = refs[index];
      state.mode = mode;
      ref.localStage.hidden = mode !== 'local';
      ref.localPoll.hidden = mode !== 'local-poll';
      ref.youtubeStage.hidden = mode !== 'youtube';
      ref.youtubePoll.hidden = mode !== 'youtube-poll';
      ref.done.hidden = mode !== 'done';
      ref.localStage.classList.remove('is-fading');
      ref.youtubeStage.classList.remove('is-fading');

      if (mode === 'local') {
        if (state.localError) {
          ref.localVideo.hidden = true;
          ref.missing.hidden = false;
          ref.skipLocal.hidden = false;
          ref.localPlay.hidden = true;
        } else {
          const source = ref.localVideo.querySelector('source');
          if (!source.getAttribute('src')) {
            source.src = source.dataset.src;
            ref.localVideo.load();
          }
          ref.localVideo.hidden = false;
          ref.localVideo.controls = false;
          ref.missing.hidden = true;
          ref.skipLocal.hidden = true;
          ref.localPlay.hidden = false;
          ref.localPlay.disabled = false;
          ref.localPlay.querySelector('span').textContent = 'PLAY';
        }
      } else if (mode === 'local-poll') {
        updatePoll(index, 'local');
        if (entering && activeIndex === index) {
          ref.localPoll.classList.remove('is-entering');
          void ref.localPoll.offsetWidth;
          ref.localPoll.classList.add('is-entering');
          setTimeout(() => ref.localPoll.classList.remove('is-entering'), 520);
        }
      } else if (mode === 'youtube') {
        if (ref.youtubeFrame.getAttribute('src') !== ref.youtubeFrame.dataset.embedSrc) {
          ref.youtubeFrame.src = ref.youtubeFrame.dataset.embedSrc;
        }
        ref.youtubeStage.classList.remove('is-playing');
        ref.youtubePlay.hidden = false;
        ref.youtubePlay.disabled = true;
        ref.youtubePlay.querySelector('span').textContent = 'LOADING VIDEO';
        ref.youtubeAsk.hidden = true;
        ensureYoutubePlayer(index).then((player) => {
          if (disposed || state.mode !== 'youtube') return;
          ref.youtubePlay.disabled = false;
          ref.youtubePlay.querySelector('span').textContent = player ? 'PLAY' : 'PLAY VIDEO';
        });
      } else if (mode === 'youtube-poll') {
        updatePoll(index, 'youtube');
        if (entering && activeIndex === index) {
          ref.youtubePoll.classList.remove('is-entering');
          void ref.youtubePoll.offsetWidth;
          ref.youtubePoll.classList.add('is-entering');
          setTimeout(() => ref.youtubePoll.classList.remove('is-entering'), 520);
        }
      }
    };

    const resetVideoForTab = (index) => {
      const ref = refs[index];
      const video = ref.localVideo;
      video.pause();
      if (Number.isFinite(video.duration)) video.currentTime = 0;
      video.controls = false;
      ref.localPlay.hidden = false;
      ref.localAsk.hidden = true;
      ref.localStage.classList.remove('is-playing', 'is-fading');

      if (youtubePlayers[index] && youtubeReady[index]) {
        youtubePlayers[index].pauseVideo();
        youtubePlayers[index].seekTo(0, true);
      }
      ref.youtubePlay.hidden = false;
      ref.youtubeAsk.hidden = true;
      ref.youtubeStage.classList.remove('is-playing', 'is-fading');
    };

    const selectGame = (index, focusTab = false, userAction = false) => {
      if (index < 0 || index >= games.length || index === activeIndex) return;
      if (activeIndex >= 0) {
        const previous = activeIndex;
        if (states[previous].transitionTimer) {
          clearTimeout(states[previous].transitionTimer);
          states[previous].transitionTimer = null;
        }
        resetVideoForTab(previous);
      }
      activeIndex = index;
      tabs.forEach((tab, tabIndex) => {
        const selected = tabIndex === activeIndex;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        panels[tabIndex].hidden = !selected;
      });
      if (focusTab) tabs[activeIndex].focus({ preventScroll: true });
      setMode(activeIndex, states[activeIndex].mode);
      if (userAction) tick();
    };

    panels.forEach((panel, index) => {
      const ref = refs[index];
      listen(ref.localVideo, 'ended', () => transitionToQuestion(index, 'local'));
      listen(ref.localVideo, 'error', () => {
        states[index].localError = true;
        ref.localVideo.hidden = true;
        ref.missing.hidden = false;
        ref.localPlay.hidden = true;
        ref.localAsk.hidden = true;
        ref.skipLocal.hidden = false;
      });
      listen(ref.localPlay, 'click', () => {
        ref.localVideo.controls = true;
        ref.localVideo.play()?.then(() => {
          ref.localStage.classList.add('is-playing');
          ref.localPlay.hidden = true;
          ref.localAsk.hidden = false;
        }).catch(() => {
          ref.localVideo.controls = false;
          ref.localPlay.hidden = false;
        });
      });
      listen(ref.localAsk, 'click', () => transitionToQuestion(index, 'local'));
      listen(ref.skipLocal, 'click', () => setMode(index, 'youtube', true));
      listen(ref.youtubeAsk, 'click', () => transitionToQuestion(index, 'youtube'));
      listen(ref.youtubePlay, 'click', () => {
        ref.youtubeStage.classList.add('is-playing');
        ref.youtubePlay.hidden = true;
        ref.youtubeAsk.hidden = false;
        if (youtubePlayers[index] && youtubeReady[index]) youtubePlayers[index].playVideo();
        else refs[index].youtubeFrame.contentWindow?.postMessage(
          JSON.stringify({ event: 'command', func: 'playVideo', args: [] }),
          'https://www.youtube-nocookie.com'
        );
      });

      ['local', 'youtube'].forEach((kind) => {
        const poll = kind === 'local' ? ref.localPoll : ref.youtubePoll;
        poll.querySelectorAll('.mood-carousel__choice').forEach((choice) => listen(choice, 'click', () => {
          states[index].votes[kind] = choice.querySelector('.mood-carousel__choice-label').textContent;
          updatePoll(index, kind);
        }));
        listen(poll.querySelector('.mood-carousel__skip-vote'), 'click', () => {
          states[index].votes[kind] = 'skipped';
          updatePoll(index, kind);
        });
        listen(poll.querySelector('.mood-carousel__next-step'), 'click', () => {
          if (kind === 'local') setMode(index, 'youtube', true);
          else setMode(index, 'done', true);
        });
      });
    });

    tabs.forEach((tab, index) => listen(tab, 'click', () => selectGame(index, false, true)));
    listen(root, 'keydown', (event) => {
      if (event.target.closest?.('video')) {
        event.stopPropagation();
        return;
      }
      if (event.target.closest?.('[role="tab"]') && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        event.preventDefault();
        event.stopPropagation();
        const delta = event.key === 'ArrowRight' ? 1 : -1;
        selectGame((activeIndex + delta + games.length) % games.length, true, true);
      }
    });

    activeIndex = -1;
    selectGame(0);
    const cleanup = () => {
      disposed = true;
      listeners.forEach((remove) => remove());
      states.forEach((state) => { if (state.transitionTimer) clearTimeout(state.transitionTimer); });
      panels.forEach((panel) => panel.querySelector('.mood-carousel__local-video')?.pause());
      youtubePlayers.forEach((player) => {
        try { player?.destroy(); } catch { /* The iframe is removed with its slide. */ }
      });
      panels.forEach((panel) => {
        const iframe = panel.querySelector('.mood-carousel__video');
        if (iframe.getAttribute('src')) iframe.src = 'about:blank';
      });
    };
    return cleanup;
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
      video = makeElement('video', 'camera-video-overlay__video');
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.loop = true;
      video.preload = 'metadata';
      video.setAttribute('aria-label', `${entry.title} camera view example`);
      const source = makeElement('source');
      source.src = entry.video;
      source.type = 'video/mp4';
      video.append(source);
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
    if (!Array.isArray(reveals) || revealStep >= reveals.length || experience.hidden || isGtaTransitioning || sourcesOpen || helpOpen) return;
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
    const match = String(text).match(/^([>~]*\$?)([\d,]+(?:\.\d+)?)([KMB]?)$/i);
    if (!match || reducedMotion || !window.gsap) return;
    const [, prefix, rawNumber, suffix] = match;
    const decimals = rawNumber.split('.')[1]?.length || 0;
    const target = Number(rawNumber.replaceAll(',', ''));
    const increment = 1 / (10 ** decimals);
    const start = target - (increment * 19);
    element.textContent = `${prefix}${start.toFixed(decimals)}${suffix}`;
    counters.push({ element, prefix, suffix, decimals, start, increment, text });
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
    $('sources-toggle').setAttribute('aria-expanded', 'false');
  }

  function toggleSources(force = !sourcesOpen) {
    sourcesOpen = force;
    sourcesPanel.hidden = !sourcesOpen;
    sourcesShade.hidden = !sourcesOpen;
    $('sources-toggle').setAttribute('aria-expanded', String(sourcesOpen));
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
    gtaIntroVideo.muted = !soundOn;
    try { gtaIntroVideo.currentTime = 0; } catch { /* The clip may not have metadata yet. */ }
    // Start from the click gesture with silent audio so playback is ready when the black circle fills the screen.
    requestGtaClipPlayback();

    const showClip = () => {
      if (!isGtaTransitioning) return;
      gtaTransitionCovered = true;
      render(1, true);
      if (gtaTransitionFailed || gtaIntroVideo.error) {
        finishGtaClipTransition();
        return;
      }
      try { gtaIntroVideo.currentTime = 0; } catch { /* Seeking is optional while metadata loads. */ }
      gtaIntroVideo.muted = !soundOn;
      gtaIntroVideo.volume = soundOn ? 1 : 0;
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
        onStart: () => fadeOutSlide1IntroAudio(1.8),
        onComplete: showClip
      });
    } else {
      fadeOutSlide1IntroAudio(1.8);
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
      const finish = () => {
        gtaTransition.hidden = true;
        gtaTransition.style.clipPath = '';
        gtaIntroVideo.style.opacity = '';
        gtaIntroVideo.volume = 1;
        gtaIntroVideo.muted = !soundOn;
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
    gtaIntroVideo.muted = !soundOn;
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
      source: './assets/video/clips/legends.mp4',
      eyebrow: 'WORLDS 2025 · OPENING CEREMONY',
      title: 'LEAGUE OF LEGENDS',
      subtitle: 'WORLDS 2025 · CHRISSY COSTANZA · LEGENDS NEVER DIE · WARRIORS · PHOENIX',
      announcement: 'Chrissy Costanza performs Legends Never Die, Warriors, and Phoenix at the Worlds 2025 opening ceremony.'
    },
    {
      source: './assets/video/clips/cs2-champ.mp4',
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
    gtaIntroVideo.muted = !soundOn;
    gtaIntroVideo.volume = soundOn ? 1 : 0;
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

  function finishShowcaseSequence() {
    if (!showcaseSequenceActive || showcaseSequenceStage === 'final-shrink') return;
    window.clearTimeout(showcaseSequenceTimer);
    showcaseSequenceTimer = undefined;
    showcaseSequenceStage = 'final-shrink';
    window.gsap?.killTweensOf(gtaTransition);
    window.gsap?.killTweensOf(gtaIntroVideo);
    window.gsap?.killTweensOf(gtaTransitionCaption);
    gtaIntroVideo.pause();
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
      gtaIntroSource.src = './assets/video/clips/gta6-intro.mp4';
      gtaIntroVideo.load();
      gtaIntroVideo.style.opacity = '';
      gtaIntroVideo.volume = 1;
      gtaIntroVideo.muted = !soundOn;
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
      gtaTransitionBackdrop.hidden = false;
      animateShowcaseCircle(gtaClipHiddenPath, .66, () => {
        gtaTransition.style.clipPath = gtaClipHiddenPath;
        gtaTransitionCaption.hidden = true;
        gtaIntroVideo.style.opacity = '0';
        setShowcaseClip(1);
        showcaseSequenceTimer = window.setTimeout(() => {
          showcaseSequenceTimer = undefined;
          if (!showcaseSequenceActive || showcaseSequenceStage !== 'between-clips') return;
          window.gsap?.killTweensOf(gtaIntroVideo);
          showcaseSequenceStage = 'opening-second-clip';
          startShowcaseClip(1);
          animateShowcaseCircle(gtaClipFullPath, .66);
        }, 220);
      });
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

  function move(delta, userButton = false, skipVideo = false) {
    if (isGtaTransitioning) return;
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
    render(current + delta);
    if (userButton && before !== current) tick();
  }

  function skipAhead() {
    if (settingsPanel.open || (!experience.hidden && helpOpen)) return false;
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
    if (!launch.hidden && experience.hidden && disclaimerFlow.hidden) {
      if (updateUrl) syncIntroUrl('replace');
      return true;
    }
    clearRevealTimer();
    setChapterDropdownOpen(false);
    gameStarted = false;
    backgroundMusicSuppressed = false;
    slideNode.querySelectorAll('video').forEach((video) => video.pause());
    fadeOutSlide1IntroAudio(.25);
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

  observeGameplayVideo(gtaIntroVideo);
  ['play', 'playing', 'pause', 'ended', 'error'].forEach((eventName) => {
    slide1IntroAudio.addEventListener(eventName, () => syncBackgroundMusic());
  });
  slide1IntroAudio.addEventListener('timeupdate', fadeSlide1IntroAudioNearEnd);
  gtaIntroVideo.addEventListener('ended', () => {
    if (showcaseSequenceActive) handleShowcaseClipEnd();
    else finishGtaClipTransition();
  });
  gtaIntroVideo.addEventListener('error', () => {
    if (showcaseSequenceActive) handleShowcaseClipError();
    else handleGtaClipError();
  });
  $('new-game').addEventListener('click', () => { tick(); showContentWarning(); });
  $('settings-open').addEventListener('click', () => { tick(); settingsPanel.showModal(); $('settings-close').focus(); });
  $('settings-close').addEventListener('click', () => { tick(); settingsPanel.close(); });
  settingsPanel.addEventListener('close', syncLaunchChoice);
  $('interstitial-next').addEventListener('click', advanceDisclaimer);
  window.addEventListener('resize', syncDisclaimerMessageHeight);
  $('prev-slide').addEventListener('click', () => move(-1, true));
  $('next-slide').addEventListener('click', () => move(1, true));
  $('chapter-select').addEventListener('click', () => setChapterDropdownOpen(!chapterDropdownOpen));
  $('chapter-menu').addEventListener('click', (event) => {
    const option = event.target.closest?.('.chapter-switcher__option');
    if (!option) return;
    const chapter = chapterEntries[Number(option.dataset.chapterIndex)];
    if (!chapter) return;
    const targetIndex = chapter.startIndex;
    const changed = current !== targetIndex;
    setChapterDropdownOpen(false, true);
    if (changed) render(targetIndex);
    tick();
  });
  $('chapter-switcher').addEventListener('focusout', (event) => {
    if (chapterDropdownOpen && !event.currentTarget.contains(event.relatedTarget)) setChapterDropdownOpen(false);
  });
  $('sources-toggle').addEventListener('click', () => toggleSources());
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

  document.addEventListener('keydown', (event) => {
    if (event.target.closest?.('.game-demo[open], .camera-video-overlay[open]')) return;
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
    if (!launch.hidden) {
      if (event.isTrusted && !event.target.closest?.('#new-game')) startIntroMedia();
      if (event.key === 'Escape' && settingsPanel.open) {
        event.preventDefault();
        settingsPanel.close();
        return;
      }
      if (settingsPanel.open) return;
      if (event.key.toLowerCase() === 'f') { event.preventDefault(); toggleFullscreen(); return; }
      if (event.key === 'Enter' && event.target instanceof HTMLButtonElement) { event.preventDefault(); event.target.click(); }
      else if (event.key === 'Enter') { event.preventDefault(); showContentWarning(); }
      if (event.key === '?') event.preventDefault();
      return;
    }
    if (!disclaimerFlow.hidden || isLoading || isGtaTransitioning) return;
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
    else if (event.key.toLowerCase() === 'f') $('fullscreen-toggle').click();
    else if (event.key === '?') toggleHelp(true);
  });

  document.addEventListener('click', (event) => {
    if (chapterDropdownOpen && !event.target.closest?.('#chapter-switcher')) setChapterDropdownOpen(false);
    const button = event.target.closest?.('button');
    if (!button || button.disabled) return;
    const soundToggle = button.id === 'sound-toggle' || button.id === 'sound-setting';
    if (soundOn || soundToggle) playUiSound('click', true);
    buttonClickSoundHandled = true;
    queueMicrotask(() => { buttonClickSoundHandled = false; });
  }, { capture: true });

  document.addEventListener('pointerover', (event) => {
    const choice = event.target.closest?.('.launch__choice');
    if (choice && launch.contains(choice) && !(event.relatedTarget && choice.contains(event.relatedTarget))) {
      syncLaunchChoice();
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
  launch.addEventListener('pointerout', () => window.requestAnimationFrame(syncLaunchChoice));
  launch.addEventListener('focusin', (event) => {
    syncLaunchChoice();
    if (event.target.matches?.('.launch__choice:focus-visible')) hoverTick();
  });
  launch.addEventListener('focusout', () => window.requestAnimationFrame(syncLaunchChoice));
  launch.querySelectorAll('.launch__choice').forEach((button) => {
    button.addEventListener('pointerdown', () => animateLaunchChoice(button, true, true));
    button.addEventListener('pointerup', () => window.requestAnimationFrame(() => {
      syncLaunchChoice();
      animateLaunchChoice(button, launch.dataset.activeChoice === button.id);
    }));
    button.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') animateLaunchChoice(button, true, true);
    });
    button.addEventListener('keyup', () => window.requestAnimationFrame(() => {
      syncLaunchChoice();
      animateLaunchChoice(button, launch.dataset.activeChoice === button.id);
    }));
  });

  function restoreSlideFromUrl() {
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

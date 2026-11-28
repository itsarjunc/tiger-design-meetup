// Concise audience-facing copy and original graphic cues. Spoken notes and
// script order are generated from Final.md by scripts/build.mjs.
export const slideContent = {
  "01": {
    section: "OPENING",
    body: ["Why do you remember it?"],
    promptCues: [
      { label: "A WORLD", image: "./assets/images/cues/world.webp" },
      { label: "A CHARACTER", image: "./assets/images/cues/character.webp" },
      { label: "A CHALLENGE", image: "./assets/images/cues/challenge.webp" },
      { label: "A MEMORY", image: "./assets/images/cues/memory.webp" }
    ],
    visual: { type: "opening-video", alt: "A looping, muted clip of a favorite game." }
  },
  "02": {
    section: "CHAPTER 01 · THE LONG WAIT FOR GTA VI",
    body: [],
    citations: ["GTA launch and production estimates", "Miami-Dade promotion"],
    visual: {
      type: "launch-showcase",
      alt: "Two expanded game cards compare GTA V and GTA VI launch sales and reported development-budget estimates beside promotional footage.",
      revealStagger: 0.4,
      games: [
        {
          image: "./assets/images/covers/gta5-cover.png",
          imageAlt: "Grand Theft Auto V cover art",
          stats: [
            { value: ">$800M", label: "WORLDWIDE RETAIL SALES · FIRST 24 HOURS" },
            { value: ">$1B", label: "WORLDWIDE RETAIL SALES · FIRST THREE DAYS" }
          ],
          budgetLabel: "ESTIMATED DEVELOPMENT BUDGET",
          budgetValue: "$137.5M",
          budgetDetail: "2013 analyst estimate · not company-reported"
        },
        {
          image: "./assets/images/covers/gta6-cover.png",
          imageAlt: "Grand Theft Auto VI cover art",
          stats: [
            { value: "32.5M", label: "UNITS SOLD BEFORE LAUNCH" },
            { value: "$3.79B", label: "WORLDWIDE RETAIL SALES · DAY ONE", detail: "Based on company estimates." }
          ],
          budgetLabel: "REPORTED DEVELOPMENT ESTIMATE*",
          budgetValue: "$1B–$1.5B",
          budgetDetail: "Outside analyst range · unconfirmed"
        }
      ],
      video: {
        source: "./assets/video/clips/gta6-promo.mp4"
      },
    }
  },
  "03": {
    section: "CHAPTER 02 · THE SCALE",
    body: ["A global audience—and a substantial U.S. contribution."],
    visual: {
      type: "metrics", alt: "The global games market and player forecast, U.S. jobs and economic contribution, and peak viewers for the 2025 League of Legends World Championship final.",
      cards: [
        { top: "GLOBAL · 2026 FORECAST", value: "$213.9B", label: "GAMES MARKET", detail: "3.7B estimated players" },
        { top: "UNITED STATES · 2025", value: "~250K", label: "JOBS SUPPORTED", detail: "$65.5B added to the U.S. economy" },
        { top: "ESPORTS · 2025 WORLDS FINAL", value: "6.75M", label: "PEAK VIEWERS · SAME TIME", detail: "League of Legends World Championship final" }
      ], fine: "Newzoo 2026 forecast · ESA 2026 report · Esports Charts"
    }
  },
  "04": {
    section: "CHAPTER 03 · THE MAKING",
    body: [],
    citations: ["AAA definition and timing", "Notre-Dame example"],
    visual: {
      type: "effort-cards", heading: "Effort Involved",
      alt: "Four parts of game development: plan it, perform it, build it, and test it.",
      cards: [
        {
          title: "PLAN IT",
          description: "Turn the idea into rules, story, and a rough playable prototype.",
          video: "./assets/video/clips/legends.mp4",
          poster: "./assets/images/backgrounds/esports-bg.jpeg"
        },
        {
          title: "PERFORM IT",
          description: "When actors are used, record their voices and movement for the game.",
          video: "./assets/video/clips/favorite-game.mp4",
          poster: "./assets/images/covers/gta5-cover.png"
        },
        {
          title: "BUILD IT",
          description: "Artists and programmers turn art, code, and performances into a playable world.",
          video: "./assets/video/clips/gta6-promo.mp4",
          poster: "./assets/images/covers/gta6-cover.png"
        },
        {
          title: "TEST IT",
          description: "Testers replay the game, find problems, and help the team polish it.",
          video: "./assets/video/clips/cs2-champ.mp4",
          poster: "./assets/images/covers/nfs.webp"
        }
      ]
    }
  },
  "05": {
    section: "CHAPTER 03 · THE TYPES",
    chapter: "The Types",
    body: [
      "Game genre tells us what we do. Camera view tells us where we see it from. FPS combines both: shooter + first-person view.",
      "Examples only · games can use different camera views."
    ],
    visual: {
      type: "camera-cards", alt: "Four interactive video cards introduce first-person, third-person, top-down, and side-view camera perspectives. Games can use different views.",
      cards: [
        { id: "first-person", title: "FIRST-PERSON", view: "VIEW · THROUGH THE CHARACTER’S EYES", description: "See the world through your character’s eyes.", clip: "Clip: a non-graphic FPS moment that clearly shows the camera turning and aiming.", video: "./assets/video/clips/cs2-champ.mp4", sourceName: "cs2-champ.mp4" },
        { id: "third-person", title: "THIRD-PERSON", view: "VIEW · CHARACTER ON SCREEN", description: "See your character and the world around them.", clip: "Clip: a character moving through the world while the camera follows.", sourceSlot: "./media/camera-views/third-person-camera-follow.mp4", sourceName: "third-person-camera-follow.mp4" },
        { id: "top-down", title: "TOP-DOWN", view: "VIEW · ABOVE THE ACTION", description: "Look down to see the action and plan your next move.", clip: "Clip: gameplay that clearly shows the player looking down on the action.", sourceSlot: "./media/camera-views/top-down-gameplay.mp4", sourceName: "top-down-gameplay.mp4" },
        { id: "side-view", title: "SIDE VIEW", view: "VIEW · FROM THE SIDE", description: "Follow the action from a side-on view.", clip: "Clip: a platforming or fighting-game moment that makes the side view clear.", sourceSlot: "./media/camera-views/side-view-platformer.mp4", sourceName: "side-view-platformer.mp4" }
      ]
    }
  },
  "game-objectives": {
    title: "What Do You Do in the Game?",
    section: "CHAPTER 03 · THE TYPES",
    chapter: "The Types",
    notes: "Games can also be grouped by what players do. Shooters focus on aiming and shooting; racing games on speed and competition; puzzle games on solving problems; and strategy games on planning and making decisions. These categories can overlap, and a game can combine several activities.",
    body: [],
    visual: {
      type: "camera-cards",
      alt: "Four examples of game categories based on what players do: shooter, racing, puzzle and strategy.",
      cards: [
        { id: "shooter", title: "SHOOTER", description: "Aim and shoot to overcome opponents or targets.", image: "./assets/images/camera-views/first-person-generated.png", video: "./assets/video/clips/cs2-champ.mp4" },
        { id: "racing", title: "RACING", description: "Drive, race and compete for the fastest time.", image: "./assets/images/covers/nfs.webp", previewImage: "./assets/images/covers/nfs.webp" },
        { id: "puzzle", title: "PUZZLE", description: "Solve problems by finding patterns and connections.", image: "./assets/images/camera-views/puzzle-generated.png", previewImage: "./assets/images/camera-views/puzzle-generated.png" },
        { id: "strategy", title: "STRATEGY", description: "Plan moves and manage resources to reach a goal.", image: "./assets/images/camera-views/strategy-generated.png", previewImage: "./assets/images/camera-views/strategy-generated.png" }
      ]
    }
  },
  "moment-mood": {
    section: "CHAPTER 04 · ATMOSPHERE",
    body: [],
    visual: {
      type: "mood-carousel", alt: "Four game tabs. Each shows a full-width local clip, then a YouTube video, followed by a four-choice vibe poll after each clip.",
      games: [
        {
          title: "SACKBOY: A BIG ADVENTURE",
          localClip: "./assets/video/clips/favorite-game.mp4",
          localClipName: "assets/video/clips/favorite-game.mp4",
          localClipTitle: "LOCAL CLIP / 1 OF 2",
          videoTitle: "Sackboy: A Big Adventure story trailer",
          youtubeId: "ZOk3fj5ujNM"
        },
        {
          title: "DEAD SPACE REMAKE",
          localClip: "./assets/video/library/dead-space-2-laundry-scene.mp4",
          localClipTitle: "DEAD SPACE 2 - LAUNDRY SCENE",
          localClipNotice: "CONTENT NOTE / HORROR AUDIO. PLAYBACK STARTS LOW; SKIP ANY TIME.",
          videoTitle: "Dead Space official gameplay trailer",
          youtubeId: "cTDJNZ9cK1w"
        },
        {
          title: "RED DEAD REDEMPTION 2",
          localClip: "./assets/video/clips/gta6-intro.mp4",
          localClipName: "assets/video/clips/gta6-intro.mp4",
          localClipTitle: "LOCAL CLIP / 1 OF 2",
          videoTitle: "Red Dead Redemption 2 official gameplay video",
          youtubeId: "Dw_oH5oiUSE"
        },
        {
          title: "METRO EXODUS",
          localClip: "./assets/video/clips/legends.mp4",
          localClipName: "assets/video/clips/legends.mp4",
          localClipTitle: "LOCAL CLIP / 1 OF 2",
          videoTitle: "Metro Exodus E3 gameplay trailer",
          youtubeId: "oMzUT039qK4"
        }
      ]
    }
  },
  "06": {
    section: "CHAPTER 05 · UX LAWS",
    body: ["Action → response → notice → next choice.", "The game teaches through what happens next."],
    citations: ["Dead Space"],
    contentNotice: "CONTENT NOTE · Horror-game audio and brief, non-graphic visuals ahead. Stills or skip are available.",
    visual: {
      type: "feedback", alt: "A four-step feedback loop: act, receive a response, notice the result, and choose again.",
      steps: ["ACT", "RESPONSE", "NOTICE", "CHOOSE AGAIN"],
      callouts: ["Sound draws attention", "A reveal sets expectations", "Feedback teaches a new rule"]
    }
  },
  "moment-teaching": {
    section: "CHAPTER 05 · LEARN BY PLAYING",
    body: ["Learn by doing."],
    visual: {
      type: "title-cards", alt: "Two source-script examples of learning through play: Spider-Man combat training and Assassin's Creed parkour.",
      eyebrow: "HOW GAMES TEACH", items: ["Spider-Man · combat training", "Assassin’s Creed · parkour"],
      fine: "Still or simple diagram if no approved footage is available"
    }
  },
  "07": {
    section: "CHAPTER 05 · UX LAWS",
    body: ["More choices can mean more time to decide.", "Group options. Make the next step clear."],
    visual: {
      type: "choices", alt: "A crowded set of choices becomes easier to scan when related options are grouped and a common next step is highlighted.",
      title: "HICK’S LAW", items: ["GROUP RELATED", "SHOW WHAT’S COMMON", "REVEAL MORE WHEN NEEDED"], highlight: "NEXT STEP"
    }
  },
  "08": {
    section: "CHAPTER 05 · UX LAWS",
    body: ["A larger target nearby is easier to hit."],
    visual: {
      type: "target", alt: "A large nearby primary control is easier to reach than several small, distant targets.",
      title: "FITTS’S LAW", label: "MAIN ACTION", detail: "SIZE + DISTANCE + FREQUENCY"
    }
  },
  "09": {
    section: "CHAPTER 06 · PLAYER MOTIVATION",
    body: ["Choice · Progress · Connection", "Autonomy · Competence · Relatedness"],
    visual: {
      type: "needs", alt: "Three motivation needs: autonomy or choice, competence or progress, and relatedness or connection.",
      nodes: [
        { title: "CHOICE", subtitle: "AUTONOMY" },
        { title: "PROGRESS", subtitle: "COMPETENCE" },
        { title: "CONNECTION", subtitle: "RELATEDNESS" }
      ]
    }
  },
  "10": {
    section: "CHAPTER 06 · PLAYER MOTIVATION",
    body: ["Challenge that meets your growing skill can keep you engaged."],
    visual: {
      type: "flow", alt: "A balance between challenge and skill: too little challenge can feel boring; too much can feel frustrating.",
      title: "FLOW", x: "SKILL", y: "CHALLENGE", low: "BOREDOM", high: "FRUSTRATION", band: "ENGAGED"
    }
  },
  "11": {
    section: "CHAPTER 07 · THE RETURN LOOP",
    body: ["Goal → Action → Feedback → Progress → Next goal"],
    visual: {
      type: "sequence", alt: "A goal leads to action, feedback, visible progress, and the next goal.",
      steps: ["GOAL", "ACTION", "FEEDBACK", "PROGRESS", "NEXT GOAL"]
    }
  },
  "12": {
    section: "CHAPTER 07 · THE RETURN LOOP",
    body: ["Gamification uses game ideas in something that is not a game."],
    visual: {
      type: "examples", alt: "Examples from the script: progression and unlocks, seasonal goals, timed upgrades, and optional achievements.",
      cards: [
        { title: "CALL OF DUTY", detail: "Progression + unlocks" },
        { title: "FORTNITE", detail: "Seasonal goals" },
        { title: "CLASH OF CLANS", detail: "Upgrades take time" },
        { title: "MINECRAFT", detail: "Achievements can be ignored" }
      ]
    }
  },
  "13": {
    section: "CHAPTER 07 · THE RETURN LOOP",
    body: ["Engagement should help people reach a goal—not make them feel stuck."],
    visual: {
      type: "balance", alt: "An optional challenge and useful progress can support play; guilt and disappearing rewards can add pressure.",
      leftTitle: "INVITING", leftItems: ["Optional challenge", "Useful progress"],
      rightTitle: "PRESSURE", rightItems: ["Guilt over a streak", "Reward that disappears"]
    }
  },
  "14": {
    section: "CHAPTER 08 · PRODUCT LESSONS",
    body: ["Borrow the idea beneath a mechanic."],
    visual: {
      type: "transfer", alt: "Five product questions: can people find choices, reach actions, see feedback, learn as they go, and make meaningful progress?",
      steps: ["FIND", "REACH", "KNOW", "LEARN", "PROGRESS"]
    }
  },
  "15": {
    section: "CHAPTER 08 · PRODUCT LESSONS",
    body: ["Five checks before you add a mechanic."],
    visual: {
      type: "questions", alt: "Five checks: useful, clear, appropriately optional, usable by different people, and easy to pause or leave.",
      items: ["Useful?", "Clear?", "Optional when it should be?", "Can different people use it?", "Can the person pause or leave without being punished?"]
    }
  },
  "16": {
    section: "CHAPTER 09 · THE FEELING THAT STAYS",
    body: ["Great UX considers how people feel, what they learn, and whether they stay in control."],
    visual: {
      type: "reflection", alt: "A closing reflection: notice, decide, learn, and keep going; the feeling is part of the design.",
      words: ["NOTICE", "DECIDE", "LEARN", "KEEP GOING"], footer: "THE FEELING IS PART OF THE DESIGN"
    }
  }
};

export const sourceAssignments = {
  "02": ["GTA launch and production estimates", "Miami-Dade promotion"],
  "03": ["Newzoo · 2026 market forecast", "ESA · 2026 Economic Impact Report", "Esports Charts · 2025 Worlds"],
  "04": ["AAA definition and timing", "Notre-Dame example", "Rockstar · Max Payne 3 production", "Ubisoft Toronto · performance-capture studio"],
  "06": ["Dead Space"]
};

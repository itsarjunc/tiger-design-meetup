// Concise audience-facing copy and original graphic cues. Spoken notes and
// script order are generated from Final.md by scripts/build.mjs.
export const slideContent = {
  "01": {
    section: "CHAPTER 01 · ALTERNATE WORLDS",
    body: ["Why do you remember it?"],
    promptCues: [
      { label: "A WORLD", image: "./assets/images/cues/world.webp" },
      { label: "A CHARACTER", image: "./assets/images/cues/character.webp" },
      { label: "A CHALLENGE", image: "./assets/images/cues/challenge.webp" },
      { label: "A MEMORY", image: "./assets/images/cues/memory.webp" }
    ],
    visual: { type: "opening-video", alt: "A looping clip from Super Mario Bros." }
  },
  "02": {
    section: "CHAPTER 01 · ALTERNATE WORLDS",
    body: [],
    citations: ["GTA launch figures", "Miami-Dade promotion"],
    visual: {
      type: "launch-showcase",
      alt: "GTA V and GTA VI estimated development budgets, first-day sales and reported revenue beside gameplay footage.",
      revealStagger: 0.4,
      games: [
        {
          name: "GTA V (2013)",
          image: "./assets/images/covers/gta5-cover.jpg",
          imageAlt: "Grand Theft Auto V cover art",
          kpis: [
            { label: "EST. BUDGET", value: "$137.5M", detail: "Development · analyst estimate" },
            { label: "DAY 1 SALES", value: "$800M+", detail: "Retail · company estimate · 2013" },
            { label: "TOTAL REVENUE", value: "$9.5B+", detail: "Lifetime · reported May 2025" }
          ]
        },
        {
          name: "GTA VI (2026)",
          image: "./assets/images/covers/gta6-cover.jpg",
          imageAlt: "Grand Theft Auto VI cover art",
          kpis: [
            { label: "EST. BUDGET", value: "$1B–$1.5B", detail: "Development · analyst estimate" },
            { label: "DAY 1 SALES", value: "$3.79B", detail: "Retail · company estimate · 2026" },
            { label: "WEEK 1 SALES", value: "$4.7B", detail: "Alinea estimate · November 2026" }
          ]
        }
      ],
      video: {
        source: "./assets/video/optimized/gta6-gameplay.mp4"
      },
    }
  },
  "03": {
    section: "CHAPTER 01 · ALTERNATE WORLDS",
    body: [],
    visual: {
      type: "metrics", revealStyle: "stacked", alt: "Global game revenue in 2025, global gaming accessory spending forecast for 2025, PUBG's peak player count on Steam, and peak viewership for the 2025 League of Legends World Championship final.",
      cards: [
        { label: "Global video game revenue in 2025", value: "$201.6B" },
        { label: "Global gaming accessories spending in 2025 (forecast)", value: ">$20B" },
        { label: "PUBG players on Steam at the same time (2018 peak)", value: "3.26M" },
        { label: "2025 League of Legends final viewers at the same time (excludes Chinese platforms)", value: "6.75M" }
      ]
    }
  },
  "04": {
    section: "CHAPTER 01 · ALTERNATE WORLDS",
    body: [],
    citations: ["AAA definition and timing", "Notre-Dame example"],
    visual: {
      type: "effort-cards", heading: "Effort Involved",
      alt: "Four parts of game development: imagine it, bring it to life, build the world, and play, test, repeat.",
      cards: [
        {
          title: "IMAGINE IT",
          description: "Decide the story, world, rules, and what the player can do.",
          image: "./assets/images/effort/imagine-v2.webp"
        },
        {
          title: "BRING IT TO LIFE",
          description: "Capture voices, movement, and performances for the characters.",
          image: "./assets/images/effort/performance-v2.webp"
        },
        {
          title: "BUILD THE WORLD",
          description: "Turn art, code, animation, and sound into a world that responds.",
          image: "./assets/images/effort/build-v2.webp"
        },
        {
          title: "PLAY, TEST, REPEAT",
          description: "Find what breaks, what confuses players, and what can feel better.",
          image: "./assets/images/effort/test-v2.webp"
        }
      ]
    }
  },
  "05": {
    section: "CHAPTER 01 · ALTERNATE WORLDS",
    chapter: "ALTERNATE WORLDS",
    body: [
      "Game genre tells us what we do. Camera view tells us where we see it from. FPS combines both: shooter + first-person view.",
      "Examples only · games can use different camera views."
    ],
    visual: {
      type: "camera-cards", alt: "Four interactive video cards introduce first-person, third-person, top-down, and side-view camera perspectives. Games can use different views.",
      cards: [
        { id: "first-person", title: "FIRST-PERSON", view: "VIEW · THROUGH THE CHARACTER’S EYES", description: "See the world through your character’s eyes.", clip: "Clip: a non-graphic FPS moment that clearly shows the camera turning and aiming.", video: "./assets/video/optimized/fp-game.mp4", gameName: "VALORANT" },
        { id: "third-person", title: "THIRD-PERSON", view: "VIEW · CHARACTER ON SCREEN", description: "See your character and the world around them.", clip: "Clip: a character moving through the world while the camera follows.", video: "./assets/video/optimized/ac-shadows-3rd person.mp4", gameName: "ASSASSIN’S CREED SHADOWS" },
        { id: "top-down", title: "TOP-DOWN", view: "VIEW · ABOVE THE ACTION", description: "Look down to see the action and plan your next move.", clip: "Clip: gameplay that clearly shows the player looking down on the action.", video: "./assets/video/optimized/top-down.mp4", gameName: "ERIKSHOLM: THE STOLEN DREAM" },
        { id: "side-view", title: "SIDE VIEW", view: "VIEW · FROM THE SIDE", description: "Follow the action from a side-on view.", clip: "Clip: a platforming or fighting-game moment that makes the side view clear.", video: "./assets/video/optimized/side-view.mp4", gameName: "PRINCE OF PERSIA: THE LOST CROWN" }
      ]
    }
  },
  "game-objectives": {
    title: "What Do You Do in the Game?",
    section: "CHAPTER 01 · ALTERNATE WORLDS",
    chapter: "ALTERNATE WORLDS",
    notes: "Games can also be grouped by what players do. Shooters focus on aiming and shooting; racing games on speed and competition; sports games on playing and competing in sports; and strategy games on planning and making decisions. These categories can overlap, and a game can combine several activities.",
    body: [],
    visual: {
      type: "camera-cards",
      alt: "Four examples of game categories based on what players do: shooter, racing, sports and strategy.",
      cards: [
        { id: "shooter", title: "SHOOTER", description: "Aim and shoot to overcome opponents or targets.", image: "./assets/images/camera-views/first-person-generated.png", video: "./assets/video/optimized/fps-game.mp4", gameName: "CALL OF DUTY: MODERN WARFARE 4" },
        { id: "racing", title: "RACING", description: "Drive, race and compete for the fastest time.", image: "./assets/images/covers/nfs.webp", previewImage: "./assets/images/covers/nfs.webp", video: "./assets/video/optimized/racing-game.mp4", gameName: "FORZA HORIZON 6" },
        { id: "sports", title: "SPORTS", description: "Play a sport and compete to win.", image: "./assets/images/camera-views/sports-generated.png", previewImage: "./assets/images/camera-views/sports-generated.png", video: "./assets/video/optimized/sports.mp4", gameName: "EA SPORTS FC" },
        { id: "strategy", title: "STRATEGY", description: "Plan moves and manage resources to reach a goal.", image: "./assets/images/camera-views/strategy-generated.png", previewImage: "./assets/images/camera-views/strategy-generated.png", video: "./assets/video/optimized/tempest-rising-strategy-v2.mp4", gameName: "TEMPEST RISING" }
      ]
    }
  },
  "moment-mood": {
    section: "CHAPTER 01 · ALTERNATE WORLDS",
    body: [],
    visual: {
      type: "mood-carousel", alt: "Four game clips. Select a card to watch a clip and vote on its mood.",
      games: [
        {
          title: "SACKBOY: A BIG ADVENTURE",
          snapshot: "./assets/images/covers/sackboy-cover.jpg",
          clip: "./assets/video/optimized/sackboy-extended.mp4"
        },
        {
          title: "DEAD SPACE REMAKE",
          snapshot: "./assets/images/covers/dead-space-cover.jpg",
          clip: "./assets/video/optimized/dead-space-env.mp4"
        },
        {
          title: "PRAGMATA",
          snapshot: "./assets/images/covers/pragmata-cover.jpg",
          clip: "./assets/video/optimized/pragmata.mp4"
        },
        {
          title: "BATTLEFIELD 3",
          snapshot: "./assets/images/covers/bf-3-cover.jpg",
          clip: "./assets/video/optimized/bf3-jet.mp4"
        }
      ]
    }
  },
  "07": {
    section: "CHAPTER 02 · PSYCHOLOGY AT PLAY",
    body: [],
    visual: {
      type: "game-ux", backdrop: true, pointsEntrance: true, alt: "Spider-Man 2 gameplay demonstrates contextual onboarding through control prompts.",
      examples: [
        { game: "MARVEL’S SPIDER-MAN 2", question: "How does the game teach the player what to do?", takeawayCards: [{"title": "RIGHT MOMENT", "description": "Show the control when the player needs it."}, {"title": "LEARN BY DOING", "description": "Let the player try the action immediately."}, {"title": "CLEAR FEEDBACK", "description": "Show what happens after the action."}], description: "Teach a control at the moment the player needs it, inside the mission.", points: ["Notice the button prompt appearing beside the action.", "Introduce one action at a time, then give the player a chance to try it.", "Remove the hint once the player understands the control."], poster: "./assets/images/backgrounds/contextual-onboarding.png", video: "./assets/video/optimized/spider-man-2-controls-tutorials.mp4" }
      ]
    }
  },
  "08": {
    section: "CHAPTER 02 · PSYCHOLOGY AT PLAY",
    body: [],
    contentNotice: "CONTENT WARNING: GORE AND JUMP SCARE",
    visual: {
      type: "game-ux", backdrop: true, alt: "A Dead Space 2 encounter introduces an explosive enemy through a scripted scene.",
      examples: [
        { game: "DEAD SPACE 2", question: "What does the game teach us about this creature before we face it?", takeawayCards: [{"title": "NOTICE THE THREAT", "description": "Use appearance and sound to draw attention."}, {"title": "SHOW THE DANGER", "description": "Let the player see what the creature can do."}, {"title": "LEARN BY WATCHING", "description": "Give the player information to use later."}], description: "A scripted encounter introduces an enemy’s danger through what the player sees and hears.", points: ["Notice the enemy’s appearance, sound and explosive behavior.", "Show the threat clearly before asking the player to respond to it later.", "Let the scene teach the danger through observation, with minimal text."], poster: "./assets/images/backgrounds/teach-on-the-fly.png", video: "./assets/video/optimized/dead-space-2-exploding-baby.mp4" }
      ]
    }
  },
  "09": {
    section: "CHAPTER 02 · PSYCHOLOGY AT PLAY", body: [],
    contentNotice: "CONTENT WARNING: HORROR AND THREAT",
    visual: { type: "game-ux", backdrop: true, alt: "Alien: Isolation gameplay near a save station.", examples: [
      { game: "ALIEN: ISOLATION", question: "Why does saving the game feel stressful?", takeawayCards: [{"title": "INTENTIONAL DELAY", "description": "Saving takes time."}, {"title": "EXPOSED TO DANGER", "description": "The player remains vulnerable while saving."}, {"title": "RISK AND REWARD", "description": "Protecting progress becomes a decision."}], description: "ALIEN: ISOLATION · Saving takes time while the player remains exposed.", pointsHeading: "UX IN ACTION", points: ["Intentional friction: a delay makes saving a decision.", "Interaction cost: the player spends time exposed to danger.", "Risk and reward: protect progress, but choose the moment carefully."], poster: "./assets/images/backgrounds/alien-save-illustrated.png", video: "./assets/video/optimized/alien-save-station.mp4" }
    ] }
  },
  "10": {
    section: "CHAPTER 02 · PSYCHOLOGY AT PLAY", body: [],
    visual: { type: "game-ux", backdrop: true, alt: "Illustrated body-camera perspective facing a concrete building and exterior staircase.", examples: [
      { game: "BODYCAM", takeawayCards: [{"title": "FAMILIAR CUES", "description": "Camera movement and image effects resemble body-camera footage."}, {"title": "PERCEIVED REALISM", "description": "Familiar visual cues help make the digital world feel believable."}, {"title": "DESIGN TRADE-OFFS", "description": "Consider visual impact alongside performance and comfort."}], description: "Familiar camera movement, lighting, and image effects make a digital world feel like real footage, shaping how players perceive the experience.", poster: "./assets/images/backgrounds/bodycam-illustrated-v2.webp", video: "./assets/video/optimized/bodycam-trimmed.mp4" }
    ] }
  },
  "11": {
    section: "CHAPTER 02 · PSYCHOLOGY AT PLAY", body: [],
    visual: { type: "game-ux", backdrop: true, alt: "Joel and Ellie discover giraffes in The Last of Us Part I.", examples: [
      { game: "THE LAST OF US PART I", question: "How does the game give us a moment to breathe?", takeawayCards: [{"title": "EMOTIONAL DESIGN", "description": "Shape how the moment feels."}, {"title": "PACING", "description": "Give the player space after sustained tension."}, {"title": "CONTRAST", "description": "Let a gentle moment stand out against earlier danger."}], description: "THE LAST OF US · A quiet discovery gives the player space to feel relief.", pointsHeading: "UX IN ACTION", points: ["Emotional design: shape how a moment feels.", "Pacing: give the player a pause after sustained tension.", "Contrast: a gentle discovery stands out against earlier danger."], poster: "./assets/images/backgrounds/giraffe-encounter-illustrated.png", video: "./assets/video/optimized/last-of-us-giraffes.mp4" }
    ] }
  },
  "12": {
    section: "CHAPTER 02 · PSYCHOLOGY AT PLAY", body: [],
    contentNotice: "CONTENT WARNING: RATS AND VIOLENCE",
    visual: { type: "game-ux", backdrop: true, alt: "A Plague Tale: Innocence gameplay using light to hold back rats.", examples: [
      { game: "A PLAGUE TALE: INNOCENCE", question: "What changes when the player moves the torch?", takeawayCards: [{"title": "FEEDBACK", "description": "The rats react as the torch moves."}, {"title": "VISIBILITY", "description": "Light reveals the space the player can use."}, {"title": "CAUSE AND EFFECT", "description": "The player learns the rule by acting."}], description: "A PLAGUE TALE · Rats pull away from the torch, making safety visible.", pointsHeading: "UX IN ACTION", points: ["Feedback: the rats react as the torch moves.", "Visibility: light shows the space the player can use.", "Cause and effect: the player learns the rule by acting."], poster: "./assets/images/backgrounds/torch-and-rats-illustrated.png", video: "./assets/video/optimized/plague-tale-torch-rats.mp4" }
    ] }
  },
};

export const sourceAssignments = {
  "02": ["GTA launch figures", "Miami-Dade promotion"],
  "03": ["Newzoo \u00b7 2025 global games revenue", "Omdia \u00b7 gaming accessories", "SteamDB \u00b7 PUBG player peak", "Esports Charts \u00b7 2025 Worlds"],
  "04": ["AAA definition and timing", "Notre-Dame example", "Rockstar · Max Payne 3 production", "Ubisoft Toronto · performance-capture studio"],
  "09": ["Alien: Isolation save stations"],
  "11": ["The Last of Us giraffe scene"],
  "12": ["A Plague Tale feedback"]
};

# Beyond the Game

A full-screen, story-driven interactive experience for **Beyond the Game: The UX, Psychology & Design Behind Video Games**.

The full-width background uses a solid charcoal-black fill. Runtime media is grouped by type under `assets/`: music and UI sounds are in `audio/`, logos in `brand/`, symbols in `icons/`, stills in `images/`, and video in `video/`. Slide 1's prompt cards use transparent cutout illustrations from `images/cues/`. The title-screen loop is `video/title-screen/start.webm`; `audio/music/welcome.mp3` fades out during the loading transition. `video/library/` and `audio/unused/` hold source files that are retained but not requested by the site. Local font files declared by the [official Battlefield 6 page](https://www.ea.com/games/battlefield/battlefield-6) are bundled under `fonts/battlefield-6/`: BF Display, BF Heading, BF Body, and BF Utility. Main text uses regular weight; bold is reserved for key titles and primary actions.

UI symbols use a locally bundled Google Material Icons SVG sprite, so they work without a network connection.

## Setup and preview

Install the local GSAP dependency, then build and preview the offline-ready site:

```sh
npm install
npm run build
npm run preview
```

Open the printed `http://127.0.0.1:4173` address. The production files are written to `dist/`; GSAP and the app are bundled locally. The mood carousel loads its YouTube videos on demand and needs an internet connection. `Final.md` is the authoritative source for story order and titles. If the script changes, update this file from the latest `Final.md`, then run the build again.

## Controls

- **LET'S START** or Enter shows a content disclaimer, then a headphone recommendation. After the final disclaimer, the Super Mario Bros. intro clip plays full-screen with its own audio for six seconds, then shrinks into the opening slide as it is revealed. **Settings** opens from the title screen; **Credits** and **Quit to desktop** are decorative menu items with hover effects.
- On **“Why Does This Launch Feel So Big?”**, the GTA V and GTA VI cards, reference comparison, and GTA VI promo video appear automatically in the same layout. The video is muted and loops; a compact Miami-Dade caption includes the source-check reminder. Next, Space, and Right Arrow advance to the next slide.
- The **game mood** moment shows four game tabs under its title. Each tab starts with a full-width local clip and a Play button; when playback ends, the clip fades into a four-choice vibe question. After that vote, the YouTube video plays the same way and leads to a second question. Votes stay in the current browser session and are not scored or sent anywhere.
- Elsewhere, Left/Right arrows and Space move between moments; Home and End jump to the first and last.
- `C` skips the title, disclaimers, opening video transition, or GTA intro clip; on content slides, it advances to the next slide.
- `S` opens the source panel; `F` toggles fullscreen; `?` shows controls; Escape closes an overlay.
- The small fullscreen icon in the top-right corner also toggles fullscreen from the title screen.
- The audience interface does not show speaker notes; the authoritative script remains in `Final.md`.
- Sound starts on. The Super Mario Bros. video uses its own audio through the opening transition, then fades to mute as it shrinks into slide 1. The video stays muted while it loops on slide 1. Background music fades in after the opening reveal and fades down for the GTA VI clip transition, then resumes; the sound setting also controls UI cues. Browsers may block audible autoplay until the first title-screen interaction. Keyboard slide navigation remains silent.
- Reduced motion follows the system preference and can be changed in title-screen Settings.
- The intro video loops on the title screen. The Super Mario Bros. clip is muted and loops on slide 1 after its own audio fades out during the opening transition. Welcome audio stops after the disclaimers; some browsers defer audible autoplay until a user interacts with the title screen.

## Script mapping

- Moment 01 contains the opening experience-setting narration.
- The unnumbered **“How Does a Game Set the Mood?”** segment appears once as a standalone moment after Moment 06.
- The unnumbered **“How Do Games Teach Without a Manual?”** segment appears once as a standalone moment after Moment 07 and before Moment 08.
- The 17 numbered moments plus those two unnumbered moments follow the exact source order. The progress indicator counts all 19 moments.
- “Sources and fact-check notes · Not spoken” is excluded from the narration and audience moments. Its full references appear in the optional Sources panel; available credits also sit beside relevant factual moments. The Miami-Dade package now links to the County announcement and remains flagged for a final check of planned placement approvals before presenting.

## Local and optional media

Bundled experience videos are under `assets/video/`. YouTube videos in the game mood carousel load only when that stop is opened. Each game tab currently uses an available local project clip as a stand-in before its YouTube video, so the play → fade → vibe question flow works without adding files. The Dead Space tab uses the retained laundry-scene clip. The stand-ins are `favorite-game.mp4`, `dead-space-2-laundry-scene.mp4`, `gta6-intro.mp4`, and `legends.mp4`:

- New York and Miami launch advertising clips.
- A brief, non-violent behind-the-scenes performance-capture clip, clearly labeled with its studio and game.
- Dedicated mood clips can replace the stand-ins later, if desired.
- Dead Space 2 laundry-machine sound and enemy reveal; original Dead Space limb-targeting lesson. Keep audio low and clips short, avoid graphic frames, and provide a still or skip option.
- Spider-Man combat training and Assassin’s Creed parkour examples.
- Slide 05 camera-view examples: `camera-views/third-person-camera-follow.mp4`, `camera-views/top-down-gameplay.mp4`, and `camera-views/side-view-platformer.mp4`.

The Steam Community clip cited for the Dead Space 2 laundry sound is currently marked removed; the site labels that reference and does not attempt to embed or fetch it.

Place approved optional files in `media/`; the static build copies that directory to `dist/media/`. The Slide 05 camera-view cards currently show their source slots until approved clips are added. Original title cards and CSS graphics keep the experience complete when no local media is available.

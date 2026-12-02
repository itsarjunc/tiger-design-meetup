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

Open the printed `http://127.0.0.1:4173` address. The production files are written to `dist/`; GSAP and the app are bundled locally. `Final.md` is the authoritative source for story order and titles. If the script changes, update this file from the latest `Final.md`, then run the build again.

After the disclaimers, the first chapter screen shows the loading animation and rotating facts while giving the opening video a head start. As each slide loads, the app buffers its videos and prepares metadata for the next slide, retaining the media elements so their buffers can be reused. This gives the current slide's clips priority for bandwidth. Playback uses the browser's normal progressive video streaming: it can start before a whole file is downloaded. Preloading is advisory and depends on browser and network conditions; it does not guarantee uninterrupted playback and may use significant bandwidth. The opening and GTA showcase have still-image fallbacks.

Presentation clips use fast-start copies in `assets/video/optimized/`; originals remain in `assets/video/clips/` and `assets/video/library/` and are excluded from the production build. Sources listed in `copyClips` are remuxed losslessly by moving MP4 metadata ahead of the media data; encoded video and audio samples remain unchanged. Other listed sources are transcoded for browser compatibility and smaller downloads, so those outputs are lossy. To regenerate the Bodycam copy after updating its original, run `node scripts/optimize-videos.mjs --only=clips/bodycam.mp4 --copy-only`; this path does not require FFmpeg. For transcoded clips, install FFmpeg and run `node scripts/optimize-videos.mjs`, or select individual sources with `--only=clips/fp-game.mp4`. `BTG_VIDEO_ENCODER=h264_nvenc` enables NVIDIA hardware decoding and encoding. If replacing a source with a different codec or bitrate, update the script's `copyClips` set accordingly. Keep optimized copies in Git LFS and deploy them with the build. Since the server may cache video URLs for a long time, use a new URL or purge the cache when replacing an existing optimized clip.

New slide artwork is served as pixel-identical lossless WebP, with its PNG sources retained in the repository and omitted from `dist/`. The social share JPEG uses lossless Huffman optimization.

For a VPS deployment, serve the built `dist/` directory over HTTPS with correct video MIME types, byte-range support (`206 Partial Content`), and suitable caching. Test the actual deployed URL with a cold browser cache and the presentation venue's connection. The local preview server is for development and its cache settings do not configure the VPS.

## Controls

- **LET'S START** or Enter shows a content disclaimer, then a headphone recommendation; Enter advances through both. Afterward, the first chapter and loading screen appears, followed by the Super Mario Bros. intro clip full-screen with its own audio for six seconds; the clip then shrinks into the opening slide as it is revealed. **Settings** and **Credits** open from the title screen; **Quit to desktop** is decorative. Credits scroll automatically, with pause and manual scrolling; reduced motion starts the credits paused.
- On **“Why Does This Launch Feel So Big?”**, the GTA V and GTA VI cards, reference comparison, and GTA VI promo video appear automatically in the same layout. The video is muted and loops; a compact Miami-Dade caption includes the source-check reminder. Next, Space, and Right Arrow advance to the next slide.
- The **game mood** moment shows four game cards. Selecting one opens its clip across the presentation, then reveals a four-choice vibe question when the clip ends. The clip can also be skipped to the question. Each tap adds a local vote to that emotion; multiple emotions can receive votes, and counts reset when the question closes. Votes are not sent anywhere.
- On gameplay-example slides, a still image appears first. Select **Watch example** to play the clip full-screen; close it or press Escape to return to the slide with the footage playing silently in the background.
- Elsewhere, Left/Right arrows and Space move between moments; Home and End jump to the first and last.
- `C` skips the title, disclaimers, opening video transition, or GTA intro clip; on content slides, it advances to the next slide.
- `S` opens the source panel; `F` toggles fullscreen; `Ctrl+Escape` exits fullscreen; `?` shows controls; Escape closes an overlay.
- The small fullscreen icon in the top-right corner also toggles fullscreen from the title screen.
- The audience interface does not show speaker notes; the authoritative script remains in `Final.md`. `Chapter-2-Speaker-Script.md` provides a presenter-friendly version with displayed slide numbers and clip cues.
- Sound starts on. The Super Mario Bros. video uses its own audio through the opening transition, then fades to mute as it shrinks into slide 1. The video stays muted while it loops on slide 1. Background music fades in after the opening reveal and fades down for the GTA VI clip transition, then resumes; the sound setting also controls UI cues. Browsers may block audible autoplay until the first title-screen interaction. Keyboard slide navigation remains silent.
- Reduced motion follows the system preference and can be changed in title-screen Settings.
- The intro video loops on the title screen. The Super Mario Bros. clip is muted and loops on slide 1 after its own audio fades out during the opening transition. Welcome audio stops after the disclaimers; some browsers defer audible autoplay until a user interacts with the title screen.

## Script mapping

- Moment 01 contains the opening experience-setting narration.
- The unnumbered **“How Does a Game Set the Mood?”** segment appears once as a standalone moment after Moment 06.
- The progress indicator counts fourteen moments, including the unnumbered mood segment and closing slide. Six moments show gameplay examples of UX principles with a presenter-controlled takeaway. The Bodycam example uses a one-minute segment beginning at 1:47 of the supplied clip.
- The closing screen uses a replaceable `--closing-background-image` in `styles.css`. Its presentation bars are hidden; the left arrow key returns to the preceding slide.
- Advancing from slide 13 plays seconds 00:10–00:22 of the supplied end quote clip before revealing the closing text and artwork. The `C` key skips this clip.
- The gameplay-example slides share one template. In `slide-content.js`, use `type: "game-ux"` and `backdrop: true`, then provide an example's `game`, `description`, `points`, `poster`, and either a local `video` or an `externalVideo` URL. An optional `pointsHeading` replaces “HOW IT’S DONE”, and `contentNotice` adds a notice below the button. Shared appearance and behavior live in `styles.css` and `app.js`, so template changes apply to every slide using it.
- The first seven presentation screens are grouped under CHAPTER 01, ALTERNATE WORLDS. CHAPTER 02, PSYCHOLOGY AT PLAY, starts at screen 08.
- “Sources and fact-check notes · Not spoken” is excluded from the narration and audience moments. Its full references appear in the optional Sources panel; available credits also sit beside relevant factual moments. The Miami-Dade package now links to the County announcement and remains flagged for a final check of planned placement approvals before presenting.

## Local and optional media

Bundled experience videos are under `assets/video/`. The game mood cards use local clips and cover images for Sackboy, Dead Space, Pragmata, and Battlefield 3.

- New York and Miami launch advertising clips.
- A brief, non-violent behind-the-scenes performance-capture clip, clearly labeled with its studio and game.
- Dead Space 2 laundry-machine sound and enemy reveal; original Dead Space limb-targeting lesson. Keep audio low and clips short, avoid graphic frames, and provide a still or skip option.
- Spider-Man combat training and Assassin’s Creed parkour examples.
- Slide 05 camera-view examples: `camera-views/third-person-camera-follow.mp4`, `camera-views/top-down-gameplay.mp4`, and `camera-views/side-view-platformer.mp4`.

The Steam Community clip cited for the Dead Space 2 laundry sound is currently marked removed; the site labels that reference and does not attempt to embed or fetch it.

Place approved optional files in `media/`; the static build copies that directory to `dist/media/`. The Slide 05 camera-view cards currently show their source slots until approved clips are added. Original title cards and CSS graphics keep the experience complete when no local media is available.


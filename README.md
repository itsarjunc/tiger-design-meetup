# Beyond the Game

A full-screen, story-driven interactive experience for **Beyond the Game: The UX, Psychology & Design Behind Video Games**.

The full-width background uses a solid charcoal-black fill. Runtime media is grouped by type under `assets/`: music and UI sounds are in `audio/`, logos in `brand/`, symbols in `icons/`, stills in `images/`, and video in `video/`. Slide 1's prompt cards use transparent cutout illustrations from `images/cues/`. The title-screen loop is `video/title-screen/start.webm`; `audio/music/welcome.mp3` fades out during the loading transition. `video/library/` and `audio/unused/` hold source files that are retained but not requested by the site. Local font files declared by the [official Battlefield 6 page](https://www.ea.com/games/battlefield/battlefield-6) are bundled under `fonts/battlefield-6/`: BF Display, BF Heading, BF Body, and BF Utility. Main text uses regular weight; bold is reserved for key titles and primary actions.

UI symbols use a locally bundled Google Material Icons SVG sprite, so they work without a network connection.

## Setup and preview

Install the local GSAP dependency, then build and preview the site:

```sh
npm install
npm run build
npm run preview
```

Open the printed `http://127.0.0.1:4173` address. The production files are written to `dist/`; GSAP and the app are bundled locally. `Final.md` is the authoritative source for story order and titles. If the script changes, update this file from the latest `Final.md`, then run the build again.

After the disclaimers, the first chapter screen gives the opening video a head start. The current clip loads on demand; the app prepares metadata for at most one upcoming clip, while slide images are prepared as you navigate. If a clip fails or stalls, its player offers a retry. Browser preloading is advisory, so always rehearse on the connection and computer you will use for the presentation.

The presentation uses 1080p-or-smaller, 30 fps H.264/AAC fast-start files from `assets/video/presentation/`. The original clips and previous optimized copies are retained in the repository but excluded from the build. Generate these copies with FFmpeg using `node scripts/prepare-presentation-videos.mjs` (set `FFMPEG` to the executable path if necessary). To regenerate individual files, pass their filenames, e.g. `node scripts/prepare-presentation-videos.mjs "fp-game.mp4"`. The script preserves each input's full duration and audio, and re-encodes for streaming; inspect replaced footage before presenting. These files are tracked with Git LFS. After cloning or pulling, run `git lfs pull` before building. The build checks referenced assets and rejects missing files and unresolved LFS pointers. Built script, stylesheet, and video URLs include content-derived versions so changed files are requested after deployment.

New slide artwork is served as pixel-identical lossless WebP, with its PNG sources retained in the repository and omitted from `dist/`. The Metro cover uses a compressed WebP copy of the supplied JPEG, which is also retained outside `dist/`. The social share JPEG uses lossless Huffman optimization.

For a VPS deployment, install Git LFS, pull the complete repository and LFS objects, run `npm ci` and `npm run build`, and serve the resulting `dist/` directory over HTTPS. Deploy the entire build together; do not serve the source tree or copy only the HTML. Configure the web server to revalidate `index.html`, serve video as `video/mp4`, support byte ranges, and cache versioned assets. Purge any CDN cache that ignores query strings. The local preview server does not configure the VPS.

After deploying, run `node scripts/check-deployment.mjs https://dm-dec.arjunc.com/` from a computer that can reach the site. It checks the app files and requests the first byte range of each video, catching missing files, LFS pointers, incorrect MIME types and servers without range support. Then rehearse the entire presentation in Chrome on the actual Mac, including forward/back navigation, every clip, fullscreen, audio and Meet screen sharing, with a cold cache and the venue connection. This check does not measure video quality or guarantee playback. For a backup, keep a tested local copy served by `npm run preview` and a copy of the speaker script available.

## Controls

- **LET'S START** or Enter shows a content disclaimer, then a headphone recommendation; Enter advances through both. Afterward, the first chapter and loading screen appears, followed by the Super Mario Bros. intro clip full-screen with its own audio for six seconds; the clip then shrinks into the opening slide as it is revealed. **Settings** and **Credits** open from the title screen; **Quit to desktop** is decorative. Credits scroll automatically, with pause and manual scrolling; reduced motion starts the credits paused.
- On **“Why Does This Launch Feel So Big?”**, the GTA V and GTA VI cards, reference comparison, and GTA VI promo video appear automatically in the same layout. The video is muted and loops; a compact Miami-Dade caption includes the source-check reminder. Next, Space, and Right Arrow advance to the next slide.
- The **game mood** moment shows four game cards. Selecting one opens its clip across the presentation, then reveals a four-choice vibe question when the clip ends. The clip can also be skipped to the question. Each tap adds a local vote to that emotion; multiple emotions can receive votes, and counts reset when the question closes. Votes are not sent anywhere.
- On gameplay-example slides, a still image appears first. Select **Watch example** to play the clip full-screen; close it or press Escape to return to the slide with the footage playing silently in the background.
- Elsewhere, Left/Right arrows and Space move between moments; Home and End jump to the first and last.
- While a slide is displayed, images and local videos for the next slide are prepared in the background. Video preparation targets the opening seconds, one clip at a time; browser and connection limits can still cause buffering.
- `C` skips the title, disclaimers, opening video transition, or GTA intro clip; on content slides, it advances to the next slide.
- `S` opens the source panel; `F` toggles fullscreen; `M` mutes or unmutes sound; `?` shows controls; Escape closes an overlay.
- The small fullscreen icon in the top-right corner also toggles fullscreen from the title screen.
- The audience interface does not show speaker notes; the authoritative script remains in `Final.md`. `Chapter-2-Speaker-Script.md` provides a presenter-friendly version with displayed slide numbers and clip cues.
- Sound starts on. The Super Mario Bros. video uses its own audio through the opening transition, then fades to mute as it shrinks into slide 1. The video stays muted while it loops on slide 1. Background music fades in after the opening reveal and fades down for the GTA VI clip transition, then resumes; the sound setting also controls UI cues. Browsers may block audible autoplay until the first title-screen interaction. Keyboard slide navigation remains silent.
- Reduced motion follows the system preference and can be changed in title-screen Settings.
- The intro video loops on the title screen. The Super Mario Bros. clip is muted and loops on slide 1 after its own audio fades out during the opening transition. Welcome audio stops after the disclaimers; some browsers defer audible autoplay until a user interacts with the title screen.

## Script mapping

- Moment 01 contains the opening experience-setting narration.
- The unnumbered **“VIBE SETTING”** segment appears once as a standalone moment after Moment 06.
- The progress indicator counts fourteen moments, including the unnumbered mood segment and closing slide. Six moments show gameplay examples of UX principles with a presenter-controlled takeaway. The Bodycam example uses a one-minute segment beginning at 1:47 of the supplied clip.
- The closing screen uses a replaceable `--closing-background-image` in `styles.css`. Its presentation bars are hidden; the left arrow key returns to the preceding slide.
- Advancing from slide 13 plays seconds 00:10–00:22 of the supplied end quote clip before revealing the closing text and artwork. The `C` key skips this clip.
- The gameplay-example slides share one template. In `slide-content.js`, use `type: "game-ux"` and `backdrop: true`, then provide an example's `game`, `description`, `points`, `poster`, and either a local `video` or an `externalVideo` URL. An optional `pointsHeading` replaces “HOW IT’S DONE”, and `contentNotice` adds a notice below the button. Shared appearance and behavior live in `styles.css` and `app.js`, so template changes apply to every slide using it.
- The first seven presentation screens are grouped under CHAPTER 01, ALTERNATE WORLDS. CHAPTER 02, PSYCHOLOGY AT PLAY, starts at screen 08.
- “Sources and fact-check notes · Not spoken” is excluded from the narration and audience moments. Its full references appear in the optional Sources panel; available credits also sit beside relevant factual moments. The Miami-Dade package now links to the County announcement and remains flagged for a final check of planned placement approvals before presenting.

## Local and optional media

Bundled experience videos are under `assets/video/`. The game mood cards use local clips and cover images for Sackboy, Metro 2039, Pragmata, and Battlefield 3.

- New York and Miami launch advertising clips.
- A brief, non-violent behind-the-scenes performance-capture clip, clearly labeled with its studio and game.
- Dead Space 2 laundry-machine sound and enemy reveal; original Dead Space limb-targeting lesson. Keep audio low and clips short, avoid graphic frames, and provide a still or skip option.
- Spider-Man combat training and Assassin’s Creed parkour examples.
- Slide 05 camera-view examples: `camera-views/third-person-camera-follow.mp4`, `camera-views/top-down-gameplay.mp4`, and `camera-views/side-view-platformer.mp4`.

The Steam Community clip cited for the Dead Space 2 laundry sound is currently marked removed; the site labels that reference and does not attempt to embed or fetch it.

Place approved optional files in `media/`; the static build copies that directory to `dist/media/`. The Slide 05 camera-view cards currently show their source slots until approved clips are added. Original title cards and CSS graphics keep the experience complete when no local media is available.


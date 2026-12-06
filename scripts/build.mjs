import { cp, mkdir, open, readFile, rm, writeFile } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { slideContent, sourceAssignments } from '../slide-content.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist');
const script = await readFile(path.join(root, 'Final.md'), 'utf8');

function cleanHeading(value) {
  return value.replace(/\s+·\s+\d+\s+minutes?\s*$/i, '').trim();
}

function cleanChapter(value) {
  return value
    .replace(/^Opening\s+·\s+/i, '')
    .replace(/^Chapter\s+\d+\s+·\s+/i, '')
    .replace(/^Part\s+\d+\s+·\s+/i, '')
    .replace(/\s+·\s+\d+\s+minutes?\s*$/i, '')
    .trim();
}

function bodyUntilNextHeading(lines, start) {
  let end = start;
  while (end < lines.length && !/^#{2,3}\s/.test(lines[end])) end += 1;
  return lines.slice(start, end).join('\n').replace(/^\n+|\n+$/g, '');
}

function parseScript(markdown) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const result = [];
  let chapter = '';
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (/^##\s+Sources and fact-check notes/i.test(line)) break;
    const chapterMatch = line.match(/^##\s+(Opening|Chapter\s+\d+|Part\s+\d+)\s+·\s+(.+)$/i);
    if (chapterMatch) {
      chapter = cleanChapter(`${chapterMatch[1]} · ${chapterMatch[2]}`);
      if (/^Part\s+04\b/i.test(chapterMatch[1])) {
        const end = lines.findIndex((candidate, index) => index > i && /^##\s/.test(candidate));
        const finish = end < 0 ? lines.length : end;
        const notes = lines.slice(i + 1, finish).join('\n').replace(/^\n+|\n+$/g, '');
        if (notes.trim()) {
          result.push({ id: 'moment-mood', number: null, title: chapter, chapter, notes });
          i = finish - 1;
        }
      }
      continue;
    }
    const slideMatch = line.match(/^###\s+Slide(?:\s+(\d{2}))?\s+—\s+(.+)$/);
    if (!slideMatch) continue;
    const number = slideMatch[1] || null;
    const rawTitle = cleanHeading(slideMatch[2]);
    const id = number || 'moment-teaching';
    const end = lines.findIndex((candidate, index) => index > i && /^#{2,3}\s/.test(candidate));
    const finish = end < 0 ? lines.length : end;
    const notes = lines.slice(i + 1, finish).join('\n').replace(/^\n+|\n+$/g, '');
    result.push({ id, number, title: rawTitle, chapter, notes });
    i = finish - 1;
  }
  return result;
}

function parseSources(markdown) {
  const sourceStart = markdown.indexOf('## Sources and fact-check notes');
  if (sourceStart < 0) return [];
  return markdown.slice(sourceStart).replace(/\r\n/g, '\n').split('\n')
    .filter((line) => /^-\s+\*\*.+?:\*\*\s+/.test(line))
    .map((line) => {
      const match = line.match(/^-\s+\*\*(.+?):\*\*\s+(.+)$/);
      const markdownBody = match?.[2] || '';
      const links = [...markdownBody.matchAll(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g)]
        .map(([, label, url]) => ({ label, url }));
      const summary = markdownBody
        .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '$1')
        .replace(/\*\*/g, '')
        .trim();
      const unavailableNote = links.some((link) => link.url.includes('steamcommunity.com'))
        ? ' The referenced Steam Community clip is marked removed as of 23 November 2026; use an approved local still or clip instead.'
        : '';
      return { title: match?.[1] || 'Source note', summary: `${summary}${unavailableNote}`, links };
    });
}

const supplementalSources = [
  {
    title: 'Cursors-4U · GTA VI Night Drive cursor set',
    summary: 'Cursor artwork by Cursors-4U, licensed under CC BY 4.0. Adapted by resizing and extracting frames for browser-compatible cursors.',
    links: [
      { label: 'Cursors-4U', url: 'https://www.cursors-4u.com/' },
      { label: 'CC BY 4.0 license', url: 'https://creativecommons.org/licenses/by/4.0/' }
    ]
  },
  {
    title: 'Newzoo \u00b7 2025 global games revenue',
    summary: 'Newzoo estimate of global spending on games in 2025.',
    links: [{ label: 'Newzoo 2025 global revenue', url: 'https://newzoo.com/articles/global-games-market-2025' }]
  },
  {
    title: 'Omdia \u00b7 gaming accessories',
    summary: '2025 forecast for worldwide gaming peripherals and accessories, including monitors; excludes other hardware.',
    links: [{ label: 'Omdia accessories forecast', url: 'https://omdia.tech.informa.com/pr/2025/sep/games-peripherals-and-accessories-will-be-a-$20-billion-market-in-2025' }]
  },
  {
    title: 'SteamDB \u00b7 PUBG player peak',
    summary: 'PUBG concurrent player peak on Steam on 13 January 2018.',
    links: [{ label: 'PUBG Steam charts', url: 'https://steamdb.info/app/578080/charts/' }]
  },
  {
    title: 'Esports Charts · 2025 Worlds',
    summary: 'Viewership for the 2025 League of Legends World Championship final; excludes Chinese streaming platforms.',
    links: [{ label: '2025 Worlds viewership', url: 'https://escharts.com/news/most-viewed-esports-events-2025' }]
  },
  {
    title: 'Ubisoft Toronto · performance-capture studio',
    summary: 'Official studio page describing its 88-camera motion-capture system.',
    links: [{ label: 'Ubisoft Toronto studio', url: 'https://toronto.ubisoft.com/performance-capture-studio/' }]
  },
  {
    title: 'Rockstar · Max Payne 3 production',
    summary: 'Official behind-the-scenes material about the game’s voice, scanning, and performance-capture production.',
    links: [{ label: 'Rockstar production feature', url: 'https://www.rockstargames.com/newswire/article/75o94113177534/from-nyc-to-so-paulo-behind-the-scenes-of-max-payne-3s-voiceover.html' }]
  }
];

const sourceSlides = parseScript(script);
if (sourceSlides.length !== 12) {
  throw new Error(`Expected 11 numbered slides and one unnumbered moment; parsed ${sourceSlides.length}.`);
}
const sourceNotes = [...parseSources(script), ...supplementalSources];
const slides = sourceSlides.map((sourceSlide) => {
  const design = slideContent[sourceSlide.id];
  if (!design) throw new Error(`Audience design is missing for ${sourceSlide.id}: ${sourceSlide.title}`);
  const citationTitles = sourceAssignments[sourceSlide.id] || [];
  return {
    ...sourceSlide,
    ...design,
    title: sourceSlide.title,
    notes: sourceSlide.notes,
    citations: citationTitles.map((title) => sourceNotes.find((entry) => entry.title === title)).filter(Boolean),
    creditLinks: citationTitles
      .map((title) => sourceNotes.find((entry) => entry.title === title))
      .filter(Boolean)
      .flatMap((entry) => entry.links)
      .filter((link) => !link.url.includes('steamcommunity.com'))
  };
});

// Insert the new category slide while keeping source IDs tied to the script.
const cameraIndex = slides.findIndex((slide) => slide.id === '05');
if (cameraIndex < 0) throw new Error('Camera placement slide is missing.');
for (const slide of slides) {
  if (slide.number && Number(slide.number) >= 6) slide.number = String(Number(slide.number) + 1).padStart(2, '0');
}
slides.splice(cameraIndex + 1, 0, { id: 'game-objectives', number: '06', ...slideContent['game-objectives'], citations: [], creditLinks: [] });
slides.push({ id: 'closing', number: '14', title: 'THE GAME ENDS.\nTHE FEELING STAYS.', body: ['Games are always communicating with the player, guiding them toward what comes next and shaping a story they carry with them.'], visual: { type: 'closing' }, citations: [], creditLinks: [] });

// The mood moment closes Chapter 01; Chapter 02 begins with slide 08.
slides.forEach((slide, index) => {
  if (slide.id === 'closing') {
    slide.chapter = 'THE END';
    slide.section = 'THE END';
    return;
  }
  const psychologyChapter = index >= 7;
  slide.chapter = psychologyChapter ? 'PSYCHOLOGY AT PLAY' : 'ALTERNATE WORLDS';
  slide.section = psychologyChapter ? 'CHAPTER 02 - PSYCHOLOGY AT PLAY' : 'CHAPTER 01 - ALTERNATE WORLDS';
});

await rm(output, { recursive: true, force: true });
await mkdir(path.join(output, 'vendor'), { recursive: true });
const skipFinderMetadata = (source) => path.basename(source) !== '.DS_Store';
await cp(path.join(root, 'fonts'), path.join(output, 'fonts'), { recursive: true, filter: skipFinderMetadata });
const sourceVideoDirs = new Set(['clips', 'library', 'optimized'].map((name) => path.resolve(root, 'assets', 'video', name)));
const losslessWebpSources = new Set([
  'assets/images/backgrounds/bodycam-illustrated-v2.png',
  'assets/images/effort/build-v2.png',
  'assets/images/effort/imagine-v2.png',
  'assets/images/effort/performance-v2.png',
  'assets/images/effort/test-v2.png'
].map((asset) => path.resolve(root, asset)));
// Keep the original PNGs in the source tree, but ship only their pixel-identical WebP copies.
const sourceOnlyAssets = new Set([
  ...losslessWebpSources,
  'assets/images/backgrounds/bodycam-illustrated.png',
  'assets/images/backgrounds/end-screen-valorant.png',
  'assets/images/og.png',
  'assets/images/covers/METRO 2039.jpg',
  'assets/video/optimized/bodycam.mp4'
].map((asset) => path.resolve(root, asset)));
// Unreferenced image drafts and the full Bodycam source copy stay out of the production bundle.
const runtimeAsset = (source) => skipFinderMetadata(source)
  && !sourceVideoDirs.has(path.resolve(source))
  && !sourceOnlyAssets.has(path.resolve(source));
await cp(path.join(root, 'assets'), path.join(output, 'assets'), { recursive: true, filter: runtimeAsset });
// Validate every statically referenced runtime asset, including Git LFS pointers.
const assetText = [await readFile(path.join(root, 'index.html'), 'utf8'),
  await readFile(path.join(root, 'styles.css'), 'utf8'),
  await readFile(path.join(root, 'app.js'), 'utf8'), JSON.stringify(slides)].join('\n');
const assetPaths = [...new Set([...assetText.matchAll(/\.\/assets\/[^"'`\s?#)]+(?: [^"'`\s?#)]+)*/g)]
  .map((match) => match[0]).filter((name) => !name.includes('${')))];
for (const asset of assetPaths) {
  const file = path.join(output, asset.slice(2));
  let handle;
  try {
    handle = await open(file, 'r');
    const header = Buffer.alloc(80);
    const { bytesRead } = await handle.read(header, 0, header.length, 0);
    if (header.subarray(0, bytesRead).toString('utf8').startsWith('version https://git-lfs.github.com/spec/')) {
      throw new Error('Git LFS pointer found instead of the media file. Run git lfs pull.');
    }
  } catch (error) {
    throw new Error(`Invalid runtime asset ${asset}: ${error.message}`);
  } finally { await handle?.close(); }
}
// A content-derived query changes when a clip changes, even behind a long-lived cache.
const videoVersions = new Map();
for (const asset of assetPaths.filter((name) => name.startsWith('./assets/video/presentation/'))) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path.join(output, asset.slice(2)))) hash.update(chunk);
  videoVersions.set(asset, hash.digest('hex').slice(0, 12));
}
function versionVideos(text) {
  return text.replace(/\.\/assets\/video\/presentation\/[^"'`\s?#)]+(?: [^"'`\s?#)]+)*/g,
    (asset) => videoVersions.has(asset) ? `${asset}?v=${videoVersions.get(asset)}` : asset);
}
for (const file of ['styles.css', 'app.js']) {
  const content = await readFile(path.join(root, file), 'utf8');
  await writeFile(path.join(output, file), versionVideos(content));
}
await cp(path.join(root, 'node_modules/gsap/dist/gsap.min.js'), path.join(output, 'vendor/gsap.min.js'));
try {
  await cp(path.join(root, 'media'), path.join(output, 'media'), { recursive: true, filter: skipFinderMetadata });
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
const deckBundle = `window.BTG_SLIDES = ${JSON.stringify(slides)};\nwindow.BTG_SOURCES = ${JSON.stringify(sourceNotes)};\n`;
await writeFile(path.join(output, 'deck.js'), versionVideos(deckBundle));
let html = versionVideos(await readFile(path.join(root, 'index.html'), 'utf8'));
for (const file of ['styles.css', 'app.js', 'deck.js', 'vendor/gsap.min.js']) {
  const hash = createHash('sha256').update(await readFile(path.join(output, file))).digest('hex').slice(0, 12);
  html = html.replace(new RegExp(`(\\./${file.replace('.', '\\.')})(?:\\?v=[^"']*)?`), `$1?v=${hash}`);
}
await writeFile(path.join(output, 'index.html'), html);
console.log(`Static experience built with ${slides.length} ordered moments and ${sourceNotes.length} source notes.`);

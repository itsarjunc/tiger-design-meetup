// Create browser-friendly copies without altering the original source clips.
// Usage: node scripts/optimize-videos.mjs (FFMPEG and BTG_VIDEO_ENCODER are optional).
import { mkdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'assets/video/optimized');
const ffmpeg = process.env.FFMPEG || 'ffmpeg';
const encoder = process.env.BTG_VIDEO_ENCODER || 'libx264';
const clips = [
  'clips/super-mario-bros-intro.mp4', 'clips/gta6-intro.mp4',
  'clips/gta6-gameplay.mp4', 'clips/legends.mp4', 'clips/favorite-game.mp4',
  'clips/gta6-promo.mp4', 'clips/cs2-champ.mp4', 'clips/ac-shadows-3rd person.mp4',
  'clips/side-view.mp4', 'clips/top-down.mp4', 'clips/fps-game.mp4', 'clips/fp-game.mp4', 'clips/racing-game.mp4', 'clips/sports.mp4',
  'clips/tempest-rising-strategy.mp4', 'clips/dead-space-env.mp4',
  'clips/pragmata.mp4', 'clips/bf3-jet.mp4', 'clips/spider-man-2-controls-tutorials.mp4',
  'library/dead-space-2-exploding-baby.mp4',
  'clips/alien.mp4', 'clips/last of us.mp4', 'clips/A PLAGUE TALE INNOCENCE.mp4'
];
const sackboy = 'clips/Uptown Funk - Sackboy： A Big Adventure (Perfectly Synced).mp4';
// These originals already use H.264. Relocate their metadata without re-encoding.
const copyClips = new Set([
  'clips/legends.mp4', 'clips/favorite-game.mp4',
  'clips/gta6-promo.mp4', 'clips/cs2-champ.mp4',
  'library/dead-space-2-exploding-baby.mp4', 'clips/alien.mp4', sackboy
]);
const only = new Set(process.argv.slice(2).filter((arg) => arg.startsWith('--only=')).map((arg) => arg.slice(7)));
for (const clip of only) if (![...clips, sackboy].includes(clip)) throw new Error(`Unknown clip: ${clip}`);
await mkdir(output, { recursive: true });
for (const clip of [...clips, sackboy]) {
  if (only.size && !only.has(clip)) continue;
  if (process.argv.includes('--copy-only') && !copyClips.has(clip)) continue;
  const src = path.join(root, 'assets/video', clip);
  const filename = clip === 'clips/alien.mp4' ? 'alien-save-station.mp4'
    : clip === 'clips/last of us.mp4' ? 'last-of-us-giraffes.mp4'
    : clip === 'clips/A PLAGUE TALE INNOCENCE.mp4' ? 'plague-tale-torch-rats.mp4'
    : clip === 'clips/tempest-rising-strategy.mp4' ? 'tempest-rising-strategy-v2.mp4'
    : clip === 'clips/gta6-intro.mp4' ? 'gta6-intro-v3.mp4' : path.basename(clip);
  const dest = path.join(output, filename);
  console.log(`Optimizing ${clip}`);
  const videoOptions = copyClips.has(clip)
    ? ['-c', 'copy']
    : [
        '-c:v', encoder,
        ...(encoder === 'h264_nvenc' ? ['-preset', 'p5', '-rc', 'vbr', '-cq', '19', '-b:v', '0'] : ['-preset', 'fast', '-crf', '19']),
        '-maxrate', '12M', '-bufsize', '24M', '-c:a', 'aac', '-b:a', '160k'
      ];
  const hardwareDecode = !copyClips.has(clip) && encoder === 'h264_nvenc' ? ['-hwaccel', 'cuda', '-hwaccel_output_format', 'cuda'] : [];
  const result = spawnSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...hardwareDecode, '-i', src,
    '-map', '0:v:0', '-map', '0:a:0?', ...videoOptions, '-movflags', '+faststart', dest], { stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`Could not optimize ${clip}: ${result.error || result.status}`);
}

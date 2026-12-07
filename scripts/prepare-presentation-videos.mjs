// Generate streaming-friendly presentation copies without changing the source media.
// FFMPEG=/path/to/ffmpeg BTG_VIDEO_ENCODER=h264_videotoolbox node scripts/prepare-presentation-videos.mjs
import { mkdir, rename, rm, stat } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = [
  'super-mario-bros-intro.mp4', 'gta6-intro-v3.mp4', 'gta6-gameplay.mp4', 'legends.mp4', 'cs2-champ.mp4',
  'fp-game.mp4', 'ac-shadows-3rd person.mp4', 'top-down.mp4', 'side-view.mp4',
  'fps-game.mp4', 'racing-game.mp4', 'sports.mp4', 'tempest-rising-strategy-v2.mp4',
  'sackboy-extended.mp4', 'metro.mp4', 'hugh-diana-interaction.mp4', 'bf3-jet.mp4',
  'spider-man-2-controls-tutorials.mp4', 'dead-space-2-exploding-baby.mp4', 'alien-save-station.mp4',
  'bodycam-trimmed.mp4', 'last-of-us-giraffes.mp4', 'plague-tale-torch-rats.mp4', 'end-quote-10-22.mp4'
];
const selected = new Set(process.argv.slice(2));
for (const name of selected) if (!files.includes(name) && name !== 'end-screen.mp4') throw new Error(`Unknown video: ${name}`);
const encoder = process.env.BTG_VIDEO_ENCODER || 'libx264';
const out = path.join(root, 'assets/video/presentation');
await mkdir(out, { recursive: true });
for (const name of [...files, 'end-screen.mp4']) {
  if (selected.size && !selected.has(name)) continue;
  const input = name === 'metro.mp4'
    ? path.join(root, 'assets/video/clips/METRO 2039 Extended Gameplay .mp4')
    : name === 'hugh-diana-interaction.mp4'
    ? path.join(root, 'assets/video/clips', name)
    : path.join(root, 'assets/video', name === 'end-screen.mp4' ? 'clips' : 'optimized', name);
  const output = path.join(out, name);
  const temporary = path.join(out, `.${name}.tmp.mp4`);
  const videoOptions = encoder === 'h264_videotoolbox'
    ? ['-c:v', encoder, '-b:v', '3500k', '-maxrate', '5M', '-bufsize', '10M']
    : ['-c:v', encoder, '-preset', 'veryfast', '-crf', '23', '-maxrate', '5M', '-bufsize', '10M'];
  console.log(`Encoding ${name}`);
  const result = spawnSync(process.env.FFMPEG || 'ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-y', '-i', input,
    '-map', '0:v:0', '-map', '0:a:0?', '-vf', "scale=w='min(1920,iw)':h='min(1080,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2,fps=fps=30:round=near",
    ...videoOptions, '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', temporary
  ], { stdio: 'inherit' });
  if (result.status !== 0) { await rm(temporary, { force: true }); throw new Error(`Encoding failed for ${name}: ${result.error || result.status}`); }
  if ((await stat(temporary)).size < 1024) throw new Error(`Output is unexpectedly small: ${name}`);
  await rename(temporary, output);
}

// Create browser-friendly copies without altering the original source clips.
// Entries in copyClips are remuxed losslessly by moving the MP4 metadata forward.
// Usage: node scripts/optimize-videos.mjs (FFMPEG and BTG_VIDEO_ENCODER are optional).
import { copyFile, mkdir, open, rename, rm, stat } from 'node:fs/promises';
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
  'clips/pragmata.mp4', 'clips/bf3-jet.mp4', 'clips/spider-man-2-controls-tutorials.mp4', 'clips/bodycam.mp4',
  'library/dead-space-2-exploding-baby.mp4',
  'clips/alien.mp4', 'clips/last of us.mp4', 'clips/A PLAGUE TALE INNOCENCE.mp4'
];
const sackboy = 'clips/Uptown Funk - Sackboy： A Big Adventure (Perfectly Synced).mp4';
// These originals already use H.264. Relocate their metadata without re-encoding.
const copyClips = new Set([
  'clips/legends.mp4', 'clips/favorite-game.mp4',
  'clips/gta6-promo.mp4', 'clips/cs2-champ.mp4',
  'library/dead-space-2-exploding-baby.mp4', 'clips/alien.mp4', 'clips/bodycam.mp4', sackboy
]);

const containerTypes = new Map([
  ['moov', 0], ['trak', 0], ['mdia', 0], ['minf', 0], ['stbl', 0],
  ['edts', 0], ['dinf', 0], ['udta', 0], ['mvex', 0], ['meta', 4]
]);

function parseBufferBox(buffer, position, end) {
  if (position + 8 > end) throw new Error('Truncated MP4 box header.');
  const size32 = buffer.readUInt32BE(position);
  const type = buffer.toString('ascii', position + 4, position + 8);
  let headerSize = 8;
  let boxSize = size32;
  if (size32 === 1) {
    if (position + 16 > end) throw new Error(`Truncated extended ${type} box header.`);
    const size64 = buffer.readBigUInt64BE(position + 8);
    if (size64 > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error(`${type} box is too large to process safely.`);
    boxSize = Number(size64);
    headerSize = 16;
  } else if (size32 === 0) {
    boxSize = end - position;
  }
  if (boxSize < headerSize || position + boxSize > end) throw new Error(`Invalid ${type} box size.`);
  return { type, position, size: boxSize, headerSize, end: position + boxSize };
}

function adjustChunkOffsets(moov, insertAt, oldMoovPosition, delta) {
  let changed = 0;
  function visit(start, end) {
    for (let position = start; position < end;) {
      const box = parseBufferBox(moov, position, end);
      if (box.type === 'stco' || box.type === 'co64') {
        const countPosition = position + box.headerSize + 4;
        if (countPosition + 4 > box.end) throw new Error(`Invalid ${box.type} table.`);
        const count = moov.readUInt32BE(countPosition);
        const entryPosition = countPosition + 4;
        const entrySize = box.type === 'stco' ? 4 : 8;
        if (entryPosition + count * entrySize > box.end) throw new Error(`Truncated ${box.type} table.`);
        for (let index = 0; index < count; index += 1) {
          const at = entryPosition + index * entrySize;
          if (box.type === 'stco') {
            const offset = moov.readUInt32BE(at);
            if (offset >= insertAt && offset < oldMoovPosition) {
              const movedOffset = offset + delta;
              if (movedOffset > 0xffffffff) throw new Error('A chunk offset needs a co64 table; refusing an unsafe rewrite.');
              moov.writeUInt32BE(movedOffset, at);
              changed += 1;
            }
          } else {
            const offset = moov.readBigUInt64BE(at);
            if (offset >= BigInt(insertAt) && offset < BigInt(oldMoovPosition)) {
              moov.writeBigUInt64BE(offset + BigInt(delta), at);
              changed += 1;
            }
          }
        }
      } else if (containerTypes.has(box.type)) {
        const childStart = position + box.headerSize + containerTypes.get(box.type);
        visit(childStart, box.end);
      }
      position = box.end;
    }
  }
  visit(0, moov.length);
  return changed;
}

async function readTopLevelBoxes(handle, fileSize) {
  const boxes = [];
  for (let position = 0; position < fileSize;) {
    const header = Buffer.alloc(16);
    const { bytesRead } = await handle.read(header, 0, 8, position);
    if (bytesRead !== 8) throw new Error('Truncated MP4 top-level box.');
    const size32 = header.readUInt32BE(0);
    const type = header.toString('ascii', 4, 8);
    let headerSize = 8;
    let boxSize = size32;
    if (size32 === 1) {
      const extended = await handle.read(header, 8, 8, position + 8);
      if (extended.bytesRead !== 8) throw new Error(`Truncated extended ${type} box header.`);
      const size64 = header.readBigUInt64BE(8);
      if (size64 > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error(`${type} box is too large to process safely.`);
      boxSize = Number(size64);
      headerSize = 16;
    } else if (size32 === 0) {
      boxSize = fileSize - position;
    }
    if (boxSize < headerSize || position + boxSize > fileSize) throw new Error(`Invalid ${type} box size.`);
    boxes.push({ type, position, size: boxSize, end: position + boxSize });
    position += boxSize;
  }
  return boxes;
}

async function copyRange(source, destination, start, end, destinationStart) {
  const buffer = Buffer.allocUnsafe(1024 * 1024);
  let sourcePosition = start;
  let destinationPosition = destinationStart;
  while (sourcePosition < end) {
    const length = Math.min(buffer.length, end - sourcePosition);
    const { bytesRead } = await source.read(buffer, 0, length, sourcePosition);
    if (bytesRead === 0) throw new Error('Unexpected end of MP4 while copying media data.');
    let written = 0;
    while (written < bytesRead) {
      const result = await destination.write(buffer, written, bytesRead - written, destinationPosition + written);
      if (result.bytesWritten === 0) throw new Error('Could not write the MP4 output.');
      written += result.bytesWritten;
    }
    sourcePosition += bytesRead;
    destinationPosition += bytesRead;
  }
  return destinationPosition;
}

async function fastStartCopy(sourcePath, destinationPath) {
  const source = await open(sourcePath, 'r');
  const fileSize = (await stat(sourcePath)).size;
  let destination;
  let temporaryPath;
  let sourceClosed = false;
  try {
    const boxes = await readTopLevelBoxes(source, fileSize);
    const moovBox = boxes.find((box) => box.type === 'moov');
    const mdatBox = boxes.find((box) => box.type === 'mdat');
    const ftypBox = boxes.find((box) => box.type === 'ftyp');
    if (!moovBox || !mdatBox || !ftypBox) throw new Error('Expected ftyp, moov, and mdat boxes in an MP4.');
    if (moovBox.position < mdatBox.position) {
      await source.close();
      sourceClosed = true;
      return copyFile(sourcePath, destinationPath);
    }

    const insertAt = ftypBox.end;
    const moov = Buffer.allocUnsafe(moovBox.size);
    const { bytesRead } = await source.read(moov, 0, moov.length, moovBox.position);
    if (bytesRead !== moov.length) throw new Error('Could not read the MP4 metadata box.');
    const changedOffsets = adjustChunkOffsets(moov, insertAt, moovBox.position, moovBox.size);
    if (changedOffsets === 0) throw new Error('No chunk offsets found; refusing to move MP4 metadata without a safe offset update.');

    temporaryPath = `${destinationPath}.tmp-${process.pid}`;
    await rm(temporaryPath, { force: true });
    destination = await open(temporaryPath, 'w');
    let outputPosition = await copyRange(source, destination, 0, insertAt, 0);
    let written = 0;
    while (written < moov.length) {
      const result = await destination.write(moov, written, moov.length - written, outputPosition + written);
      if (result.bytesWritten === 0) throw new Error('Could not write the MP4 metadata box.');
      written += result.bytesWritten;
    }
    outputPosition += moov.length;
    outputPosition = await copyRange(source, destination, insertAt, moovBox.position, outputPosition);
    outputPosition = await copyRange(source, destination, moovBox.end, fileSize, outputPosition);
    if (outputPosition !== fileSize) throw new Error('Fast-start rewrite changed the MP4 file length unexpectedly.');
    await destination.sync();
    await destination.close();
    destination = undefined;
    await source.close();
    sourceClosed = true;
    await rename(temporaryPath, destinationPath);
    return changedOffsets;
  } catch (error) {
    if (destination) await destination.close();
    if (temporaryPath) await rm(temporaryPath, { force: true });
    if (!sourceClosed) await source.close();
    throw error;
  }
}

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
  if (copyClips.has(clip)) {
    const result = await fastStartCopy(src, dest);
    console.log(typeof result === 'number' ? `Moved MP4 metadata forward; updated ${result} chunk offsets.` : 'Copied without re-encoding.');
    continue;
  }
  const videoOptions = [
    '-c:v', encoder,
    ...(encoder === 'h264_nvenc' ? ['-preset', 'p5', '-rc', 'vbr', '-cq', '19', '-b:v', '0'] : ['-preset', 'fast', '-crf', '19']),
    '-maxrate', '12M', '-bufsize', '24M', '-c:a', 'aac', '-b:a', '160k'
  ];
  const hardwareDecode = encoder === 'h264_nvenc' ? ['-hwaccel', 'cuda', '-hwaccel_output_format', 'cuda'] : [];
  const result = spawnSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...hardwareDecode, '-i', src,
    '-map', '0:v:0', '-map', '0:a:0?', ...videoOptions, '-movflags', '+faststart', dest], { stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`Could not optimize ${clip}: ${result.error || result.status}`);
}

// Check the files and byte-range behavior of the actual deployed static site.
// Usage: node scripts/check-deployment.mjs https://your-host.example/
const base = new URL(process.argv[2] || 'http://127.0.0.1:4173/');
const failures = [];
async function get(relative, options) {
  const url = new URL(relative, base);
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(20000), ...options });
    return { response, url };
  } catch (error) { failures.push(`${url}: ${error.message}`); return {}; }
}
const page = await get('./');
if (!page.response?.ok) throw new Error(`Could not load the presentation: ${page.response?.status || 'network error'}`);
const html = await page.response.text();
const core = [...html.matchAll(/(?:src|href)="(\.\/(?:vendor\/gsap\.min\.js|app\.js|deck\.js|styles\.css)[^"]*)"/g)].map((match) => match[1]);
if (core.length !== 4) failures.push(`Expected four local app files, found ${core.length}.`);
let sources = html;
for (const file of core) {
  const { response, url } = await get(file);
  if (!response?.ok) { failures.push(`${url || file}: HTTP ${response?.status || 'network error'}`); continue; }
  const body = await response.text();
  if (body.startsWith('version https://git-lfs.github.com/spec/')) failures.push(`${url}: unresolved Git LFS pointer`);
  sources += `\n${body}`;
}
const videos = [...new Set([...sources.matchAll(/\.\/assets\/video\/(?:presentation|optimized|clips)\/[^"'`\s#)]+(?: [^"'`\s#)]+)*/g)].map((match) => match[0]))];
if (!videos.length) failures.push('No local MP4 video URLs found in the deployed app.');
for (let i = 0; i < videos.length; i += 4) {
  await Promise.all(videos.slice(i, i + 4).map(async (file) => {
    const { response, url } = await get(file, { headers: { Range: 'bytes=0-1023' } });
    if (!response) return;
    if (response.status !== 206) {
      failures.push(`${url}: byte ranges are not working (HTTP ${response.status}).`);
      await response.body?.cancel();
      return;
    }
    const data = new Uint8Array(await response.arrayBuffer());
    const header = new TextDecoder().decode(data);
    if (response.status !== 206 || !/^bytes 0-\d+\/\d+$/i.test(response.headers.get('content-range') || '')) failures.push(`${url}: byte ranges are not working (HTTP ${response.status}).`);
    if (!(response.headers.get('content-type') || '').toLowerCase().includes('video/mp4')) failures.push(`${url}: expected video/mp4 content type.`);
    if (!header.includes('ftyp')) failures.push(`${url}: response does not look like an MP4 (possibly an LFS pointer or error page).`);
  }));
}
if (failures.length) {
  console.error(`Deployment check failed:\n- ${failures.join('\n- ')}`);
  process.exitCode = 1;
} else console.log(`Deployment check passed: app files and byte ranges for ${videos.length} videos.`);

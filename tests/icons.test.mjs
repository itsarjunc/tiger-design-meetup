import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const source = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const sprite = readFileSync(new URL('../assets/icons/material-icons.svg', import.meta.url), 'utf8');
const symbols = new Map([...html.matchAll(/<symbol id="icon-([^"]+)" viewBox="([^"]+)">([\s\S]*?)<\/symbol>/g)]
  .map(([, id, viewBox, content]) => [id, { viewBox, content }]));

test('inline icon symbols match the bundled source and have unique IDs', () => {
  const canonical = [...sprite.matchAll(/<symbol id="([^"]+)" viewBox="([^"]+)">([\s\S]*?)<\/symbol>/g)];
  assert.ok(canonical.length > 0);
  assert.equal(symbols.size, canonical.length);
  for (const [, id, viewBox, content] of canonical) {
    assert.deepEqual(symbols.get(id), { viewBox, content }, `icon ${id} should match the source sprite`);
    assert.equal([...html.matchAll(new RegExp(`id="icon-${id}"`, 'g'))].length, 1, `${id} must occur once`);
  }
});

test('static and dynamically selected icons all resolve to inline symbols', () => {
  const names = new Set([...html.matchAll(/<use\b[^>]*href="#icon-([^"]+)"/g)].map((match) => match[1]));
  for (const match of source.matchAll(/makeMaterialIcon\('([^']+)'/g)) names.add(match[1]);
  for (const match of source.matchAll(/icon:\s*'([^']+)'/g)) names.add(match[1]);
  for (const match of source.matchAll(/`#icon-\$\{([^}]+)\}`/g)) {
    for (const literal of match[1].matchAll(/'([^']+)'/g)) names.add(literal[1]);
  }
  // Fullscreen names are selected in a separate expression before assigning the icon.
  for (const name of ['fullscreen', 'fullscreen_exit']) names.add(name);
  assert.ok(names.has('play_arrow'));
  for (const name of names) assert.ok(symbols.has(name), `missing icon symbol: ${name}`);
  assert.doesNotMatch(html + source, /assets\/icons\/material-icons\.svg#/);
  const icons = [...html.matchAll(/<svg\b([^>]*class="[^"]*\bmaterial-icon\b[^"]*"[^>]*)>/g)];
  assert.ok(icons.length > 0);
  for (const [, attrs] of icons) assert.match(attrs, /viewBox="0 0 24 24"/);
});

test('created icons use a 24 by 24 view box and a local symbol', () => {
  const start = source.indexOf('  function makeMaterialIcon(');
  const end = source.indexOf('  function makeLink(', start);
  assert.ok(start >= 0 && end > start);
  const document = { createElementNS(namespace, tag) {
    assert.equal(namespace, 'http://www.w3.org/2000/svg');
    return { tag, attributes: {}, children: [], setAttribute(key, value) { this.attributes[key] = value; }, append(child) { this.children.push(child); } };
  } };
  const context = { document };
  runInNewContext(`${source.slice(start, end)}\nglobalThis.makeIcon = makeMaterialIcon;`, context);
  const icon = context.makeIcon('play_arrow');
  assert.equal(icon.attributes.viewBox, '0 0 24 24');
  assert.equal(icon.attributes['aria-hidden'], 'true');
  assert.equal(icon.children[0].attributes.href, '#icon-play_arrow');
});

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { PAGES_BASE } from './pages-base.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const videoRel = 'demos/mycelium-capability-demos-1080p60.mp4';
const videoPath = path.join(root, videoRel);
const hubSource = fs.readFileSync(path.join(root, 'scripts/build-pages-site.mjs'), 'utf8');
const css = fs.readFileSync(path.join(root, 'shared/b3a/b3a.css'), 'utf8');

test('walkthrough MP4 is present in the repository', () => {
  assert.equal(fs.existsSync(videoPath), true);
  assert.equal(fs.statSync(videoPath).size > 1_000_000, true);
});

test('Pages build copies the walkthrough video under the repo base path', () => {
  assert.equal(PAGES_BASE, '/NCEM-Capability-Demos');
  assert.match(hubSource, /demos\/mycelium-capability-demos-1080p60\.mp4/);
  assert.match(hubSource, /copyFileSync/);
  assert.match(hubSource, /\$\{PAGES_BASE\}\/demos\/mycelium-capability-demos-1080p60\.mp4/);
});

test('hub walkthrough is a local keyboard-accessible video card', () => {
  assert.match(hubSource, /<video/);
  assert.match(hubSource, /\bcontrols\b/);
  assert.match(hubSource, /preload="metadata"/);
  assert.match(hubSource, /playsinline/);
  assert.match(hubSource, /aria-describedby="walkthrough-alt"/);
  assert.doesNotMatch(hubSource, /\bautoplay\b/i);
  assert.doesNotMatch(hubSource, /<(?:script|link|img|video|source)[^>]+(?:src|href)=["']https?:\/\//i);
  assert.match(hubSource, /class="walkthrough-player"/);
  assert.match(css, /\.walkthrough\s*\{/);
  assert.match(css, /\.walkthrough-player:focus-within/);
});

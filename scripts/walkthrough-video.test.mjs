import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { PAGES_BASE } from './pages-base.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const videoRel = 'demos/mycelium-capability-demos-1080p60.mp4';
const videoPath = path.join(root, videoRel);
const posterPath = path.join(root, 'demos/walkthrough-poster.png');
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
const hubSource = fs.readFileSync(path.join(root, 'scripts/build-pages-site.mjs'), 'utf8');
const css = fs.readFileSync(path.join(root, 'shared/b3a/b3a.css'), 'utf8');

test('walkthrough MP4 is present in the repository', () => {
  assert.equal(fs.existsSync(videoPath), true);
  assert.equal(fs.statSync(videoPath).size > 1_000_000, true);
});

test('walkthrough poster is a 16:9 PNG in the repository', () => {
  assert.equal(fs.existsSync(posterPath), true);
  const png = fs.readFileSync(posterPath);
  assert.equal(png.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), true);
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  assert.equal(width, 1920);
  assert.equal(height, 1080);
});

test('README Quick start leads with the live site and a linked poster', () => {
  const quickStart = readme.split('## Quick start')[1];
  const videoSection = readme.split('## Demo Walkthrough Video')[1];
  assert.ok(quickStart);
  assert.ok(videoSection);
  assert.equal(readme.indexOf('## Quick start') < readme.indexOf('## Demo Walkthrough Video'), true);
  assert.match(quickStart, /https:\/\/mycelium-research-lab\.github\.io\/NCEM-Capability-Demos\//);
  assert.match(quickStart, /\/NCEM-Capability-Demos\/01\//);
  assert.match(quickStart, /\/NCEM-Capability-Demos\/02\//);
  assert.match(quickStart, /\/NCEM-Capability-Demos\/03\//);
  assert.match(quickStart, /\/NCEM-Capability-Demos\/04\//);
  assert.match(quickStart, /\/NCEM-Capability-Demos\/05\//);
  assert.match(quickStart, /\/demos\/mycelium-capability-demos-1080p60\.mp4/);
  assert.doesNotMatch(readme, /npm start/);
  assert.doesNotMatch(readme, /docker compose/);
  assert.match(
    videoSection,
    /\[!\[.*\]\(demos\/walkthrough-poster\.png\)\]\(https:\/\/mycelium-research-lab\.github\.io\/NCEM-Capability-Demos\/demos\/mycelium-capability-demos-1080p60\.mp4\)/
  );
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

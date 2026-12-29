import test from 'node:test';
import assert from 'node:assert/strict';
import cfg from '../site.config.mjs';
import { buildContent, slugify } from '../scripts/content.mjs';
import { followPoint, trace } from '../src/pursuit.js';

const html = (page) => page.parts.map((p) => p.html ?? '').join('');
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not ${b}`);
const small = { top: [['a', 'a', 'A', 'A', 'a']], guide: { label: 'G', pages: [['b', 'b', 'B', 'B', 'b']] }, after: [] };
const from = (files, config = small) => buildContent(config, (f) => files[f]);

test('the real pages build: every configured page exists and every link resolves', () => {
  const { pages, problems } = buildContent(cfg);
  assert.equal(pages.length, cfg.top.length + cfg.guide.pages.length + cfg.after.length);
  assert.deepEqual(problems, []);
  assert.deepEqual(pages.map((p) => p.slug).slice(0, 3), ['index', 'prerequisites', 'installation']);
});
test('the follow-point figure appears on the "following a path" page only', () => {
  const { pages } = buildContent(cfg);
  assert.deepEqual(pages.filter((p) => p.parts.some((x) => x.type === 'sim')).map((p) => p.slug), ['following-a-path']);
});
test('a missing page file, a broken page link and a broken anchor are reported', () => {
  assert.match(from({ a: 'x' }).problems[0], /missing page file/);
  assert.equal(from({ a: '[x](nope.html)', b: 'y' }).problems.length, 1);
  assert.equal(from({ a: '[x](b.html#nowhere)', b: '## Real\n' }).problems.length, 1);
  assert.deepEqual(from({ a: '[x](b.html#real)', b: '## Real\n' }).problems, []);
  assert.equal(from({ a: '[x](#missing)', b: 'y' }).problems.length, 1);
  assert.deepEqual(from({ a: '## Here\n\n[x](#here)', b: 'y' }).problems, []);
});
test('two pages with one address fail the build', () => {
  const twin = { ...small, guide: { label: 'G', pages: [['b', 'a', 'B', 'B', 'b']] } };
  assert.match(from({ a: 'x', b: 'y' }, twin).problems[0], /two pages are named a\.html/);
});
test('anchors match GitHub', () => {
  assert.equal(slugify('Option B: two dead wheels + Control Hub IMU'), 'option-b-two-dead-wheels--control-hub-imu');
  assert.equal(slugify('How `goTo` and the pursuit work'), 'how-goto-and-the-pursuit-work');
});
test('unsafe links are reported and raw HTML is escaped', () => {
  const { pages, problems } = from({ a: '[b](javascript:alert(1)) <img src=x onerror=alert(1)>\n\n<script>alert(1)</script>\n', b: 'y' });
  assert.equal(problems.length, 1);
  assert.doesNotMatch(html(pages[0]), /<script|<img|href="javascript/);
});
test('blockquote text is searchable', () => {
  const { search } = from({ a: '> units are millimetres\n', b: 'y' });
  assert.ok(search.some((s) => /millimetres/.test(s.t)));
});
test('descriptions keep short prose intact, skip code, and h2 headings populate toc', () => {
  const { pages, problems } = from({
    a: 'Install with Gradle in Android Studio.\n\n```java\nint x = 1;\n```\n\n## First\n\nSee [ext](https://example.com/doc.html#top).\n\n## Second\n\nHi.\n',
    b: 'y',
  });
  assert.deepEqual(problems, []);
  assert.equal(pages[0].description, 'Install with Gradle in Android Studio.');
  assert.deepEqual(pages[0].toc.map((t) => t.id), ['first', 'second']);
});
test('follow point: targetR + targetT * d past the closest point', () => {
  const { p, f, d } = followPoint({ x: 200, y: 50 }, { x: 0, y: 0 }, { x: 1000, y: 0 }, { targetR: 100, targetT: 2 });
  near(p.x, 200); near(d, 50); near(f.x, 400); near(f.y, 0);
});
test('follow point: d is the distance to the line, also beside or behind the segment', () => {
  const a = { x: 0, y: 0 }, b = { x: 1000, y: 0 };
  const behind = followPoint({ x: -100, y: 0 }, a, b, { targetR: 100, targetT: 2 });
  near(behind.d, 0); near(behind.f.x, 0);
  near(followPoint({ x: 1200, y: 30 }, a, b, { targetR: 100, targetT: 2 }).d, 30);
});
test('follow point: aims at B near it, and when F would pass it', () => {
  const a = { x: 0, y: 0 }, b = { x: 1000, y: 0 };
  assert.deepEqual(followPoint({ x: 950, y: 0 }, a, b, { targetR: 100, targetT: 0 }).f, b);
  assert.deepEqual(followPoint({ x: 500, y: 300 }, a, b, { targetR: 100, targetT: 2 }).f, b);
});
test('the simulated robot finishes at every slider setting', () => {
  for (let targetR = 60; targetR <= 700; targetR += 80) {
    for (let targetT = 0; targetT <= 5; targetT += 1) {
      assert.ok(trace({ targetR, targetT }).at(-1).done, `stuck at ${targetR}, ${targetT}`);
    }
  }
});

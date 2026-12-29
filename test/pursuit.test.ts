import assert from 'node:assert/strict';
import test from 'node:test';
import {followPoint, trace} from '../src/components/PursuitSim/pursuit.ts';

const a = {x: 0, y: 0};
const b = {x: 1000, y: 0};
const near = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} is not ${expected}`);

test('F lies targetR + targetT * d past the closest point', () => {
  const {p, f, d} = followPoint({x: 200, y: 50}, a, b, {targetR: 100, targetT: 2});
  near(p.x, 200);
  near(d, 50);
  near(f.x, 400);
  near(f.y, 0);
});
test('d is the distance to the line, also behind or past the segment', () => {
  const behind = followPoint({x: -100, y: 0}, a, b, {targetR: 100, targetT: 2});
  near(behind.d, 0);
  near(behind.f.x, 0);
  near(followPoint({x: 1200, y: 30}, a, b, {targetR: 100, targetT: 2}).d, 30);
});
test('aims at B near it, and when F would pass it', () => {
  assert.deepEqual(followPoint({x: 950, y: 0}, a, b, {targetR: 100, targetT: 0}).f, b);
  assert.deepEqual(followPoint({x: 500, y: 300}, a, b, {targetR: 100, targetT: 2}).f, b);
});
test('the simulated robot finishes at every slider setting', () => {
  for (let targetR = 60; targetR <= 700; targetR += 80) {
    for (let targetT = 0; targetT <= 5; targetT += 1) {
      assert.ok(trace({targetR, targetT}).at(-1)!.done, `stuck at ${targetR}, ${targetT}`);
    }
  }
});

// The follow-point rule from the README ("What the robot does every 10 ms"), in millimetres.
export interface Vec { x: number; y: number }
export interface Tuning { targetR: number; targetT: number }
export interface Robot extends Vec { vx: number; vy: number; leg: number; done?: boolean }

const dist = (a: Vec, b: Vec) => Math.hypot(b.x - a.x, b.y - a.y);

/** Where the robot R steers on the segment A to B. Returns P (closest point), d (distance to it) and F. */
export function followPoint(r: Vec, a: Vec, b: Vec, { targetR, targetT }: Tuning): { p: Vec; f: Vec; d: number } {
  const length = dist(a, b);
  if (length === 0) return { p: { ...b }, f: { ...b }, d: dist(r, b) };
  const ux = (b.x - a.x) / length, uy = (b.y - a.y) / length;
  // P is the closest point on the whole line through A and B, as in the README, so d is the distance to the line.
  const along = (r.x - a.x) * ux + (r.y - a.y) * uy;
  const p = { x: a.x + ux * along, y: a.y + uy * along };
  const d = dist(r, p);
  const ahead = along + targetR + targetT * d;
  const f = dist(r, b) < targetR || ahead >= length ? { ...b } : { x: a.x + ux * ahead, y: a.y + uy * ahead };
  return { p, f, d };
}

export const START: Robot = { x: 250, y: 900, vx: 0, vy: 0, leg: 1 };
export const PATH: Vec[] = [{ x: 100, y: 200 }, { x: 900, y: 1000 }, { x: 1900, y: 800 }, { x: 2100, y: 200 }];
const TOP_SPEED = 900; // mm/s
const RESPONSE = 5; // how quickly the simulated robot takes up a new velocity, per second
const BRAKE = 300; // mm
const TOLERANCE = 30; // mm

/** Moves the simulated robot by dt seconds. Pass-through points count within targetR, the last one within tolerance. */
export function advance(robot: Robot, path: Vec[], tuning: Tuning, dt: number): Robot {
  const last = path.length - 1;
  let leg = robot.leg;
  while (leg < last && dist(robot, path[leg]!) <= tuning.targetR) leg++;
  const toEnd = dist(robot, path[last]!);
  if (leg === last && toEnd <= TOLERANCE) return { ...robot, vx: 0, vy: 0, leg, done: true };
  const { f } = followPoint(robot, path[leg - 1]!, path[leg]!, tuning);
  const gap = dist(robot, f) || 1;
  const speed = leg === last ? TOP_SPEED * Math.max(0.08, Math.min(1, toEnd / BRAKE)) : TOP_SPEED;
  const blend = 1 - Math.exp(-RESPONSE * dt);
  const vx = robot.vx + (((f.x - robot.x) / gap) * speed - robot.vx) * blend;
  const vy = robot.vy + (((f.y - robot.y) / gap) * speed - robot.vy) * blend;
  return { x: robot.x + vx * dt, y: robot.y + vy * dt, vx, vy, leg, done: false };
}

/** The whole drive from START, sampled every step, for a still drawing and for tests. */
export function trace(tuning: Tuning, dt = 0.02, limit = 1500): Robot[] {
  const points: Robot[] = [START];
  let robot = START;
  for (let i = 0; i < limit && !robot.done; i++) points.push((robot = advance(robot, PATH, tuning, dt)));
  return points;
}

import {useEffect, useMemo, useRef, useState, type ReactNode} from 'react';
import Translate, {translate} from '@docusaurus/Translate';
import {PATH, START, advance, followPoint, trace, type Vec} from './pursuit';
import styles from './styles.module.css';

const WIDTH = 2400;
const HEIGHT = 1200;
const RESTART_AFTER = 1.2; // seconds
const at = (p: Vec) => `${p.x.toFixed(1)},${(HEIGHT - p.y).toFixed(1)}`;

/** The follow-point rule, drawn live. `controls` adds the sliders and the caption. */
export default function PursuitSim({controls = false}: {controls?: boolean}): ReactNode {
  const [targetR, setTargetR] = useState(250);
  const [targetT, setTargetT] = useState(2);
  const [playing, setPlaying] = useState(false);
  const [robot, setRobot] = useState(START);
  const figure = useRef<HTMLElement>(null);
  const tuning = useMemo(() => ({targetR, targetT}), [targetR, targetT]);
  const route = useMemo(() => trace(tuning).filter((_, i) => i % 3 === 0).map(at).join(' '), [tuning]);

  useEffect(() => {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(true);
  }, []);

  useEffect(() => {
    if (!playing) return undefined;
    let frame = 0;
    let last: number | undefined;
    let rest = 0;
    let visible = true;
    const watch = new IntersectionObserver(([e]) => {
      visible = e!.isIntersecting;
      last = undefined;
    });
    watch.observe(figure.current!);
    const tick = (now: number) => {
      const dt = last === undefined ? 0 : Math.min(0.04, (now - last) / 1000);
      last = now;
      if (visible && dt) {
        setRobot((r) => {
          if (!r.done) {
            rest = 0;
            return advance(r, PATH, tuning, dt);
          }
          rest += dt;
          return rest > RESTART_AFTER ? START : r;
        });
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
    };
  }, [playing, tuning]);

  const {p, f} = followPoint(robot, PATH[robot.leg - 1]!, PATH[robot.leg]!, tuning);
  const angle = (-Math.atan2(f.y - robot.y, f.x - robot.x) * 180) / Math.PI;

  return (
    <figure className={styles.sim} ref={figure}>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={translate({
          id: 'sim.label',
          message: 'A simulated robot R drives along a path of straight lines. It steers toward F, a point on the line ahead of P, the closest point to the robot.',
        })}>
        <polyline className={styles.path} points={PATH.map(at).join(' ')} />
        <polyline className={styles.route} points={route} />
        {PATH.map((w) => (
          <rect key={at(w)} className={styles.waypoint} x={w.x - 24} y={HEIGHT - w.y - 24} width="48" height="48" />
        ))}
        <path className={styles.distance} d={`M${at(robot)}L${at(p)}`} />
        <path className={styles.aim} d={`M${at(robot)}L${at(f)}`} />
        <circle className={styles.closest} cx={p.x} cy={HEIGHT - p.y} r="24" />
        <circle className={styles.follow} cx={f.x} cy={HEIGHT - f.y} r="36" />
        <g transform={`translate(${robot.x.toFixed(1)} ${(HEIGHT - robot.y).toFixed(1)}) rotate(${angle.toFixed(1)})`}>
          <rect className={styles.robot} x="-75" y="-75" width="150" height="150" rx="14" />
          <path className={styles.nose} d="M20-36 56 0 20 36" />
        </g>
        <text x={robot.x} y={HEIGHT - robot.y - 120} textAnchor="middle">R</text>
        <text x={f.x + 60} y={HEIGHT - f.y + 100}>F</text>
      </svg>
      <div className={styles.bar}>
        <button
          type="button"
          className={styles.play}
          onClick={() => {
            if (robot.done) setRobot(START);
            setPlaying(!playing);
          }}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d={playing ? 'M4 3h3v10H4zM9 3h3v10H9z' : 'M4 2.5v11l9-5.5z'} fill="currentColor" />
          </svg>
          {playing ? <Translate id="sim.pause">Pause</Translate> : <Translate id="sim.play">Play</Translate>}
        </button>
        {controls ? (
          <>
            <label>
              <Translate id="sim.lookahead">Lookahead</Translate> <code>targetR</code>
              <input type="range" min="60" max="700" step="10" value={targetR} onChange={(e) => setTargetR(+e.target.value)} />
              <output>{targetR} mm</output>
            </label>
            <label>
              <Translate id="sim.growth">Growth</Translate> <code>targetT</code>
              <input type="range" min="0" max="5" step="0.1" value={targetT} onChange={(e) => setTargetT(+e.target.value)} />
              <output>{targetT.toFixed(1)}</output>
            </label>
          </>
        ) : (
          <p><Translate id="sim.short">The robot R steers toward F, a point ahead on the path.</Translate></p>
        )}
      </div>
      {controls && (
        <figcaption>
          <Translate id="sim.caption">
            Simplified simulation. F is the lookahead, the point the robot R steers toward. P, the small dot, is the closest point on the line. The dashed line is d, how far R is from the line. The dotted curve is the route these two settings give.
          </Translate>
        </figcaption>
      )}
    </figure>
  );
}

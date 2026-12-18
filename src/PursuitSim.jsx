import { useEffect, useMemo, useRef, useState } from 'react';
import { PATH, START, advance, followPoint, trace } from './pursuit.js';
import { PauseIcon, PlayIcon } from './icons.jsx';

const WIDTH = 2400, HEIGHT = 1200;
const RESTART_AFTER = 1.2; // seconds
const at = (p) => `${p.x.toFixed(1)},${(HEIGHT - p.y).toFixed(1)}`;

/** The README's follow rule, drawn live. `controls` adds the sliders and the caption. */
export default function PursuitSim({ controls = false }) {
  const [targetR, setTargetR] = useState(250);
  const [targetT, setTargetT] = useState(2);
  const [playing, setPlaying] = useState(false);
  const [robot, setRobot] = useState(START);
  const figure = useRef(null);
  const tuning = useMemo(() => ({ targetR, targetT }), [targetR, targetT]);
  const route = useMemo(() => trace(tuning).filter((_, i) => i % 3 === 0).map(at).join(' '), [tuning]);

  useEffect(() => {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(true);
  }, []);

  useEffect(() => {
    if (!playing) return undefined;
    let frame, last, rest = 0, visible = true;
    const watch = new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = undefined; });
    watch.observe(figure.current);
    const tick = (now) => {
      const dt = last === undefined ? 0 : Math.min(0.04, (now - last) / 1000);
      last = now;
      if (visible && dt) {
        setRobot((r) => {
          if (!r.done) { rest = 0; return advance(r, PATH, tuning, dt); }
          rest += dt;
          return rest > RESTART_AFTER ? START : r;
        });
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); watch.disconnect(); };
  }, [playing, tuning]);

  const leg = Math.min(robot.leg, PATH.length - 1);
  const { p, f } = followPoint(robot, PATH[leg - 1], PATH[leg], tuning);
  const angle = -Math.atan2(f.y - robot.y, f.x - robot.x) * 180 / Math.PI;

  return (
    <figure className={`sim${controls ? ' has-controls' : ''}`} ref={figure}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label="A simulated robot R drives along a path of straight lines. It steers toward F, a point on the line ahead of P, the closest point to the robot.">
        <polyline className="sim-path" points={PATH.map(at).join(' ')} />
        <polyline className="sim-route" points={route} />
        {PATH.map((w, i) => <rect key={i} className="sim-way" x={w.x - 24} y={HEIGHT - w.y - 24} width="48" height="48" />)}
        <path className="sim-d" d={`M${at(robot)}L${at(p)}`} />
        <path className="sim-aim" d={`M${at(robot)}L${at(f)}`} />
        <circle className="sim-p" cx={p.x} cy={HEIGHT - p.y} r="24" />
        <circle className="sim-f" cx={f.x} cy={HEIGHT - f.y} r="36" />
        <g transform={`translate(${robot.x.toFixed(1)} ${(HEIGHT - robot.y).toFixed(1)}) rotate(${angle.toFixed(1)})`}>
          <rect className="sim-robot" x="-75" y="-75" width="150" height="150" rx="14" />
          <path className="sim-nose" d="M20-36 56 0 20 36" />
        </g>
        <text x={robot.x} y={HEIGHT - robot.y - 120} textAnchor="middle">R</text>
        <text x={f.x + 60} y={HEIGHT - f.y + 100}>F</text>
      </svg>
      <div className="sim-bar">
        <button type="button" className="sim-play" onClick={() => { if (robot.done) setRobot(START); setPlaying(!playing); }}>
          {playing ? <PauseIcon /> : <PlayIcon />}{playing ? 'Pause' : 'Play'}
        </button>
        {controls ? (
          <>
            <label>Lookahead <code>targetR</code><input type="range" min="60" max="700" step="10" value={targetR} onChange={(e) => setTargetR(+e.target.value)} /><output>{targetR} mm</output></label>
            <label>Growth <code>targetT</code><input type="range" min="0" max="5" step="0.1" value={targetT} onChange={(e) => setTargetT(+e.target.value)} /><output>{targetT.toFixed(1)}</output></label>
          </>
        ) : <p>The robot R steers toward F, a point ahead on the path.</p>}
      </div>
      {controls && <figcaption>Simplified simulation. F is the lookahead, the point the robot R steers toward. P, the small dot, is the closest point on the line. The dashed line is d, how far R is from the line. The dotted curve is the route these two settings give.</figcaption>}
    </figure>
  );
}

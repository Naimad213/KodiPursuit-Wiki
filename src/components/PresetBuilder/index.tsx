import {useEffect, useState, type FormEvent, type ReactNode} from 'react';
import Translate, {translate} from '@docusaurus/Translate';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import CodeBlock from '@theme/CodeBlock';
import {PRESET_LIMITS, PRESET_NAME_MAX, type Preset, type PresetKey, type PresetValues} from '../../../shared/preset';
import styles from './styles.module.css';

const KEYS = Object.keys(PRESET_LIMITS) as PresetKey[];

/** The "Starter" column of the tuning page. */
const STARTER: PresetValues = {
  hV: 0.2, hA: 0.5, hBr: 300,
  vV: 0.2, vA: 0.5, vBr: 300,
  rV: 0.2, rA: 0.5, rBr: 30,
  toleranceXY: 30, toleranceR: 3, targetR: 250, targetT: 2,
  timeoutSec: 0, kalmanQ: 0, kalmanR: 0, glideDecelFwd: 0, glideDecelStrafe: 0, ticksPerMm: 0,
};

const isValid = (key: PresetKey, text: string) =>
  text.trim() !== '' && Number.isFinite(+text) && +text >= 0 && +text <= PRESET_LIMITS[key];

const toJava = (values: Record<PresetKey, string>) => {
  const width = Math.max(...KEYS.map((k) => k.length));
  return KEYS.map((k) => {
    const n = String(+values[k]);
    return `public static double ${k.padEnd(width)} = ${/[.e]/.test(n) ? n : `${n}.0`};`;
  }).join('\n');
};

const asText = (values: PresetValues) =>
  Object.fromEntries(KEYS.map((k) => [k, String(values[k])])) as Record<PresetKey, string>;

/** Turns tuned numbers into the fields of PursuitConstants, and shares them by link when the API is set up. */
export default function PresetBuilder(): ReactNode {
  const api = useDocusaurusContext().siteConfig.customFields!.apiUrl as string;
  const [values, setValues] = useState(() => asText(STARTER));
  const [name, setName] = useState('');
  const [status, setStatus] = useState<{text: string; link?: string}>({text: ''});
  const [busy, setBusy] = useState(false);
  const bad = KEYS.filter((k) => !isValid(k, values[k]));

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('preset');
    if (!api || !id) return undefined;
    const stop = new AbortController();
    fetch(`${api}/v1/presets/${encodeURIComponent(id)}`, {signal: stop.signal})
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const preset = (await r.json()) as Preset;
        setValues(asText(preset.values));
        setName(preset.name);
        setStatus({text: translate({id: 'preset.loaded', message: 'Loaded the shared preset "{name}".'}, {name: preset.name})});
      })
      .catch(() => {
        if (!stop.signal.aborted) setStatus({text: translate({id: 'preset.loadFailed', message: 'This shared preset could not be loaded. The link may be wrong or too old.'})});
      });
    return () => stop.abort();
  }, [api]);

  const share = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await fetch(`${api}/v1/presets`, {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({name: name.trim(), values: Object.fromEntries(KEYS.map((k) => [k, +values[k]]))}),
      });
      if (!r.ok) throw new Error(String(r.status));
      const {id} = (await r.json()) as Preset;
      const link = new URL(window.location.href);
      link.search = `?preset=${id}`;
      link.hash = 'share-your-numbers';
      setStatus({text: translate({id: 'preset.shared', message: 'Anyone with this link can open these numbers:'}), link: link.href});
    } catch {
      setStatus({text: translate({id: 'preset.shareFailed', message: 'The preset could not be saved. Your numbers are still here, so try again in a minute.'})});
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.builder}>
      <div className={styles.grid}>
        {KEYS.map((k) => (
          <label key={k}>
            <code>{k}</code>
            <input
              inputMode="decimal"
              value={values[k]}
              aria-invalid={bad.includes(k)}
              onChange={(e) => setValues({...values, [k]: e.target.value.replace(',', '.')})}
            />
            {bad.includes(k) && (
              <small>
                <Translate id="preset.range" values={{max: PRESET_LIMITS[k]}}>{'0 to {max}'}</Translate>
              </small>
            )}
          </label>
        ))}
      </div>
      {bad.length ? (
        <p role="status"><Translate id="preset.fix">Fix the marked numbers to get the code.</Translate></p>
      ) : (
        <CodeBlock language="java" title="PursuitConstants.java">{toJava(values)}</CodeBlock>
      )}
      {api && (
        <form className={styles.share} onSubmit={share}>
          <label>
            <Translate id="preset.name">Preset name</Translate>
            <input required maxLength={PRESET_NAME_MAX} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <button type="submit" className="button button--primary" disabled={busy || bad.length > 0 || !name.trim()}>
            <Translate id="preset.share">Create a share link</Translate>
          </button>
        </form>
      )}
      <p role="status" className={styles.status}>
        {status.text}
        {status.link && <> <a href={status.link}>{status.link}</a></>}
      </p>
    </div>
  );
}

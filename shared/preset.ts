/** The API contract shared by the docs site and the Worker. */

/** Every tuning value a preset holds, in the order `PursuitConstants` lists them, with its allowed maximum. The minimum is always 0. */
export const PRESET_LIMITS = {
  hV: 1,
  hA: 100,
  hBr: 10000,
  vV: 1,
  vA: 100,
  vBr: 10000,
  rV: 1,
  rA: 100,
  rBr: 360,
  toleranceXY: 1000,
  toleranceR: 180,
  targetR: 5000,
  targetT: 100,
  timeoutSec: 600,
  kalmanQ: 1000,
  kalmanR: 1000,
  glideDecelFwd: 100000,
  glideDecelStrafe: 100000,
  ticksPerMm: 10000,
} as const;

export type PresetKey = keyof typeof PRESET_LIMITS;
export type PresetValues = Record<PresetKey, number>;

/** The longest preset name, in characters. */
export const PRESET_NAME_MAX = 60;

export interface PresetInput {
  name: string;
  values: PresetValues;
}

export interface Preset extends PresetInput {
  id: string;
  createdAt: string;
}

export interface DocsPage {
  title: string;
  description: string;
  /** Absolute address of the page. */
  url: string;
  section: string;
  headings: {id: string; text: string}[];
  /** Plain text of the page, for search. */
  text: string;
}

/** Written by the docs build as `docs-index.json`, once per language. */
export interface DocsIndex {
  version: 1;
  locale: string;
  site: string;
  pages: DocsPage[];
}

export interface SearchHit {
  title: string;
  url: string;
  section: string;
  excerpt: string;
}

export interface ApiError {
  error: {code: string; message: string};
}

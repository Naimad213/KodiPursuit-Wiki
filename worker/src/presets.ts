import type {Preset, PresetInput, PresetKey, PresetValues} from '../../shared/preset';
import {PRESET_LIMITS, PRESET_NAME_MAX} from '../../shared/preset';
import {Failure} from './failure';

const BODY_MAX = 4096;
const ONE_YEAR = 365 * 24 * 60 * 60;
const KEYS = Object.keys(PRESET_LIMITS) as PresetKey[];

/** Reads a JSON body, counting the bytes that arrive, because Content-Length can be missing or wrong. */
export async function readJson(request: Request): Promise<unknown> {
  const type = request.headers.get('Content-Type')?.split(';')[0]!.trim().toLowerCase();
  if (type !== 'application/json') {
    throw new Failure(415, 'unsupported_media_type', 'Send the body as application/json.');
  }
  const tooLarge = new Failure(413, 'payload_too_large', 'The body must be at most 4 KB.');
  if (Number(request.headers.get('Content-Length')) > BODY_MAX) throw tooLarge;

  const decoder = new TextDecoder('utf-8', {fatal: true, ignoreBOM: false});
  const reader = request.body?.getReader();
  let size = 0;
  let text = '';
  try {
    for (let part = await reader?.read(); part && !part.done; part = await reader!.read()) {
      size += part.value.byteLength;
      if (size > BODY_MAX) {
        await reader!.cancel();
        throw tooLarge;
      }
      text += decoder.decode(part.value, {stream: true});
    }
    return JSON.parse(text + decoder.decode());
  } catch (error) {
    if (error === tooLarge) throw error;
    throw new Failure(400, 'bad_request', 'The body is not valid JSON.');
  }
}

const invalid = (message: string) => new Failure(400, 'invalid_preset', message);

function checkKeys(value: unknown, keys: string[], what: string): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw invalid(`${what} must be an object.`);
  const missing = keys.find((key) => !Object.hasOwn(value, key));
  if (missing) throw invalid(`${what} has no ${missing}.`);
  if (Object.keys(value).length !== keys.length) throw invalid(`${what} may only have: ${keys.join(', ')}.`);
  return value as Record<string, unknown>;
}

export function parsePreset(body: unknown): PresetInput {
  const input = checkKeys(body, ['name', 'values'], 'The preset');
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  if (name === '' || Array.from(name).length > PRESET_NAME_MAX) {
    throw invalid(`name must be text of 1 to ${PRESET_NAME_MAX} characters.`);
  }
  // Control characters, broken surrogates, line separators and text direction overrides.
  if (/[\p{Cc}\p{Cs}\u2028-\u202e\u2066-\u2069]/u.test(name)) throw invalid('name has characters that are not allowed.');

  const values = checkKeys(input.values, KEYS, 'values');
  for (const key of KEYS) {
    const value = values[key];
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > PRESET_LIMITS[key]) {
      throw invalid(`${key} must be a number from 0 to ${PRESET_LIMITS[key]}.`);
    }
  }
  return {name, values: values as PresetValues};
}

/** 96 random bits as 16 URL-safe characters. */
function newId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_');
}

export async function savePreset(env: Env, input: PresetInput): Promise<Preset> {
  const preset: Preset = {id: newId(), createdAt: new Date().toISOString(), ...input};
  await env.PRESETS.put(preset.id, JSON.stringify(preset), {expirationTtl: ONE_YEAR});
  return preset;
}

export async function findPreset(env: Env, id: string): Promise<Preset> {
  const preset = /^[A-Za-z0-9_-]{16}$/.test(id) ? await env.PRESETS.get<Preset>(id, 'json') : null;
  if (!preset) throw new Failure(404, 'not_found', 'There is no preset with this id.');
  return preset;
}

import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import type {ApiError, DocsIndex, DocsPage, Preset, PresetInput, SearchHit} from '../../shared/preset';
import {PRESET_LIMITS, PRESET_NAME_MAX} from '../../shared/preset';
import app from '../src/index';

const DOCS = 'https://docs.test/wiki';
const SITE = 'https://kodikas.site';

const page = (title: string, over: Partial<DocsPage> = {}): DocsPage => ({
  title,
  description: `About ${title}`,
  url: `${DOCS}/${title.toLowerCase().replaceAll(' ', '-')}`,
  section: 'Guide',
  headings: [],
  text: 'Nothing here.',
  ...over,
});

const index = (locale: string, pages: DocsPage[]): DocsIndex => ({version: 1, locale, site: DOCS, pages});

const en = index('en', [
  page('Paths', {text: 'A robot can follow a path after tuning the follower.'}),
  page('Constants', {headings: [{id: 'tuning', text: 'Tuning order'}], text: 'Values for the robot.'}),
  page('Tuning', {text: 'Start with the robot on the floor.'}),
]);
const ro = index('ro', [
  page('Instalare', {text: `${'Text de umplutură. '.repeat(20)}Verifică poziția și viteza roților.`}),
]);

let kv: Map<string, string>;
let kvPut: ReturnType<typeof vi.fn>;
let fetchDocs: ReturnType<typeof vi.fn>;
let env: Env;

beforeEach(() => {
  kv = new Map();
  kvPut = vi.fn(async (key: string, value: string) => void kv.set(key, value));
  env = {
    LANGUAGES: 'en,ro',
    DOCS_BASE_URL: DOCS,
    ALLOWED_ORIGINS: `${SITE},https://www.kodikas.site,https://kodipursuit.kodikas.site,http://localhost:3000`,
    PRESETS: {get: vi.fn(async (key: string) => JSON.parse(kv.get(key) ?? 'null')), put: kvPut},
  } as unknown as Env;
  fetchDocs = vi.fn(async (url: string) => {
    if (url === `${DOCS}/docs-index.json`) return Response.json(en);
    if (url === `${DOCS}/ro/docs-index.json`) return Response.json(ro);
    return new Response('no', {status: 404});
  });
  vi.stubGlobal('fetch', fetchDocs);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const get = async (path: string, init?: RequestInit) => app.request(path, init, env);

const values = () => Object.fromEntries(Object.keys(PRESET_LIMITS).map((key) => [key, 1])) as PresetInput['values'];
const input = (over: object = {}) => ({name: 'Practice bot', values: values(), ...over});
const post = async (body: unknown, headers: Record<string, string> = {}) =>
  app.request(
    '/v1/presets',
    {
      method: 'POST',
      headers: {'Content-Type': 'application/json', ...headers},
      body: typeof body === 'string' ? body : JSON.stringify(body),
    },
    env,
  );

async function expectError(res: Response, status: number, code: string) {
  expect(res.status).toBe(status);
  const body = (await res.json()) as ApiError;
  expect(body).toEqual({error: {code, message: expect.any(String)}});
  expect(body.error.message).not.toBe('');
  expect(res.headers.get('Cache-Control')).toBe('no-store');
  expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
  expect(res.headers.get('Vary')).toBe('Origin');
  return body.error.message;
}

describe('health', () => {
  it('reports the version', async () => {
    const res = await get('/v1/health');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ok: true, version: expect.stringMatching(/^\d+\.\d+\.\d+$/)});
  });
});

describe('pages', () => {
  it('lists the pages without their text', async () => {
    const res = await get('/v1/pages');
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toMatch(/max-age=\d+/);
    const body = (await res.json()) as {pages: object[]};
    expect(body.pages).toHaveLength(3);
    expect(body.pages[0]).toEqual({title: 'Paths', description: 'About Paths', url: `${DOCS}/paths`, section: 'Guide'});
  });

  it('reads the index of the language', async () => {
    const body = (await (await get('/v1/pages?lang=ro')).json()) as {pages: {title: string}[]};
    expect(body.pages.map((p) => p.title)).toEqual(['Instalare']);
  });

  it.each(['de', '', '../x'])('refuses the language "%s"', async (lang) => {
    await expectError(await get(`/v1/pages?lang=${lang}`), 400, 'bad_request');
    expect(fetchDocs).not.toHaveBeenCalled();
  });

  it('caches good answers for an hour at the edge, with a 5 s timeout', async () => {
    const timeout = vi.spyOn(AbortSignal, 'timeout');
    await get('/v1/pages');
    expect(timeout).toHaveBeenCalledWith(5000);
    const init = fetchDocs.mock.calls[0]![1];
    expect(init.signal).toBe(timeout.mock.results[0]!.value);
    expect(init.cf.cacheTtlByStatus['200-299']).toBe(3600);
  });

  it.each<[string, () => Promise<Response>]>([
    ['is missing', async () => new Response('no', {status: 404})],
    ['is not JSON', async () => new Response('<html>')],
    ['is null', async () => Response.json(null)],
    ['has another version', async () => Response.json({...en, version: 2})],
    ['has no pages', async () => Response.json({...en, pages: undefined})],
    ['has a broken page', async () => Response.json({...en, pages: [{...en.pages[0], text: 5}]})],
    ['has a broken heading', async () => Response.json({...en, pages: [{...en.pages[0], headings: [null]}]})],
    ['times out', async () => Promise.reject(new DOMException('secret detail', 'TimeoutError'))],
  ])('answers 502 when the index %s', async (_, answer) => {
    fetchDocs.mockImplementation(answer);
    const message = await expectError(await get('/v1/pages'), 502, 'docs_unavailable');
    expect(message).not.toContain('secret');
  });
});

describe('search', () => {
  const search = async (query: string) => {
    const res = await get(`/v1/search?${query}`);
    expect(res.status).toBe(200);
    return ((await res.json()) as {hits: SearchHit[]}).hits;
  };

  it('ranks title and heading matches above text matches', async () => {
    expect((await search('q=TUNING')).map((h) => h.title)).toEqual(['Tuning', 'Constants', 'Paths']);
  });

  it('ranks one heading match above many text matches', async () => {
    fetchDocs.mockImplementation(async () =>
      Response.json(
        index('en', [
          page('A', {text: 'a b c d e f g h i j k l'}),
          page('B', {headings: [{id: 'l', text: 'l'}], text: 'a b c d e f g h i j k'}),
        ]),
      ),
    );
    expect((await search('q=a+b+c+d+e+f+g+h+i+j+k+l'))[0]!.title).toBe('B');
  });

  it('needs every word to match', async () => {
    expect((await search('q=robot+floor')).map((h) => h.title)).toEqual(['Tuning']);
    expect(await search('q=robot+submarine')).toEqual([]);
  });

  it('returns only the fields of a hit', async () => {
    expect((await search('q=floor'))[0]).toEqual({
      title: 'Tuning',
      url: `${DOCS}/tuning`,
      section: 'Guide',
      excerpt: 'Start with the robot on the floor.',
    });
  });

  it.each(['pozitia+rotilor', 'POZIȚIA', 'poziţia', encodeURIComponent('poziția'.normalize('NFD')), 'VERIFICA'])(
    'ignores case and diacritics: %s',
    async (q) => {
      const hits = await search(`lang=ro&q=${q}`);
      expect(hits).toHaveLength(1);
      expect(hits[0]!.excerpt).toContain('Verifică poziția');
      expect(hits[0]!.excerpt.length).toBeLessThan(250);
    },
  );

  it('folds ă â î ș ț', async () => {
    fetchDocs.mockImplementation(async () => Response.json(index('ro', [page('ĂÂÎȘȚ ăâîșț')])));
    expect(await search('lang=ro&q=aaist')).toHaveLength(1);
  });

  it('returns 8 hits unless told otherwise', async () => {
    fetchDocs.mockImplementation(async () =>
      Response.json(index('en', Array.from({length: 30}, (_, i) => page(`Page ${i}`)))),
    );
    expect(await search('q=page')).toHaveLength(8);
    expect(await search('q=page&limit=1')).toHaveLength(1);
    expect(await search('q=page&limit=20')).toHaveLength(20);
  });

  it.each(['0', '21', '-1', '1.5', 'x', '', '1e1'])('refuses limit "%s"', async (limit) => {
    await expectError(await get(`/v1/search?q=robot&limit=${limit}`), 400, 'bad_request');
  });

  it('accepts q from 1 to 100 characters', async () => {
    await search(`q=${'a'.repeat(100)}`);
    await expectError(await get(`/v1/search?q=${'a'.repeat(101)}`), 400, 'bad_request');
    await expectError(await get('/v1/search?q='), 400, 'bad_request');
    await expectError(await get('/v1/search?q=%20%20'), 400, 'bad_request');
    await expectError(await get('/v1/search?q=%CC%81'), 400, 'bad_request');
    await expectError(await get('/v1/search'), 400, 'bad_request');
  });

  it('refuses an unknown language', async () => {
    await expectError(await get('/v1/search?q=robot&lang=fr'), 400, 'bad_request');
  });
});

describe('presets', () => {
  it('stores a preset for a year and reads it back', async () => {
    const res = await post(input({name: '  Robot de joacă  '}));
    expect(res.status).toBe(201);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    const preset = (await res.json()) as Preset;
    expect(preset).toEqual({
      id: expect.stringMatching(/^[A-Za-z0-9_-]{16}$/),
      createdAt: expect.any(String),
      name: 'Robot de joacă',
      values: values(),
    });
    expect(new Date(preset.createdAt).toISOString()).toBe(preset.createdAt);
    expect(kvPut).toHaveBeenCalledWith(preset.id, expect.any(String), {expirationTtl: 365 * 24 * 60 * 60});

    const read = await get(`/v1/presets/${preset.id}`);
    expect(read.status).toBe(200);
    expect(await read.json()).toEqual(preset);
  });

  it('gives every preset its own id', async () => {
    const ids = await Promise.all(
      Array.from({length: 50}, async () => ((await (await post(input())).json()) as Preset).id),
    );
    expect(new Set(ids).size).toBe(50);
  });

  it('does not store the IP address', async () => {
    await post(input(), {'CF-Connecting-IP': '203.0.113.9'});
    expect(JSON.stringify(kvPut.mock.calls)).not.toContain('203.0.113.9');
  });

  it('answers 404 for an unknown id, and does not ask KV about a malformed one', async () => {
    await expectError(await get('/v1/presets/AAAAAAAAAAAAAAAA'), 404, 'not_found');
    expect(env.PRESETS.get).toHaveBeenCalledTimes(1);
    for (const id of ['short', 'A'.repeat(17), 'AAAAAAAA%2FAAAAAAA', 'AAAAAAAAAAAAAAA%0A', '%E0%A4%A']) {
      await expectError(await get(`/v1/presets/${id}`), 404, 'not_found');
    }
    expect(env.PRESETS.get).toHaveBeenCalledTimes(1);
  });

  it('accepts 0 and the limit of every value, and the longest name', async () => {
    expect((await post(input({values: PRESET_LIMITS}))).status).toBe(201);
    const zeros = Object.fromEntries(Object.keys(PRESET_LIMITS).map((key) => [key, 0]));
    expect((await post(input({values: zeros, name: 'ș'.repeat(PRESET_NAME_MAX)}))).status).toBe(201);
  });

  it.each(Object.entries(PRESET_LIMITS))('refuses %s outside 0 to %d', async (key, limit) => {
    const message = await expectError(
      await post(input({values: {...values(), [key]: limit + 0.001}})),
      400,
      'invalid_preset',
    );
    expect(message).toContain(key);
    await expectError(await post(input({values: {...values(), [key]: -0.001}})), 400, 'invalid_preset');
  });

  const {hV: _, ...missing} = values();
  it.each<[string, unknown]>([
    ['null', null],
    ['an array', []],
    ['a string', '"x"'],
    ['no name', {values: values()}],
    ['no values', {name: 'x'}],
    ['an unknown top-level key', input({id: 'x'})],
    ['a __proto__ key', `{"__proto__":{},"name":"x","values":${JSON.stringify(values())}}`],
    ['values as an array', input({values: []})],
    ['a missing value', input({values: missing})],
    ['an unknown value', input({values: {...values(), extra: 1}})],
    ['a string value', input({values: {...values(), hV: '1'}})],
    ['a null value', input({values: {...values(), hV: null}})],
    ['an infinite value', JSON.stringify(input()).replace('"targetR":1', '"targetR":1e999')],
    ['a name that is not text', input({name: 5})],
    ['an empty name', input({name: ''})],
    ['a blank name', input({name: '   '})],
    ['a long name', input({name: 'a'.repeat(PRESET_NAME_MAX + 1)})],
    ['a control character in the name', input({name: 'a\u0007b'})],
    ['a line break in the name', input({name: 'a\nb'})],
    ['a text direction override in the name', input({name: 'a\u202eb'})],
  ])('refuses %s', async (_name, body) => {
    await expectError(await post(body), 400, 'invalid_preset');
    expect(kvPut).not.toHaveBeenCalled();
  });

  it('refuses a body that is not JSON', async () => {
    await expectError(await post('{'), 400, 'bad_request');
    await expectError(await post(''), 400, 'bad_request');
  });

  it('requires application/json', async () => {
    await expectError(await post(input(), {'Content-Type': 'text/plain'}), 415, 'unsupported_media_type');
    await expectError(await post(input(), {'Content-Type': 'application/jsonp'}), 415, 'unsupported_media_type');
    expect((await post(input(), {'Content-Type': 'Application/JSON; charset=utf-8'})).status).toBe(201);
    await expectError(await app.request('/v1/presets', {method: 'POST'}, env), 415, 'unsupported_media_type');
  });

  it('limits the body to 4 KB whatever Content-Length says', async () => {
    const padded = (size: number) => JSON.stringify(input()).padEnd(size, ' ');
    expect((await post(padded(4096))).status).toBe(201);
    await expectError(await post(padded(4097)), 413, 'payload_too_large');
    await expectError(await post(padded(4097), {'Content-Length': '10'}), 413, 'payload_too_large');
    await expectError(await post(input(), {'Content-Length': '5000'}), 413, 'payload_too_large');
  });

  it('stops reading a stream that never ends', async () => {
    let chunks = 0;
    const body = new ReadableStream({
      pull(controller) {
        chunks++;
        controller.enqueue(new Uint8Array(1024));
      },
    });
    const init = {method: 'POST', headers: {'Content-Type': 'application/json'}, body, duplex: 'half'};
    await expectError(await get('/v1/presets', init as RequestInit), 413, 'payload_too_large');
    expect(chunks).toBeLessThan(10);
  });
});

describe('errors', () => {
  it('answers 404 for unknown paths', async () => {
    await expectError(await get('/'), 404, 'not_found');
    await expectError(await get('/v1/nope', {method: 'DELETE'}), 404, 'not_found');
  });

  it.each([
    ['POST', '/v1/health', 'GET, HEAD, OPTIONS'],
    ['PUT', '/v1/pages', 'GET, HEAD, OPTIONS'],
    ['DELETE', '/v1/search', 'GET, HEAD, OPTIONS'],
    ['GET', '/v1/presets', 'POST, OPTIONS'],
    ['DELETE', '/v1/presets/AAAAAAAAAAAAAAAA', 'GET, HEAD, OPTIONS'],
  ])('answers 405 to %s %s', async (method, path, allow) => {
    const res = await get(path, {method});
    await expectError(res, 405, 'method_not_allowed');
    expect(res.headers.get('Allow')).toBe(allow);
  });

  it('hides the details of an unexpected error', async () => {
    vi.mocked(env.PRESETS.get).mockRejectedValue(new Error('secret detail') as never);
    const res = await get('/v1/presets/AAAAAAAAAAAAAAAA', {headers: {Origin: SITE}});
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(SITE);
    expect(await expectError(res, 500, 'internal_error')).not.toContain('secret');
  });
});

describe('CORS', () => {
  it.each([SITE, 'https://www.kodikas.site', 'https://kodipursuit.kodikas.site', 'http://localhost:3000'])(
    'echoes %s',
    async (origin) => {
      const res = await get('/v1/health', {headers: {Origin: origin}});
      expect(res.headers.get('Access-Control-Allow-Origin')).toBe(origin);
      expect(res.headers.get('Vary')).toBe('Origin');
      expect(res.headers.get('Access-Control-Allow-Credentials')).toBeNull();
      expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
    },
  );

  it.each(['https://evil.test', 'https://kodikas.site.evil.test', 'http://kodikas.site', 'null'])(
    'does not echo %s, and refuses its POST',
    async (Origin) => {
      const res = await get('/v1/health', {headers: {Origin}});
      expect(res.status).toBe(200);
      expect(res.headers.get('Access-Control-Allow-Origin')).toBeNull();
      expect(res.headers.get('Vary')).toBe('Origin');
      await expectError(await post(input(), {Origin}), 403, 'origin_not_allowed');
      expect(kvPut).not.toHaveBeenCalled();
    },
  );

  it('works without an Origin', async () => {
    const res = await get('/v1/health');
    expect(res.headers.get('Access-Control-Allow-Origin')).toBeNull();
    expect(res.headers.get('Vary')).toBe('Origin');
    expect((await post(input())).status).toBe(201);
  });

  it('lets an allowed origin POST and read errors', async () => {
    expect((await post(input(), {Origin: SITE})).headers.get('Access-Control-Allow-Origin')).toBe(SITE);
    expect((await post({}, {Origin: SITE})).headers.get('Access-Control-Allow-Origin')).toBe(SITE);
  });

  it('answers a preflight', async () => {
    const preflight = (Origin: string) =>
      get('/v1/presets', {method: 'OPTIONS', headers: {Origin, 'Access-Control-Request-Method': 'POST'}});
    const good = await preflight(SITE);
    expect(good.status).toBe(204);
    expect(good.headers.get('Access-Control-Allow-Origin')).toBe(SITE);
    expect(good.headers.get('Access-Control-Allow-Methods')).toBe('GET, HEAD, POST');
    expect(good.headers.get('Access-Control-Allow-Headers')).toBe('Content-Type');
    expect(good.headers.get('X-Content-Type-Options')).toBe('nosniff');
    const bad = await preflight('https://evil.test');
    expect(bad.headers.get('Access-Control-Allow-Origin')).toBeNull();
    expect(bad.headers.get('Vary')).toBe('Origin');
  });
});

describe('rate limits', () => {
  const limiter = (success: boolean) => ({limit: vi.fn(async () => ({success}))});

  it('counts reads and writes apart, by IP address', async () => {
    const read = limiter(true);
    const write = limiter(true);
    Object.assign(env, {READ_LIMIT: read, WRITE_LIMIT: write});
    await get('/v1/health', {headers: {'CF-Connecting-IP': '203.0.113.9'}});
    expect(read.limit).toHaveBeenCalledExactlyOnceWith({key: '203.0.113.9'});
    expect(write.limit).not.toHaveBeenCalled();
    await post(input(), {'CF-Connecting-IP': '203.0.113.9'});
    expect(write.limit).toHaveBeenCalledExactlyOnceWith({key: '203.0.113.9'});
    expect(read.limit).toHaveBeenCalledTimes(1);
  });

  it('answers 429 above the limit', async () => {
    Object.assign(env, {READ_LIMIT: limiter(false), WRITE_LIMIT: limiter(false)});
    const res = await get('/v1/pages', {headers: {Origin: SITE}});
    await expectError(res, 429, 'rate_limited');
    expect(res.headers.get('Retry-After')).toBe('60');
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(SITE);
    await expectError(await post(input()), 429, 'rate_limited');
    expect(fetchDocs).not.toHaveBeenCalled();
    expect(kvPut).not.toHaveBeenCalled();
  });
});

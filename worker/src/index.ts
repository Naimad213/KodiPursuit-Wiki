import {Hono} from 'hono';
import type {ApiError} from '../../shared/preset';
import {version} from '../package.json';
import {loadPages, searchPages} from './docs';
import {Failure} from './failure';
import {findPreset, parsePreset, readJson, savePreset} from './presets';

const app = new Hono<{Bindings: Env}>();

// The outer middleware puts these headers on every answer, errors included.
app.use(async (c, next) => {
  await next();
  const origin = c.req.header('Origin');
  c.res.headers.set('Vary', 'Origin');
  c.res.headers.set('X-Content-Type-Options', 'nosniff');
  if (origin && isAllowed(c.env, origin)) c.res.headers.set('Access-Control-Allow-Origin', origin);
});

app.use(async (c, next) => {
  if (c.req.method === 'OPTIONS') {
    return c.body(null, 204, {
      'Access-Control-Allow-Methods': 'GET, HEAD, POST',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
    });
  }
  const isPost = c.req.method === 'POST';
  const origin = c.req.header('Origin');
  if (isPost && origin && !isAllowed(c.env, origin)) {
    throw new Failure(403, 'origin_not_allowed', 'This site may not send requests here.');
  }
  // The tests run without the rate limit bindings.
  const limiter: RateLimit | undefined = isPost ? c.env.WRITE_LIMIT : c.env.READ_LIMIT;
  const result = await limiter?.limit({key: c.req.header('CF-Connecting-IP') ?? 'none'});
  if (result?.success === false) {
    throw new Failure(429, 'rate_limited', 'Too many requests. Try again in a minute.', {'Retry-After': '60'});
  }
  return next();
});

app.get('/v1/health', (c) => c.json({ok: true, version}, 200, {'Cache-Control': 'no-store'}));

app.get('/v1/pages', async (c) => {
  const pages = await loadPages(c.env, c.req.query('lang'));
  return c.json(
    {pages: pages.map(({title, description, url, section}) => ({title, description, url, section}))},
    200,
    {'Cache-Control': 'public, max-age=300'},
  );
});

app.get('/v1/search', async (c) => {
  const pages = await loadPages(c.env, c.req.query('lang'));
  const hits = searchPages(pages, c.req.query('q'), c.req.query('limit'));
  return c.json({hits}, 200, {'Cache-Control': 'public, max-age=300'});
});

app.post('/v1/presets', async (c) => {
  const preset = await savePreset(c.env, parsePreset(await readJson(c.req.raw)));
  return c.json(preset, 201, {'Cache-Control': 'no-store'});
});

// A preset never changes, so a day in the browser cache is safe.
app.get('/v1/presets/:id', async (c) =>
  c.json(await findPreset(c.env, c.req.param('id')), 200, {'Cache-Control': 'public, max-age=86400'}),
);

for (const path of ['/v1/health', '/v1/pages', '/v1/search', '/v1/presets/:id']) app.all(path, wrongMethod('GET, HEAD, OPTIONS'));
app.all('/v1/presets', wrongMethod('POST, OPTIONS'));

app.notFound((c) => c.json(errorBody('not_found', 'There is nothing at this address.'), 404, {'Cache-Control': 'no-store'}));

app.onError((error, c) => {
  if (error instanceof Failure) {
    return c.json(errorBody(error.code, error.message), error.status, {'Cache-Control': 'no-store', ...error.headers});
  }
  console.error(error);
  return c.json(errorBody('internal_error', 'Something went wrong. Try again later.'), 500, {'Cache-Control': 'no-store'});
});

function isAllowed(env: Env, origin: string): boolean {
  return env.ALLOWED_ORIGINS.split(',').includes(origin);
}

function wrongMethod(allow: string) {
  return () => {
    throw new Failure(405, 'method_not_allowed', `Use one of: ${allow}.`, {Allow: allow});
  };
}

function errorBody(code: string, message: string): ApiError {
  return {error: {code, message}};
}

export default app;

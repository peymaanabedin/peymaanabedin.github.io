import { createServer } from 'node:http';
import { createHash, randomBytes, scrypt as deriveKey, timingSafeEqual } from 'node:crypto';
import { mkdir, open, readFile, unlink, utimes, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isIP } from 'node:net';
import { promisify } from 'node:util';

const root = dirname(fileURLToPath(import.meta.url));
const scrypt = promisify(deriveKey);
const { READER_PORT, READER_BIND, READER_ORIGIN, READER_BASE, READER_STATE_DIR,
  READER_USERNAME, READER_PASSWORD, READER_TRUST_PROXY } = process.env;
const port = Number(READER_PORT || 4173);
const origin = new URL(READER_ORIGIN || `http://localhost:${port}`);
const base = (`/${(READER_BASE || '').split('/').filter(Boolean).join('/')}/`).replace(/^\/\//, '/');
const secure = origin.protocol === 'https:';
const bind = READER_BIND || '127.0.0.1';
const statePath = resolve(root, READER_STATE_DIR || '.reader-state');
const sessionsPath = join(statePath, 'sessions');
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid READER_PORT.');
if (!/^\/(?:[A-Za-z0-9_-]+\/)*$/.test(base)) throw new Error('Invalid READER_BASE.');
if (origin.href !== `${origin.origin}/` || (!secure &&
    (origin.protocol !== 'http:' || !['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname)))) {
  throw new Error('Use an HTTPS READER_ORIGIN, or HTTP on localhost for development.');
}
if (!secure && !['127.0.0.1', '::1', 'localhost'].includes(bind)) throw new Error('Local HTTP must listen on loopback.');
await mkdir(sessionsPath, { recursive: true, mode: 0o700 });

const account = JSON.parse(await readFile(join(root, 'account.json'), 'utf8'));
const salt = Buffer.from(account.salt, 'base64url');
const passwordKey = Buffer.from(account.digest, 'base64url');
if (salt.length !== 24 || passwordKey.length !== 64 || typeof account.username !== 'string') {
  throw new Error('Invalid account.json.');
}
const derive = (password) => scrypt(password, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
const expectedKey = READER_PASSWORD === undefined ? passwordKey : await derive(READER_PASSWORD);
const username = READER_USERNAME ?? account.username;
if (!username || (READER_PASSWORD !== undefined && !READER_PASSWORD)) throw new Error('The configured credentials cannot be empty.');
const hash = (value) => createHash('sha256').update(value).digest('hex');
const accountVersion = hash(`${username}\0${expectedKey.toString('base64url')}`);

const mime = {
  html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8',
  json: 'application/json; charset=utf-8', webmanifest: 'application/manifest+json; charset=utf-8',
  png: 'image/png', webp: 'image/webp', woff: 'font/woff', gz: 'application/octet-stream',
};
const plain = 'text/plain; charset=utf-8';
const config = JSON.parse(await readFile(join(root, 'assets-map.json'), 'utf8'));
const files = new Map();
for (const [entries, privateFile] of [[config.public, false], [config.private, true]]) {
  for (const name of entries) {
    const type = mime[name.split('.').at(-1)];
    if (!/^(?:[a-z0-9_-]+\/)*[a-z0-9_-]+(?:\.[a-z0-9_-]+)+$/i.test(name) || !type || files.has(name)) {
      throw new Error('The asset allowlist contains an invalid entry.');
    }
    files.set(name, { type, privateFile, bytes: await readFile(join(root, name)) });
  }
}
for (const name of config.books) {
  if (!/^app\/books\/[a-z0-9_-]+\.gz$/i.test(name)) throw new Error('Invalid compressed book entry.');
  files.set(name.replace(/\.gz$/, '.json'), { type: mime.json, privateFile: true, encoding: 'gzip', bytes: await readFile(join(root, name)) });
}
const library = await readFile(join(root, 'app/index.html'));
const loginTemplate = await readFile(join(root, 'login.html'), 'utf8');
const bots = /(?:bot\b|\bcrawler\b|spider\b|Google(?:Other|bot|[- ]InspectionTool)|AdsBot-Google|APIs-Google|BingPreview|MicrosoftPreview|facebookexternalhit|ChatGPT-User|Perplexity-User|Claude-User|Claude-SearchBot|ia_archiver|Bytespider|archive\.org_bot)/i;
const cookie = `${secure ? '__Secure-' : ''}peymaan-reader-${hash(base).slice(0, 10)}`;
const lifeSeconds = 400 * 24 * 60 * 60;
const renewAfter = 7 * 24 * 60 * 60 * 1000;
const tokenFormat = /^[\w-]{43}$/;
const attempts = new Map();
const attemptWindow = 15 * 60 * 1000;
let derivations = 0;

const headers = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow, noimageindex, nosnippet',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
};
if (secure) headers['Strict-Transport-Security'] = 'max-age=31536000';

function send(req, res, status, body, type, extra = {}) {
  const outgoing = { ...headers, ...extra };
  if (type) outgoing['Content-Type'] = type;
  if (body != null) outgoing['Content-Length'] = Buffer.byteLength(body);
  res.writeHead(status, outgoing);
  res.end(req.method === 'HEAD' || status === 204 ? undefined : body);
}

function loginPage(req, res, status = 200, message = '', extra) {
  const notice = message ? `<p class="login-notice" role="alert">${message}</p>` : '';
  send(req, res, status, loginTemplate.replace('<!-- LOGIN_NOTICE -->', notice), mime.html, extra);
}

function cookieValue(req) {
  for (const pair of (req.headers.cookie || '').split(';')) {
    const [name, value] = pair.trim().split('=', 2);
    if (name === cookie && tokenFormat.test(value)) return value;
  }
  return null;
}

const sessionFile = (token) => join(sessionsPath, hash(token));
const signInCookie = (token, age = lifeSeconds) =>
  `${cookie}=${token}; Path=${base}; Max-Age=${age}; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}`;

async function eraseSession(token) {
  if (!token) return;
  try { await unlink(sessionFile(token)); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
}

async function getSession(req, renew = false) {
  const token = cookieValue(req);
  if (!token) return null;
  const path = sessionFile(token);
  let file;
  try {
    file = await open(path, 'r');
    let updated = (await file.stat()).mtimeMs;
    const version = await file.readFile('utf8');
    const now = Date.now();
    if (version !== accountVersion || now - updated >= lifeSeconds * 1000) {
      await file.close();
      file = undefined;
      await eraseSession(token);
      return null;
    }
    const outgoing = { 'X-Reader-Private': '1' };
    if (renew && now - updated >= renewAfter) {
      const current = new Date(now);
      await utimes(path, current, current);
      updated = now;
      outgoing['Set-Cookie'] = signInCookie(token);
    }
    outgoing['X-Reader-Expires'] = String(Math.floor(updated + lifeSeconds * 1000));
    return outgoing;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return null;
  } finally {
    await file?.close();
  }
}

function validPost(req) {
  const site = req.headers['sec-fetch-site'];
  if (site === 'cross-site' || site === 'same-site') return false;
  if (req.headers.origin && req.headers.origin !== 'null') return req.headers.origin === origin.origin;
  if (site === 'same-origin') return true;
  try { return new URL(req.headers.referer).origin === origin.origin; }
  catch { return false; }
}

function clientIP(req) {
  const remote = req.socket.remoteAddress || '';
  if (READER_TRUST_PROXY === '1' && ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(remote)) {
    const forwarded = req.headers['x-forwarded-for']?.split(',').at(-1)?.trim();
    if (forwarded && isIP(forwarded)) return forwarded;
  }
  return remote;
}

async function login(req, res) {
  if (!/^application\/x-www-form-urlencoded(?:\s*;|$)/i.test(req.headers['content-type'] || '')) {
    req.resume();
    loginPage(req, res, 415, 'فرم ورود را دوباره باز کنید.');
    return;
  }
  const chunks = [];
  let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    if (length <= 4096) chunks.push(chunk);
  }
  if (length > 4096) {
    loginPage(req, res, 413, 'طول اطلاعات ورود از حد مجاز بیشتر است.');
    return;
  }
  const now = Date.now();
  for (const [key, record] of attempts) if (record.until <= now) attempts.delete(key);
  const ip = clientIP(req);
  const record = attempts.get(ip) || { count: 0, until: now + attemptWindow };
  if (record.count >= 10 || derivations >= 3 || (!attempts.has(ip) && attempts.size >= 4096)) {
    const wait = record.count >= 10 ? Math.ceil((record.until - now) / 1000) : 5;
    loginPage(req, res, 429, 'تعداد تلاش‌های ورود زیاد است. کمی بعد دوباره امتحان کنید.', { 'Retry-After': String(wait) });
    return;
  }
  const form = new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
  const name = form.get('username')?.trim() || '';
  const password = form.get('password') || '';
  record.count += 1;
  attempts.set(ip, record);
  derivations += 1;
  let matches;
  try { matches = timingSafeEqual(await derive(password), expectedKey) && name === username; }
  finally { derivations -= 1; }
  if (!matches) {
    loginPage(req, res, 401, 'نام کاربری یا رمز عبور درست نیست.');
    return;
  }
  attempts.delete(ip);
  await eraseSession(cookieValue(req));
  const token = randomBytes(32).toString('base64url');
  await writeFile(sessionFile(token), accountVersion, { mode: 0o600, flag: 'wx' });
  send(req, res, 303, null, null, { Location: base, 'Set-Cookie': signInCookie(token) });
}

async function handle(req, res) {
  const host = req.headers.host || '';
  const hostURL = `${origin.protocol}//${host}`;
  const effectiveHost = /^[\w.\-:\[\]]+$/.test(host) && URL.canParse(hostURL) && new URL(hostURL).host;
  if (effectiveHost !== origin.host ||
      !req.url?.startsWith('/') || req.url.startsWith('//')) {
    send(req, res, 400, 'Bad request', plain);
    return;
  }
  const path = new URL(req.url, origin).pathname;
  const read = req.method === 'GET' || req.method === 'HEAD';
  if (read && path === '/robots.txt') {
    // Let crawlers receive the actual auth/noindex response for the book URLs.
    send(req, res, 200, `User-agent: *\nDisallow: ${base}.reader-state/\nDisallow: ${base}logout\n`, plain);
    return;
  }
  if (bots.test(req.headers['user-agent'] || '')) {
    send(req, res, 403, 'Forbidden', plain);
    return;
  }
  if (read && path === base.slice(0, -1)) {
    send(req, res, 308, null, null, { Location: base });
    return;
  }
  const route = path.startsWith(base) ? path.slice(base.length) : null;
  if (req.method === 'POST' && (route === 'login' || route === 'logout')) {
    if (!validPost(req)) { send(req, res, 403, 'Forbidden', plain); return; }
    if (route === 'login') { await login(req, res); return; }
    await eraseSession(cookieValue(req));
    send(req, res, 204, null, null, { 'Set-Cookie': signInCookie('', 0) });
    return;
  }
  if (!read) { send(req, res, 405, 'Method not allowed', plain, { Allow: 'GET, HEAD, POST' }); return; }
  if (route === '') {
    const session = await getSession(req, req.method === 'GET');
    if (session) send(req, res, 200, library, mime.html, session);
    else loginPage(req, res);
    return;
  }
  if (route === 'login') {
    send(req, res, 303, null, null, { Location: base });
    return;
  }
  if (route === 'session') {
    const session = await getSession(req, req.method === 'GET');
    send(req, res, session ? 204 : 401, null, null, session || {});
    return;
  }
  const found = files.get(route);
  if (!found) { send(req, res, 404, 'Not found', plain); return; }
  const session = found.privateFile ? await getSession(req) : null;
  if (found.privateFile && !session) { send(req, res, 401, 'Sign in required', plain); return; }
  const coding = found.encoding ? { 'Content-Encoding': found.encoding } : {};
  send(req, res, 200, found.bytes, found.type, { ...session, ...coding });
}

const server = createServer({ headersTimeout: 10000, requestTimeout: 20000, maxHeaderSize: 16384 }, (req, res) => {
  handle(req, res).catch((error) => {
    console.error('Reader request failed:', error.code || error.name);
    if (!res.headersSent) send(req, res, 500, 'Server error', plain);
    else res.destroy();
  });
});
server.listen(port, bind, () => console.log(`کتاب‌خوان خصوصی آماده است · ${origin.origin}${base}`));

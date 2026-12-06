(() => {
  'use strict';

  const config = window.peymaanVaultConfig;
  const root = new URL('.', location.href);
  const scopeName = `peymaan-pages:${root.pathname}`;
  const keyName = `${scopeName}:${config.vault}`;
  const dbName = 'peymaan-reader-keys-v1';
  const browser = navigator.serviceWorker;
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const byId = (id) => document.getElementById(id);
  const surface = byId('unlockGate');
  const progress = byId('unlockProgress');
  const card = byId('unlockCard');
  const form = byId('unlockForm');
  const notice = byId('unlockError');
  const username = byId('username');
  const password = byId('password');
  const confirm = byId('unlockButton');
  const toggle = byId('passwordToggle');
  let activeKey;
  let remembered = false;
  let busy = false;
  let dbWork;

  const secure = window.isSecureContext && Boolean(window.crypto?.subtle);
  const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel(`${scopeName}:account`) : null;
  function decodeBase64(value) {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(value);
    const data = atob(value);
    const bytes = new Uint8Array(data.length);
    for (let i = 0; i < bytes.length; i++) bytes[i] = data.charCodeAt(i);
    return bytes;
  }

  class Unavailable extends Error {}

  function showForm(message = '') {
    progress.hidden = true;
    card.hidden = false;
    notice.hidden = !message;
    notice.textContent = message;
  }

  function keyDatabase() {
    if (!dbWork) {
      dbWork = new Promise((resolve, reject) => {
        const request = indexedDB.open(dbName, 1);
        request.onupgradeneeded = () => request.result.createObjectStore('keys');
        request.onerror = () => reject(request.error);
        request.onblocked = () => reject(new Error('Device storage is blocked.'));
        request.onsuccess = () => resolve(request.result);
      }).catch((error) => { dbWork = null; throw error; });
    }
    return dbWork;
  }

  async function keyAction(action, key) {
    const database = await keyDatabase();
    return new Promise((resolve, reject) => {
      const tx = database.transaction('keys', action === 'read' ? 'readonly' : 'readwrite');
      const store = tx.objectStore('keys');
      const operation = action === 'read' ? store.get(keyName) : action === 'save' ? store.put(key, keyName) : store.delete(keyName);
      tx.oncomplete = () => resolve(operation.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('Device storage was interrupted.'));
    });
  }

  async function keyFrom(name, passcode) {
    const raw = encoder.encode(JSON.stringify([name.trim(), passcode]));
    try {
      const seed = await crypto.subtle.importKey('raw', raw, 'PBKDF2', false, ['deriveKey']);
      return await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: decodeBase64(config.salt), iterations: config.iterations },
        seed, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    } finally { raw.fill(0); }
  }

  async function openEnvelope(path, key) {
    let response;
    try { response = await fetch(new URL(path, root), { credentials: 'omit' }); }
    catch { throw new Unavailable(); }
    if (!response.ok) throw new Unavailable();
    const record = await response.json();
    return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: decodeBase64(record.iv),
      additionalData: encoder.encode(`peymaan-pages-v1/${config.vault}/${path}`), tagLength: 128 },
    key, decodeBase64(record.sealed)));
  }

  function importScript(path) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL(path, root).href;
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  }

  async function unzipBook(compressed) {
    if (typeof DecompressionStream === 'function') {
      try {
        const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
        return await new Response(stream).json();
      } catch { /* Older Safari can use the bundled decoder. */ }
    }
    return JSON.parse(decoder.decode(window.fflate.gunzipSync(compressed)));
  }

  async function enter(key, remember) {
    const bytes = await openEnvelope(config.catalog, key);
    const metadata = JSON.parse(decoder.decode(bytes));
    if (!Array.isArray(metadata.books) || metadata.books.length !== config.volumes.length ||
        metadata.books.some((book) => !config.volumes.includes(book.volume))) throw new Error('Invalid library envelope.');
    let persisted = true;
    if (remember) persisted = await keyAction('save', key).then(() => true, () => false);
    remembered = persisted;
    activeKey = key;
    const volumes = new Map(metadata.books.map((book) => [book.key, book.volume]));
    window.peymaanReaderData = { metadata, defaultTone: 'cream', storageKey: `${scopeName}:reading-v1`, async read(book) {
      const path = volumes.get(book);
      const current = activeKey;
      if (!current || !path) throw new Error('Library locked.');
      const bytes = await openEnvelope(path, current);
      if (current !== activeKey) throw new Error('Library locked.');
      return unzipBook(bytes);
    } };
    window.peymaanPageVault = { signOut };
    await importScript('app/reader.js');
    await importScript('app/pwa.js');
    surface.hidden = true;
    // The reader can open a bookmarked book during boot.
    if (byId('reader').hidden) byId('library').hidden = false;
    if (!persisted) {
      const status = byId('pwaAccountMessage');
      status.textContent = 'این مرورگر اجازهٔ ذخیرهٔ ورود را نداد.';
      status.hidden = false;
      setTimeout(() => { status.hidden = true; }, 5400);
    }
  }

  async function eraseOffline() {
    const registration = await browser?.getRegistration(root.href).catch(() => null);
    if (registration?.active && registration.scope === root.href) {
      const updated = await new Promise((resolve) => {
        const port = new MessageChannel();
        let timer = setTimeout(() => finish(false), 3500);
        function finish(value) {
          clearTimeout(timer);
          timer = null;
          port.port1.close();
          resolve(value);
        }
        port.port1.onmessage = ({ data }) => finish(data?.type === 'forgotten');
        registration.active.postMessage({ type: 'reader-offline-forget' }, [port.port2]);
      });
      if (updated) return;
    }
    if ('caches' in window) {
      const names = (await caches.keys()).filter((name) => name.startsWith(`${scopeName}:vault:`));
      await Promise.all(names.map((name) => caches.delete(name)));
    }
  }

  async function signOut() {
    if (!activeKey) return;
    if (remembered) await keyAction('forget');
    activeKey = null;
    channel?.postMessage({ type: 'signed-out' });
    await eraseOffline().catch(() => {});
  }

  channel?.addEventListener('message', ({ data }) => {
    if (data?.type === 'signed-out' && activeKey) {
      activeKey = null;
      location.replace(root.href);
    }
  });

  toggle.addEventListener('click', () => {
    const visible = password.type === 'password';
    password.type = visible ? 'text' : 'password';
    toggle.setAttribute('aria-pressed', String(visible));
    toggle.textContent = visible ? 'پنهان' : 'نمایش';
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!secure || busy) return;
    busy = true;
    notice.hidden = true;
    confirm.disabled = true;
    confirm.textContent = 'در حال باز کردن…';
    try {
      const name = username.value;
      const passcode = password.value;
      password.value = '';
      await enter(await keyFrom(name, passcode), true);
    } catch (error) {
      const message = error instanceof Unavailable ? 'برای آماده‌کردن کتاب‌ها در ورود اول، به اینترنت وصل شوید.' :
        error.name === 'OperationError' ? 'نام کاربری یا رمز عبور درست نیست.' : 'باز کردن کتاب‌خوان کامل نشد. صفحه را دوباره بارگیری کنید.';
      showForm(message);
    } finally {
      confirm.disabled = false;
      confirm.textContent = 'ورود';
      busy = false;
    }
  });

  async function restore() {
    if (!secure) {
      confirm.disabled = true;
      showForm('کتاب‌خوان را از نشانی HTTPS باز کنید.');
      return;
    }
    browser?.register('./sw.js', { scope: './', updateViaCache: 'none' }).catch(() => {});
    try {
      const saved = await keyAction('read');
      if (!saved) { showForm(); return; }
      await enter(saved, false);
    } catch (error) {
      if (error.name === 'OperationError') await keyAction('forget').catch(() => {});
      showForm(error instanceof Unavailable ? 'برای بارگیری کتابخانه به اینترنت وصل شوید.' : '');
    }
  }

  restore();
})();

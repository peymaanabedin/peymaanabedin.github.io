(() => {
  'use strict';

  const panel = document.getElementById('pwaPanel');
  const status = document.getElementById('pwaStatus');
  const progress = document.getElementById('pwaProgress');
  const retry = document.getElementById('pwaRetry');
  const install = document.getElementById('pwaInstall');
  const guide = document.getElementById('pwaInstallGuide');
  const accountNotice = document.getElementById('pwaAccountMessage');
  const exit = [...document.querySelectorAll('[data-reader-sign-out]')];
  const numbers = new Intl.NumberFormat('fa-IR', { useGrouping: false });
  const workerAPI = navigator.serviceWorker;
  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const appleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let installPrompt;
  let busy = false;
  let signingOut = false;
  let leaving = false;
  let workerReady;

  function show(state, text, canRetry = false) {
    panel.dataset.state = state;
    status.textContent = text;
    progress.hidden = state !== 'saving';
    retry.hidden = !canRetry;
  }

  function goToEntry() {
    if (leaving) return;
    leaving = true;
    const root = new URL('.', location.href);
    location.replace(root.href);
  }

  function withDeadline(promise, timeout) {
    let timer;
    const deadline = new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new Error('Service worker did not answer in time.')), timeout);
    });
    return Promise.race([promise, deadline]).finally(() => clearTimeout(timer));
  }

  async function getWorker() {
    if (!workerAPI) throw new Error('Service worker unavailable.');
    if (!workerReady) {
      workerReady = (async () => {
        const existing = await workerAPI.getRegistration('./');
        if (existing?.active && new URL(existing.scope).href === new URL('.', location.href).href) return existing.active;
        await workerAPI.register('./sw.js', { scope: './', updateViaCache: 'none' });
        return (await withDeadline(workerAPI.ready, 12000)).active;
      })().catch((error) => { workerReady = null; throw error; });
    }
    return workerReady;
  }

  function askWorker(worker, type, onProgress) {
    const channel = new MessageChannel();
    let timer;
    return new Promise((resolve, reject) => {
      const deadline = () => {
        clearTimeout(timer);
        timer = setTimeout(() => reject(new Error('Offline preparation did not finish.')), 45000);
      };
      channel.port1.onmessage = ({ data }) => {
        if (data.type === 'progress') {
          deadline();
          onProgress?.(data);
        } else {
          resolve(data);
        }
      };
      deadline();
      worker.postMessage({ type }, [channel.port2]);
    }).finally(() => { clearTimeout(timer); channel.port1.close(); });
  }

  function showReady(total) {
    show('ready', `${numbers.format(total)} کتاب برای مطالعهٔ آفلاین روی این دستگاه آماده‌اند.`);
  }

  async function prepare(manual = false) {
    if (busy || signingOut || leaving) return;
    busy = true;
    try {
      if (manual) await navigator.storage?.persist?.().catch(() => false);
      const worker = await getWorker();
      const saved = await askWorker(worker, 'reader-offline-status');
      if (saved.type === 'ready') {
        showReady(saved.total);
        if (saved.current || !navigator.onLine) return;
      }
      if (!navigator.onLine) {
        show('waiting', 'برای ذخیرهٔ کتاب‌ها یک‌بار به اینترنت وصل شوید.', true);
        return;
      }
      progress.value = 0;
      show('saving', 'در حال آماده‌سازی کتاب‌ها برای مطالعهٔ آفلاین…');
      const result = await askWorker(worker, 'reader-offline-prepare', (message) => {
        progress.max = message.total;
        progress.value = message.completed;
        show('saving', `${numbers.format(message.completed)} از ${numbers.format(message.total)} کتاب ذخیره شد.`);
      });
      if (result.type === 'locked') { goToEntry(); return; }
      if (result.type !== 'ready') throw new Error(result.reason || 'Offline library unavailable.');
      showReady(result.total);
    } catch (error) {
      console.warn('Offline library:', error.message);
      show('waiting', workerAPI ? 'ذخیرهٔ آفلاین کامل نشد. دوباره امتحان کنید.' : 'ذخیرهٔ آفلاین در این مرورگر در دسترس نیست.', Boolean(workerAPI));
    } finally { busy = false; }
  }

  const refreshInstall = () => {
    install.hidden = installed() || (!installPrompt && !appleMobile);
  };
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installPrompt = event;
    refreshInstall();
  });
  window.addEventListener('appinstalled', () => { installPrompt = null; install.hidden = true; });
  install.addEventListener('click', async () => {
    if (installPrompt) {
      const request = installPrompt;
      installPrompt = null;
      try { await request.prompt(); } catch { /* The browser still offers installation in its menu. */ }
      refreshInstall();
    } else if (appleMobile) guide.showModal();
  });
  document.getElementById('pwaCloseGuide').addEventListener('click', () => guide.close());
  retry.addEventListener('click', () => prepare(true));

  async function signOut() {
    if (signingOut || leaving) return;
    signingOut = true;
    for (const button of exit) button.disabled = true;
    try {
      const response = await fetch('./logout', { method: 'POST', credentials: 'same-origin', cache: 'no-store' });
      if (!response.ok) throw new Error('Sign-out failed.');
      goToEntry();
    } catch {
      accountNotice.textContent = 'خروج کامل نشد. دوباره امتحان کنید.';
      accountNotice.hidden = false;
      setTimeout(() => { accountNotice.hidden = true; }, 3300);
      signingOut = false;
      for (const button of exit) button.disabled = false;
    }
  }

  for (const button of exit) button.addEventListener('click', signOut);
  workerAPI?.addEventListener('message', ({ data }) => { if (data?.type === 'reader-signed-out') goToEntry(); });
  workerAPI?.addEventListener('controllerchange', () => { workerReady = null; if (!busy) prepare(); });
  window.addEventListener('online', () => prepare());
  async function checkSession() {
    if (!navigator.onLine || signingOut || leaving) return;
    try {
      const response = await fetch('./session', { cache: 'no-store', credentials: 'same-origin' });
      if (response.status === 401) goToEntry();
    } catch { /* An already prepared library can continue offline. */ }
  }
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      document.body.hidden = true;
      location.reload();
    }
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkSession(); });
  refreshInstall();
  prepare();
})();

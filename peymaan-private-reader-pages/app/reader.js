(() => {
  'use strict';

  const byId = (id) => document.getElementById(id);
  const ui = Object.fromEntries(`library brandHome librarySettings feature libraryCount searchBooks bookGrid emptySearch
    reader closeReader readingTitle readingSection openContents readerSettings readerStage readViewport readingFlow
    readerLoading readerError readingLine previousPage readingPage returnToText nextPage openPageJump swipeHint contentsDialog contentsBook
    closeContents contentsEntries settingsDialog closeSettings themes smallerFont fontSize largerFont settingsSample
    jumpForm jumpPage jumpStatus statusToast browserColor`.trim().split(/\s+/).map((id) => [id, byId(id)]));
  const readerFooter = ui.reader.querySelector('.reader-footer');
  readerFooter.append(ui.swipeHint);
  const pageWindow = element('div', 'page-window');
  pageWindow.append(ui.readingFlow);
  ui.readViewport.prepend(pageWindow);
  const transport = window.peymaanReaderData;
  const { books } = transport.metadata;
  const bookByKey = new Map(books.map((book) => [book.key, book]));
  const originalTitles = books.map((book) => book.originalTitle);
  const numbers = new Intl.NumberFormat('fa-IR', { useGrouping: false });
  const themeButtons = [...ui.themes.querySelectorAll('button[data-choice]')];
  const tones = new Set(themeButtons.map((button) => button.dataset.choice));
  const sizes = [15, 17, 19, 21, 23, 26, 29, 33, 38];
  const storeKey = transport?.storageKey ?? 'peymaan-abedinpour-reader-v1';
  const paginationKey = `${storeKey}-pages-v4`;
  const afterFrame = () => new Promise(requestAnimationFrame);
  const textRange = document.createRange();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let reading;
  let cachedBook;
  let libraryScroll = 0;
  let launchId = 0;
  let resizeFrame = 0;
  let toastTimer;
  let swipe;
  let swipeFrame = 0;
  let swipeHintTimer;
  let swipeHintShown = false;
  let pageMotion;
  let ignorePointerClick = 0;

  function getStorage() {
    for (const type of ['localStorage', 'sessionStorage']) {
      try {
        const area = window[type];
        const probe = `${storeKey}-probe`;
        area.setItem(probe, '1');
        area.removeItem(probe);
        return area;
      } catch (error) {
        // A browser can restrict storage for a standalone file.
      }
    }
    return null;
  }

  const storage = getStorage();
  let stored = {};
  try {
    stored = JSON.parse(storage?.getItem(storeKey) || '{}') || {};
  } catch (error) {
    // Start from defaults if saved data is unreadable.
  }
  const state = {
    tone: tones.has(stored.tone) ? stored.tone : transport?.defaultTone ?? (tones.has('cream') ? 'cream' : 'warm'),
    size: sizes.includes(stored.size) ? stored.size : 19,
    positions: Object.fromEntries(books.filter(({ key }) => stored.positions?.[key]?.part)
      .map(({ key }) => [key, stored.positions[key]])),
    recent: bookByKey.has(stored.recent) ? stored.recent : null,
    hasSwiped: stored.hasSwiped === true,
  };
  let paginationCache = new Map();
  try { paginationCache = new Map(JSON.parse(storage?.getItem(paginationKey) || '[]')); }
  catch (error) { /* Recompute any damaged cache. */ }

  function persist() {
    try { storage?.setItem(storeKey, JSON.stringify(state)); } catch (error) { /* Session and address remain usable. */ }
  }

  function readAddress() {
    const url = new URLSearchParams(location.hash.slice(1));
    const key = url.get('read');
    if (!bookByKey.has(key)) return null;
    return { key, position: {
      part: url.get('part') || 'reader-cover',
      node: url.has('node') ? Number(url.get('node')) : -1,
      offset: Number(url.get('at') || 0),
      page: Number(url.get('page') || 0),
    } };
  }

  function writeAddress() {
    const mark = reading?.position;
    let hash = '';
    if (mark) {
      const values = new URLSearchParams({ read: reading.meta.key, part: mark.part, page: mark.page });
      if (mark.node >= 0) {
        values.set('node', mark.node);
        values.set('at', mark.offset);
      }
      hash = `#${values}`;
    }
    if (location.hash === hash) return;
    try {
      history.replaceState(null, '', location.href.split('#')[0] + hash);
    } catch (error) {
      // Some local previewers restrict history updates.
    }
  }

  function element(tag, className = '', text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function normalize(value) {
    return value.normalize('NFKC').toLowerCase().replace(/[\u064e-\u065f\u0670]/g, '')
      .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[أإ]/g, 'ا').replace(/ؤ/g, 'و')
      .replace(/[^\p{L}\p{N}]+/gu, '');
  }

  for (const [index, book] of books.entries()) {
    book.searchText = normalize([book.title, book.author, book.coauthor, book.originalTitle || originalTitles[index]].join(' '));
  }

  function coverImage(book, className, lazy = false) {
    const cover = element('img', className);
    cover.alt = '';
    cover.width = 380;
    cover.height = 542;
    cover.decoding = 'async';
    if (lazy) cover.loading = 'lazy';
    cover.src = book.cover;
    return cover;
  }

  function drawFeature() {
    const resume = state.recent && state.positions[state.recent]?.part !== 'reader-cover';
    const book = bookByKey.get(resume ? state.recent : 'waldrop') || books[0];
    const copy = element('div', 'feature-copy');
    const action = element('button', 'feature-action', resume ? 'ادامهٔ مطالعه' : 'شروع مطالعه');
    action.type = 'button';
    const arrow = element('span', 'chevron left');
    arrow.setAttribute('aria-hidden', 'true');
    action.append(arrow);
    action.addEventListener('click', () => openBook(book.key));
    copy.append(element('span', 'feature-label', resume ? 'آخرین مطالعه' : 'پیشنهاد مطالعه'),
      element('h2', '', book.title), element('p', 'feature-author', book.author),
      element('p', 'feature-summary', book.summary), action);
    const art = element('div', 'feature-art');
    art.append(coverImage(book, 'feature-cover'));
    ui.feature.replaceChildren(copy, art);
  }

  function drawCatalog() {
    const query = normalize(ui.searchBooks.value);
    const visible = books.filter((book) => book.searchText.includes(query));
    const list = document.createDocumentFragment();
    for (const book of visible) {
      const item = element('button', 'book-card');
      item.type = 'button';
      item.dataset.key = book.key;
      item.style.setProperty('--book-paper', book.paper);
      const frame = element('span', 'book-frame');
      frame.append(coverImage(book, '', true));
      item.append(frame, element('span', 'book-name', book.title), element('span', 'book-author', book.author));
      const progress = state.positions[book.key]?.progress;
      if (progress > 0) {
        const percent = progress >= 1 ? 100 : Math.max(1, Math.min(99, Math.round(progress * 100)));
        const status = element('span', 'book-percent', `${numbers.format(percent)}٪ خوانده‌شده`);
        const bar = element('b');
        bar.style.setProperty('--value', `${percent}%`);
        bar.setAttribute('aria-hidden', 'true');
        status.append(bar);
        item.append(status);
      }
      list.append(item);
    }
    ui.bookGrid.replaceChildren(list);
    ui.emptySearch.hidden = visible.length > 0;
    ui.libraryCount.textContent = query ? `${numbers.format(visible.length)} کتاب از ${numbers.format(books.length)}` : `${numbers.format(books.length)} کتاب فارسی`;
  }

  async function unpack(key) {
    if (cachedBook?.key === key) return cachedBook.contents;
    if (transport) {
      const contents = await transport.read(key);
      cachedBook = { key, contents };
      return contents;
    }
    const binary = atob(byId(`data-${key}`).textContent.trim());
    const compressed = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) compressed[index] = binary.charCodeAt(index);
    let raw;
    if ('DecompressionStream' in window) {
      try {
        const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
        raw = await new Response(stream).text();
      } catch (error) {
        // Use the included decoder on Safari versions with partial stream support.
      }
    }
    if (raw === undefined) raw = new TextDecoder().decode(window.fflate.gunzipSync(compressed));
    const contents = JSON.parse(raw);
    cachedBook = { key, contents };
    return contents;
  }

  function setPreferences() {
    ui.reader.dataset.tone = state.tone;
    ui.contentsDialog.dataset.tone = state.tone;
    if (ui.reader.hidden) delete ui.settingsDialog.dataset.tone;
    else ui.settingsDialog.dataset.tone = state.tone;
    ui.settingsSample.dataset.tone = state.tone;
    ui.reader.style.setProperty('--read-size', `${state.size}px`);
    ui.settingsSample.style.setProperty('--sample-size', `${state.size}px`);
    ui.fontSize.value = `${numbers.format(state.size)} پیکسل`;
    ui.smallerFont.disabled = state.size === sizes[0];
    ui.largerFont.disabled = state.size === sizes.at(-1);
    for (const button of themeButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.choice === state.tone));
    }
    const paper = getComputedStyle(ui.reader).getPropertyValue('--paper').trim();
    document.documentElement.style.setProperty('--reading-paper', paper);
    ui.browserColor.content = ui.reader.hidden ? '#f6f7f0' : paper;
  }

  async function openBook(key, preferred) {
    const meta = bookByKey.get(key);
    if (!meta) return;
    const request = ++launchId;
    clearSwipe();
    pageMotion?.cancel();
    reading = null;
    if (!ui.library.hidden) libraryScroll = window.scrollY;
    ui.library.hidden = true;
    ui.reader.hidden = false;
    document.documentElement.classList.add('reading');
    window.scrollTo(0, 0);
    fitReaderFrame();
    ui.readingTitle.textContent = meta.title;
    ui.readingSection.textContent = '';
    ui.readingPage.textContent = '';
    ui.readingLine.style.width = '0%';
    ui.readingFlow.replaceChildren();
    ui.readerError.hidden = true;
    ui.readerLoading.hidden = false;
    ui.readerStage.setAttribute('aria-busy', 'true');
    ui.previousPage.disabled = true;
    ui.nextPage.disabled = true;
    ui.openContents.disabled = true;
    ui.openPageJump.disabled = true;
    ui.returnToText.hidden = true;
    setPreferences();
    try {
      await afterFrame();
      const book = await unpack(key);
      if (request !== launchId) return;
      let total = 0;
      const weights = book.parts.map((part) => {
        const cumulative = total;
        total += part.weight;
        return cumulative;
      });
      reading = { meta, book, weights, total, history: [], part: null, index: -1, page: 0, pages: 1, nodes: [] };
      const position = preferred || state.positions[key];
      const start = position && Object.hasOwn(book.anchors, position.part) ? book.anchors[position.part] : 0;
      await showPart(start, { position });
      if (request === launchId) {
        ui.openContents.disabled = false;
        ui.openPageJump.disabled = false;
        ui.readViewport.focus({ preventScroll: true });
        showSwipeHint();
      }
    } catch (error) {
      if (request !== launchId) return;
      console.error(error);
      ui.readerError.textContent = 'این کتاب باز نشد. به کتابخانه برگردید و دوباره امتحان کنید.';
      ui.readerError.hidden = false;
    } finally {
      if (request === launchId) {
        ui.readerLoading.hidden = true;
        ui.readerStage.setAttribute('aria-busy', 'false');
      }
    }
  }

  function closeBook() {
    const key = reading?.meta.key;
    ++launchId;
    clearSwipe();
    pageMotion?.cancel();
    hideSwipeHint();
    reading = null;
    writeAddress();
    ui.readingFlow.replaceChildren();
    ui.reader.hidden = true;
    ui.library.hidden = false;
    document.documentElement.classList.remove('reading');
    setPreferences();
    drawFeature();
    drawCatalog();
    window.scrollTo(0, libraryScroll);
    const card = key && ui.bookGrid.querySelector(`[data-key="${key}"]`);
    if (card && card.getBoundingClientRect().top >= 0 && card.getBoundingClientRect().bottom <= innerHeight) {
      card.focus({ preventScroll: true });
    } else {
      ui.brandHome.focus({ preventScroll: true });
    }
  }

  function fillContents(section, book) {
    const list = element('ol');
    for (const entry of book.toc) {
      if (entry.id === 'contents') continue;
      const row = element('li');
      const link = element('a');
      link.href = `#${entry.id}`;
      link.dataset.target = entry.id;
      link.append(element('span', '', entry.title), pageBadge());
      row.append(link);
      list.append(row);
    }
    section.append(element('h1', '', 'فهرست'), list);
  }

  function pageBadge() {
    return element('bdi', 'indexed-page');
  }

  function mountSection(flow, part, current) {
    flow.innerHTML = part.html;
    const section = flow.firstElementChild;
    if (part.id === 'contents') fillContents(section, current.book);
    const pictures = [];
    for (const image of section.querySelectorAll('img')) {
      image.decoding = 'async';
      if (image.hasAttribute('data-reader-cover')) {
        image.src = current.meta.cover;
        image.alt = `جلد ${current.meta.title}`;
      } else {
        const asset = current.book.assets[image.dataset.asset];
        if (asset) image.src = asset.src;
      }
      if (typeof image.decode === 'function') pictures.push(image.decode().catch(() => {}));
    }
    return { section, pictures };
  }

  async function showPart(index, options = {}) {
    const current = reading;
    const part = current?.book.parts[index];
    if (!part || current.busy) return;
    clearSwipe();
    pageMotion?.cancel();
    current.busy = true;
    current.index = index;
    current.part = part;
    current.slices = null;
    ui.readingSection.textContent = part.title;
    ui.readingFlow.classList.add('reading-flow-loading');
    const { section, pictures } = mountSection(ui.readingFlow, part, current);
    await afterFrame();
    await Promise.all([document.fonts?.ready, ...pictures]);
    if (current !== reading) return;
    current.nodes = readerTextNodes(section);
    current.busy = false;
    paginate(options);
    ui.readingFlow.classList.remove('reading-flow-loading');
  }

  function readerTextNodes(root) {
    const nodes = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.data.trim() && !node.parentElement.classList.contains('indexed-page') && node.parentElement.getClientRects().length) {
        nodes.push(node);
      }
    }
    return nodes;
  }

  function textRects(node) {
    textRange.selectNodeContents(node);
    return textRange.getClientRects();
  }

  function pageAt(y) {
    let low = 0;
    let high = reading.slices.length - 1;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (y >= reading.slices[middle].end) low = middle + 1;
      else high = middle;
    }
    return low;
  }

  function pageOfRect(rect, origin, center = false) {
    const y = rect.top + (center ? rect.height / 2 : 0);
    return pageAt((y - origin) / reading.scale);
  }

  function characterPage(node, offset, origin) {
    const start = Math.max(0, Math.min(node.length - 1, offset));
    textRange.setStart(node, start);
    textRange.setEnd(node, start + 1);
    const rect = textRange.getClientRects()[0];
    return rect && rect.height ? pageOfRect(rect, origin, true) : null;
  }

  function sectionAnchor(id) {
    const target = ui.readingFlow.querySelector(`#${CSS.escape(id)}`);
    if (!target) return null;
    const origin = ui.readingFlow.getBoundingClientRect().top;
    const rect = target.getClientRects()[0];
    if (rect?.height) return pageOfRect(rect, origin);
    const nextRect = target.nextElementSibling?.getClientRects()[0];
    return nextRect ? pageOfRect(nextRect, origin) : null;
  }

  function readingLayout() {
    const viewport = ui.readViewport;
    const bounds = viewport.getBoundingClientRect();
    const width = viewport.clientWidth;
    const height = Math.floor(Math.min(bounds.bottom, readerFooter.getBoundingClientRect().top) - bounds.top);
    if (!width || height <= 0) return null;
    const padding = getComputedStyle(viewport);
    const top = parseFloat(padding.getPropertyValue('--page-top')) || 0;
    const bottom = parseFloat(padding.getPropertyValue('--page-bottom')) || 0;
    const capacity = Math.max(1, Math.floor(height - top - bottom));
    return { width, height, capacity, size: state.size };
  }

  function sizeFlow(flow, layout) {
    const { width, capacity, size } = layout;
    flow.style.setProperty('--reader-cover-height', `${capacity}px`);
    flow.style.setProperty('--figure-max', `${Math.max(1, Math.floor(Math.min(capacity * .46, capacity - size * 3.2)))}px`);
    flow.dataset.large = String((size >= 23 && width < 460) || (size >= 26 && width < 600));
  }

  function measurePages(flow, capacity, nodes) {
    if (flow.firstElementChild?.classList.contains('reader-cover')) return [{ start: 0, end: capacity, node: -1 }];
    const bounds = flow.getBoundingClientRect();
    const rects = [];
    const include = (rect, node) => {
      if (rect.width <= 0 || rect.height <= 0) return;
      const start = Math.floor(rect.top - bounds.top - 2);
      const end = Math.max(start + 1, Math.ceil(rect.bottom - bounds.top + 2));
      rects.push({ start, end, node });
    };
    for (const [index, node] of nodes.entries()) {
      for (const rect of textRects(node)) include(rect, index);
    }
    // Keep an illustration or a table/contents row together when it fits on one page.
    for (const block of flow.querySelectorAll('img, hr, .scene, .reader-contents li, tr, .chapter-head, .part-banner')) {
      const rect = block.getBoundingClientRect();
      if (block.tagName === 'IMG' || rect.height + 4 <= capacity) include(rect, -1);
    }
    if (!rects.length) return [{ start: 0, end: 1, node: -1 }];
    rects.sort((a, b) => a.start - b.start || a.end - b.end);

    // Overlapping runs, marks and inline references share an indivisible vertical band.
    const bands = [];
    for (const rect of rects) {
      const prior = bands.at(-1);
      if (prior && rect.start < prior.end) {
        prior.end = Math.max(prior.end, rect.end);
        if (rect.node >= 0 && (prior.node < 0 || rect.node < prior.node)) prior.node = rect.node;
      } else {
        bands.push(rect);
      }
    }
    const pages = [];
    const origin = Math.min(0, bands[0].start);
    let slice = { start: bands[0].end - origin <= capacity ? origin : bands[0].start, end: 0, node: -1 };
    for (const band of bands) {
      if (slice.end && band.end - slice.start > capacity) {
        pages.push(slice);
        slice = { start: band.start, end: 0, node: -1 };
      }
      slice.end = band.end;
      if (slice.node < 0 && band.node >= 0) slice.node = band.node;
    }
    pages.push(slice);
    return pages;
  }

  function paginate({ position, anchor, fromEnd = false, page: requestedPage } = {}) {
    if (!reading?.part || reading.busy) return;
    const layout = readingLayout();
    if (!layout) return;
    const flow = ui.readingFlow;
    clearSwipe();
    pageMotion?.cancel();
    reading.stride = layout.width;
    const previous = reading.layout;
    reading.layout = layout;
    if (!reading.slices || previous.width !== layout.width || previous.capacity !== layout.capacity || previous.size !== layout.size) {
      sizeFlow(flow, layout);
      flow.style.removeProperty('--reader-offset');
      flow.style.removeProperty('--reader-scale');
      reading.scale = 1;
      pageWindow.scrollTop = 0;
      reading.slices = measurePages(flow, layout.capacity, reading.nodes);
      reading.pages = reading.slices.length;
    }
    ensurePageIndex(layout);
    const origin = flow.getBoundingClientRect().top;
    let page = requestedPage ?? (fromEnd ? reading.pages - 1 : 0);
    let restored;
    if (anchor) {
      page = sectionAnchor(anchor) ?? 0;
    } else if (position?.part === reading.part.id) {
      const node = reading.nodes[position.node];
      const character = node && characterPage(node, Number(position.offset) || 0, origin);
      page = character ?? (Number(position.page) || 0);
      if (character != null) restored = { node: position.node, offset: position.offset };
    }
    displayPage(page, restored);
  }

  function numberSections(plan) {
    let before = 0;
    plan.starts = [];
    for (const count of plan.counts) {
      if (!count) break;
      plan.starts.push(before + 1);
      before += count;
    }
    plan.available = before;
    plan.total = plan.starts.length === plan.counts.length ? before : null;
    if (!plan.total) return;
    paginationCache.delete(plan.key);
    paginationCache.set(plan.key, [...plan.counts]);
    if (paginationCache.size > 24) paginationCache.delete(paginationCache.keys().next().value);
    try { storage?.setItem(paginationKey, JSON.stringify([...paginationCache])); }
    catch (error) { /* Page numbers are available in memory. */ }
  }

  function ensurePageIndex(layout) {
    const key = `${reading.meta.key}:${layout.width}:${layout.capacity}:${layout.size}`;
    let plan = reading.pagination;
    if (plan?.key !== key) {
      const cached = paginationCache.get(key);
      const length = reading.book.parts.length;
      const usable = Array.isArray(cached) && cached.length === length &&
        cached.every((count) => Number.isSafeInteger(count) && count > 0);
      plan = { key, counts: usable ? [...cached] : Array(length).fill(0) };
      reading.pagination = plan;
    }
    if (!plan.starts || plan.counts[reading.index] !== reading.pages) {
      plan.counts[reading.index] = reading.pages;
      numberSections(plan);
    }
    if (!plan.total && !plan.started) {
      plan.started = true;
      const current = reading;
      setTimeout(() => buildPageIndex(current, plan, layout), 90);
    }
  }

  async function buildPageIndex(current, plan, layout) {
    const active = () => reading === current && reading.pagination === plan && state.size === layout.size;
    if (!active()) { plan.started = false; return; }
    const viewport = element('div', 'read-viewport pagination-viewport');
    viewport.setAttribute('aria-hidden', 'true');
    viewport.inert = true;
    viewport.style.width = `${layout.width}px`;
    viewport.style.height = `${layout.height}px`;
    const probe = element('div', 'page-window');
    const flow = element('article', 'flow');
    sizeFlow(flow, layout);
    probe.append(flow);
    viewport.append(probe);
    ui.readerStage.append(viewport);
    try {
      if (document.fonts) {
        await Promise.all([...document.fonts].map((face) => face.load().catch(() => {})));
      }
      for (const [index, part] of current.book.parts.entries()) {
        if (plan.counts[index]) continue;
        await afterFrame();
        if (!active()) return;
        const { section, pictures } = mountSection(flow, part, current);
        section.removeAttribute('id');
        for (const node of section.querySelectorAll('[id]')) node.removeAttribute('id');
        await Promise.all(pictures);
        if (!active()) return;
        if (!plan.counts[index]) {
          plan.counts[index] = measurePages(flow, layout.capacity, readerTextNodes(section)).length;
          numberSections(plan);
        }
        if (!current.busy) refreshPageNumbers();
        if (current.pendingPage && ui.contentsDialog.open && (plan.total || current.pendingPage <= plan.available)) {
          goToPage(current.pendingPage);
        }
      }
    } catch (error) {
      console.error(error);
      if (active() && ui.contentsDialog.open) ui.jumpStatus.textContent = 'شماره‌گذاری کامل نشد. فهرست را دوباره باز کنید.';
    } finally {
      plan.started = false;
      viewport.remove();
    }
  }

  function refreshPageNumbers() {
    const plan = reading.pagination;
    const first = plan?.starts[reading.index];
    const page = numbers.format((first || 1) + reading.page);
    const label = first ? (plan.total ? `صفحهٔ ${page} از ${numbers.format(plan.total)}` : `صفحهٔ ${page}`) :
      `صفحهٔ ${page} از ${numbers.format(reading.pages)} این بخش`;
    if (ui.readingPage.textContent !== label) ui.readingPage.textContent = label;
    const fillNumbers = (scope) => {
      for (const badge of scope.querySelectorAll('.indexed-page')) {
        const row = badge.parentElement;
        const start = plan?.starts[reading.book.anchors[row.dataset.target]];
        const label = start ? numbers.format(start) : '';
        if (badge.textContent !== label) {
          badge.textContent = label;
          if (start) row.setAttribute('aria-label', `${row.firstElementChild.textContent}، صفحهٔ ${label}`);
          else row.removeAttribute('aria-label');
        }
      }
    };
    if (reading.part.id === 'contents') fillNumbers(ui.readingFlow);
    if (ui.contentsDialog.open) {
      fillNumbers(ui.contentsEntries);
      if (!ui.jumpPage.hasAttribute('aria-invalid')) {
        const status = plan?.total ? `شماره‌های ۱ تا ${numbers.format(plan.total)}` :
          reading.pendingPage ? 'پس از شماره‌گذاری، صفحهٔ انتخابی باز می‌شود.' : 'در حال شماره‌گذاری صفحه‌ها…';
        if (ui.jumpStatus.textContent !== status) ui.jumpStatus.textContent = status;
      }
    }
  }

  function firstTextPosition(page) {
    const index = reading.slices[page].node;
    if (index < 0) return { node: -1, offset: 0 };
    const node = reading.nodes[index];
    const origin = ui.readingFlow.getBoundingClientRect().top;
    const first = [...textRects(node)].find((rect) => rect.width && rect.height);
    if (!first || pageOfRect(first, origin, true) >= page) return { node: index, offset: 0 };
    let start = 0;
    let end = node.length - 1;
    while (start < end) {
      const offset = Math.floor((start + end) / 2);
      if ((characterPage(node, offset, origin) ?? page) < page) start = offset + 1;
      else end = offset;
    }
    return { node: index, offset: start };
  }

  function displayPage(index, restored) {
    const { part, pages, layout } = reading;
    pageMotion?.cancel();
    reading.page = Math.max(0, Math.min(pages - 1, index));
    const slice = reading.slices[reading.page];
    const height = slice.end - slice.start;
    // At very small heights an indivisible band can be taller than a page.
    reading.scale = Math.min(1, layout.capacity / height);
    pageWindow.style.setProperty('--reader-page-height', `${Math.min(layout.capacity, height * reading.scale)}px`);
    pageWindow.style.removeProperty('--reader-drag');
    ui.readingFlow.style.setProperty('--reader-offset', `${-slice.start * reading.scale}px`);
    ui.readingFlow.style.setProperty('--reader-scale', String(reading.scale));
    // Focusing a link inside an overflow container can introduce native scroll on older browsers.
    ui.readViewport.scrollLeft = 0;
    ui.readViewport.scrollTop = 0;
    pageWindow.scrollLeft = 0;
    pageWindow.scrollTop = 0;
    const { page } = reading;
    const partProgress = reading.index === reading.book.parts.length - 1 ? 1 :
      (reading.weights[reading.index] + part.weight * page / pages) / reading.total;
    const fragment = restored ?? firstTextPosition(page);
    reading.position = { part: part.id, ...fragment, page, progress: partProgress };
    state.positions[reading.meta.key] = reading.position;
    if (part.id !== 'reader-cover') state.recent = reading.meta.key;
    persist();
    writeAddress();
    ui.readingLine.style.width = `${partProgress * 100}%`;
    refreshPageNumbers();
    ui.previousPage.disabled = reading.index === 0 && page === 0;
    ui.nextPage.disabled = reading.index === reading.book.parts.length - 1 && page === pages - 1;
    ui.returnToText.hidden = reading.history.length === 0;
  }

  async function turn(direction, start) {
    if (!reading?.part || reading.busy) return;
    const current = reading;
    if ((direction > 0 ? ui.nextPage : ui.previousPage).disabled) {
      if (start !== undefined) animatePage(start, 0, 165);
      return;
    }
    const wanted = current.page + direction;
    if (wanted >= 0 && wanted < current.pages) displayPage(wanted);
    else await showPart(current.index + direction, { fromEnd: direction < 0 });
    if (reading === current && start !== undefined) {
      animatePage(-direction * Math.min(54, current.stride * .14), 0, 190, true);
    }
  }

  function announce(message) {
    ui.statusToast.textContent = message;
    ui.statusToast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { ui.statusToast.hidden = true; }, 2450);
  }

  function jump(id, remember) {
    if (!reading?.part || reading.busy) return;
    if (!Object.hasOwn(reading.book.anchors, id)) {
      announce('این نشانی در کتاب پیدا نشد.');
      return;
    }
    const target = reading.book.anchors[id];
    if (remember) {
      reading.history.push(reading.position);
      if (reading.history.length > 16) reading.history.shift();
    } else {
      reading.history.length = 0;
    }
    if (target === reading.index) displayPage(sectionAnchor(id) ?? 0);
    else showPart(target, { anchor: id });
  }

  function backToReference() {
    if (!reading || reading.busy) return;
    const position = reading.history.pop();
    if (!position) return;
    const part = reading.book.anchors[position.part];
    if (part === reading.index) paginate({ position });
    else showPart(part, { position });
  }

  function goToPage(number) {
    if (!reading?.part || reading.busy) return;
    const plan = reading.pagination;
    reading.pendingPage = null;
    const total = plan?.total;
    if (!Number.isSafeInteger(number) || number < 1 || (total && number > total)) {
      ui.jumpPage.setAttribute('aria-invalid', 'true');
      ui.jumpStatus.textContent = total ? `شماره‌ای بین ۱ و ${numbers.format(total)} وارد کنید.` : 'یک شمارهٔ صفحهٔ معتبر وارد کنید.';
      ui.jumpPage.focus({ preventScroll: true });
      return;
    }
    ui.jumpPage.removeAttribute('aria-invalid');
    if (!plan || number > plan.available) {
      reading.pendingPage = number;
      ui.jumpStatus.textContent = 'پس از شماره‌گذاری، صفحهٔ انتخابی باز می‌شود.';
      return;
    }
    const section = plan.starts.findIndex((start, index) => number < start + plan.counts[index]);
    const page = number - plan.starts[section];
    reading.history.length = 0;
    ui.contentsDialog.close();
    if (section === reading.index) displayPage(page);
    else showPart(section, { page });
  }

  function openContents(focusPage = false) {
    if (!reading?.part || reading.busy) return;
    hideSwipeHint();
    if (reading.layout) ensurePageIndex(reading.layout);
    ui.contentsBook.textContent = reading.meta.title;
    ui.jumpPage.value = '';
    ui.jumpPage.removeAttribute('aria-invalid');
    const list = document.createDocumentFragment();
    for (const entry of reading.book.toc) {
      const button = element('button', 'contents-entry');
      button.type = 'button';
      button.dataset.target = entry.id;
      button.dataset.rank = entry.rank;
      button.append(element('span', '', entry.title), pageBadge());
      if (entry.id === reading.part.id) button.setAttribute('aria-current', 'location');
      list.append(button);
    }
    ui.contentsEntries.replaceChildren(list);
    ui.contentsDialog.showModal();
    ui.contentsDialog.scrollTop = 0;
    refreshPageNumbers();
    (focusPage ? ui.jumpPage : ui.closeContents).focus({ preventScroll: true });
  }

  function restoreAfterResize() {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      fitReaderFrame();
      if (reading?.position && !reading.busy) paginate({ position: reading.position });
    });
  }

  function fitReaderFrame() {
    if (ui.reader.hidden || (ui.contentsDialog.open && document.activeElement === ui.jumpPage)) return;
    const visual = window.visualViewport;
    if (visual && visual.scale > 1.02) { finishSwipe(null); return; }
    const height = Math.floor(Math.min(window.innerHeight, visual?.height || window.innerHeight));
    const top = Math.max(0, Math.floor(visual?.offsetTop || 0));
    const { style } = ui.reader;
    const previous = style.getPropertyValue('--reader-frame-height');
    if (height > 0 && previous !== `${height}px`) style.setProperty('--reader-frame-height', `${height}px`);
    if (style.getPropertyValue('--reader-frame-top') !== `${top}px`) style.setProperty('--reader-frame-top', `${top}px`);
  }

  function onViewportChange() {
    if (window.visualViewport?.scale > 1.02) finishSwipe(null);
    else restoreAfterResize();
  }

  function changeSize(direction) {
    const size = sizes[sizes.indexOf(state.size) + direction];
    if (!size) return;
    state.size = size;
    setPreferences();
    persist();
    restoreAfterResize();
  }

  function showSwipeHint() {
    if (swipeHintShown || state.hasSwiped || !navigator.maxTouchPoints) return;
    swipeHintShown = true;
    ui.swipeHint.hidden = false;
    swipeHintTimer = setTimeout(hideSwipeHint, 3400);
  }

  function hideSwipeHint() {
    clearTimeout(swipeHintTimer);
    ui.swipeHint.hidden = true;
  }

  function animatePage(start, end, duration, entering = false) {
    pageMotion?.cancel();
    if (reducedMotion.matches || typeof pageWindow.animate !== 'function' || start === end) return;
    const motion = pageWindow.animate([
      { transform: `translateX(${start}px)`, opacity: entering ? .68 : 1 },
      { transform: `translateX(${end}px)`, opacity: 1 },
    ], { duration, easing: 'cubic-bezier(.22,.74,.24,1)' });
    pageMotion = motion;
    const forget = () => { if (pageMotion === motion) pageMotion = null; };
    motion.addEventListener('finish', forget, { once: true });
    motion.addEventListener('cancel', forget, { once: true });
  }

  function clearSwipe() {
    const pointer = swipe?.id;
    swipe = null;
    cancelAnimationFrame(swipeFrame);
    ui.readViewport.classList.remove('is-dragging');
    pageWindow.style.removeProperty('--reader-drag');
    if (pointer != null && ui.readViewport.hasPointerCapture(pointer)) ui.readViewport.releasePointerCapture(pointer);
  }

  function startSwipe(event) {
    if (event.pointerType !== 'touch') return;
    if (!event.isPrimary) {
      finishSwipe(null);
      return;
    }
    ignorePointerClick = 0;
    if (!reading?.part || reading.busy || window.visualViewport?.scale > 1.02 || window.getSelection()?.isCollapsed === false ||
        event.clientX <= 24 || event.clientX >= innerWidth - 24) return;
    swipe = { id: event.pointerId, x: event.clientX, y: event.clientY, locked: false, samples: [{ x: event.clientX, time: event.timeStamp }] };
  }

  function moveSwipe(event) {
    if (swipe?.id !== event.pointerId) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    if (!swipe.locked) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { clearSwipe(); return; }
      if (Math.abs(dx) < 11 || Math.abs(dx) < Math.abs(dy) * 1.32) return;
      swipe.locked = true;
      pageMotion?.cancel();
      ui.readViewport.setPointerCapture(event.pointerId);
      ui.readViewport.classList.add('is-dragging');
      hideSwipeHint();
    }
    const direction = Math.sign(dx);
    const neighbor = reading.page + direction;
    const distance = Math.abs(dx);
    swipe.samples = swipe.samples.filter(({ time }) => event.timeStamp - time <= 125);
    swipe.samples.push({ x: event.clientX, time: event.timeStamp });
    const offset = neighbor >= 0 && neighbor < reading.pages ?
      Math.min(distance, reading.stride * .95) : Math.min(42, distance * .25);
    cancelAnimationFrame(swipeFrame);
    if (!reducedMotion.matches) {
      swipeFrame = requestAnimationFrame(() => pageWindow.style.setProperty('--reader-drag', `${offset * direction}px`));
    }
  }

  function finishSwipe(event) {
    const gesture = swipe;
    if (!gesture || (event && gesture.id !== event.pointerId)) return;
    const displacement = parseFloat(pageWindow.style.getPropertyValue('--reader-drag')) || 0;
    clearSwipe();
    if (!gesture.locked || !reading?.part || reading.busy) return;
    ignorePointerClick = performance.now() + 320;
    const dx = event ? event.clientX - gesture.x : 0;
    const dy = event ? event.clientY - gesture.y : 0;
    const recent = event && gesture.samples.find(({ time }) => event.timeStamp - time <= 120 && event.timeStamp > time);
    const speed = recent ? (event.clientX - recent.x) / (event.timeStamp - recent.time) : 0;
    const distance = Math.abs(dx);
    const threshold = Math.min(105, Math.max(49, reading.stride * .17));
    const flick = distance >= 32 && Math.abs(speed) > .42 && Math.sign(speed) === Math.sign(dx);
    const direction = Math.sign(dx);
    if (distance > Math.abs(dy) * 1.2 && (distance >= threshold || flick)) {
      if (!(direction > 0 ? ui.nextPage : ui.previousPage).disabled) {
        state.hasSwiped = true;
        persist();
      }
      turn(direction, displacement);
    } else {
      animatePage(displacement, 0, 165);
    }
  }

  ui.brandHome.addEventListener('click', (event) => {
    event.preventDefault();
    window.scrollTo(0, 0);
  });
  ui.searchBooks.addEventListener('input', drawCatalog);
  ui.bookGrid.addEventListener('click', (event) => {
    const button = event.target.closest('.book-card');
    if (button) openBook(button.dataset.key);
  });
  ui.closeReader.addEventListener('click', closeBook);
  ui.previousPage.addEventListener('click', () => turn(-1));
  ui.nextPage.addEventListener('click', () => turn(1));
  ui.openContents.addEventListener('click', () => openContents());
  ui.openPageJump.addEventListener('click', () => openContents(true));
  ui.closeContents.addEventListener('click', () => ui.contentsDialog.close());
  ui.contentsDialog.addEventListener('close', () => { if (reading) reading.pendingPage = null; onViewportChange(); });
  ui.jumpForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = ui.jumpPage.value.trim().replace(/[۰-۹]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))
      .replace(/[٠-٩]/g, (digit) => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit));
    goToPage(/^\d+$/.test(value) ? Number(value) : NaN);
  });
  ui.jumpPage.addEventListener('input', () => {
    if (!reading) return;
    reading.pendingPage = null;
    ui.jumpPage.removeAttribute('aria-invalid');
    refreshPageNumbers();
  });
  ui.contentsEntries.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-target]');
    if (!button) return;
    ui.contentsDialog.close();
    jump(button.dataset.target, false);
  });
  for (const opener of [ui.librarySettings, ui.readerSettings]) {
    opener.addEventListener('click', () => { hideSwipeHint(); ui.settingsDialog.showModal(); });
  }
  ui.closeSettings.addEventListener('click', () => ui.settingsDialog.close());
  for (const sheet of [ui.contentsDialog, ui.settingsDialog]) {
    sheet.addEventListener('click', (event) => {
      if (event.target !== sheet) return;
      const rect = sheet.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) sheet.close();
    });
  }
  ui.themes.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-choice]');
    if (!button || !tones.has(button.dataset.choice)) return;
    state.tone = button.dataset.choice;
    setPreferences();
    persist();
  });
  ui.smallerFont.addEventListener('click', () => changeSize(-1));
  ui.largerFont.addEventListener('click', () => changeSize(1));
  ui.readingFlow.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    event.preventDefault();
    jump(link.getAttribute('href').slice(1), true);
  });
  ui.readingFlow.addEventListener('focusin', (event) => {
    if (!reading?.part || reading.busy || !event.target.matches('a,button')) return;
    const rect = event.target.getClientRects()[0];
    if (!rect) return;
    const page = pageOfRect(rect, ui.readingFlow.getBoundingClientRect().top, true);
    if (page !== reading.page) displayPage(page);
  });
  ui.returnToText.addEventListener('click', backToReference);
  ui.readViewport.addEventListener('pointerdown', startSwipe);
  ui.readViewport.addEventListener('pointermove', moveSwipe);
  ui.readViewport.addEventListener('pointerup', finishSwipe);
  ui.readViewport.addEventListener('pointercancel', (event) => { if (swipe?.id === event.pointerId) finishSwipe(null); });
  ui.readViewport.addEventListener('lostpointercapture', (event) => {
    if (event.target === ui.readViewport && swipe?.id === event.pointerId) finishSwipe(null);
  });
  ui.readViewport.addEventListener('click', (event) => {
    if (event.detail > 0 && performance.now() < ignorePointerClick) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, { capture: true });
  ui.reader.addEventListener('touchmove', (event) => {
    if (event.cancelable && event.touches.length === 1 && window.getSelection()?.isCollapsed !== false) event.preventDefault();
  }, { passive: false });
  ui.reader.addEventListener('wheel', (event) => {
    if (event.cancelable && !event.ctrlKey && !event.metaKey) event.preventDefault();
  }, { passive: false });
  window.visualViewport?.addEventListener('resize', onViewportChange);
  window.visualViewport?.addEventListener('scroll', onViewportChange, { passive: true });
  window.addEventListener('resize', onViewportChange);
  document.addEventListener('keydown', (event) => {
    if (!reading || ui.contentsDialog.open || ui.settingsDialog.open || event.altKey || event.metaKey || event.ctrlKey) return;
    const forward = ['ArrowLeft', 'PageDown'].includes(event.key);
    const backward = ['ArrowRight', 'PageUp'].includes(event.key);
    if (!forward && !backward) return;
    event.preventDefault();
    turn(forward ? 1 : -1);
  });
  if ('ResizeObserver' in window) new ResizeObserver(restoreAfterResize).observe(ui.readViewport);
  window.addEventListener('pagehide', persist);
  window.addEventListener('hashchange', () => {
    const destination = readAddress();
    if (destination) openBook(destination.key, destination.position);
    else if (!ui.reader.hidden) closeBook();
  });

  drawFeature();
  drawCatalog();
  setPreferences();
  const destination = readAddress();
  if (destination) openBook(destination.key, destination.position);
})();

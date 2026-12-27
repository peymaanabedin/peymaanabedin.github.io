"use strict";

(() => {
  const data = window.MARIA ?? { recipes: [], guides: [], assets: [] };
  const icons = window.MARIA_ICONS ?? {};
  const topics = window.MARIA_GUIDE ?? [];
  const phone = location.origin === "https://appassets.androidplatform.net" ? window.MariaAndroid : null;
  const publishers = {dk:"DK Publishing",sally:"Clarkson Potter / Ten Speed",mom:"The Harvard Common Press · Quarto",dorie:"Houghton Mifflin Harcourt",rose:"William Morrow · HarperCollins"};
  const books = {
    dk: { name: "شیرینی‌پزی تصویری DK", en: "Illustrated Step-by-Step Baking", author: "کارولین برترتون", icon: "book-open", tone: "" },
    sally: { name: "شیرینی‌پزی سالی", en: "Sally’s Baking 101", author: "سالی مک‌کنی", icon: "heart", tone: "gold" },
    mom: { name: "مامان عاشق شیرینی‌پزی است", en: "Mom Loves Baking", author: "لیز سالیوان اود", icon: "cake-slice", tone: "" },
    dorie: { name: "شیرینی‌پزی دوری گرین‌اسپن", en: "Baking: From My Home to Yours", author: "دوری گرین‌اسپن", icon: "sparkles", tone: "gold" },
    rose: { name: "کتاب جامع کیک رُز", en: "The Cake Bible, 35th Anniversary Edition", author: "رُز لوی برنباوم و وودی وولستن", icon: "book-open", tone: "gold" },
    maria: { name: "کیک‌های ماریا", en: "Maria’s Cakes", author: "دستورهای اختصاصی", icon: "cake-slice", tone: "" },
  };
  const cakeSeries = [["", "همهٔ کیک‌ها"], ["classic", "کیک ساده"], ["chocolate", "کیک شکلاتی"], ["wet", "کیک شکلاتی خیس"]];
  const groups = [
    { id: "cake", label: "کیک و کاپ‌کیک", short: "کیک", icon: "cake-slice", tone: "pink", chapters: ["cakes", "occasion", "small", "cheesecake"] },
    { id: "cookie", label: "کوکی و براونی", short: "کوکی", icon: "cookie", tone: "gold", chapters: ["cookies", "bars", "treats"] },
    { id: "loaf", label: "نان و خمیر", short: "نان", icon: "wheat", tone: "green", chapters: ["bread", "flat"] },
    { id: "pastry", label: "تارت و شیرینی", short: "تارت", icon: "croissant", tone: "lilac", chapters: ["pastry", "pies", "savory", "meringue"] },
    { id: "brunch", label: "صبحانه و مافین", short: "مافین", icon: "coffee", tone: "peach", chapters: ["quick", "brunch", "loaves"] },
    { id: "dessert", label: "دسر و بستنی", short: "دسر", icon: "snowflake", tone: "pink", chapters: ["dessert"] },
    { id: "base", label: "دستورهای پایه", short: "پایه", icon: "utensils", tone: "green", chapters: ["base"] },
    { id: "gluten", label: "بدون گلوتن", short: "بدون گلوتن", icon: "nut", tone: "green", chapters: ["gluten"] },
    { id: "holiday", label: "شیرینی مناسبتی", short: "مناسبتی", icon: "sparkles", tone: "lilac", chapters: ["holiday"] },
  ];
  const nav = [
    ["home", "خانه", "house"], ["recipes", "دستورها", "search"],
    ["saved", "ذخیره‌ها", "bookmark"], ["guide", "راهنما", "book-open-text"],
  ];
  const $ = (selector, root = document) => root.querySelector(selector);
  const main = $("#main");
  const tabs = $("#tabs");
  const top = $("#topbar");
  const shell = $("#app");
  const dialog = $("#dialog");
  const toast = $("#toast");
  const all = [...data.recipes, ...data.guides];
  const byId = new Map(all.map(recipe => [recipe.id, recipe]));
  const scrolls = new Map();
  const catalogStates = new Map();
  const digits = new Intl.NumberFormat("fa-IR");
  const recipeCounts = Object.fromEntries(Object.keys(books).map(book => [book, data.recipes.filter(r => r.book === book).length]));
  const normalize = value => String(value ?? "").toLowerCase().normalize("NFKC")
    .replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[َ-ٟـ]/g, "")
    .replace(/[۰-۹]/g, ch => "۰۱۲۳۴۵۶۷۸۹".indexOf(ch))
    .replace(/[٠-٩]/g, ch => "٠١٢٣٤٥٦٧٨٩".indexOf(ch))
    .replace(/[\u200c\u200d]/g, " ").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const squash = value => normalize(value).replace(/\s/g, "");
  const index = new Map(data.recipes.map(recipe => [
    recipe.id, squash([recipe.title, recipe.en, recipe.search, books[recipe.book]?.author, books[recipe.book]?.en,
      cakeSeries.find(([key]) => key === recipe.series)?.[1],
      ...recipe.ingredients.flatMap(group => group.items.map(item => typeof item === "string" ? item : item.text)),
      ...recipe.notes.filter(note => note.kind === "variant").map(note => note.title)].join(" ")),
  ]));

  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem("maria." + key)) ?? fallback; }
    catch { return fallback; }
  }

  function write(key, value) {
    try { localStorage.setItem("maria." + key, JSON.stringify(value)); }
    catch { /* The open tab still works when storage is disabled. */ }
  }

  const saved = new Set(read("saved", []));
  const checks = read("checks", {});
  const progressByRecipe = read("cooking", {});
  let recent = read("recent", "");
  let bigType = read("bigType", false);
  const categoryPhotos = ["maria-cake-10", "sally-s06", "dk-408-2", "dk-288-1", "dk-508-1", "dorie-017-01", "dorie-0006-12", "mom-061", "mom-231"];
  const featuredRecipes = [...new Set([data.featured?.[0], "maria-cake-10", "dk-288-1", "sally-s06"])].map(k => byId.get(k)).filter(r => r?.cover);
  let featurePosition = 0;
  const remembered = r => Math.max(1, Math.min(Number(progressByRecipe[r.id]) || 1, r.steps.length));
  const cookUrl = (r, n = remembered(r)) => `#cook/${r.id}/${n}`;
  const pageSize = 24;
  const filters = { q: "", group: "", book: "", level: "", series: "", limit: pageSize };
  let catalogMatches = [];
  let categoryScroll = 0;
  const catalogObserver = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
    const edge = $("#catalog-edge");
    if (edge && entries.some(entry => entry.target === edge && entry.isIntersecting)) loadMore();
  }, { root: main, rootMargin: "0px 0px -90px 0px" }) : null;
  let route = { page: "", path: "" };
  let listBack = "#recipes";
  let toastId = 0;
  let searchId = 0;
  let offline = { done: read("offline", ""), pending: false, loaded: 0, total: data.assets.length, failed: false };
  let installEvent = null;
  let worker = null;
  let timer = read("timer", { end: 0, remaining: 0 });
  let timerObserved = timer.end;
  let wakeLock = null;
  let overlayAnchor = null;

  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const num = value => digits.format(value);
  const ic = name => icons[name] ? `<span class="ico" aria-hidden="true">${String.fromCodePoint(icons[name])}</span>` : "";
  const btn = (label, action, icon, variant = "", extra = "") => `<button class="action ${variant}" type="button" data-action="${action}" ${extra}>${ic(icon)}<span>${label}</span></button>`;
  const detailHref = r => `#${r.guide ? "guide" : "recipe"}/${encodeURIComponent(r.id)}`;
  const bookLink = key => `#recipes?book=${encodeURIComponent(key)}`;
  const bookGuideLink = key => `#guide?book=${encodeURIComponent(key)}`;

  function tell(message) {
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastId);
    toastId = setTimeout(() => { toast.hidden = true; }, 2450);
  }

  function setTheme(theme) {
    document.documentElement.dataset.theme = ["iris", "mint"].includes(theme) ? theme : "rose";
    write("theme", document.documentElement.dataset.theme);
  }

  setTheme(read("theme", "rose"));

  function cover(recipe, eager = false) {
    if (!recipe?.cover) return `<span class="cover-placeholder">${ic("book-open-text")}<small>نسخهٔ متنی کتاب</small></span>`;
    return `<img src="${esc(recipe.cover)}" alt="${esc(coverAlt(recipe))}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" style="object-position:${esc(recipe.focus ?? "center 52%")}">`;
  }

  function coverAlt(recipe) {
    if (recipe.cover_origin === "process") return `عکس آماده‌سازی ${recipe.title}`;
    if (recipe.cover_origin === "serving") return `پیشنهاد سرو ${recipe.title}`;
    if (recipe.cover_origin === "maria-image") return `نمای پیشنهادی ${recipe.title}`;
    return recipe.title;
  }

  function bookmark(recipe, classes = "") {
    const active = saved.has(recipe.id);
    return `<button class="icon-btn ${classes}${active ? " on" : ""}" type="button" data-action="save" data-id="${recipe.id}" aria-pressed="${active}" aria-label="${active ? "برداشتن از ذخیره‌ها" : "ذخیرهٔ دستور"}">${ic("bookmark")}</button>`;
  }

  function showTabs(active) {
    tabs.hidden = route.page === "cook";
    tabs.innerHTML = nav.map(([id, name, icon]) => `<a href="#${id}" class="tab"${active === id ? ' aria-current="page"' : ""}>${ic(icon)}<span>${name}</span></a>`).join("");
  }

  function topbar(recipe) {
    const basic = !["recipe", "cook", "topic", "guide-item", "about"].includes(route.page);
    top.classList.toggle("is-sub", !basic);
    if (basic) {
      top.innerHTML = `<a class="brand" href="#home" aria-label="خانهٔ ماریا"><img src="brand/icon-192.png" alt="" width="44" height="44"><span><strong>ماریا</strong><small>شیرینی‌پزی و نان خانگی</small></span></a>
        <div class="top-tools"><button class="icon-btn header-timer" type="button" data-action="timer" aria-label="زمان‌سنج آشپزخانه">${ic("timer")}<span hidden dir="ltr"></span></button>
        <a class="icon-btn info-link" href="#about" aria-label="دربارهٔ ماریا و تنظیمات">${ic("settings")}</a></div>`;
      return;
    }
    const href = route.page === "cook" && recipe ? detailHref(recipe)
      : route.page === "recipe" ? listBack : route.page === "about" ? "#home"
      : route.page === "guide-item" && ["dorie", "rose"].includes(recipe?.book) ? bookGuideLink(recipe.book) : "#guide";
    const label = route.page === "cook" ? recipe?.title : route.page === "about" ? "دربارهٔ ماریا" : route.page === "recipe" ? "دستور پخت" : "راهنمای ماریا";
    top.innerHTML = `<a class="icon-btn" href="${esc(href)}" aria-label="بازگشت">${ic("arrow-right")}</a>
      <span class="top-label">${esc(label)}</span>
      ${route.page === "recipe" && recipe ? bookmark(recipe) : route.page === "cook" ?
        `<button class="icon-btn size-toggle" type="button" data-action="font" aria-label="درشت‌کردن متن" aria-pressed="${bigType}">آ<span>آ</span></button>` : '<span class="top-spacer" aria-hidden="true"></span>'}`;
  }

  function section(title, link = "", target = "#recipes") {
    return `<div class="section-title"><h2>${title}</h2>${link ? `<a class="text-link" href="${target}">${link}${ic("chevron-left")}</a>` : ""}</div>`;
  }

  function card(recipe) {
    const meta = recipe.facts.bake ? "پخت " + recipe.facts.bake : recipe.facts.total ? "کل زمان " + recipe.facts.total : recipe.facts.prep ? "آماده‌سازی " + recipe.facts.prep : books[recipe.book]?.name || "";
    return `<article class="recipe-card">
      <a href="${detailHref(recipe)}" data-recipe-link>
        <div class="card-photo">${cover(recipe)}${recipe.level === "easy" ? '<small class="easy-tag">آسان</small>' : ""}</div>
        <div class="card-info"><strong>${esc(recipe.title)}</strong><span class="card-meta">${ic(recipe.facts.bake || recipe.facts.total ? "clock" : "book-open")}${esc(meta)}</span></div>
      </a>
      ${bookmark(recipe, "book-btn")}
    </article>`;
  }

  function sourceCards() {
    return `<div class="source-list">${Object.entries(books).filter(([key]) => recipeCounts[key]).map(([key, b]) => {
      const avatar = data.portraits?.[key];
      const partner = key === "rose" ? data.portraits?.woody : "";
      const authorImage = path => `<img class="author-photo" src="${esc(path)}" alt="" width="46" height="46" loading="lazy" decoding="async">`;
      return `<a class="source-card" href="${bookLink(key)}">${avatar
        ? partner ? `<span class="author-pair">${authorImage(avatar)}${authorImage(partner)}</span>` : authorImage(avatar)
        : `<span class="spot ${b.tone}">${ic(b.icon)}</span>`}
        <span><strong>${b.name}</strong><small>${b.author} · ${num(recipeCounts[key])} دستور</small></span><span class="last">${ic("chevron-left")}</span></a>`;
    }).join("")}</div>`;
  }

  function featured() {
    if (!featuredRecipes.length) return "";
    return `<section class="specials" aria-label="پیشنهادهای ماریا">
      <div class="feature-track">${featuredRecipes.map((recipe, i) => `<article class="feature">
      <a class="feature-link" href="${detailHref(recipe)}" data-recipe-link>
        ${cover(recipe, i === featurePosition)}<span class="feature-shade"></span>
        <span class="feature-badge">${ic("sparkles")} پیشنهاد ماریا</span>
        <span class="feature-copy"><strong>${esc(recipe.id === "sally-s33" ? "کیک توت‌فرنگی سالی" : recipe.title)}</strong>
          <span class="feature-meta">${ic("clock")}${esc(recipe.facts.bake ? 'پخت ' + recipe.facts.bake : recipe.facts.prep)}<i></i>${ic("layers")}${num(recipe.steps.length)} مرحله</span>
        </span><span class="feature-arrow">${ic("arrow-left")}</span>
      </a>${bookmark(recipe, "feature-bookmark")}
    </article>`).join("")}</div>
      <div class="dots">${featuredRecipes.map((r,i) => `<button type="button" data-action="show-feature" data-value="${i}" aria-label="پیشنهاد ${num(i+1)}، ${esc(r.title)}" aria-pressed="${i===featurePosition}"></button>`).join("")}</div>
    </section>`;
  }

  function continueBaking() {
    const r = byId.get(recent);
    if (!r || !progressByRecipe[recent]) return "";
    return `<div class="return-row"><a href="${cookUrl(r)}" data-recipe-link>
      ${cover(r)}<span><small>ادامهٔ پخت · مرحلهٔ ${num(remembered(r))} از ${num(r.steps.length)}</small>
      <strong>${esc(r.title)}</strong></span>${ic("circle-play")}</a>
      <button class="icon-btn" type="button" aria-label="پنهان‌کردن از خانه" data-action="hide-recent">${ic("x")}</button></div>`;
  }

  function mariaCollection() {
    const recipe = byId.get(data.mariaHero);
    if (!recipe) return "";
    return `<a class="maria-collection" href="${bookLink("maria")}">
      <div class="collection-photo">${["maria-cake-04","maria-cake-13",recipe.id].map(id=>cover(byId.get(id))).join("")}</div>
      <span class="collection-copy"><strong>کیک‌های ماریا</strong><small>${num(recipeCounts.maria)} دستور ساده، شکلاتی و خیس</small></span>
      ${ic("chevron-left")}
    </a>`;
  }

  function home() {
    const picks = (data.picks ?? []).map(key => byId.get(key)).filter(Boolean);
    return `<div class="page home">
      <div class="home-heading"><h1>امروز چی <span class="accent">بپزیم؟</span></h1><span class="flourish">${ic("sparkles")}</span></div>
      <a class="search-wrap" href="#recipes?focus=1">${ic("search")}<span>جست‌وجو در ${num(data.recipes.length)} دستور و مواد اولیه</span>${ic("sliders-horizontal")}</a>
      ${continueBaking()}
      ${featured()}
      ${mariaCollection()}
      <section aria-labelledby="home-category-title">
        <div class="section-title category-heading"><h2 id="home-category-title">دسته‌ها</h2>
          <div class="category-controls">
            <a class="text-link" href="#recipes">همهٔ دستورها</a>
            <button type="button" class="category-arrow" data-action="category-move" data-value="-1" aria-controls="home-categories" aria-label="دسته‌های قبلی" disabled>${ic("chevron-right")}</button>
            <button type="button" class="category-arrow" data-action="category-move" data-value="1" aria-controls="home-categories" aria-label="دسته‌های بعدی">${ic("chevron-left")}</button>
          </div>
        </div>
        <div class="category-scroll" id="home-categories">${groups.map((g,i) => `<a class="category" data-tone="${g.tone}" href="#recipes?group=${g.id}" aria-label="${esc(g.label)}"><span class="category-image">${cover(byId.get(categoryPhotos[i]))}</span>${g.short}</a>`).join("")}</div>
      </section>
      ${picks.length ? section("برای اولین پخت","دستورهای آسان","#recipes?level=easy") + `<div class="recipe-grid">${picks.map(card).join("")}</div>` : ""}
      ${section("کتابخانه")}${sourceCards()}
    </div>`;
  }

  function updateCategoryArrows(track) {
    if (!track) return;
    const position = Math.max(0, -track.scrollLeft);
    $("[data-action='category-move'][data-value='-1']").disabled = position <= 2;
    $("[data-action='category-move'][data-value='1']").disabled = position >= track.scrollWidth - track.clientWidth - 2;
  }

  function moveCategories(direction) {
    const track = $("#home-categories");
    const distance = track.firstElementChild.offsetWidth + parseFloat(getComputedStyle(track).columnGap);
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    track.scrollBy({ left: -direction * distance, behavior });
  }

  function empty(icon, title, description, href = "#recipes", label = "دیدن دستورها") {
    return `<div class="empty"><span class="spot">${ic(icon)}</span><h2>${title}</h2><p>${description}</p>${label ? `<a class="action secondary" href="${href}">${label}</a>` : ""}</div>`;
  }

  function catalog() {
    const options = Object.entries(books).filter(([value]) => recipeCounts[value]).map(([value, book]) => `<option value="${value}" ${filters.book === value ? "selected" : ""}>${book.name}</option>`).join("");
    const levels = [["easy", "آسان"], ["medium", "متوسط"], ["advanced", "پیشرفته"]];
    return `<div class="page narrow">
      <h1 class="view-title">دفتر دستورها</h1>
      <p class="view-desc">${num(data.recipes.length)} دستور شیرینی‌پزی، دسر و نان</p>
      <label class="search-wrap">${ic("search")}<input type="search" id="query" placeholder="نام دستور یا مواد اولیه" value="${esc(filters.q)}" aria-label="جست‌وجوی نام دستور یا مواد اولیه" autocomplete="off" spellcheck="false">
      <button class="clear" type="button" data-action="clear-query" aria-label="پاک کردن جست‌وجو" ${filters.q ? "" : "hidden"}>${ic("x")}</button></label>
      <div class="filter-strip" aria-label="دسته‌ها">${[{ id: "", label: "همه" }, ...groups].map(g => `<button class="pill" data-action="category" type="button" data-value="${g.id}" aria-pressed="${g.id === filters.group}">${g.label}</button>`).join("")}</div>
      <div class="filters">
        <label><span class="visually-hidden">کتاب</span><select id="book-filter"><option value="">همهٔ کتاب‌ها</option>${options}</select></label>
        <label><span class="visually-hidden">سطح</span><select id="level-filter"><option value="">همهٔ سطح‌ها</option>${levels.map(([value, title]) => `<option value="${value}" ${filters.level === value ? "selected" : ""}>${title}</option>`).join("")}</select></label>
      </div>
      <div class="filter-strip series-strip" id="maria-series" aria-label="مدل کیک" ${filters.book === "maria" ? "" : "hidden"}>
        ${cakeSeries.map(([value, label]) => `<button class="pill" data-action="series" type="button" data-value="${value}" aria-pressed="${filters.series === value}">${label}</button>`).join("")}</div>
      <div class="catalog-summary"><p class="result-count" id="result-count" aria-live="polite"></p>
        <a class="text-link" id="source-guides" href="${bookGuideLink(filters.book)}" hidden>راهنمای کتاب${ic("chevron-left")}</a></div>
      <div id="results"></div>
      <p class="visually-hidden" id="catalog-announcement" role="status"></p>
    </div>`;
  }

  function catalogResults() {
    clearTimeout(searchId);
    searchId = 0;
    catalogObserver?.disconnect();
    const results = $("#results");
    if (!results) return;
    const group = groups.find(g => g.id === filters.group);
    const tokens = normalize(filters.q).split(/\s+/).filter(Boolean);
    const matches = data.recipes.filter(r => (!group || group.chapters.includes(r.chapter)) &&
      (!filters.book || r.book === filters.book) && (!filters.level || r.level === filters.level) &&
      (!filters.series || r.series === filters.series) &&
      tokens.every(term => index.get(r.id).includes(term)));
    if (tokens.length) {
      const score = r => tokens.filter(token => squash(r.title).includes(token)).length;
      matches.sort((a, b) => score(b) - score(a));
    }
    catalogMatches = matches;
    $("#catalog-announcement").textContent = "";
    $("#result-count").textContent = `${num(matches.length)} دستور`;
    const guideLink = $("#source-guides");
    const hasGuides = Boolean(filters.book) && data.guides.some(item => item.book === filters.book);
    guideLink.hidden = !hasGuides;
    if (hasGuides) {
      guideLink.href = bookGuideLink(filters.book);
      guideLink.innerHTML = (filters.book === "dorie" ? "درس‌ها و واژه‌نامه" : "درس‌ها و راهنمای کتاب") + ic("chevron-left");
    }
    $("#maria-series").hidden = filters.book !== "maria";
    for (const chip of document.querySelectorAll('[data-action="series"]')) chip.setAttribute("aria-pressed", chip.dataset.value === filters.series);
    if (!matches.length) {
      results.innerHTML = empty("search", "دستوری پیدا نشد", "نام کوتاه‌تر یا نام یک مادهٔ اولیه را امتحان کن.", "", "");
      return;
    }
    results.innerHTML = `<div class="recipe-grid">${matches.slice(0, filters.limit).map(card).join("")}</div>
      ${matches.length > filters.limit ? `<div id="catalog-next">
        ${btn("نمایش دستورهای بیشتر", "more", "chevron-left", "more")}
        <div id="catalog-edge" aria-hidden="true"></div></div>` : ""}`;
    const edge = $("#catalog-edge");
    if (edge) catalogObserver?.observe(edge);
  }

  function resetResults() {
    filters.limit = pageSize;
    main.scrollTop = 0;
    catalogResults();
  }

  function loadMore(manual = false) {
    const next = $("#catalog-next");
    if (!next || searchId) return;
    const hasFocus = next.contains(document.activeElement);
    if (!manual && hasFocus) return;
    const grid = $("#results .recipe-grid");
    const start = grid.childElementCount;
    const batch = catalogMatches.slice(start, start + pageSize);
    grid.insertAdjacentHTML("beforeend", batch.map(card).join(""));
    filters.limit = start + batch.length;
    if (filters.limit >= catalogMatches.length) {
      catalogObserver?.disconnect();
      next.remove();
    } else if (catalogObserver) {
      // A quick second swipe can keep the old edge intersecting for the entire frame.
      const oldEdge = $("#catalog-edge");
      const newEdge = oldEdge.cloneNode(false);
      catalogObserver.unobserve(oldEdge);
      oldEdge.replaceWith(newEdge);
      catalogObserver.observe(newEdge);
    }
    if (hasFocus) $("a", grid.children[start])?.focus({ preventScroll: true });
    $("#catalog-announcement").textContent = `${num(filters.limit)} از ${num(catalogMatches.length)} دستور در فهرست`;
  }

  function savedPage() {
    const items = [...saved].reverse().map(key => byId.get(key)).filter(Boolean);
    return `<div class="page narrow"><h1 class="view-title">ذخیره‌ها</h1>
      <p class="view-desc">${num(items.length)} دستور ذخیره‌شده</p>
      ${items.length ? `<div class="recipe-grid">${items.map(card).join("")}</div>` :
        empty("bookmark", "هنوز دستوری ذخیره نکرده‌ای", "با نشانک کنار هر دستور، آن را برای دفعهٔ بعد نگه دار.")}</div>`;
  }

  function photo(src, alt, label = "", classes = "picture") {
    return `<button type="button" class="${classes}" data-action="photo" data-src="${esc(src)}" data-alt="${esc(alt)}" aria-label="${esc("بزرگ کردن " + alt)}">
      <img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async">${label ? `<span class="picture-label">${esc(label)}</span>` : ""}
    </button>`;
  }

  function stepPhotos(recipe, step, position) {
    if (!step.photos.length) return "";
    return `<div class="step-photos${step.photos.length === 1 ? " one" : ""}">${step.photos.map(p => {
      const caption = p.n ? `عکس ${num(p.n)}` : "";
      return photo(p.src, `${recipe.title}، مرحلهٔ ${num(step.n || position + 1)}${caption ? "، " + caption : ""}`, caption);
    }).join("")}</div>`;
  }

  function paragraphs(note) {
    return [note.text, ...(note.parts ?? [])].filter(Boolean).map(p => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("");
  }

  function references(record) {
    const refs = (record.refs ?? []).map(id => byId.get(id)).filter(r => r && r.id !== record.id);
    if (!refs.length) return "";
    return `<div class="guide-list related">${refs.map(r => `<a class="guide-row" href="${detailHref(r)}" ${r.guide ? "" : "data-recipe-link"}>
      <span class="spot">${ic(r.guide ? "book-open" : "utensils")}</span><span><strong>${esc(r.title)}</strong></span>${ic("chevron-left")}</a>`).join("")}</div>`;
  }

  function localNotes(recipe) {
    return (recipe.local ?? []).map(n => `<div class="note local-note"><strong>${esc(n.title)}</strong>${esc(n.text)}</div>`).join("");
  }

  function bakingHelp(recipe) {
    if (!recipe.help?.length) return "";
    return `<details class="note disclosure baking-help"><summary>نکته‌های قبل از شروع</summary>${recipe.help.slice(recipe.book==="maria"?1:0).map(n =>
      `<div class="help-entry"><strong>${esc(n.title)}</strong><p>${esc(n.text)}</p></div>`).join("")}</details>`;
  }

  function quickTip(entry) {
    if (!entry) return "";
    return `<aside class="quick-tip">${ic("lightbulb")}<div><strong>${esc(entry.title)}</strong><p>${esc(entry.text)}</p></div></aside>`;
  }

  function marked(text) {
    return esc(text).replace(/([۰-۹]+(?:٫[۰-۹]+)?(?: و [۰-۹]+\/[۰-۹]+|\/[۰-۹]+)?(?: تا [۰-۹]+(?:٫[۰-۹]+)?)?\s*(?:گرم|کیلوگرم|میلی‌لیتر|لیتر|درجهٔ سانتی‌گراد|دقیقه|ساعت|ثانیه|قاشق (?:غذاخوری|چای‌خوری)|پیمانه|سانتی‌متر|عدد)|یک پنس(?: کوچک| پُر)?)/gu, '<b class="measure">$1</b>').replace(/\n/g, "<br>");
  }

  function meter(recipe) {
    const allKeys = recipe.ingredients.flatMap((g,gi)=>g.items.map((it,ii)=>it.checkKey ?? `${gi}.${ii}`));
    const count = allKeys.filter(key=>checks[recipe.id]?.includes(key)).length;
    const total = allKeys.length;
    if (!total) return "";
    return `<div class="meter-row"><span aria-live="polite">${ic(count===total?"circle-check":"list-checks")} ${num(count)} از ${num(total)} مورد آماده است</span>
      <button type="button" class="reset-check" data-action="uncheck" ${count?"":"disabled"}>${ic("rotate-ccw")} پاک‌کردن تیک‌ها</button></div>
      <div class="meter-strip"><i style="width:${100*count/total}%"></i></div>`;
  }

  function refreshMeter(r) {
    for (const node of document.querySelectorAll(".ingredient-meter")) node.innerHTML = meter(r);
    for (const box of document.querySelectorAll("[data-ingredient]")) box.checked = Boolean(checks[r.id]?.includes(box.dataset.ingredient));
  }

  function tipHeading(r) {
    return r.adapted ? `<div class="note source-gap"><strong>اندازه‌ها از ماریاست</strong>مقدار مواد در فایل اصلی پودینگ بوربن نیامده است. این نسخهٔ پیشنهادی بدون الکل است.
        <a class="text-link" href="#recipe/dorie-015-14" data-recipe-link>دستور پودینگ نان و سیب از کتاب${ic("chevron-left")}</a></div>` : "";
  }

  function portions(r) {
    return r.portionPlan ? `<details class="phase-measures"><summary>${ic("scale")} تقسیم مواد قبل از شروع</summary><p>${marked(r.portionPlan)}</p></details>` : "";
  }
  function takeOut(recipe, step) {
    if (!step.take?.length) return "";
    const groups = recipe.ingredients.map((g,gi) => {
      const items = g.items.filter((it,ii)=>step.take.includes(gi+"."+ii));
      if (!items.length) return "";
      return `<div class="take-group"><strong>${esc(g.title)}</strong><ul>${items.map(i=>`<li>${marked(i.text)}</li>`).join("")}</ul></div>`;
    }).join("");
    return `<details class="phase-measures step-supplies"><summary>${ic("shopping-basket")} مواد این مرحله <span>${num(step.take.length)} مورد</span></summary>${groups}<small>اگر مواد را از قبل وزن کرده‌ای، از همان مقدارها استفاده کن.</small></details>`;
  }
  function myNote(r) {
    const saved = read("memo."+r.id, "");
    return `<details class="note disclosure my-note" ${saved?"open":""}><summary>${ic("notebook-pen")} یادداشت من</summary>
    <label for="my-note">این بار با چه قالب و دمایی نتیجه گرفتی؟</label>
    <textarea id="my-note" rows="3" maxlength="1600" placeholder="مثلاً در فر من، بعد از ۳۵ دقیقه آماده شد.">${esc(saved)}</textarea>
    <small role="status">${saved?"روی این دستگاه ذخیره شد":"فقط روی همین دستگاه ذخیره می‌شود."}</small></details>`;
  }
  function notes(recipe) {
    const values = recipe.notes.filter(n => n.kind !== "variant");
    const variants = recipe.notes.filter(n => n.kind === "variant");
    const box = n => `<div class="note">${n.title ? `<strong>${esc(n.title)}</strong>` : ""}${paragraphs(n)}</div>`;
    const variations = variants.length ? `<details class="note disclosure"><summary>طعم‌ها و روش‌های جایگزین <small>${num(variants.length)}</small></summary>${variants.map(box).join("")}</details>` : "";
    return `${values.map(box).join("")}${variations}${["dorie", "rose", "maria"].includes(recipe.book) ? "" : localNotes(recipe)}${recipe.hasComponents ? "" : references(recipe)}`;
  }

  function metrics(recipe) {
    const fields = { prep: ["آماده‌سازی", "timer"], bake: ["پخت", "clock"],
      oven: [recipe.ovenStart ? "دمای شروع فر" : "دمای فر", "flame"], yield: ["مقدار نهایی", "utensils"], level: ["سطح", "gauge"], total: ["زمان کل", "clock"], freeze: ["فریزر", "snowflake"],
      chill: ["یخچال", "snowflake"], cool: ["خنک‌شدن", "hourglass"], rest: ["استراحت", "clock"] };
    const active=Object.entries(fields).filter(([key])=>recipe.facts[key]);
    const compact=active.filter(([k])=>recipe.facts[k].length<=28);
    const wide=active.filter(([k])=>recipe.facts[k].length>28);
    const columns=compact.length===1 ? 1 : [2,4].includes(compact.length) ? 2 : 3;
    return `<div class="facts" style="--columns:${columns}">${[...compact,...wide].map(([key, [label,icon]],i) =>
      `<div class="fact ${i>=compact.length?"wide":""}" ${compact.length===5&&i===4?'style="grid-column:span 2"':""}>${ic(icon)} ${label}<b>${esc(recipe.facts[key])}</b></div>`).join("")}</div>`;
  }

  function introduction(paragraphs) {
    if (!paragraphs.length) return "";
    const body = paragraphs.map(p => `<p>${esc(p)}</p>`).join("");
    if (paragraphs.join(" ").length < 245) return `<div class="intro">${body}</div>`;
    const first = paragraphs[0];
    const end = first.search(/[.!؟](?:\s|$)/);
    if (end < 24) return `<details class="intro"><summary>توضیح دستور</summary>${body}</details>`;
    const rest = [first.slice(end + 1).trim(), ...paragraphs.slice(1)].filter(Boolean);
    return `<div class="intro"><p>${esc(first.slice(0, end + 1))}</p>
        <details><summary>ادامهٔ توضیح</summary>${rest.map(p => `<p>${esc(p)}</p>`).join("")}</details></div>`;
  }

  function materialList(recipe) {
    return `<div class="ingredient-meter">${meter(recipe)}</div>` + recipe.ingredients.map((g, gi) => `${g.title ? `<h3>${esc(g.title)}</h3>` : ""}<ul class="checks">${g.items.map((it, ii) => {
      const item = typeof it === "string" ? { text: it } : it;
      const key = item.checkKey ?? `${gi}.${ii}`;
      return `<li><label class="check"><input type="checkbox" data-ingredient="${key}" ${checks[recipe.id]?.includes(key) ? "checked" : ""}>
        <span>${marked(item.text)}${item.metric ? ` <span class="unit">${esc(item.metric)}</span>` : ""}
          ${item.measures?.length ? `<span class="book-measures">${item.measures.map(marked).join(" · ")}</span>` : ""}</span></label></li>`;
    }).join("")}</ul>`).join("");
  }

  function detail(recipe) {
    const sections = materialList(recipe);
    const resume = remembered(recipe);
    const coverCaption = recipe.cover_caption || (recipe.cover_origin === "process" ? "عکس آماده‌سازی از کتاب"
      : recipe.cover_origin === "serving" ? "عکس پیشنهاد سرو از کتاب"
      : recipe.cover_origin === "book" ? "عکس دستور در کتاب"
      : recipe.cover_origin === "chooser" ? `عکس از راهنمای تصویری کتاب، صفحهٔ ${num(recipe.cover_page)}` : "");
    const photos = ["dorie", "rose"].includes(recipe.book) ? recipe.photos.filter(p => p.src !== recipe.cover) : recipe.photos;
    return `<article class="page detail">
      ${recipe.cover ? `<button class="detail-cover" type="button" data-action="photo" data-src="${esc(recipe.cover)}" data-alt="${esc(coverAlt(recipe))}" aria-label="بزرگ کردن عکس دستور">${cover(recipe, true)}</button>` : ""}
      ${coverCaption ? `<p class="cover-caption">${esc(coverCaption)}</p>` : ""}
      <div class="detail-heading"><a href="${bookLink(recipe.book)}" class="book-tag">${ic("book-open")}${books[recipe.book].name}</a>
      <span class="step-tag">${ic("layers")}${num(recipe.steps.length)} مرحله</span>
      ${recipe.cover ? "" : `<span class="book-tag text-edition">${ic("book-open-text")} نسخهٔ متنی کتاب</span>`}
      <h1>${esc(recipe.title)}</h1>
      ${introduction(recipe.intro)}</div>
      ${metrics(recipe)}
      <div class="detail-actions"><a class="action primary" href="${cookUrl(recipe)}">${ic("circle-play")} ${resume>1?"ادامه از مرحلهٔ "+num(resume):"پخت مرحله‌به‌مرحله"}</a>${btn("زمان‌سنج", "timer", "timer")}
        <button class="action share-btn" type="button" data-action="share" aria-label="اشتراک دستور">${ic("share")}</button></div>
      ${photos.length ? `<div class="gallery" aria-label="عکس‌های دیگر دستور">${photos.map(p => photo(p.src, recipe.title, "", "thumb")).join("")}</div>` : ""}
      <nav class="detail-nav" aria-label="رفتن به بخش دستور">
        <button data-action="jump" data-id="ingredients" type="button" aria-current="location">مواد و ابزار</button>
        <button data-action="jump" data-id="steps" type="button">مراحل پخت</button>
        <button data-action="jump" data-id="notes" type="button">نکته‌ها</button>
      </nav>
      <section class="detail-section" id="ingredients"><h2>مواد و ابزار</h2>
        ${recipe.tools.length ? `<div class="note tools"><strong>${ic("scale")} قالب و ابزار</strong><ul class="tool-list">${recipe.tools.map(tool => `<li>${esc(tool)}</li>`).join("")}</ul></div>` : ""}
        ${tipHeading(recipe)}
        ${recipe.ingredient_source_gap && !recipe.adapted ? `<div class="note source-gap" role="note"><strong>مقدار مواد در نسخهٔ کتاب نیامده</strong>
          <p>کتاب در مراحل از نان، شیر، خامه، تخم‌مرغ و زرده، شکر، دارچین، جوز هندی، بوربن و عصارهٔ وانیل و بادام نام می‌برد. برای پخت با مقادیر کامل، دستور مرتبطِ پودینگ نان و سیب را باز کن.</p>
          <a class="text-link" href="#recipe/dorie-015-14" data-recipe-link>دستور پودینگ نان و سیب${ic("chevron-left")}</a></div>`
          : `<p class="ingredient-tip">مواد آماده را تیک بزن. ${recipe.book === "maria" ? "تخم‌مرغ را بدون پوست وزن کن." : "وزن و پیمانهٔ یک ماده را با هم جمع نکن. عددهای همراه «حدود» تقریبی‌اند."}</p>`}
        ${portions(recipe)}
        ${recipe.book==="maria"?quickTip(recipe.help?.[0]):""}
        ${bakingHelp(recipe)}
        ${sections}
        ${recipe.book === "rose" && (recipe.hasComponents || !recipe.ingredients.length) && recipe.refs.length
          ? `<p class="ingredient-tip">مقدار و روش ساخت هر پایه در دستورهای پیوندشده آمده است.</p>${references(recipe)}` : ""}
        ${["dorie", "rose", "maria"].includes(recipe.book) ? localNotes(recipe) : ""}
      </section>
      <section class="detail-section" id="steps"><h2>مراحل پخت</h2>
        <ol class="step-stack">${recipe.steps.map((s, i) => `<li class="step-box">
          <a class="step-head" href="${cookUrl(recipe,i+1)}" aria-label="باز کردن مرحلهٔ ${num(i+1)} در حالت پخت"><span class="step-num">${num(i+1)}</span><span>${esc(s.section || "مرحلهٔ " + num(i+1))}</span>${ic("circle-play")}</a>
          <p class="step-text">${marked(s.text)}</p>${stepPhotos(recipe, s, i)}
          ${s.cue ? `<details class="stage-tip"><summary>${ic("lightbulb")}${esc(s.cue.title)}</summary>${esc(s.cue.text)}</details>` : ""}
          </li>`).join("")}</ol>
      </section>
      <section class="detail-section" id="notes"><h2>نکته‌ها</h2>${myNote(recipe)}${notes(recipe)}
        <p class="source-note">منبع <a href="${bookLink(recipe.book)}">${books[recipe.book].name}</a>${recipe.page ? `، صفحهٔ ${num(recipe.page)}${recipe.book === "rose" ? " فایل PDF" : ""}` : ""}</p>
      </section>
    </article>`;
  }

  function cooking(recipe, pos) {
    const step = recipe.steps[pos];
    if (!step) return detail(recipe);
    recent=recipe.id;
    progressByRecipe[recent]=pos+1;
    write("cooking",progressByRecipe);
    write("recent",recent);
    return `<div class="page cook ${bigType?"large":""}">
      <div class="cook-tools">${btn("مواد و مقدارها","show-materials","shopping-basket")}${btn("همهٔ مراحل","show-steps","list-checks")}</div>
      <div class="cook-progress"><span>مرحلهٔ ${num(pos + 1)} از ${num(recipe.steps.length)}</span>
        <progress value="${pos + 1}" max="${recipe.steps.length}" aria-label="پیشرفت پخت"></progress></div>
      <article class="focus-step">
      <h1>${esc(step.section || "مرحلهٔ " + num(step.n || pos + 1))}</h1>
      ${stepPhotos(recipe, step, pos)}
      ${takeOut(recipe, step)}
      <p class="step-text">${marked(step.text)}</p>
      ${step.minutes ? `<button class="action time-hint" type="button" data-action="step-timer" data-value="${step.minutes}">${ic("timer")} ${esc(step.timerLabel)} · ${num(step.minutes)} دقیقه ${ic("chevron-left")}</button>`:""}
      </article>
      ${quickTip(step.cue || (pos===0 ? recipe.help?.[0] : null))}
      ${pos+1<recipe.steps.length && recipe.steps[pos+1].section && recipe.steps[pos+1].section!==step.section ?
        `<a class="upcoming" href="${cookUrl(recipe,pos+2)}"><span>در مرحلهٔ بعد</span><strong>${esc(recipe.steps[pos+1].section)}</strong>${ic("arrow-left")}</a>` : ""}
      ${recipe.adapted && pos===0?tipHeading(recipe):""}
    </div>`;
  }

  function cookFooter(recipe, pos) {
    const old = $("#cook-footer");
    if (old) old.remove();
    if (route.page !== "cook" || !recipe) return;
    const prev = pos > 0 ? `<a class="action" href="#cook/${recipe.id}/${pos}">${ic("arrow-right")} قبلی</a>`
      : `<button class="action" type="button" disabled>${ic("arrow-right")} قبلی</button>`;
    const next = pos + 1 < recipe.steps.length ? `<a class="action primary" href="#cook/${recipe.id}/${pos + 2}">بعدی ${ic("arrow-left")}</a>`
      : `<a class="action primary" href="${detailHref(recipe)}" data-action="done">پایان ${ic("check")}</a>`;
    shell.insertAdjacentHTML("beforeend", `<div class="cook-footer" id="cook-footer">${prev}${btn("زمان‌سنج", "timer", "timer", "", 'id="cook-timer"')}${next}</div>`);
  }

  function guideRow(item) {
    return `<a class="guide-row" href="${detailHref(item)}"><span class="spot">${ic(item.guide_kind === "glossary" ? "search" : "book-open")}</span>
      <span><strong>${esc(item.title)}</strong><small>${books[item.book].name}</small></span>${ic("chevron-left")}</a>`;
  }

  function guide() {
    const book = route.params.get("book");
    const selected = books[book] ? book : "";
    const guides = data.guides.filter(item => !selected || item.book === selected);
    const lessons = guides.filter(item => !["chapter", "glossary", "gallery-page"].includes(item.guide_kind));
    const chapters = guides.filter(item => item.guide_kind === "chapter");
    const glossaries = guides.filter(item => item.guide_kind === "glossary");
    return `<div class="page narrow"><h1 class="view-title">راهنمای آشپزخانه</h1>
    <p class="view-desc">${selected ? books[selected].name : "مواد در دسترس، پیمانه‌ها و فوت‌وفن‌های پخت"}</p>
    ${!selected ? `<div class="guide-list">${topics.map(t => `<a class="guide-row" href="#topic/${t.id}">
      <span class="spot ${t.tone || ""}">${ic(t.icon)}</span><span><strong>${t.title}</strong><small>${t.description}</small></span>${ic("chevron-left")}
    </a>`).join("")}</div>` : ""}
    ${section(selected ? "آموزش‌های کتاب" : "درس‌های کتاب‌ها", selected ? "دستورهای کتاب" : "", selected ? bookLink(selected) : "")}
    <div class="filters"><label><span class="visually-hidden">کتاب آموزشی</span><select id="guide-book">
      <option value="">همهٔ کتاب‌ها</option>${Object.entries(books).filter(([id]) => data.guides.some(r => r.book === id)).map(([id, source]) =>
        `<option value="${id}" ${selected === id ? "selected" : ""}>${source.name}</option>`).join("")}</select></label></div>
    <div class="guide-list">${glossaries.map(guideRow).join("")}</div>
    ${chapters.length ? `<details class="note disclosure guide-chapters" ${selected ? "open" : ""}><summary>فصل‌های کتاب</summary>
      <div class="guide-list">${chapters.map(guideRow).join("")}</div></details>` : ""}
    <div class="guide-list">${lessons.map(guideRow).join("")}</div>
    </div>`;
  }

  function glossary(item) {
    return `<label class="search-wrap glossary-search">${ic("search")}
      <input type="search" id="glossary-query" placeholder="نام ماده، ابزار یا روش پخت" autocomplete="off" aria-label="جست‌وجو در واژه‌نامه"></label>
      <p class="result-count" id="glossary-count" aria-live="polite">${num(item.notes.length)} اصطلاح</p>
      <div class="glossary-list">${item.notes.map(n => `<details class="note disclosure" data-term="${esc(squash([n.title, n.en, n.text, ...(n.parts ?? [])].join(" ")))}">
        <summary>${esc(n.title)}</summary>${paragraphs(n)}</details>`).join("")}</div>`;
  }

  function filterGlossary(query) {
    const tokens = normalize(query).split(/\s+/).filter(Boolean);
    let matches = 0;
    for (const entry of document.querySelectorAll("[data-term]")) {
      entry.hidden = !tokens.every(token => entry.dataset.term.includes(token));
      if (!entry.hidden) matches++;
    }
    $("#glossary-count").textContent = matches ? `${num(matches)} اصطلاح` : "اصطلاحی پیدا نشد.";
  }

  function guideItem(item) {
    return `<article class="page narrow guide-article"><span class="book-tag">${books[item.book].name}</span><h1 class="view-title">${esc(item.title)}</h1>
      ${item.photos.length ? `<div class="step-photos guide-photos${item.photos.length === 1 ? " one" : ""}">${item.photos.map(p => photo(p.src, "تصویر کتاب، " + item.title)).join("")}</div>` : ""}
      ${item.intro.map(p => `<p>${esc(p)}</p>`).join("")}
      ${item.guide_kind === "glossary" ? glossary(item) : item.notes.map(n => `${n.title ? `<h2>${esc(n.title)}</h2>` : ""}${paragraphs(n)}`).join("")}
      ${item.refs?.length ? section(item.guide_kind === "chapter" ? "در این فصل" : "مطالب مرتبط") + references(item) : ""}
    </article>`;
  }

  function about() {
    const themes = [["rose", "تم تمشکی", "#b93465"], ["iris", "تم یاسی", "#7863bb"], ["mint", "تم نعنایی", "#4b8c6b"]];
    return `<div class="page narrow">
      <div class="about-brand"><img src="brand/icon-192.png" alt="" width="58" height="58"><div><h1 class="view-title">ماریا</h1><p class="view-desc" style="margin:0">دفتر شیرینی‌پزی و نان خانگی</p></div></div>
      <section class="about-card"><h2>طراحی و توسعه</h2><p><strong>پیمان عابدین پور</strong></p><a href="https://peymaanabedinpour.ir/" target="_blank" rel="noopener noreferrer" dir="ltr">peymaanabedinpour.ir</a></section>
      <section class="about-card"><h2>رنگ ماریا</h2><div class="theme-options">
        ${themes.map(([id, label, swatch]) => `<button type="button" class="pill" data-action="theme" data-value="${id}" aria-pressed="${document.documentElement.dataset.theme === id}">
          <span class="swatch" style="--swatch:${swatch}"></span>${label}</button>`).join("")}
      </div></section>
      <section class="about-card"><h2>${phone?"نسخهٔ اندروید":"نصب و استفادهٔ آفلاین"}</h2><div id="offline-state">${offlinePanel()}</div></section>
      <details class="note disclosure"><summary>حریم خصوصی و داده‌ها</summary>
        <p>استفاده از ماریا به حساب کاربری نیاز ندارد. نشانک‌ها، تیک مواد، یادداشت‌ها، تنظیمات، مرحلهٔ پخت و زمان‌سنج روی همین دستگاه ذخیره می‌شوند. پاک‌کردن داده‌های برنامه یا مرورگر آن‌ها را حذف می‌کند.</p>
        <p>هنگام اشتراک‌گذاری، متن دستور یا پیوند آن را به برنامه‌ای که انتخاب می‌کنی می‌فرستی. یادداشت‌های شخصی به متن ارسالی اضافه نمی‌شوند. پیوندهای منابع در بیرون از ماریا باز می‌شوند.</p></details>
      ${section("منابع دستورها")}${sourceCards()}
      <details class="note disclosure bibliography"><summary>نام کتاب‌ها و ناشران</summary>
        ${Object.entries(publishers).map(([k,p])=>`<div><strong>${books[k].author} · ${num(recipeCounts[k])} دستور</strong><span lang="en" dir="ltr">${books[k].en}</span><small lang="en" dir="ltr">${p}</small></div>`).join("")}
        <p>ترجمهٔ فارسی و راهنمای کاربردی برای ماریا تهیه شده است. ۲۰ کیک اختصاصی ماریا جدا از پنج کتاب‌اند.</p></details>
    </div>`;
  }

  function offlinePanel() {
    if (phone) return '<p role="status">نسخهٔ ۱٫۰٫۰ · همهٔ دستورها، آموزش‌ها و تصاویر همراه برنامه نصب شده‌اند و بدون اینترنت باز می‌شوند.</p>';
    const localFile = location.protocol === "file:";
    const installed = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    let text;
    if (localFile) text = "در این نسخه، دستورها و عکس‌ها از پوشهٔ خود برنامه باز می‌شوند. برای نصب روی گوشی، ماریا را از نشانی HTTPS باز کن.";
    else if (!worker) text = "نصب و ذخیرهٔ آفلاین در نشانی HTTPS یا localhost فعال می‌شود.";
    else if (offline.pending) text = "در حال ذخیرهٔ عکس‌ها برای استفادهٔ آفلاین…";
    else if (offline.done === data.version) text = "کتابخانه برای استفادهٔ آفلاین آماده است.";
    else if (offline.failed) text = "ذخیرهٔ بعضی فایل‌ها کامل نشد. می‌توانی دوباره تلاش کنی.";
    else text = "برای دسترسی به همهٔ عکس‌ها در زمان قطع اینترنت، کتابخانه را یک‌بار ذخیره کن.";
    return `<p role="status">${text}</p>${!localFile && !installed ? btn("راهنمای نصب", "install", "download") : ""}
      ${worker && offline.done !== data.version ? btn("ذخیرهٔ کل کتابخانه", "offline", "wifi-off", "secondary", offline.pending ? "disabled" : "") : ""}
      ${offline.pending ? `<progress class="offline-meter" value="${offline.loaded}" max="${offline.total}">${num(offline.loaded)}</progress>` : ""}`;
  }

  function updateOffline() {
    const node = $("#offline-state");
    if (node) node.innerHTML = offlinePanel();
  }

  function parseRoute() {
    const path = location.hash.slice(1) || "home";
    const [mainPath, query = ""] = path.split("?");
    const [kind, id, pos] = mainPath.split("/");
    const page = kind === "guide" && id ? "guide-item" : kind;
    let key = id;
    try { key = decodeURIComponent(id || ""); } catch { key = ""; }
    return { path, page, id: key, pos: Number(pos), params: new URLSearchParams(query) };
  }

  function moveFeature(index, smooth = false) {
    const track = $(".feature-track");
    if (!track?.children[index]) return;
    featurePosition = index;
    const distance = track.clientWidth + parseFloat(getComputedStyle(track).columnGap);
    track.scrollTo({left: -distance * index, behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "instant"});
    featureDots(index);
  }

  function featureDots(index) {
    featurePosition=index;
    for (const dot of main.querySelectorAll(".dots button")) dot.setAttribute("aria-pressed", Number(dot.dataset.value)===index);
  }

  function trackSections() {
    if (route.page!=="recipe") return;
    let active="ingredients";
    const threshold = top.getBoundingClientRect().bottom+95;
    for (const el of main.querySelectorAll(".detail-section")) {
      if (el.getBoundingClientRect().top<=threshold) active=el.id;
    }
    if (main.scrollTop + main.clientHeight >= main.scrollHeight-3) active="notes";
    for (const b of main.querySelectorAll(".detail-nav button")) {
      if (b.dataset.id===active) b.setAttribute("aria-current","location");
      else b.removeAttribute("aria-current");
    }
  }

  function render(options = {}) {
    const previous = route;
    const previousCategories = $("#home-categories");
    if (previousCategories) categoryScroll = previousCategories.scrollLeft;
    if (previous.path) scrolls.set(previous.path, main.scrollTop);
    if (previous.page === "recipes") {
      catalogStates.set(previous.path, { ...filters });
      clearTimeout(searchId);
      searchId = 0;
      catalogObserver?.disconnect();
    }
    route = parseRoute();
    const recipe = byId.get(route.id);
    if (dialog.open) dialog.close();
    topbar(recipe);
    const active = ["detail", "recipe", "cook"].includes(route.page) ? "recipes" : ["guide-item", "topic"].includes(route.page) ? "guide" : route.page;
    showTabs(active);
    const position = recipe ? Math.min(Math.max(0, Math.trunc(route.pos || 1) - 1), recipe.steps.length - 1) : 0;
    if (route.page === "home") {
      main.innerHTML = home();
      moveFeature(featurePosition);
      const categories = $("#home-categories");
      categories.scrollLeft = categoryScroll;
      updateCategoryArrows(categories);
    } else if (route.page === "recipes") {
      const state = catalogStates.get(route.path);
      if (state) Object.assign(filters, state);
      else {
        filters.group = route.params.get("group") || "";
        filters.book = route.params.get("book") || "";
        filters.series = filters.book === "maria" && cakeSeries.some(([key]) => key === route.params.get("series")) ? route.params.get("series") : "";
        filters.level = ["easy","medium","advanced"].includes(route.params.get("level")) ? route.params.get("level") : "";
        filters.q = "";
        filters.limit = pageSize;
      }
      main.innerHTML = catalog();
      catalogResults();
    } else if (route.page === "saved") main.innerHTML = savedPage();
    else if (route.page === "recipe" && recipe) main.innerHTML = detail(recipe);
    else if (route.page === "cook" && recipe) main.innerHTML = cooking(recipe, position);
    else if (route.page === "guide") main.innerHTML = guide();
    else if (route.page === "guide-item" && recipe?.guide) main.innerHTML = guideItem(recipe);
    else if (route.page === "topic") {
      const topic = topics.find(t => t.id === route.id);
      main.innerHTML = topic ? `<article class="page narrow guide-article"><h1 class="view-title">${topic.title}</h1>${topic.html}</article>`
        : `<div class="page">${empty("book-open", "راهنما پیدا نشد", "درس‌های دیگر در راهنمای ماریا هستند.", "#guide", "دیدن راهنما")}</div>`;
    } else if (route.page === "about") main.innerHTML = about();
    else main.innerHTML = `<div class="page">${empty("search", "این صفحه پیدا نشد", "از دفتر دستورها می‌توانی دستور دلخواهت را پیدا کنی.")}</div>`;
    cookFooter(recipe, position);
    timerTick();
    main.scrollTop = options.reset || route.page === "cook" ? 0 : (scrolls.get(route.path) || 0);
    if (route.page === "recipes" && route.params.has("focus") && previous.page !== "recipe") $("#query")?.focus({ preventScroll: true });
    else if (previous.path && previous.path !== route.path) main.focus({ preventScroll: true });
    if (previous.page === "cook" && route.page !== "cook") releaseWake();
  }

  function saveRecipe(button) {
    const id = button.dataset.id;
    if (!byId.has(id)) return;
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
    write("saved", [...saved]);
    const active = saved.has(id);
    for (const match of document.querySelectorAll(`[data-action="save"][data-id="${CSS.escape(id)}"]`)) {
      match.classList.toggle("on", active);
      match.setAttribute("aria-pressed", active);
      match.setAttribute("aria-label", active ? "برداشتن از ذخیره‌ها" : "ذخیرهٔ دستور");
    }
    if (route.page === "saved") main.innerHTML = savedPage();
    tell(active ? "دستور ذخیره شد" : "دستور از ذخیره‌ها برداشته شد");
  }

  function openDialog(title, html, css = "") {
    if (!dialog.open) overlayAnchor = document.activeElement;
    dialog.className = `dialog ${css}`;
    dialog.setAttribute("aria-labelledby", "dialog-title");
    dialog.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${esc(title)}</h2><button class="icon-btn" type="button" data-action="close-dialog" aria-label="بستن">${ic("x")}</button></div>${html}`;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  function materialSheet(r) {
    openDialog("مواد و مقدارها", `<div class="sheet-body">
      ${tipHeading(r)}${portions(r)}${materialList(r)}
      ${r.tools.length?`<div class="note"><strong>ابزار لازم</strong>${r.tools.map(esc).join("، ")}</div>`:""}
      ${quickTip(r.book==="maria"?r.help?.[0]:null)}${bakingHelp(r)}${localNotes(r)}
      ${r.hasComponents?references(r):""}
      </div>`, "tool-sheet");
  }

  function phaseSheet(r) {
    openDialog("همهٔ مراحل", `<nav class="step-index">${r.steps.map((s,i)=>`<a href="${cookUrl(r,i+1)}" data-action="close-dialog" ${remembered(r)===i+1 ? 'aria-current="step"':""}>
      <span class="step-num">${num(i+1)}</span><span>${esc(s.section || "مرحلهٔ "+num(i+1))}<small>${esc(s.text.slice(0,94))}</small></span>${ic('chevron-left')}</a>`).join("")}</nav>`, "tool-sheet");
    const active=$('[aria-current="step"]',dialog);
    if (active) dialog.scrollTop=Math.max(0,active.offsetTop-dialog.clientHeight/2);
  }

  function recipeUrl(recipe) {
    if (phone) return "";
    if (!["https:", "http:"].includes(location.protocol) ||
      ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) return "";
    const url = new URL(location.pathname, location.origin);
    url.hash = detailHref(recipe);
    return url.href;
  }

  function recipeText(recipe) {
    const ingredients = recipe.ingredient_source_gap && !recipe.adapted
      ? "فهرست مقدار مواد اولیه در نسخهٔ کتاب نیامده است."
      : recipe.ingredients.map(group => [
      group.title,
      ...group.items.map(item => "• " + (typeof item === "string" ? item : [item.text, item.metric, ...(item.measures ?? [])].filter(Boolean).join(" · "))),
    ].filter(Boolean).join("\n")).join("\n");
    const steps = recipe.steps.map((s, i) => num(i+1) + ". " + (s.section ? s.section + "\n" : "") + s.text + (s.cue ? "\n" + s.cue.title + "\n" + s.cue.text : "")).join("\n\n");
    const setup = [recipe.facts.yield, recipe.facts.oven, ...recipe.tools].filter(Boolean).join("، ");
    const tips = [...(recipe.help??[]),...(recipe.local??[])].map(h=>h.title+"\n"+h.text).join("\n");
    return [recipe.title, (recipe.adapted ? "اندازه‌های پیشنهادی ماریا با الهام از " : "منبع ") + books[recipe.book].name, setup, recipe.portionPlan, "مواد اولیه\n" + ingredients, "مراحل پخت\n" + steps, tips].filter(Boolean).join("\n\n");
  }

  function shareDialog(recipe) {
    const url = recipeUrl(recipe);
    openDialog("اشتراک دستور", `<div class="share-preview">${cover(recipe)}<span><strong>${esc(recipe.title)}</strong><small>${books[recipe.book].name}</small></span></div>
      <div class="share-actions">${phone || typeof navigator.share === "function" ? btn("ارسال با برنامه‌های گوشی", "native-share", "share", "primary") : ""}
      ${url ? btn("کپی پیوند دستور", "copy-link", "external-link") : ""}
      ${btn("کپی متن دستور", "copy-recipe", "book-open-text", url ? "" : "primary")}</div>`);
  }

  async function copyShared(value) {
    if (phone) { phone.copy(value); return true; }
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const field = document.createElement("textarea");
      field.value = value;
      field.setAttribute("aria-label", "متن قابل کپی");
      field.className = "copy-field";
      dialog.append(field);
      field.focus();
      field.select();
      if (!document.execCommand("copy")) return false;
      field.remove();
    }
    return true;
  }

  async function shareRecipe(task) {
    const recipe = byId.get(route.id);
    if (!recipe) return;
    const url = recipeUrl(recipe);
    if (task === "share") shareDialog(recipe);
    else if (task === "native-share") {
      if (phone) { phone.share(recipeText(recipe)); dialog.close(); return; }
      try {
        await navigator.share(url ? { title: recipe.title, text: "دستور پخت در ماریا", url }
          : { title: recipe.title, text: recipeText(recipe) });
      } catch (error) {
        if (error.name !== "AbortError") tell("می‌توانی دستور را با گزینهٔ کپی متن بفرستی");
      }
    } else {
      const value = task === "copy-link" ? url : recipeText(recipe);
      if (value && await copyShared(value)) {
        dialog.close();
        tell(task === "copy-link" ? "پیوند دستور کپی شد" : "متن دستور کپی شد");
      }
    }
  }

  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    dialog.replaceChildren();
    if (overlayAnchor?.isConnected) overlayAnchor.focus({ preventScroll: true });
  });

  dialog.addEventListener("click", event => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
  });

  function timeLeft() {
    return timer.end ? Math.max(0, Math.ceil((timer.end - Date.now()) / 1000)) : timer.remaining || 0;
  }

  function clockLabel(left) {
    const pad = n => String(n).padStart(2, "0").replace(/\d/g, ch => "۰۱۲۳۴۵۶۷۸۹"[ch]);
    return `${pad(Math.floor(left / 60))}:${pad(left % 60)}`;
  }

  function notifyCook(message) {
    if (phone) phone.chime();
    else navigator.vibrate?.([180,90,180]);
    $("#cook-alert")?.remove();
    const parent=dialog.open ? dialog : shell;
    parent.insertAdjacentHTML("afterbegin",`<div role="alert" id="cook-alert">${ic("timer")}<span>${esc(message)}</span><button type="button" data-action="dismiss-alert" aria-label="بستن پیام">${ic("x")}</button></div>`);
  }
  function timerTick() {
    const left = timeLeft();
    if (timer.end && left>0 && left<=600 && timer.reminder && !timer.notified) {
      timer.notified=true;
      write("timer",timer);
      notifyCook(timer.reminder+"؛ "+num(Math.ceil(left/60))+" دقیقه تا بررسی پخت");
    }
    if (timer.end && left === 0 && timerObserved !== 0) {
      timer = { end: 0, remaining: 0 };
      timerObserved = 0;
      write("timer", timer);
      if ($("#timer-readout")) openTimer();
      notifyCook("زمان‌سنج تمام شد. نتیجه را بررسی کن.");
    }
    const display = $("#timer-readout");
    if (display) display.textContent = clockLabel(left);
    const button = $("#cook-timer span:last-child");
    if (button) button.textContent = left ? clockLabel(left) : "زمان‌سنج";
    const header = $(".header-timer span:last-child");
    if (header) {
      header.hidden = !left;
      if (left) header.textContent = clockLabel(left);
    }
  }

  function openTimer(suggested = 0) {
    const staged = route.page==="cook" ? byId.get(route.id)?.steps?.[(route.pos || 1)-1] : null;
    const remind = timeLeft() ? (timer.notified?"":timer.reminder) : (staged?.minutes===suggested ? staged?.prepReminder : "");
    openDialog("زمان‌سنج آشپزخانه", `<div class="timer-readout" id="timer-readout" role="timer" dir="ltr">${clockLabel(timeLeft())}</div>
      ${timeLeft() ? `<p class="timer-desc">${timer.end?"زمان‌سنج روشن است.":"زمان‌سنج متوقف شده است."} برای تنظیم زمان تازه «بازنشانی» را بزن.</p>` : `<div class="filter-strip" style="margin:5px 0">${[5, 10, 15, 20].map(t => `<button type="button" class="pill" data-action="timer-preset" data-value="${t}">${num(t)} دقیقه</button>`).join("")}</div>
      <label class="timer-fields"><span>مدت به دقیقه</span><input id="minutes" type="text" inputmode="numeric" maxlength="3" value="${suggested||10}" data-base="${suggested}" aria-label="مدت زمان به دقیقه"></label>`}
      <p class="timer-error" role="alert" hidden>یک عدد صحیح از ۱ تا ۶۰۰ دقیقه وارد کن.</p>
      ${remind ? `<p class="prep-reminder" data-message="${esc(remind)}">۱۰ دقیقه پیش از بررسی پخت یادآوری می‌کنم که ${esc(remind.replace(/^وقت /,"زمان "))}.</p>`:""}
      <div class="timer-actions">${btn(timer.end ? "مکث" : timer.remaining ? "ادامه" : "شروع", timer.end ? "timer-pause" : "timer-start", timer.end ? "pause" : "play", "primary")}
      ${btn("بازنشانی", "timer-reset", "rotate-ccw")}</div>
      ${route.page === "cook" && (phone || "wakeLock" in navigator) ? btn(wakeLock ? "خاموشی خودکار صفحه" : "صفحه روشن بماند", "wake", "monitor-smartphone", "secondary") : ""}
      <p class="clock-note">برای دیدن هشدار، صفحه را روشن و ماریا را باز نگه دار.</p>`);
  }

  function changeTimer(mode) {
    if (mode === "timer-start") {
      const field=$("#minutes");
      const input=field?.value.trim().replace(/[۰-۹]/g,c=>"۰۱۲۳۴۵۶۷۸۹".indexOf(c)).replace(/[٠-٩]/g,c=>"٠١٢٣٤٥٦٧٨٩".indexOf(c));
      const mins=Number(input);
      if (!timer.remaining && (!/^\d{1,3}$/.test(input || "") || !(mins>=1 && mins<=600))) {
        $(".timer-error").hidden=false;
        field?.focus();
        return;
      }
      const seconds=timer.remaining || mins*60;
      const reminder = timer.remaining ? timer.reminder : Number(field.dataset.base)===mins ? $(".prep-reminder")?.dataset.message : "";
      timer = {end:Date.now()+seconds*1000,remaining:0,reminder,notified:Boolean(timer.remaining && timer.notified)};
      $("#cook-alert")?.remove();
      timerObserved = timer.end;
    } else if (mode === "timer-pause") {
      timer = { ...timer, end: 0, remaining: timeLeft() };
    } else {
      timer = { end: 0, remaining: 0 };
    }
    write("timer", timer);
    openTimer();
    timerTick();
  }

  async function releaseWake() {
    if (phone) { phone.keepAwake(false); wakeLock=null; return; }
    if (wakeLock && !wakeLock.released) await wakeLock.release();
    wakeLock = null;
  }

  async function toggleWake() {
    if (phone) { wakeLock=wakeLock ? null : true; phone.keepAwake(Boolean(wakeLock)); }
    else if (wakeLock && !wakeLock.released) await releaseWake();
    else {
      try {
        wakeLock = await navigator.wakeLock.request("screen");
        wakeLock.addEventListener("release", () => { wakeLock = null; });
      } catch {
        tell("مرورگر اجازهٔ روشن نگه‌داشتن صفحه را نداد");
      }
    }
    openTimer();
  }

  async function showInstall() {
    if (installEvent) {
      await installEvent.prompt();
      installEvent = null;
      updateOffline();
    } else {
      openDialog("نصب ماریا", `<div class="note"><strong>آیفون و آیپد</strong>ماریا را در Safari باز کن. در منوی اشتراک‌گذاری، «افزودن به صفحهٔ اصلی» (Add to Home Screen) را بزن.</div>
        <div class="note"><strong>اندروید و رایانه</strong>در منوی مرورگر «نصب برنامه» یا «افزودن به صفحهٔ اصلی» را انتخاب کن.</div>`);
    }
  }

  function cacheLibrary() {
    if (!worker || offline.pending) return;
    offline = { ...offline, pending: true, failed: false, loaded: 0 };
    updateOffline();
    const channel = new MessageChannel();
    channel.port1.onmessage = event => {
      const entry = event.data;
      if (entry.type === "progress") offline.loaded = entry.loaded;
      if (entry.type === "done") {
        offline.pending = false;
        offline.failed = Boolean(entry.failed);
        if (!entry.failed) {
          offline.done = data.version;
          write("offline", data.version);
          tell("همهٔ عکس‌های کتابخانه ذخیره شد");
        }
        channel.port1.close();
      }
      updateOffline();
    };
    worker.postMessage({ type: "cache-library", assets: data.assets }, [channel.port2]);
  }

  shell.addEventListener("click", event => {
    const link = event.target.closest("[data-recipe-link]");
    if (link && !["recipe", "cook"].includes(route.page)) listBack = "#" + (route.path || "home");
    const action = event.target.closest("[data-action]");
    if (!action) return;
    const { action: task, value, id } = action.dataset;
    if (task === "save") saveRecipe(action);
    else if (task === "show-feature") moveFeature(Number(value),true);
    else if (task === "hide-recent") {
      recent="";
      write("recent", recent);
      action.closest(".return-row").remove();
    } else if (task === "show-materials") materialSheet(byId.get(route.id));
    else if (task === "show-steps") phaseSheet(byId.get(route.id));
    else if (task === "font") {
      bigType=!bigType;
      $(".cook").classList.toggle("large",bigType);
      action.setAttribute("aria-pressed",bigType);
      write("bigType",bigType);
    } else if (task === "step-timer") openTimer(Number(value));
    else if (task === "uncheck") {
      checks[route.id]=[];
      write("checks",checks);
      refreshMeter(byId.get(route.id));
    }
    else if (task === "category-move") moveCategories(Number(value));
    else if (task === "category") {
      filters.group = value;
      for (const chip of document.querySelectorAll('[data-action="category"]')) chip.setAttribute("aria-pressed", chip === action);
      resetResults();
    } else if (task === "series") {
      filters.series = value;
      resetResults();
    } else if (task === "clear-query") {
      filters.q = "";
      $("#query").value = "";
      action.hidden = true;
      $("#query").focus();
      resetResults();
    } else if (task === "more") {
      loadMore(true);
    } else if (task === "jump") {
      const dest=main.querySelector("#"+id);
      if (dest) main.scrollTo({top: main.scrollTop+dest.getBoundingClientRect().top-top.getBoundingClientRect().bottom-68,behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
      for (const tab of main.querySelectorAll('[data-action="jump"]')) {
        if (tab === action) tab.setAttribute("aria-current", "location");
        else tab.removeAttribute("aria-current");
      }
    } else if (task === "photo") {
      openDialog("عکس دستور", `<img src="${esc(action.dataset.src)}" alt="${esc(action.dataset.alt)}"><p style="margin-top:8px">${esc(action.dataset.alt)}</p>`, "photo-dialog");
    } else if (["share", "native-share", "copy-link", "copy-recipe"].includes(task)) {
      void shareRecipe(task);
    } else if (task === "close-dialog") dialog.close();
    else if (task === "timer") openTimer();
    else if (task === "dismiss-alert") $("#cook-alert")?.remove();
    else if (task === "timer-preset") { $("#minutes").value = value; $("#minutes").dispatchEvent(new Event("input",{bubbles:true})); }
    else if (["timer-start", "timer-pause", "timer-reset"].includes(task)) changeTimer(task);
    else if (task === "wake") void toggleWake();
    else if (task === "done") {
      delete progressByRecipe[route.id];
      write("cooking",progressByRecipe);
      if (recent===route.id) { recent=""; write("recent",""); }
      tell("مراحل این دستور کامل شد");
    }
    else if (task === "theme") {
      setTheme(value);
      for (const theme of document.querySelectorAll('[data-action="theme"]')) theme.setAttribute("aria-pressed", theme === action);
    } else if (task === "install") void showInstall();
    else if (task === "offline") cacheLibrary();
  });

  shell.addEventListener("input", event => {
    if (event.target.id==="minutes") {
      $(".timer-error").hidden=true;
      if ($(".prep-reminder")) $(".prep-reminder").hidden=Number(normalize(event.target.value))!==Number(event.target.dataset.base);
      return;
    }
    if (event.target.id === "my-note") {
      const key = "memo." + route.id;
      const text = event.target.value;
      write(key,text);
      $(".my-note [role=status]").textContent = read(key,null)===text ?
         (text?"روی این دستگاه ذخیره شد":"یادداشت پاک شد") : "ذخیره نشد. فضای دستگاه را بررسی کن.";
      return;
    }
    if (event.target.id === "glossary-query") {
      filterGlossary(event.target.value);
      return;
    }
    if (event.target.id !== "query") return;
    filters.q = event.target.value;
    filters.limit = pageSize;
    $(".clear").hidden = !filters.q;
    catalogObserver?.disconnect();
    clearTimeout(searchId);
    searchId = setTimeout(resetResults, 85);
  });

  shell.addEventListener("change", event => {
    const target = event.target;
    if (target.id === "guide-book") {
      location.hash = target.value ? bookGuideLink(target.value) : "#guide";
    } else if (target.id === "book-filter" || target.id === "level-filter") {
      filters[target.id.startsWith("book") ? "book" : "level"] = target.value;
      if (target.id === "book-filter") filters.series = "";
      resetResults();
    } else if (target.matches("[data-ingredient]") && byId.has(route.id)) {
      const selection = new Set(checks[route.id] || []);
      if (target.checked) selection.add(target.dataset.ingredient);
      else selection.delete(target.dataset.ingredient);
      checks[route.id] = Array.from(selection);
      write("checks", checks);
      refreshMeter(byId.get(route.id));
    }
  });

  main.addEventListener("scroll", event => {
    if (event.target.id === "home-categories") updateCategoryArrows(event.target);
    if (event.target === main) trackSections();
    if (event.target.classList?.contains("feature-track")) {
      const el=event.target;
      featureDots(Math.min(el.children.length-1,Math.max(0,Math.round(-el.scrollLeft / (el.clientWidth + parseFloat(getComputedStyle(el).columnGap))))));
    }
  }, true);
  window.addEventListener("resize", () => {updateCategoryArrows($("#home-categories"));moveFeature(featurePosition);});

  if (phone) window.mariaBack = () => {
    if (dialog.open) { dialog.close(); return true; }
    if ($("#cook-alert")) { $("#cook-alert").remove(); return true; }
    if (route.page==="home") return false;
    const link=top.querySelector('a[aria-label="بازگشت"]');
    const hash=link?.getAttribute("href") || "#home";
    location.hash=hash===location.hash ? "#home" : hash;
    return true;
  };
  window.addEventListener("hashchange", () => render());
  window.addEventListener("beforeinstallprompt", event => { event.preventDefault(); installEvent = event; updateOffline(); });
  window.addEventListener("appinstalled", () => { installEvent = null; updateOffline(); });
  if (!phone && "serviceWorker" in navigator && location.protocol !== "file:" && window.isSecureContext) {
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      worker = navigator.serviceWorker.controller;
      updateOffline();
    });
    navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).then(() => navigator.serviceWorker.ready).then(reg => {
      worker = reg.active;
      updateOffline();
    }).catch(() => { updateOffline(); });
  }
  render();
  setInterval(timerTick, 350);
})();

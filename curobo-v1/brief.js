"use strict";

const colors = {
  field: "#f3f7ee",
  grid: "#dce6d6",
  line: "#456044",
  pine: "#315328",
  leaf: "#77a83a",
  bright: "#b7ea54",
  muted: "#8d9f88",
  orange: "#a55637",
  box: "#edd8cb",
};

function illustrate(canvas) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const w = 240;
  const h = 116;
  context.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
  context.fillStyle = colors.field;
  context.fillRect(0, 0, w, h);

  function path(points, color, width = 1, dash = []) {
    context.beginPath();
    context.moveTo(...points[0]);
    for (const point of points.slice(1)) context.lineTo(...point);
    context.lineWidth = width;
    context.lineJoin = "round";
    context.lineCap = "round";
    context.strokeStyle = color;
    context.setLineDash(dash);
    context.stroke();
    context.setLineDash([]);
  }

  function dot(x, y, radius, fill, stroke) {
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fillStyle = fill;
    context.fill();
    if (stroke) {
      context.lineWidth = 1.45;
      context.strokeStyle = stroke;
      context.stroke();
    }
  }

  function label(value, x, y, fill = colors.pine) {
    context.font = '600 10.5px "Consolas", monospace';
    context.fillStyle = fill;
    context.fillText(value, x, y);
  }

  function obstacle(x, y, width, height) {
    context.fillStyle = colors.box;
    context.fillRect(x, y, width, height);
    context.strokeStyle = colors.orange;
    context.lineWidth = 1.1;
    context.strokeRect(x, y, width, height);
    context.save();
    context.beginPath();
    context.rect(x + 1, y + 1, width - 2, height - 2);
    context.clip();
    for (let i = -height; i < width; i += 6) {
      path([[x + i, y + height], [x + i + height, y]], "#d0ac98", .75);
    }
    context.restore();
  }

  function curve(start, controls, end, stroke, width = 2, dash = []) {
    context.beginPath();
    context.moveTo(...start);
    context.bezierCurveTo(...controls, ...end);
    context.strokeStyle = stroke;
    context.lineWidth = width;
    context.setLineDash(dash);
    context.stroke();
    context.setLineDash([]);
  }

  function endpoints() {
    dot(31, 82, 4.4, colors.pine);
    dot(208, 31, 5, colors.bright, colors.pine);
    label("START", 14, 101);
    label("GOAL", 191, 20);
  }

  for (let x = 8; x < w; x += 16) path([[x, 0], [x, h]], colors.grid, .55);
  for (let y = 10; y < h; y += 16) path([[0, y], [w, y]], colors.grid, .55);

  switch (canvas.dataset.diagram) {
    case "prm-sample":
    case "prm-connect":
    case "prm-search": {
      const step = canvas.dataset.diagram;
      const nodes = [
        [30, 82], [56, 65], [78, 36], [105, 20], [146, 21], [169, 29], [210, 44],
        [57, 27], [43, 91], [76, 90], [120, 94], [159, 94], [178, 73], [195, 87], [211, 69],
      ];
      const route = [0, 1, 2, 3, 4, 5, 6];
      const connections = [[0, 8], [1, 7], [2, 7], [1, 9], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [12, 14], [13, 14], [14, 6], [12, 5]];
      obstacle(95, 34, 54, 49);
      path([[17, 17], [17, 102], [225, 102]], colors.muted, .9);
      label("q₂", 7, 15);
      label("q₁", 216, 112);
      if (step !== "prm-sample") {
        for (const [i, j] of connections) path([nodes[i], nodes[j]], colors.muted, 1.1);
        path(route.map((i) => nodes[i]), step === "prm-search" ? colors.pine : colors.muted, step === "prm-search" ? 2.9 : 1.1);
      }
      if (step === "prm-connect") path([nodes[0], nodes[6]], colors.orange, 1.35, [4, 3]);
      if (step !== "prm-search") {
        path([[114, 59], [121, 66]], colors.orange, 1.4);
        path([[121, 59], [114, 66]], colors.orange, 1.4);
      }
      nodes.forEach(([x, y], i) => {
        const chosen = step === "prm-search" && route.includes(i);
        dot(x, y, i === 0 || i === 6 ? 4.6 : 2.7, chosen || i === 6 ? colors.bright : colors.field, chosen ? colors.pine : colors.line);
      });
      label("S", 24, 73);
      label("G", 215, 39);
      break;
    }
    case "ik": {
      const goal = [190, 32];
      const altArm = [[49, 90], [67, 67], [116, 84], [143, 51], goal];
      const arm = [[49, 90], [62, 47], [98, 22], [141, 35], goal];
      path(altArm, colors.muted, 3, [5, 4]);
      for (const [x, y] of altArm.slice(1, -1)) dot(x, y, 3, colors.field, colors.muted);
      path(arm, colors.pine, 4.5);
      for (const [x, y] of arm.slice(0, -1)) dot(x, y, 4.5, colors.bright, colors.pine);
      path([[34, 97], [66, 97]], colors.pine, 3);
      dot(...goal, 8, colors.field, colors.leaf);
      dot(...goal, 4.3, colors.bright, colors.pine);
      label("GOAL", 176, 18);
      label("q₁", 107, 17);
      label("q₂", 122, 89);
      break;
    }
    case "seed": {
      obstacle(99, 44, 53, 36);
      path([[31, 82], [208, 31]], colors.orange, 1.75, [5, 4]);
      const points = [[31, 82], [58, 61], [91, 30], [152, 25], [183, 28], [208, 31]];
      path(points, colors.pine, 2.7);
      for (const [x, y] of points.slice(1, -1)) dot(x, y, 2.9, colors.bright, colors.pine);
      path([[119, 51], [127, 59]], colors.orange, 1.8);
      path([[127, 51], [119, 59]], colors.orange, 1.8);
      label("PRM*", 108, 20);
      endpoints();
      break;
    }
    case "opt":
      obstacle(99, 44, 53, 36);
      curve([31, 82], [100, 63, 140, 72], [208, 31], colors.orange, 1.2, [4, 4]);
      curve([31, 82], [70, -4, 174, 52], [208, 31], colors.muted, 1.2, [4, 4]);
      curve([31, 82], [70, 4, 152, 14], [208, 31], colors.pine, 3);
      for (const [x, y] of [[62, 43], [95, 28], [134, 23], [171, 25]]) dot(x, y, 2.8, colors.bright, colors.pine);
      endpoints();
      break;
    case "time": {
      const x = [32, 69, 111, 156, 203];
      const y = [84, 76, 58, 42, 29];
      for (let i = 0; i < x.length; i++) path([[x[i], y[i]], [x[i], 96]], colors.muted, 1, [2, 4]);
      path([[20, 96], [224, 96]], colors.pine, 1.6);
      curve([32, 84], [78, 83, 148, 37], [203, 29], colors.pine, 3);
      for (let i = 0; i < x.length; i++) dot(x[i], y[i], 3.6, colors.bright, colors.pine);
      path([[113, 103], [154, 103]], colors.leaf, 1.4);
      path([[113, 100], [113, 106]], colors.leaf, 1.4);
      path([[154, 100], [154, 106]], colors.leaf, 1.4);
      label("q(t)", 14, 29);
      label("Δt", 129, 114);
      label("t", 219, 110);
      break;
    }
  }
}

document.querySelectorAll("[data-diagram]").forEach(illustrate);

for (const list of document.querySelectorAll("[data-tabs]")) {
  const tabs = Array.from(list.querySelectorAll('[role="tab"]'));

  function select(index, focus = false) {
    tabs.forEach((tab, candidate) => {
      const active = index === candidate;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !active;
      if (active && focus) tab.focus();
    });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => select(index));
    tab.addEventListener("keydown", (event) => {
      const { key } = event;
      let next;
      if (key === "ArrowLeft") next = (index + tabs.length - 1) % tabs.length;
      if (key === "ArrowRight") next = (index + 1) % tabs.length;
      if (key === "Home") next = 0;
      if (key === "End") next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      event.stopPropagation();
      select(next, true);
    });
  });
}

const slides = Array.from(document.querySelectorAll("[data-slide]"));
const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
const toggle = document.querySelector(".present-toggle");
const bar = document.querySelector(".slide-bar");
const back = document.querySelector(".slide-back");
const next = document.querySelector(".slide-next");
const position = document.querySelector(".slide-position");
const current = document.querySelector(".slide-current");
let presenting = false;
let slideIndex = 0;
let activeLang = "ko";

function getLangMeta(lang) {
  const pack = window.CUROBO_I18N && window.CUROBO_I18N.meta;
  return (pack && (pack[lang] || pack.ko)) || {
    htmlLang: "ko",
    title: document.title,
    presentOn: "발표 끝내기",
    presentOff: "발표 모드",
    slides: {},
  };
}

function markActive(id) {
  for (const link of navLinks) {
    if (link.hash === "#" + id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

function showSlide(index) {
  slideIndex = Math.max(0, Math.min(index, slides.length - 1));
  slides.forEach((slide, i) => {
    slide.hidden = i !== slideIndex;
    if (slide.hidden) slide.querySelectorAll("video").forEach((video) => video.pause());
  });
  const slide = slides[slideIndex];
  markActive(slide.id);
  current.textContent = slide.dataset.slide;
  position.textContent = (slideIndex + 1) + " / " + slides.length;
  back.disabled = slideIndex === 0;
  next.disabled = slideIndex === slides.length - 1;
  window.scrollTo({ top: 0, behavior: "instant" });
}

function setMode(active) {
  presenting = active;
  document.body.classList.toggle("presenting", active);
  toggle.setAttribute("aria-pressed", String(active));
  const meta = getLangMeta(activeLang);
  toggle.lastElementChild.textContent = active ? meta.presentOn : meta.presentOff;
  bar.hidden = !active;
  if (active) {
    const target = document.getElementById(location.hash.slice(1));
    const hashIndex = slides.indexOf(target?.closest("[data-slide]"));
    if (hashIndex >= 0) slideIndex = hashIndex;
    showSlide(slideIndex);
    if (hashIndex >= 0 && target !== slides[hashIndex]) target.scrollIntoView({ behavior: "instant" });
  } else {
    slides.forEach((slide) => { slide.hidden = false; });
    if (slideIndex === 0) window.scrollTo({ top: 0, behavior: "instant" });
    else slides[slideIndex].scrollIntoView({ behavior: "instant" });
    toggle.focus({ preventScroll: true });
  }
}

toggle.addEventListener("click", () => setMode(!presenting));
back.addEventListener("click", () => showSlide(slideIndex - 1));
next.addEventListener("click", () => showSlide(slideIndex + 1));

document.addEventListener("click", (event) => {
  if (!presenting || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  const target = document.getElementById(link.hash.slice(1));
  const index = slides.indexOf(target?.closest("[data-slide]"));
  if (index < 0) return;
  event.preventDefault();
  showSlide(index);
  if (target !== slides[index]) target.scrollIntoView({ behavior: "instant" });
});

document.addEventListener("keydown", (event) => {
  if (!presenting || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "Escape") setMode(false);
  else if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
    event.preventDefault();
    const target = { ArrowLeft: slideIndex - 1, ArrowRight: slideIndex + 1, Home: 0, End: slides.length - 1 };
    showSlide(target[event.key]);
  }
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((items) => {
    if (presenting) return;
    for (const { isIntersecting, target } of items) {
      if (isIntersecting) {
        slideIndex = slides.indexOf(target);
        markActive(target.id);
      }
    }
  }, { rootMargin: "-24% 0px -57%", threshold: 0 });
  slides.forEach((chapter) => observer.observe(chapter));
}


// === cuRobo v1 Optimization Deep-Dive Controls ===
for (const group of document.querySelectorAll("[data-viz-toggle]")) {
  const buttons = Array.from(group.querySelectorAll("button[data-mode]"));
  const target = document.getElementById(group.dataset.vizToggle);
  if (!target) continue;
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.mode;
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      target.querySelectorAll("[data-viz-panel]").forEach((panel) => {
        panel.hidden = panel.dataset.vizPanel !== mode;
      });
    });
  });
}

for (const filterBar of document.querySelectorAll("[data-detail-filter]")) {
  const buttons = Array.from(filterBar.querySelectorAll("button[data-filter]"));
  const container = document.getElementById(filterBar.dataset.detailFilter);
  if (!container) continue;
  const items = Array.from(container.querySelectorAll("[data-opt-group]"));

  function applyFilter(value) {
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === value)));
    items.forEach((item) => {
      item.hidden = value !== "all" && item.dataset.optGroup !== value;
    });
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => applyFilter(btn.dataset.filter));
  });

  // When jumping from Overview Table to a specific optimization card, unhide all first
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a.detail-jump, a.hero-step");
    if (!link) return;
    const hash = link.getAttribute("href");
    if (!hash || !hash.startsWith("#detail-")) return;
    applyFilter("all");
  }, { capture: true });
}

// === Trilingual (KR / EN / CN) Language Switcher ===
(function initI18n() {
  const STORAGE_KEY = "curobo_v1_lang";
  const i18nPack = window.CUROBO_I18N || {};
  const i18nNodes = Array.from(document.querySelectorAll("[data-i18n]"));
  const langButtons = Array.from(document.querySelectorAll("[data-lang-switch] button[data-set-lang]"));

  const koDict = Object.create(null);
  for (const el of i18nNodes) {
    const key = el.getAttribute("data-i18n");
    if (key && !(key in koDict)) koDict[key] = el.innerHTML;
  }

  const koSlides = Object.create(null);
  for (const slide of slides) {
    if (slide.id) koSlides[slide.id] = slide.dataset.slide || "";
  }

  function normalizeLang(raw) {
    if (!raw) return null;
    const v = String(raw).trim().toLowerCase();
    if (v === "kr" || v === "ko" || v === "ko-kr" || v === "kor") return "ko";
    if (v === "en" || v === "en-us" || v === "en-gb" || v === "eng") return "en";
    if (v === "cn" || v === "zh" || v === "zh-cn" || v === "zh-hans" || v === "chn") return "zh";
    return null;
  }

  function applyLang(rawLang, persist = true) {
    const lang = normalizeLang(rawLang) || "ko";
    activeLang = lang;
    const meta = getLangMeta(lang);
    const dict = lang === "ko" ? koDict : (i18nPack[lang] || koDict);

    document.documentElement.lang = meta.htmlLang || lang;
    document.body.dataset.lang = lang;
    const isDetailsPage = document.body.dataset.page === "details";
    const pageTitle = isDetailsPage ? (meta.detailsTitle || meta.title) : meta.title;
    if (pageTitle) document.title = pageTitle;

    for (const el of i18nNodes) {
      const key = el.getAttribute("data-i18n");
      if (!key) continue;
      const val = dict[key];
      if (typeof val === "string") el.innerHTML = val;
      else if (typeof koDict[key] === "string") el.innerHTML = koDict[key];
    }

    const slideLabels = (meta && meta.slides) || koSlides;
    for (const slide of slides) {
      if (slide.id && slideLabels[slide.id]) {
        slide.dataset.slide = slideLabels[slide.id];
      }
    }
    if (current && slides[slideIndex]) {
      current.textContent = slides[slideIndex].dataset.slide || "";
    }
    if (toggle && toggle.lastElementChild) {
      toggle.lastElementChild.textContent = presenting ? meta.presentOn : meta.presentOff;
    }

    for (const btn of langButtons) {
      btn.setAttribute("aria-pressed", String(btn.dataset.setLang === lang));
    }

    // Keep cross-page links (index.html <-> details.html) synced with active language
    for (const link of document.querySelectorAll("a[data-keep-lang]")) {
      const base = link.dataset.baseHref || link.getAttribute("href");
      if (!link.dataset.baseHref) link.dataset.baseHref = base;
      const [pathPart, hashPart] = base.split("#");
      const cleanPath = pathPart.split("?")[0];
      const nextHref = cleanPath + (lang !== "ko" ? ("?lang=" + lang) : "") + (hashPart ? ("#" + hashPart) : "");
      link.setAttribute("href", nextHref);
    }

    if (persist) {
      try {
        window.localStorage.setItem(STORAGE_KEY, lang);
      } catch (_) {}
    }
  }

  langButtons.forEach((btn) => {
    btn.addEventListener("click", () => applyLang(btn.dataset.setLang, true));
  });

  window.setReportLang = (lang) => applyLang(lang, true);

  let initial = null;
  try {
    const params = new URLSearchParams(window.location.search);
    initial = normalizeLang(params.get("lang"));
  } catch (_) {}
  if (!initial) {
    try {
      initial = normalizeLang(window.localStorage.getItem(STORAGE_KEY));
    } catch (_) {}
  }

  if (initial && initial !== "ko") {
    applyLang(initial, false);
  }
})();

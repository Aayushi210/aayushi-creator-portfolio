/* ==========================================================================
   Aayu Universe — page logic: content rendering, smooth scroll, GSAP
   choreography, cursor, magnetic buttons, tilt, page transitions and the
   bridge to the 3D scene.
   ========================================================================== */
import { profile, platforms, pillars, marqueeWords } from "./data.js";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const reduced = reducedQuery.matches || !gsap;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
if (reduced) document.documentElement.classList.add("reduced-motion");

/* ---------- Icons (simple hand-drawn glyphs) ---------- */
const ICONS = {
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor"/></svg>',
  youtube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14.5 21v-8h2.7l.4-3h-3.1V8.2c0-.9.3-1.5 1.6-1.5h1.6V4.1A20 20 0 0 0 15.4 4c-2.4 0-3.9 1.4-3.9 4v2H9v3h2.5v8"/></svg>',
  pinterest: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M10.6 20.5l1.6-8.2"/><path d="M9.5 13.6c-.6-.6-.9-1.4-.9-2.3 0-2.4 1.8-4.1 4.1-4.1 2.1 0 3.6 1.4 3.6 3.4 0 2.3-1.1 4-2.7 4-.9 0-1.5-.7-1.3-1.6l.6-2.4"/></svg>',
  snapchat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3c3 0 5 2.2 5 5v2.4l1.8-.5c.6 0 .9.7.4 1.1l-1.9 1.3c.6 1.6 1.9 2.8 3.5 3.3-.3.8-1.4 1-2.5 1.2l-.4 1.4c-1-.2-2-.2-2.9.3-.9.5-1.8 1.2-3 1.2s-2.1-.7-3-1.2c-.9-.5-1.9-.5-2.9-.3l-.4-1.4c-1.1-.2-2.2-.4-2.5-1.2 1.6-.5 2.9-1.7 3.5-3.3l-1.9-1.3c-.5-.4-.2-1.1.4-1.1l1.8.5V8c0-2.8 2-5 5-5z"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
};
const icon = (name) => ICONS[name] || ICONS.spark;
const isLive = (p) => p.status === "live";
const hasLink = (p) => isLive(p) && !!p.url;

/* ---------- Render content from data.js ---------- */
function renderContent() {
  // headline as animated characters
  const h1 = $("[data-headline]");
  h1.innerHTML = profile.headline
    .map((line) => `<span class="line" aria-hidden="true">${line
      .split(" ")
      .map((word) => `<span class="hw">${[...word].map((ch) => `<span class="char">${esc(ch)}</span>`).join("")}</span>`)
      .join(" ")}</span>`)
    .join("");
  h1.setAttribute("aria-label", `${profile.name}: ${profile.headline.join(" ")}`);
  $("[data-intro]").textContent = profile.intro;

  // hero dock
  $("[data-dock]").innerHTML = platforms
    .map((p) => `<a class="pill ${isLive(p) ? "" : "is-soon"}" href="#planet-${esc(p.id)}" data-nav data-magnetic data-planet="${esc(p.id)}" style="--c1:${p.colors[0]};--c2:${p.colors[1]}">
        <span class="icon">${icon(p.platform)}</span>${esc(isLive(p) && p.platform !== "facebook" ? p.handle : p.label)}${isLive(p) ? "" : " <small>soon</small>"}
      </a>`)
    .join("");

  // marquees
  $$("[data-marquee]").forEach((track) => {
    const words = marqueeWords.map((w) => `<span>${esc(w)}</span>`).join("");
    track.innerHTML = words + words + words + words;
  });

  // planets (showcase panels)
  $("[data-track]").innerHTML = platforms.map((p, i) => planetPanel(p, i)).join("");

  // pillars
  $("[data-pillars]").innerHTML = pillars
    .map((c, i) => `<div class="flip" tabindex="0" role="button" aria-pressed="false" aria-label="${esc(c.title)}: ${esc(c.back)}" style="--c:${c.color}">
        <div class="flip__inner">
          <div class="flip__face flip__front"><span class="flip__orb"></span><span class="num">0${i + 1}</span><div><h3>${esc(c.title)}</h3><p>${esc(c.front)}</p></div></div>
          <div class="flip__face flip__back"><h3>${esc(c.title)}</h3><p>${esc(c.back)}</p></div>
        </div>
      </div>`)
    .join("");

  // collab buttons
  const ctas = platforms.filter(hasLink).map((p) => bigButton(p.url, `${p.label} · ${p.handle === "Facebook" ? "page" : p.handle}`, p.platform, p.colors, "Visit"));
  if (profile.email) ctas.unshift(bigButton(`mailto:${profile.email}`, "Email for collabs", "mail", ["#ff5fa2", "#b18cff"], "Write", false));
  if (profile.professionalPortfolio) ctas.push(bigButton(profile.professionalPortfolio, "My engineer portfolio", "spark", ["#5ee6ff", "#b18cff"], "Open"));
  $("[data-collab]").innerHTML = ctas.join("");

  // social icon rows (menu + footer)
  const socials = platforms.filter(hasLink).map((p) => ({ url: p.url, name: `${p.label} ${p.handle}`, icon: p.platform }));
  if (profile.linkedin) socials.push({ url: profile.linkedin, name: "LinkedIn", icon: "linkedin" });
  $$("[data-socials]").forEach((el) => {
    const inMenu = el.classList.contains("menu__socials");
    el.innerHTML = socials
      .map((s) => inMenu
        ? `<a class="pill" href="${esc(s.url)}" target="_blank" rel="noopener" data-warp><span class="icon">${icon(s.icon)}</span>${esc(s.name)}</a>`
        : `<a href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${esc(s.name)}" data-warp data-magnetic>${icon(s.icon)}</a>`)
      .join("");
  });

  $("[data-year]").textContent = new Date().getFullYear();
}

function bigButton(url, text, ic, colors, cursorLabel, external = true) {
  return `<a class="btn-big" href="${esc(url)}" ${external ? 'target="_blank" rel="noopener"' : ""} data-magnetic data-warp data-cursor="${esc(cursorLabel)}" style="--c1:${colors[0]};--c2:${colors[1]}">
    <span class="icon">${icon(ic)}</span><span>${esc(text)}</span><span class="arrow" aria-hidden="true">→</span></a>`;
}

function deviceFor(p) {
  if (!isLive(p)) {
    return `<div class="device"><div class="device__screen"><div class="locked"><span class="locked__ring">${ICONS.lock}</span><b>Soon</b><span>${esc(p.label)}</span></div></div></div>`;
  }
  if (p.platform === "youtube") {
    return `<div class="device device--wide"><div class="device__screen">
      <div class="reel"><span class="reel__blob"></span><span class="reel__blob"></span></div>
      <div class="player"><span class="player__btn"></span></div>
      <div class="player__chrome"><span class="reel__line" style="width:55%"></span><div class="reel__bar"><i></i></div></div>
    </div><div class="player__thumbs"><i></i><i></i><i></i></div></div>`;
  }
  const heart = p.platform === "facebook" ? "👍" : "❤";
  return `<div class="device"><div class="device__screen"><div class="reel">
      <span class="reel__blob"></span><span class="reel__blob"></span>
      <div class="reel__side"><i></i><i></i><i></i></div>
      <div class="hearts"><span>${heart}</span><span>${heart}</span><span>${heart}</span><span>${heart}</span></div>
      <span class="reel__line"></span><span class="reel__line"></span>
      <div class="reel__bar"><i></i></div>
    </div></div></div>`;
}

function planetPanel(p, i) {
  const live = isLive(p);
  const stat = p.stat != null && p.statCheckedOn
    ? `<div class="planet__stat"><b>${esc(p.stat)}</b><span>${esc(p.statLabel)}</span><small>checked ${esc(p.statCheckedOn)}</small></div>`
    : "";
  let action;
  if (hasLink(p)) action = bigButton(p.url, `Visit on ${p.label}`, p.platform, p.colors, "Visit");
  else if (live) action = `<span class="soon-badge">${ICONS.spark.replace("<svg", '<svg width="16" height="16"')} Link on the way</span>`;
  else action = `<span class="soon-badge">${ICONS.spark.replace("<svg", '<svg width="16" height="16"')} Launching soon</span>`;
  const chips = (p.tags || []).slice(0, 2);
  return `<article class="planet ${live ? "" : "is-soon"}" id="planet-${esc(p.id)}" data-id="${esc(p.id)}" style="--c1:${p.colors[0]};--c2:${p.colors[1]}" aria-label="${esc(p.label)}: ${esc(p.name)}">
    <span class="planet__index" aria-hidden="true">0${i + 1}</span>
    <div class="planet__body">
      <span class="planet__label"><span class="icon">${icon(p.platform)}</span>${esc(p.label)}${live ? "" : " · soon"}</span>
      <h3 class="planet__name">${esc(p.name)}</h3>
      <p class="planet__handle">${esc(p.handle)}</p>
      <p class="planet__blurb">${esc(p.blurb)}</p>
      <ul class="planet__tags">${(p.tags || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
      ${stat}
      ${action}
    </div>
    <div class="device-stage" aria-hidden="true">
      ${chips[0] ? `<span class="chip chip--a">✦ ${esc(chips[0])}</span>` : ""}
      ${deviceFor(p)}
      ${chips[1] ? `<span class="chip chip--b">${esc(chips[1])} ↗</span>` : ""}
    </div>
  </article>`;
}

/* ---------- Text splitting ---------- */
function splitWords(el) {
  // keeps <em> styling by splitting text nodes inside it too
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          const w = document.createElement("span");
          w.className = "word";
          const inner = document.createElement("span");
          inner.textContent = part;
          w.appendChild(inner);
          frag.appendChild(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1) {
        if (child.tagName === "EM") child.classList.add("is-split");
        walk(child);
      }
    });
  };
  walk(el);
  return $$(".word > span", el);
}

/* ---------- Text scramble on hover ---------- */
function scramble(el) {
  const original = el.dataset.text || el.textContent;
  el.dataset.text = original;
  const glyphs = "!<>-_\\/[]{}=+*^?#aayu✦";
  let frame = 0;
  cancelAnimationFrame(el._raf);
  const run = () => {
    el.textContent = [...original].map((c, i) => (i < frame / 2 ? c : c === " " ? " " : glyphs[Math.floor(Math.random() * glyphs.length)])).join("");
    frame++;
    if (frame / 2 <= original.length) el._raf = requestAnimationFrame(run);
    else el.textContent = original;
  };
  run();
}

/* ==========================================================================
   Boot
   ========================================================================== */
renderContent();

let lenis = null;
let universe = null;
let horizontal = null; // { st, distance, track }
let navigating = false;

const tip = $(".planet-tip");
const cursor = $(".cursor");

function scrollProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
}

async function bootUniverse() {
  const canvas = $("#universe-canvas");
  try {
    const { createUniverse } = await import("./scene.js");
    universe = createUniverse(canvas, {
      platforms,
      reduced,
      onHover(p, pos) {
        if (!p) {
          tip.classList.remove("is-on");
          cursor.classList.remove("is-label");
          return;
        }
        $("b", tip).textContent = p.name;
        $("span", tip).textContent = p.status === "live" ? `${p.label} · tap to explore` : `${p.label} · coming soon`;
        if (pos) { tip.style.left = `${pos.x}px`; tip.style.top = `${pos.y}px`; }
        tip.classList.add("is-on");
        cursor.classList.add("is-label");
        $(".cursor__ring span").textContent = "Explore";
      },
      onSelect(p) {
        goTo(`#planet-${p.id}`, p.name);
      },
    });
  } catch (e) {
    console.warn("3D universe unavailable", e);
    universe = null;
  }
  if (!universe) document.documentElement.classList.add("no-webgl");
}

/* ---------- Smooth scroll ---------- */
function setupScroll() {
  if (!reduced && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.4 });
    lenis.stop();
    lenis.on("scroll", (e) => {
      ScrollTrigger && ScrollTrigger.update();
      onScroll(e.velocity || 0);
    });
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  window.addEventListener("scroll", () => onScroll(lenis ? lenis.velocity || 0 : 0), { passive: true });
}

let lastY = 0;
const nav = $(".nav");
const progressBar = $(".progress i");
function onScroll(velocity) {
  const p = scrollProgress();
  progressBar.style.transform = `scaleX(${p})`;
  universe && universe.setScroll(p, velocity);
  const y = window.scrollY;
  if (!document.body.classList.contains("menu-open")) nav.classList.toggle("is-hidden", y > lastY + 2 && y > 300);
  nav.classList.toggle("is-scrolled", y > 40);
  lastY = y;
  marqueeVelocity = velocity;
}

/* ---------- Page transitions ---------- */
function targetScrollY(selector) {
  const el = $(selector);
  if (!el) return null;
  if (selector === "#top") return 0;
  // a panel inside the pinned horizontal track
  if (horizontal && el.classList.contains("planet")) {
    const { st, distance } = horizontal;
    const pad = parseFloat(getComputedStyle(horizontal.track).paddingLeft) || 0;
    const centerOffset = Math.max(0, (window.innerWidth - el.offsetWidth) / 2 - pad);
    const x = Math.min(distance, Math.max(0, el.offsetLeft - pad - centerOffset));
    return st.start + (x / distance) * (st.end - st.start);
  }
  const offset = el.classList.contains("planet") ? (window.innerHeight - Math.min(el.offsetHeight, window.innerHeight)) / 2 : 0;
  return el.getBoundingClientRect().top + window.scrollY - offset;
}

function jump(y) {
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo(0, y);
  ScrollTrigger && ScrollTrigger.update();
  onScroll(0);
}

function goTo(selector, label) {
  if (navigating) return;
  closeMenu();
  const y = targetScrollY(selector);
  if (y == null) return;
  if (reduced) { jump(y); focusTarget(selector); return; }
  navigating = true;
  const panels = $$(".curtain__panel");
  const lab = $(".curtain__label");
  lab.textContent = label || "";
  universe && universe.burst();
  const tl = gsap.timeline({ onComplete: () => { navigating = false; focusTarget(selector); } });
  tl.set(panels, { yPercent: 101, borderRadius: "40% 40% 0 0 / 12% 12% 0 0" })
    .to(panels, { yPercent: 0, borderRadius: "0% 0% 0 0 / 0% 0% 0 0", duration: 0.7, ease: "expo.inOut", stagger: 0.08 })
    .fromTo(lab, { opacity: 0, y: 40, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: "back.out(2)" }, "-=0.35")
    .add(() => jump(y))
    .to(lab, { opacity: 0, y: -30, duration: 0.3, ease: "power2.in" }, "+=0.15")
    .to(panels, { yPercent: -101, borderRadius: "0 0 40% 40% / 0 0 12% 12%", duration: 0.75, ease: "expo.inOut", stagger: { each: 0.08, from: "end" } }, "-=0.1");
}

function focusTarget(selector) {
  const el = $(selector);
  if (!el) return;
  const focusable = el.matches("a,button") ? el : $("a[href], button", el);
  if (focusable) focusable.focus({ preventScroll: true });
}

document.addEventListener("click", (e) => {
  const a = e.target.closest("a[data-nav]");
  if (!a) return;
  const href = a.getAttribute("href");
  if (!href || !href.startsWith("#")) return;
  e.preventDefault();
  const planetId = a.dataset.planet;
  const p = planetId && platforms.find((x) => x.id === planetId);
  const label = p ? p.name : (a.textContent.trim() || "").replace(/↑/g, "").trim();
  goTo(href, label);
});

/* ---------- Outbound "warp" ripple ---------- */
const warp = $(".warp");
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[data-warp]");
  if (!a || reduced) return;
  const cs = getComputedStyle(a);
  const c1 = cs.getPropertyValue("--c1").trim() || "#ff5fa2";
  const c2 = cs.getPropertyValue("--c2").trim() || "#ffb37a";
  const maxR = Math.hypot(window.innerWidth, window.innerHeight) / 20;
  gsap.killTweensOf(warp);
  gsap.set(warp, { left: e.clientX, top: e.clientY, scale: 0, opacity: 0.95, background: `radial-gradient(circle, ${c2}, ${c1} 60%, transparent 72%)` });
  gsap.to(warp, { scale: maxR, duration: 0.9, ease: "expo.out" });
  gsap.to(warp, { opacity: 0, duration: 0.6, delay: 0.35, ease: "power2.out" });
  universe && universe.burst();
});

/* ---------- Mobile menu ---------- */
const burger = $(".nav__burger");
const menu = $(".menu");
let menuTl = null;
function openMenu() {
  document.body.classList.add("menu-open");
  burger.setAttribute("aria-expanded", "true");
  burger.setAttribute("aria-label", "Close menu");
  menu.setAttribute("aria-hidden", "false");
  lenis && lenis.stop();
  if (reduced) { menu.style.visibility = "visible"; menu.style.clipPath = "none"; return; }
  menuTl && menuTl.kill();
  menuTl = gsap.timeline()
    .set(menu, { visibility: "visible" })
    .to(menu, { clipPath: "circle(150% at calc(100% - 2.6rem) 2.6rem)", duration: 0.8, ease: "expo.inOut" })
    .from($$(".menu__links span"), { yPercent: 110, rotate: 6, duration: 0.7, stagger: 0.07, ease: "expo.out" }, "-=0.35")
    .from($$(".menu__socials > *"), { y: 20, opacity: 0, stagger: 0.05, duration: 0.4 }, "-=0.4");
}
function closeMenu() {
  if (!document.body.classList.contains("menu-open")) return;
  document.body.classList.remove("menu-open");
  burger.setAttribute("aria-expanded", "false");
  burger.setAttribute("aria-label", "Open menu");
  menu.setAttribute("aria-hidden", "true");
  lenis && lenis.start();
  if (reduced) { menu.style.visibility = "hidden"; return; }
  menuTl && menuTl.kill();
  menuTl = gsap.timeline()
    .to(menu, { clipPath: "circle(0% at calc(100% - 2.6rem) 2.6rem)", duration: 0.6, ease: "expo.inOut" })
    .set(menu, { visibility: "hidden" });
}
burger.addEventListener("click", () => (document.body.classList.contains("menu-open") ? closeMenu() : openMenu()));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

/* ---------- Cursor, magnetic, tilt, 3D picking ---------- */
let marqueeVelocity = 0;
const INTERACTIVE = "a, button, .planet, .flip, .nav, .menu, input, textarea";

function setupPointer() {
  let cx = null, cy = null, rx = null, ry = null;
  if (finePointer && !reduced) {
    document.body.classList.add("has-cursor");
    cx = gsap.quickTo(".cursor__dot", "x", { duration: 0.12, ease: "power3" });
    cy = gsap.quickTo(".cursor__dot", "y", { duration: 0.12, ease: "power3" });
    rx = gsap.quickTo(".cursor__ring", "x", { duration: 0.45, ease: "power3" });
    ry = gsap.quickTo(".cursor__ring", "y", { duration: 0.45, ease: "power3" });
  } else {
    cursor.style.display = "none";
  }

  let raf = 0;
  window.addEventListener("pointermove", (e) => {
    if (cx) { cx(e.clientX); cy(e.clientY); rx(e.clientX); ry(e.clientY); }
    if (!universe) return;
    universe.setPointer((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    if (e.pointerType !== "mouse") return;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      if (e.target.closest && e.target.closest(INTERACTIVE)) { universe.clearHover(); return; }
      universe.hoverAt(e.clientX, e.clientY);
    });
  }, { passive: true });

  window.addEventListener("pointerdown", () => cursor.classList.add("is-down"));
  window.addEventListener("pointerup", () => cursor.classList.remove("is-down"));

  document.addEventListener("click", (e) => {
    if (!universe || navigating) return;
    if (e.target.closest(INTERACTIVE) || e.target.closest(".loader")) return;
    universe.clickAt(e.clientX, e.clientY);
  });

  // hover states for the cursor
  document.addEventListener("pointerover", (e) => {
    const t = e.target.closest("a, button, .flip, [data-cursor]");
    if (!t) return;
    const label = t.dataset.cursor;
    cursor.classList.add(label ? "is-label" : "is-hover");
    if (label) $(".cursor__ring span").textContent = label;
    if (t.hasAttribute("data-scramble")) scramble(t);
  });
  document.addEventListener("pointerout", (e) => {
    const t = e.target.closest("a, button, .flip, [data-cursor]");
    if (!t || t.contains(e.relatedTarget)) return;
    cursor.classList.remove("is-label", "is-hover");
  });

  if (reduced || !finePointer) return;

  // magnetic elements
  $$("[data-magnetic]").forEach((el) => {
    const strength = el.classList.contains("btn-big") ? 0.28 : 0.4;
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    });
    el.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
  });

  // 3D tilt + glare on planet panels
  $$(".planet").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      card.style.setProperty("--ry", `${(px - 0.5) * 10}deg`);
      card.style.setProperty("--rx", `${(0.5 - py) * 8}deg`);
      card.style.setProperty("--mx", `${px * 100}%`);
      card.style.setProperty("--my", `${py * 100}%`);
    });
    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });
}

/* ---------- Flip cards (tap + keyboard) ---------- */
$$(".flip").forEach((f) => {
  const toggle = () => {
    f.classList.toggle("is-flipped");
    f.setAttribute("aria-pressed", f.classList.contains("is-flipped"));
  };
  f.addEventListener("click", () => { if (!finePointer) toggle(); });
  f.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
});

/* ---------- Scroll choreography ---------- */
function setupAnimations() {
  gsap.registerPlugin(ScrollTrigger);

  // section headings: words rise in
  $$("[data-split]").forEach((el) => {
    const words = splitWords(el);
    gsap.from(words, {
      yPercent: 115, rotate: 4, duration: 1.1, ease: "expo.out", stagger: 0.06,
      scrollTrigger: { trigger: el, start: "top 85%" },
    });
  });
  $$(".eyebrow:not(.hero__eyebrow), .make__note, .collab__text").forEach((el) => {
    gsap.from(el, { y: 24, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%" } });
  });

  // marquees react to scroll speed
  $$("[data-marquee]").forEach((track) => {
    const dir = track.hasAttribute("data-reverse") ? 1 : -1;
    const tween = gsap.fromTo(track, { xPercent: dir < 0 ? 0 : -50 }, { xPercent: dir < 0 ? -50 : 0, duration: 30, ease: "none", repeat: -1 });
    gsap.ticker.add(() => {
      const boost = 1 + Math.min(Math.abs(marqueeVelocity) * 0.08, 5);
      tween.timeScale(gsap.utils.interpolate(tween.timeScale(), boost * (marqueeVelocity < -0.5 ? -1 : 1), 0.08));
    });
    gsap.to(track.parentElement, {
      rotate: dir < 0 ? 2.5 : -2, ease: "none",
      scrollTrigger: { trigger: track.parentElement, start: "top bottom", end: "bottom top", scrub: true },
    });
  });

  // horizontal universe on wide screens, vertical stack on phones
  const mm = gsap.matchMedia();
  const track = $("[data-track]");
  const pin = $(".universe__pin");
  const panels = $$(".planet");

  mm.add("(min-width: 861px)", () => {
    document.documentElement.classList.add("is-horizontal");
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
    const tween = gsap.to(track, {
      x: () => -distance(), ease: "none",
      scrollTrigger: {
        trigger: pin, start: "top top", end: () => `+=${distance()}`,
        pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
        onRefresh: (self) => { horizontal = { st: self, distance: distance(), track }; },
        onLeave: () => universe && universe.focus(null),
        onLeaveBack: () => universe && universe.focus(null),
      },
    });
    horizontal = { st: tween.scrollTrigger, distance: distance(), track };

    panels.forEach((panel) => {
      const device = $(".device", panel);
      const body = $$(".planet__body > *", panel);
      gsap.from(body, {
        y: 60, opacity: 0, stagger: 0.06, duration: 1, ease: "expo.out",
        scrollTrigger: { trigger: panel, containerAnimation: tween, start: "left 75%" },
      });
      gsap.fromTo(device, { rotateY: -55, rotateX: 18, z: -200 }, {
        rotateY: 20, rotateX: -4, z: 0, ease: "none",
        scrollTrigger: { trigger: panel, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
      });
      gsap.fromTo(panel, { "--s": 0.86, "--rye": "14deg" }, {
        "--s": 1, "--rye": "0deg", ease: "power2.out",
        scrollTrigger: { trigger: panel, containerAnimation: tween, start: "left right", end: "left 40%", scrub: true },
      });
      ScrollTrigger.create({
        trigger: panel, containerAnimation: tween, start: "left 55%", end: "right 45%",
        onToggle: (self) => self.isActive && universe && universe.focus(panel.dataset.id),
      });
    });

    return () => { document.documentElement.classList.remove("is-horizontal"); horizontal = null; };
  });

  mm.add("(max-width: 860px)", () => {
    panels.forEach((panel) => {
      gsap.from(panel, {
        y: 90, opacity: 0, rotateX: 14, transformOrigin: "50% 0%", duration: 1.1, ease: "expo.out",
        scrollTrigger: { trigger: panel, start: "top 88%" },
      });
      gsap.fromTo($(".device", panel), { rotateY: -40 }, {
        rotateY: 25, ease: "none",
        scrollTrigger: { trigger: panel, start: "top bottom", end: "bottom top", scrub: true },
      });
      ScrollTrigger.create({
        trigger: panel, start: "top 60%", end: "bottom 40%",
        onToggle: (self) => self.isActive && universe && universe.focus(panel.dataset.id),
      });
    });
    ScrollTrigger.create({
      trigger: ".universe", start: "top bottom", end: "bottom top",
      onLeave: () => universe && universe.focus(null), onLeaveBack: () => universe && universe.focus(null),
    });
  });

  // flip cards fly in
  gsap.from(".flip", {
    y: 120, rotateY: -35, rotateX: 15, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.1,
    scrollTrigger: { trigger: ".make__grid", start: "top 85%" },
  });

  // collab buttons pop
  gsap.from(".collab__ctas > *", {
    scale: 0.6, y: 40, opacity: 0, duration: 0.9, ease: "back.out(1.8)", stagger: 0.08,
    scrollTrigger: { trigger: ".collab__ctas", start: "top 90%" },
  });

  // footer word slides with scroll
  gsap.fromTo(".footer__big", { xPercent: -8, letterSpacing: "0.02em" }, {
    xPercent: 0, letterSpacing: "-0.05em", ease: "none",
    scrollTrigger: { trigger: ".footer", start: "top bottom", end: "bottom bottom", scrub: true },
  });

  // hero content gently parallaxes away
  gsap.to(".hero__inner", {
    yPercent: -18, opacity: 0.2, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });

  // active nav link
  ["universe", "make", "collab"].forEach((id) => {
    ScrollTrigger.create({
      trigger: `#${id}`, start: "top 50%", end: "bottom 50%",
      onToggle: (self) => $$(`.nav__links a[href="#${id}"]`).forEach((a) => a.classList.toggle("is-active", self.isActive)),
    });
  });

  // gradient shimmer on the last headline line
  gsap.to(".hero__title .line:nth-child(3) .char", { backgroundPosition: "100% 0", duration: 6, ease: "sine.inOut", repeat: -1, yoyo: true });
}

/* ---------- Intro (loader → hero) ---------- */
function runLoader() {
  const loader = $(".loader");
  const finish = () => {
    document.body.classList.remove("is-loading");
    lenis && lenis.start();
    if (ScrollTrigger) ScrollTrigger.refresh();
    onScroll(0);
  };

  if (reduced) {
    loader.remove();
    finish();
    return;
  }

  const num = $(".loader__num");
  const counter = { v: 0 };
  const ready = Promise.all([
    document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve(),
    new Promise((r) => setTimeout(r, 1500)),
  ]);

  const tl = gsap.timeline();
  tl.to(".loader__word span", { y: 0, yPercent: 0, rotateX: 0, opacity: 1, duration: 0.9, ease: "expo.out", stagger: 0.08 })
    .to(".loader__bar i", { scaleX: 0.85, duration: 1.4, ease: "power2.out" }, 0)
    .to(counter, { v: 85, duration: 1.4, ease: "power2.out", onUpdate: () => (num.textContent = Math.round(counter.v)) }, 0);

  ready.then(() => {
    gsap.timeline({ onComplete: () => { loader.remove(); } })
      .to(".loader__bar i", { scaleX: 1, duration: 0.4, ease: "power2.inOut" })
      .to(counter, { v: 100, duration: 0.4, onUpdate: () => (num.textContent = Math.round(counter.v)) }, "<")
      .to(".loader__word span", { yPercent: -120, rotateX: 70, opacity: 0, duration: 0.7, ease: "expo.in", stagger: 0.05 }, "+=0.1")
      .to([".loader__bar", ".loader__count", ".loader__hint"], { opacity: 0, duration: 0.3 }, "<")
      .to(loader, { clipPath: "inset(0 0 100% 0)", duration: 1, ease: "expo.inOut" }, "-=0.2")
      .add(() => { finish(); heroIntro(); }, "-=0.55");
  });
}

function heroIntro() {
  universe && universe.burst();
  gsap.timeline()
    .from(".hero__title .char", { yPercent: 120, rotateX: -90, transformPerspective: 600, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.025 })
    .from(".hero__eyebrow", { y: 20, opacity: 0, duration: 0.8, ease: "power3.out" }, 0.2)
    .from(".hero__intro", { y: 30, opacity: 0, duration: 0.9, ease: "power3.out" }, 0.5)
    .from(".hero__dock > *", { y: 30, scale: 0.8, opacity: 0, duration: 0.7, ease: "back.out(2)", stagger: 0.06 }, 0.65)
    .from(".nav", { opacity: 0, duration: 0.9, ease: "power2.out" }, 0.4)
    .from([".hero__scroll", ".hero__hint"], { opacity: 0, duration: 1 }, 1);
}

/* ---------- Go ---------- */
(async function start() {
  await bootUniverse();
  if (gsap && ScrollTrigger) {
    setupScroll();
    if (!reduced) setupAnimations();
  } else {
    window.addEventListener("scroll", () => onScroll(0), { passive: true });
  }
  setupPointer();
  runLoader();
  window.addEventListener("load", () => ScrollTrigger && ScrollTrigger.refresh());
})();

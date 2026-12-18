// Portfolio 3.0 – kleine Interaktionen, alles funktioniert auch ohne JavaScript.
document.documentElement.classList.add("js");

// Menü auf dem Handy
const toggle = document.querySelector(".nav__toggle");
const links = document.getElementById("nav-links");
if (toggle && links) {
  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    links.dataset.open = String(open);
  };
  setOpen(false);
  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  links.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { setOpen(false); } });
}

// Foto/Illustration-Regler
document.querySelectorAll("[data-compare]").forEach((frame) => {
  const range = frame.querySelector("input[type=range]");
  const update = () => {
    frame.style.setProperty("--pos", range.value + "%");
    frame.classList.toggle("is-edge", range.value <= 1 || range.value >= 99);
  };
  const touched = () => frame.closest(".compare")?.classList.add("is-touched");
  range.addEventListener("input", () => { update(); touched(); });

  // Ziehen mit Maus und Finger: überall im Bild, nicht nur am Knopf
  let start = null;     // wo der Finger/die Maus aufgesetzt hat
  let dragging = false;
  const moveTo = (x) => {
    const box = frame.getBoundingClientRect();
    range.value = Math.round(Math.min(100, Math.max(0, ((x - box.left) / box.width) * 100)));
    update();
    touched();
  };
  frame.addEventListener("pointerdown", (ev) => {
    start = { x: ev.clientX, y: ev.clientY };
    // Maus: sofort ziehen. Finger: erst wenn klar seitlich gewischt wird (sonst soll die Seite scrollen)
    if (ev.pointerType === "mouse") { dragging = true; frame.setPointerCapture(ev.pointerId); moveTo(ev.clientX); }
  });
  frame.addEventListener("pointermove", (ev) => {
    if (!start) return;
    if (!dragging) {
      const dx = Math.abs(ev.clientX - start.x), dy = Math.abs(ev.clientY - start.y);
      if (dx > 6 && dx > dy) { dragging = true; frame.setPointerCapture(ev.pointerId); }
    }
    if (dragging) moveTo(ev.clientX);
  });
  let wasDrag = false;
  frame.addEventListener("click", (ev) => { if (!wasDrag) moveTo(ev.clientX); wasDrag = false; }); // kurz antippen springt dorthin
  const stop = () => { wasDrag = dragging; dragging = false; start = null; };
  frame.addEventListener("pointerup", stop);
  frame.addEventListener("pointercancel", stop); // z. B. wenn man doch nach oben/unten scrollt
  update();
});

// Code-Karten: Design oder Code zeigen
document.querySelectorAll(".code-card").forEach((card) => {
  card.querySelectorAll("[data-set-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      card.dataset.view = btn.dataset.setView;
      card.querySelectorAll("[data-set-view]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    });
  });
});

// Sanftes Einblenden beim Scrollen
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -10% 0px" });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("is-visible"));
}

// Jahr im Footer
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

// Hell/Dunkel-Schalter
const themeBtn = document.querySelector("[data-theme-toggle]");
if (themeBtn) {
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const apply = (t) => {
    root.dataset.theme = t;
    const label = t === "light" ? "Dunkles Design einschalten" : "Helles Design einschalten";
    themeBtn.setAttribute("aria-label", label);
    themeBtn.title = label; // Hinweis beim Drüberfahren mit der Maus
    if (meta) meta.setAttribute("content", t === "light" ? "#faf8fc" : "#131117");
  };
  apply(root.dataset.theme === "light" ? "light" : "dark");
  themeBtn.addEventListener("click", () => {
    const t = root.dataset.theme === "light" ? "dark" : "light";
    apply(t);
    try { localStorage.setItem("theme", t); } catch (e) {}
  });
}

// Katze am Schalter: schaut beim Drüberfahren hervor, beim Umschalten läuft sie einmal rundherum
(() => {
  const spot = document.querySelector(".cat-spot");
  if (!spot) return;
  const btn = spot.querySelector(".theme-toggle");
  btn.addEventListener("pointerenter", () => spot.classList.add("is-peeking"));
  btn.addEventListener("pointerleave", () => spot.classList.remove("is-peeking"));
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  btn.addEventListener("click", () => {
    spot.classList.remove("is-peeking", "is-running");
    void spot.offsetWidth; // Animation neu starten
    spot.classList.add("is-running");
  });
  spot.querySelector(".cat-orbit").addEventListener("animationend", () => spot.classList.remove("is-running"));
})();

// Katze spaziert beim Laden der Startseite über die Leiste und springt hinter den Hell/Dunkel-Schalter
(() => {
  const nav = document.querySelector(".nav"), cat = document.querySelector(".nav-cat"), spot = document.querySelector(".cat-spot");
  if (!nav || !cat || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // nur auf der Startseite und nur, wenn man oben ist (nicht auf den Projektseiten)
  const isHome = !!document.querySelector(".hero");
  const logo = document.querySelector(".nav__logo"), btn = spot && spot.querySelector(".theme-toggle");
  if (!isHome || !logo || !btn || scrollY > 160) return;
  const start = () => {
    if (scrollY > 160) return;
    const navX = nav.getBoundingClientRect().left;
    const from = Math.max(0, logo.getBoundingClientRect().left - navX - 20); // startet links beim Logo
    const to = btn.getBoundingClientRect().left - navX + btn.offsetWidth / 2 - cat.offsetWidth / 2;
    const D = Math.max(2600, Math.min(3800, (to - from) * 5.5));
    // Höhe vom Leistenrand bis zur Mitte des Schalters (dort verschwindet sie dahinter)
    const catBox = cat.getBoundingClientRect(), b = btn.getBoundingClientRect();
    const up = (b.top + b.height / 2) - (catBox.top + catBox.height / 2);
    const k = (v, y = 0, r = 0) => ({ transform: `translate3d(${v}px, ${y}px, 0) rotate(${r}deg)` });
    cat.classList.add("is-shown", "is-walking");
    spot.classList.add("is-away");
    // spaziert gleichmäßig, springt dann im Bogen hoch hinter den Schalter
    const walk = cat.animate([
      { ...k(from), offset: 0, easing: "cubic-bezier(.4, 0, .6, 1)" },
      { ...k(to - 34), offset: 0.78, easing: "cubic-bezier(.2, .6, .4, 1)" },
      { ...k(to - 12, up - 14, -18), offset: 0.9, easing: "cubic-bezier(.5, 0, .8, .6)" },
      { ...k(to, up, 6), offset: 1 }
    ], { duration: D, fill: "forwards" });
    setTimeout(() => cat.classList.remove("is-walking"), D * 0.78); // Beine still im Sprung
    walk.onfinish = () => {
      // sie ist jetzt genau hinter dem Schalter: sofort unsichtbar machen (ohne Ausblenden), dann schaut sie hervor
      cat.style.transition = "none";
      cat.classList.remove("is-shown");
      walk.cancel();
      requestAnimationFrame(() => { cat.style.transition = ""; });
      spot.classList.remove("is-away");
      spot.classList.add("is-peeking");
      setTimeout(() => spot.classList.remove("is-peeking"), 2400);
    };
  };
  // startet kurz nachdem die Seite fertig geladen ist
  const go = () => setTimeout(start, 700);
  if (document.readyState === "complete") go(); else addEventListener("load", go, { once: true });
})();

// Schlafende Katze in der Fußzeile: beim Klick auf „Nach oben“ springt sie auf und schaut oben hinter dem Schalter hervor
(() => {
  const link = document.querySelector("[data-to-top]"), cat = document.querySelector(".foot-cat"), spot = document.querySelector(".cat-spot");
  if (!link || !cat) return;
  link.addEventListener("click", () => {
    cat.classList.add("is-awake", "is-jump");
    // wenn man oben angekommen ist: Katze zeigt sich am Schalter, unten liegt sie wieder schlafend
    const arrived = () => {
      if (scrollY > 40) return;
      removeEventListener("scroll", arrived);
      if (spot) { spot.classList.add("is-peeking"); setTimeout(() => spot.classList.remove("is-peeking"), 2400); }
      setTimeout(() => cat.classList.remove("is-awake", "is-jump"), 600);
    };
    addEventListener("scroll", arrived, { passive: true });
    setTimeout(arrived, 900);
  });
})();

// Easter Egg: Klick auf die schlafende Katze öffnet das Mini-Spiel „Sterne fangen“
(() => {
  const open = document.querySelector("[data-game-open]"), dlg = document.querySelector("dialog.game");
  if (!open || !dlg || !dlg.showModal) return;
  const cv = dlg.querySelector("canvas"), ctx = cv.getContext("2d");
  const $ = (s) => dlg.querySelector(s);
  const scoreEl = $("[data-game-score]"), timeEl = $("[data-game-time]"), bestEl = $("[data-game-best]");
  const overlay = $("[data-game-overlay]"), msg = $("[data-game-msg]"), startBtn = $("[data-game-start]");
  const W = cv.width, H = cv.height, LILA = "#d98be8", FELL = "#151019";
  let best = 0;
  try { best = +localStorage.getItem("sterneRekord") || 0; } catch (e) {}
  bestEl.textContent = best;

  // Katze (Neon-Stil) einmal als Bild aus SVG vorbereiten
  const catImg = new Image();
  catImg.src = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 22" width="90" height="66"><g fill="${FELL}" stroke="${LILA}" stroke-width="1" stroke-linejoin="round"><path d="M4.6 10.5C3.6 6 4 2.2 5.6 1.6c1.4-.5 3.6 1.6 5.6 4C12.4 5.2 13.7 5 15 5s2.6.2 3.8.6c2-2.4 4.2-4.5 5.6-4 1.6.6 2 4.4 1 8.9C27 12 27.4 13.8 27.4 15.6 27.4 21 21.8 24 15 24S2.6 21 2.6 15.6c0-1.8.4-3.6 2-5.1z"/></g><g fill="${LILA}"><path d="M15 7.1l.4 1.1 1.1.4-1.1.4-.4 1.1-.4-1.1-1.1-.4 1.1-.4z"/><ellipse cx="10.6" cy="13" rx="1.4" ry="1.7"/><ellipse cx="19.4" cy="13" rx="1.4" ry="1.7"/><path d="M14.3 15.8h1.4l-.7.7z"/></g><path d="M13.4 17.1q.8.8 1.6 0 .8.8 1.6 0" fill="none" stroke="${LILA}" stroke-width=".7" stroke-linecap="round"/></svg>`);

  const star = (x, y, r, glow) => {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = LILA; ctx.shadowColor = LILA; ctx.shadowBlur = glow;
    ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * .28, -r * .28); ctx.lineTo(r, 0); ctx.lineTo(r * .28, r * .28);
    ctx.lineTo(0, r); ctx.lineTo(-r * .28, r * .28); ctx.lineTo(-r, 0); ctx.lineTo(-r * .28, -r * .28); ctx.closePath(); ctx.fill(); ctx.restore();
  };

  let cat, stars, sparks, score, timeLeft, last, spawnIn, running = false, raf, keys = {}, pointerX = null;
  const reset = () => { cat = { x: W / 2, y: H - 46, w: 70 }; stars = []; sparks = []; score = 0; timeLeft = 30; spawnIn = 0; scoreEl.textContent = 0; timeEl.textContent = 30; };

  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    // kleine Hintergrundsterne
    ctx.fillStyle = "rgba(243,239,247,.35)";
    for (let i = 0; i < 40; i++) ctx.fillRect((i * 97) % W, (i * 53) % (H - 70), 1.2, 1.2);
    stars.forEach((s) => star(s.x, s.y, s.r, 10));
    sparks.forEach((p) => { ctx.globalAlpha = p.life; star(p.x, p.y, 3, 6); ctx.globalAlpha = 1; });
    ctx.save(); ctx.shadowColor = LILA; ctx.shadowBlur = 12;
    if (catImg.complete) ctx.drawImage(catImg, cat.x - 45, cat.y - 30, 90, 66);
    ctx.restore();
    ctx.strokeStyle = "rgba(217,139,232,.35)"; ctx.beginPath(); ctx.moveTo(0, H - 8); ctx.lineTo(W, H - 8); ctx.stroke();
  };

  const loop = (t) => {
    const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    timeLeft -= dt; timeEl.textContent = Math.max(0, Math.ceil(timeLeft));
    // Katze bewegen: Pfeiltasten oder Maus/Finger
    const speed = 320;
    if (keys.ArrowLeft) cat.x -= speed * dt;
    if (keys.ArrowRight) cat.x += speed * dt;
    if (pointerX !== null) cat.x += (pointerX - cat.x) * Math.min(1, dt * 12);
    cat.x = Math.max(36, Math.min(W - 36, cat.x));
    // Sterne erscheinen immer schneller
    spawnIn -= dt;
    if (spawnIn <= 0) { stars.push({ x: 20 + Math.random() * (W - 40), y: -10, r: 7 + Math.random() * 4, v: 110 + (30 - timeLeft) * 7 + Math.random() * 60 }); spawnIn = Math.max(0.28, 0.75 - (30 - timeLeft) * 0.015); }
    stars.forEach((s) => (s.y += s.v * dt));
    stars = stars.filter((s) => {
      if (Math.abs(s.x - cat.x) < cat.w / 2 && s.y > cat.y - 26 && s.y < cat.y + 10) {
        score++; scoreEl.textContent = score;
        for (let i = 0; i < 6; i++) sparks.push({ x: s.x, y: s.y, vx: (Math.random() - .5) * 120, vy: -Math.random() * 120, life: 1 });
        return false;
      }
      return s.y < H + 12;
    });
    sparks.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 2; });
    sparks = sparks.filter((p) => p.life > 0);
    draw();
    if (timeLeft <= 0) return end();
    raf = requestAnimationFrame(loop);
  };

  const start = () => { reset(); overlay.hidden = true; running = true; last = performance.now(); raf = requestAnimationFrame(loop); cv.focus(); };
  const end = () => {
    running = false; cancelAnimationFrame(raf);
    const neu = score > best;
    if (neu) { best = score; bestEl.textContent = best; try { localStorage.setItem("sterneRekord", best); } catch (e) {} }
    msg.textContent = neu ? `Neuer Rekord: ${score} Sterne! 🎉` : `${score} Sterne gefangen. Noch einmal?`;
    startBtn.textContent = "Nochmal spielen";
    overlay.hidden = false; startBtn.focus();
  };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  open.addEventListener("click", () => {
    reset(); draw();
    msg.textContent = "Fang in 30 Sekunden so viele Sterne wie möglich."; startBtn.textContent = "Los geht's"; overlay.hidden = false;
    dlg.showModal(); startBtn.focus();
  });
  startBtn.addEventListener("click", start);
  $("[data-game-close]").addEventListener("click", () => dlg.close());
  dlg.addEventListener("close", stop);
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); }); // Klick neben das Spiel schließt es
  dlg.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { keys[e.key] = true; if (running) e.preventDefault(); } });
  dlg.addEventListener("keyup", (e) => { keys[e.key] = false; });
  const toCanvasX = (e) => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) * (W / r.width); };
  cv.addEventListener("pointermove", (e) => { if (running) pointerX = toCanvasX(e); });
  cv.addEventListener("pointerdown", (e) => { if (running) { pointerX = toCanvasX(e); cv.setPointerCapture(e.pointerId); } });
  cv.addEventListener("pointerleave", () => { pointerX = null; });
  reset();
  catImg.onload = draw;
})();

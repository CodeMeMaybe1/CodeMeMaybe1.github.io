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

// Kompass-Intro: dreht sich ein, untere Spitze zeigt auf „Projekte ansehen“, dann dezent weiter
(function () {
  var c = document.querySelector('.compass--hero');
  var btn = document.querySelector('.hero .btn--primary');
  if (!c || !btn || !c.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // bis zum Start unsichtbar, damit er nicht kurz aufblitzt
  c.style.opacity = '0';
  function start() {
    var cs = getComputedStyle(c);
    var op = parseFloat(cs.getPropertyValue('--wm-op')) || 0.1;
    var peak = parseFloat(cs.getPropertyValue('--wm-peak')) || 0.3;
    var a = c.getBoundingClientRect(), b = btn.getBoundingClientRect();
    var dx = (b.left + b.width / 2) - (a.left + a.width / 2);
    var dy = (b.top + b.height / 2) - (a.top + a.height / 2);
    // Spitze zeigt ohne Drehung nach unten (90°), also um die Differenz drehen
    var end = Math.atan2(dy, dx) * 180 / Math.PI - 90;

    c.style.animation = 'none';
    var intro = c.animate([
      { opacity: 0, rotate: (end - 320) + 'deg', scale: 0.55 },
      { opacity: peak, rotate: end + 'deg', scale: 1 }
    ], { duration: 1800, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'forwards' });

    // Spitze leuchtet kurz auf
    var needleColor = cs.getPropertyValue('--needle').trim() || '#fff';
    c.querySelectorAll('.needle').forEach(function (n) {
      var base = getComputedStyle(n).fill;
      n.animate([{ fill: base }, { fill: needleColor, offset: 0.25 }, { fill: needleColor, offset: 0.7 }, { fill: base }],
        { duration: 2000, delay: 1500 });
    });

    // Leuchtring um den Button
    var ring = getComputedStyle(btn).getPropertyValue('background-color');
    btn.animate([{ boxShadow: '0 0 0 0 ' + ring }, { boxShadow: '0 0 0 16px rgba(0,0,0,0)' }],
      { duration: 1400, delay: 1700, iterations: 2, easing: 'ease-out' });

    intro.finished.then(function () {
      // kurz zeigen lassen, dann zurück auf dezent und langsam weiterdrehen
      setTimeout(function () {
        var fade = c.animate([{ opacity: peak }, { opacity: op }], { duration: 1000, easing: 'ease', fill: 'forwards' });
        // danach wieder CSS übernehmen lassen, damit der Hell/Dunkel-Wechsel weiter stimmt
        fade.finished.then(function () { fade.cancel(); });
        c.animate([{ rotate: end + 'deg' }, { rotate: (end + 360) + 'deg' }], { duration: 120000, iterations: Infinity });
        intro.cancel();
        c.style.opacity = '';
      }, 1200);
    });
  }

  // erst starten, wenn die Seite wirklich sichtbar ist
  function ready() { requestAnimationFrame(function () { setTimeout(start, 300); }); }
  if (document.visibilityState === 'visible') ready();
  else document.addEventListener('visibilitychange', function once() {
    if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', once); ready(); }
  });
})();

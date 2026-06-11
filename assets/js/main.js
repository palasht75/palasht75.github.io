/* Palash Thakur — portfolio interactions */
(function () {
  "use strict";

  /* ---------- Theme toggle (dark default, persisted) ---------- */
  const root = document.documentElement;
  const toggle = document.getElementById("themeToggle");
  const icon = toggle.querySelector("i");

  function applyTheme(theme) {
    if (theme === "light") {
      root.setAttribute("data-theme", "light");
      icon.className = "fas fa-moon";
    } else {
      root.removeAttribute("data-theme");
      icon.className = "fas fa-sun";
    }
  }
  applyTheme(localStorage.getItem("theme") || "dark");

  toggle.addEventListener("click", () => {
    const next = root.hasAttribute("data-theme") ? "dark" : "light";
    localStorage.setItem("theme", next);
    applyTheme(next);
  });

  /* ---------- Nav: scrolled state, mobile menu, active link ---------- */
  const nav = document.getElementById("nav");
  const burger = document.getElementById("navBurger");
  const links = document.getElementById("navLinks");

  window.addEventListener("scroll", () => {
    nav.classList.toggle("scrolled", window.scrollY > 10);
  }, { passive: true });

  burger.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    burger.querySelector("i").className = open ? "fas fa-xmark" : "fas fa-bars";
  });
  links.querySelectorAll("a").forEach(a =>
    a.addEventListener("click", () => {
      links.classList.remove("open");
      burger.querySelector("i").className = "fas fa-bars";
    })
  );

  const sections = [...document.querySelectorAll("section[id], header[id]")];
  const navAnchors = [...links.querySelectorAll("a")];
  const linkFor = id => navAnchors.find(a => a.getAttribute("href") === "#" + id);

  const activeObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      navAnchors.forEach(a => a.classList.remove("active"));
      const link = linkFor(e.target.id);
      if (link) link.classList.add("active");
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  sections.forEach(s => activeObserver.observe(s));

  /* ---------- Typed hero roles ---------- */
  const roles = [
    "Security Software Developer @ Nokia",
    "Backend Engineer — Python · FastAPI · AWS",
    "Applied AI — LLMs, RAG & Agentic Workflows",
    "Keycloak Open-Source Contributor",
    "MEng Candidate @ uOttawa"
  ];
  const typed = document.getElementById("typed");
  let roleIdx = 0, charIdx = 0, deleting = false;

  function type() {
    const current = roles[roleIdx];
    typed.textContent = current.slice(0, charIdx);
    if (!deleting) {
      if (charIdx < current.length) { charIdx++; setTimeout(type, 45); }
      else { deleting = true; setTimeout(type, 2200); }
    } else {
      if (charIdx > 0) { charIdx--; setTimeout(type, 22); }
      else { deleting = false; roleIdx = (roleIdx + 1) % roles.length; setTimeout(type, 350); }
    }
  }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    typed.textContent = roles[0];
  } else {
    type();
  }

  /* ---------- Scroll reveal (staggered within each batch) ---------- */
  const revealObserver = new IntersectionObserver(entries => {
    const incoming = entries.filter(e => e.isIntersecting);
    incoming.forEach((e, i) => {
      revealObserver.unobserve(e.target);
      setTimeout(() => e.target.classList.add("visible"), i * 90);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

  /* ---------- Animated stat counters ---------- */
  const counters = document.querySelectorAll(".stat-num");
  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      counterObserver.unobserve(e.target);
      const el = e.target;
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || "";
      const duration = 1200;
      const start = performance.now();
      (function tick(now) {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      })(start);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => counterObserver.observe(c));

  /* ---------- Back to top ---------- */
  const backTop = document.getElementById("backTop");
  window.addEventListener("scroll", () => {
    backTop.classList.toggle("show", window.scrollY > 500);
  }, { passive: true });
  backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ---------- Footer year ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- Scroll progress bar ---------- */
  const progress = document.getElementById("scrollProgress");
  function updateProgress() {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress, { passive: true });
  updateProgress();

  /* ---------- Pointer-driven effects (skip on touch / reduced motion) ---------- */
  const finePointer = matchMedia("(pointer: fine)").matches;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (finePointer && !reducedMotion) {

    /* 3D tilt + glare on cards */
    document.querySelectorAll(".tilt").forEach(card => {
      const glare = document.createElement("div");
      glare.className = "glare";
      card.appendChild(glare);

      card.addEventListener("pointermove", e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;   // 0..1
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty("--ry", ((px - 0.5) * 10).toFixed(2) + "deg");
        card.style.setProperty("--rx", ((0.5 - py) * 8).toFixed(2) + "deg");
        card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        card.classList.add("tilting");
      });
      card.addEventListener("pointerleave", () => {
        card.classList.remove("tilting");
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });

    /* spotlight glow following the cursor on flat cards */
    document.querySelectorAll(".tl-card, .skill-group, .contact-card, .contact-form-card, .video-card").forEach(el => {
      el.classList.add("spot");
      el.addEventListener("pointermove", e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
      });
    });

    /* parallax orbs following the mouse */
    const orbs = document.querySelectorAll(".orb");
    let mx = 0, my = 0, ox = 0, oy = 0, rafId = null;
    window.addEventListener("pointermove", e => {
      mx = (e.clientX / innerWidth - 0.5);
      my = (e.clientY / innerHeight - 0.5);
      if (!rafId) rafId = requestAnimationFrame(driftOrbs);
    }, { passive: true });
    function driftOrbs() {
      ox += (mx - ox) * 0.06;
      oy += (my - oy) * 0.06;
      orbs.forEach((orb, i) => {
        const depth = (i + 1) * 18;
        orb.style.transform = "translate(" + (-ox * depth) + "px, " + (-oy * depth) + "px)";
      });
      if (Math.abs(mx - ox) > 0.001 || Math.abs(my - oy) > 0.001) {
        rafId = requestAnimationFrame(driftOrbs);
      } else {
        rafId = null;
      }
    }

    /* magnetic primary buttons */
    document.querySelectorAll(".btn-primary").forEach(btn => {
      btn.addEventListener("pointermove", e => {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        btn.style.transform = "translate(" + dx * 0.15 + "px, " + (dy * 0.25 - 2) + "px)";
      });
      btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
    });
  }
})();

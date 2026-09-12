/* Progressive enhancements: content and links work without JavaScript. */
(() => {
  "use strict";
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  function updateThemeControl() {
    const dark = root.dataset.theme === "dark";
    themeToggle?.setAttribute(
      "aria-label",
      `Switch to ${dark ? "light" : "dark"} theme`,
    );
    themeColor?.setAttribute("content", dark ? "#070b14" : "#f5f7fc");
  }
  updateThemeControl();
  if (themeToggle) {
    themeToggle.hidden = false;
    themeToggle.addEventListener("click", () => {
      const theme = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = theme;
      try {
        localStorage.setItem("portfolio-theme", theme);
      } catch (_) {
        /* Storage is optional. */
      }
      updateThemeControl();
    });
  }
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  if (menuToggle && navLinks) {
    root.classList.add("has-menu");
    menuToggle.hidden = false;
    const closeMenu = () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
      navLinks.classList.remove("is-open");
    };
    menuToggle.addEventListener("click", () => {
      const open = menuToggle.getAttribute("aria-expanded") !== "true";
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute(
        "aria-label",
        `${open ? "Close" : "Open"} navigation menu`,
      );
      navLinks.classList.toggle("is-open", open);
    });
    navLinks.addEventListener("click", (event) => {
      const link = event.target.closest("a");
      if (!link) return;
      closeMenu();
      const target = document.querySelector(link.hash);
      if (target) {
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }
    });
    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        menuToggle.getAttribute("aria-expanded") === "true"
      ) {
        closeMenu();
        menuToggle.focus();
      }
    });
    document.addEventListener("click", (event) => {
      if (!event.target.closest(".nav")) closeMenu();
    });
    document.addEventListener("focusin", (event) => {
      if (!event.target.closest(".nav")) closeMenu();
    });
    matchMedia("(min-width: 901px)").addEventListener("change", closeMenu);
  }
  // The original links remain usable if scripts or embeds are unavailable.
  document.querySelectorAll(".video-player").forEach((player) => {
    const poster = player.querySelector(".video-poster");
    const id = player.dataset.videoId;
    if (!poster || !/^[a-zA-Z0-9_-]{11}$/.test(id)) return;
    const play = document.createElement("button");
    play.type = "button";
    play.className = "video-poster";
    play.setAttribute("aria-label", `Play ${player.dataset.videoTitle}`);
    play.append(...poster.childNodes);
    poster.replaceWith(play);
    play.addEventListener("click", () => {
      const iframe = document.createElement("iframe");
      iframe.title = player.dataset.videoTitle;
      iframe.src = `https://www.youtube-nocookie.com/embed/${id}?rel=0&autoplay=1`;
      iframe.allow =
        "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      iframe.setAttribute("tabindex", "0");
      play.replaceWith(iframe);
      iframe.focus();
    });
  });

  document.querySelectorAll(".post-embed").forEach((post) => {
    post.hidden = false;
    post.addEventListener("toggle", () => {
      if (!post.open || post.querySelector("iframe")) return;
      const url = new URL(post.dataset.embedSrc);
      if (
        url.origin !== "https://www.linkedin.com" ||
        !url.pathname.startsWith("/embed/feed/update/")
      )
        return;
      const iframe = document.createElement("iframe");
      iframe.title = post.dataset.embedTitle;
      iframe.src = url.href;
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      iframe.setAttribute("loading", "lazy");
      post.querySelector(".post-embed-content").append(iframe);
    });
  });

  const copyButton = document.getElementById("copyEmail");
  if (copyButton && navigator.clipboard?.writeText) {
    copyButton.hidden = false;
    copyButton.addEventListener("click", async () => {
      const status = document.getElementById("copyStatus");
      try {
        await navigator.clipboard.writeText("palasht75@gmail.com");
        status.textContent = "Email address copied.";
      } catch (_) {
        status.textContent =
          "You can select the address above to copy it, or click it to email me.";
      }
    });
  }
  if ("IntersectionObserver" in window && navLinks) {
    const links = [...navLinks.querySelectorAll("a")];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((link) => {
            if (link.hash === `#${entry.target.id}`)
              link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-15% 0px -65% 0px", threshold: 0 },
    );
    document
      .querySelectorAll("main > section[id]")
      .forEach((section) => observer.observe(section));
  }
  // Read progress is event-driven: no animation loop runs while the page is idle.
  const progress = document.querySelector(".scroll-progress");
  const backToTop = document.querySelector(".back-to-top");
  let scrollFrame = 0;
  function updateScroll() {
    scrollFrame = 0;
    const available = root.scrollHeight - innerHeight;
    const fraction =
      available > 0 ? Math.min(1, Math.max(0, scrollY / available)) : 0;
    if (progress) progress.style.transform = `scaleX(${fraction})`;
    if (backToTop) backToTop.hidden = scrollY < 650;
  }
  function scheduleScroll() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
  }
  if (progress || backToTop) {
    addEventListener("scroll", scheduleScroll, { passive: true });
    addEventListener("resize", scheduleScroll);
    if ("ResizeObserver" in window)
      new ResizeObserver(scheduleScroll).observe(document.body);
    updateScroll();
  }

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let revealObserver;
  const revealTargets = document.querySelectorAll(
    ".section-heading, .experience-entry, .project-card, .video-card, .post-card, .about-grid, .contact-section",
  );
  function setupReveals() {
    revealObserver?.disconnect();
    revealTargets.forEach((element) =>
      element.classList.remove("reveal-enter"),
    );
    if (reducedMotion.matches || !("IntersectionObserver" in window)) return;
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("reveal-enter");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.08 },
    );
    revealTargets.forEach((element) => {
      // Content is visible before observation, including anchor links and find-in-page.
      if (element.getBoundingClientRect().top >= innerHeight)
        revealObserver.observe(element);
    });
  }
  setupReveals();
  reducedMotion.addEventListener("change", setupReveals);
  document.addEventListener("animationend", (event) => {
    if (event.animationName === "enter")
      event.target.classList.remove("reveal-enter");
  });

  const pointerMotion = matchMedia(
    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
  );
  document.querySelectorAll(".project-card").forEach((card) => {
    let frame = 0;
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      card.removeAttribute("data-interactive");
      ["--mx", "--my", "--rx", "--ry", "--lift"].forEach((property) =>
        card.style.removeProperty(property),
      );
    };
    card.addEventListener("pointermove", (event) => {
      if (!pointerMotion.matches || event.pointerType === "touch") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = 0;
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width;
        const y = (event.clientY - bounds.top) / bounds.height;
        card.dataset.interactive = "true";
        card.style.setProperty("--mx", `${x * 100}%`);
        card.style.setProperty("--my", `${y * 100}%`);
        card.style.setProperty("--rx", `${(0.5 - y) * 3}deg`);
        card.style.setProperty("--ry", `${(x - 0.5) * 3}deg`);
        card.style.setProperty("--lift", "-3px");
      });
    });
    card.addEventListener("pointerleave", reset);
    pointerMotion.addEventListener("change", reset);
  });
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();

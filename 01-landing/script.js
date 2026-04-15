(() => {
  const header = document.querySelector("[data-header]");
  const nav = document.querySelector("[data-nav]");
  const toggle = document.querySelector("[data-nav-toggle]");
  const toggleLabel = document.querySelector("[data-nav-toggle-label]");
  const navLinks = document.querySelectorAll("[data-nav-link]");
  const sections = Array.from(document.querySelectorAll("[data-section]"));

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  const getHeaderOffset = () => {
    const h = header ? header.getBoundingClientRect().height : 0;
    return clamp(Math.round(h + 14), 0, 140);
  };

  const closeNav = () => {
    if (!header || !toggle) return;
    header.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    if (toggleLabel) toggleLabel.textContent = "Abrir menú";
  };

  const openNav = () => {
    if (!header || !toggle) return;
    header.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    if (toggleLabel) toggleLabel.textContent = "Cerrar menú";
  };

  if (toggle) {
    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      if (expanded) closeNav();
      else openNav();
    });
  }

  // Close mobile nav on link click
  navLinks.forEach((a) => a.addEventListener("click", () => closeNav()));

  // Smooth scroll with header offset (and works even if CSS smooth scrolling is disabled)
  const smoothScrollToHash = (hash) => {
    const id = hash?.startsWith("#") ? hash.slice(1) : hash;
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;

    const top = window.scrollY + el.getBoundingClientRect().top - getHeaderOffset();
    window.scrollTo({ top, behavior: "smooth" });
  };

  document.addEventListener("click", (e) => {
    const link = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null;
    if (!link) return;

    const href = link.getAttribute("href");
    if (!href || href === "#") return;

    const target = document.getElementById(href.slice(1));
    if (!target) return;

    e.preventDefault();
    history.pushState(null, "", href);
    smoothScrollToHash(href);
  });

  // Hero carousel (auto change every 5 seconds)
  const carousel = document.querySelector("[data-carousel]");
  const track = document.querySelector("[data-carousel-track]");
  if (carousel && track) {
    const slides = Array.from(track.querySelectorAll(".hero-slide"));
    let idx = slides.findIndex((s) => s.classList.contains("is-active"));
    if (idx < 0) idx = 0;

    const setIdx = (nextIdx) => {
      slides.forEach((s, i) => s.classList.toggle("is-active", i === nextIdx));
      idx = nextIdx;
    };

    let timer = null;
    const start = () => {
      if (timer || slides.length <= 1) return;
      timer = window.setInterval(() => {
        const next = (idx + 1) % slides.length;
        setIdx(next);
      }, 5000);
    };
    const stop = () => {
      if (!timer) return;
      window.clearInterval(timer);
      timer = null;
    };

    // Start/stop respecting user preference and visibility
    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced) start();

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else if (!prefersReduced) start();
    });

    carousel.addEventListener("mouseenter", stop);
    carousel.addEventListener("mouseleave", () => {
      if (!prefersReduced) start();
    });
    carousel.addEventListener("focusin", stop);
    carousel.addEventListener("focusout", () => {
      if (!prefersReduced) start();
    });
  }

  // CTA carousel (auto change every 5 seconds)
  const ctaCarousel = document.querySelector("[data-cta-carousel]");
  const ctaTrack = document.querySelector("[data-cta-carousel-track]");
  if (ctaCarousel && ctaTrack) {
    const slides = Array.from(ctaTrack.querySelectorAll(".cta-slide"));
    let idx = slides.findIndex((s) => s.classList.contains("is-active"));
    if (idx < 0) idx = 0;

    const setIdx = (nextIdx) => {
      slides.forEach((s, i) => s.classList.toggle("is-active", i === nextIdx));
      idx = nextIdx;
    };

    let timer = null;
    const start = () => {
      if (timer || slides.length <= 1) return;
      timer = window.setInterval(() => {
        const next = (idx + 1) % slides.length;
        setIdx(next);
      }, 5000);
    };
    const stop = () => {
      if (!timer) return;
      window.clearInterval(timer);
      timer = null;
    };

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced) start();

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else if (!prefersReduced) start();
    });

    ctaCarousel.addEventListener("mouseenter", stop);
    ctaCarousel.addEventListener("mouseleave", () => {
      if (!prefersReduced) start();
    });
  }

  // If loaded with hash, offset it
  window.addEventListener("load", () => {
    const { hash } = window.location;
    if (hash && document.getElementById(hash.slice(1))) {
      setTimeout(() => smoothScrollToHash(hash), 0);
    }
  });

  // Scrollspy
  const setActive = (id) => {
    navLinks.forEach((a) => {
      const href = a.getAttribute("href");
      const isActive = href === `#${id}`;
      a.classList.toggle("is-active", isActive);
      if (isActive) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  };

  if ("IntersectionObserver" in window && sections.length) {
    const io = new IntersectionObserver(
      (entries) => {
        // Choose the most visible entry
        const visible = entries
          .filter((en) => en.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        if (visible.target?.id) setActive(visible.target.id);
      },
      {
        root: null,
        threshold: [0.25, 0.4, 0.6],
        rootMargin: `-${getHeaderOffset()}px 0px -55% 0px`,
      }
    );
    sections.forEach((s) => io.observe(s));
  }

  // Reveal on scroll
  const reveals = Array.from(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && reveals.length) {
    const rio = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-visible");
            rio.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -10% 0px" }
    );
    reveals.forEach((el) => rio.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // FAQ accordion (accessible)
  const faq = document.querySelector("[data-faq]");
  if (faq) {
    faq.addEventListener("click", (e) => {
      const btn = e.target instanceof Element ? e.target.closest(".faq-q") : null;
      if (!btn) return;
      const item = btn.closest(".faq-item");
      const panel = item ? item.querySelector(".faq-a") : null;
      if (!(panel instanceof HTMLElement)) return;

      const expanded = btn.getAttribute("aria-expanded") === "true";

      // Close other items (single-open behavior)
      faq.querySelectorAll(".faq-q[aria-expanded='true']").forEach((b) => {
        if (b === btn) return;
        b.setAttribute("aria-expanded", "false");
        const otherItem = b.closest(".faq-item");
        const otherPanel = otherItem ? otherItem.querySelector(".faq-a") : null;
        if (otherPanel instanceof HTMLElement) otherPanel.hidden = true;
      });

      btn.setAttribute("aria-expanded", String(!expanded));
      panel.hidden = expanded;
    });
  }

  // Footer year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Close nav on escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeNav();
  });

  // Close nav if clicking outside (mobile)
  document.addEventListener("click", (e) => {
    if (!header || !nav) return;
    if (!header.classList.contains("is-open")) return;
    const target = e.target;
    if (!(target instanceof Node)) return;
    if (header.contains(target)) return;
    closeNav();
  });
})();

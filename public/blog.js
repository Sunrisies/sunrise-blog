(() => {
  const root = document.documentElement;
  root.classList.add("js");

  const themeToggle = document.querySelector(".theme-toggle");
  const applyTheme = (nextTheme) => {
    root.dataset.theme = nextTheme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", nextTheme === "dark" ? "#0d0d0c" : "#f6f4ef");
  };

  try {
    applyTheme(root.dataset.theme || "light");
  } catch {
    // ignore
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const typedViewTransitionsSupported =
    typeof document.startViewTransition === "function" &&
    typeof CSS !== "undefined" &&
    CSS.supports("selector(html:active-view-transition-type(theme))");

  const persistTheme = (nextTheme) => {
    try {
      localStorage.setItem("sunrise-blog-theme", nextTheme);
    } catch {
      // ignore
    }
  };

  const setTheme = (nextTheme, event) => {
    const swap = () => {
      applyTheme(nextTheme);
      persistTheme(nextTheme);
    };

    if (!typedViewTransitionsSupported || prefersReducedMotion.matches) {
      swap();
      return;
    }

    // 以点击位置为圆心计算到视口最远角的半径
    const rect = themeToggle.getBoundingClientRect();
    const keyboard = event.detail === 0;
    const originX = Math.round(keyboard ? rect.left + rect.width / 2 : event.clientX);
    const originY = Math.round(keyboard ? rect.top + rect.height / 2 : event.clientY);
    const radius = Math.ceil(
      Math.hypot(
        Math.max(originX, window.innerWidth - originX),
        Math.max(originY, window.innerHeight - originY)
      )
    );
    root.style.setProperty("--theme-vt-x", `${originX}px`);
    root.style.setProperty("--theme-vt-y", `${originY}px`);
    root.style.setProperty("--theme-vt-radius", `${radius}px`);

    root.classList.add("is-theme-switching");
    let transition;
    try {
      transition = document.startViewTransition({ update: swap, types: ["theme"] });
    } catch {
      root.classList.remove("is-theme-switching");
      swap();
      return;
    }
    transition.finished
      .catch(() => {})
      .finally(() => {
        root.classList.remove("is-theme-switching");
      });
  };

  themeToggle?.addEventListener("click", (event) => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    setTheme(next, event);
  });

  const backToTop = document.querySelector(".back-to-top");
  if (backToTop) {
    const TOGGLE_AT = 480;
    let ticking = false;
    const updateBackToTop = () => {
      const visible = window.scrollY > TOGGLE_AT;
      backToTop.classList.toggle("is-visible", visible);
      backToTop.setAttribute("aria-hidden", visible ? "false" : "true");
      if (visible) backToTop.removeAttribute("tabindex");
      else backToTop.setAttribute("tabindex", "-1");
      ticking = false;
    };
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(updateBackToTop);
      },
      { passive: true }
    );
    window.addEventListener("pageshow", updateBackToTop);
    updateBackToTop();
    backToTop.addEventListener("click", () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  }

  window.addEventListener("pageshow", () => {
    root.classList.remove("is-leaving");
  });

  document.addEventListener("click", (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const link = event.target.closest("a[href]");
    if (!link || link.target === "_blank" || link.hasAttribute("download")) return;

    const href = link.getAttribute("href");
    if (
      !href ||
      href.startsWith("#") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:") ||
      href.startsWith("javascript:")
    ) {
      return;
    }

    const url = new URL(link.href, location.href);
    if (url.protocol !== "file:" && url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    event.preventDefault();
    root.classList.add("is-leaving");
    window.setTimeout(() => {
      window.location.href = link.href;
    }, 160);
  });
})();

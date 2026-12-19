(() => {
  const root = document.documentElement;
  root.classList.add("js");

  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return;
      } catch {
        // 剪切板 API 被拒时走下面的回退
      }
    }
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const execCommand = Reflect.get(document, "execCommand");
    const ok = typeof execCommand === "function" ? execCommand.call(document, "copy") : false;
    textarea.remove();
    if (!ok) throw new Error("copy failed");
  };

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

  document.querySelectorAll('.prose pre:not([data-language="mermaid"])').forEach((pre) => {
    if (pre.parentElement?.classList.contains("code-block")) return;
    const code = pre.querySelector("code");
    if (!code) return;
    const wrapper = document.createElement("div");
    wrapper.className = "code-block";
    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.appendChild(pre);
    const language = pre.getAttribute("data-language");
    if (language && language !== "plaintext" && language !== "text") {
      const label = document.createElement("span");
      label.className = "code-lang";
      label.textContent = language;
      wrapper.appendChild(label);
    }
    const button = document.createElement("button");
    button.type = "button";
    button.className = "code-copy";
    button.textContent = "复制";
    button.setAttribute("aria-label", "复制代码");
    wrapper.appendChild(button);
    let resetTimer = 0;
    button.addEventListener("click", async () => {
      const text = (code.textContent ?? "").replace(/\s+$/, "");
      try {
        await copyText(text);
        button.textContent = "已复制";
        button.classList.add("is-copied");
      } catch {
        button.textContent = "复制失败";
      }
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        button.textContent = "复制";
        button.classList.remove("is-copied");
      }, 1600);
    });
  });

  const zoomableImages = Array.from(document.querySelectorAll(".prose img")).filter(
    (img) => !img.closest("a")
  );
  if (zoomableImages.length > 0) {
    const lightbox = document.createElement("div");
    lightbox.className = "image-lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "图片预览");
    const closeLightboxButton = document.createElement("button");
    closeLightboxButton.type = "button";
    closeLightboxButton.className = "image-lightbox-close";
    closeLightboxButton.setAttribute("aria-label", "关闭预览");
    closeLightboxButton.textContent = "×";
    const preview = document.createElement("img");
    preview.alt = "";
    lightbox.append(closeLightboxButton, preview);
    document.body.appendChild(lightbox);
    let lastFocus = null;
    const closeLightbox = () => {
      if (!lightbox.classList.contains("is-open")) return;
      lightbox.classList.remove("is-open");
      root.classList.remove("lightbox-open");
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    };
    const openLightbox = (img) => {
      preview.src = img.currentSrc || img.src;
      preview.alt = img.alt && img.alt !== "image.png" ? img.alt : "图片预览";
      lightbox.classList.add("is-open");
      root.classList.add("lightbox-open");
      lastFocus = document.activeElement;
      closeLightboxButton.focus();
    };
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox || event.target === closeLightboxButton) closeLightbox();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeLightbox();
    });
    for (const img of zoomableImages) {
      img.classList.add("zoomable");
      img.setAttribute("tabindex", "0");
      img.setAttribute("role", "button");
      img.setAttribute("aria-label", `${img.alt && img.alt !== "image.png" ? img.alt : "图片"}，点击查看大图`);
      img.addEventListener("click", () => openLightbox(img));
      img.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openLightbox(img);
        }
      });
    }
  }

  const navToggle = document.querySelector(".nav-toggle");
  const navMenu = document.querySelector("#site-nav-menu");
  if (navToggle && navMenu) {
    const setMenu = (open) => {
      navMenu.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
    };
    navToggle.addEventListener("click", (event) => {
      event.stopPropagation();
      setMenu(!navMenu.classList.contains("is-open"));
    });
    document.addEventListener("click", (event) => {
      if (!navMenu.classList.contains("is-open")) return;
      if (navMenu.contains(event.target) || navToggle.contains(event.target)) return;
      setMenu(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setMenu(false);
    });
    navMenu.addEventListener("click", (event) => {
      if (event.target.closest("a")) setMenu(false);
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 820) setMenu(false);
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

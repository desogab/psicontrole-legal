(function () {
  document.documentElement.classList.add("js");

  const languageStorageKey = "psicontrole-language";
  const config = window.PSICONTROLE_CONFIG || {};
  const pageLanguage = String(document.documentElement.lang || "").toLowerCase();
  const normalizeLanguage = (value) => {
    const language = String(value || "").toLowerCase();
    if (language.startsWith("pt")) return "pt-BR";
    if (language === "es-419") return "es-419";
    if (language.startsWith("es")) return "es-ES";
    if (language.startsWith("en")) return "en";
    return "";
  };
  const currentLanguage = normalizeLanguage(pageLanguage);

  if (currentLanguage) {
    try {
      localStorage.setItem(languageStorageKey, currentLanguage);
    } catch (error) {
      // Browsers can block storage in private modes; route links still work.
    }
  }

  // One "ES" in the switcher: Spain or Latin America from the saved choice, else the browser's region
  // (the footer keeps both variants for anyone who wants the other one).
  document.querySelectorAll(".lang-switch a[data-es-es-href]").forEach((link) => {
    let saved = "";
    try { saved = String(localStorage.getItem(languageStorageKey) || "").toLowerCase(); } catch (error) { saved = ""; }
    const browser = String((navigator.languages && navigator.languages[0]) || navigator.language || "").toLowerCase();
    const spain = saved === "es-es" || (saved !== "es-419" && (browser === "es" || browser.startsWith("es-es")));
    if (spain) {
      link.setAttribute("href", link.getAttribute("data-es-es-href"));
      link.setAttribute("lang", "es-ES");
    }
  });

  document.querySelectorAll(".lang-switch a[lang]").forEach((link) => {
    const linkLanguage = normalizeLanguage(link.lang) || "en";

    if (currentLanguage && linkLanguage === currentLanguage) {
      link.classList.add("lang-active");
      link.setAttribute("aria-current", "page");
    }

    link.addEventListener("click", () => {
      try {
        localStorage.setItem(languageStorageKey, linkLanguage);
      } catch (error) {
        // Route navigation remains the source of truth.
      }
    });
  });

  const fallbackUrl = String(config.APP_STORE_URL || "").trim();
  const appStoreUrl = String(
    currentLanguage === "pt-BR"
      ? config.APP_STORE_URL_PT_BR || fallbackUrl
      : currentLanguage === "es-ES"
        ? config.APP_STORE_URL_ES_ES || fallbackUrl
        : currentLanguage === "es-419"
          ? config.APP_STORE_URL_ES_419 || fallbackUrl
          : config.APP_STORE_URL_EN || fallbackUrl
  ).trim();

  document.querySelectorAll("[data-app-store-link]").forEach((link) => {
    const topic = link.dataset.productPage || "main";
    const customUrl = (config.CPP_URLS?.[currentLanguage] || {})[topic];
    let destination = appStoreUrl;
    try {
      const candidate = new URL(customUrl || appStoreUrl);
      if (candidate.protocol === "https:" && candidate.hostname === "apps.apple.com") {
        const provider = String(config.CAMPAIGN_PROVIDER_TOKEN || "").trim();
        if (provider) {
          candidate.searchParams.set("pt", provider);
          candidate.searchParams.set("ct", `web_${config.CAMPAIGN_NAME || "main"}_${currentLanguage}_${topic}`);
        }
        destination = candidate.href;
      }
    } catch (_) {
      // An unpublished or malformed CPP uses the ordinary localized product page.
    }
    if (destination) {
      link.href = destination;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.removeAttribute("aria-disabled");
      link.classList.remove("is-disabled");
      return;
    }

    link.removeAttribute("href");
    link.setAttribute("aria-disabled", "true");
    link.classList.add("is-disabled");
    link.addEventListener("click", (event) => event.preventDefault());
  });

  const header = document.querySelector(".site-header");

  if (header) {
    const updateHeaderState = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };

    updateHeaderState();
    window.addEventListener("scroll", updateHeaderState, { passive: true });
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealGroups = [
    ".hero-copy > *",
    ".hero-visual",
    ".trust-item",
    ".section-heading",
    ".feature-card",
    ".split-copy",
    ".split-media",
    ".privacy-point",
    ".screenshot-card",
    ".final-cta-inner"
  ];
  const revealItems = Array.from(document.querySelectorAll(revealGroups.join(",")));

  if (!reduceMotion && "IntersectionObserver" in window && revealItems.length) {
    revealItems.forEach((item, index) => {
      item.classList.add("reveal");
      item.style.setProperty("--reveal-delay", `${(index % 4) * 55}ms`);
    });

    document.documentElement.classList.add("motion-ready");

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("reveal-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8%", threshold: 0.12 }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  }
})();

// 1.3.0: the demo follows the system appearance, also when it changes with the page open.
// <source media> only picks the video at load, so a change swaps poster and video here,
// keeping the time and the play state.
(function () {
  var video = document.querySelector("video[data-poster-dark]");
  if (!video || !window.matchMedia) return;
  var query = window.matchMedia("(prefers-color-scheme: dark)");
  var light = { poster: video.getAttribute("data-poster-light"), src: (video.querySelector("source:not([media])") || {}).src };
  var dark = { poster: video.getAttribute("data-poster-dark"), src: (video.querySelector("source[media]") || {}).src };
  // A change can fire twice; the swap in progress keeps the time and play state it started with.
  var pending = null;
  video.addEventListener("loadedmetadata", function () {
    if (!pending) return;
    var resume = pending;
    pending = null;
    if (resume.time) video.currentTime = resume.time;
    if (resume.playing) video.play();
  });
  function apply() {
    var pick = query.matches ? dark : light;
    if (pick.poster) video.setAttribute("poster", pick.poster);
    var current = pending ? pending.src : video.currentSrc;
    if (!pick.src || !current || current === pick.src) return;
    pending = { src: pick.src, time: pending ? pending.time : video.currentTime, playing: pending ? pending.playing : !video.paused };
    video.src = pick.src;
    video.load();
  }
  apply();
  if (query.addEventListener) query.addEventListener("change", apply);
  else if (query.addListener) query.addListener(apply);
})();

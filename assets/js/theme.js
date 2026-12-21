// Appearance: Automático (follows the system), Claro or Escuro, saved for the next visits.
// Loaded in <head> without defer, so the saved choice applies before the first paint.
(function () {
  var key = "psicontrole-theme";
  var root = document.documentElement;
  var query = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function saved() {
    try {
      var value = localStorage.getItem(key);
      return value === "light" || value === "dark" ? value : "auto";
    } catch (error) {
      return "auto";
    }
  }

  function isDark(theme) {
    return theme === "dark" || (theme === "auto" && !!(query && query.matches));
  }

  var theme = saved();
  if (theme !== "auto") root.setAttribute("data-theme", theme);
  window.psicontroleIsDark = function () { return isDark(theme); };

  var labels = {
    "pt-br": { group: "Aparência", auto: "Automático", light: "Claro", dark: "Escuro" },
    "en": { group: "Appearance", auto: "Automatic", light: "Light", dark: "Dark" },
    "es": { group: "Apariencia", auto: "Automático", light: "Claro", dark: "Oscuro" }
  };
  var icons = {
    auto: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 1.8a6.2 6.2 0 0 1 0 12.4z" fill="currentColor"/></svg>',
    light: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3.2" fill="currentColor"/><g stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M8 1v1.6M8 13.4V15M1 8h1.6M13.4 8H15M3 3l1.1 1.1M11.9 11.9 13 13M3 13l1.1-1.1M11.9 4.1 13 3"/></g></svg>',
    dark: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13.6 10.2A6 6 0 0 1 5.8 2.4a6 6 0 1 0 7.8 7.8z" fill="currentColor"/></svg>'
  };

  // <source media> only knows the system; a manual choice rewrites it ("all" or "not all").
  function applyMedia() {
    var forced = theme === "auto" ? null : (theme === "dark" ? "all" : "not all");
    var sources = document.querySelectorAll("picture source[data-dark-media], picture source[media='(prefers-color-scheme: dark)']");
    for (var i = 0; i < sources.length; i++) {
      var source = sources[i];
      if (!source.hasAttribute("data-dark-media")) source.setAttribute("data-dark-media", source.getAttribute("media"));
      source.setAttribute("media", forced || source.getAttribute("data-dark-media"));
    }
  }

  // The demo video: poster at once; the video itself keeps its time and play state.
  var pending = null;
  function applyVideo() {
    var video = document.querySelector("video[data-poster-dark]");
    if (!video) return;
    if (!video.hasAttribute("data-theme-ready")) {
      video.setAttribute("data-theme-ready", "");
      video.addEventListener("loadedmetadata", function () {
        if (!pending) return;
        var resume = pending;
        pending = null;
        if (resume.time) video.currentTime = resume.time;
        if (resume.playing) video.play();
      });
    }
    var dark = isDark(theme);
    var darkSource = video.querySelector("source[media], source[data-dark-media]");
    var lightSource = video.querySelector("source:not([media]):not([data-dark-media])");
    if (darkSource) {
      if (!darkSource.hasAttribute("data-dark-media")) darkSource.setAttribute("data-dark-media", darkSource.getAttribute("media"));
      darkSource.setAttribute("media", theme === "auto" ? darkSource.getAttribute("data-dark-media") : (dark ? "all" : "not all"));
    }
    video.setAttribute("poster", video.getAttribute(dark ? "data-poster-dark" : "data-poster-light") || video.getAttribute("poster"));
    var want = dark ? darkSource && darkSource.src : lightSource && lightSource.src;
    var current = pending ? pending.src : video.currentSrc;
    if (!want || !current || current === want) return;
    pending = { src: want, time: pending ? pending.time : video.currentTime, playing: pending ? pending.playing : !video.paused };
    video.src = want;
    video.load();
  }

  function render(group) {
    var buttons = group.querySelectorAll("button");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-pressed", String(buttons[i].getAttribute("data-theme-choice") === theme));
    }
  }

  function setTheme(next, group) {
    theme = next;
    try {
      if (next === "auto") localStorage.removeItem(key);
      else localStorage.setItem(key, next);
    } catch (error) {
      // Private modes may block storage; the choice still applies to this page.
    }
    if (next === "auto") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", next);
    applyMedia();
    applyVideo();
    if (group) render(group);
  }

  function build() {
    var lang = String(root.lang || "").toLowerCase();
    var text = labels[lang.indexOf("pt") === 0 ? "pt-br" : lang.indexOf("es") === 0 ? "es" : "en"];
    var group = document.createElement("div");
    group.className = "theme-switch";
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", text.group);
    ["auto", "light", "dark"].forEach(function (choice) {
      var button = document.createElement("button");
      button.type = "button";
      button.setAttribute("data-theme-choice", choice);
      button.setAttribute("aria-label", text[choice]);
      button.title = text[choice];
      button.innerHTML = icons[choice];
      button.addEventListener("click", function () {
        // Narrow screens show only the current choice; tapping it moves to the next one.
        var compact = window.matchMedia && window.matchMedia("(max-width: 600px)").matches;
        var order = ["auto", "light", "dark"];
        setTheme(compact && choice === theme ? order[(order.indexOf(theme) + 1) % 3] : choice, group);
        if (compact) {
          var shown = group.querySelector('button[aria-pressed="true"]');
          if (shown) shown.focus();
        }
      });
      group.appendChild(button);
    });
    render(group);
    var anchor = document.querySelector(".lang-switch");
    if (anchor) anchor.insertAdjacentElement("afterend", group);
    else document.body.insertBefore(group, document.body.firstChild);
    applyMedia();
    applyVideo();
  }

  if (query) {
    var onSystemChange = function () { if (theme === "auto") applyVideo(); };
    if (query.addEventListener) query.addEventListener("change", onSystemChange);
    else if (query.addListener) query.addListener(onSystemChange);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();

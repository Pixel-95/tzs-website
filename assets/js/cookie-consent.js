(() => {
  "use strict";
  const key = "tzs.analytics-consent.v1";
  const lifetime = 180 * 24 * 60 * 60 * 1000;
  let sessionChoice = null;
  let openedFrom = null;
  let expiryTimer;
  const panel = document.createElement("section");
  panel.className = "cookie-consent";
  panel.setAttribute("aria-labelledby", "cookie-consent-title");
  panel.hidden = true;
  panel.innerHTML = `
    <div class="cookie-consent-copy">
      <h2 id="cookie-consent-title" tabindex="-1">Cookies</h2>
      <p>Mit Ihrer Zustimmung nutzen wir ein Tool, um unsere Website zu verbessern.</p>
    </div>
    <div class="cookie-consent-actions">
      <button type="button" class="cookie-consent-button cookie-consent-button--primary" data-consent="accept">Akzeptieren</button>
      <button type="button" class="cookie-consent-button cookie-consent-button--secondary" data-consent="necessary">Nur notwendige</button>
    </div>`;
  document.body.append(panel);
  const actions = panel.querySelector(".cookie-consent-actions");
  const acceptButton = actions.querySelector('[data-consent="accept"]');
  const necessaryButton = actions.querySelector('[data-consent="necessary"]');
  const compact = window.matchMedia("(max-width: 660px)");
  function orderButtons() {
    // Match keyboard order to visual order at each breakpoint.
    const focused = document.activeElement;
    actions.insertBefore(compact.matches ? necessaryButton : acceptButton, actions.firstElementChild);
    if (focused && actions.contains(focused)) focused.focus({ preventScroll: true });
  }
  orderButtons();
  compact.addEventListener("change", orderButtons);

  function readChoice() {
    try {
      const storageValue = localStorage.getItem(key);
      const value = sessionChoice || (storageValue === null ? null : JSON.parse(storageValue));
      return value && (value.value === "accept" || value.value === "necessary")
        && Number.isFinite(value.until) && value.until > Date.now() ? value : null;
    } catch {
      return sessionChoice && sessionChoice.until > Date.now() ? sessionChoice : null;
    }
  }

  function fit() {
    document.documentElement.style.setProperty("--cookie-consent-height",
      panel.hidden ? "0px" : `${Math.ceil(panel.getBoundingClientRect().height)}px`);
  }

  function sync(force = false, clearCookies = false) {
    const choice = readChoice();
    window.tzsAnalytics?.setConsent(choice?.value === "accept", { clearCookies });
    panel.hidden = !force && !!choice;
    fit();
    clearTimeout(expiryTimer);
    if (choice) expiryTimer = setTimeout(sync, Math.min(2147483647, choice.until - Date.now() + 10));
  }

  panel.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-consent]");
    if (!button) return;
    const value = button.dataset.consent;
    const choice = { value, until: Date.now() + lifetime };
    try {
      localStorage.setItem(key, JSON.stringify(choice));
      sessionChoice = null;
    } catch {
      sessionChoice = choice;
      // Do not keep a stale persisted approval when we cannot store a withdrawal.
      if (value === "necessary") {
        try { localStorage.removeItem(key); } catch { /* Decision still applies to this page. */ }
      }
    }
    sync(false, value === "necessary");
    if (openedFrom) openedFrom.focus({ preventScroll: true });
    openedFrom = null;
  });

  for (const button of document.querySelectorAll("[data-cookie-settings]")) {
    button.hidden = false;
    button.addEventListener("click", () => {
      openedFrom = button;
      sync(true);
      panel.querySelector("h2").focus({ preventScroll: true });
    });
  }

  window.addEventListener("pageshow", () => sync(!!openedFrom));
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) {
      sessionChoice = null;
      sync(!!openedFrom, true);
    }
  });
  if ("ResizeObserver" in window) new ResizeObserver(fit).observe(panel);
  else window.addEventListener("resize", fit);
  sync();
})();

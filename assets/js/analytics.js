(() => {
  const measurementId = "G-6YDDCXNMQR";
  const eventName = "erstgespraech_klick";
  const placements = new Set(["navigation", "hero", "bottom"]);
  const campaignParams = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];
  let consent = false;
  let initialized = false;
  const disableKey = "ga-disable-" + measurementId;
  window[disableKey] = true;

  function setConsent(granted, { clearCookies = false } = {}) {
    if (!/^G-[A-Z0-9]+$/.test(measurementId)) return;
    const previous = consent;
    consent = granted === true;
    window[disableKey] = !consent;
    if (!consent) {
      if (!previous && !clearCookies) return;
      // Remove only this site's GA4 cookies, including after a cross-tab withdrawal.
      const suffix = measurementId.slice(2);
      for (const name of ["_ga", "_ga_" + suffix]) {
        const expired = name + "=; Max-Age=0; Path=/";
        document.cookie = expired;
        document.cookie = expired + "; Domain=" + window.location.hostname;
        if (window.location.hostname.endsWith(".tzsolutions.de")) {
          document.cookie = expired + "; Domain=tzsolutions.de";
        }
      }
      return;
    }
    if (previous || initialized) return;
    initialized = true;

    const url = new URL(window.location.href);
    const pageLocation = new URL(url.pathname, url.origin);
    for (const name of campaignParams) {
      const value = url.searchParams.get(name);
      if (value && /^[a-z0-9_-]{1,80}$/.test(value)) {
        pageLocation.searchParams.set(name, value);
      }
    }

    let pageReferrer = "";
    try {
      pageReferrer = new URL(document.referrer).origin;
    } catch {
      // Direct visit: leave referrer blank.
    }

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", measurementId, {
      page_location: pageLocation.href,
      page_referrer: pageReferrer,
      cookie_expires: 15552000, // 180 days
      cookie_update: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    const loader = document.createElement("script");
    loader.async = true;
    loader.referrerPolicy = "no-referrer";
    loader.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
    document.head.append(loader);
  }

  window.tzsAnalytics = Object.freeze({ setConsent });

  document.addEventListener("click", (event) => {
    if (!consent || !initialized || !(event.target instanceof Element)) return;
    const link = event.target.closest("a[data-tzs-erstgespraech]");
    const placement = link?.dataset.tzsErstgespraech;
    if (placements.has(placement)) {
      window.gtag("event", eventName, { cta_placement: placement });
    }
  });
})();

(() => {
  // Keep disabled until the consent provider calls setConsent on each page.
  const analyticsEnabled = false;
  const measurementId = "G-6YDDCXNMQR";
  const eventName = "erstgespraech_klick";
  const placements = new Set(["navigation", "hero", "bottom"]);
  const campaignParams = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];
  let consent = false;
  let initialized = false;

  function setConsent(granted) {
    if (!analyticsEnabled || !/^G-[A-Z0-9]+$/.test(measurementId)) return;
    consent = granted === true;
    window["ga-disable-" + measurementId] = !consent;
    if (!consent || initialized) return;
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

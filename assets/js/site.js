const MOBILE_BREAKPOINT = 720;
const SCROLL_EDGE_TOLERANCE = 4;
const journeyMediaQuery = window.matchMedia(`(min-width: ${MOBILE_BREAKPOINT + 1}px) and (prefers-reduced-motion: no-preference)`);

document.documentElement.classList.add("js");

const initialiseNavigation = () => {
  const toggle = document.querySelector(".nav-toggle");
  const navigation = document.querySelector(".site-nav");
  const brand = document.querySelector(".brand");

  if (!toggle || !navigation) {
    return;
  }

  const header = document.querySelector("[data-scroll-shadow]");
  const updateShadow = () => {
    header?.style.setProperty("--shadow-opacity", String(Math.max(0, Math.min(1, window.scrollY / 120))));
  };
  updateShadow();

  const close = () => {
    toggle.setAttribute("aria-expanded", "false");
    navigation.classList.remove("is-open");
  };

  toggle.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!isOpen));
    navigation.classList.toggle("is-open", !isOpen);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      close();
    }
  });

  brand?.addEventListener("click", close);

  document.addEventListener("click", (event) => {
    if (
      event.target instanceof Node &&
      !toggle.contains(event.target) &&
      !navigation.contains(event.target)
    ) {
      close();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      close();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > MOBILE_BREAKPOINT) {
      close();
    }
  });

  window.addEventListener(
    "scroll",
    () => {
      updateShadow();
      if (window.innerWidth <= MOBILE_BREAKPOINT) {
        close();
      }
    },
    { passive: true },
  );
};

const initialiseScrollJourney = (journey) => {
  const sticky = journey.querySelector("[data-scroll-journey-sticky]");
  const viewport = journey.querySelector("[data-scroll-journey-viewport]");
  const track = journey.querySelector("[data-scroll-journey-track]");
  const previousButton = journey.querySelector("[data-scroll-journey-prev]");
  const nextButton = journey.querySelector("[data-scroll-journey-next]");
  const contentShell = journey.closest(".shell");

  if (!sticky || !viewport || !track || !previousButton || !nextButton) {
    return null;
  }

  let pinned = false;
  let travelDistance = 0;
  let animationFrame = 0;

  const updateButtons = () => {
    if (pinned) {
      return;
    }

    const endPosition = Math.max(0, track.scrollWidth - track.clientWidth);
    previousButton.disabled = track.scrollLeft <= SCROLL_EDGE_TOLERANCE;
    nextButton.disabled = track.scrollLeft >= endPosition - SCROLL_EDGE_TOLERANCE;
  };

  const scrollByCard = (direction) => {
    if (pinned) {
      return;
    }

    const firstCard = track.querySelector("article");

    if (!firstCard) {
      return;
    }

    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    const distance = firstCard.getBoundingClientRect().width + gap;

    track.scrollBy({ left: direction * distance, behavior: "auto" });
  };

  previousButton.addEventListener("click", () => scrollByCard(-1));
  nextButton.addEventListener("click", () => scrollByCard(1));
  track.addEventListener("scroll", updateButtons, { passive: true });

  const updatePosition = () => {
    animationFrame = 0;

    if (!pinned || travelDistance === 0) {
      return;
    }

    const stickyTop = Number.parseFloat(getComputedStyle(sticky).top) || 0;
    const journeyTop = journey.getBoundingClientRect().top;
    const progress = Math.min(1, Math.max(0, (stickyTop - journeyTop) / travelDistance));

    track.style.setProperty("--scroll-journey-offset", `${-travelDistance * progress}px`);
  };

  const requestPositionUpdate = () => {
    if (animationFrame === 0) {
      animationFrame = window.requestAnimationFrame(updatePosition);
    }
  };

  const measure = () => {
    // Keep every card reachable when the viewport is too short to pin the track.
    pinned = journeyMediaQuery.matches && track.offsetHeight + 108 <= window.innerHeight;
    journey.classList.toggle("is-pinned", pinned);
    if (!pinned) {
      travelDistance = 0;
      journey.style.removeProperty("--scroll-journey-height");
      journey.style.removeProperty("--scroll-journey-sticky-height");
      track.style.removeProperty("--scroll-journey-offset");
      updateButtons();
      return;
    }

    track.scrollLeft = 0;
    const viewportRight = viewport.getBoundingClientRect().right;
    const contentRight = contentShell?.getBoundingClientRect().right ?? viewportRight;
    const endAlignmentOffset = Math.max(0, viewportRight - contentRight);
    travelDistance = Math.max(
      0,
      Math.ceil(track.scrollWidth - viewport.clientWidth + endAlignmentOffset),
    );
    const stickyHeight = Math.ceil(sticky.offsetHeight);

    journey.style.setProperty("--scroll-journey-sticky-height", `${stickyHeight}px`);
    journey.style.setProperty(
      "--scroll-journey-height",
      `${stickyHeight + travelDistance}px`,
    );
    requestPositionUpdate();
  };

  const resizeObserver = new ResizeObserver(measure);
  resizeObserver.observe(sticky);
  resizeObserver.observe(viewport);

  track.querySelectorAll("img").forEach((image) => {
    image.addEventListener("load", measure, { once: true });
  });

  measure();

  return {
    measure,
    updatePosition: requestPositionUpdate,
  };
};

initialiseNavigation();

const scrollJourneys = [...document.querySelectorAll("[data-scroll-journey]")]
  .map(initialiseScrollJourney)
  .filter(Boolean);

const updateScrollJourneys = () => {
  scrollJourneys.forEach(({ updatePosition }) => updatePosition());
};

const measureScrollJourneys = () => {
  scrollJourneys.forEach(({ measure }) => measure());
};

window.addEventListener("scroll", updateScrollJourneys, { passive: true });
window.addEventListener("resize", measureScrollJourneys);
journeyMediaQuery.addEventListener("change", measureScrollJourneys);

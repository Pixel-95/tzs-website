const MOBILE_BREAKPOINT = 720;
const SCROLL_EDGE_TOLERANCE = 4;

document.documentElement.classList.add("js");

const initialiseNavigation = () => {
  const toggle = document.querySelector(".nav-toggle");
  const navigation = document.querySelector(".site-nav");
  const brand = document.querySelector(".brand");

  if (!toggle || !navigation) {
    return;
  }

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
      if (window.innerWidth <= MOBILE_BREAKPOINT) {
        close();
      }
    },
    { passive: true },
  );
};

const initialiseCarousel = (carousel) => {
  const track = carousel.querySelector("[data-carousel-track]");
  const previousButton = carousel.querySelector("[data-carousel-prev]");
  const nextButton = carousel.querySelector("[data-carousel-next]");

  if (!track || !previousButton || !nextButton) {
    return null;
  }

  const updateButtons = () => {
    const endPosition = Math.max(0, track.scrollWidth - track.clientWidth);
    previousButton.disabled = track.scrollLeft <= SCROLL_EDGE_TOLERANCE;
    nextButton.disabled = track.scrollLeft >= endPosition - SCROLL_EDGE_TOLERANCE;
  };

  const scrollByCard = (direction) => {
    const firstCard = track.querySelector(".carousel-card");

    if (!firstCard) {
      return;
    }

    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    const distance = firstCard.getBoundingClientRect().width + gap;

    track.scrollBy({ left: direction * distance, behavior: "smooth" });
  };

  previousButton.addEventListener("click", () => scrollByCard(-1));
  nextButton.addEventListener("click", () => scrollByCard(1));
  track.addEventListener("scroll", updateButtons, { passive: true });
  updateButtons();

  return updateButtons;
};

initialiseNavigation();

const updateCarousels = [...document.querySelectorAll("[data-carousel]")]
  .map(initialiseCarousel)
  .filter(Boolean);

window.addEventListener("resize", () => {
  updateCarousels.forEach((update) => update());
});

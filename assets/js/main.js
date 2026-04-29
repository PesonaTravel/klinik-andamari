const loadComponent = (targetId, filePath) => {
  const target = document.getElementById(targetId);
  if (!target) {
    return Promise.resolve(false);
  }

  return fetch(filePath)
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to load component");
      }
      return response.text();
    })
    .then((html) => {
      target.innerHTML = html;
      return true;
    })
    .catch(() => {
      target.innerHTML = "";
      return false;
    });
};

const setActiveNav = () => {
  const currentPath = window.location.pathname;
  const normalized = currentPath.endsWith("/") ? `${currentPath}index.html` : currentPath;

  const map = new Map([
    ["home", ["/index.html"]],
    ["profile", ["/pages/profile.html"]],
    ["layanan", ["/pages/layanan.html"]],
    ["galeri", ["/pages/galeri.html"]],
    ["kontak", ["/pages/kontak-kami.html"]],
  ]);

  document.querySelectorAll("[data-nav]").forEach((link) => {
    const key = link.getAttribute("data-nav");
    const matchPaths = map.get(key) ?? [];
    const isActive = matchPaths.some((p) => normalized.endsWith(p));
    link.classList.toggle("active", isActive);
  });
};

/** Generic tab group for appointment card tabs */
const bindTabs = () => {
  const tabGroups = document.querySelectorAll("[data-tab-group]");
  tabGroups.forEach((group) => {
    group.addEventListener("click", (event) => {
      const button = event.target.closest("[data-tab]");
      if (!button) {
        return;
      }

      group.querySelectorAll("[data-tab]").forEach((tab) => {
        tab.classList.toggle("active", tab === button);
      });
    });
  });
};

/** Gallery / Artikel tab switching on index.html */
const bindGalleryTabs = () => {
  const tabGroup = document.querySelector("[data-gallery-tabs]");
  if (!tabGroup) return;

  const tabs = tabGroup.querySelectorAll("[data-gallery-tab]");
  const panels = document.querySelectorAll("[data-tab-content]");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-gallery-tab");

      // Update active tab
      tabs.forEach((t) => t.classList.toggle("active", t === tab));

      // Show correct panel
      panels.forEach((panel) => {
        const isMatch = panel.getAttribute("data-tab-content") === target;
        panel.classList.toggle("active", isMatch);
      });
    });
  });
};

/** Doctor carousel */
const initDoctorCarousel = () => {
  const track = document.getElementById("doctorTrack");
  const prevBtn = document.getElementById("doctorPrev");
  const nextBtn = document.getElementById("doctorNext");
  const dotsContainer = document.getElementById("doctorDots");

  if (!track || !prevBtn || !nextBtn || !dotsContainer) return;

  const cards = Array.from(track.querySelectorAll(".doctor-card"));
  const visibleCount = () => {
    if (window.innerWidth <= 640) return 1;
    if (window.innerWidth <= 980) return 2;
    return 3;
  };

  let currentIndex = 0;
  const totalSlides = () => Math.ceil(cards.length / visibleCount());

  // Build dots
  const buildDots = () => {
    dotsContainer.innerHTML = "";
    const total = totalSlides();
    for (let i = 0; i < total; i++) {
      const dot = document.createElement("span");
      dot.className = "dot" + (i === currentIndex ? " active" : "");
      dot.addEventListener("click", () => goTo(i));
      dotsContainer.appendChild(dot);
    }
  };

  const updateDots = () => {
    dotsContainer.querySelectorAll(".dot").forEach((dot, i) => {
      dot.classList.toggle("active", i === currentIndex);
    });
  };

  const goTo = (index) => {
    const total = totalSlides();
    currentIndex = (index + total) % total;
    const cardWidth = cards[0].offsetWidth;
    const gap = 20;
    const slideBy = visibleCount();
    track.style.transform = `translateX(-${currentIndex * (cardWidth + gap) * slideBy}px)`;
    updateDots();
  };

  prevBtn.addEventListener("click", () => goTo(currentIndex - 1));
  nextBtn.addEventListener("click", () => goTo(currentIndex + 1));
  window.addEventListener("resize", () => {
    currentIndex = 0;
    buildDots();
    goTo(0);
  });

  buildDots();
  goTo(0);
};

document.addEventListener("DOMContentLoaded", () => {
  Promise.all([
    loadComponent("navbar", "/components/navbar.html"),
    loadComponent("footer", "/components/footer.html"),
  ]).then(() => {
    setActiveNav();
    bindTabs();
    bindGalleryTabs();
    initDoctorCarousel();
  });
});


document.addEventListener("DOMContentLoaded", () => {
  const menuButton = document.querySelector(".menu-btn");
  const nav = document.querySelector(".nav");
  const navLinks = [...document.querySelectorAll(".nav a")];

  /* Menú móvil */
  if (menuButton && nav) {
    const closeMenu = () => {
      nav.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.textContent = "☰";
    };

    menuButton.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.textContent = open ? "✕" : "☰";
    });

    navLinks.forEach((link) => link.addEventListener("click", closeMenu));

    document.addEventListener("click", (event) => {
      if (
        nav.classList.contains("open") &&
        !nav.contains(event.target) &&
        !menuButton.contains(event.target)
      ) {
        closeMenu();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 980) closeMenu();
    });
  }

  /* Buscador y filtros */
  const searchInput = document.querySelector("#search-input");
  const filterButtons = [...document.querySelectorAll(".filter")];
  const cards = [...document.querySelectorAll(".catalog-card")];
  const resultsCount = document.querySelector("#results-count");
  const noResults = document.querySelector("#no-results");

  let activeFilter = "all";

  const normalize = (text) =>
    (text || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();

  const updateCatalog = () => {
    const query = normalize(searchInput?.value);
    let visible = 0;

    cards.forEach((card) => {
      const category = card.dataset.category || "";
      const searchableText = normalize(
        `${card.dataset.title || ""} ${card.textContent || ""}`
      );

      const matchesFilter =
        activeFilter === "all" || category === activeFilter;

      const matchesSearch =
        !query || searchableText.includes(query);

      const show = matchesFilter && matchesSearch;
      card.hidden = !show;

      if (show) visible += 1;
    });

    if (resultsCount) {
      resultsCount.textContent =
        visible === 1
          ? "1 producto encontrado"
          : `${visible} productos encontrados`;
    }

    if (noResults) {
      noResults.hidden = visible !== 0;
    }
  };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter || "all";

      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", String(active));
      });

      updateCatalog();
    });
  });

  searchInput?.addEventListener("input", updateCatalog);
  updateCatalog();

  /* Año automático */
  const year = document.querySelector("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* Botón volver arriba */
  const toTop = document.querySelector("#to-top");

  const updateToTop = () => {
    toTop?.classList.toggle("visible", window.scrollY > 500);
  };

  window.addEventListener("scroll", updateToTop, { passive: true });
  updateToTop();

  toTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* Enlace activo según la sección */
  const sections = [...document.querySelectorAll("main section[id]")];

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (!visibleEntry) return;

        navLinks.forEach((link) => {
          const isActive =
            link.getAttribute("href") === `#${visibleEntry.target.id}`;
          link.classList.toggle("active", isActive);
        });
      },
      {
        rootMargin: "-30% 0px -55% 0px",
        threshold: [0.1, 0.3, 0.6]
      }
    );

    sections.forEach((section) => observer.observe(section));
  }

  /* Manejo visual de imágenes que no existen */
  document.querySelectorAll("img").forEach((image) => {
    image.addEventListener("error", () => {
      image.classList.add("image-error");
      image.alt = "Imagen no disponible";
    });
  });
});

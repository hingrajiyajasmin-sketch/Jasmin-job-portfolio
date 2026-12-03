"use strict";

(() => {
  // Filter a large collection without changing source or keyboard order.
  const portfolioGrid = document.getElementById("portfolio-grid");
  if (portfolioGrid) {
    const cards = [...portfolioGrid.querySelectorAll(".catalog-card")];
    const filters = [...document.querySelectorAll(".portfolio-filter")];
    const more = document.getElementById("load-projects");
    const pageSize = 12;
    let activeCategory = "all";
    let limit = pageSize;
    function updateCollection() {
      const matched = cards.filter(card => activeCategory === "all" || card.dataset.category === activeCategory);
      const visible = matched.slice(0, limit);
      const visibleCards = new Set(visible);
      cards.forEach(card => {
        card.hidden = !visibleCards.has(card);
      });
      filters.forEach(button => {
        const selected = button.dataset.category === activeCategory;
        button.classList.toggle("is-selected", selected);
        button.setAttribute("aria-pressed", String(selected));
      });
      document.getElementById("portfolio-empty").hidden = matched.length !== 0;
      more.hidden = visible.length >= matched.length;
      more.parentElement.hidden = more.hidden;
      return visible;
    }
    filters.forEach(button => button.addEventListener("click", () => {
      activeCategory = button.dataset.category;
      limit = activeCategory === "Mobile App" || activeCategory === "Logo Design"
        ? Infinity
        : pageSize;
      updateCollection();
    }));
    more.addEventListener("click", () => {
      const previousCount = cards.filter(card => !card.hidden).length;
      limit += pageSize;
      const visible = updateCollection();
      const firstNew = visible[previousCount];
      if (firstNew) firstNew.querySelector(".project-preview").focus();
    });
    document.getElementById("reset-portfolio").addEventListener("click", () => {
      activeCategory = "all";
      limit = pageSize;
      updateCollection();
      filters.find(button => button.dataset.category === "all")?.focus();
    });
    document.getElementById("portfolio-controls").hidden = false;
    updateCollection();
  }
})();

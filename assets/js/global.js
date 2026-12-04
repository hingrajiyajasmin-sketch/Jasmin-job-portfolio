"use strict";

(() => {
  function updateCopyright() {
    const year = document.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  function initializeReveals() {
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        target.classList.add("is-visible");
        observer.unobserve(target);
      });
    }, { threshold: 0.08 });

    document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
    document.body.classList.add("motion-ready");
  }

  function initializeHeaderMenu() {
    const button = document.querySelector(".header-menu");
    if (!button) return;
    const header = button.closest(".site-header");
    const nav = document.getElementById(button.getAttribute("aria-controls"));
    if (!nav) return;

    function setOpen(open) {
      header.classList.toggle("is-menu-open", open);
      button.setAttribute("aria-expanded", String(open));
      button.setAttribute("aria-label", open ? "Close menu" : "Menu");
      button.setAttribute("aria-label", open ? "Close menu" : "Menu");
    }

    button.addEventListener("click", (event) => {
      const open = button.getAttribute("aria-expanded") !== "true";
      setOpen(open);
      if (open && event.detail === 0) nav.querySelector("a")?.focus();
    });
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("click", (event) => {
      if (button.getAttribute("aria-expanded") === "true" && !header.contains(event.target)) setOpen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        button.focus();
      }
    });
    header.addEventListener("focusout", (event) => {
      if (event.relatedTarget && !header.contains(event.relatedTarget)) setOpen(false);
    });
    window.matchMedia("(max-width: 600px)").addEventListener("change", () => setOpen(false));
    button.hidden = false;
    header.classList.add("is-menu-ready");
  }

  function initializeDialogs() {
    document.querySelectorAll("dialog").forEach((dialog) => {
      dialog.addEventListener("click", (event) => {
        if (event.target !== dialog) return;
        const { left, right, top, bottom } = dialog.getBoundingClientRect();
        const outside = event.clientX < left || event.clientX > right ||
          event.clientY < top || event.clientY > bottom;
        if (outside) dialog.close();
      });
    });

    const dialog = document.getElementById("project-dialog");
    const catalog = document.getElementById("portfolio-catalog");
    if (!dialog || !catalog) return;

    const projects = new Map(JSON.parse(catalog.textContent).map((project) => [project.id, project]));
    const title = document.getElementById("case-study-title");
    const summary = document.getElementById("case-study-summary");
    const idea = document.getElementById("case-study-idea");
    const direction = document.getElementById("case-study-direction");
    const info = document.getElementById("case-study-info");
    const role = document.getElementById("case-study-role");
    const decisions = document.getElementById("case-study-decisions");
    const contact = document.getElementById("case-study-contact");
    const contactLabel = contact.querySelector("span");
    const defaultContactLabel = contactLabel.textContent;

    document.addEventListener("click", (event) => {
      const button = event.target.closest("[data-project]");
      if (!button) return;
      const project = projects.get(button.dataset.project);
      if (!project) return;
      const caseStudy = project.caseStudy;
      dialog.dataset.projectType = project.mobilePresentation ? "mobile" : "website";

      title.textContent = project.title;
      summary.textContent = project.summary;
      info.textContent = caseStudy?.info || "";
      info.hidden = !caseStudy;
      idea.textContent = caseStudy?.challenge || project.idea || "";
      idea.hidden = !idea.textContent;
      idea.previousElementSibling.textContent = caseStudy ? "The challenge" : "The idea";
      idea.previousElementSibling.hidden = idea.hidden;
      const roleText = caseStudy?.role || project.role || [project.discipline, ...(project.scope || [])].filter(Boolean).join(" · ");
      role.querySelector("p").textContent = roleText;
      role.hidden = !roleText;
      direction.textContent = caseStudy ? "" : (project.direction || "");
      direction.hidden = !direction.textContent;
      direction.previousElementSibling.textContent = caseStudy ? "Key design decisions" : "The design direction";
      direction.previousElementSibling.hidden = !caseStudy && direction.hidden;
      decisions.replaceChildren();
      caseStudy?.decisions.forEach((text) => {
        const item = document.createElement("li");
        item.textContent = text;
        decisions.append(item);
      });
      decisions.hidden = !caseStudy;
      contactLabel.textContent = caseStudy ? "Hiring? Let's talk" : defaultContactLabel;
      document.getElementById("case-study-kind").textContent = project.sample ? "Design concept" : (project.label || project.discipline);
      const image = document.getElementById("case-study-image");
      image.hidden = !project.image;
      if (project.image) {
        image.src = project.image;
        image.alt = project.imageAlt || `${project.brand} project preview`;
      } else {
        image.removeAttribute("src");
        image.alt = "";
      }
      const designImage = document.getElementById("case-study-scroll-image");
      if (project.originalDesign && project.deviceScreen) {
        designImage.width = project.deviceScreen.sourceWidth;
        designImage.height = project.deviceScreen.sourceHeight;
        designImage.src = project.previewDesign || project.originalDesign;
      } else designImage.removeAttribute("src");
      const scope = document.getElementById("case-study-scope");
      scope.replaceChildren();
      (project.scope || []).forEach((item) => {
        const tag = document.createElement("li");
        tag.textContent = item;
        scope.append(tag);
      });
      scope.hidden = !scope.children.length;
      const outcome = document.getElementById("case-study-outcome");
      outcome.hidden = !project.outcome;
      outcome.querySelector("p").textContent = project.outcome || "";
      const original = document.getElementById("case-study-original");
      original.hidden = !project.originalDesign;
      if (project.originalDesign) {
        original.href = project.originalDesign;
        original.textContent = project.category === "Games" ? "View full game screens ↗"
          : project.mobilePresentation ? (caseStudy ? "View full app screens ↗" : "View original app screens ↗")
          : "View full-page design ↗";
        original.setAttribute("aria-label", project.category === "Games" ? `View full game screens for ${project.brand}`
          : caseStudy && project.mobilePresentation ? `View full app screens for ${project.brand}`
          : `View ${project.brand} original design`);
      } else original.removeAttribute("href");
      const website = document.getElementById("case-study-website");
      website.hidden = !project.website;
      if (project.website) {
        website.href = project.website;
        website.setAttribute("aria-label", `Visit ${project.brand} website (opens in a new tab)`);
      } else {
        website.removeAttribute("href");
        website.removeAttribute("aria-label");
      }
      dialog.querySelector(".sample-note").hidden = project.sample === false;
      document.getElementById("case-study-device-preview").hidden = !project.image || Boolean(project.mobilePresentation);
      dialog.showModal();
      document.dispatchEvent(new CustomEvent("project-preview-open", { detail: { project } }));
    });

    contact.addEventListener("click", () => dialog.close());
  }

  updateCopyright();
  initializeReveals();
  initializeHeaderMenu();
  initializeDialogs();
})();

"use strict";

(() => {
  function initializeBanner() {
    const hero = document.getElementById("home");
    if (!hero || !("IntersectionObserver" in window)) return;
    let visible = true;
    const update = () => hero.classList.toggle("is-motion-paused", !visible || document.hidden);

    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(hero);
    document.addEventListener("visibilitychange", update);
  }

  function initializeHeadlines() {
    const hero = document.getElementById("home");
    const text = document.querySelector(".headline-role");
    if (!hero || !text) return;
    const roles = JSON.parse(text.dataset.roles);
    const prefix = text.querySelector(".headline-role-prefix");
    const title = text.querySelector(".headline-role-title");
    const separator = [...text.childNodes].find(node => node.nodeType === Node.TEXT_NODE);

    function render(value) {
      const split = value.indexOf(" ");
      prefix.textContent = split < 0 ? value : value.slice(0, split);
      separator.textContent = split < 0 ? "" : " ";
      title.textContent = split < 0 ? "" : value.slice(split + 1);
    }
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    let current = 0;
    let length = roles[0].length;
    let deleting = true;
    let timer;
    let delay = 2200;

    function schedule() {
      clearTimeout(timer);
      const running = visible && !document.hidden && !reducedMotion.matches;
      text.classList.toggle("is-typing", running);
      if (reducedMotion.matches) {
        render(roles[current]);
        length = roles[current].length;
        deleting = true;
        delay = 2200;
      }
      if (running) timer = setTimeout(tick, delay);
    }

    function tick() {
      length += deleting ? -1 : 1;
      render(roles[current].slice(0, length));
      delay = deleting ? 45 : 85;
      if (deleting && length === 0) {
        current = (current + 1) % roles.length;
        deleting = false;
        delay = 300;
      } else if (!deleting && length === roles[current].length) {
        deleting = true;
        delay = 2200;
      }
      schedule();
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }).observe(hero);
    }
    document.addEventListener("visibilitychange", schedule);
    reducedMotion.addEventListener("change", schedule);
    schedule();
  }

  function initializeProcess() {
    const board = document.querySelector(".process-board");
    if (!board || !("IntersectionObserver" in window)) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;

    function update() {
      board.classList.toggle("motion-enabled", !reducedMotion.matches);
      board.classList.toggle("is-process-running", visible && !document.hidden && !reducedMotion.matches);
    }

    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }, { threshold: 0.12 }).observe(board);
    document.addEventListener("visibilitychange", update);
    reducedMotion.addEventListener("change", update);
    update();
  }

  function initializeToolkit() {
    const stack = document.getElementById("stack");
    const data = document.getElementById("toolkit-data");
    if (!stack || !data) return;
    const buttons = [...stack.querySelectorAll(".tool-card[data-tool]")];
    if (!buttons.length) return;
    const tools = JSON.parse(data.textContent);
    const inspector = stack.querySelector(".tool-inspector");
    const name = document.getElementById("tool-name");
    const purpose = document.getElementById("tool-purpose");
    const note = document.getElementById("tool-note");

    function select(button) {
      const tool = tools[button.dataset.tool];
      if (!tool) return;
      buttons.forEach((item) => {
        const selected = item === button;
        item.classList.toggle("is-selected", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      name.textContent = tool.name;
      note.textContent = tool.description;
      purpose.textContent = button.querySelector("small").textContent;
      inspector.dataset.selectedTool = button.dataset.tool;
    }

    buttons.forEach((button) => button.addEventListener("click", () => select(button)));
    select(buttons.find((button) => button.classList.contains("is-selected")) || buttons[0]);
  }

  function initializeExperienceDurations() {
    const now = new Date();
    const currentMonth = now.getFullYear() * 12 + now.getMonth();
    const monthIndex = (value) => {
      const [year, month] = value.split("-").map(Number);
      return year * 12 + month - 1;
    };
    document.querySelectorAll("[data-duration-start]").forEach((duration) => {
      const start = monthIndex(duration.dataset.durationStart);
      const end = duration.dataset.durationEnd ? monthIndex(duration.dataset.durationEnd) : currentMonth;
      // Include both start and end months, matching the employment date ranges.
      const totalMonths = Math.max(0, end - start + 1);
      const years = Math.floor(totalMonths / 12);
      const months = totalMonths % 12;
      const parts = [];
      if (years) parts.push(`${years} ${years === 1 ? "yr" : "yrs"}`);
      if (months || !years) parts.push(`${months} ${months === 1 ? "mo" : "mos"}`);
      duration.textContent = `· ${parts.join(" ")}`;
    });
  }

  function initializeHeroDetailDividers() {
    const details = document.querySelector(".hero-profile-details");
    if (!details || !("ResizeObserver" in window)) return;

    const items = [...details.children];
    const observer = new ResizeObserver(() => {
      const bounds = items.map((item) => item.getBoundingClientRect());
      items.forEach((item, index) => {
        const previous = bounds[index - 1];
        item.classList.toggle("shares-detail-line", Boolean(previous && bounds[index].top < previous.bottom));
      });
    });
    observer.observe(details);
    items.forEach((item) => observer.observe(item));
  }

  function initializeContactCopy() {
    const status = document.getElementById("contact-copy-status");
    if (!status || !navigator.clipboard?.writeText) return;

    document.querySelectorAll("#contact [data-copy-contact]").forEach((link) => {
      const value = link.textContent.trim();
      link.title = `Copy ${link.dataset.copyContact.toLowerCase()}`;
      link.addEventListener("click", async (event) => {
        event.preventDefault();
        try {
          await navigator.clipboard.writeText(value);
          status.textContent = `${link.dataset.copyContact} copied.`;
        } catch {
          status.textContent = "Couldn't copy. Select the text to copy it manually.";
        }
      });
    });
  }

  initializeBanner();
  initializeHeadlines();
  initializeToolkit();
  initializeProcess();
  initializeExperienceDurations();
  initializeHeroDetailDividers();
  initializeContactCopy();
})();

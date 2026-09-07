(() => {
  "use strict";

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const lab = document.querySelector("[data-scroll-lab]");
  const stage = lab?.querySelector(".lab-stage");
  const device = lab?.querySelector("[data-simulator]");
  const panels = [...document.querySelectorAll("[data-scene-panel]")];
  const selectors = [...document.querySelectorAll("[data-scene-select]")];
  const action = document.querySelector("[data-demo-action]");
  const counter = document.querySelector("[data-scene-counter]");
  const names = ["cloudnav", "patna", "kibo"];
  const simulator = window.PortfolioSimulator;
  let currentScene = -1;
  let scheduled = false;
  let scrollOverride = null;
  let overrideTimer;
  let changingScene = false;

  function showScene(index) {
    if (
      !simulator ||
      (index === currentScene && device.dataset.activeScene === names[index])
    )
      return;
    currentScene = index;
    lab.dataset.scene = names[index];
    panels.forEach((panel, i) => {
      panel.hidden = i !== index;
    });
    selectors.forEach((button, i) =>
      button.setAttribute("aria-pressed", String(i === index)),
    );
    changingScene = true;
    simulator.setScene(device, names[index]);
    changingScene = false;
    counter.textContent = "0" + (index + 1) + " / 03";
  }

  function updateStory() {
    scheduled = false;
    if (!lab?.classList.contains("is-ready")) return;
    if (getComputedStyle(stage).position !== "sticky") return;
    const rect = lab.getBoundingClientRect();
    const stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
    const distance = Math.max(1, lab.offsetHeight - stage.offsetHeight);
    const progress = Math.min(
      1,
      Math.max(0, (stickyTop - rect.top) / distance),
    );
    const focused = document.activeElement;
    const keyboardInStory =
      focused?.matches(":focus-visible") &&
      (device.contains(focused) ||
        panels.some((panel) => panel.contains(focused)) ||
        focused === action);
    if (scrollOverride === null && !keyboardInStory)
      showScene(Math.min(2, Math.floor(progress * 3)));
    lab.style.setProperty("--story-progress", progress);
    if (
      scrollOverride === null &&
      !keyboardInStory &&
      !motion.matches &&
      rect.top < innerHeight &&
      rect.bottom > 0
    ) {
      simulator.setProgress(device, progress === 1 ? 1 : (progress * 3) % 1);
    }
  }

  function requestUpdate() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(updateStory);
    }
  }

  function launchScene(index) {
    clearTimeout(overrideTimer);
    scrollOverride = index;
    showScene(index);
    simulator.setProgress(device, 0.16);
    if (getComputedStyle(stage).position !== "sticky") {
      lab.style.setProperty("--story-progress", (index + 1) / names.length);
      scrollOverride = null;
      return;
    }
    const stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
    const distance = Math.max(1, lab.offsetHeight - stage.offsetHeight);
    const target =
      scrollY +
      lab.getBoundingClientRect().top -
      stickyTop +
      distance * ((index + 0.16) / 3);
    window.scrollTo({
      top: target,
      behavior: motion.matches ? "instant" : "smooth",
    });
    overrideTimer = setTimeout(
      () => {
        scrollOverride = null;
        requestUpdate();
      },
      motion.matches ? 30 : 1000,
    );
  }

  if (simulator && device) {
    device.addEventListener("simulatorstatechange", (event) => {
      action.querySelector("span").textContent = event.detail.primaryLabel;
    });
    showScene(0);
    document.documentElement.classList.add("scroll-enabled");
    lab.classList.add("is-ready");
    selectors.forEach((button) =>
      button.addEventListener("click", () =>
        launchScene(Number(button.dataset.sceneSelect)),
      ),
    );
    action.addEventListener("click", () => simulator.runDemo(device));
    device.addEventListener("simulatorchange", (event) => {
      if (changingScene) return;
      const index = names.indexOf(event.detail.scene);
      if (index >= 0) {
        currentScene = -1;
        showScene(index);
      }
    });
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate, { passive: true });
    stage.addEventListener("focusout", requestUpdate);
    requestUpdate();
  }

  const navLinks = [...document.querySelectorAll("[data-section-link]")];
  const sections = navLinks.map((link) =>
    document.getElementById(link.dataset.sectionLink),
  );
  let navScheduled = false;
  function updateNav() {
    navScheduled = false;
    let active = "top";
    sections.forEach((section) => {
      if (section && section.getBoundingClientRect().top <= innerHeight * 0.5)
        active = section.id;
    });
    navLinks.forEach((link) => {
      if (link.dataset.sectionLink === active)
        link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }
  window.addEventListener(
    "scroll",
    () => {
      if (!navScheduled) {
        navScheduled = true;
        requestAnimationFrame(updateNav);
      }
    },
    { passive: true },
  );
  updateNav();

  const revealItems = document.querySelectorAll(".reveal");
  if (
    "IntersectionObserver" in window &&
    !motion.matches &&
    revealItems.length
  ) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 },
    );
    revealItems.forEach((item) => {
      if (item.getBoundingClientRect().top < innerHeight)
        item.classList.add("is-visible");
      else revealObserver.observe(item);
    });
    document.documentElement.classList.add("motion-ready");
  }

  const playground = document.querySelector("[data-hero-playground]");
  const heroDevice = playground?.querySelector("[data-simulator]");
  if (playground && matchMedia("(pointer: fine)").matches) {
    playground.addEventListener("pointermove", (event) => {
      if (motion.matches) return;
      const bounds = playground.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      heroDevice.style.transform =
        "perspective(1000px) rotateY(" +
        x * 9 +
        "deg) rotateX(" +
        -y * 7 +
        "deg) rotate(7deg)";
    });
    playground.addEventListener("pointerleave", () => {
      heroDevice.style.transform = "";
    });
  }
})();

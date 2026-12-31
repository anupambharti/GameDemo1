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
  const simulator = window.PortfolioSimulator;
  const names = panels.map((panel) => panel.dataset.scenePanel);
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
    counter.textContent = `0${index + 1} / 0${names.length}`;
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
      showScene(Math.min(names.length - 1, Math.floor(progress * names.length)));
    lab.style.setProperty("--story-progress", progress);
    if (
      scrollOverride === null &&
      !keyboardInStory &&
      !motion.matches &&
      rect.top < innerHeight &&
      rect.bottom > 0
    ) {
      simulator.setProgress(
        device,
        progress === 1 ? 1 : (progress * names.length) % 1,
      );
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
      distance * ((index + 0.16) / names.length);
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
  if (simulator && heroDevice?.classList.contains("sim-host")) {
    const launchButtons = [...document.querySelectorAll("[data-hero-launch]")];
    const floatingLaunch = playground.querySelector(".hero-play-button");
    const caption = playground.querySelector("[data-hero-caption]");
    const firstApp = heroDevice.querySelector("[data-sim-open]");
    let cueStarted = false;
    let hasInteracted = false;
    let cueTimer;
    let cueObserver;

    playground.classList.add("is-interactive");
    document.querySelector("[data-hero-fallback-link]").hidden = true;
    playground.querySelector("[data-hero-fallback-card]").hidden = true;
    launchButtons.forEach((button) => {
      button.hidden = false;
      button.setAttribute("aria-controls", "hero-phone");
    });
    caption.textContent = "Tap any app icon to explore.";
    heroDevice.querySelector(".sim-home-hint p").textContent =
      "These icons work. Tap one!";

    const cursor = document.createElement("span");
    cursor.className = "hero-tap-cursor";
    cursor.setAttribute("aria-hidden", "true");
    cursor.innerHTML = '<svg aria-hidden="true"><use href="#i-tap" /></svg>';
    firstApp.insertBefore(cursor, firstApp.lastElementChild);

    function stopCue() {
      clearTimeout(cueTimer);
      heroDevice.classList.remove("is-inviting");
    }
    function takeControl() {
      hasInteracted = true;
      cueObserver?.disconnect();
      stopCue();
    }
    function startCue() {
      if (
        cueStarted ||
        hasInteracted ||
        motion.matches ||
        heroDevice.dataset.activeScene !== "home"
      )
        return;
      cueStarted = true;
      heroDevice.classList.add("is-inviting");
      cueTimer = setTimeout(stopCue, 4300);
    }
    if ("IntersectionObserver" in window) {
      cueObserver = new IntersectionObserver(
        (entries) => {
          if (
            entries.some(
              (entry) => entry.isIntersecting && entry.intersectionRatio >= 0.8,
            )
          )
            startCue();
          else stopCue();
        },
        { threshold: 0.8, rootMargin: "0px 0px -90px 0px" },
      );
      cueObserver.observe(firstApp);
    }
    heroDevice.addEventListener("pointerdown", takeControl, { passive: true });
    heroDevice.addEventListener("focusin", takeControl);
    heroDevice.addEventListener("keydown", takeControl);
    motion.addEventListener("change", () => {
      if (motion.matches) stopCue();
    });
    heroDevice.addEventListener("simulatorchange", (event) => {
      takeControl();
      const home = event.detail.scene === "home";
      floatingLaunch.hidden = !home;
      caption.textContent = home
        ? "Tap any app icon to explore."
        : "Use the home bar to try another app.";
    });
    launchButtons.forEach((button) => {
      button.addEventListener("focus", takeControl);
      button.addEventListener("click", (event) => {
        takeControl();
        const moveFocus =
          event.detail === 0 || document.activeElement === floatingLaunch;
        simulator.setScene(heroDevice, firstApp.dataset.simOpen);
        const focusTarget = heroDevice.querySelector(
          "[data-sim-scene]:not([hidden]) button",
        );
        const bounds = heroDevice.getBoundingClientRect();
        const bottomClearance = matchMedia("(max-width: 760px)").matches
          ? 90
          : 20;
        let destination = scrollY;
        if (bounds.top < 20 || bounds.bottom > innerHeight - bottomClearance) {
          const availableHeight = innerHeight - bottomClearance - 20;
          destination =
            scrollY +
            bounds.top -
            20 -
            Math.max(0, (availableHeight - bounds.height) / 2);
        }
        if (moveFocus) {
          const targetBounds = focusTarget.getBoundingClientRect();
          destination = Math.max(
            destination,
            scrollY + targetBounds.bottom - (innerHeight - bottomClearance),
          );
          destination = Math.min(destination, scrollY + targetBounds.top - 20);
          focusTarget.focus({ preventScroll: true });
        }
        if (Math.abs(destination - scrollY) > 1) {
          window.scrollTo({
            top: destination,
            behavior: motion.matches ? "instant" : "smooth",
          });
        }
      });
    });
  }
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

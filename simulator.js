(() => {
  "use strict";

  const devices = new WeakMap();
  const apps = [...document.querySelectorAll("[data-scene-panel]")].map((panel) => ({
    id: panel.dataset.scenePanel,
    name: document.querySelector(`[aria-controls="${panel.id}"]`).lastChild.textContent.trim(),
    icon: panel.querySelector("img").src,
  }));
  const scenes = new Set(["home", ...apps.map((app) => app.id), "kibo", "notes"]);
  const demos = {
    "map-my-room": {
      images: ["map-my-room", "doll"],
      descriptions: ["Measured floor plan", "3D dollhouse view"],
      actions: ["View in 3D", "View floor plan"],
    },
    tonecabin: {
      images: ["desk", "focus"],
      descriptions: ["Office Desk soundscape", "Focus timer"],
      actions: ["Show focus timer", "Show soundscape"],
    },
    quickmock: {
      images: ["frame", "privacy"],
      descriptions: ["Screenshot framing", "Privacy and redaction tools"],
      actions: ["Show privacy tools", "Show frame"],
    },
    "pdf-speak": {
      images: ["read", "player"],
      descriptions: ["PDF reader", "Text-to-speech player"],
      actions: ["Show player", "Show reader"],
    },
    vidgets: { actions: ["Complete a task", "Reset checklist"] },
    "my-bodh-gaya": {
      images: ["explore", "timer"],
      descriptions: ["Explore Bodh Gaya", "Meditation timer"],
      actions: ["Show timer", "Explore places"],
    },
  };
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const glyph = (name) => {
    const paths = {
      arrow: '<path d="m9 5 7 7-7 7M16 12H4"/>',
      bookmark: '<path d="M6 4h12v17l-6-4-6 4z"/>',
      check: '<path d="m5 12 4 4L19 6"/>',
      mail: '<rect x="3" y="5" width="18" height="14" rx="4"/><path d="m4 7 8 6 8-6"/>',
      scan: '<path d="M8 3H4v4m12-4h4v4M4 17v4h4m12-4v4h-4M8 8h8M8 12h8M8 16h5"/>',
      leaf: '<path d="M19 4C7 2 2 9 7 16c8 5 14-1 12-12ZM6 19 16 8"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
      person:
        '<circle cx="12" cy="5" r="2"/><path d="m5 10 7 2 7-2M12 12v5m0 0-4 5m4-5 4 5"/>',
    };
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.arrow}</svg>`;
  };

  const landmark = `<svg class="sim-landmark sim-landmark-art" viewBox="0 0 270 196" fill="none" aria-hidden="true">
    <defs><linearGradient id="sim-sky" x1="135" y1="0" x2="135" y2="196" gradientUnits="userSpaceOnUse"><stop stop-color="#DDD4EB"/><stop offset="1" stop-color="#F3E9D8"/></linearGradient></defs>
    <rect width="270" height="196" fill="url(#sim-sky)"/>
    <circle cx="205" cy="51" r="29" fill="#F39577"/>
    <path d="M0 150c50-23 89-17 130 0s98 4 140-10v56H0Z" fill="#ADB79A"/>
    <path d="M0 174c77-25 129 25 270-7v29H0Z" fill="#CBD0AE"/>
    <path d="M66 156C66 96 91 53 134 48c43 5 69 48 69 108Z" fill="#D8AD78"/>
    <path d="M134 48c34 15 48 57 48 108h21c0-60-26-103-69-108Z" fill="#C09062"/>
    <path d="M131 43h7v9h-7z" fill="#B18158"/>
    <path d="M67 144C98 132 114 117 126 97c11-18 15-33 8-49" stroke="#EDD4A5" stroke-width="8"/>
    <path d="m68 144 6 3m4-7 6 3m4-8 6 4m3-8 7 4m2-9 7 4m1-9 7 4m0-10 7 4m-1-10 8 4m-2-10 8 3m-4-11 8 2m-5-11 8 1m-6-10 7-1" stroke="#BA9167" stroke-width="1.5"/>
    <path d="M119 157v-18a12 12 0 0 1 24 0v18Z" fill="#795C4C"/>
    <path d="M60 157h148v7H60Z" fill="#E7C798"/>
    <path d="M15 159v-23m0 6c-17-5-10-16 0-8m0 13c17-5 13-17 0-8M242 154v-31m0 7c-18-5-12-20 0-10m0 17c18-7 13-20 0-11" stroke="#74896B" stroke-width="6" stroke-linecap="round"/>
    <path d="m36 50 5-2 5 2m24-23 5-2 5 2" stroke="#9B889E" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M135 164 96 196h86l-44-32" fill="#E7DCC1"/>
  </svg>`;

  const park = `<svg class="sim-landmark sim-park-art" viewBox="0 0 270 196" fill="none" aria-hidden="true">
    <rect width="270" height="196" fill="#E4DDDA"/><circle cx="214" cy="46" r="26" fill="#EFA885"/>
    <path d="M0 110c52-10 93 10 134 3 55-10 88-12 136 0v83H0Z" fill="#AAB48F"/>
    <ellipse cx="137" cy="157" rx="113" ry="54" fill="#E8DBC1"/><ellipse cx="137" cy="157" rx="98" ry="41" fill="#C5CD9E"/>
    <path d="M126 152h24v10h-24z" fill="#D6BB96"/><path d="M133 117h10v36h-10z" fill="#E6D2AF"/>
    <path d="M135 100h6l4 9-3 15h-8l-2-15Z" fill="#827D64"/><circle cx="138" cy="96" r="4" fill="#827D64"/>
    <path d="M15 104v36m24-46v25m196-19v36m18-55v32" stroke="#827D61" stroke-width="4"/>
    <ellipse cx="16" cy="94" rx="19" ry="27" fill="#788E74"/><ellipse cx="37" cy="82" rx="16" ry="24" fill="#94A482"/>
    <ellipse cx="235" cy="89" rx="19" ry="29" fill="#869774"/><ellipse cx="257" cy="76" rx="17" ry="23" fill="#A0AD86"/>
    <path d="m175 170 3-8 3 8m-2-11h-2" stroke="#967A62" stroke-width="2" stroke-linecap="round"/>
    <path d="m77 146 3-8 3 8m-2-11h-2" stroke="#767761" stroke-width="2" stroke-linecap="round"/>
    <path d="m54 49 5-2 5 2m26-20 5-2 5 2" stroke="#A48D93" stroke-width="1.5" stroke-linecap="round"/>
  </svg>`;

  function demoMarkup({ id, name }) {
    const demo = demos[id];
    if (!demo) return "";
    const views = demo.images
      ? demo.images.map((image, index) =>
          `<img class="sim-example" src="assets/apps/${image}.jpg" alt="${demo.descriptions[index]}" ${index ? "hidden" : ""}>`
        ).join("")
      : `<header class="sim-app-header">Vidgets</header>
        <div class="sim-board">
          <span class="sim-micro-label">TODAY · HOME BOARD</span>
          <h3>My checklist</h3>
          <p><span class="sim-task">${glyph("check")}</span> Plan the day</p>
          <p><span class="sim-task">${glyph("check")}</span> Review the design</p>
          <p><span class="sim-task">${glyph("check")}</span> Take a break</p>
        </div>`;
    return `<section class="sim-scene sim-example-scene" data-sim-scene="${id}" aria-label="${name} interaction concept" hidden>
      ${views}
      <button type="button" class="sim-action" data-sim-action="toggle">${demo.actions[0]}</button>
    </section>`;
  }

  function markup(host) {
    // Keep gradient identifiers unique when the hero and scroll story share a page.
    const uniqueLandmark = landmark.replaceAll(
      "sim-sky",
      `sim-sky-${host.dataset.simId}`,
    );
    const today = new Intl.DateTimeFormat("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(new Date());
    return `<div class="sim-device">
      <i class="sim-hardware sim-hardware-a" aria-hidden="true"></i><i class="sim-hardware sim-hardware-b" aria-hidden="true"></i><i class="sim-hardware sim-hardware-c" aria-hidden="true"></i>
      <div class="sim-viewport">
        <div class="sim-status" aria-hidden="true"><span>9:41</span><div class="sim-status-icons"><svg viewBox="0 0 17 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx=".7"/><rect x="4.5" y="6" width="3" height="6" rx=".7"/><rect x="9" y="3" width="3" height="9" rx=".7"/><rect x="13.5" y="0" width="3" height="12" rx=".7"/></svg><svg viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M1 3a11 11 0 0 1 14 0M4 6a6.2 6.2 0 0 1 8 0m-5 3 1 1 1-1"/></svg><span class="sim-battery"></span></div></div>
        <div class="sim-island" aria-hidden="true"><i></i></div>

        <section class="sim-scene sim-home" data-sim-scene="home" aria-label="Interactive concept home screen">
          <div class="sim-wallpaper" aria-hidden="true"><i></i><i></i><i></i></div>
          <div class="sim-home-date">${today}</div><div class="sim-home-clock" aria-hidden="true">9:41</div>
          <div class="sim-widget"><div class="sim-widget-top"><span>A LITTLE BIT OF ANUPAM</span>${glyph("sun")}</div><p>Made for<br><em>real life.</em></p><div class="sim-widget-bottom"><span class="sim-small-dot"></span> Ideas → apps → everyday</div></div>
          <div class="sim-app-grid">
            ${apps.map(({ id, name, icon }) => `
              <button type="button" class="sim-app" data-sim-open="${id}">
                <span class="sim-app-icon"><img src="${icon}" alt="" width="52" height="52"></span>
                <span>${name}</span>
              </button>`).join("")}
          </div>
          <div class="sim-extras">
            <button type="button" class="sim-app" data-sim-open="kibo"><span class="sim-app-icon sim-kibo-icon">${glyph("person")}</span><span>Kibo</span></button>
            <button type="button" class="sim-app" data-sim-open="notes"><span class="sim-app-icon sim-notes-icon"><i></i><i></i><i></i></span><span>Notes</span></button>
          </div>
          <div class="sim-home-hint"><span></span><span></span><p>Go on, tap an app.</p></div>
          <a class="sim-home-mail" href="mailto:anupambhartiab@gmail.com">${glyph("mail")}<span>Say hello to the maker</span>${glyph("arrow")}</a>
        </section>

        ${apps.map(demoMarkup).join("")}
        <section class="sim-scene sim-cloudnav" data-sim-scene="cloudnav" aria-label="CloudNav navigation interaction concept" hidden>
          <header class="sim-app-header"><span>CloudNav<span class="sim-wordmark-dot">.</span></span><span class="sim-offline">OFFLINE</span></header>
          <div class="sim-gps-intro"><span class="sim-micro-label"><i></i> FIND YOUR BEARINGS</span><h3>A little more<br>direction.</h3></div>
          <div class="sim-compass" aria-hidden="true"><div class="sim-compass-ticks"></div><div class="sim-compass-inner"></div><span class="sim-north">N</span><span class="sim-east">E</span><span class="sim-south">S</span><span class="sim-west">W</span><div class="sim-needle"><i></i><i></i></div><span class="sim-compass-pin"></span><span class="sim-degree">062°</span></div>
          <div class="sim-coordinate-card"><span class="sim-micro-label">DEMO COORDINATES · BANGALORE</span><strong>12.9716° N <span>77.5946° E</span></strong></div>
          <div class="sim-gps-stats"><div><span>Altitude</span><strong>920 <small>m</small></strong></div><div><span>Speed</span><strong>0.0 <small>km/h</small></strong></div><div><span>Accuracy</span><strong>± 5 <small>m</small></strong></div></div>
          <button type="button" class="sim-action sim-save-location" data-sim-action="save">${glyph("bookmark")}<span>Save this spot</span>${glyph("arrow")}</button>
          <p class="sim-app-footnote">No account. Just you and the world.</p>
        </section>

        <section class="sim-scene sim-patna" data-sim-scene="patna" aria-label="Patna city guide interaction concept" hidden>
          <header class="sim-app-header"><span>patna<span class="sim-wordmark-dot">.</span></span><span class="sim-city-pin">25.61° N</span></header>
          <div class="sim-patna-intro"><span class="sim-micro-label">TAKE THE SCENIC ROUTE</span><h3>Hello,<br><em>Patna.</em></h3><div class="sim-places-stamp"><strong>42</strong><span>places.<br>your pace.</span></div></div>
          <div class="sim-landmark-card">${uniqueLandmark}${park}<span class="sim-landmark-caption">A CITY WITH STORIES</span><span class="sim-landmark-count">01 / 42</span></div>
          <div class="sim-city-tabs" aria-label="Explore Patna"><button type="button" data-sim-action="landmarks" aria-pressed="true">Landmarks</button><button type="button" data-sim-action="slow-days" aria-pressed="false">Slow days</button></div>
          <div class="sim-place-detail"><div><span class="sim-micro-label">MEET YOUR NEXT STOP</span><h4>Golghar</h4><p>A landmark with a story.</p></div><button type="button" class="sim-place-save" data-sim-action="save-place" aria-label="Save Golghar to this demo day plan" aria-pressed="false">${glyph("bookmark")}</button></div>
          <div class="sim-city-footer">${glyph("leaf")}<span>Less searching. More wandering.</span></div>
        </section>

        <section class="sim-scene sim-kibo" data-sim-scene="kibo" aria-label="Kibo document accessibility interaction concept" hidden>
          <header class="sim-app-header"><span>kibo<span class="sim-wordmark-dot">.</span></span><span class="sim-kibo-mark">${glyph("person")}</span></header>
          <div class="sim-kibo-intro"><span class="sim-micro-label">A LITTLE MORE ACCESSIBLE</span><h3>A world<br>more readable.</h3></div>
          <div class="sim-scan-card"><span class="sim-scan-corner sim-corner-tl"></span><span class="sim-scan-corner sim-corner-tr"></span><span class="sim-scan-corner sim-corner-bl"></span><span class="sim-scan-corner sim-corner-br"></span><div class="sim-scan-paper"><span>THE EVERYDAY NOTE</span><strong>Good design<br>opens doors.</strong><p>Everyone deserves<br>a way in.</p><i></i><i></i><i></i></div><div class="sim-scanner-line"></div><span class="sim-scan-label">A SAMPLE PAGE, READY TO READ</span></div>
          <div class="sim-readable-card" hidden><span class="sim-micro-label">${glyph("check")} SAMPLE TEXT, MADE READABLE</span><p>Good design opens doors.<br><br>Everyone deserves a way in.</p><button type="button" data-sim-action="text-size" aria-label="Increase sample text size" aria-pressed="false">Aa <span>Text size</span></button></div>
          <div class="sim-scan-description"><span>From page to possibility.</span><p>Small interactions. A bigger difference.</p></div>
          <button type="button" class="sim-action sim-scan-action" data-sim-action="scan">${glyph("scan")}<span>Scan sample page</span>${glyph("arrow")}</button>
          <p class="sim-app-footnote">An interaction concept. Everyone included.</p>
        </section>

        <section class="sim-scene sim-notes" data-sim-scene="notes" aria-label="A note from Anupam" hidden>
          <header class="sim-app-header"><span>Notes</span><span class="sim-notes-date">a personal note</span></header>
          <div class="sim-note-content"><span class="sim-note-star" aria-hidden="true">✳</span><h3>Hi, I’m<br>Anupam.</h3><p>I like the part where a good idea becomes something you can hold in your hand.</p><p>I build native iOS apps with Swift, SwiftUI and UIKit.</p><p>Made with care,<br>in Bangalore.</p><span class="sim-note-signature">Anupam.</span></div>
        </section>

        <div class="sim-toast" role="status" aria-live="polite" aria-atomic="true"></div>
        <button class="sim-home-button" type="button" data-sim-action="home" aria-label="Return to concept home screen"><span></span></button>
      </div>
    </div>`;
  }

  function announce(host, message) {
    const state = devices.get(host);
    if (!state) return;
    clearTimeout(state.toastTimer);
    const toast = host.querySelector(".sim-toast");
    toast.textContent = message;
    toast.classList.add("is-visible");
    state.toastTimer = setTimeout(
      () => toast.classList.remove("is-visible"),
      2300,
    );
  }

  function setExample(host, alternate) {
    const state = devices.get(host);
    const scene = host.querySelector(`[data-sim-scene="${state.scene}"]`);
    scene.classList.toggle("is-alternate", alternate);
    scene.querySelectorAll(".sim-example").forEach((image, index) => {
      image.hidden = index !== Number(alternate);
    });
    scene.querySelector("button").textContent =
      demos[state.scene].actions[Number(alternate)];
  }

  function publishState(host) {
    const state = devices.get(host);
    if (!state) return;
    const labels = {
      home: "Open Map My Room",
      notes: "Open Map My Room",
      cloudnav: state.locationSaved ? "Reset saved spot" : "Save this spot",
      patna:
        state.cityCategory === "landmarks"
          ? "Explore green space"
          : "See the landmark",
      kibo: state.scanned ? "View sample page" : "Scan a note",
    };
    const primaryLabel = labels[state.scene] ||
      host.querySelector("[data-sim-scene]:not([hidden]) button").textContent;
    host.dispatchEvent(
      new CustomEvent("simulatorstatechange", {
        detail: { scene: state.scene, primaryLabel },
        bubbles: true,
      }),
    );
  }

  function setLocationSaved(host, saved) {
    const state = devices.get(host);
    state.locationSaved = saved;
    const button = host.querySelector(".sim-save-location");
    button.classList.toggle("is-saved", saved);
    button.innerHTML = `${glyph(saved ? "check" : "bookmark")}<span>${saved ? "Spot saved" : "Save this spot"}</span>${glyph("arrow")}`;
  }

  function setScanned(host, scanned) {
    const state = devices.get(host);
    state.scanned = scanned;
    host.querySelector(".sim-scan-card").hidden = scanned;
    host.querySelector(".sim-readable-card").hidden = !scanned;
    host.querySelector(".sim-scan-action").innerHTML =
      `${glyph(scanned ? "arrow" : "scan")}<span>${scanned ? "View sample page" : "Scan sample page"}</span>${glyph(scanned ? "scan" : "arrow")}`;
    host.querySelector(".sim-scan-description > span").textContent = scanned
      ? "A clearer way to read."
      : "From page to possibility.";
  }

  function setScene(host, requestedScene, options = {}) {
    const state = devices.get(host);
    if (!state || !scenes.has(requestedScene)) return;
    if (state.scene === requestedScene) {
      publishState(host);
      return;
    }
    const activeElement = document.activeElement;
    const movingFocus = options.focus === true && host.contains(activeElement);
    state.scene = requestedScene;
    clearTimeout(state.toastTimer);
    host.querySelector(".sim-toast").classList.remove("is-visible");
    state.autoPlayed = false;
    state.manualInteraction = false;
    if (host.dataset.simNavigation === "guided") {
      if (demos[requestedScene]) setExample(host, false);
      if (requestedScene === "cloudnav") setLocationSaved(host, false);
      if (requestedScene === "patna") setCityCategory(host, "landmarks");
      if (requestedScene === "kibo") setScanned(host, false);
    }
    host.dataset.activeScene = requestedScene;
    host.querySelectorAll("[data-sim-scene]").forEach((scene) => {
      scene.hidden = scene.dataset.simScene !== requestedScene;
    });
    const homeButton = host.querySelector(".sim-home-button");
    const hideHomeControl =
      requestedScene === "home" || host.dataset.simNavigation === "guided";
    homeButton.disabled = hideHomeControl;
    homeButton.setAttribute("aria-hidden", String(hideHomeControl));
    if (movingFocus) {
      const focusTarget =
        requestedScene === "home"
          ? host.querySelector("[data-sim-open]")
          : host.querySelector(
              `[data-sim-scene="${requestedScene}"] button, [data-sim-scene="${requestedScene}"] a`,
            ) || homeButton;
      focusTarget.focus({ preventScroll: true });
    }
    host.dispatchEvent(
      new CustomEvent("simulatorchange", {
        detail: { scene: requestedScene },
        bubbles: true,
      }),
    );
    publishState(host);
  }

  function setProgress(host, progress) {
    const state = devices.get(host);
    if (!state) return;
    const value = Math.max(0, Math.min(1, Number(progress) || 0));
    // Reduced-motion still changes scenes; it keeps the tiny compass and scanner steady.
    const position = reducedMotion.matches ? 0.35 : value;
    host.style.setProperty("--sim-progress", position.toFixed(4));
    host.querySelector(".sim-degree").textContent =
      `${String(Math.round(22 + position * 114)).padStart(3, "0")}°`;
    const isGuided = host.dataset.simNavigation === "guided";
    const threshold = { cloudnav: 0.68, patna: 0.55 }[state.scene] ?? 0.6;
    if (
      !isGuided ||
      reducedMotion.matches ||
      state.autoPlayed ||
      state.manualInteraction ||
      !apps.some((app) => app.id === state.scene) ||
      value < threshold
    )
      return;
    // A focused control is an active interaction; leave the sample under their control.
    if (host.contains(document.activeElement)) return;
    state.autoPlayed = true;
    if (demos[state.scene]) setExample(host, true);
    if (state.scene === "cloudnav") setLocationSaved(host, true);
    if (state.scene === "patna") setCityCategory(host, "slow-days");
    publishState(host);
  }

  function setCityCategory(host, category) {
    const state = devices.get(host);
    state.cityCategory = category;
    const isLandmark = category === "landmarks";
    host
      .querySelectorAll(".sim-city-tabs button")
      .forEach((button) =>
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.simAction === category),
        ),
      );
    const detail = host.querySelector(".sim-place-detail");
    detail.querySelector("h4").textContent = isLandmark
      ? "Golghar"
      : "Gandhi Maidan";
    detail.querySelector("p").textContent = isLandmark
      ? "A landmark with a story."
      : "A little room to breathe.";
    host.querySelector(".sim-landmark-caption").textContent = isLandmark
      ? "A CITY WITH STORIES"
      : "MAKE A LITTLE SPACE";
    host.querySelector(".sim-landmark-count").textContent = isLandmark
      ? "01 / 42"
      : "02 / 42";
    host
      .querySelector(".sim-landmark-card")
      .classList.toggle("is-slow", !isLandmark);
    const saveButton = host.querySelector(".sim-place-save");
    saveButton.setAttribute(
      "aria-label",
      `Save ${isLandmark ? "Golghar" : "Gandhi Maidan"} to this demo day plan`,
    );
    saveButton.setAttribute("aria-pressed", "false");
    saveButton.innerHTML = glyph("bookmark");
  }

  function performAction(host, action) {
    const state = devices.get(host);
    if (!state) return;
    state.manualInteraction = true;
    if (action === "home") setScene(host, "home", { focus: true });
    if (action === "toggle") {
      const scene = host.querySelector(`[data-sim-scene="${state.scene}"]`);
      setExample(host, !scene.classList.contains("is-alternate"));
    }
    if (action === "save") {
      setLocationSaved(host, !state.locationSaved);
      announce(
        host,
        state.locationSaved
          ? "Bangalore saved to this demo."
          : "Demo saved location cleared.",
      );
    }
    if (action === "landmarks" || action === "slow-days")
      setCityCategory(host, action);
    if (action === "save-place") {
      const button = host.querySelector(".sim-place-save");
      const saved = button.getAttribute("aria-pressed") !== "true";
      button.setAttribute("aria-pressed", String(saved));
      button.innerHTML = glyph(saved ? "check" : "bookmark");
      announce(
        host,
        saved
          ? "Added to your demo day plan."
          : "Removed from your demo day plan.",
      );
    }
    if (action === "scan") {
      setScanned(host, !state.scanned);
      announce(
        host,
        state.scanned
          ? "Sample text ready. Try changing its size."
          : "Sample page restored.",
      );
    }
    if (action === "text-size") {
      const button = host.querySelector('[data-sim-action="text-size"]');
      const enlarged = button.getAttribute("aria-pressed") !== "true";
      button.setAttribute("aria-pressed", String(enlarged));
      button.setAttribute(
        "aria-label",
        enlarged ? "Restore sample text size" : "Increase sample text size",
      );
      host
        .querySelector(".sim-readable-card")
        .classList.toggle("is-large", enlarged);
    }
    publishState(host);
  }

  function runDemo(host) {
    const state = devices.get(host);
    if (!state) return;
    if (state.scene === "home" || state.scene === "notes")
      return setScene(host, apps[0].id);
    if (demos[state.scene]) performAction(host, "toggle");
    if (state.scene === "cloudnav") performAction(host, "save");
    if (state.scene === "patna")
      performAction(
        host,
        state.cityCategory === "landmarks" ? "slow-days" : "landmarks",
      );
    if (state.scene === "kibo") performAction(host, "scan");
  }

  function init() {
    document.querySelectorAll("[data-simulator]").forEach((host, index) => {
      if (devices.has(host)) return;
      host.classList.add("sim-host");
      if (!host.hasAttribute("role")) host.setAttribute("role", "group");
      host.dataset.simId = String(index);
      host.innerHTML = markup(host);
      devices.set(host, {
        scene: null,
        cityCategory: "landmarks",
        locationSaved: false,
        scanned: false,
        toastTimer: null,
        autoPlayed: false,
        manualInteraction: false,
      });
      const resize = (entries) => {
        const width = entries?.[0]?.contentRect.width || host.clientWidth;
        host.style.setProperty("--sim-scale", (width / 300).toFixed(5));
      };
      resize();
      if ("ResizeObserver" in window) new ResizeObserver(resize).observe(host);
      else window.addEventListener("resize", resize, { passive: true });
      host.addEventListener("click", (event) => {
        const openButton = event.target.closest("[data-sim-open]");
        const actionButton = event.target.closest("[data-sim-action]");
        if (openButton)
          setScene(host, openButton.dataset.simOpen, {
            focus: event.detail === 0,
          });
        if (actionButton) performAction(host, actionButton.dataset.simAction);
      });
      host.addEventListener("keydown", (event) => {
        if (
          event.key === "Escape" &&
          host.dataset.simNavigation !== "guided" &&
          devices.get(host).scene !== "home"
        ) {
          event.preventDefault();
          setScene(host, "home", { focus: true });
        }
      });
      setScene(
        host,
        scenes.has(host.dataset.scene) ? host.dataset.scene : "home",
      );
      setProgress(host, 0.35);
    });
  }

  window.PortfolioSimulator = { apps, setScene, setProgress, runDemo, init };
  init();
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
})();

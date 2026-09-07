(() => {
  "use strict";

  const sceneNames = ["cloudnav", "patna", "kibo"];
  let dialog;
  let device;
  let opener;
  let previousBodyOverflow = "";

  function createPreview() {
    dialog = document.createElement("dialog");
    dialog.className = "phone-preview";
    dialog.setAttribute("aria-labelledby", "phone-preview-title");
    dialog.setAttribute("aria-describedby", "phone-preview-description");
    dialog.innerHTML = `
      <div class="phone-preview-heading">
        <div><p>THE POCKET PLAYGROUND</p><h2 id="phone-preview-title">A closer look.</h2></div>
        <button type="button" class="phone-preview-close" data-close-preview aria-label="Close enlarged phone preview" autofocus><span aria-hidden="true">×</span><span>Close</span></button>
      </div>
      <p class="phone-preview-description" id="phone-preview-description">An interactive web concept inspired by my app work. Tap around and make it yours.</p>
      <nav class="phone-preview-tabs" aria-label="Choose an enlarged app demo">
        <button type="button" data-preview-scene="cloudnav" aria-pressed="true">CloudNav</button>
        <button type="button" data-preview-scene="patna" aria-pressed="false">Patna</button>
        <button type="button" data-preview-scene="kibo" aria-pressed="false">Kibo</button>
      </nav>
      <div class="phone-preview-stage"><div class="phone-preview-device" data-simulator data-scene="cloudnav" aria-label="Enlarged interactive app concept"></div></div>
      <p class="phone-preview-footnote">Your little playground. Explore at your own pace.</p>`;
    document.body.append(dialog);
    device = dialog.querySelector("[data-simulator]");

    dialog
      .querySelector("[data-close-preview]")
      .addEventListener("click", () => dialog.close());
    dialog.querySelectorAll("[data-preview-scene]").forEach((button) => {
      button.addEventListener("click", () => {
        window.PortfolioSimulator.setScene(device, button.dataset.previewScene);
      });
    });
    device.addEventListener("simulatorchange", (event) => {
      dialog.querySelectorAll("[data-preview-scene]").forEach((button) => {
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.previewScene === event.detail.scene),
        );
      });
    });
    // The phone also handles Escape; the modal's close action takes precedence here.
    dialog.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        dialog.close();
      },
      true,
    );
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom
      )
        dialog.close();
    });
    dialog.addEventListener("close", () => {
      document.body.style.overflow = previousBodyOverflow;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    });
  }

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-open-preview]");
    if (!trigger || !window.PortfolioSimulator) return;
    if (!dialog) createPreview();
    if (dialog.open) return;
    opener = trigger;
    const requestedScene =
      document.querySelector("[data-scroll-lab]")?.dataset.scene;
    const scene = sceneNames.includes(requestedScene)
      ? requestedScene
      : "cloudnav";
    device.dataset.scene = scene;
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    window.PortfolioSimulator.init();
    window.PortfolioSimulator.setScene(device, scene);
    dialog.scrollTop = 0;
    dialog.querySelector("[data-close-preview]").focus({ preventScroll: true });
  });
})();

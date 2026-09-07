# Anupam Bharti — iOS portfolio

A static, mobile-first portfolio. No build step, package installation, tracking, or API keys are needed to serve it.

## Local preview

Run from this directory:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open `http://127.0.0.1:4173`. Stop the server with Ctrl+C.

## Editing

- `index.html`: public copy, experience, app links, metadata, and navigation.
- `styles.css`: main layout, responsive breakpoints, sticky app story, and mobile dock.
- `sections.css`: app library, developer story, and contact section.
- `simulator.js` / `simulator.css`: interactive phone concepts and scroll-driven app actions.
- `preview.js` / `preview.css`: the larger, keyboard-accessible demo dialog.
- `assets/apps/`: existing app icons and screenshots.

The phone interfaces are illustrative web concepts, not an iOS emulator or the production apps. Their sample GPS and scanning interactions do not request location, camera, or other device permissions.

Normal scrolling drives three scenes. Manual interactions take priority. Short viewports use app selectors without sticky scrolling; reduced-motion users get static scene changes and manual controls. If JavaScript is unavailable, project descriptions and store links remain visible.

Keep the site-root files when committing and pushing through the existing static-hosting pipeline. No hosting configuration has been changed.

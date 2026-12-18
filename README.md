# Medi Service PWA

The uploaded app is ready to deploy in this repository:

- `index.html` — application and install/share handling
- `manifest.webmanifest` — install metadata and Android share target
- `sw.js` — offline app shell caching and shared-file inbox
- `icon-192.png` and `icon-512.png` — install icons
- `_headers` — hosting headers for the service worker and manifest

Deploy over HTTPS (or localhost for testing). Open the page in a supported
browser, then select **Install app** or **Add to Home Screen**.

Android sharing requires HTTPS and a Chrome-supported PWA installation. Shared
PDF, text, CSV, HTML, Excel, and Word files are received through the manifest
share target and cached for the app to process.

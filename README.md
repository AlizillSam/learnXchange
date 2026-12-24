# LearnXchange

A frontend-only, responsive LearnXchange website for the IoBM pilot. It is a single-page site: `index.html` loads the route renderer, shared page data, and styles, which generate all routes in the browser. One `index.html` and one `404.html` are expected; the other required files are `styles.css` and the `src/` folder.

## Run locally

Serve this folder with a static file server, for example `python -m http.server 8000` from the project folder, then open `http://localhost:8000`. Opening `index.html` directly from File Explorer blocks JavaScript module loading in some browsers.

## Publish to GitHub Pages

1. Extract the ZIP on your computer.
2. Upload or commit **everything inside** the extracted folder to the repository root. The root should contain `index.html`, `404.html`, `styles.css`, `README.md`, and `src/` (including `src/data/`). Do not upload only the two HTML files or upload the ZIP as a single repository file.
3. In the repository’s Pages settings, publish from the branch and folder where `index.html` is located (usually the root of `main`).

All page routes are rendered from the app code and shared data. The site supports GitHub Pages project URLs such as `username.github.io/repository-name/` and refreshes on nested routes through the included `404.html`.

## WhatsApp forms

All contact, registration, newsletter, booking and match request actions open WhatsApp chat with **+92 304 0254101** and a prefilled message. The visitor reviews and sends it in WhatsApp. This project has no server, so form submissions are not stored and file uploads cannot be transferred; registration messages include the selected file name when provided.

## Frontend demo behavior

Wallet, bookings, listed teaching skills and selected preferences are saved in the browser's local storage. Skill Credits are simulated, non-cash and non-withdrawable. No actual payment, verification, matching, account creation or credit transfer takes place.

The showcase student profiles, session activity, testimonials and metrics are pilot examples/personas as indicated in the website specification; replace with confirmed pilot data before representing them as live activity.

# Synapse Linux website

A lightweight, responsive static website for Synapse Linux. It has Bulgarian copy, light and dark themes, and folder routes for the overview, features, downloads, installation, setup, desktop themes, project information, FAQ, quick start, and distro comparison.

## Preview

Open the checked-in `index.html` directly in a browser or serve this folder with any static web server. Internal page links target each folder's explicit `index.html`, so navigation also works from a local `file://` URL without a server. To rebuild the static pages from the EJS templates, run `npm install` and `npm run build`. GitHub Pages serves the resulting HTML directly; it does not need Node at runtime.

## Update links

Page links are written in the corresponding `views/pages/*.ejs` files or the shared navigation in `views/partials/`. Run `npm run build` after changing them so the static HTML pages stay in sync.

## Code layout

- `views/pages/*.ejs` contains one source file for each page; `views/layout.ejs` and `views/partials/` provide the shared page frame and navigation.
- `scripts/build.js` renders those templates into Bulgarian routes, matching English routes under `en/`, three architecture-specific ISO pages for each language, `sitemap.xml`, and `robots.txt`. Those static files are included for GitHub Pages.
- Each page gets its own title, search description, canonical URL, and social preview metadata; the homepage also includes WebSite structured data.
- `package.json` lists EJS and the `npm run build` command.
- `css/style.css` contains shared colors, components, page layouts, and responsive rules.
- `js/main.js` handles the theme preference, mobile navigation, and screenshot carousels.
- `assets/` contains the logo, wallpaper, and other images.

EJS runs only during the build. The published site is plain HTML, CSS, and JavaScript, so pages work on GitHub Pages and when opened locally.

## Pages

- `index.html` — overview
- `features/` — desktop and system features (`features/index.html`)
- `downloads/` — supported architecture profiles (`downloads/index.html`)
- `downloads/x86_64-v2/`, `downloads/x86_64-v3/`, and `downloads/arm64/` — ISO downloads, SHA-256 values, and torrent files. English versions are under `en/downloads/`.
- `install/` — installation steps and disk warnings (`install/index.html`)
- `setup/` — first-run setup, theme choices and Secure Boot instructions (`setup/index.html`)
- `quickstart/` — boot and Secure Boot help (`quickstart/index.html`)
- `themes/` — KDE Plasma theme choices with two screenshot slots per appearance (`themes/index.html`)
- `faq/` — frequently asked questions (`faq/index.html`)
- `compare/` — a side-by-side comparison with Linux Mint, EndeavourOS, Zorin OS, Garuda Linux, Ubuntu and Fedora KDE (`compare/index.html`)
- `project/` — source code, docs, issues, and license (`project/index.html`)

The theme gallery and Secure Boot guide use local screenshots under `assets/screenshots/`; their filenames and source are listed in [`assets/screenshots/README.md`](assets/screenshots/README.md). The quick start page keeps labeled placeholders for optional live-session, USB boot-menu, and Calamares screenshots. The build removes missing image requests so those slots never show broken images or generate 404s. Release torrent files are stored in `assets/downloads/torrents/`.

## Brand assets

`assets/synapse-logo.png` and `assets/synapse-wallpaper.webp` are optimized web copies of the official logo and wallpaper in the project's `branding/synapse/` folder. `assets/desktop-slide1.jpg` is a still frame from its installer slideshow video and is used on the features and quick start pages.

## ISO signing

ISO releases are cryptographically signed with the Synapse Linux MOK key.

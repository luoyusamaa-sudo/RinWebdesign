# SIGNAL LAB

SIGNAL LAB is a static web interaction generator for experimenting with cursor effects, grid backgrounds, motion presets, and exportable CSS / JavaScript.

The site is designed as a small digital playground: adjust the controls, preview the result live, then copy the generated code for use in another web page.

## Features

- Live preview canvas
- Cursor styles: Halo, Ring, Trail
- Background controls for grid density, noise, and accent color
- Motion presets: Soft, Pulse, Glitch
- One-click visual presets
- Generated CSS and JavaScript export
- Split-screen boot animation
- Ambient background music player
- Japanese-first interface with English technical labels

## Project Structure

```text
.
├── index.html
├── C01.css
├── script.js
├── icons/
├── images/
└── music/
```

## Run Locally

Because this is a static site, you can open `index.html` directly in a browser.

For a local server, run:

```bash
python -m http.server 4190
```

Then open:

```text
http://127.0.0.1:4190/
```

## Audio

Current background audio:

```text
music/the_mountain-ambient-technology-133250.mp3
```

If you replace the audio file, update the `<audio>` source in `index.html`.

## Notes

- `music/placeholder.wav` is ignored and not used by the page.
- The project has no build step and no external JavaScript dependencies.
- Google Fonts are loaded from the web.

## Deployment

This project can be deployed with any static hosting service, including GitHub Pages, Netlify, Vercel, or a simple web server.

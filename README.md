# Class Attendance

A class attendance register built with plain HTML, CSS and JavaScript. No framework, no build step, no backend — open `index.html` and it runs.

## Features

- Pick a date and mark each student **Present** or **Absent**; tapping the same button again clears the mark.
- Summary strip for the selected day: students, present, absent, attendance percentage.
- Add and remove students (name required, roll number optional), with a duplicate guard.
- **All present** marks the whole class in one action; **Clear day** wipes the selected day after a confirmation dialog.
- **History** lists every day with at least one mark. Click a row to jump back to that day.
- **Export CSV** downloads every marked record as `attendance-YYYY-MM-DD.csv`.
- Search filters the register by name or roll number.
- Light and dark theme, remembered per browser, defaulting to the system preference.
- Mobile navbar with a collapsible menu, and a page header that stacks on small screens.
- Print stylesheet, so the register prints cleanly without the interface around it.

## Design

- Palette is black, white and grey — no gradients, no background patterns or animations. The only colours are the two status colours on the Present and Absent buttons: green `#00a14f` and red `#fc0000` for their border, icon and label. They live in `--present` and `--absent` at the top of `style.css`.
- Typeface is **Lato** (400 / 700 / 900) loaded from Google Fonts.
- Icons are inline SVG symbols from a single sprite in `index.html`; there are no emoji and no icon-font dependency.
- Layout is a 1040px content column on a hairline-bordered grid, collapsing to a single column under 720px.

Colour tokens live at the top of `style.css` as CSS custom properties, in two blocks: `:root` for light and `[data-theme="dark"]` for dark. Change the palette there and the whole site follows.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Markup, SVG icon sprite, theme bootstrap script |
| `style.css` | Layout, light and dark themes, responsive and print rules |
| `script.js` | State, rendering, marking, history, CSV export, theme and menu behaviour |
| `favicon.svg` | Monochrome icon |
| `_headers` | Security and cache headers for Cloudflare Pages |

## Where the data lives

Records are stored in `localStorage` under `class-attendance-v1`; the theme choice is stored under `class-attendance-theme`. Nothing is sent to a server.

- Data stays in the browser and device you used, and survives a reload.
- Clearing site data, or opening the site in another browser, starts an empty register.
- The register opens with five sample students; remove them with the trash button and add your own.

## Deploy to Cloudflare Pages

Dashboard:

1. Push this folder to a Git repository (this one).
2. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Pick the repository. Framework preset: **None**. Build command: leave empty. Output directory: `/`.
4. **Save and Deploy**. The site goes live at `<project>.pages.dev`, and you can attach a custom domain under **Custom domains**.

Command line, without Git integration:

```bash
npx wrangler pages deploy . --project-name class-attendance
```

`_headers` is picked up automatically by Pages and applies:

- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `X-Frame-Options: SAMEORIGIN`
- `Permissions-Policy` denying camera, microphone and geolocation
- one-hour caching with revalidation for `style.css` and `script.js`

When you change the CSS or JS, bump the `?v=` query on the `<link>` and `<script>` tags in `index.html` so returning visitors pick up the new files.

## Version

v2.0.0

# Attendance Register

A small, dependency-free attendance register built with plain HTML, CSS and JavaScript. No build step, no framework, no backend.

## Run it

Open `index.html` in any browser. That's it.

Or serve the folder locally:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## What it does

- Pick a date and mark each student **Present** or **Absent** (tap the same chip again to clear it).
- Live summary for the chosen day: total, present, absent and attendance percentage.
- Add or remove students; each has a name and an optional roll number.
- **All present** marks everyone in one tap, **Clear day** wipes that day's marks.
- **History** lists every day you have marked, with counts and percentage. Click a row (or the Open link on desktop) to jump back to that day.
- **Export CSV** downloads every marked record as `attendance-YYYY-MM-DD.csv`, which opens in Excel or Google Sheets.
- Search filters the list by name or roll number.
- Responsive down to small phones, and follows the system dark/light theme.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure |
| `style.css` | Styling, responsive layout, dark mode |
| `script.js` | State, rendering, localStorage, CSV export |

## Where the data lives

Everything is stored in the browser's `localStorage` under the key `attendance-register-v1`. That means:

- Data stays on the device and browser you used, and survives a refresh or restart.
- Clearing site data, or opening the site in another browser, starts a fresh register.
- Nothing is sent to a server, so there is no login and nothing to pay for.

The register opens with five sample students so the page is not empty on first run. Remove them with the × button and add your own.

## Publishing it

The site is static, so any static host works. On GitHub Pages:

1. Repository → **Settings** → **Pages**.
2. Source: **Deploy from a branch**, branch `main`, folder `/ (root)`.
3. Save, then open `https://<your-username>.github.io/attendence/`.

## Version

v1.0.1

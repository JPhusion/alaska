# Alaska

The Honolulu → Alaska → Seattle itinerary (28 Aug – 12 Sep 2026) as an installable,
offline-capable web app. Plain document styling, system fonts, no build step —
nothing is fetched from any third party at runtime.

Live at **https://alaska.joshchans.com**

## Deploy

From this folder, one time:

```bash
git init -b main
git add -A
git commit -m "Alaska itinerary app"
gh repo create alaska --public --source=. --push
gh api -X POST repos/JPhusion/alaska/pages -f 'source[branch]=main' -f 'source[path]=/'
```

No `gh`? Create an empty **public** repo called `alaska` on github.com, then:

```bash
git init -b main && git add -A && git commit -m "Alaska itinerary app"
git remote add origin https://github.com/JPhusion/alaska.git
git push -u origin main
```

…and turn Pages on at **Settings → Pages → Source: Deploy from a branch → main / (root)**.

## DNS (Cloudflare — joshchans.com)

`alaska.joshchans.com` currently resolves to `103.249.238.18`, so there is an existing
record (or a wildcard) to replace.

| Type  | Name     | Content              | Proxy         |
|-------|----------|----------------------|---------------|
| CNAME | `alaska` | `jphusion.github.io` | **DNS only** (grey cloud) |

Grey cloud matters: with the orange proxy on, GitHub can't validate the domain and
can't issue the TLS certificate. Once **Settings → Pages → Enforce HTTPS** has gone
green (usually 10–30 min), you can switch the proxy back on if you want.

The `CNAME` file in this repo already contains `alaska.joshchans.com`, so Pages picks
up the custom domain on first deploy.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole app — markup, styles, itinerary data and logic in one file |
| `sw.js` | Service worker. Cache-first, so the app opens with no signal |
| `manifest.webmanifest` | Makes it installable, sets the name and icons |
| `icons/` | Home-screen icons (192, 512, apple-touch) |
| `CNAME` | Custom domain for GitHub Pages |
| `.nojekyll` | Stops Pages running Jekyll over the files |

## Weather, maps and gates

`index.html` carries three extra layers, all of which fail soft:

- **Weather.** Live forecast from Open-Meteo (no key, no account), cached in
  `localStorage`. Beyond the 16-day forecast window — and whenever the network
  is unavailable — it falls back to `WX_NORM`, ten-year averages baked into the
  page from ERA5 reanalysis (2015–2024, ±3-day window per date).
- **Maps.** Place names listed in `PLACES` become Google Maps links wherever
  they appear. Add a place by adding one line to that object.
- **Flight gates.** Alaska publishes gates on its own status page with no API
  key, but a browser can't read another origin, so the lookup goes through the
  CORS proxy named in `GATE_PROXY`. If the proxy, the page or the parse fails,
  the card falls back to a tap-to-enter gate stored in this browser, plus a
  direct link to the airline's status page. The countdown to departure,
  boarding and door-close is pure client-side arithmetic and always works.

Gate scraping is inherently brittle — `parseGate()` has three progressively
looser strategies and returns `null` rather than guessing.

## Editing the itinerary

The trip lives in one array near the top of the `<script>` block in `index.html`:

```js
const TRIP = [
  { n:1, date:"2026-08-28", leg:"Honolulu", title:"…", sub:"…", blocks:[
      { kind:"flight", t:"10:40 am", h:"Arrive Honolulu", items:["…"] },
  ]},
  …
];
```

- `kind` is `"plan"`, `"flight"` (salmon card) or `"book"` (teal rail, "BOOKED" badge)
- `t` is the time label, `h` the heading, `items` the bullets — all optional except `h`
- `leg` groups days in the "All days" sheet and labels the date chips
- `date` must be the real local calendar date; "today" is matched against the phone's date

**After any edit, bump the cache version in `sw.js`** (`sdn-v3` → `sdn-v4`) or installed
phones will keep serving the old copy. On the next load with signal they'll show a
"Itinerary updated — Reload" bar.

## Testing locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Service workers need http(s) — opening `index.html`
straight off disk will work but won't cache offline.

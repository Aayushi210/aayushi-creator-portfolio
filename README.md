# Aayu Universe ✦ Aayushi's creator portfolio

An interactive 3D home for all of Aayushi Karamchandani's creator pages: office and IT memes, lifestyle reels, life vlogs and Indore food.

**What's inside**
- A live three.js universe: a liquid, iridescent core with a planet orbiting it for every page. Hover a planet for its name, tap it to fly to that page.
- A cinematic loader, page-transition curtains, a colour "warp" when you open a link, a custom cursor and magnetic buttons.
- A horizontal scroll showcase with 3D tilt cards and CSS 3D phone and player mockups (stacks vertically on phones).
- Flip cards for her four content types, scroll-speed marquees and split-text reveals.
- Built for phones too: lighter 3D, no bloom, smaller particle counts, and quality drops automatically on slow devices.
- Respects "reduce motion": no smooth scroll, no pinned sections and a still 3D frame. Falls back to a gradient if WebGL is off.

## Edit the content

Everything the site shows lives in **`assets/js/data.js`**: names, handles, links, blurbs, colours, the "What I make" cards and the marquee words.

- Pinterest and Snapchat are set to `status: "soon"`. When they launch, set `status: "live"` and add the `url`.
- Follower counts are hidden. To show one, set `stat` (for example `"3.1K"`) **and** `statCheckedOn` (the day you checked it on the live page).
- Add an email for brand collabs in `profile.email`, and her engineer portfolio link in `profile.professionalPortfolio`, to show those buttons.
- The blurbs and headline are starter copy. Change them to her own words.

## Run it locally

No build step and no installs. The libraries (three.js r160, GSAP 3.12.5, Lenis 1.1.13) are vendored in `vendor/`.

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

(Opening `index.html` straight from the file system won't work, because ES modules need a server.)

## Put it online with GitHub Pages

1. Settings → General → Danger zone → **Change visibility** → Public (free GitHub Pages needs a public repo).
2. Settings → **Pages** → Source: *Deploy from a branch* → Branch: `main`, folder `/ (root)` → Save.
3. After a minute the site is at `https://aayushi210.github.io/aayushi-creator-portfolio/`.

## Structure

```
index.html            page shell
assets/css/style.css  all styles (palette at the top)
assets/js/data.js     ← the content you edit
assets/js/main.js     rendering, scroll, transitions, cursor, interactions
assets/js/scene.js    the 3D universe (three.js)
vendor/               three.js, GSAP, Lenis (with their licences)
```

Fonts: Syne, Instrument Serif and Manrope from Google Fonts.

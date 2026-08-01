# Tuba Mubashar — portfolio

Six pages, one site. A pink Windows 95 desktop, a pastel services sheet,
three arcade "Level" pages, and a pixel park with a working message box.
The taskbar sits at the bottom of every page and ties them all together.

## Run it

Double-click `index.html`. No server, no build step.

## Two things to set up

**1 · The contact form**

Right now the form checks what you type but has nowhere to send it.

1. Go to formspree.io and make a free form
2. Copy the endpoint URL it gives you
3. Open `index.html`, find `<form id="msgForm" action="">`
4. Paste the URL inside the quotes

Messages then arrive at tubamubashar87@gmail.com.

**2 · Your voice (optional)**

The voice is already cute — it's a cartoon voice, not the browser reading
a sentence. Each letter fires a soft pitched blip while the words type
themselves into the bubble, vowels going higher than the rest. That's how
handheld games did dialogue, and it sounds far sweeter than text-to-speech.

If you'd rather it were really you: record yourself saying
"Heyy! Tuba Mubashar here", save it as `assets/hello.mp3`, and the site
plays that instead. Nothing else to change.

## How to get around

| | |
|---|---|
| **Taskbar** | bottom of every page, always there |
| **Start button** | full menu of all six sections |
| **Desktop icons** | double-click any icon to jump to a section |
| **♪ button** | bottom right, turns all sound off |

## What's on screen at all times

- **Taskbar** at the bottom, on every page
- **Four pixel cats** stacked in a column, riding up the left edge of the
  screen on a loop
- **Gel blobs** drifting behind everything
- **Cherry blossom** falling on the first and last pages

Every page is sized to one laptop screen, so nothing scrolls inside a page.
The taskbar owns the bottom 44px and content stops above it.

## The pages

1. **Home** — the desktop. Click *click me* and she walks in and says hello.
2. **Services** — what you offer and what it costs.
3. **Level 01** — Graphic Designer.
4. **Level 2** — Web Developer.
5. **Level 03** — Marketing & Sales.
6. **Contact** — message box, playlist, links, and a pixel park with hills,
   sun, birds and blossom.

## Editing your info

Everything is plain text in `index.html`. Search for what you want to
change and type over it. The bits you'll most likely touch:

- **Prices** — `.svc-block` sections on the services page
- **Player / Role / Mission / Status** — the `hello-win` block on each level
- **Skills** — the `ticks` lists
- **Songs** — the `playlist` list at the bottom of the contact page

## Changing the look

`style.css`, the `:root` block at the very top. Every colour on every page
comes from that one list — change `--hot` and the whole site shifts with it.
That single rule is what keeps six very different pages looking like one site.

| Variable | Where you'll see it |
|---|---|
| `--hot` | the main pink — buttons, headings, coins |
| `--purple` `--deep` | outlines, shadows, the footer |
| `--cream` | window insides |
| `--night` | the arcade background |

Fonts: `--pixel` is Press Start 2P (headings only — it's unreadable small),
`--read` is VT323 (everything else, and it stays crisp down to 18px).

## The gel effect

Three layers, and none of them slow the page down:

- **Gel blobs** — big soft shapes behind every page that morph their own
  outline and drift around. This is the liquid feel.
- **A canvas on top** painting drifting light, and a ripple that spreads
  from every click and every mouse move.
- **Falling cherry blossom** on the first and last pages, and birds
  crossing the sky.

The first version used an SVG turbulence filter, which is what made
scrolling crawl — filters that big are very expensive. These do the same
job for almost nothing.

Everything switches off automatically for anyone who has reduced-motion on.

## Sound

All of it is generated live by the browser — no audio files, nothing to
load, nothing to go missing.

| When | What you hear |
|---|---|
| Hovering anything | a soft tick, quieter for big things like windows |
| Clicking a nav button | the two-note coin |
| Clicking anything else | a short blip |
| Pressing *click me* | a rising four-note run, then the voice |

Browsers block audio until a real click happens, which is exactly why the
front page opens with a button instead of talking on its own.

## Put it on GitHub Pages

1. Upload this whole folder to a new repo
2. Settings → Pages → Source: `main`, folder: `/root`
3. Live at `https://<username>.github.io/<repo>/`

## The music player

Bottom right corner, just above the ♪ button. Click it and the player opens
and starts playing.

**Put your song in — this is the reliable way:**

1. Download your mp3 (from Drive, wherever)
2. Rename it to exactly `song.mp3`
3. Drop it in the `assets` folder, next to the pictures

That's all. The player finds it, reads its length, and gives you play/pause,
ten seconds back and forward, and a bar you can click to jump around.

The Google Drive link is wired in as a second source, so it *may* play without
you doing anything — but Drive usually refuses to serve bigger files straight
to a webpage, and it won't work at all once the site is on GitHub Pages. The
local file is the one that always works.

If neither source loads, the player says so rather than sitting there silently.

The ♪ button mutes the song along with everything else.

## About the artwork

The three girl sprites came from images you sent — background removed and
pixelated to match. The three backgrounds (`bg-paint-sky`, `bg-hills`,
`bg-moon`) are the pixel art you supplied.

If any of that art came from Pinterest rather than being made by you, it's
worth tracking down who made it and either crediting them or swapping in
your own — a portfolio is the one place where that matters most.

Two things aren't in here, and can't be: a photo of Taylor Swift (pixelating
a photo doesn't change whose face it is) and the Powerpuff Girls (they belong
to Cartoon Network). The song box has you in headphones with a guitar and
stage lights instead, and the cats walk the border — which suits it better
anyway.

## Notes

- Fonts load from Google Fonts, so the first visit needs internet.
- Works on phones — the layout stacks and the heavier decoration drops away.
- The playlist links out to Spotify. To embed the real player, open a song
  in Spotify → Share → Embed track, and paste the iframe over the `<a>` tag.

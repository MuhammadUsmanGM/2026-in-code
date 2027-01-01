# 2026 in Code

An interactive archive of my first year as a professional developer, built for the [DEV New Year Challenge](https://dev.to/challenges/new-year-2026-12-30).

[Explore the archive at 2026.muhammadusmangm.dev](https://2026.muhammadusmangm.dev)

![Muhammad Usman’s 2026 archive and a lamp-lit developer desk](public/2026-in-code.jpg)

Scroll through my 3D desk to explore the year. The notebook opens on the day I first pushed code to GitHub. The monitor shows my 2026 contributions, the USB drive holds my open source projects, and the calendar marks my first freelance client. The archive closes with what I learned and my goals for 2027.

I built the site with Next.js, React, TypeScript, and Three.js. It follows your system theme and supports reduced motion on desktop and mobile.

## GitHub activity

The contribution graph uses a [saved copy of my 2026 GitHub calendar](app/github-2026.json). [app/activity.ts](app/activity.ts) calculates total contributions, active days, and the longest streak from that snapshot.

## Ask about 2026

The closing section includes a terminal powered by Google Gemini 3.1 Flash-Lite. If the model hits a quota limit or is unavailable, the server tries Gemini 3.5 Flash-Lite once using the same API key. It answers questions using the public profile, projects, GitHub statistics and relevant details from the portfolio. Each request includes only the current question and that context. The terminal reuses identical answers while the page is open.

# 2026 in Code

An interactive archive of my first year as a professional developer, built for the [DEV New Year Challenge](https://dev.to/challenges/new-year-2026-12-30).

[Explore the archive at 2026.muhammadusmangm.dev](https://2026.muhammadusmangm.dev)

![Muhammad Usman’s 2026 archive and a lamp-lit developer desk](public/2026-in-code.jpg)

Scroll through my 3D desk to explore the year. The notebook opens on the day I first pushed code to GitHub. The monitor shows my 2026 contributions, the USB drive holds my open source projects, and the calendar marks my first freelance client. The archive closes with what I learned and my goals for 2027.

I built the site with Next.js, React, TypeScript, and Three.js. It follows your system theme and supports reduced motion on desktop and mobile.

## GitHub activity and Snowflake insights

The monitor shows my [2026 GitHub contribution calendar](app/github-2026.json). Scroll once more to see the Snowflake chart. It compares monthly contributions, active days, weekend activity and peak days alongside project launches and DEV posts.

I used [Snowflake SQL](snowflake/archive.sql) to combine 365 days of GitHub activity with six repository creation dates, five DEV posts and the month I landed my first client. Grouping each source by month keeps multiple milestones from inflating contribution counts.

## Ask about 2026

The terminal on the 3D monitor answers questions about my projects, freelance work and lessons from the year. The conversation clears on refresh. Follow-up questions include up to three previous exchanges. It uses Gemini 3.1 Flash-Lite with Gemini 3.5 Flash-Lite as a fallback. For activity questions, it uses the same [Snowflake results](app/snowflake.json) as the chart.

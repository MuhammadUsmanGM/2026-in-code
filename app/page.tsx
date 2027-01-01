import { calendar, stats } from "./activity";
import Desk from "./desk";
import Terminal from "./terminal";

const articles = [
  [
    "code-stick · Offline AI on a USB drive",
    "https://dev.to/muhammadusmangm/i-built-a-usb-drive-that-runs-an-offline-ai-coding-agent-on-any-laptop-2al5",
  ],
  [
    "VidX · A simpler way to use FFmpeg",
    "https://dev.to/muhammadusmangm/i-built-a-cli-tool-so-i-never-have-to-write-ffmpeg-commands-again-4ec7",
  ],
  [
    "Three AI articles · ORCID, 2025",
    "https://orcid.org/0009-0006-9070-5160",
  ],
];

const projects = [
  // GitHub stars are a snapshot for the archive.
  [
    "claude-code-best-practices",
    "Claude Code Best Practices",
    "A handbook of workflows, settings and plugins",
    126,
  ],
  ["code-stick", "code-stick", "Offline AI coding agent on a USB drive", 66],
  ["portableai", "portable-ai", "Offline chatbot for Windows and macOS"],
  ["autonoma", "Autonoma", "Personal AI assistant for desktop tasks"],
  ["FerrumDB", "FerrumDB", "Embedded key-value database in Rust"],
  ["McpProbe", "MCPProbe", "CLI for testing MCP servers"],
] as const;

const profiles = [
  ["GitHub", "https://github.com/MuhammadUsmanGM"],
  ["LinkedIn", "https://www.linkedin.com/in/muhammadusmangm/"],
  ["Portfolio", "https://muhammadusmangm.dev"],
];

function ProfileLinks() {
  return profiles.map(([name, url]) => (
    <a key={url} href={url}>
      {name} <span aria-hidden="true">↗</span>
    </a>
  ));
}

export default function Home() {
  return (
    <main id="overview">
      <section className="hero" aria-label="2026 personal archive">
        <header>
          <a className="name" href="https://muhammadusmangm.dev">
            Muhammad Usman
          </a>
          <nav className="desktop-links" aria-label="Profiles">
            <ProfileLinks />
          </nav>
          <button popoverTarget="links" aria-label="Profile links">
            <span />
            <span />
          </button>
          <nav id="links" popover="auto" aria-label="Profiles">
            <ProfileLinks />
          </nav>
        </header>
        <div className="intro">
          <p>Personal archive</p>
          <h1>2026</h1>
          <h2>
            My first year as a<br />
            professional developer.
          </h2>
        </div>
        <Desk />
        <section className="chapter" aria-labelledby="first-commit">
          <time dateTime="2024-12-08">8th December 2024</time>
          <h2 id="first-commit">
            My first commit<span>.</span>
          </h2>
          <p>
            I joined PIAIC, built my first portfolio and pushed my first file to
            GitHub. I’ve since deleted the repository, but I still remember the
            date.
          </p>
          <p>
            I spent 2025 learning to code. In 2026, I wanted to work with my
            first client.
          </p>
        </section>
        <section className="chapter activity" aria-labelledby="github-year">
          <time dateTime="2026">January – December 2026</time>
          <h2 id="github-year">
            My year on GitHub<span>.</span>
          </h2>
          <dl>
            <div>
              <dt>Contributions</dt>
              <dd>{stats.total.toLocaleString("en-US")}</dd>
            </div>
            <div>
              <dt>Active days</dt>
              <dd>{stats.active}</dd>
            </div>
            <div>
              <dt>Longest streak</dt>
              <dd>{stats.longest} days</dd>
            </div>
          </dl>
          <svg
            viewBox="0 0 530 70"
            role="img"
            aria-label="Daily GitHub contributions in 2026, from January on the left to December on the right"
          >
            {calendar.map((day) => (
              <rect
                key={day.date}
                x={day.week * 10}
                y={day.row * 10}
                width="8"
                height="8"
                rx="1.5"
                fill={day.color}
              >
                <title>{`${day.date} · ${day.count} contributions`}</title>
              </rect>
            ))}
          </svg>
        </section>
        <section className="chapter projects" aria-labelledby="open-source">
          <time dateTime="2026">Selected projects · 2026</time>
          <h2 id="open-source">
            Open source<span>.</span>
          </h2>
          <ul>
            {projects.map(([repo, name, description, stars]) => (
              <li key={repo}>
                <a href={`https://github.com/MuhammadUsmanGM/${repo}`}>
                  <strong>
                    {name}
                    {stars && (
                      <span className="stars">
                        <span aria-hidden>★</span> {stars}
                        <span className="sr-only"> GitHub stars</span>
                      </span>
                    )}
                  </strong>
                  <small>{description}</small>
                  <span aria-hidden>↗</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
        <section className="chapter freelance" aria-labelledby="client-work">
          <time dateTime="2026-02">February 2026</time>
          <h2 id="client-work">
            My first client<span>.</span>
          </h2>
          <p>
            My first freelance client reached out on LinkedIn. I handled the
            frontend, backend and payment integration for my first paid project.
          </p>
          <p>
            By the end of 2026, I was working on two ongoing client projects
            while studying software engineering.
          </p>
        </section>
        <section className="chapter stack" aria-labelledby="my-stack">
          <time dateTime="2026">Tools I used · 2026</time>
          <h2 id="my-stack">
            My tech stack<span>.</span>
          </h2>
          <dl>
            <div>
              <dt>Python &amp; FastAPI</dt>
              <dd>
                Python was my first language. I used FastAPI to build the
                backend for Autonoma.
              </dd>
            </div>
            <div>
              <dt>TypeScript &amp; Node.js</dt>
              <dd>I used both to build code-stick, my offline coding agent.</dd>
            </div>
            <div>
              <dt>React &amp; Next.js</dt>
              <dd>I built client websites and this 3D archive.</dd>
            </div>
            <div>
              <dt>Rust</dt>
              <dd>I learned the basics by building FerrumDB.</dd>
            </div>
          </dl>
        </section>
        <section className="chapter beyond" aria-labelledby="beyond-title">
          <h2 id="beyond-title">
            Beyond code<span>.</span>
          </h2>
          <h3>Selected articles</h3>
          <ul>
            {articles.map(([title, href]) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {title}
                  <span aria-hidden>↗</span>
                </a>
              </li>
            ))}
          </ul>
          <h3>Hackathons</h3>
          <p>
            I built Autonoma so my PIAIC hackathon agent could run on less
            powerful computers.
          </p>
          <a
            href="https://dev.to/muhammadusmangm/notion-reverse-autopilot-ai-that-watches-your-chaos-and-builds-order-3nej"
            target="_blank"
            rel="noopener noreferrer"
          >
            Notion Reverse Autopilot · DEV Challenge
            <span aria-hidden>↗</span>
          </a>
        </section>
        <section className="chapter lessons" aria-labelledby="lessons-title">
          <time dateTime="2026">Looking back · 2026</time>
          <h2 id="lessons-title">
            What I learned<span>.</span>
          </h2>
          <p>
            I had a timetable for university and deadlines for client work. I
            kept waiting for a quieter week to start my own product.
          </p>
          <p>
            The biggest lesson I learned this year was to take the commitments I
            make to myself as seriously as the ones I make to others.
          </p>
        </section>
        <section className="chapter goals" aria-labelledby="goals-title">
          <time dateTime="2027">Looking ahead</time>
          <h2 id="goals-title">
            Goals for 2027<span>.</span>
          </h2>
          <p>My goal for 2027 is to build and launch a product of my own.</p>
          <p>
            I’ll set aside time for it every week and treat that time as a
            commitment, just as I do with client work.
          </p>
          <p>
            I’ll start with one problem, build a simple first version and use
            feedback from early users to decide what to improve.
          </p>
        </section>
        <footer className="chapter closing" aria-labelledby="closing-title">
          <h2 id="closing-title">
            See you in <span>2027.</span>
          </h2>
          <p>
            Thanks for following my first year as a professional developer.
            Let’s stay in touch.
          </p>
          <ul>
            {profiles.map(([name, url]) => (
              <li key={name}>
                <a href={url}>
                  {name} <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
          <Terminal />
        </footer>
        <a className="explore" href="#closer">
          <span>↓</span> Scroll to explore
        </a>
        <a className="explore next" href="#activity">
          <span>↓</span> GitHub activity
        </a>
        <a className="explore to-projects" href="#projects">
          <span>↓</span> Open source projects
        </a>
        <a className="explore to-calendar" href="#freelancing">
          <span>↓</span> Freelancing
        </a>
        <a className="explore to-stack" href="#tech-stack">
          <span>↓</span> Tech stack
        </a>
        <a className="explore to-beyond" href="#beyond">
          <span>↓</span> Beyond code
        </a>
        <a className="explore to-lessons" href="#lessons">
          <span>↓</span> Lessons learned
        </a>
        <a className="explore to-goals" href="#goals">
          <span>↓</span> Goals for 2027
        </a>
        <a className="explore to-closing" href="#closing">
          <span>↓</span> Closing note
        </a>
        <a className="explore back" href="#overview">
          <span>↑</span> Back to overview
        </a>
      </section>
      <div id="closer" />
      <div id="activity" />
      <div id="projects" />
      <div id="freelancing" />
      <div id="tech-stack" />
      <div id="beyond" />
      <div id="lessons" />
      <div id="goals" />
      <div id="closing" />
    </main>
  );
}

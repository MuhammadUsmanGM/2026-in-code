"use client";

import { useState, type ReactNode } from "react";
import months from "./snowflake.json";
import monitor from "./terminal.module.css";
import styles from "./insights.module.css";

const highest = Math.max(...months.map((m) => m.total));

export default function Insights({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [events, setEvents] = useState(false);
  const [index, select] = useState(
    months.findIndex((m) => m.total === highest),
  );
  const current = months[index];
  const previous = months[index - 1];
  const diff = previous ? current.total - previous.total : 0;
  return (
    <>
      <section className="chapter activity" aria-labelledby="github-year">
        {children}
        <button
          className={monitor.launch + " " + styles.launch}
          aria-expanded={open}
          aria-controls="insights"
          onClick={() => {
            setOpen(!open);
            setEvents(false);
          }}
        >
          <span aria-hidden>▥</span>{" "}
          {open ? "Explore contributions" : "Explore insights"}
        </button>
      </section>
      <section
        id="insights"
        className={styles.screen}
        hidden={!open}
        aria-label="GitHub insights for 2026"
      >
        <div className={styles.content}>
          <div className={styles.heading} aria-live="polite">
            <strong>
              {current.month} · {current.total}
            </strong>
            <span>Snowflake</span>
          </div>
          <div className={styles.caption}>
            Contributions{" "}
            {current.total === highest
              ? "· Highest month"
              : previous
                ? "· " + (diff > 0 ? "+" : "") + diff + " vs " + previous.month
                : ""}
          </div>
          {events ? (
            <div className={styles.events}>
              {current.events.map((e) => (
                <div key={e.title}>
                  <span>
                    {e.day || "Feb"} ·{" "}
                    {e.kind === "month"
                      ? "Work"
                      : e.kind === "repo"
                        ? "Repo"
                        : e.kind}
                  </span>
                  {e.title}
                </div>
              ))}
            </div>
          ) : (
            <div
              className={styles.chart}
              role="group"
              aria-label="Select a month"
            >
              {months.map((m, i) => (
                <button
                  key={m.month}
                  aria-pressed={i === index}
                  aria-label={m.month + ", " + m.total + " contributions"}
                  title={m.month + " · " + m.total}
                  onClick={() => select(i)}
                >
                  <i style={{ height: (m.total / highest) * 73 + "%" }} />
                  {m.month.slice(0, 3)}
                </button>
              ))}
            </div>
          )}
          <div className={styles.metrics}>
            <div>
              Active days<b>{current.active}</b>
            </div>
            <div>
              Sat + Sun
              <b>
                {current.weekend} ·{" "}
                {Math.round((100 * current.weekend) / current.total)}%
              </b>
            </div>
            <div>
              Peak day
              <b>
                {current.peak} · {current.month.slice(0, 3)}{" "}
                {Number(current.date.slice(-2))}
              </b>
            </div>
            {current.events.length > 0 && (
              <button onClick={() => setEvents(!events)}>
                {events
                  ? "← Chart"
                  : current.events.length === 1
                    ? "1 event →"
                    : current.events.length + " events →"}
              </button>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

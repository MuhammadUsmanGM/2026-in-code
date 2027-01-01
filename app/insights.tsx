"use client";

import { useRef, useState } from "react";
import months from "./snowflake.json";
import monitor from "./terminal.module.css";
import styles from "./insights.module.css";

const highest = Math.max(...months.map((m) => m.total));
export default function Insights() {
  const panel = useRef<HTMLDialogElement>(null);
  const [index, select] = useState(
    months.findIndex((m) => m.total === highest),
  );
  const current = months[index];
  const previous = months[index - 1];
  const diff = previous ? current.total - previous.total : 0;
  return (
    <>
      <button
        className={monitor.launch + " " + styles.launch}
        aria-haspopup="dialog"
        onClick={() => panel.current?.showModal()}
      >
        <span aria-hidden>▥</span> Explore insights
      </button>
      <dialog
        ref={panel}
        data-screen=""
        aria-label="GitHub insights for 2026"
        className={monitor.window}
      >
        <div className={monitor.bar}>
          GitHub / 2026{" "}
          <button
            aria-label="Close insights"
            onClick={() => panel.current?.close()}
          >
            ×
          </button>
        </div>
        <div className={styles.content}>
          <div className={styles.source}>Analyzed with Snowflake</div>
          <div className={styles.title}>
            {current.month} <b>{current.total}</b>
          </div>
          <div className={styles.caption}>
            Contributions{" "}
            {current.total === highest
              ? "· Highest month"
              : previous
                ? "· " + (diff > 0 ? "+" : "") + diff + " vs " + previous.month
                : ""}
          </div>
          <div
            className={styles.chart}
            role="group"
            aria-label="Select a month"
          >
            {months.map((m, i) => (
              <button
                key={m.month}
                aria-pressed={index === i}
                aria-label={m.month + ", " + m.total + " contributions"}
                title={m.month + " · " + m.total}
                onClick={() => select(i)}
              >
                <i style={{ height: (m.total / highest) * 78 + "%" }} />
                {m.month.slice(0, 3)}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            <div className={styles.metrics}>
              <div>
                Active days<b>{current.active}</b>
              </div>
              <div>
                Sat + Sun<b>{current.weekend}</b>
              </div>
              <div>
                Peak day
                <b>
                  {current.peak} · {current.month.slice(0, 3)}{" "}
                  {Number(current.date.slice(-2))}
                </b>
              </div>
            </div>
            <div className={styles.caption}>
              Weekend contributions ·{" "}
              {Math.round((100 * current.weekend) / current.total)}% of{" "}
              {current.month}’s total
            </div>
            {current.events.map((e) => (
              <div className={styles.event} key={e.title}>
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
        </div>
      </dialog>
    </>
  );
}

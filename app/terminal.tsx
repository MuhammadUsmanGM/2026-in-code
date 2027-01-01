"use client";

import { recentHistory, type Exchange } from "./chat-history";
import { useLayoutEffect, useRef, useState } from "react";
import styles from "./terminal.module.css";

const prompts = [
  "How did you land your first client?",
  "Which month had the most contributions?",
  "What will change in 2027?",
];

function Reply({ text }: { text: string }) {
  const links =
    /\[([^\]\n]+)\]\((https?:\/\/(?:[^\s<>()]|\([^\s<>()]*\))+)\)|\b(?:https?:\/\/|www\.)[^\s<>"'`]+/gi;
  const parts = [];
  let start = 0;
  for (const match of text.matchAll(links)) {
    const [raw, label, destination] = match;
    // Leave sentence punctuation outside bare URLs, preserving paired parentheses.
    let url = destination ?? raw.replace(/[.,;:!?\]}]+$/, "");
    while (url.endsWith(")") && url.split(")").length > url.split("(").length)
      url = url.slice(0, -1);
    const href = /^www\./i.test(url) ? "https://" + url : url;
    if (!URL.canParse(href)) continue;
    parts.push(
      text.slice(start, match.index),
      <a
        key={match.index}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
      >
        {label ?? url}
      </a>,
    );
    start = match.index + (destination ? raw.length : url.length);
  }
  return (
    <>
      {parts}
      {text.slice(start)}
    </>
  );
}

export default function Terminal() {
  const log = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  const [turns, setTurns] = useState<(Exchange & { failed?: boolean })[]>([]);
  const [examples, setExamples] = useState(true);
  const [pending, setPending] = useState("");
  const suggestions = useRef(new Map<string, string>());

  useLayoutEffect(() => {
    const el = log.current!;
    const scroll = () => {
      if (follow.current) el.scrollTop = el.scrollHeight;
    };
    scroll();
    // The visible area changes as the phone keyboard opens and closes.
    const observer = new ResizeObserver(scroll);
    observer.observe(el);
    return () => observer.disconnect();
  }, [turns, pending, examples]);

  async function ask(value: string) {
    const question = value.trim();
    if (!question || pending) return;
    follow.current = true;
    setExamples(false);
    function append(answer: string, failed = false) {
      setTurns((previous) => [...previous, { question, answer, failed }]);
    }
    // Only fixed, standalone examples are safe to reuse across contexts.
    const cached = suggestions.current.get(question);
    if (cached) return append(cached);
    setPending(question);
    const history = recentHistory(turns.filter((turn) => !turn.failed));
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, history }),
      });
      if (res.status === 429)
        return append("Question limit reached. Try again later.", true);
      if (res.status === 503)
        return append("The archive terminal isn't connected yet.", true);
      if (!res.ok) throw new Error();
      const { answer } = await res.json();
      if (prompts.includes(question)) suggestions.current.set(question, answer);
      append(answer);
    } catch {
      append("Couldn't reach Gemini. Please try again.", true);
    } finally {
      setPending("");
    }
  }

  return (
    <section
      id="archive-terminal"
      className={styles.window}
      aria-labelledby="terminal-title"
    >
      <div className={styles.bar}>
        <span id="terminal-title">usman ~/2026</span>
        <a href="#overview">Overview ↑</a>
        <a href="#closing" aria-label="Close terminal">
          ×
        </a>
      </div>
      <div className={styles.body}>
        <div className={styles.hint}>
          Ask about my year<span aria-hidden>_</span>
        </div>
        <div className={styles.notice}>
          Powered by Google Gemini. Please leave out personal details.
        </div>
        <div
          ref={log}
          className={styles.log}
          role="log"
          aria-label="Conversation"
          tabIndex={0}
          onScroll={(event) => {
            const el = event.currentTarget;
            follow.current =
              el.scrollHeight - el.scrollTop - el.clientHeight < 24;
          }}
        >
          {turns.map((turn, index) => (
            <div className={styles.output} key={index}>
              <div className={styles.question}>{turn.question}</div>
              <Reply text={turn.answer} />
            </div>
          ))}
          {pending && (
            <div className={styles.output}>
              <div className={styles.question}>{pending}</div>
              Reading the archive…
            </div>
          )}
          {examples &&
            prompts.map((prompt) => (
              <button
                key={prompt}
                className={styles.prompt}
                onClick={() => ask(prompt)}
              >
                {prompt}
              </button>
            ))}
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const input = event.currentTarget.elements.namedItem(
              "question",
            ) as HTMLInputElement;
            if (!input.value.trim()) return;
            void ask(input.value);
            input.value = "";
            input.blur();
          }}
        >
          <span aria-hidden>&gt;</span>
          <input
            name="question"
            aria-label="Ask about 2026"
            placeholder={
              turns.length ? "Ask another question" : "Type a question"
            }
            maxLength={200}
            autoComplete="off"
            required
            disabled={!!pending}
          />
          <button aria-label="Send question" disabled={!!pending}>
            ↵
          </button>
        </form>
        {turns.length > 0 && (
          <button
            className={styles.reset}
            disabled={!!pending}
            onClick={() => {
              follow.current = true;
              setExamples(!examples);
            }}
          >
            {examples ? "Hide examples" : "Show examples"}
          </button>
        )}
      </div>
    </section>
  );
}

"use client";

import { useRef, useState } from "react";
import styles from "./terminal.module.css";

const prompts = [
  "How did you land your first client?",
  "Which month had the most contributions?",
  "What will change in 2027?",
];

export default function Terminal() {
  const dialog = useRef<HTMLDialogElement>(null);
  const answers = useRef(new Map<string, string>());
  const [question, setQuestion] = useState("");
  const [reply, setReply] = useState("");
  const [reused, setReused] = useState(false);
  const [pending, setPending] = useState(false);

  async function ask(value: string) {
    const text = value.trim();
    if (!text || pending) return;
    setQuestion(text);
    const cached = answers.current.get(text);
    setReused(Boolean(cached));
    if (cached) return setReply(cached);
    setPending(true);
    setReply("");
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text }),
      });
      if (res.status === 429)
        return setReply("Question limit reached. Try again later.");
      if (res.status === 503)
        return setReply("The archive terminal isn't connected yet.");
      if (!res.ok) throw new Error();
      const { answer } = await res.json();
      answers.current.set(text, answer);
      setReply(answer);
    } catch {
      setReply("Couldn't reach Gemini. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button
        className={styles.launch}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <span aria-hidden>&gt;_</span> Ask about 2026
      </button>
      <dialog
        id="archive-terminal"
        data-screen=""
        ref={dialog}
        className={styles.window}
        aria-labelledby="terminal-title"
      >
        <div className={styles.bar}>
          <span id="terminal-title">usman ~/2026</span>
          <button
            aria-label="Close terminal"
            onClick={() => dialog.current?.close()}
          >
            <span aria-hidden>×</span>
          </button>
        </div>
        <div className={styles.body}>
          <div className={styles.hint}>
            Ask about my year<span aria-hidden>_</span>
          </div>
          <div className={styles.notice}>
            Powered by Google Gemini. Please leave out personal details.
          </div>
          <div className={styles.log}>
            {!question &&
              prompts.map((prompt) => (
                <button
                  key={prompt}
                  className={styles.prompt}
                  onClick={() => ask(prompt)}
                >
                  {prompt}
                </button>
              ))}
            <div role="status" className={styles.output}>
              {question && <div className={styles.question}>{question}</div>}
              {pending ? "Reading the archive…" : reply}
              {reused && (
                <div className={styles.notice}>
                  Saved answer from this session
                </div>
              )}
            </div>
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
                question ? "Ask another question" : "Type a question"
              }
              maxLength={200}
              autoComplete="off"
              required
              disabled={pending}
            />
            <button aria-label="Send question" disabled={pending}>
              ↵
            </button>
          </form>
          {question && (
            <button
              className={styles.reset}
              disabled={pending}
              onClick={() => {
                setQuestion("");
                setReply("");
              }}
            >
              Show examples
            </button>
          )}
        </div>
      </dialog>
    </>
  );
}

export type Exchange = { question: string; answer: string };

// Keep the transcript intact on screen. Only send a small window to Gemini.
export function recentHistory(history: unknown): Exchange[] {
  if (!Array.isArray(history)) return [];
  return history.slice(-3).flatMap((entry) => {
    if (typeof entry?.question !== "string" || typeof entry.answer !== "string")
      return [];
    const question = entry.question.trim().slice(0, 200);
    const answer = entry.answer.trim().slice(0, 300);
    return question && answer ? [{ question, answer }] : [];
  });
}

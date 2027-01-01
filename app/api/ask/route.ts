import { recentHistory } from "../../chat-history";
import { archiveContext } from "./context";

const primary = "gemini-3.1-flash-lite";
const fallback = "gemini-3.5-flash-lite";

// Best-effort quota guard per server instance, shared across visitors.
const recent: number[] = [];

export async function POST(request: Request) {
  const started = Date.now();
  let model = primary;
  function fail(status: number, reason: string, providerStatus?: number) {
    console.warn("[archive/ask]", {
      model,
      status,
      reason,
      providerStatus,
      durationMs: Date.now() - started,
    });
    return new Response(null, { status });
  }

  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return fail(415, "content_type");
  if (Number(request.headers.get("content-length")) > 12288)
    return fail(413, "size_limit");

  const body = await request.json().catch(() => null);
  const question =
    typeof body?.question === "string" ? body.question.trim() : "";
  if (!question || question.length > 200) return fail(400, "invalid_question");

  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return fail(503, "missing_key");

  const now = Date.now();
  while (recent.length && recent[0] <= now - 60_000) recent.shift();
  if (recent.length >= 10) return fail(429, "local_rate_limit");
  recent.push(now);

  const history = recentHistory(body.history);
  // Include the previous topic for short follow-ups such as "How many?".
  const topic =
    question.length < 60 && history.length
      ? history[history.length - 1].question + " " + question
      : question;
  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: archiveContext(topic) }] },
    contents: [
      ...history.flatMap((turn) => [
        { role: "user", parts: [{ text: turn.question }] },
        { role: "model", parts: [{ text: turn.answer }] },
      ]),
      { role: "user", parts: [{ text: question }] },
    ],
    generationConfig: {
      thinkingConfig: { thinkingLevel: "MINIMAL" },
      maxOutputTokens: 128,
    },
  });

  const generate = (name: string) => {
    return fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${name}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
        body: payload,
      },
    );
  };

  try {
    let response = await generate(primary).catch(() => null);
    // One retry for quota or availability failures, never for rejected prompts.
    if (
      !response ||
      [404, 408, 429].includes(response.status) ||
      response.status >= 500
    ) {
      console.info("[archive/ask]", {
        model,
        fallback,
        providerStatus: response?.status ?? "network_error",
      });
      model = fallback;
      response = await generate(fallback);
    }
    if (!response.ok)
      return fail(
        response.status === 429 ? 429 : 502,
        "gemini_error",
        response.status,
      );
    const result = await response.json();
    const answer = result.candidates?.[0]?.content?.parts
      ?.filter((part: { thought?: boolean }) => !part.thought)
      .map((part: { text?: string }) => part.text)
      .join("")
      .trim();
    if (!answer) return fail(502, "empty_answer", response.status);
    console.info("[archive/ask]", {
      model,
      status: 200,
      durationMs: Date.now() - started,
      inputTokens: result.usageMetadata?.promptTokenCount,
      outputTokens: result.usageMetadata?.candidatesTokenCount,
    });
    return Response.json({ answer });
  } catch {
    return fail(502, "gemini_unavailable");
  }
}

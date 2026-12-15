export type AiInterpretMode = "daily" | "question_short" | "question_long";

export interface AiInterpretRequest {
  mode: AiInterpretMode;
  question?: string;
  contextSummary: string;
}

export interface AiInterpretResponse {
  text: string;
  demo: boolean;
}

export async function fetchAiInterpretation(
  body: AiInterpretRequest,
): Promise<AiInterpretResponse> {
  const res = await fetch("/api/ai/interpret", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      (err as { error?: string }).error ?? "Interprétation IA indisponible.",
    );
  }
  return res.json() as Promise<AiInterpretResponse>;
}
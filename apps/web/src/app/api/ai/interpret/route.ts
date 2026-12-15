import { NextResponse } from "next/server";
import { z } from "zod";

const BodySchema = z.object({
  mode: z.enum(["daily", "question_short", "question_long"]),
  question: z.string().max(2000).optional(),
  contextSummary: z.string().max(8000),
});

function mockInterpretation(
  mode: z.infer<typeof BodySchema>["mode"],
  question: string | undefined,
  context: string,
): string {
  const lead =
    mode === "daily"
      ? "Interprétation du jour"
      : mode === "question_short"
        ? "Court terme (7–30 j)"
        : "Long terme (3–12 mois)";

  const q = question?.trim()
    ? `Votre question : « ${question.trim()} »\n\n`
    : "";

  return `${lead} (mode démo — configurez OPENAI_API_KEY pour une réponse IA réelle)\n\n${q}À partir de votre lecture :\n${context.slice(0, 1200)}\n\n— Posture suggérée : clarifier l’intention, agir sur une seule ligne mobile, puis vérifier à J+3.\n— Kairos reste un miroir ; la décision vous appartient.`;
}

export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Corps JSON invalide." }, { status: 400 });
  }

  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Paramètres invalides." }, { status: 400 });
  }

  const { mode, question, contextSummary } = parsed.data;

  if (
    (mode === "question_short" || mode === "question_long") &&
    !question?.trim()
  ) {
    return NextResponse.json(
      { error: "Une question est requise pour ce mode." },
      { status: 400 },
    );
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      text: mockInterpretation(mode, question, contextSummary),
      demo: true,
    });
  }

  const system = `Tu es l'assistant Kairos+ : tu interprètes des lectures Yi Jing / BaZi déjà calculées côté client. Tu ne inventes pas de tirage. Tu réponds en français, style calme et stratégique, 2–4 paragraphes. Mode: ${mode}.`;

  const userContent =
    mode === "daily"
      ? `Contexte déterministe:\n${contextSummary}\n\nRédige l'interprétation IA du jour.`
      : `Contexte:\n${contextSummary}\n\nQuestion: ${question}\n\nHorizon: ${mode === "question_short" ? "7-30 jours" : "3-12 mois"}.`;

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        messages: [
          { role: "system", content: system },
          { role: "user", content: userContent },
        ],
        temperature: 0.6,
        max_tokens: 900,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("OpenAI error", errText);
      return NextResponse.json({
        text: mockInterpretation(mode, question, contextSummary),
        demo: true,
      });
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const text =
      data.choices?.[0]?.message?.content?.trim() ??
      mockInterpretation(mode, question, contextSummary);

    return NextResponse.json({ text, demo: false });
  } catch (e) {
    console.error(e);
    return NextResponse.json({
      text: mockInterpretation(mode, question, contextSummary),
      demo: true,
    });
  }
}
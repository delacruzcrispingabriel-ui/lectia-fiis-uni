import { NextRequest, NextResponse } from "next/server";
import {
  llamaConfiguration,
  llmService,
  TutorError,
  type ConversationTurn,
} from "@/lib/ai/llm-service";
export async function GET() {
  return NextResponse.json(llamaConfiguration(), {
    headers: { "Cache-Control": "no-store" },
  });
}
export async function POST(req: NextRequest) {
  try {
    if (Number(req.headers.get("content-length")) > 220000)
      return NextResponse.json(
        { error: "La consulta supera el tamaño permitido." },
        { status: 413 },
      );
    const { message, context, history = [] } = await req.json();
    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 6000 ||
      typeof context?.sectionContent !== "string" ||
      !context.sectionContent.trim() ||
      context.sectionContent.length > 100000 ||
      typeof context.documentTitle !== "string" ||
      typeof context.sectionTitle !== "string"
    )
      return NextResponse.json(
        {
          error:
            "Selecciona una lectura y escribe una consulta de hasta 6000 caracteres.",
        },
        { status: 400 },
      );
    if (
      !Array.isArray(history) ||
      history.length > 20 ||
      history.some(
        (turn: ConversationTurn) =>
          !turn ||
          !["user", "assistant"].includes(turn.role) ||
          typeof turn.content !== "string" ||
          turn.content.length > 10000,
      )
    )
      return NextResponse.json(
        { error: "El historial no es válido." },
        { status: 400 },
      );
    const response = await llmService.generateGuidance(
      message.trim(),
      context,
      history,
    );
    return NextResponse.json({ success: true, response });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof TutorError
            ? error.message
            : "No se pudo procesar la consulta.",
      },
      { status: error instanceof TutorError ? error.status : 400 },
    );
  }
}

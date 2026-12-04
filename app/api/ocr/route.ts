import { NextResponse } from "next/server";
export async function POST() {
  return NextResponse.json(
    {
      error:
        "Usa Escanear imagen. El reconocimiento se ejecuta en tu navegador y permite corregir el texto antes de guardarlo.",
    },
    { status: 410 },
  );
}

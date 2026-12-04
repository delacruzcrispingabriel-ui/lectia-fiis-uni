import { NextRequest, NextResponse } from "next/server";
import { extractText, getDocumentProxy } from "unpdf";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  try {
    if (Number(request.headers.get("content-length")) > 16 * 1024 * 1024)
      return NextResponse.json(
        { error: "El archivo debe pesar hasta 15 MB." },
        { status: 413 },
      );
    const data = await request.formData();
    const file = data.get("file");
    if (!(file instanceof File) || !file.size || file.size > 15 * 1024 * 1024)
      return NextResponse.json(
        { error: "Selecciona un PDF o TXT de hasta 15 MB." },
        { status: 400 },
      );
    if (/\.txt$/i.test(file.name)) {
      const text = (await file.text()).trim();
      if (!text)
        return NextResponse.json(
          { error: "El archivo TXT está vacío." },
          { status: 422 },
        );
      if (text.length > 400000)
        return NextResponse.json(
          { error: "Divide el texto en partes de hasta 400 000 caracteres." },
          { status: 413 },
        );
      return NextResponse.json({ text, pages: [text], pageCount: 1 });
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (
      !/\.pdf$/i.test(file.name) ||
      new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-"
    )
      return NextResponse.json(
        { error: "Selecciona un PDF válido o un archivo TXT." },
        { status: 415 },
      );
    const pdf = await getDocumentProxy(bytes);
    try {
      if (pdf.numPages > 250)
        return NextResponse.json(
          { error: "Divide el PDF en archivos de hasta 250 páginas." },
          { status: 413 },
        );
      const result = await extractText(pdf, { mergePages: false });
      const pages = Array.isArray(result.text) ? result.text : [result.text];
      const text = pages.join("\n\n").trim();
      if (!text)
        return NextResponse.json(
          {
            error:
              "El PDF contiene imágenes sin texto seleccionable. Usa Escanear imagen con una foto o captura de la página.",
          },
          { status: 422 },
        );
      if (text.length > 400000)
        return NextResponse.json(
          { error: "Divide el PDF en partes más pequeñas." },
          { status: 413 },
        );
      return NextResponse.json({ text, pages, pageCount: result.totalPages });
    } finally {
      await pdf.loadingTask.destroy();
    }
  } catch {
    return NextResponse.json(
      {
        error:
          "No se pudo leer el archivo. Si está protegido, exporta una copia sin contraseña.",
      },
      { status: 422 },
    );
  }
}

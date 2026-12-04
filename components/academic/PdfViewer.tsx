"use client";
import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { LoaderCircle } from "lucide-react";

export default function PdfViewer({
  file,
  page,
}: {
  file: Blob;
  page: number;
}) {
  const container = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [document, setDocument] = useState<PDFDocumentProxy | null>(null);
  const [width, setWidth] = useState(600);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    let task:
      ReturnType<(typeof import("pdfjs-dist"))["getDocument"]> | undefined;
    async function load() {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const buffer = new Uint8Array(await file.arrayBuffer());
        task = pdfjs.getDocument({ data: buffer });
        const result = await task.promise;
        if (active) setDocument(result);
      } catch {
        if (active) {
          setError(
            "No se pudo mostrar el PDF original. Puedes consultar su texto extraído o descargar el archivo.",
          );
          setLoading(false);
        }
      }
    }
    load();
    return () => {
      active = false;
      task?.destroy();
    };
  }, [file]);
  useEffect(() => {
    if (!container.current) return;
    const observer = new ResizeObserver((entries) =>
      setWidth(Math.max(200, entries[0].contentRect.width - 32)),
    );
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!document || !canvas.current) return;
    let active = true;
    let renderTask:
      | ReturnType<Awaited<ReturnType<PDFDocumentProxy["getPage"]>>["render"]>
      | undefined;
    async function render() {
      setLoading(true);
      setError("");
      try {
        const pdfPage = await document!.getPage(page);
        if (!active || !canvas.current) return;
        const viewport = pdfPage.getViewport({ scale: 1 });
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        const scaled = pdfPage.getViewport({
          scale: (width / viewport.width) * ratio,
        });
        canvas.current.width = scaled.width;
        canvas.current.height = scaled.height;
        canvas.current.style.width = `${width}px`;
        canvas.current.style.height = `${scaled.height / ratio}px`;
        renderTask = pdfPage.render({
          canvas: canvas.current,
          viewport: scaled,
        });
        await renderTask.promise;
      } catch (cause) {
        if (
          active &&
          !(
            cause instanceof Error &&
            cause.name === "RenderingCancelledException"
          )
        )
          setError(
            "No se pudo renderizar esta página. Consulta el texto o descarga el original.",
          );
      } finally {
        if (active) setLoading(false);
      }
    }
    render();
    return () => {
      active = false;
      renderTask?.cancel();
    };
  }, [document, page, width]);
  return (
    <div className="pdf-canvas-viewer" ref={container}>
      {loading && (
        <div className="pdf-loading" role="status">
          <LoaderCircle size={19} className="spin" />
          Cargando página…
        </div>
      )}
      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}
      <canvas
        ref={canvas}
        aria-label={`Página ${page} del PDF original`}
        role="img"
      />
    </div>
  );
}

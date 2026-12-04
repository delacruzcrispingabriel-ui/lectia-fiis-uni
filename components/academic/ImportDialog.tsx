"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  FileText,
  ImagePlus,
  LoaderCircle,
  UploadCloud,
  X,
  Check,
  ScanText,
} from "lucide-react";
import { useAcademic } from "./AcademicProvider";
import type { Material } from "@/lib/academic/types";

export default function ImportDialog() {
  const { upload, setUpload, data, addMaterial } = useAcademic();
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"file" | "text" | "scan">("file");
  const [courseId, setCourseId] = useState("");
  const [week, setWeek] = useState(1);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [pages, setPages] = useState<string[]>([]);
  const [file, setFile] = useState<File>();
  const [kind, setKind] = useState<Material["kind"]>("texto");
  const [pageCount, setPageCount] = useState(1);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const course = data.courses.find((c) => c.id === courseId);
  useEffect(() => {
    if (upload) {
      // Sincroniza el formulario y el diálogo nativo con la solicitud de apertura.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMode(upload.mode || "file");
      setCourseId(upload.courseId || data.courses[0]?.id || "");
      setWeek(upload.week || 1);
      setTitle("");
      setText("");
      setPages([]);
      setFile(undefined);
      setError("");
      setPageCount(1);
      setKind("texto");
      dialog.current?.showModal();
    } else dialog.current?.close();
  }, [upload, data.courses]);
  function close() {
    if (!busy) setUpload(null);
  }
  async function readFile(selected?: File) {
    if (!selected) return;
    setError("");
    if (selected.size > 15 * 1024 * 1024 || !selected.size) {
      setError("Selecciona un archivo de hasta 15 MB.");
      return;
    }
    const image = /^image\/(jpeg|png|webp)$/.test(selected.type);
    if (!image && !/\.(pdf|txt)$/i.test(selected.name)) {
      setError("Usa PDF, TXT o una imagen JPG, PNG o WEBP.");
      return;
    }
    setBusy(
      image ? "Preparando el escáner…" : "Extrayendo el texto del archivo…",
    );
    setText("");
    setPages([]);
    setFile(undefined);
    try {
      let extracted: string;
      let extractedPages: string[];
      let count = 1;
      if (image) {
        const { createWorker } = await import("tesseract.js");
        const worker = await createWorker(["spa", "eng"], 1, {
          workerPath: "/ocr/worker.min.js",
          corePath: "/ocr/core",
          langPath: "/ocr/lang",
          logger: (progress) => {
            if (progress.status === "recognizing text")
              setBusy(
                `Reconociendo texto · ${Math.round(progress.progress * 100)} %`,
              );
          },
        });
        try {
          const result = await worker.recognize(selected, { rotateAuto: true });
          extracted = result.data.text.trim();
          extractedPages = [extracted];
        } finally {
          await worker.terminate();
        }
        setMode("scan");
      } else {
        const body = new FormData();
        body.append("file", selected);
        const response = await fetch("/api/materials/extract", {
          method: "POST",
          body,
        });
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.error || "No se pudo extraer el texto.");
        extracted = result.text;
        extractedPages = result.pages;
        count = result.pageCount;
      }
      if (!extracted.trim())
        throw new Error(
          "No se encontró texto legible. Prueba con una imagen más nítida y buena iluminación.",
        );
      if (extracted.length > 400000)
        throw new Error("Divide el material en partes más pequeñas.");
      setFile(selected);
      setKind(
        image ? "imagen" : /\.pdf$/i.test(selected.name) ? "pdf" : "texto",
      );
      setText(extracted);
      setPages(extractedPages);
      setPageCount(count);
      setTitle(selected.name.replace(/\.[^.]+$/, "").replace(/[_-]/g, " "));
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo procesar el material.",
      );
    } finally {
      setBusy("");
      if (input.current) input.current.value = "";
      if (camera.current) camera.current.value = "";
    }
  }
  async function save(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!text.trim() || !title.trim() || !course) {
      setError("Completa el título, el curso y el texto del material.");
      return;
    }
    setBusy("Guardando material…");
    try {
      const unchanged = pages.join("\n\n").trim() === text.trim();
      const id = await addMaterial({
        courseId,
        week,
        title: title.trim(),
        text: text.trim(),
        pages: unchanged ? pages : [text.trim()],
        kind,
        fileName: file?.name,
        file,
        pageCount,
      });
      setUpload(null);
      router.push(`/lectura/${id}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo guardar.");
    } finally {
      setBusy("");
    }
  }
  return (
    <dialog
      ref={dialog}
      className="import-dialog"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === dialog.current) close();
      }}
    >
      <form onSubmit={save}>
        <header className="dialog-header">
          <div>
            <span className="eyebrow">TU MATERIAL DE ESTUDIO</span>
            <h2>Agregar material</h2>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Cerrar"
            onClick={close}
            disabled={Boolean(busy)}
          >
            <X size={21} />
          </button>
        </header>
        <div className="dialog-body">
          <div
            className="import-tabs"
            role="tablist"
            aria-label="Origen del material"
          >
            {(
              [
                ["file", "Subir archivo", FileText],
                ["text", "Pegar texto", ScanText],
                ["scan", "Escanear imagen", Camera],
              ] as const
            ).map(([value, label, Icon]) => (
              <button
                type="button"
                role="tab"
                aria-selected={mode === value}
                className={mode === value ? "selected" : ""}
                key={value}
                onClick={() => setMode(value)}
                disabled={Boolean(busy)}
              >
                <Icon size={17} />
                {label}
              </button>
            ))}
          </div>
          <div className="form-grid">
            <label>
              Curso
              <select
                required
                value={courseId}
                onChange={(event) => {
                  setCourseId(event.target.value);
                  setWeek(1);
                }}
                disabled={Boolean(busy)}
              >
                {data.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Semana
              <select
                value={week}
                onChange={(event) => setWeek(Number(event.target.value))}
                disabled={Boolean(busy)}
              >
                {Array.from({ length: course?.weeks || 16 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    Semana {i + 1}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <input
            ref={input}
            type="file"
            className="sr-only"
            accept={
              mode === "scan"
                ? "image/jpeg,image/png,image/webp"
                : ".pdf,.txt,image/jpeg,image/png,image/webp"
            }
            aria-label="Seleccionar archivo"
            onChange={(event) => readFile(event.target.files?.[0])}
            disabled={Boolean(busy)}
          />
          <input
            ref={camera}
            type="file"
            className="sr-only"
            accept="image/*"
            capture="environment"
            aria-label="Tomar fotografía"
            onChange={(event) => readFile(event.target.files?.[0])}
            disabled={Boolean(busy)}
          />
          {mode !== "text" && (
            <div
              className={`drop-zone ${dragging ? "dragging" : ""}`}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                if (!busy) readFile(event.dataTransfer.files[0]);
              }}
            >
              {busy ? (
                <LoaderCircle size={28} className="spin" />
              ) : mode === "scan" ? (
                <ImagePlus size={30} />
              ) : (
                <UploadCloud size={30} />
              )}
              <strong>
                {busy ||
                  (mode === "scan"
                    ? "Digitaliza una página de tu lectura"
                    : "Arrastra tu material aquí")}
              </strong>
              <span>
                {mode === "scan"
                  ? "JPG, PNG o WEBP · hasta 15 MB"
                  : "PDF o TXT · hasta 15 MB"}
              </span>
              {!busy && (
                <div className="button-row">
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => input.current?.click()}
                  >
                    {file ? "Cambiar archivo" : "Seleccionar archivo"}
                  </button>
                  {mode === "scan" && (
                    <button
                      type="button"
                      className="button secondary"
                      onClick={() => camera.current?.click()}
                    >
                      <Camera size={16} />
                      Tomar foto
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
          {file && (
            <div className="file-ready">
              <Check size={16} />
              <span>
                {file.name} · {pageCount}{" "}
                {pageCount === 1 ? "página" : "páginas"}
              </span>
            </div>
          )}
          <label>
            Título del material
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Por ejemplo, desarrollo y desigualdad"
              maxLength={180}
              required
              disabled={Boolean(busy)}
            />
          </label>
          <label>
            {mode === "text"
              ? "Texto de la lectura"
              : "Revisa y corrige el texto extraído"}
            <textarea
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                if (!file) setKind("texto");
              }}
              rows={mode === "text" ? 10 : 6}
              required
              maxLength={400000}
              placeholder="Pega aquí la lectura o selecciona un archivo para extraer el texto."
              disabled={Boolean(busy)}
            />
          </label>
          {mode === "scan" && (
            <p className="muted small">
              El reconocimiento se realiza en tu navegador. Revisa nombres,
              cifras y fórmulas antes de guardar.
            </p>
          )}
          {error && (
            <p role="alert" className="error-message">
              {error}
            </p>
          )}
        </div>
        <footer className="dialog-footer">
          <button
            className="button secondary"
            type="button"
            onClick={close}
            disabled={Boolean(busy)}
          >
            Cancelar
          </button>
          <button
            className="button primary"
            type="submit"
            disabled={Boolean(busy) || !text.trim() || !course}
          >
            {busy ? (
              <LoaderCircle size={16} className="spin" />
            ) : (
              <Check size={16} />
            )}
            Guardar y estudiar
          </button>
        </footer>
      </form>
    </dialog>
  );
}

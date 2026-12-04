"use client";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Bot,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Lightbulb,
  LoaderCircle,
  Send,
  Settings2,
} from "lucide-react";
import { useAcademic } from "./AcademicProvider";
import PdfViewer from "./PdfViewer";
import type { Material, Message } from "@/lib/academic/types";

function readingParts(material: Material) {
  if (material.kind === "pdf" && material.pages.length > 1)
    return material.pages;
  const paragraphs = material.text.split(/\n\s*\n/).filter((p) => p.trim());
  const result: string[] = [];
  let current = "";
  for (const paragraph of paragraphs) {
    if (current.length + paragraph.length > 5000 && current) {
      result.push(current);
      current = "";
    }
    if (paragraph.length > 10000) {
      if (current) {
        result.push(current);
        current = "";
      }
      for (let start = 0; start < paragraph.length; start += 5000)
        result.push(paragraph.slice(start, start + 5000));
    } else current += (current ? "\n\n" : "") + paragraph;
  }
  if (current) result.push(current);
  return result.length ? result : [material.text];
}
function Chat({
  material,
  source,
  sectionLabel,
}: {
  material: Material;
  source: string;
  sectionLabel: string;
}) {
  const { data, updateMaterial } = useAcademic();
  const course = data.courses.find((c) => c.id === material.courseId);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [config, setConfig] = useState<{
    configured: boolean;
    model: string;
  } | null>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const active = useRef(true);
  const controller = useRef<AbortController | null>(null);
  const lock = useRef(false);
  useEffect(() => {
    active.current = true;
    fetch("/api/chat")
      .then((r) => r.json())
      .then((result) => {
        if (active.current) setConfig(result);
      })
      .catch(() => {
        if (active.current)
          setError("No se pudo comprobar la conexión del tutor.");
      });
    return () => {
      active.current = false;
      controller.current?.abort();
    };
  }, []);
  useEffect(() => {
    if (scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight;
  }, [material.messages, busy]);
  async function send(content: string, retry = false) {
    if (!content.trim() || lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    const user: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };
    const history = retry ? material.messages.slice(0, -1) : material.messages;
    const pending = retry ? material.messages : [...material.messages, user];
    try {
      if (!retry)
        await updateMaterial(material.id, {
          messages: pending,
          lastOpened: new Date().toISOString(),
        });
      if (active.current) setInput("");
      controller.current = new AbortController();
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.current.signal,
        body: JSON.stringify({
          message: content,
          context: {
            documentTitle: material.title,
            sectionTitle: sectionLabel,
            sectionContent: source,
            currentMethod: material.strategy,
            course: course?.name,
            week: material.week,
          },
          history: history
            .slice(-12)
            .map(({ role, content }) => ({ role, content })),
        }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "No se pudo enviar la consulta.");
      if (active.current)
        await updateMaterial(material.id, {
          messages: [
            ...pending,
            {
              id: crypto.randomUUID(),
              role: "assistant",
              content: result.response.content,
              createdAt: new Date().toISOString(),
            },
          ],
        });
    } catch (cause) {
      if (
        active.current &&
        !(cause instanceof DOMException && cause.name === "AbortError")
      )
        setError(
          cause instanceof Error
            ? cause.message
            : "No se pudo contactar con el tutor.",
        );
    } finally {
      lock.current = false;
      if (active.current) setBusy(false);
    }
  }
  const prompts = [
    "Ayúdame a identificar la idea central",
    "Hazme una pregunta inferencial",
    "Explícame un concepto con un ejemplo del texto",
  ];
  const last = material.messages.at(-1);
  return (
    <section className="chat-panel" aria-label="Tutor de lectura">
      <header className="chat-header">
        <span className="chat-avatar">
          <Bot size={21} />
        </span>
        <div>
          <h2>Conversa con LectIA</h2>
          <p>
            {config?.configured
              ? "Tutor con Llama · Lectura académica"
              : "Tutor con Llama · Pendiente de configurar"}
          </p>
        </div>
        <Link
          href="/configuracion"
          className="icon-button"
          style={{ marginLeft: "auto" }}
          aria-label="Configurar tutor"
        >
          <Settings2 size={17} />
        </Link>
      </header>
      <div className="chat-strategy">
        <BookOpen size={14} />
        <span>{sectionLabel}</span>
        <select
          aria-label="Estrategia de lectura"
          value={material.strategy}
          onChange={(e) =>
            updateMaterial(material.id, { strategy: e.target.value }).catch(
              (cause) => setError(cause.message),
            )
          }
        >
          {[
            "Preguntas guiadas",
            "Lectura activa",
            "Resumen progresivo",
            "Mapa conceptual",
            "Análisis crítico",
          ].map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
      </div>
      <div className="chat-messages" ref={scroll} role="log" aria-live="polite">
        {!material.messages.length ? (
          <div className="chat-welcome">
            <BookOpen size={32} />
            <h3>Dale espacio a tus preguntas.</h3>
            <p>
              Explora las ideas de esta lectura, pide una pista o contrasta tu
              interpretación.
            </p>
            <div className="prompt-buttons">
              {prompts.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => send(prompt)}
                  disabled={busy}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          material.messages.map((message) => (
            <div className={`message ${message.role}`} key={message.id}>
              {message.role === "assistant" && (
                <span className="message-label">LECTIA</span>
              )}
              {message.role === "assistant" ? (
                <div className="message-markdown">
                  <ReactMarkdown skipHtml>{message.content}</ReactMarkdown>
                </div>
              ) : message.content}
            </div>
          ))
        )}
        {busy && (
          <div className="message assistant" role="status">
            <LoaderCircle
              size={15}
              className="spin"
              style={{ display: "inline-block", marginRight: 8 }}
            />
            Leyendo tu consulta…
          </div>
        )}
      </div>
      {error && (
        <div className="error-message chat-error" role="alert">
          {error}
          {last?.role === "user" && (
            <button
              className="text-button"
              disabled={busy}
              onClick={() => send(last.content, true)}
            >
              Reintentar consulta
            </button>
          )}
        </div>
      )}
      {!config?.configured && config && (
        <div className="chat-error muted small">
          <Link href="/configuracion" className="text-button">
            Configurar la conexión con Llama
          </Link>
        </div>
      )}
      {!!material.messages.length && (
        <div className="prompt-buttons">
          <button
            disabled={busy}
            onClick={() => send("Dame una pista basada en este fragmento.")}
          >
            Pedir una pista
          </button>
          <button
            disabled={busy}
            onClick={() =>
              send(
                "Evalúa mi última respuesta según precisión conceptual, evidencia del texto y razonamiento. Explica qué puedo mejorar.",
              )
            }
          >
            Revisar mi respuesta
          </button>
          <button
            disabled={busy}
            onClick={() =>
              send(
                "Hazme una pregunta crítica sobre este texto y espera mi respuesta.",
              )
            }
          >
            Practicar
          </button>
        </div>
      )}
      <form
        className="chat-compose"
        onSubmit={(event) => {
          event.preventDefault();
          send(input);
        }}
      >
        <div className="chat-input-wrap">
          <textarea
            rows={2}
            maxLength={6000}
            aria-label="Tu mensaje al tutor"
            placeholder="Pregunta sobre la lectura…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();
                send(input);
              }
            }}
          />
          <button
            className="send-button"
            aria-label="Enviar mensaje"
            disabled={busy || !input.trim()}
          >
            <Send size={16} />
          </button>
        </div>
        <p>
          Verifica las respuestas con tu lectura. Tus preguntas se envían al
          servicio de Llama.
        </p>
      </form>
    </section>
  );
}
export default function StudyWorkspace({ id }: { id: string }) {
  const { data, updateMaterial } = useAcademic();
  const material = data.materials.find((m) => m.id === id);
  const course = data.courses.find((c) => c.id === material?.courseId);
  const [mode, setMode] = useState<"text" | "original">("text");
  const [global, setGlobal] = useState(
    material ? material.text.length <= 60000 : true,
  );
  const [url, setUrl] = useState("");
  const [notes, setNotes] = useState(material?.notes || "");
  const [noteStatus, setNoteStatus] = useState("");
  const [error, setError] = useState("");
  const parts = useMemo(
    () => (material ? readingParts(material) : []),
    [material],
  );
  const section = Math.min(
    material?.section || 0,
    Math.max(0, parts.length - 1),
  );
  useEffect(() => {
    if (material)
      updateMaterial(id, { lastOpened: new Date().toISOString() }).catch(
        (cause) => setError(cause.message),
      );
    // Registra la apertura una sola vez por lectura, sin reescribirla al guardar notas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  useEffect(() => {
    if (!material?.file) return;
    const objectUrl = URL.createObjectURL(material.file);
    // El enlace depende del ciclo de vida del Blob externo y se revoca al salir.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [material?.file]);
  if (!material)
    return (
      <main className="page">
        <div className="empty-state">
          <FileText size={32} />
          <h1>Lectura no encontrada</h1>
          <p>Selecciona un material de tu biblioteca.</p>
          <Link href="/biblioteca" className="button primary">
            Abrir biblioteca
          </Link>
        </div>
      </main>
    );
  const source = global ? material.text : parts[section];
  const sectionLabel = global
    ? "Texto completo"
    : `${material.kind === "pdf" ? "Página" : "Fragmento"} ${section + 1} de ${parts.length}`;
  return (
    <main className="workspace-page">
      <div className="breadcrumb">
        <Link href="/cursos">Mis cursos</Link>
        <ChevronRight size={13} />
        <Link href={`/cursos/${course?.id}`}>{course?.name}</Link>
        <ChevronRight size={13} />
        <strong>Semana {material.week}</strong>
      </div>
      <div className="study-top">
        <div>
          <h1>{material.title}</h1>
          <p>
            {course?.name} · Semana {material.week} ·{" "}
            {material.kind === "pdf"
              ? `${material.pageCount} páginas`
              : "Material de lectura"}
          </p>
        </div>
        <button
          className={`button ${material.completed ? "secondary" : "primary"}`}
          onClick={() =>
            updateMaterial(id, { completed: !material.completed }).catch(
              (cause) => setError(cause.message),
            )
          }
        >
          {material.completed ? <CheckCheck size={17} /> : <Check size={17} />}{" "}
          {material.completed ? "Lectura completada" : "Marcar como completada"}
        </button>
      </div>
      {error && (
        <p role="alert" className="error-message">
          {error}
        </p>
      )}
      <div className="study-grid">
        <div>
          <section className="reader-panel" aria-label="Visor de lectura">
            <header className="reader-toolbar">
              <div className="reader-toggle">
                <button
                  className={mode === "text" ? "active" : ""}
                  onClick={() => setMode("text")}
                >
                  Lectura
                </button>
                {url && material.kind === "pdf" && (
                  <button
                    className={mode === "original" ? "active" : ""}
                    onClick={() => {
                      setMode("original");
                      setGlobal(false);
                    }}
                  >
                    PDF original
                  </button>
                )}
              </div>
              <label>
                Modo
                <select
                  aria-label="Modo de lectura"
                  value={global ? "global" : "sections"}
                  onChange={(e) => setGlobal(e.target.value === "global")}
                >
                  <option
                    value="global"
                    disabled={material.text.length > 100000}
                  >
                    Texto completo
                    {material.text.length > 100000 ? " (muy extenso)" : ""}
                  </option>
                  <option value="sections">
                    Por {material.kind === "pdf" ? "páginas" : "fragmentos"}
                  </option>
                </select>
              </label>
              {url && (
                <a
                  className="icon-button"
                  href={url}
                  download={material.fileName || "material"}
                  aria-label="Descargar material original"
                >
                  <Download size={16} />
                </a>
              )}
            </header>
            {mode === "original" && url ? (
              <PdfViewer file={material.file!} page={section + 1} />
            ) : (
              <article className="reader-body">
                <span className="eyebrow">{sectionLabel}</span>
                <h2>{material.title.replace(" · ejemplo", "")}</h2>
                {(source || "Esta página no contiene texto seleccionable.")
                  .split(/\n\s*\n/)
                  .filter(Boolean)
                  .map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
              </article>
            )}
            {!global && (
              <footer className="reader-footer">
                <button
                  className="icon-button"
                  aria-label="Fragmento anterior"
                  disabled={section === 0}
                  onClick={() =>
                    updateMaterial(id, { section: section - 1 }).catch(
                      (cause) => setError(cause.message),
                    )
                  }
                >
                  <ChevronLeft size={17} />
                </button>
                <span>{sectionLabel}</span>
                <button
                  className="icon-button"
                  aria-label="Fragmento siguiente"
                  disabled={section >= parts.length - 1}
                  onClick={() =>
                    updateMaterial(id, { section: section + 1 }).catch(
                      (cause) => setError(cause.message),
                    )
                  }
                >
                  <ChevronRight size={17} />
                </button>
              </footer>
            )}
            <details className="reader-tools">
              <summary>Mis notas de lectura</summary>
              <textarea
                aria-label="Notas de lectura"
                placeholder="Anota una idea, una duda o una relación con el curso…"
                value={notes}
                maxLength={30000}
                onChange={(e) => {
                  setNotes(e.target.value);
                  setNoteStatus("Cambios sin guardar");
                }}
              />
              <div className="button-row">
                <button
                  className="button secondary"
                  onClick={async () => {
                    try {
                      await updateMaterial(id, { notes });
                      setNoteStatus("Notas guardadas");
                    } catch (cause) {
                      setError(
                        cause instanceof Error
                          ? cause.message
                          : "No se pudo guardar.",
                      );
                    }
                  }}
                >
                  Guardar notas
                </button>
                <span className="note-status" role="status">
                  {noteStatus}
                </span>
              </div>
            </details>
          </section>
          <aside className="study-methods">
            <h3>
              <Lightbulb size={17} />
              Una pregunta para leer con criterio
            </h3>
            <p>
              ¿Qué evidencia del texto sostiene tu interpretación? Selecciona
              una idea y contrástala con el tutor.
            </p>
          </aside>
        </div>
        <Chat
          material={material}
          source={source || "Esta página no contiene texto."}
          sectionLabel={sectionLabel}
        />
      </div>
    </main>
  );
}

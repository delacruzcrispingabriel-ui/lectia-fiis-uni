"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BookOpen,
  Camera,
  CheckCheck,
  FileText,
  Highlighter,
  HelpCircle,
  MessageSquareText,
  Network,
  ScanLine,
} from "lucide-react";
import { useAcademic } from "./AcademicProvider";

export function ScannerPage() {
  const { setUpload, data } = useAcademic();
  return (
    <main className="page">
      <section className="scanner-intro">
        <span className="scanner-icon">
          <ScanLine size={35} />
        </span>
        <span className="eyebrow">DE LA PÁGINA A TU ESPACIO</span>
        <h1>Digitaliza tus lecturas</h1>
        <p>
          Convierte una foto o captura en texto editable. Revisa el resultado y
          guárdalo en la semana de tu curso.
        </p>
        <button
          className="button primary"
          disabled={!data.courses.length}
          onClick={() => setUpload({ mode: "scan" })}
        >
          <Camera size={17} />
          Escanear imagen
        </button>
        {!data.courses.length && (
          <p>
            <Link className="text-button" href="/cursos">
              Primero crea un curso
            </Link>
          </p>
        )}
        <div className="scanner-steps">
          <article>
            <Camera size={23} />
            <h3>Fotografía o carga</h3>
            <p>
              Usa una imagen nítida, bien iluminada y con la página completa.
            </p>
          </article>
          <article>
            <FileText size={23} />
            <h3>Revisa el texto</h3>
            <p>
              Corrige lo reconocido, especialmente nombres, cifras y símbolos.
            </p>
          </article>
          <article>
            <BookOpen size={23} />
            <h3>Guarda y estudia</h3>
            <p>Elige curso y semana. Lleva tus preguntas al tutor.</p>
          </article>
        </div>
        <p className="small muted">
          El reconocimiento de imágenes se ejecuta localmente en tu navegador.
        </p>
      </section>
    </main>
  );
}

const methods = [
  {
    name: "Preguntas guiadas",
    icon: HelpCircle,
    description:
      "Recorre la lectura con preguntas literales, inferenciales y críticas. Pide pistas progresivas antes de contrastar tu respuesta.",
    example:
      "¿Qué relación establece el autor entre estos dos conceptos? ¿Qué parte del texto la sostiene?",
  },
  {
    name: "Lectura activa",
    icon: Highlighter,
    description:
      "Reconoce la tesis, distingue evidencias y registra dudas. Usa tus notas para construir una interpretación propia.",
    example:
      "Ayúdame a distinguir la afirmación central y los argumentos que la sustentan.",
  },
  {
    name: "Resumen progresivo",
    icon: FileText,
    description:
      "Redacta una síntesis por fragmento y contrástala con el texto. Identifica omisiones y conexiones entre las partes.",
    example:
      "Este es mi resumen del fragmento. ¿Qué idea importante debo incorporar y por qué?",
  },
  {
    name: "Mapa conceptual",
    icon: Network,
    description:
      "Pide una estructura textual de conceptos y relaciones para construir tu propio mapa de la lectura.",
    example:
      "Organiza los conceptos del texto por jerarquía e indica cómo se relacionan.",
  },
];
export function MethodsPage() {
  return (
    <main className="page">
      <div className="page-top">
        <div>
          <span className="eyebrow">HERRAMIENTAS PARA PENSAR</span>
          <h1>Estrategias de lectura</h1>
          <p>
            Elige una estrategia desde el tutor y aplícala sobre tu material.
          </p>
        </div>
        <Link href="/biblioteca" className="button primary">
          <BookOpen size={16} />
          Elegir una lectura
        </Link>
      </div>
      <div className="method-grid">
        {methods.map(({ name, icon: Icon, description, example }) => (
          <article className="method-card" key={name}>
            <Icon size={27} />
            <h2>{name}</h2>
            <p>{description}</p>
            <blockquote>{example}</blockquote>
          </article>
        ))}
      </div>
    </main>
  );
}

export function HistoryPage() {
  const { data } = useAcademic();
  const materials = data.materials
    .filter((m) => m.lastOpened)
    .sort((a, b) => b.lastOpened!.localeCompare(a.lastOpened!));
  return (
    <main className="page">
      <div className="page-top">
        <div>
          <span className="eyebrow">TU RECORRIDO DE LECTURA</span>
          <h1>Actividad reciente</h1>
          <p>Última consulta de cada material y conversaciones guardadas.</p>
        </div>
      </div>
      {materials.length ? (
        materials.map((material) => (
          <article className="timeline-item" key={material.id}>
            <span className="eyebrow">
              {new Date(material.lastOpened!).toLocaleString("es-PE", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </span>
            <h3>{material.title}</h3>
            <p>
              {data.courses.find((c) => c.id === material.courseId)?.name} ·
              Semana {material.week} · {material.messages.length} mensajes
              {material.completed ? " · Completado" : ""}
            </p>
            <Link href={`/lectura/${material.id}`} className="text-button">
              Retomar lectura
            </Link>
          </article>
        ))
      ) : (
        <div className="empty-state">
          <MessageSquareText size={34} />
          <h2>Tu recorrido empieza con una lectura</h2>
          <p>Al abrir un material, podrás retomarlo desde aquí.</p>
          <Link href="/biblioteca" className="button primary">
            Ver biblioteca
          </Link>
        </div>
      )}
    </main>
  );
}

export function SettingsPage() {
  const [config, setConfig] = useState<{
    configured: boolean;
    model: string;
  } | null>(null);
  const [error, setError] = useState("");
  function check() {
    return fetch("/api/chat")
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then((result) => {
        setError("");
        setConfig(result);
      })
      .catch(() => setError("No se pudo comprobar la configuración del servidor."));
  }
  useEffect(() => {
    check();
  }, []);
  return (
    <main className="page">
      <div className="page-top">
        <div>
          <span className="eyebrow">TU ESPACIO DE LECTURA</span>
          <h1>Configuración</h1>
          <p>Conexión del tutor y almacenamiento de tus materiales.</p>
        </div>
      </div>
      <section className="settings-panel">
        <h2>Tutor con Llama de Meta</h2>
        <div
          className={`connection-status ${config?.configured ? "connected" : ""}`}
        >
          <span />
          {config
            ? config.configured
              ? "Credencial configurada en el servidor"
              : "Falta configurar la credencial"
            : "Comprobando configuración…"}
        </div>
        <p>
          En la carpeta del proyecto, crea <code>.env.local</code> con la clave
          de tu cuenta de Llama y un modelo habilitado para ella. Reinicia el
          servidor después de guardar.
        </p>
        <pre>{`LLAMA_API_KEY=tu_clave\nLLAMA_MODEL=Llama-4-Maverick-17B-128E-Instruct-FP8\nLLAMA_BASE_URL=https://api.llama.com/v1`}</pre>
        {config && <p className="small">Modelo configurado · {config.model}</p>}
        <p>
          La clave permanece en el servidor. El tutor recibe tu consulta, el
          historial reciente y el texto completo o fragmento que tienes
          seleccionado.
        </p>
        <div className="button-row">
          <button className="button secondary" onClick={check}>
            Comprobar configuración
          </button>
          <a
            className="text-button"
            href="https://llama.developer.meta.com/"
            target="_blank"
            rel="noreferrer"
          >
            Portal de desarrolladores de Llama
          </a>
        </div>
        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}
      </section>
      <section className="settings-panel">
        <h2>Materiales y privacidad</h2>
        <p>
          Tus cursos, archivos, notas y conversaciones se guardan en este
          navegador mediante IndexedDB. Se conservan al recargar. Borrar los
          datos del sitio elimina esta biblioteca. El espacio es local a este
          dispositivo.
        </p>
        <p>
          Los PDF se procesan en el servidor local para extraer su texto. El
          reconocimiento de imágenes se realiza en el navegador. Las consultas
          al tutor envían el material seleccionado al proveedor de Llama
          configurado.
        </p>
        <p>
          LectIA es un proyecto académico orientado a estudiantes de la
          FIIS-UNI. Los cursos iniciales y las lecturas de ejemplo permiten
          explorar sus funciones.
        </p>
      </section>
    </main>
  );
}

export function StatisticsPage() {
  const { data } = useAcademic();
  const done = data.materials.filter((m) => m.completed).length;
  const messages = data.materials.reduce(
    (count, m) => count + m.messages.filter((v) => v.role === "user").length,
    0,
  );
  return (
    <main className="page">
      <div className="page-top">
        <div>
          <span className="eyebrow">TU ACTIVIDAD REAL</span>
          <h1>Progreso de lectura</h1>
          <p>Datos calculados a partir de tus materiales y conversaciones.</p>
        </div>
      </div>
      <div className="stat-grid">
        {[
          [data.materials.length, "Materiales guardados", FileText],
          [done, "Marcados como completados", CheckCheck],
          [messages, "Consultas al tutor", MessageSquareText],
        ].map(([value, label, Icon]) => {
          const I = Icon as typeof FileText;
          return (
            <div className="stat-card" key={String(label)}>
              <span className="stat-icon">
                <I size={20} />
              </span>
              <div>
                <div className="stat-value">{String(value)}</div>
                <div className="stat-label">{String(label)}</div>
              </div>
            </div>
          );
        })}
      </div>
      <Link href="/plan" className="button primary">
        Ver plan de lectura
      </Link>
    </main>
  );
}

"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Building2,
  ChartNoAxesCombined,
  CircuitBoard,
  FileText,
  ImageIcon,
  Plus,
  Search,
  Trash2,
  X,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  FolderOpen,
  Layers3,
} from "lucide-react";
import { useAcademic } from "./AcademicProvider";
import type { Course, Material } from "@/lib/academic/types";

const courseIcons = [Building2, ChartNoAxesCombined, CircuitBoard];
export function CourseCard({
  course,
  index = 0,
}: {
  course: Course;
  index?: number;
}) {
  const { data } = useAcademic();
  const materials = data.materials.filter((m) => m.courseId === course.id);
  const percentage = materials.length
    ? Math.round(
        (materials.filter((m) => m.completed).length / materials.length) * 100,
      )
    : 0;
  const Icon = courseIcons[index % courseIcons.length];
  return (
    <Link
      href={`/cursos/${course.id}`}
      className="course-card"
      style={{ "--course-color": course.color } as React.CSSProperties}
    >
      <div className="course-art">
        <span>{course.code || "CURSO"}</span>
        <Icon size={45} />
      </div>
      <div className="course-info">
        <h3>{course.name}</h3>
        <p>
          {course.description ||
            "Organiza las lecturas y los materiales de este curso."}
        </p>
        <div className="course-meta">
          <span>
            <Layers3 size={13} />
            {course.weeks} semanas
          </span>
          <span>
            <FileText size={13} />
            {materials.length} {materials.length === 1 ? "material" : "materiales"}
          </span>
        </div>
        <div className="progress-track">
          <span style={{ width: `${percentage}%` }} />
        </div>
        <div className="progress-caption">
          <span>Lecturas completadas</span>
          <span>{percentage} %</span>
        </div>
      </div>
    </Link>
  );
}
export function CourseForm({ onClose }: { onClose: () => void }) {
  const { addCourse } = useAcademic();
  const router = useRouter();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [weeks, setWeeks] = useState(16);
  const [color, setColor] = useState("#822D35");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, [onClose, busy]);
  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try {
      const id = await addCourse({
        name: name.trim(),
        code: code.trim(),
        description: description.trim(),
        weeks,
        color,
      });
      onClose();
      router.push(`/cursos/${id}`);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "No se pudo crear el curso.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div
      className="modal-backdrop"
      onClick={(event) => {
        if (event.currentTarget === event.target && !busy) onClose();
      }}
    >
      <section
        className="modal-box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="course-form-title"
      >
        <form onSubmit={save}>
          <div className="section-heading">
            <h2 id="course-form-title">Agregar curso</h2>
            <button
              className="icon-button"
              type="button"
              onClick={onClose}
              disabled={busy}
              aria-label="Cerrar"
            >
              <X size={20} />
            </button>
          </div>
          <label>
            Nombre del curso
            <input
              autoFocus
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Por ejemplo, Realidad Nacional"
            />
          </label>
          <div className="form-grid">
            <label>
              Abreviatura
              <input
                maxLength={12}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="RN"
              />
            </label>
            <label>
              Semanas
              <input
                type="number"
                min={1}
                max={24}
                required
                value={weeks}
                onChange={(e) => setWeeks(Number(e.target.value))}
              />
            </label>
          </div>
          <label>
            Descripción breve
            <input
              maxLength={160}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="¿Qué vas a estudiar?"
            />
          </label>
          <label>Color del curso</label>
          <div className="color-options">
            {["#822D35", "#355E62", "#826739", "#515F83", "#77567E"].map(
              (value) => (
                <button
                  type="button"
                  aria-label={`Color ${value}`}
                  aria-pressed={color === value}
                  key={value}
                  className={`color-option ${color === value ? "selected" : ""}`}
                  style={{ background: value }}
                  onClick={() => setColor(value)}
                />
              ),
            )}
          </div>
          {error && (
            <p role="alert" className="error-message">
              {error}
            </p>
          )}
          <div className="button-row">
            <button
              type="button"
              className="button secondary"
              onClick={onClose}
              disabled={busy}
            >
              Cancelar
            </button>
            <button className="button primary" disabled={busy}>
              {busy ? "Guardando…" : "Crear curso"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
export function ConfirmDelete({
  title,
  description,
  onClose,
  onConfirm,
}: {
  title: string;
  description: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="modal-backdrop">
      <section
        className="confirm-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <h2>{title}</h2>
        <p>{description}</p>
        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}
        <div className="button-row">
          <button
            className="button secondary"
            onClick={onClose}
            disabled={busy}
          >
            Cancelar
          </button>
          <button
            className="button danger"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await onConfirm();
                onClose();
              } catch (cause) {
                setError(
                  cause instanceof Error
                    ? cause.message
                    : "No se pudo eliminar.",
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? "Eliminando…" : "Eliminar"}
          </button>
        </div>
      </section>
    </div>
  );
}
export function MaterialRow({
  material,
  showCourse = true,
}: {
  material: Material;
  showCourse?: boolean;
}) {
  const { data, removeMaterial } = useAcademic();
  const [confirm, setConfirm] = useState(false);
  const course = data.courses.find((c) => c.id === material.courseId);
  return (
    <>
      <div className="material-row">
        <span className={`file-icon ${material.kind}`}>
          {material.kind === "imagen" ? (
            <ImageIcon size={20} />
          ) : (
            <FileText size={20} />
          )}
        </span>
        <div className="material-main">
          <Link href={`/lectura/${material.id}`}>
            <h3>{material.title}</h3>
          </Link>
          <p>
            {showCourse ? `${course?.name} · ` : ""}Semana {material.week} ·{" "}
            {material.kind === "pdf"
              ? `PDF · ${material.pageCount} páginas`
              : material.kind === "imagen"
                ? "Imagen digitalizada"
                : "Texto"}
          </p>
        </div>
        <span className={`material-status ${material.completed ? "done" : ""}`}>
          {material.completed
            ? "Completado"
            : material.lastOpened
              ? "En lectura"
              : "Por leer"}
        </span>
        <Link className="material-link" href={`/lectura/${material.id}`}>
          Estudiar
        </Link>
        <button
          className="icon-button"
          title="Eliminar material"
          aria-label={`Eliminar ${material.title}`}
          onClick={() => setConfirm(true)}
        >
          <Trash2 size={14} />
        </button>
      </div>
      {confirm && (
        <ConfirmDelete
          title="¿Eliminar este material?"
          description="Se eliminarán de este navegador el material, sus notas y su conversación con el tutor."
          onClose={() => setConfirm(false)}
          onConfirm={() => removeMaterial(material.id)}
        />
      )}
    </>
  );
}
export function CoursesPage() {
  const { data } = useAcademic();
  const [showForm, setShowForm] = useState(false);
  const [query, setQuery] = useState("");
  const filtered = data.courses.filter((c) =>
    c.name.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <main className="page">
      <div className="page-top">
        <div>
          <span className="eyebrow">TU SEMESTRE, A TU RITMO</span>
          <h1>Mis cursos</h1>
          <p>Reúne las lecturas de cada curso y organízalas por semana.</p>
        </div>
        <button className="button primary" onClick={() => setShowForm(true)}>
          <Plus size={17} />
          Agregar curso
        </button>
      </div>
      <div className="toolbar">
        <div className="search-field">
          <Search size={17} />
          <input
            aria-label="Buscar cursos"
            placeholder="Buscar un curso…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>
      <div className="course-grid">
        {filtered.map((course, index) => (
          <CourseCard key={course.id} course={course} index={index} />
        ))}
        {!query && (
          <button className="new-course-card" onClick={() => setShowForm(true)}>
            <span className="circle">
              <Plus size={22} />
            </span>
            <span>Agregar un nuevo curso</span>
          </button>
        )}
      </div>
      {query && !filtered.length && (
        <div className="empty-state">
          <h2>No encontramos ese curso</h2>
          <p>Prueba con otro nombre.</p>
        </div>
      )}
      <p className="empty-help">
        Los cursos y las lecturas iniciales son ejemplos editables para explorar
        tu espacio.
      </p>
      {showForm && <CourseForm onClose={() => setShowForm(false)} />}
    </main>
  );
}
export function CourseDetail({ id }: { id: string }) {
  const { data, setUpload, removeCourse } = useAcademic();
  const router = useRouter();
  const [open, setOpen] = useState<number[]>([1]);
  const [confirm, setConfirm] = useState(false);
  const course = data.courses.find((c) => c.id === id);
  const materials = data.materials.filter((m) => m.courseId === id);
  if (!course)
    return (
      <main className="page">
        <div className="empty-state">
          <FolderOpen size={35} />
          <h1>Curso no encontrado</h1>
          <p>Selecciona un curso de tu biblioteca.</p>
          <Link href="/cursos" className="button primary">
            Ver mis cursos
          </Link>
        </div>
      </main>
    );
  return (
    <main className="page">
      <div className="breadcrumb">
        <Link href="/cursos">Mis cursos</Link>
        <ChevronRight size={13} />
        <strong>{course.name}</strong>
      </div>
      <div
        className="course-banner"
        style={{ "--course-color": course.color } as React.CSSProperties}
      >
        <div>
          <span className="eyebrow">
            {course.code || "MI CURSO"} · {course.weeks} SEMANAS
          </span>
          <h1>{course.name}</h1>
          <p>{course.description}</p>
        </div>
        <div className="button-row">
          <button
            className="button primary"
            onClick={() => setUpload({ courseId: id, week: 1 })}
          >
            <Plus size={17} />
            Agregar material
          </button>
          <button
            className="icon-button"
            aria-label="Eliminar curso"
            title="Eliminar curso"
            onClick={() => setConfirm(true)}
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
      <div className="section-heading">
        <h2>Material por semanas</h2>
        <span className="muted small">{materials.length} {materials.length === 1 ? "material" : "materiales"}</span>
      </div>
      <div className="week-list">
        {Array.from({ length: course.weeks }, (_, index) => {
          const week = index + 1;
          const list = materials.filter((m) => m.week === week);
          const expanded = open.includes(week);
          return (
            <section key={week} className="week-block">
              <header className="week-heading">
                <button
                  className="week-toggle"
                  aria-expanded={expanded}
                  aria-controls={`week-${week}`}
                  onClick={() =>
                    setOpen((previous) =>
                      expanded
                        ? previous.filter((v) => v !== week)
                        : [...previous, week],
                    )
                  }
                >
                  <span className="week-number">
                    {String(week).padStart(2, "0")}
                  </span>
                  <span>
                    <strong>Semana {week}</strong>
                    <small>
                      {list.length
                        ? `${list.length} ${list.length === 1 ? "material" : "materiales"} · ${list.filter((m) => m.completed).length} completados`
                        : "Agrega tus lecturas y apuntes"}
                    </small>
                  </span>
                  {expanded ? (
                    <ChevronDown size={16} />
                  ) : (
                    <ChevronRight size={16} />
                  )}
                </button>
                <button
                  className="week-add"
                  aria-label={`Agregar material a semana ${week}`}
                  onClick={() => setUpload({ courseId: id, week })}
                >
                  <Plus size={16} />
                  <span>Agregar material</span>
                </button>
              </header>
              {expanded && (
                <div id={`week-${week}`}>
                  {list.length ? (
                    list.map((material) => (
                      <MaterialRow
                        key={material.id}
                        material={material}
                        showCourse={false}
                      />
                    ))
                  ) : (
                    <div className="week-empty">
                      Esta semana está lista para tus materiales. Puedes subir
                      un PDF, pegar texto o escanear una imagen.
                    </div>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>
      {confirm && (
        <ConfirmDelete
          title="¿Eliminar este curso?"
          description="También se eliminarán sus materiales, notas y conversaciones guardadas en este navegador."
          onClose={() => setConfirm(false)}
          onConfirm={async () => {
            await removeCourse(id);
            router.push("/cursos");
          }}
        />
      )}
    </main>
  );
}
export function LibraryPage() {
  const { data, setUpload } = useAcademic();
  const [query, setQuery] = useState("");
  const [courseId, setCourseId] = useState("");
  const [status, setStatus] = useState("todos");
  const filtered = data.materials.filter(
    (m) =>
      (!courseId || m.courseId === courseId) &&
      m.title.toLowerCase().includes(query.toLowerCase()) &&
      (status === "todos" ||
        (status === "completados" ? m.completed : !m.completed)),
  );
  return (
    <main className="page">
      <div className="page-top">
        <div>
          <span className="eyebrow">TUS LECTURAS EN UN LUGAR</span>
          <h1>Biblioteca</h1>
          <p>Encuentra tus materiales y continúa donde te quedaste.</p>
        </div>
        <button
          className="button primary"
          onClick={() => setUpload({})}
          disabled={!data.courses.length}
        >
          <Plus size={17} />
          Agregar material
        </button>
      </div>
      <div className="toolbar">
        <div className="search-field">
          <Search size={17} />
          <input
            aria-label="Buscar materiales"
            placeholder="Buscar un material…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          aria-label="Filtrar por curso"
          value={courseId}
          onChange={(e) => setCourseId(e.target.value)}
        >
          <option value="">Todos los cursos</option>
          {data.courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Filtrar por estado"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="todos">Todos los estados</option>
          <option value="pendientes">Por completar</option>
          <option value="completados">Completados</option>
        </select>
      </div>
      {filtered.length ? (
        <div className="material-list">
          {filtered.map((m) => (
            <MaterialRow key={m.id} material={m} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <BookOpen size={36} />
          <h2>No hay materiales para mostrar</h2>
          <p>Agrega una lectura o ajusta los filtros.</p>
          {!data.courses.length && (
            <Link className="button primary" href="/cursos">
              Crear un curso
            </Link>
          )}
        </div>
      )}
    </main>
  );
}
export function PlanPage() {
  const { data } = useAcademic();
  return (
    <main className="page">
      <div className="page-top">
        <div>
          <span className="eyebrow">AVANZA LECTURA A LECTURA</span>
          <h1>Plan de lectura</h1>
          <p>Revisa el avance que has marcado en cada curso.</p>
        </div>
      </div>
      <div className="progress-list">
        {data.courses.map((course) => {
          const materials = data.materials.filter(
            (m) => m.courseId === course.id,
          );
          const done = materials.filter((m) => m.completed).length;
          return (
            <section
              className="progress-course"
              key={course.id}
              style={{ "--course-color": course.color } as React.CSSProperties}
            >
              <div className="section-heading">
                <h2>{course.name}</h2>
                <span className="muted small">
                  {done} de {materials.length} completados
                </span>
              </div>
              <div className="progress-track">
                <span
                  style={{
                    width: `${materials.length ? (done / materials.length) * 100 : 0}%`,
                  }}
                />
              </div>
              <div style={{ marginTop: 15 }}>
                {materials.length ? (
                  materials.map((m) => (
                    <MaterialRow key={m.id} material={m} showCourse={false} />
                  ))
                ) : (
                  <Link href={`/cursos/${course.id}`} className="text-button">
                    Agregar las primeras lecturas
                  </Link>
                )}
              </div>
            </section>
          );
        })}
      </div>
      {!data.courses.length && (
        <div className="empty-state">
          <CheckCircle2 size={35} />
          <h2>Comienza con un curso</h2>
          <Link href="/cursos" className="button primary">
            Mis cursos
          </Link>
        </div>
      )}
    </main>
  );
}

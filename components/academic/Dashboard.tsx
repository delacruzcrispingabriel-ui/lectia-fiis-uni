"use client";
import Link from "next/link";
import { useState } from "react";
import {
  BookOpen,
  CalendarDays,
  CheckCheck,
  FileText,
  GraduationCap,
  Lightbulb,
  Plus,
  Clock3,
} from "lucide-react";
import { useAcademic } from "./AcademicProvider";
import { CourseCard, CourseForm, MaterialRow } from "./Courses";
export default function Dashboard() {
  const { data, setUpload } = useAcademic();
  const [form, setForm] = useState(false);
  const completed = data.materials.filter((m) => m.completed).length;
  const recent = [...data.materials].sort((a, b) =>
    (b.lastOpened || b.createdAt).localeCompare(a.lastOpened || a.createdAt),
  );
  const next = recent.find((m) => !m.completed);
  const course = data.courses.find((c) => c.id === next?.courseId);
  return (
    <main className="page dashboard-page">
      <header className="dashboard-heading">
        <div>
          <p>Tu espacio de aprendizaje</p>
          <h1>Una nueva perspectiva, en cada lectura.</h1>
        </div>
        <span className="semester">
          <CalendarDays size={14} />
          FIIS · UNI
        </span>
      </header>
      <section className="campus-hero">
        {/* Imagen local de portada, servida sin transformación. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/uni/campus.jpg"
          alt="Campus de la Facultad de Ingeniería Industrial y de Sistemas de la UNI"
        />
        <div className="hero-copy">
          <span className="eyebrow">COMPRENDE · ANALIZA · APRENDE</span>
          <h2>
            Las ideas se conectan.
            <br />
            El conocimiento se construye.
          </h2>
          <p>
            Organiza tus lecturas y profundiza en ellas con un tutor que te
            ayuda a pensar.
          </p>
          <button
            className="button"
            onClick={() => setUpload({})}
            disabled={!data.courses.length}
          >
            <Plus size={15} />
            Agregar material de estudio
          </button>
        </div>
      </section>
      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-icon">
            <GraduationCap size={21} />
          </span>
          <div>
            <div className="stat-value">{data.courses.length}</div>
            <div className="stat-label">Cursos en tu espacio</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">
            <FileText size={21} />
          </span>
          <div>
            <div className="stat-value">{data.materials.length}</div>
            <div className="stat-label">Materiales de estudio</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">
            <CheckCheck size={21} />
          </span>
          <div>
            <div className="stat-value">{completed}</div>
            <div className="stat-label">Lecturas completadas</div>
          </div>
        </div>
      </div>
      <div className="dashboard-columns">
        <div>
          <section>
            <div className="section-heading">
              <h2>Mis cursos</h2>
              <Link className="text-button" href="/cursos">
                Ver todos los cursos
              </Link>
            </div>
            <div className="course-grid">
              {data.courses.slice(0, 3).map((c, i) => (
                <CourseCard course={c} index={i} key={c.id} />
              ))}
              <button className="new-course-card" onClick={() => setForm(true)}>
                <span className="circle">
                  <Plus size={22} />
                </span>
                <span>Agregar un curso</span>
              </button>
            </div>
          </section>
          <section className="recent-section">
            <div className="section-heading">
              <h2>Tu biblioteca reciente</h2>
              <Link className="text-button" href="/biblioteca">
                Ver biblioteca
              </Link>
            </div>
            {recent.length ? (
              <div className="material-list">
                {recent.slice(0, 3).map((m) => (
                  <MaterialRow key={m.id} material={m} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <BookOpen size={28} />
                <h2>Tu próxima lectura empieza aquí</h2>
                <p>Agrega un material a cualquiera de tus cursos.</p>
              </div>
            )}
          </section>
        </div>
        <aside className="dashboard-side">
          <section className="side-panel">
            <header className="side-panel-header">
              <Clock3 size={16} />
              Continúa aprendiendo
            </header>
            <div className="continue-content">
              {next ? (
                <>
                  <span className="eyebrow">
                    {course?.name} · SEMANA {next.week}
                  </span>
                  <h3>{next.title}</h3>
                  <p>
                    {next.lastOpened
                      ? "Retoma tu lectura y sigue conectando ideas."
                      : "Una lectura lista para explorar a tu ritmo."}
                  </p>
                  <Link className="button primary" href={`/lectura/${next.id}`}>
                    <BookOpen size={15} />
                    {next.lastOpened ? "Continuar lectura" : "Comenzar lectura"}
                  </Link>
                </>
              ) : (
                <>
                  <h3>Todo al día</h3>
                  <p>Agrega una nueva lectura para seguir aprendiendo.</p>
                  <button
                    className="button primary"
                    disabled={!data.courses.length}
                    onClick={() => setUpload({})}
                  >
                    <Plus size={15} />
                    Agregar material
                  </button>
                </>
              )}
            </div>
          </section>
          <section className="tip-panel">
            <Lightbulb size={24} />
            <h3>Leer también es preguntar.</h3>
            <p>
              ¿Qué sostiene el autor? ¿Qué evidencia ofrece? Lleva tus preguntas
              al tutor y construye tu propia interpretación.
            </p>
            <Link href="/metodos" className="text-button">
              Explorar estrategias
            </Link>
          </section>
        </aside>
      </div>
      {form && <CourseForm onClose={() => setForm(false)} />}
    </main>
  );
}

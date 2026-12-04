"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen,
  LayoutDashboard,
  Library,
  GraduationCap,
  ScanLine,
  Settings2,
  Menu,
  X,
  Plus,
  History,
  Layers3,
  ExternalLink,
} from "lucide-react";
import {
  AcademicProvider,
  useAcademic,
} from "@/components/academic/AcademicProvider";
import ImportDialog from "@/components/academic/ImportDialog";
const navigation = [
  { href: "/", label: "Mi espacio", icon: LayoutDashboard },
  { href: "/cursos", label: "Mis cursos", icon: GraduationCap },
  { href: "/biblioteca", label: "Biblioteca", icon: Library },
  { href: "/plan", label: "Plan de lectura", icon: Layers3 },
  { href: "/historial", label: "Actividad", icon: History },
];
function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data, ready, storageError, setUpload } = useAcademic();
  const [menu, setMenu] = useState(false);
  const [configured, setConfigured] = useState<boolean | null>(null);
  useEffect(() => {
    fetch("/api/chat")
      .then((r) => r.json())
      .then((r) => setConfigured(r.configured))
      .catch(() => setConfigured(false));
  }, []);
  // Cierra el panel móvil después de una navegación externa al menú.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMenu(false), [pathname]);
  return (
    <div className="academic-app">
      {menu && (
        <button
          className="sidebar-backdrop"
          aria-label="Cerrar menú"
          onClick={() => setMenu(false)}
        />
      )}
      <aside className={`academic-sidebar ${menu ? "is-open" : ""}`}>
        <Link href="/" className="wordmark" aria-label="LectIA inicio">
          <span className="brand-icon">
            <BookOpen size={24} />
          </span>
          <span>
            Lect<span className="brand-accent">IA</span>
            <small>COMPRENDE · ANALIZA · APRENDE</small>
          </span>
        </Link>
        <div className="workspace-label">ESPACIO ACADÉMICO</div>
        <nav aria-label="Navegación principal">
          {navigation.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`nav-item ${pathname === href || (href === "/cursos" && pathname.startsWith("/cursos/")) ? "active" : ""}`}
            >
              <Icon size={19} />
              {label}
              {href === "/cursos" && ready && (
                <span className="nav-count">{data.courses.length}</span>
              )}
            </Link>
          ))}
        </nav>
        <div className="sidebar-divider" />
        <div className="workspace-label">HERRAMIENTAS</div>
        <Link
          href="/ocr"
          className={`nav-item ${pathname === "/ocr" ? "active" : ""}`}
        >
          <ScanLine size={19} />
          Escanear imagen
        </Link>
        <Link
          href="/metodos"
          className={`nav-item ${pathname === "/metodos" ? "active" : ""}`}
        >
          <BookOpen size={19} />
          Estrategias de lectura
        </Link>
        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <span className="help-icon">
              <BookOpen size={20} />
            </span>
            <strong>Tu lectura, con perspectiva.</strong>
            <p>Pregunta, conecta ideas y construye tus propios argumentos.</p>
            <button
              className="button primary"
              onClick={() => {
                setUpload({});
                setMenu(false);
              }}
              disabled={!ready || !data.courses.length}
            >
              <Plus size={16} />
              Agregar material
            </button>
          </div>
          <Link
            href="/configuracion"
            className={`nav-item ${pathname === "/configuracion" ? "active" : ""}`}
          >
            <Settings2 size={18} />
            Configuración
          </Link>
          <a
            className="uni-signature"
            href="https://www.fiis.uni.edu.pe/"
            target="_blank"
            rel="noreferrer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/uni/fiis-logo.png"
              alt="Universidad Nacional de Ingeniería, FIIS"
            />
            <ExternalLink size={13} />
          </a>
          <span className="project-label">
            Proyecto académico para estudiantes
          </span>
        </div>
      </aside>
      <div className="academic-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-menu"
              aria-label="Abrir menú"
              onClick={() => setMenu(true)}
            >
              {menu ? <X size={22} /> : <Menu size={22} />}
            </button>
            <span>Universidad Nacional de Ingeniería</span>
            <span className="topbar-separator" />
            <strong>FIIS</strong>
          </div>
          <div className="topbar-right">
            <Link
              href="/configuracion"
              className={`connection-status ${configured ? "connected" : ""}`}
            >
              <span />
              {configured === null
                ? "Conectando tutor"
                : configured
                  ? "Tutor Llama configurado"
                  : "Configurar tutor Llama"}
            </Link>
            <span className="profile-avatar" title="Espacio de estudiante">
              FI
            </span>
          </div>
        </header>
        {storageError && (
          <div className="storage-alert" role="alert">
            {storageError}{" "}
            <button onClick={() => window.location.reload()}>Reintentar</button>
          </div>
        )}
        {!ready && !storageError ? (
          <div className="loading-state">Abriendo tu espacio de estudio…</div>
        ) : ready ? (
          children
        ) : (
          <div className="empty-state">
            <h1>No se pudo abrir tu biblioteca</h1>
            <p>
              Habilita el almacenamiento del navegador y vuelve a intentarlo.
            </p>
          </div>
        )}
        <footer className="app-footer">
          <span>LectIA · Aprendizaje con criterio propio</span>
          <span>Materiales guardados en este navegador</span>
        </footer>
      </div>
      <ImportDialog />
    </div>
  );
}
export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AcademicProvider>
      <Shell>{children}</Shell>
    </AcademicProvider>
  );
}

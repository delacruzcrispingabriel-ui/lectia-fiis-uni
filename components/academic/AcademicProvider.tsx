"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { AcademicState, Course, Material } from "@/lib/academic/types";
import { initialWorkspace } from "@/lib/academic/seed";
import { loadWorkspace, saveWorkspace } from "@/lib/academic/database";

type NewMaterial = Omit<
  Material,
  | "id"
  | "createdAt"
  | "completed"
  | "notes"
  | "messages"
  | "strategy"
  | "section"
>;
interface AcademicContext {
  data: AcademicState;
  ready: boolean;
  storageError: string;
  addCourse: (course: Omit<Course, "id">) => Promise<string>;
  addMaterial: (material: NewMaterial) => Promise<string>;
  updateMaterial: (id: string, update: Partial<Material>) => Promise<void>;
  removeMaterial: (id: string) => Promise<void>;
  removeCourse: (id: string) => Promise<void>;
  upload: {
    courseId?: string;
    week?: number;
    mode?: "file" | "text" | "scan";
  } | null;
  setUpload: (value: AcademicContext["upload"]) => void;
}
const Context = createContext<AcademicContext | null>(null);
export function AcademicProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AcademicState>({
    version: 1,
    courses: [],
    materials: [],
  });
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [upload, setUpload] = useState<AcademicContext["upload"]>(null);
  const current = useRef(data);
  const queue = useRef<Promise<void>>(Promise.resolve());
  useEffect(() => {
    let active = true;
    async function initialize() {
      try {
        const saved = await loadWorkspace();
        const next =
          saved?.version === 1 &&
          Array.isArray(saved.courses) &&
          Array.isArray(saved.materials)
            ? saved
            : initialWorkspace();
        if (!saved) await saveWorkspace(next);
        if (active) {
          current.current = next;
          setData(next);
          setReady(true);
        }
      } catch (error) {
        if (active)
          setStorageError(
            error instanceof Error
              ? error.message
              : "No se pudo iniciar el almacenamiento.",
          );
      }
    }
    initialize();
    return () => {
      active = false;
    };
  }, []);
  const commit = useCallback(
    (change: (previous: AcademicState) => AcademicState) => {
      const job = queue.current
        .catch(() => {})
        .then(async () => {
          const next = change(current.current);
          try {
            await saveWorkspace(next);
            current.current = next;
            setData(next);
            setStorageError("");
          } catch (error) {
            const message =
              error instanceof Error ? error.message : "No se pudo guardar.";
            setStorageError(message);
            throw new Error(message);
          }
        });
      queue.current = job;
      return job;
    },
    [],
  );
  const addCourse = async (course: Omit<Course, "id">) => {
    const id = crypto.randomUUID();
    await commit((previous) => ({
      ...previous,
      courses: [...previous.courses, { ...course, id }],
    }));
    return id;
  };
  const addMaterial = async (material: NewMaterial) => {
    const id = crypto.randomUUID();
    await commit((previous) => {
      const course = previous.courses.find((c) => c.id === material.courseId);
      if (!course || material.week < 1 || material.week > course.weeks)
        throw new Error("Selecciona un curso y una semana válidos.");
      return {
        ...previous,
        materials: [
          ...previous.materials,
          {
            ...material,
            id,
            createdAt: new Date().toISOString(),
            completed: false,
            notes: "",
            messages: [],
            strategy: "Preguntas guiadas",
            section: 0,
          },
        ],
      };
    });
    return id;
  };
  const updateMaterial = (id: string, update: Partial<Material>) =>
    commit((previous) => ({
      ...previous,
      materials: previous.materials.map((material) =>
        material.id === id
          ? {
              ...material,
              ...update,
              id: material.id,
              courseId: material.courseId,
            }
          : material,
      ),
    }));
  const removeMaterial = (id: string) =>
    commit((previous) => ({
      ...previous,
      materials: previous.materials.filter((material) => material.id !== id),
    }));
  const removeCourse = (id: string) =>
    commit((previous) => ({
      ...previous,
      courses: previous.courses.filter((c) => c.id !== id),
      materials: previous.materials.filter((m) => m.courseId !== id),
    }));
  return (
    <Context.Provider
      value={{
        data,
        ready,
        storageError,
        addCourse,
        addMaterial,
        updateMaterial,
        removeMaterial,
        removeCourse,
        upload,
        setUpload,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useAcademic() {
  const context = useContext(Context);
  if (!context) throw new Error("AcademicProvider es requerido.");
  return context;
}

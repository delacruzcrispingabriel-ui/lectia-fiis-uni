export interface Course {
  id: string;
  name: string;
  code: string;
  description: string;
  color: string;
  weeks: number;
}
export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}
export interface Material {
  id: string;
  courseId: string;
  week: number;
  title: string;
  text: string;
  pages: string[];
  kind: "pdf" | "texto" | "imagen";
  fileName?: string;
  file?: Blob;
  pageCount: number;
  completed: boolean;
  lastOpened?: string;
  createdAt: string;
  notes: string;
  messages: Message[];
  strategy: string;
  section: number;
}
export interface AcademicState {
  version: 1;
  courses: Course[];
  materials: Material[];
}

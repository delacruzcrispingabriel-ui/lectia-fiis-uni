import type { AcademicState } from "./types";

let connection: Promise<IDBDatabase> | undefined;
function database() {
  if (!connection)
    connection = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("lectia-academic", 1);
      request.onupgradeneeded = () =>
        request.result.createObjectStore("workspace");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        connection = undefined;
        reject(new Error("No se pudo abrir el almacenamiento del navegador."));
      };
    });
  return connection;
}
export async function loadWorkspace(): Promise<AcademicState | undefined> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const request = db
      .transaction("workspace")
      .objectStore("workspace")
      .get("state");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(new Error("No se pudieron recuperar los materiales."));
  });
}
export async function saveWorkspace(state: AcademicState): Promise<void> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("workspace", "readwrite");
    transaction.objectStore("workspace").put(state, "state");
    transaction.oncomplete = () => resolve();
    transaction.onerror = () =>
      reject(
        new Error(
          "No se pudo guardar. Revisa el espacio disponible en tu navegador.",
        ),
      );
    transaction.onabort = () =>
      reject(new Error("El guardado se interrumpió. Inténtalo nuevamente."));
  });
}

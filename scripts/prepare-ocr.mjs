import { cp, mkdir, readdir, access, writeFile } from "node:fs/promises";
import path from "node:path";
const root = process.cwd();
await cp(
  path.join(root, "node_modules/pdfjs-dist/build/pdf.worker.min.mjs"),
  path.join(root, "public/pdf.worker.min.mjs"),
);
const destination = path.join(root, "public/ocr");
await mkdir(path.join(destination, "core"), { recursive: true });
await mkdir(path.join(destination, "lang"), { recursive: true });
await cp(
  path.join(root, "node_modules/tesseract.js/dist/worker.min.js"),
  path.join(destination, "worker.min.js"),
);
for (const name of await readdir(
  path.join(root, "node_modules/tesseract.js-core"),
)) {
  if (name.endsWith(".wasm") || name.endsWith(".wasm.js"))
    await cp(
      path.join(root, "node_modules/tesseract.js-core", name),
      path.join(destination, "core", name),
    );
}
for (const language of ["spa", "eng"]) {
  const file = path.join(destination, "lang", `${language}.traineddata.gz`);
  try {
    await access(file);
  } catch {
    const response = await fetch(
      `https://cdn.jsdelivr.net/npm/@tesseract.js-data/${language}@1.0.0/4.0.0_best_int/${language}.traineddata.gz`,
    );
    if (!response.ok)
      throw new Error(`No se pudo descargar el idioma OCR ${language}`);
    await writeFile(file, Buffer.from(await response.arrayBuffer()));
  }
}
console.log("Recursos OCR locales preparados en español e inglés.");

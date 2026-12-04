# LectIA para FIIS UNI

Espacio de lectura académica con cursos, materiales por semana, visor, notas y tutor basado en Llama de Meta. La identidad visual toma como referencia el portal de la FIIS-UNI. Es un proyecto académico independiente.

## Ejecutar

Requiere Node.js 22.18 o superior y npm.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Abre http://localhost:3000. La instalación prepara los recursos de OCR en español e inglés. La primera instalación requiere conexión para descargar los idiomas. Los recursos quedan disponibles localmente.

## Conectar Llama

Edita `.env.local` y reinicia el servidor.

```dotenv
LLAMA_API_KEY=tu_clave
LLAMA_MODEL=Llama-4-Maverick-17B-128E-Instruct-FP8
LLAMA_BASE_URL=https://api.llama.com/v1
```

Usa un modelo habilitado para tu cuenta. La integración sigue el contrato del SDK oficial de Meta, incluyendo `completion_message.content`. También admite respuestas `choices[0].message.content` de proveedores compatibles que sirvan modelos Llama. Para otro proveedor, configura su URL base y el identificador exacto del modelo.

La credencial solo se utiliza en el servidor. No uses variables `NEXT_PUBLIC_` para claves. Configuración muestra si la credencial está presente. Una respuesta correcta del proveedor debe comprobarse con tu propia cuenta. Si la configuración falta o hay un error, el tutor informa el problema.

## Cursos y materiales

- Crea cursos con una duración de 1 a 24 semanas.
- Agrega PDF, TXT, texto pegado o una imagen desde la semana del curso.
- Los archivos admiten hasta 15 MB. Los PDF admiten hasta 250 páginas y 400 000 caracteres extraídos.
- Revisa y corrige el texto antes de guardarlo.
- Los PDF conservan el archivo original para consultarlo y descargarlo.
- Escanear imagen acepta JPG, PNG o WEBP y permite usar la cámara del dispositivo si el navegador la admite. Un PDF escaneado debe convertirse en foto o captura de página para OCR.
- Elige lectura completa o por fragmentos, guarda notas y marca lecturas como completadas.
- El tutor recibe el texto o fragmento seleccionado, la estrategia y los últimos mensajes de esa lectura. Las lecturas extensas se consultan por fragmentos.

Los cursos y textos iniciales son ejemplos creados para explorar la aplicación. Puedes eliminarlos y agregar tus propios materiales.

## Almacenamiento

Cursos, archivos, notas, conversaciones y progreso se guardan en IndexedDB, dentro de este navegador y dispositivo. Persisten al recargar. Borrar los datos del sitio elimina la biblioteca. El prototipo no incluye sincronización entre dispositivos ni cuentas de usuario.

Los PDF se procesan en el servidor de la aplicación y las imágenes mediante Tesseract en el navegador. Las consultas al tutor envían el fragmento y conversación al servicio de Llama configurado.

## Verificar

```bash
npx tsc --noEmit
npm run build
npm start
```

Las rutas previas `/textos`, `/plan`, `/historial`, `/metodos`, `/ocr` y `/estadisticas` usan los materiales y actividad reales del nuevo espacio.

## Referencias

- Identidad y fotografía del campus: https://www.fiis.uni.edu.pe/
- API oficial de Llama: https://github.com/meta-llama/llama-api-typescript
- Extracción PDF: https://github.com/unjs/unpdf
- OCR: https://github.com/naptha/tesseract.js

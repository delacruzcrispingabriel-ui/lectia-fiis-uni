import type { AcademicState, Material } from "./types";
const createdAt = "2026-12-01T12:00:00.000Z";
const examples = [
  {
    courseId: "realidad-nacional",
    title: "Desarrollo y desigualdad en el Perú",
    week: 1,
    text: `El desarrollo es un proceso de ampliación de las capacidades de las personas. El crecimiento del producto de una economía puede facilitar este proceso, pero su contribución depende de cómo se distribuyen las oportunidades y los servicios. Un incremento del ingreso promedio no describe por sí solo las condiciones de todos los hogares.\n\nEn el Perú, la diversidad territorial plantea retos para el acceso a educación, salud y empleo. Dos regiones pueden participar de un mismo periodo de crecimiento y experimentar resultados distintos. Analizar esta diferencia exige observar infraestructura, instituciones y participación de la población, además de indicadores económicos.\n\nLa informalidad ilustra la relación entre economía e instituciones. Para algunas personas representa una respuesta ante barreras de acceso al empleo formal. Al mismo tiempo, puede limitar la protección social y la productividad. Explicar sus causas requiere examinar las condiciones que enfrentan trabajadores y empresas.\n\nUna propuesta de política pública debe identificar a quién beneficia, qué recursos requiere y qué resultados permitirían evaluarla. Contrastar alternativas implica distinguir los datos observados de las interpretaciones y reconocer los límites de la evidencia disponible.`,
  },
  {
    courseId: "economia",
    title: "Escasez, elección y costo de oportunidad",
    week: 1,
    text: `La escasez aparece cuando los recursos disponibles son limitados frente a los usos que podrían recibir. Por ello, personas y organizaciones deben elegir. Una universidad, por ejemplo, distribuye recursos entre laboratorios, bibliotecas y otros servicios académicos.\n\nEl costo de oportunidad de una decisión es el valor de la mejor alternativa que se deja de realizar. Si un estudiante dedica una tarde a preparar una exposición, renuncia a la actividad alternativa que considera más valiosa durante ese tiempo. Este costo no se limita al dinero.\n\nLas decisiones marginales comparan beneficios y costos de una unidad adicional. Estudiar una hora más puede ser razonable si el aprendizaje esperado compensa el descanso o la actividad que se posterga. La comparación depende de las circunstancias y de los objetivos de cada persona.\n\nUn análisis económico debe explicitar sus supuestos. La conclusión puede cambiar cuando cambian las restricciones, las preferencias o la información. Reconocer estas condiciones permite discutir la validez de una recomendación.`,
  },
  {
    courseId: "introduccion",
    title: "Pensamiento sistémico y problemas de ingeniería",
    week: 1,
    text: `Un sistema es un conjunto de elementos relacionados que interactúan dentro de un entorno. Para analizar un problema de ingeniería es necesario delimitar el sistema, identificar sus actores y estudiar las relaciones entre sus componentes.\n\nLa mejora de un componente puede producir efectos inesperados en otros. Incrementar la velocidad de una etapa productiva, por ejemplo, puede generar acumulación de trabajo si la etapa siguiente conserva una capacidad menor. La productividad global depende de las restricciones y conexiones del proceso.\n\nLa retroalimentación permite utilizar información de los resultados para ajustar decisiones. Un indicador debe relacionarse con el objetivo que se quiere observar. Medir únicamente tareas completadas puede ocultar defectos de calidad o dificultades de los usuarios.\n\nEl diseño de una solución comienza con la comprensión de la necesidad. Entrevistar a los participantes, observar el proceso y contrastar alternativas permite sustentar los requisitos. Un prototipo se utiliza para comprobar supuestos y recoger evidencia antes de ampliar la solución.`,
  },
];
export function initialWorkspace(): AcademicState {
  return {
    version: 1,
    courses: [
      {
        id: "realidad-nacional",
        name: "Realidad Nacional",
        code: "RN",
        description: "Sociedad, territorio y desarrollo del Perú.",
        color: "#822D35",
        weeks: 16,
      },
      {
        id: "economia",
        name: "Economía",
        code: "ECO",
        description: "Conceptos y decisiones para comprender la economía.",
        color: "#355E62",
        weeks: 16,
      },
      {
        id: "introduccion",
        name: "Introducción a la Ingeniería",
        code: "ING",
        description: "Sistemas, problemas y pensamiento de ingeniería.",
        color: "#826739",
        weeks: 16,
      },
    ],
    materials: examples.map((example, index): Material => ({
      ...example,
      id: `ejemplo-${index + 1}`,
      pages: example.text.split("\n\n"),
      kind: "texto",
      title: `${example.title} · ejemplo`,
      pageCount: 1,
      completed: false,
      createdAt,
      notes: "",
      messages: [],
      strategy: "Preguntas guiadas",
      section: 0,
    })),
  };
}

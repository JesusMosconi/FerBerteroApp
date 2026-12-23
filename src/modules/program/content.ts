import { localWeek, mesocycleForWeek } from "./service";

const phases = [
  { name: "Técnica y base", focus: "Aprender o perfeccionar la técnica y acumular volumen de forma progresiva." },
  { name: "Progresión controlada", focus: "Mantener los movimientos principales e incorporar técnicas seleccionadas en accesorios cuando corresponda." },
  { name: "Rendimiento y evaluación", focus: "Trabajar variantes útiles, buscar el mejor rendimiento y cerrar con una evaluación sin probar máximos." },
] as const;

const weekly = [
  ["Adaptación", "Conocer las cargas y priorizar una técnica prolija.", "3 a 4"],
  ["Sumar repeticiones", "Buscar más repeticiones antes de subir la carga.", "3"],
  ["Progresar", "Subir la carga solo si completaste el rango con buena técnica.", "2 a 3"],
  ["Semana exigente", "Defender las repeticiones sin perder técnica.", "1 a 2"],
  ["Descarga", "Reducir el trabajo para recuperarte; no dejar de entrenar.", "4 a 5"],
  ["Reingreso", "Volver al trabajo progresivo con cargas de referencia.", "3"],
  ["Progresión", "Sumar repeticiones y ajustar la carga solo cuando corresponda.", "2 a 3"],
  ["Técnicas en accesorios", "Aplicar técnicas indicadas por Fer solo en accesorios seleccionados.", "2"],
  ["Semana exigente", "No aumentar carga y técnica intensificadora al mismo tiempo.", "1 a 2"],
  ["Descarga", "Bajar la fatiga y suspender las técnicas intensificadoras.", "4 a 5"],
  ["Variantes nuevas", "Conocer variantes útiles y establecer nuevas cargas de referencia.", "2 a 3"],
  ["Progresar variantes", "Sumar repeticiones con la técnica dominada.", "2"],
  ["Series extendidas", "Usar solo las variantes o series que Fer haya indicado.", "1 a 2"],
  ["Mejor rendimiento", "Buscar el tope del rango con buena técnica, sin probar máximos.", "0 a 1 en accesorios seguros; 1 en principales"],
  ["Descarga y evaluación", "Recuperarte y revisar mediciones, rendimiento y sensaciones con Fer.", "4 a 5"],
] as const;

const goalWeeks: Record<string, readonly string[]> = {
  "Bajar de peso": [
    "Cargas de referencia y técnica prolija.", "Sumar 1 o 2 repeticiones por serie.", "Repeticiones primero; carga solo al completar el rango.",
    "Defender cargas y repeticiones.", "Descarga y mediciones.", "Volver cerca de las cargas de la semana 3.",
    "Mantener rendimiento y sumar repeticiones.", "Subir carga solo al completar el rango.", "Última serie de accesorios cerca del fallo, si Fer lo indica.",
    "Descarga con menos volumen.", "Establecer nuevas cargas de referencia.", "Sumar repeticiones en las variantes.",
    "Mantener carga y técnica controlada.", "Buscar el mejor rendimiento según recuperación.", "Mediciones, fotos y revisión del proceso.",
  ],
  "Definir/Tonificar": [
    "Adaptación y parte baja del rango.", "Sumar 1 o 2 repeticiones.", "Subir carga solo al completar el rango.",
    "Buscar el tope del rango.", "Descarga con menos volumen.", "Reingreso con carga similar a la semana 3.",
    "Progresar en repeticiones o carga.", "Tempo, pausas o rest-pause solo si Fer lo indica.", "No subir carga y técnica a la vez.",
    "Descarga con menos volumen.", "Conocer variantes más exigentes.", "Sumar repeticiones en las variantes.",
    "Series extendidas solo en ejercicios seleccionados.", "Buscar el tope del rango sin probar máximos.", "Descarga y revisión completa.",
  ],
  "Resistencia": [
    "Adaptación y descansos completos.", "Sumar 2 a 4 repeticiones por serie.", "Repeticiones antes que carga.",
    "Buscar el tope del rango con buena técnica.", "Descarga: menos series y descansos largos.", "Reingreso con el mismo peso y ritmo controlado.",
    "Reducir descansos solo según indicación de Fer.", "Mantener repeticiones en menos tiempo.", "Superseries en accesorios sin perder técnica.",
    "Descarga con menos volumen.", "Unilaterales y trabajo por tiempo.", "Sumar tiempo o repeticiones.",
    "Mantener técnica aun con fatiga.", "Buscar más repeticiones con buena técnica.", "Comparar repeticiones y tiempos.",
  ],
};

export function programContent(week: number, goalName?: string | null) {
  if (!Number.isInteger(week) || week < 1 || week > 15) throw new Error("Invalid program week");
  const phase = phases[mesocycleForWeek(week) - 1];
  const [name, focus, rir] = weekly[week - 1];
  const goalFocus = goalName === "Bajar de peso"
    ? "Prioridad: conservar fuerza y masa muscular mientras baja el peso."
    : goalName === "Definir/Tonificar"
      ? "Prioridad: progresar en fuerza y músculo mientras se reduce grasa."
      : goalName === "Resistencia"
        ? "Prioridad: aumentar repeticiones y densidad antes de subir la carga."
        : null;
  return { mesocycle: mesocycleForWeek(week), weekInMesocycle: localWeek(week), phase, name, focus, rir, goalFocus, goalWeekFocus: goalName ? goalWeeks[goalName]?.[week - 1] ?? null : null, deload: week % 5 === 0 };
}

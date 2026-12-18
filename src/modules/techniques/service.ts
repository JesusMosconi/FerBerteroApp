import { pool } from "@/db/client";
import { z } from "zod";

const name = z.string().trim().min(1).max(100);
const simple = z.string().trim().min(1).max(180);
const technical = z.string().trim().min(1).max(360);
const example = z.string().trim().min(1).max(180);
const positiveId = z.coerce.number().int().positive();

export const techniqueInput = z.object({ name, simple, technical, example });
export const techniquePairInput = z.object({ exerciseId: positiveId, partnerExerciseId: positiveId }).refine(value => value.exerciseId !== value.partnerExerciseId, "Exercises must be different");

export type Technique = { id: number; name: string; simple: string; technical: string; example: string; pair_required: boolean };

export const techniqueSeed = [
  { name: "Isométricos", simple: "Sostén una posición con el músculo activo, sin mover la articulación.", technical: "La contracción se mantiene durante un intervalo; la carga y la postura deben permitir una respiración y alineación controladas.", example: "Plancha frontal durante 20 segundos." },
  { name: "Tempo 3-1-1", simple: "Realiza cada repetición con un ritmo definido.", technical: "Los números indican segundos para la fase excéntrica, la pausa y la fase concéntrica, en ese orden.", example: "Sentadilla: 3 s al bajar, 1 s de pausa y 1 s al subir." },
  { name: "Serie extendida", simple: "Continúa el trabajo con una variante más sencilla y controlada.", technical: "Después de la serie prevista, se reduce la exigencia mediante un ajuste de carga, rango o variante, sin perder una ejecución segura.", example: "Flexiones inclinadas después de flexiones en el suelo." },
  { name: "Superserie agonista/antagonista", simple: "Alterna dos ejercicios para grupos musculares opuestos dentro del mismo bloque.", technical: "Se enlazan dos ejercicios con descanso entre rondas según la planificación; cada ejercicio conserva su técnica y dosis propias.", example: "Press de banca y remo, alternados en el mismo bloque.", pair_required: true },
  { name: "Rest-Pause", simple: "Divide una serie en segmentos breves con pausas cortas.", technical: "Tras un tramo de repeticiones, se realiza una pausa breve y luego otro tramo con la misma carga, manteniendo un margen y una técnica estable.", example: "8 repeticiones, 20 s de pausa y 3 repeticiones adicionales." },
  { name: "Dropset", simple: "Reduce la carga y continúa con repeticiones controladas.", technical: "Al terminar el tramo planificado, se baja la carga una vez y se continúa sin sacrificar el rango ni la postura.", example: "Elevaciones laterales: 10 kg y luego 7 kg." },
  { name: "Cluster sets", simple: "Separa una serie en pequeños grupos con pausas breves.", technical: "El total de repeticiones se distribuye en clusters para sostener velocidad y calidad, respetando el descanso indicado.", example: "3 grupos de 3 repeticiones con 20 s entre grupos." },
  { name: "Contrast Training", simple: "Combina un ejercicio de fuerza con un movimiento explosivo relacionado.", technical: "Dos ejercicios de patrón similar se organizan en el mismo bloque, con pausas suficientes y una carga que permita moverse con control.", example: "Sentadilla y saltos verticales, en ese orden.", pair_required: true },
  { name: "Excéntricas sobrecargadas", simple: "Controla el descenso con ayuda en la fase de subida.", technical: "La fase excéntrica recibe mayor carga relativa que la concéntrica, que se asiste; la progresión debe ser gradual y técnicamente estable.", example: "Dominada asistida al subir y descenso lento." },
  { name: "Circuito metabólico", simple: "Realiza varios ejercicios en secuencia con pausas planificadas.", technical: "Se alternan movimientos para sostener el trabajo global; la selección y las pausas permiten mantener calidad de movimiento.", example: "Bicicleta, remo y transporte de cargas." },
  { name: "Descarga activa", simple: "Reduce temporalmente la exigencia mientras mantienes el movimiento.", technical: "Se disminuye volumen, carga o densidad de entrenamiento para facilitar la recuperación, sin imponer un porcentaje universal.", example: "Una semana con menos series y cargas cómodas." },
] as const;

export async function listTechniques(): Promise<Technique[]> {
  return (await pool().query<Technique>("SELECT id,name,simple,technical,example,pair_required FROM techniques ORDER BY id")).rows;
}

export async function createTechnique(input: unknown): Promise<number> {
  const data = techniqueInput.parse(input);
  const result = await pool().query<{ id: number }>("INSERT INTO techniques(name,simple,technical,example) VALUES($1,$2,$3,$4) RETURNING id", [data.name, data.simple, data.technical, data.example]);
  return result.rows[0].id;
}

export async function updateTechnique(input: unknown): Promise<void> {
  const data = techniqueInput.extend({ id: positiveId }).parse(input);
  const result = await pool().query("UPDATE techniques SET name=$2,simple=$3,technical=$4,example=$5 WHERE id=$1 AND NOT seeded RETURNING id", [data.id, data.name, data.simple, data.technical, data.example]);
  if (!result.rowCount) throw new Error("Technique not found or is a seeded technique");
}

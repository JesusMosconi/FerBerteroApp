import { pool } from "@/db/client";
import { z } from "zod";
import { normalizeYouTubeUrl } from "./media";

const positiveId = z.coerce.number().int().positive();
export const catalogExerciseInput = z.object({
  name: z.string().trim().min(1).max(120),
  workTypeId: positiveId,
  description: z.string().trim().max(1000),
  instructions: z.string().trim().max(2000),
  videoUrl: z.string().trim().max(300).optional().default(""),
  defaultRestSeconds: z.union([z.literal(""), z.coerce.number().int().min(0).max(3600)]).optional().default(""),
});

export type WorkType = { id: number; slug: string; name: string };
export type CatalogExercise = { id: number; name: string; work_type_id: number; work_type_name: string; description: string; instructions: string; video_url: string | null; default_rest_seconds: number | null };

export async function listWorkTypes(): Promise<WorkType[]> {
  return (await pool().query<WorkType>("SELECT id,slug,name FROM work_types ORDER BY id")).rows;
}

export async function listCatalogExercises(): Promise<CatalogExercise[]> {
  return (await pool().query<CatalogExercise>("SELECT e.id,e.name,e.work_type_id,w.name AS work_type_name,e.description,e.instructions,e.video_url,e.default_rest_seconds FROM catalog_exercises e JOIN work_types w ON w.id=e.work_type_id WHERE e.archived_at IS NULL ORDER BY w.id,lower(e.name)")).rows;
}

export async function createCatalogExercise(input: unknown): Promise<number> {
  const data = catalogExerciseInput.parse(input);
  const videoUrl = normalizeYouTubeUrl(data.videoUrl);
  const result = await pool().query<{ id: number }>(
    "INSERT INTO catalog_exercises(work_type_id,name,description,instructions,video_url,default_rest_seconds) SELECT id,$2,$3,$4,$5,$6 FROM work_types WHERE id=$1 RETURNING catalog_exercises.id",
    [data.workTypeId, data.name, data.description, data.instructions, videoUrl, data.defaultRestSeconds === "" ? null : data.defaultRestSeconds],
  );
  if (!result.rowCount) throw new Error("Invalid work type");
  return result.rows[0].id;
}

export async function updateCatalogExercise(exerciseId: unknown, input: unknown): Promise<void> {
  const id = positiveId.parse(exerciseId);
  const data = catalogExerciseInput.parse(input);
  const videoUrl = normalizeYouTubeUrl(data.videoUrl);
  const result = await pool().query(
    "UPDATE catalog_exercises SET work_type_id=$2,name=$3,description=$4,instructions=$5,video_url=$6,default_rest_seconds=$7 WHERE id=$1 AND archived_at IS NULL AND EXISTS(SELECT 1 FROM work_types WHERE id=$2) RETURNING id",
    [id, data.workTypeId, data.name, data.description, data.instructions, videoUrl, data.defaultRestSeconds === "" ? null : data.defaultRestSeconds],
  );
  if (!result.rowCount) throw new Error("Catalog exercise not found");
}

export async function archiveCatalogExercise(exerciseId: unknown): Promise<void> {
  const id = positiveId.parse(exerciseId);
  const result = await pool().query("UPDATE catalog_exercises SET archived_at=now() WHERE id=$1 AND archived_at IS NULL RETURNING id", [id]);
  if (!result.rowCount) throw new Error("Catalog exercise not found");
}

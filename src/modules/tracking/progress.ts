type Entry = { performed_on: string; assignment_day_id: number; week_number: number; weekday: number; day_title: string; exercise_id: number; exercise_name: string; work_type_name?: string | null; mode: string; set_number: number | null; weight: string; reps: number; rpe: string; rir: string };

export function groupPerformance(entries: Entry[]) {
  const days = new Map<string, { key: string; date: string; week: number; weekday: number; title: string; exercises: { id: number; name: string; entries: Entry[] }[] }>();
  for (const entry of entries) {
    const key = `${entry.assignment_day_id}:${entry.performed_on}`;
    if (!days.has(key)) days.set(key, { key, date: entry.performed_on, week: entry.week_number, weekday: entry.weekday, title: entry.day_title, exercises: [] });
    const day = days.get(key)!;
    let exercise = day.exercises.find(item => item.id === entry.exercise_id);
    if (!exercise) { exercise = { id: entry.exercise_id, name: entry.exercise_name, entries: [] }; day.exercises.push(exercise); }
    exercise.entries.push(entry);
  }
  return [...days.values()];
}

export function performanceMetrics(entries: Entry[]) {
  const perSet = entries.filter(entry => entry.mode === "per_set");
  const volume = perSet.reduce((sum, entry) => sum + Number(entry.weight) * entry.reps, 0);
  const averageRpe = entries.length ? entries.reduce((sum, entry) => sum + Number(entry.rpe), 0) / entries.length : null;
  const estimatedOneRm = entries.filter(entry => entry.reps <= 10).reduce((best, entry) => Math.max(best, Number(entry.weight) * (1 + entry.reps / 30)), 0);
  return { volume, averageRpe, estimatedOneRm: estimatedOneRm || null };
}

export function weeklyPerformance(entries: Entry[]) {
  const weeks = new Map<string, { week: string; volume: number; rpeSum: number; rpeCount: number }>();
  for (const entry of entries) {
    const day = new Date(`${entry.performed_on}T00:00:00Z`);
    day.setUTCDate(day.getUTCDate() - (day.getUTCDay() + 6) % 7);
    const week = day.toISOString().slice(0, 10);
    if (!weeks.has(week)) weeks.set(week, { week, volume: 0, rpeSum: 0, rpeCount: 0 });
    const item = weeks.get(week)!;
    if (entry.mode === "per_set") item.volume += Number(entry.weight) * entry.reps;
    item.rpeSum += Number(entry.rpe);
    item.rpeCount++;
  }
  return [...weeks.values()].sort((a, b) => b.week.localeCompare(a.week));
}

export function exerciseRecords(entries: Entry[]) {
  const records = new Map<string, { id: string; name: string; workType: string | null; weight: number; estimatedOneRm: number | null }>();
  for (const entry of entries) {
    const key = `${entry.exercise_name.trim().toLocaleLowerCase("es")}\u0000${(entry.work_type_name ?? "").trim().toLocaleLowerCase("es")}`;
    const weight = Number(entry.weight);
    const estimate = entry.reps <= 10 ? weight * (1 + entry.reps / 30) : null;
    const current = records.get(key);
    records.set(key, { id: key, name: entry.exercise_name, workType: entry.work_type_name ?? null, weight: Math.max(current?.weight ?? 0, weight), estimatedOneRm: estimate === null ? current?.estimatedOneRm ?? null : Math.max(current?.estimatedOneRm ?? 0, estimate) });
  }
  return [...records.values()].sort((a, b) => a.name.localeCompare(b.name));
}

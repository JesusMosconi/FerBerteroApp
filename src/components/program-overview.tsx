import { programContent } from "@/modules/program/content";

export function ProgramOverview({ week, goalName }: { week: number; goalName?: string | null }) {
  const content = programContent(week, goalName);
  return <section className="card mt-4 p-4" aria-label="Tu programa de entrenamiento">
    <p className="text-xs font-bold uppercase tracking-widest text-accent-soft">Programa de 15 semanas</p>
    <h2 className="mt-1 text-xl font-black">Mesociclo {content.mesocycle} de 3 · Semana {week} de 15</h2>
    <p className="mt-1 text-sm font-semibold">{content.phase.name} · semana {content.weekInMesocycle} de 5</p>
    <p className="mt-2 text-sm text-muted">{content.phase.focus}</p>
    <p className="mt-2 text-sm"><strong>{content.name}:</strong> {content.focus}</p>
    {content.goalFocus && <p className="mt-2 text-sm text-muted">{content.goalFocus}</p>}
    {content.goalWeekFocus && <p className="mt-2 text-sm"><strong>Para tu objetivo:</strong> {content.goalWeekFocus}</p>}
    <p className="mt-2 text-xs text-muted">RIR orientativo: {content.rir}. Seguí siempre la indicación particular de Fer.</p>
    {content.deload && <p className="mt-2 text-xs font-bold text-accent-soft">Semana de descarga{week === 15 ? " y evaluación final" : ""}</p>}
    <ol className="mt-4 grid grid-cols-3 gap-2 text-center text-xs" aria-label="Etapas del programa">
      {[1, 2, 3].map(number => <li key={number} className={`rounded-lg p-2 ${number === content.mesocycle ? "bg-orange-500 text-black" : "bg-gray-100 text-gray-700"}`}>Mesociclo {number}<br />Semanas {(number - 1) * 5 + 1}–{number * 5}</li>)}
    </ol>
    <details className="mt-4 text-sm"><summary className="cursor-pointer font-semibold">Ver las 15 semanas del programa</summary>
      <ol className="mt-3 space-y-2">{Array.from({ length: 15 }, (_, index) => {
        const number = index + 1;
        const item = programContent(number, goalName);
        return <li key={number} className={`rounded-lg border p-2 ${number === week ? "border-orange-500" : "border-gray-200"}`}><strong>Semana {number}: {item.name}</strong><span className="block text-xs text-muted">{item.focus}{item.goalWeekFocus ? ` ${item.goalWeekFocus}` : ""}</span></li>;
      })}</ol>
    </details>
  </section>;
}

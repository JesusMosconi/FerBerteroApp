type RoutineExerciseSummaryProps = {
  index: number;
  name: string;
  sets?: number | null;
  prescription?: string | null;
  techniqueName?: string | null;
  rest?: string | null;
};

export function RoutineExerciseSummary({ index, name, sets, prescription, techniqueName, rest }: RoutineExerciseSummaryProps) {
  const dosage = sets && prescription ? `${sets} × ${prescription}` : sets ? `${sets} series` : prescription;

  return <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-semibold leading-snug">
    <span className="exercise-number grid size-10 shrink-0 place-items-center rounded-full text-xs font-black">{index + 1}</span>
    <span className="min-w-0 flex-1">
      <strong className="block">{name}</strong>
      <span className="mt-1 flex flex-wrap items-center gap-2 text-xs font-bold text-muted">
        {dosage && <span className="exercise-prescription">{dosage}</span>}
        {techniqueName && <span className="technique-pill">{techniqueName}</span>}
        {rest && <span>◷ {rest}</span>}
      </span>
    </span>
    <svg aria-hidden="true" className="exercise-chevron size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
  </summary>;
}

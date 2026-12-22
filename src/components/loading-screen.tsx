export function LoadingScreen({ label }: { label: string }) {
  return <main className="mx-auto min-h-screen w-full max-w-5xl px-5 py-5 sm:px-8 sm:py-8" role="status" aria-live="polite" aria-label={label}>
    <div className="h-14 border-b border-line"><div className="loading-skeleton h-8 w-44 rounded-lg" /></div>
    <div className="mt-8 space-y-3"><div className="loading-skeleton h-8 w-56 rounded-lg" /><div className="loading-skeleton h-4 w-72 max-w-full rounded" /></div>
    <div className="mt-8 grid gap-4 sm:grid-cols-2"><div className="loading-skeleton h-36 rounded-2xl" /><div className="loading-skeleton h-36 rounded-2xl" /></div>
    <span className="sr-only">{label}</span>
  </main>;
}

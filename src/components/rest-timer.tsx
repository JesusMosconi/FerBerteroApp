"use client";

import { useEffect, useRef, useState } from "react";
import { remainingMilliseconds } from "@/modules/exercises/rest-clock";

export function RestTimer({ seconds }: { seconds: number }) {
  const [remainingMs, setRemainingMs] = useState(seconds * 1000);
  const [running, setRunning] = useState(false);
  const deadline = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      const value = remainingMilliseconds(deadline.current ?? Date.now(), Date.now());
      setRemainingMs(value);
      if (value === 0) setRunning(false);
    }, 250);
    return () => window.clearInterval(interval);
  }, [running]);

  const remaining = Math.ceil(remainingMs / 1000);
  const time = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`;
  return <div className="mt-4 rounded-2xl border-2 border-orange-500 bg-panel-raised p-3">
    <p className="text-xs font-black uppercase tracking-wider text-ink">Temporizador de descanso</p>
    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
      <span role="timer" className="text-2xl font-black tabular-nums text-ink">{time}</span>
      <div className="flex min-w-0 flex-wrap gap-2">
        <button className="btn btn-secondary min-h-10 text-xs" type="button" onClick={() => { if (running) { setRemainingMs(remainingMilliseconds(deadline.current ?? Date.now(), Date.now())); setRunning(false); } else { deadline.current = Date.now() + remainingMs; setRunning(true); } }} disabled={remaining === 0}>{running ? "Pausar" : "Iniciar"}</button>
        <button className="btn btn-secondary min-h-10 text-xs" type="button" onClick={() => { setRunning(false); deadline.current = null; setRemainingMs(seconds * 1000); }}>Reiniciar</button>
      </div>
    </div>
  </div>;
}

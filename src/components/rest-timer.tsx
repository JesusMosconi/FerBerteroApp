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
      if (value === 0) { setRunning(false); setRemainingMs(seconds * 1000); deadline.current = null; }
    }, 250);
    return () => window.clearInterval(interval);
  }, [running, seconds]);

  const remaining = Math.ceil(remainingMs / 1000);
  const time = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`;
  return <button className={`btn training-action-button rest-timer ${running ? "rest-timer-running" : ""}`} type="button" aria-label={running ? `Reiniciar temporizador de descanso, quedan ${time}` : "Iniciar temporizador de descanso"} onClick={() => {
    if (running) { setRunning(false); deadline.current = null; setRemainingMs(seconds * 1000); }
    else { deadline.current = Date.now() + seconds * 1000; setRemainingMs(seconds * 1000); setRunning(true); }
  }}><span aria-hidden="true">⏱</span> {running ? <span role="timer" className="tabular-nums">{time}</span> : "TIMER DESCANSO"}</button>;
}

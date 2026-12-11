'use client';

import { useState, useEffect } from 'react';

export default function CookTimer({ defaultMinutes = 10 }: { defaultMinutes?: number }) {
  const [secondsLeft, setSecondsLeft] = useState(defaultMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return;
    if (secondsLeft <= 0) {
      setIsRunning(false);
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isRunning, secondsLeft]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  const setPreset = (minutes: number) => {
    setIsRunning(false);
    setSecondsLeft(minutes * 60);
  };

  return (
    <div className="bg-stone-900 text-white rounded-2xl p-5 shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-orange-400">
          ⏱ Temporizador de Cocina
        </span>
        {secondsLeft === 0 && (
          <span className="text-xs bg-emerald-500 text-stone-950 font-bold px-2.5 py-0.5 rounded-full animate-pulse">
            ¡Tiempo cumplido!
          </span>
        )}
      </div>

      <div className="text-4xl font-mono font-bold tracking-widest text-center my-3">
        {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
      </div>

      <div className="flex gap-2 justify-center mb-4">
        {[5, 10, 15, 30].map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setPreset(m)}
            className="text-xs bg-stone-800 hover:bg-stone-700 text-stone-200 px-2.5 py-1 rounded-lg transition cursor-pointer"
          >
            {m}m
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setIsRunning(!isRunning)}
          className={`py-2 rounded-xl font-semibold text-sm transition cursor-pointer ${
            isRunning
              ? 'bg-amber-500 hover:bg-amber-400 text-stone-950'
              : 'bg-orange-600 hover:bg-orange-500 text-white'
          }`}
        >
          {isRunning ? 'Pausar' : 'Iniciar'}
        </button>
        <button
          type="button"
          onClick={() => setPreset(defaultMinutes)}
          className="py-2 rounded-xl font-semibold text-sm bg-stone-800 hover:bg-stone-700 text-stone-300 transition cursor-pointer"
        >
          Reiniciar
        </button>
      </div>
    </div>
  );
}
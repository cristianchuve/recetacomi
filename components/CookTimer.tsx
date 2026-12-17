'use client';

import { useEffect, useReducer } from 'react';

type TimerState = {
  secondsLeft: number;
  isRunning: boolean;
};

type TimerAction = { type: 'toggle' } | { type: 'set'; minutes: number } | { type: 'tick' };

function timerReducer(state: TimerState, action: TimerAction): TimerState {
  if (action.type === 'set') {
    return { secondsLeft: action.minutes * 60, isRunning: false };
  }

  if (action.type === 'toggle') {
    return state.secondsLeft > 0 ? { ...state, isRunning: !state.isRunning } : state;
  }

  if (!state.isRunning || state.secondsLeft <= 1) {
    return { secondsLeft: 0, isRunning: false };
  }

  return { ...state, secondsLeft: state.secondsLeft - 1 };
}

export default function CookTimer({ defaultMinutes = 10 }: { defaultMinutes?: number }) {
  const [timer, dispatch] = useReducer(timerReducer, defaultMinutes, (minutes) => ({
    secondsLeft: minutes * 60,
    isRunning: false,
  }));
  const { secondsLeft, isRunning } = timer;

  useEffect(() => {
    if (!isRunning) return;
    const intervalId = setInterval(() => dispatch({ type: 'tick' }), 1000);
    return () => clearInterval(intervalId);
  }, [isRunning]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  const setPreset = (minutes: number) => {
    dispatch({ type: 'set', minutes });
  };

  return (
    <div className="rounded-2xl bg-[#183A2F] p-5 text-white shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#F2A17F]">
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
          onClick={() => dispatch({ type: 'toggle' })}
          className={`py-2 rounded-xl font-semibold text-sm transition cursor-pointer ${
            isRunning
              ? 'bg-[#F7F3EC] hover:bg-white text-[#183A2F]'
                : 'bg-[#E05A2B] hover:bg-[#C84A21] text-white'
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
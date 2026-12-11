'use client';

import { useState } from 'react';
import Link from 'next/link';
import CookTimer from './CookTimer';
import type { IngredientItem } from '@/db/schema';

export interface RecipeRecord {
  id: number;
  slug: string;
  title: string;
  category: string;
  description: string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  difficulty: string;
  ingredients: IngredientItem[];
  steps: string[];
  createdAt?: Date | string | null;
  gradient?: string | null;
  emoji?: string | null;
  tips?: string | null;
}

const categoryDefaults: Record<string, { gradient: string; emoji: string; tips: string }> = {
  'Platos Fuertes': {
    gradient: 'from-orange-600 via-amber-500 to-yellow-500',
    emoji: '🍲',
    tips: 'Prueba el punto de sal y cocción antes de servir y deja reposar unos minutos.',
  },
  Postres: {
    gradient: 'from-amber-500 via-orange-500 to-rose-500',
    emoji: '🍰',
    tips: 'Respeta los tiempos de reposo y horneado para lograr la textura ideal.',
  },
  Desayunos: {
    gradient: 'from-pink-500 via-rose-500 to-amber-400',
    emoji: '🥞',
    tips: 'Ten todos los ingredientes listos antes de encender el fuego para una cocción pareja.',
  },
  Bebidas: {
    gradient: 'from-emerald-500 via-teal-500 to-cyan-500',
    emoji: '🥤',
    tips: 'Sirve bien frío o agrega el hielo justo al final para mantener su sabor.',
  },
};

export default function RecipeClientView({ recipe }: { recipe: RecipeRecord }) {
  const [servings, setServings] = useState<number>(recipe.servings || 4);
  const [checkedIngredients, setCheckedIngredients] = useState<number[]>([]);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const baseServings = recipe.servings > 0 ? recipe.servings : 1;
  const ratio = servings / baseServings;
  const progress =
    recipe.steps.length > 0
      ? Math.round((completedSteps.length / recipe.steps.length) * 100)
      : 0;

  const fallbackStyle = categoryDefaults[recipe.category] ?? {
    gradient: 'from-orange-600 via-amber-500 to-yellow-500',
    emoji: '🍽️',
    tips: 'Ajusta las porciones según tus invitados y disfruta la preparación.',
  };

  const gradient = recipe.gradient || fallbackStyle.gradient;
  const emoji = recipe.emoji || fallbackStyle.emoji;
  const tips = recipe.tips || fallbackStyle.tips;

  const toggleIngredient = (idx: number) => {
    setCheckedIngredients((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const toggleStep = (idx: number) => {
    setCompletedSteps((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const formatAmount = (amount: number | null) => {
    if (amount === null) return '';
    const scaled = amount * ratio;
    return Number.isInteger(scaled)
      ? scaled.toString()
      : scaled.toFixed(1).replace(/\.0$/, '');
  };

  return (
    <main className="min-h-screen bg-stone-50 text-stone-900 pb-16">
      {/* Banner superior */}
      <div className={`bg-linear-to-r ${gradient} text-white py-12 px-6`}>
        <div className="max-w-5xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold bg-black/20 hover:bg-black/30 px-4 py-2 rounded-full transition mb-6"
          >
            ← Volver a recetas
          </Link>

          <div className="flex items-center gap-4">
            <span className="text-5xl md:text-6xl">{emoji}</span>
            <div>
              <span className="text-xs font-bold uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full">
                {recipe.category} • {recipe.difficulty}
              </span>
              <h1 className="text-3xl md:text-5xl font-extrabold mt-2">{recipe.title}</h1>
            </div>
          </div>

          <p className="mt-4 text-white/90 max-w-2xl text-base md:text-lg">
            {recipe.description}
          </p>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="max-w-5xl mx-auto px-6 -mt-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Columna izquierda: Ingredientes + Temporizador */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-md border border-stone-200">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <h2 className="text-xl font-bold">Ingredientes</h2>

              {/* Selector dinámico de porciones */}
              <div className="flex items-center gap-2 bg-stone-100 rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.max(1, s - 1))}
                  className="w-7 h-7 rounded-lg bg-white font-bold shadow-sm hover:bg-orange-50 cursor-pointer"
                >
                  -
                </button>
                <span className="text-xs font-bold px-2">{servings} porc.</span>
                <button
                  type="button"
                  onClick={() => setServings((s) => s + 1)}
                  className="w-7 h-7 rounded-lg bg-white font-bold shadow-sm hover:bg-orange-50 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <ul className="mt-4 space-y-3">
              {recipe.ingredients.map((item, idx) => {
                const checked = checkedIngredients.includes(idx);
                return (
                  <li
                    key={idx}
                    onClick={() => toggleIngredient(idx)}
                    className={`flex items-start gap-3 p-2 rounded-xl cursor-pointer transition ${
                      checked
                        ? 'bg-stone-50 text-stone-400 line-through'
                        : 'hover:bg-orange-50/60'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {}}
                      className="mt-1 accent-orange-600 w-4 h-4 cursor-pointer"
                    />
                    <span className="text-sm">
                      {item.amount !== null && (
                        <strong className="text-orange-600 font-bold">
                          {formatAmount(item.amount)} {item.unit}{' '}
                        </strong>
                      )}
                      {item.name}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <CookTimer defaultMinutes={recipe.cookTimeMinutes || 10} />
        </div>

        {/* Columna derecha: Pasos interactivos */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-6 md:p-8 shadow-md border border-stone-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">Preparación paso a paso</h2>
              <span className="text-xs font-bold text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
                {progress}% completado
              </span>
            </div>

            {/* Barra de progreso */}
            <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden mb-6">
              <div
                className="h-full bg-orange-600 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            <ol className="space-y-4">
              {recipe.steps.map((step, idx) => {
                const done = completedSteps.includes(idx);
                return (
                  <li
                    key={idx}
                    onClick={() => toggleStep(idx)}
                    className={`p-4 rounded-2xl border transition cursor-pointer flex gap-4 ${
                      done
                        ? 'bg-emerald-50/60 border-emerald-200 text-stone-500'
                        : 'bg-stone-50/50 border-stone-200 hover:border-orange-300'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                        done ? 'bg-emerald-500 text-white' : 'bg-orange-600 text-white'
                      }`}
                    >
                      {done ? '✓' : idx + 1}
                    </span>
                    <p
                      className={`text-sm md:text-base leading-relaxed ${
                        done ? 'line-through' : ''
                      }`}
                    >
                      {step}
                    </p>
                  </li>
                );
              })}
            </ol>

            {/* Consejo del chef */}
            <div className="mt-8 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3">
              <span className="text-2xl">💡</span>
              <div>
                <h3 className="text-sm font-bold text-amber-900">Consejo del Chef</h3>
                <p className="text-sm text-amber-800 mt-0.5">{tips}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
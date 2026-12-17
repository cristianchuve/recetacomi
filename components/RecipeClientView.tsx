'use client';

import { useState } from 'react';
import Link from 'next/link';
import CookTimer from './CookTimer';
import RecipeImage from './RecipeImage';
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
  imageUrl?: string | null;
  origin?: string | null;
  createdAt?: Date | string | null;
  emoji?: string | null;
  tips?: string | null;
}

const categoryDefaults: Record<string, { emoji: string; tips: string }> = {
  'Platos Fuertes': {
    emoji: '🍲',
    tips: 'Prueba el punto de sal y cocción antes de servir y deja reposar unos minutos.',
  },
  Postres: {
    emoji: '🍰',
    tips: 'Respeta los tiempos de reposo y horneado para lograr la textura ideal.',
  },
  Desayunos: {
    emoji: '🥞',
    tips: 'Ten todos los ingredientes listos antes de encender el fuego para una cocción pareja.',
  },
  Bebidas: {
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
    emoji: '🍽️',
    tips: 'Ajusta las porciones según tus invitados y disfruta la preparación.',
  };
  const emoji = recipe.emoji || fallbackStyle.emoji;
  const tips = recipe.tips || fallbackStyle.tips;
  const imageSrc = recipe.imageUrl?.trim() || `/images/recetas/${recipe.slug}.webp`;
  const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

  const toggleIngredient = (index: number) => {
    setCheckedIngredients((previous) =>
      previous.includes(index)
        ? previous.filter((itemIndex) => itemIndex !== index)
        : [...previous, index]
    );
  };

  const toggleStep = (index: number) => {
    setCompletedSteps((previous) =>
      previous.includes(index)
        ? previous.filter((stepIndex) => stepIndex !== index)
        : [...previous, index]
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
    <main className="min-h-screen bg-[#F7F3EC] pb-16 text-[#21221E]">
      <section className="bg-[#183A2F] text-[#F7F3EC]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-8 md:grid-cols-2 md:px-8 md:pb-20 md:pt-10">
          <div>
            <Link
              href="/"
              className="mb-9 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white/90 transition hover:bg-white/10"
            >
              ← Volver a recetas
            </Link>
            <div className="flex flex-wrap gap-2 text-xs font-bold uppercase tracking-[0.16em]">
              <span className="rounded-full bg-white/10 px-3 py-1.5">{recipe.category}</span>
              <span className="rounded-full bg-white/10 px-3 py-1.5">
                {recipe.origin?.trim() || 'Receta de casa'}
              </span>
            </div>
            <h1 className="mt-5 max-w-2xl font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              {recipe.title}
            </h1>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/80">
              <span>◷ {totalTime} min</span>
              <span>{recipe.difficulty}</span>
              <span>{servings} porciones</span>
            </div>
          </div>

          <RecipeImage
            src={imageSrc}
            alt={recipe.title}
            emoji={emoji}
            className="h-85 w-full rounded-t-[180px] rounded-b-3xl sm:h-105 md:h-120"
            sizes="(min-width: 768px) 44vw, 100vw"
            priority
          />
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-9 max-w-6xl px-5 md:px-8">
        <div className="rounded-3xl border border-[#E7E1D8] bg-white p-6 shadow-lg shadow-[#183A2F]/5 md:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E05A2B]">
            Detrás del plato
          </p>
          <p className="mt-3 max-w-4xl font-display text-xl leading-relaxed text-[#183A2F] md:text-2xl">
            {recipe.description}
          </p>
        </div>
      </div>

      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-5 pt-9 md:px-8 lg:grid-cols-3 lg:gap-8">
        <div className="space-y-6">
          <div className="rounded-3xl border border-[#E7E1D8] bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEAE2] pb-4">
              <h2 className="font-display text-2xl font-bold text-[#183A2F]">Ingredientes</h2>
              <div className="flex shrink-0 items-center gap-2 rounded-full bg-[#F7F3EC] p-1">
                <button
                  type="button"
                  aria-label="Reducir porciones"
                  onClick={() => setServings((current) => Math.max(1, current - 1))}
                  className="h-8 w-8 rounded-full bg-white font-bold text-[#183A2F] shadow-sm transition hover:text-[#E05A2B]"
                >
                  −
                </button>
                <span className="whitespace-nowrap px-1 text-xs font-bold">
                  {servings} porc.
                </span>
                <button
                  type="button"
                  aria-label="Aumentar porciones"
                  onClick={() => setServings((current) => current + 1)}
                  className="h-8 w-8 rounded-full bg-white font-bold text-[#183A2F] shadow-sm transition hover:text-[#E05A2B]"
                >
                  +
                </button>
              </div>
            </div>

            <ul className="mt-4 space-y-2">
              {recipe.ingredients.map((item, index) => {
                const checked = checkedIngredients.includes(index);
                return (
                  <li
                    key={`${item.name}-${index}`}
                    onClick={() => toggleIngredient(index)}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl p-2 transition ${
                      checked
                        ? 'bg-[#F7F3EC] text-[#8A837B] line-through'
                        : 'hover:bg-[#F7F3EC]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleIngredient(index)}
                      onClick={(event) => event.stopPropagation()}
                      className="mt-1 h-4 w-4 cursor-pointer accent-[#E05A2B]"
                    />
                    <span className="text-sm leading-relaxed">
                      {item.amount !== null && (
                        <strong className="font-bold text-[#E05A2B]">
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

        <div className="lg:col-span-2">
          <div className="rounded-3xl border border-[#E7E1D8] bg-white p-6 shadow-sm md:p-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold text-[#183A2F] md:text-3xl">
                Preparación
              </h2>
              <span className="rounded-full bg-[#F9E4D9] px-3 py-1.5 text-xs font-bold text-[#A53F20]">
                {progress}% completado
              </span>
            </div>

            <div className="mb-7 h-1.5 w-full overflow-hidden rounded-full bg-[#F0EDE8]">
              <div
                className="h-full bg-[#E05A2B] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            <ol className="space-y-4">
              {recipe.steps.map((step, index) => {
                const done = completedSteps.includes(index);
                return (
                  <li
                    key={`${index}-${step}`}
                    onClick={() => toggleStep(index)}
                    className={`flex cursor-pointer gap-4 rounded-2xl border p-4 transition ${
                      done
                        ? 'border-[#DDE8DE] bg-[#F3F7F2] text-[#6B655E]'
                        : 'border-[#E7E1D8] bg-[#FCFAF7] hover:border-[#E05A2B]/50'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${
                        done ? 'bg-[#183A2F]' : 'bg-[#E05A2B]'
                      }`}
                    >
                      {done ? '✓' : index + 1}
                    </span>
                    <p className={`pt-1 text-sm leading-relaxed md:text-base ${done ? 'line-through' : ''}`}>
                      {step}
                    </p>
                  </li>
                );
              })}
            </ol>

            {tips && (
              <div className="mt-8 rounded-2xl border border-[#E9DAB9] bg-[#F7F0E2] p-5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#8C6229]">
                  Consejo del chef
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#514A42]">{tips}</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

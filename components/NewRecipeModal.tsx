'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { IngredientItem } from '@/db/schema';

export type RecipeCategory = 'Platos Fuertes' | 'Postres' | 'Desayunos' | 'Bebidas';
export type RecipeDifficulty = 'Fácil' | 'Media' | 'Difícil';

export interface CreatedRecipePayload {
  id?: number;
  slug: string;
  title: string;
  category: string;
  difficulty: string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  description: string;
  imageUrl?: string | null;
  origin?: string | null;
  ingredients: IngredientItem[];
  steps: string[];
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onAddRecipe?: (recipe: CreatedRecipePayload) => void;
}

export default function NewRecipeModal({ isOpen, onClose, onAddRecipe }: Props) {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<RecipeCategory>('Platos Fuertes');
  const [difficulty, setDifficulty] = useState<RecipeDifficulty>('Fácil');
  const prepTimeMinutes = 15;
  const [cookTime, setCookTime] = useState('25');
  const [servings, setServings] = useState('4');
  const [description, setDescription] = useState('');
  const [origin, setOrigin] = useState('');
  const [rawIngredients, setRawIngredients] = useState('');
  const [rawSteps, setRawSteps] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [errors, setErrors] = useState<{
    title?: string;
    ingredients?: string;
    steps?: string;
  }>({});

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const nextErrors: typeof errors = {};
    if (!title.trim()) nextErrors.title = 'Escribe el nombre de la receta.';
    if (!rawIngredients.trim()) nextErrors.ingredients = 'Agrega al menos un ingrediente.';
    if (!rawSteps.trim()) nextErrors.steps = 'Describe al menos un paso de preparación.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const parsedIngredients: IngredientItem[] = rawIngredients
      .split('\n')
      .filter((line) => line.trim())
      .map((line) => {
        const match = line.trim().match(/^(\d+(?:[.,]\d+)?)\s+(\S+)\s+(.+)$/);
        if (match) {
          return {
            amount: parseFloat(match[1].replace(',', '.')),
            unit: match[2],
            name: match[3],
          };
        }
        return { amount: null, unit: '', name: line.trim() };
      });

    const parsedSteps = rawSteps
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      title: title.trim(),
      category,
      difficulty,
      prepTimeMinutes,
      cookTimeMinutes: Number(cookTime) || 20,
      servings: Math.max(1, Number(servings) || 2),
      description: description.trim() || 'Receta casera creada desde el recetario interactivo.',
      origin: origin.trim() || undefined,
      ingredients: parsedIngredients,
      steps: parsedSteps,
    };

    try {
      setIsSubmitting(true);

      const res = await fetch('/api/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setSubmitError(data.error || 'No se pudo guardar la receta en MySQL.');
        return;
      }

      onAddRecipe?.(data);
      setTitle('');
      setDescription('');
      setOrigin('');
      setRawIngredients('');
      setRawSteps('');
      setErrors({});
      router.refresh();
      onClose();
    } catch {
      setSubmitError('Error de red al conectar con /api/recipes.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 md:p-8 shadow-2xl border border-stone-200 my-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl font-bold text-[#183A2F]">Nueva receta</h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-600 cursor-pointer disabled:opacity-50"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">
              Nombre del plato *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors({ ...errors, title: undefined });
              }}
              placeholder="Ej. Silpancho Cochabambino"
              className="w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E05A2B]"
            />
            {errors.title && <p className="text-xs text-red-600 mt-1">{errors.title}</p>}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Categoría</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as RecipeCategory)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm bg-white"
              >
                <option>Platos Fuertes</option>
                <option>Postres</option>
                <option>Desayunos</option>
                <option>Bebidas</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Dificultad</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as RecipeDifficulty)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm bg-white"
              >
                <option>Fácil</option>
                <option>Media</option>
                <option>Difícil</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Cocción (min)</label>
              <input
                type="number"
                min={0}
                value={cookTime}
                onChange={(e) => setCookTime(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Porciones</label>
              <input
                type="number"
                min={1}
                value={servings}
                onChange={(e) => setServings(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">
              Descripción corta
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Una frase atractiva sobre el plato..."
              className="w-full rounded-xl border border-stone-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#E05A2B]"
            />
          </div>

          <div>
            <label htmlFor="recipe-origin" className="block text-sm font-semibold text-stone-700 mb-1">
              Origen del plato <span className="font-normal text-stone-400">(opcional)</span>
            </label>
            <input
              id="recipe-origin"
              type="text"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              maxLength={100}
              placeholder="Ej. Santa Cruz, La Paz o Receta de casa"
              className="w-full rounded-xl border border-stone-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#E05A2B]"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">
              Ingredientes *{' '}
              <span className="font-normal text-stone-400">(uno por línea, ej: 2 tazas arroz)</span>
            </label>
            <textarea
              rows={3}
              value={rawIngredients}
              onChange={(e) => {
                setRawIngredients(e.target.value);
                if (errors.ingredients) setErrors({ ...errors, ingredients: undefined });
              }}
              placeholder={'500 g carne molida\n2 tazas arroz cocido\n4 unidades huevos'}
              className="w-full rounded-xl border border-stone-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#E05A2B]"
            />
            {errors.ingredients && (
              <p className="text-xs text-red-600 mt-1">{errors.ingredients}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">
              Pasos de preparación *{' '}
              <span className="font-normal text-stone-400">(un paso por línea)</span>
            </label>
            <textarea
              rows={3}
              value={rawSteps}
              onChange={(e) => {
                setRawSteps(e.target.value);
                if (errors.steps) setErrors({ ...errors, steps: undefined });
              }}
              placeholder={'Sazona la carne y aplánala bien fina.\nFríe en sartén caliente hasta dorar.'}
              className="w-full rounded-xl border border-stone-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#E05A2B]"
            />
            {errors.steps && <p className="text-xs text-red-600 mt-1">{errors.steps}</p>}
          </div>

          {submitError && (
            <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              {submitError}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-stone-600 hover:bg-stone-100 cursor-pointer disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-[#E05A2B] hover:bg-[#C84A21] text-white shadow-md cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? 'Guardando...' : 'Guardar Receta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
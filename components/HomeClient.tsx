'use client';

import { useState, useMemo, useSyncExternalStore } from 'react';
import Link from 'next/link';
import ChefDespensaBox from '@/components/ChefDespensaBox';
import NewRecipeModal from '@/components/NewRecipeModal';
import type { IngredientItem } from '@/db/schema';

export interface HomeRecipeItem {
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
  gradient?: string | null;
  emoji?: string | null;
}

const CATEGORIES = ['Todas', 'Platos Fuertes', 'Postres', 'Desayunos', 'Bebidas'];
const FAVORITES_STORAGE_KEY = 'sabores_favorites';
const FAVORITES_CHANGE_EVENT = 'sabores-favorites-change';

function subscribeToFavorites(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(FAVORITES_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(FAVORITES_CHANGE_EVENT, callback);
  };
}

function getFavoritesSnapshot() {
  return window.localStorage.getItem(FAVORITES_STORAGE_KEY) ?? '[]';
}

function getServerFavoritesSnapshot() {
  return '[]';
}

const categoryVisuals: Record<string, { gradient: string; emoji: string }> = {
  'Platos Fuertes': {
    gradient: 'from-orange-500 via-rose-500 to-amber-500',
    emoji: '🍲',
  },
  Postres: {
    gradient: 'from-amber-400 via-orange-500 to-rose-500',
    emoji: '🍰',
  },
  Desayunos: {
    gradient: 'from-pink-500 via-rose-500 to-amber-400',
    emoji: '🥞',
  },
  Bebidas: {
    gradient: 'from-emerald-500 via-teal-500 to-cyan-500',
    emoji: '🥤',
  },
};

export default function HomeClient({
  initialDbRecipes,
}: {
  initialDbRecipes: HomeRecipeItem[];
}) {
  const [recipes, setRecipes] = useState<HomeRecipeItem[]>(initialDbRecipes);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const favoritesSnapshot = useSyncExternalStore(
    subscribeToFavorites,
    getFavoritesSnapshot,
    getServerFavoritesSnapshot
  );
  const favorites = useMemo(() => {
    try {
      const parsed: unknown = JSON.parse(favoritesSnapshot);
      return Array.isArray(parsed)
        ? parsed.filter((favorite): favorite is string => typeof favorite === 'string')
        : [];
    } catch {
      return [];
    }
  }, [favoritesSnapshot]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const toggleFavorite = (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    const key = String(id);
    const updated = favorites.includes(key)
      ? favorites.filter((fav) => fav !== key)
      : [...favorites, key];
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event(FAVORITES_CHANGE_EVENT));
  };

  const handleRecipeCreated = async () => {
    try {
      const res = await fetch('/api/recipes', { cache: 'no-store' });
      if (res.ok) {
        const freshRecipes: HomeRecipeItem[] = await res.json();
        setRecipes(freshRecipes);
      }
    } catch {
      // Si falla el fetch inmediato, router.refresh() en el modal sincronizará al revalidar
    }
  };

  const filteredRecipes = useMemo(() => {
    return recipes.filter((r) => {
      const matchesCategory = selectedCategory === 'Todas' || r.category === selectedCategory;
      const matchesFav = !onlyFavorites || favorites.includes(String(r.id));
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.ingredients.some((i) => i.name.toLowerCase().includes(q));
      return matchesCategory && matchesFav && matchesSearch;
    });
  }, [recipes, selectedCategory, onlyFavorites, favorites, search]);

  return (
    <main className="min-h-screen bg-stone-50 text-stone-900">
      {/* Hero dinámico */}
      <header className="bg-linear-to-br from-orange-600 via-orange-500 to-amber-500 text-white">
        <div className="max-w-6xl mx-auto px-6 py-12 md:py-16">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <span className="inline-block bg-white/20 backdrop-blur-sm text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3">
                Tu Cocina Interactiva con cristian
              </span>
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
                Sabores en Casa
              </h1>
              <p className="mt-2 text-orange-50 text-base md:text-lg max-w-xl">
                Busca por ingrediente, ajusta porciones al instante y cocina paso a paso con temporizador integrado.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="self-start md:self-center bg-stone-950 hover:bg-stone-800 text-white font-semibold px-6 py-3.5 rounded-2xl shadow-lg transition flex items-center gap-2 cursor-pointer"
            >
              <span className="text-lg">+</span> Crear Receta
            </button>
          </div>

          {/* Barra de búsqueda */}
          <div className="mt-8 relative max-w-2xl">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar receta o ingrediente (ej. charque, queso, canela)..."
              className="w-full bg-white text-stone-900 placeholder-stone-400 rounded-2xl pl-12 pr-4 py-4 shadow-xl focus:outline-none focus:ring-4 focus:ring-orange-300 text-sm md:text-base"
            />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl">🔍</span>
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                Limpiar
              </button>
            )}
          </div>
        </div>
      </header>

      <ChefDespensaBox />

      {/* Filtros de categoría y favoritos */}
      <section className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-orange-600 text-white shadow-sm'
                    : 'bg-white text-stone-600 border border-stone-200 hover:border-orange-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setOnlyFavorites(!onlyFavorites)}
            className={`px-4 py-2 rounded-full text-sm font-semibold border transition flex items-center gap-1.5 cursor-pointer ${
              onlyFavorites
                ? 'bg-rose-50 border-rose-300 text-rose-600'
                : 'bg-white border-stone-200 text-stone-600 hover:border-rose-200'
            }`}
          >
            <span>{onlyFavorites ? '❤️' : '🤍'}</span>
            Favoritos ({favorites.length})
          </button>
        </div>

        {/* Cuadrícula de tarjetas */}
        {filteredRecipes.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-stone-200">
            <p className="text-4xl mb-3">🍽️</p>
            <h3 className="text-lg font-bold text-stone-800">
              No encontramos recetas con ese filtro
            </h3>
            <p className="text-sm text-stone-500 mt-1">
              Prueba limpiando la búsqueda o crea una nueva receta con el botón superior.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRecipes.map((recipe) => {
              const isFav = favorites.includes(String(recipe.id));
              const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;
              const fallback = categoryVisuals[recipe.category] ?? {
                gradient: 'from-orange-500 via-rose-500 to-amber-500',
                emoji: '🍽️',
              };
              const gradient = recipe.gradient || fallback.gradient;
              const emoji = recipe.emoji || fallback.emoji;

              return (
                <Link
                  key={recipe.id}
                  href={`/recetas/${recipe.slug}`}
                  className="group bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 flex flex-col"
                >
                  {/* Cabecera visual de la tarjeta */}
                  <div
                    className={`h-36 bg-linear-to-r ${gradient} p-5 flex items-start justify-between relative`}
                  >
                    <span className="bg-white/90 backdrop-blur-sm text-stone-800 text-xs font-bold px-3 py-1 rounded-full">
                      {recipe.category}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => toggleFavorite(e, recipe.id)}
                      aria-label="Guardar en favoritos"
                      className="w-9 h-9 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow transition cursor-pointer"
                    >
                      {isFav ? '❤️' : '🤍'}
                    </button>

                    <span className="text-5xl absolute bottom-3 right-5 drop-shadow-md group-hover:scale-110 transition-transform">
                      {emoji}
                    </span>
                  </div>

                  {/* Cuerpo de la tarjeta */}
                  <div className="p-6 flex-1 flex flex-col">
                    <h2 className="text-xl font-bold text-stone-900 group-hover:text-orange-600 transition">
                      {recipe.title}
                    </h2>

                    <p className="mt-2 text-sm text-stone-600 line-clamp-2 flex-1">
                      {recipe.description}
                    </p>

                    <div className="mt-5 pt-4 border-t border-stone-100 flex items-center justify-between text-xs font-medium text-stone-500">
                      <span>⏱ {totalTime} min</span>
                      <span>🍽 {recipe.servings} porc.</span>
                      <span className="px-2.5 py-0.5 rounded-md bg-stone-100 text-stone-700">
                        {recipe.difficulty}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <NewRecipeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddRecipe={handleRecipeCreated}
      />
    </main>
  );
}
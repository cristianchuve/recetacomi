'use client';

import { useMemo, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import ChefDespensaBox from '@/components/ChefDespensaBox';
import NewRecipeModal from '@/components/NewRecipeModal';
import RecipeImage from '@/components/RecipeImage';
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
  imageUrl?: string | null;
  origin?: string | null;
  gradient?: string | null;
  emoji?: string | null;
}

const CATEGORIES = ['Todas', 'Platos Fuertes', 'Postres', 'Desayunos', 'Bebidas'] as const;
const QUICK_SEARCHES = ['charque', 'queso', 'canela'];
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

const categoryVisuals: Record<string, { backgroundColor: string; emoji: string }> = {
  'Platos Fuertes': { backgroundColor: '#E8DDD1', emoji: '🍲' },
  Postres: { backgroundColor: '#F0E4D2', emoji: '🍰' },
  Desayunos: { backgroundColor: '#EDE1D6', emoji: '🥞' },
  Bebidas: { backgroundColor: '#DDE8DE', emoji: '🥤' },
};

function getRecipeImageSrc(recipe: HomeRecipeItem) {
  return recipe.imageUrl?.trim() || `/images/recetas/${recipe.slug}.webp`;
}

export default function HomeClient({
  initialDbRecipes,
}: {
  initialDbRecipes: HomeRecipeItem[];
}) {
  const [recipes, setRecipes] = useState<HomeRecipeItem[]>(initialDbRecipes);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const recipesRef = useRef<HTMLElement | null>(null);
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

  const toggleFavorite = (event: React.MouseEvent, id: number) => {
    event.preventDefault();
    const key = String(id);
    const updated = favorites.includes(key)
      ? favorites.filter((favorite) => favorite !== key)
      : [...favorites, key];
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event(FAVORITES_CHANGE_EVENT));
  };

  const handleRecipeCreated = async () => {
    try {
      const response = await fetch('/api/recipes', { cache: 'no-store' });
      if (response.ok) {
        const freshRecipes: HomeRecipeItem[] = await response.json();
        setRecipes(freshRecipes);
      }
    } catch {
      // Si falla este fetch, router.refresh() en el modal sincronizará la lista.
    }
  };

  const filteredRecipes = useMemo(() => {
    return recipes.filter((recipe) => {
      const matchesCategory =
        selectedCategory === 'Todas' || recipe.category === selectedCategory;
      const matchesFavorite = !onlyFavorites || favorites.includes(String(recipe.id));
      const query = search.trim().toLowerCase();
      const matchesSearch =
        !query ||
        recipe.title.toLowerCase().includes(query) ||
        recipe.description.toLowerCase().includes(query) ||
        recipe.ingredients.some((ingredient) => ingredient.name.toLowerCase().includes(query));
      return matchesCategory && matchesFavorite && matchesSearch;
    });
  }, [recipes, selectedCategory, onlyFavorites, favorites, search]);

  const categoryCounts = useMemo(
    () =>
      Object.fromEntries(
        CATEGORIES.map((category) => [
          category,
          category === 'Todas'
            ? recipes.length
            : recipes.filter((recipe) => recipe.category === category).length,
        ])
      ),
    [recipes]
  );

  const scrollToRecipes = () => {
    recipesRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const featuredRecipe = recipes[0];
  const featuredVisual = featuredRecipe
    ? categoryVisuals[featuredRecipe.category] ?? {
        backgroundColor: '#E8E7DD',
        emoji: '🍽️',
      }
    : { backgroundColor: '#E8E7DD', emoji: '🍽️' };

  return (
    <main className="min-h-screen bg-[#F7F3EC] text-[#21221E]">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-5 md:px-8">
        <Link href="/" className="font-display text-xl font-bold tracking-tight text-[#183A2F]">
          Sabores en Casa
        </Link>
        <div className="hidden items-center gap-8 text-sm font-semibold text-[#514A42] md:flex">
          <a className="transition hover:text-[#E05A2B]" href="#recetas">
            Recetas
          </a>
          <a className="transition hover:text-[#E05A2B]" href="#chef">
            Chef de despensa
          </a>
        </div>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="rounded-full bg-[#E05A2B] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#C84A21]"
        >
          + Crear receta
        </button>
      </nav>

      <section className="overflow-hidden bg-[#E05A2B] text-[#FFF9F2]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-12 md:grid-cols-2 md:px-8 md:py-16 lg:gap-16">
          <div className="max-w-2xl">
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.24em] text-white/75">
              Recetas para compartir
            </p>
            <h1 className="font-display text-5xl leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              <span className="font-sans font-extrabold">Sabores en </span>
              <span className="italic">Casa.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-white/85 md:text-lg">
              Cocina con lo que tienes, encuentra algo nuevo y haz de cada comida un buen recuerdo.
            </p>

            <form
              className="mt-8 flex max-w-xl items-center gap-2 rounded-full bg-white p-2 pl-5 shadow-lg shadow-[#8E321A]/15"
              onSubmit={(event) => {
                event.preventDefault();
                scrollToRecipes();
              }}
            >
              <label className="sr-only" htmlFor="hero-recipe-search">
                Buscar recetas o ingredientes
              </label>
              <input
                id="hero-recipe-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="¿Qué te gustaría cocinar?"
                className="min-w-0 flex-1 bg-transparent py-2 text-sm text-[#21221E] outline-none placeholder:text-[#8A837B]"
              />
              <button
                type="submit"
                aria-label="Buscar recetas"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#21221E] text-xl text-white transition hover:bg-[#183A2F]"
              >
                →
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
              <span className="mr-1 text-white/75">Prueba:</span>
              {QUICK_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    setSearch(term);
                    scrollToRecipes();
                  }}
                  className="rounded-full border border-white/35 px-3 py-1 text-white transition hover:bg-white/15"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg pb-8 md:pb-10">
            <RecipeImage
              src={
                featuredRecipe
                  ? getRecipeImageSrc(featuredRecipe)
                  : '/images/recetas/destacada.webp'
              }
              alt={featuredRecipe?.title ?? 'Plato destacado de Sabores en Casa'}
              emoji={featuredVisual.emoji}
              className="h-92.5 w-full rounded-t-[180px] rounded-b-3xl sm:h-110 md:h-125"
              sizes="(min-width: 768px) 42vw, 90vw"
              priority
            />
            {featuredRecipe ? (
              <Link
                href={`/recetas/${featuredRecipe.slug}`}
                className="absolute -bottom-1 left-4 flex max-w-[85%] -rotate-2 items-center gap-4 rounded-2xl bg-white px-5 py-4 text-[#21221E] shadow-xl sm:left-8"
              >
                <span className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#E05A2B]">
                    El clásico de la casa
                  </span>
                  <span className="mt-1 block truncate font-display text-lg font-bold">
                    {featuredRecipe.title}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#183A2F] text-lg text-white"
                >
                  →
                </span>
              </Link>
            ) : (
              <div className="absolute -bottom-1 left-4 -rotate-2 rounded-2xl bg-white px-5 py-4 font-display text-lg font-bold text-[#21221E] shadow-xl sm:left-8">
                El clásico de la casa
              </div>
            )}
          </div>
        </div>
      </section>

      <div aria-hidden="true" className="h-4 bg-[#21221E]" />

      <div id="chef" className="bg-[#F7F3EC] px-5 pt-10 md:px-8 md:pt-14">
        <ChefDespensaBox />
      </div>

      <section
        id="recetas"
        ref={recipesRef}
        className="mx-auto max-w-7xl scroll-mt-8 px-5 py-14 md:px-8 md:py-20"
      >
        <div className="mb-9 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E05A2B]">
              Encuentra tu próxima favorita
            </p>
            <h2 className="mt-2 font-display text-4xl font-bold tracking-tight text-[#183A2F] md:text-5xl">
              ¿Qué se te antoja?
            </h2>
          </div>
          <label className="flex w-full items-center gap-3 rounded-full border border-[#E7E1D8] bg-white px-5 py-3 text-[#6B655E] shadow-sm lg:max-w-sm">
            <span aria-hidden="true">⌕</span>
            <span className="sr-only">Buscar en el recetario</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar receta o ingrediente"
              className="w-full bg-transparent text-sm text-[#21221E] outline-none placeholder:text-[#8A837B]"
            />
          </label>
        </div>

        <div className="mb-8 flex flex-wrap items-center gap-2">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              aria-pressed={selectedCategory === category}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                selectedCategory === category
                  ? 'border-[#183A2F] bg-[#183A2F] text-white'
                  : 'border-[#E7E1D8] bg-white text-[#514A42] hover:border-[#183A2F]/40'
              }`}
            >
              {category}
              <span
                className={`ml-2 text-xs ${
                  selectedCategory === category ? 'text-white/70' : 'text-[#8A837B]'
                }`}
              >
                {categoryCounts[category]}
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => setOnlyFavorites((current) => !current)}
            aria-pressed={onlyFavorites}
            className={`ml-auto rounded-full border px-4 py-2 text-sm font-semibold transition ${
              onlyFavorites
                ? 'border-[#E05A2B]/30 bg-[#F9E4D9] text-[#A53F20]'
                : 'border-[#E7E1D8] bg-white text-[#514A42] hover:border-[#E05A2B]/40'
            }`}
          >
            {onlyFavorites ? '♥' : '♡'} Favoritos ({favorites.length})
          </button>
        </div>

        {filteredRecipes.length === 0 ? (
          <div className="rounded-3xl border border-[#E7E1D8] bg-white px-6 py-16 text-center">
            <p aria-hidden="true" className="mb-3 text-4xl">
              🍽️
            </p>
            <h3 className="font-display text-2xl font-bold text-[#183A2F]">
              No encontramos recetas con ese filtro
            </h3>
            <p className="mt-2 text-sm text-[#6B655E]">
              Prueba con otra búsqueda o crea una nueva receta.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredRecipes.map((recipe) => {
              const isFavorite = favorites.includes(String(recipe.id));
              const visual = categoryVisuals[recipe.category] ?? {
                backgroundColor: '#E8E7DD',
                emoji: '🍽️',
              };
              const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

              return (
                <Link
                  key={recipe.id}
                  href={`/recetas/${recipe.slug}`}
                  className="group overflow-hidden rounded-3xl border border-[#E7E1D8] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative">
                    <RecipeImage
                      src={getRecipeImageSrc(recipe)}
                      alt={recipe.title}
                      emoji={recipe.emoji || visual.emoji}
                      className="aspect-4/3 w-full"
                      sizes="(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 100vw"
                    />
                    <span className="absolute left-4 top-4 rounded-full bg-[#F7F3EC]/95 px-3 py-1.5 text-xs font-bold text-[#183A2F]">
                      {recipe.category}
                    </span>
                    <button
                      type="button"
                      onClick={(event) => toggleFavorite(event, recipe.id)}
                      aria-label={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                      className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-lg text-[#21221E] shadow-sm transition hover:scale-105"
                    >
                      {isFavorite ? '♥' : '♡'}
                    </button>
                    <span className="absolute bottom-4 left-4 rounded-full bg-[#21221E]/90 px-3 py-1.5 text-xs font-semibold text-[#F7F3EC]">
                      {recipe.origin?.trim() || 'Receta de casa'}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="line-clamp-2 font-display text-2xl font-bold leading-tight text-[#183A2F] transition-colors group-hover:text-[#E05A2B]">
                          {recipe.title}
                        </h3>
                        <p className="mt-3 text-sm text-[#6B655E]">
                          {totalTime} min <span className="mx-1.5">·</span>{' '}
                          {recipe.servings} porciones
                        </p>
                      </div>
                      <span
                        aria-hidden="true"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E7E1D8] text-lg text-[#183A2F] transition group-hover:border-[#E05A2B] group-hover:bg-[#E05A2B] group-hover:text-white"
                      >
                        →
                      </span>
                    </div>
                    <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#6B655E]">
                      {recipe.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <footer className="border-t border-[#E7E1D8] bg-[#F7F3EC]">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-8 text-sm text-[#6B655E] sm:flex-row sm:items-center sm:justify-between md:px-8">
          <span className="font-display text-lg font-bold text-[#183A2F]">
            Sabores en Casa
          </span>
          <span>Recetas para cocinar, compartir y recordar.</span>
        </div>
      </footer>

      <NewRecipeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddRecipe={handleRecipeCreated}
      />
    </main>
  );
}

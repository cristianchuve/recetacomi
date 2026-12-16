'use client';

import { useState } from 'react';
import Link from 'next/link';

type ChefRecommendation = {
  id: number;
  titulo: string;
  categoria: string;
  tiempoMinutos: number;
  porcentajeCoincidencia: number;
  ingredientesQueTienes: string[];
  ingredientesQueFaltan: string[];
  reemplazosSugeridos: string;
};

type ChefResponse = {
  saludoChef: string;
  recomendaciones: ChefRecommendation[];
  tipExtra: string;
};

export default function ChefDespensaBox() {
  const [ingredients, setIngredients] = useState('');
  const [recommendation, setRecommendation] = useState<ChefResponse | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const availableIngredients = ingredients.trim();

    if (!availableIngredients) {
      setError('Escribe los ingredientes que tienes.');
      setRecommendation(null);
      return;
    }

    setIsLoading(true);
    setError('');
    setRecommendation(null);

    try {
      const response = await fetch('/api/agents/chef', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ingredients: availableIngredients }),
      });
      const result: unknown = await response.json();

      if (!response.ok) {
        const message =
          typeof result === 'object' &&
          result !== null &&
          'error' in result &&
          typeof result.error === 'string'
            ? result.error
            : 'No se pudo obtener una recomendación.';
        setError(message);
        return;
      }

      if (
        typeof result !== 'object' ||
        result === null ||
        !('recommendation' in result) ||
        typeof result.recommendation !== 'object'
      ) {
        setError('El agente devolvió una respuesta inesperada.');
        return;
      }

      const chefResponse = result.recommendation as ChefResponse;
      setRecommendation(chefResponse);
    } catch {
      setError('No se pudo conectar con el agente. Inténtalo de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section
      aria-labelledby="chef-despensa-title"
      className="max-w-6xl mx-auto px-6 pt-8"
    >
      <div className="rounded-3xl border border-orange-200 bg-white p-6 shadow-sm md:p-8">
        <div className="mb-5">
          <p className="text-sm font-bold uppercase tracking-widest text-orange-600">
            Agente Chef de Despensa
          </p>
          <h2 id="chef-despensa-title" className="mt-1 text-2xl font-bold text-stone-900">
            ¿Qué puedo cocinar con lo que tengo?
          </h2>
          <p className="mt-2 text-sm text-stone-600">
            Cuéntame qué ingredientes tienes y buscaré recetas, lo que te falta y posibles reemplazos.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label htmlFor="chef-ingredients" className="sr-only">
            Ingredientes disponibles
          </label>
          <textarea
            id="chef-ingredients"
            value={ingredients}
            onChange={(event) => setIngredients(event.target.value)}
            placeholder="Ej.: arroz, huevo, tomate y cebolla"
            rows={3}
            maxLength={1000}
            disabled={isLoading}
            className="w-full resize-y rounded-2xl border border-stone-300 bg-stone-50 px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:border-orange-500 focus:outline-none focus:ring-4 focus:ring-orange-100 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={isLoading || !ingredients.trim()}
            aria-busy={isLoading}
            className="rounded-2xl bg-orange-600 px-5 py-3 font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? 'Consultando recetas…' : 'Consultar al chef'}
          </button>
        </form>

        <div aria-live="polite" className="mt-5">
          {isLoading && (
            <p className="flex items-center gap-2 text-sm font-medium text-orange-700">
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-orange-200 border-t-orange-600"
              />
              Revisando el catálogo de recetas…
            </p>
          )}
          {error && <p className="text-sm font-medium text-red-700">{error}</p>}
          {recommendation && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-orange-100 bg-orange-50/70 px-5 py-4 text-stone-800">
                <p className="font-medium leading-relaxed">{recommendation.saludoChef}</p>
              </div>

              {recommendation.recomendaciones.length > 0 ? (
                <div className="grid gap-4 lg:grid-cols-2">
                  {recommendation.recomendaciones.map((receta) => (
                    <article
                      key={receta.id}
                      className="flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-5 shadow-[0_8px_24px_rgba(120,113,108,0.08)]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-orange-600">
                            {receta.categoria}
                          </p>
                          <h3 className="mt-1 text-xl font-bold text-stone-900">
                            {receta.titulo}
                          </h3>
                        </div>
                        <span className="shrink-0 rounded-full bg-orange-100 px-3 py-1 text-sm font-bold text-orange-800">
                          {receta.porcentajeCoincidencia}% coincide
                        </span>
                      </div>

                      <p className="mt-3 text-sm font-medium text-stone-500">
                        Tiempo total: {receta.tiempoMinutos} min
                      </p>

                      <div className="mt-4 space-y-3">
                        {receta.ingredientesQueTienes.length > 0 && (
                          <div>
                            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-stone-500">
                              Ya tienes
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {receta.ingredientesQueTienes.map((ingrediente) => (
                                <span
                                  key={ingrediente}
                                  className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800"
                                >
                                  {ingrediente}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {receta.ingredientesQueFaltan.length > 0 && (
                          <div>
                            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-stone-500">
                              Te falta
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {receta.ingredientesQueFaltan.map((ingrediente) => (
                                <span
                                  key={ingrediente}
                                  className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-800"
                                >
                                  {ingrediente}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {receta.reemplazosSugeridos && (
                        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                          <p className="text-xs font-bold uppercase tracking-wide text-amber-800">
                            Reemplazos sugeridos
                          </p>
                          <p className="mt-1 text-sm leading-relaxed text-stone-700">
                            {receta.reemplazosSugeridos}
                          </p>
                        </div>
                      )}

                      <Link
                        href={`/recetas/${receta.id}`}
                        className="mt-5 inline-flex w-fit items-center justify-center rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700"
                      >
                        Ver receta
                      </Link>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="rounded-2xl border border-stone-200 bg-stone-50 p-5 text-sm text-stone-700">
                  No encontré una coincidencia suficientemente clara en el catálogo.
                </p>
              )}

              {recommendation.tipExtra && (
                <div className="rounded-2xl border border-stone-200 bg-stone-50 px-5 py-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-stone-500">
                    Tip del chef
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-stone-700">
                    {recommendation.tipExtra}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

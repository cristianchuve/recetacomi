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
      className="mx-auto max-w-7xl px-0"
    >
      <div className="rounded-3xl border border-[#E7E1D8] bg-white p-6 shadow-sm md:p-9">
        <div className="mb-5">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E05A2B]">
            Agente Chef de Despensa
          </p>
          <h2
            id="chef-despensa-title"
            className="mt-2 font-display text-3xl font-bold text-[#183A2F]"
          >
            ¿Qué puedo cocinar con lo que tengo?
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#6B655E]">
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
            className="w-full resize-y rounded-2xl border border-[#E7E1D8] bg-[#F7F3EC] px-4 py-3 text-[#21221E] placeholder:text-[#8A837B] focus:border-[#E05A2B] focus:outline-none focus:ring-4 focus:ring-[#E05A2B]/10 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={isLoading || !ingredients.trim()}
            aria-busy={isLoading}
            className="rounded-full bg-[#E05A2B] px-6 py-3 font-semibold text-white transition-colors hover:bg-[#C84A21] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? 'Consultando recetas…' : 'Consultar al chef'}
          </button>
        </form>

        <div aria-live="polite" className="mt-5">
          {isLoading && (
            <p className="flex items-center gap-2 text-sm font-medium text-[#C84A21]">
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-[#E7E1D8] border-t-[#E05A2B]"
              />
              Revisando el catálogo de recetas…
            </p>
          )}
          {error && <p className="text-sm font-medium text-red-700">{error}</p>}
          {recommendation && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-[#E7E1D8] bg-[#F7F3EC] px-5 py-4 text-[#21221E]">
                <p className="font-medium leading-relaxed">{recommendation.saludoChef}</p>
              </div>

              {recommendation.recomendaciones.length > 0 ? (
                <div className="grid gap-4 lg:grid-cols-2">
                  {recommendation.recomendaciones.map((receta) => (
                    <article
                      key={receta.id}
                      className="flex h-full flex-col rounded-2xl border border-[#E7E1D8] bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-[#E05A2B]">
                            {receta.categoria}
                          </p>
                          <h3 className="mt-1 font-display text-xl font-bold text-[#183A2F]">
                            {receta.titulo}
                          </h3>
                        </div>
                        <span className="shrink-0 rounded-full bg-[#E8F0EB] px-3 py-1 text-sm font-bold text-[#183A2F]">
                          {receta.porcentajeCoincidencia}% coincide
                        </span>
                      </div>

                      <p className="mt-3 text-sm font-medium text-[#6B655E]">
                        Tiempo total: {receta.tiempoMinutos} min
                      </p>

                      <div className="mt-4 space-y-3">
                        {receta.ingredientesQueTienes.length > 0 && (
                          <div>
                            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#6B655E]">
                              Ya tienes
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {receta.ingredientesQueTienes.map((ingrediente) => (
                                <span
                                  key={ingrediente}
                                  className="rounded-full bg-[#E8F0EB] px-3 py-1 text-xs font-semibold text-[#183A2F]"
                                >
                                  {ingrediente}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {receta.ingredientesQueFaltan.length > 0 && (
                          <div>
                            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#6B655E]">
                              Te falta
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {receta.ingredientesQueFaltan.map((ingrediente) => (
                                <span
                                  key={ingrediente}
                                  className="rounded-full bg-[#F7F0E2] px-3 py-1 text-xs font-semibold text-[#8C6229]"
                                >
                                  {ingrediente}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {receta.reemplazosSugeridos && (
                        <div className="mt-4 rounded-xl border border-[#E9DAB9] bg-[#F7F0E2] px-4 py-3">
                          <p className="text-xs font-bold uppercase tracking-wide text-[#8C6229]">
                            Reemplazos sugeridos
                          </p>
                          <p className="mt-1 text-sm leading-relaxed text-[#514A42]">
                            {receta.reemplazosSugeridos}
                          </p>
                        </div>
                      )}

                      <Link
                        href={`/recetas/${receta.id}`}
                        className="mt-5 inline-flex w-fit items-center justify-center rounded-full bg-[#183A2F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#E05A2B]"
                      >
                        Ver receta
                      </Link>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="rounded-2xl border border-[#E7E1D8] bg-[#F7F3EC] p-5 text-sm text-[#514A42]">
                  No encontré una coincidencia suficientemente clara en el catálogo.
                </p>
              )}

              {recommendation.tipExtra && (
                <div className="rounded-2xl border border-[#E7E1D8] bg-[#F7F3EC] px-5 py-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-[#6B655E]">
                    Tip del chef
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#514A42]">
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

import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { consultarCatalogoRecetasData } from '@/lib/agent-tools';

const requestSchema = z.object({
  ingredients: z.string().trim().min(1).max(1000),
});

const chefResponseSchema = z.object({
  saludoChef: z.string(),
  recomendaciones: z.array(
    z.object({
      id: z.number().int().positive(),
      titulo: z.string(),
      categoria: z.string(),
      tiempoMinutos: z.number().int().nonnegative(),
      porcentajeCoincidencia: z.number().int().min(0).max(100),
      ingredientesQueTienes: z.array(z.string()),
      ingredientesQueFaltan: z.array(z.string()),
      reemplazosSugeridos: z.string(),
    })
  ),
  tipExtra: z.string(),
});

function createCatalogFallback(
  catalogo: Awaited<ReturnType<typeof consultarCatalogoRecetasData>>,
  ingredientsText: string
) {
  const availableNames = ingredientsText
    .toLowerCase()
    .split(/[,;\n]+/)
    .map((value) => value.trim())
    .filter(Boolean);

  const recomendaciones = catalogo
    .map((recipe) => {
      const ingredientNames = recipe.ingredients.map((item) => item.name);
      const ingredientesQueTienes = ingredientNames.filter((name) =>
        availableNames.some(
          (available) =>
            name.toLowerCase().includes(available) ||
            available.includes(name.toLowerCase())
        )
      );
      const ingredientNameSet = new Set(
        ingredientesQueTienes.map((name) => name.toLowerCase())
      );
      const ingredientesQueFaltan = ingredientNames.filter(
        (name) => !ingredientNameSet.has(name.toLowerCase())
      );
      const porcentajeCoincidencia =
        ingredientNames.length === 0
          ? 0
          : Math.round((ingredientesQueTienes.length / ingredientNames.length) * 100);

      return {
        id: recipe.id,
        titulo: recipe.title,
        categoria: recipe.category,
        tiempoMinutos: recipe.prepTimeMinutes + recipe.cookTimeMinutes,
        porcentajeCoincidencia,
        ingredientesQueTienes,
        ingredientesQueFaltan,
        reemplazosSugeridos:
          ingredientesQueFaltan.length > 0
            ? `Puedes improvisar omitiendo o buscando una alternativa casera para: ${ingredientesQueFaltan.slice(0, 3).join(', ')}.`
            : 'No necesitas reemplazos para preparar esta receta.',
      };
    })
    .filter((recipe) => recipe.porcentajeCoincidencia > 0)
    .sort((a, b) => b.porcentajeCoincidencia - a.porcentajeCoincidencia)
    .slice(0, 6);

  return {
    saludoChef:
      recomendaciones.length > 0
        ? 'Encontré opciones del catálogo que pueden ayudarte con los ingredientes disponibles.'
        : 'Revisé el catálogo, pero no encontré coincidencias claras con tus ingredientes.',
    recomendaciones,
    tipExtra:
      'Aprovecha primero los ingredientes que ya tienes y agrega cualquier falta solo si está disponible.',
  };
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'El cuerpo de la solicitud no es JSON válido.' }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Escribe tus ingredientes (máximo 1000 caracteres).' },
      { status: 400 }
    );
  }

  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return NextResponse.json(
      { error: 'El agente de cocina no está configurado. Inténtalo más tarde.' },
      { status: 503 }
    );
  }

  try {
    let catalogo: Awaited<ReturnType<typeof consultarCatalogoRecetasData>>;

    try {
      catalogo = await consultarCatalogoRecetasData();
    } catch (error) {
      console.error('Error al consultar el catálogo de recetas MySQL:', error);
      return NextResponse.json(
        { error: 'No se pudo consultar el catálogo de recetas.' },
        { status: 500 }
      );
    }

    const { object } = await generateObject({
      model: google('gemini-3.5-flash-lite'),
      schema: chefResponseSchema,
      system:
        'Eres el Agente Chef de Despensa de Sabores en Casa. Responde siempre en español. ' +
        'Basa las recetas ' +
        'recomendadas únicamente en los resultados reales de esa herramienta. Explica cuáles ' +
        'coinciden con los ingredientes disponibles, qué ingredientes faltan para prepararlas y ' +
        'qué reemplazos caseros razonables se pueden usar. Usa el id real proporcionado en el catálogo ' +
        'para cada recomendación y el tiempo total como la suma de prepTimeMinutes y cookTimeMinutes. ' +
        'No inventes recetas ni afirmes que un reemplazo es equivalente si no lo es. ' +
        'Devuelve únicamente el objeto que cumple el esquema solicitado.',
      prompt:
        `Estos son los ingredientes que tengo: ${parsed.data.ingredients}\n\n` +
        `Catálogo real de recetas obtenido antes de generar la respuesta:\n` +
        JSON.stringify(catalogo),
    });

    if (!object.saludoChef.trim()) {
      console.error('El agente Chef de Despensa no generó una respuesta estructurada.');
      return NextResponse.json(
        { error: 'No se pudo generar una recomendación. Inténtalo de nuevo.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ recommendation: object });
  } catch (error) {
    console.error('Error al generar recomendación del Chef de Despensa:', error);
    try {
      const catalogo = await consultarCatalogoRecetasData();
      const fallback = createCatalogFallback(catalogo, parsed.data.ingredients);
      return NextResponse.json({ recommendation: fallback });
    } catch (fallbackError) {
      console.error('Error al crear la recomendación de respaldo:', fallbackError);
      return NextResponse.json(
        { error: 'No se pudo consultar el catálogo o generar una recomendación.' },
        { status: 500 }
      );
    }
  }
}

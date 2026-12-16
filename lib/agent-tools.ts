import { tool } from 'ai';
import { z } from 'zod';
import { db } from '@/db';
import { recipes } from '@/db/schema';

export async function consultarCatalogoRecetasData() {
  return db
    .select({
      id: recipes.id,
      slug: recipes.slug,
      title: recipes.title,
      category: recipes.category,
      description: recipes.description,
      prepTimeMinutes: recipes.prepTimeMinutes,
      cookTimeMinutes: recipes.cookTimeMinutes,
      ingredients: recipes.ingredients,
    })
    .from(recipes);
}

export const consultarCatalogoRecetas = tool({
  description:
    'Consulta las recetas disponibles en el catálogo MySQL, incluidos sus ingredientes.',
  inputSchema: z.object({}),
  execute: consultarCatalogoRecetasData,
});

import { db } from './index';
import { recipes } from './schema';
import { initialRecipes } from '../data/recipes';

async function seed() {
  console.log('Insertando recetas iniciales en MySQL...');

  for (const recipe of initialRecipes) {
    await db
      .insert(recipes)
      .values({
        slug: recipe.slug,
        title: recipe.title,
        category: recipe.category,
        description: recipe.description,
        prepTimeMinutes: recipe.prepTimeMinutes,
        cookTimeMinutes: recipe.cookTimeMinutes,
        servings: recipe.servings,
        difficulty: recipe.difficulty,
        ingredients: recipe.ingredients,
        steps: recipe.steps,
      })
      .onDuplicateKeyUpdate({
        set: {
          title: recipe.title,
          category: recipe.category,
          description: recipe.description,
          prepTimeMinutes: recipe.prepTimeMinutes,
          cookTimeMinutes: recipe.cookTimeMinutes,
          servings: recipe.servings,
          difficulty: recipe.difficulty,
          ingredients: recipe.ingredients,
          steps: recipe.steps,
        },
      });
  }

  console.log('¡Recetas cargadas correctamente en phpMyAdmin!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Error al ejecutar seed:', err);
  process.exit(1);
});
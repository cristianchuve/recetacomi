import { Suspense } from 'react';
import { desc } from 'drizzle-orm';
import { db } from '@/db';
import { recipes } from '@/db/schema';
import HomeClient from '@/components/HomeClient';

async function RecipesLoader() {
  const dbRecipes = await db.select().from(recipes).orderBy(desc(recipes.id));
  return <HomeClient initialDbRecipes={dbRecipes} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-stone-50 text-stone-500">
          Cargando recetas desde MySQL...
        </div>
      }
    >
      <RecipesLoader />
    </Suspense>
  );
}
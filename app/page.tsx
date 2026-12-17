import { Suspense } from 'react';
import { connection } from 'next/server';
import { desc } from 'drizzle-orm';
import { db } from '@/db';
import { recipes } from '@/db/schema';
import HomeClient from '@/components/HomeClient';

async function RecipesLoader() {
  await connection();
  const dbRecipes = await db.select().from(recipes).orderBy(desc(recipes.id));
  return <HomeClient initialDbRecipes={dbRecipes} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F7F3EC] text-[#6B655E]">
          Cargando recetas desde MySQL...
        </div>
      }
    >
      <RecipesLoader />
    </Suspense>
  );
}
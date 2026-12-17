import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { eq, or } from 'drizzle-orm';
import { db } from '@/db';
import { recipes } from '@/db/schema';
import RecipeClientView from '@/components/RecipeClientView';

async function RecipeContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const numericId = Number(slug);
  const [recipe] = await db
    .select()
    .from(recipes)
    .where(
      Number.isInteger(numericId) && numericId > 0
        ? or(eq(recipes.slug, slug), eq(recipes.id, numericId))
        : eq(recipes.slug, slug)
    );

  if (!recipe) {
    notFound();
  }

  return <RecipeClientView recipe={recipe} />;
}

export default function RecipeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F7F3EC] text-[#6B655E]">
          Cargando receta...
        </div>
      }
    >
      <RecipeContent params={params} />
    </Suspense>
  );
}
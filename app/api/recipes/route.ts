import { NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { recipes } from '@/db/schema';

function toSlug(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function GET() {
  try {
    const rows = await db.select().from(recipes).orderBy(desc(recipes.id));
    return NextResponse.json(rows);
  } catch (error) {
    console.error('Error al obtener recetas:', error);
    return NextResponse.json(
      { error: 'No se pudieron cargar las recetas desde MySQL.' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const title = String(body.title || '').trim();
    if (!title) {
      return NextResponse.json({ error: 'El título es obligatorio.' }, { status: 400 });
    }

    const baseSlug = toSlug(String(body.slug || title)) || `receta-${Date.now()}`;
    const existing = await db.select().from(recipes).where(eq(recipes.slug, baseSlug));
    const finalSlug =
      existing.length > 0 ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;
    const origin = String(body.origin || '').trim();
    if (origin.length > 100) {
      return NextResponse.json(
        { error: 'El origen no puede superar los 100 caracteres.' },
        { status: 400 }
      );
    }

    const newRecipe = {
      slug: finalSlug,
      title,
      category: String(body.category || 'Platos Fuertes'),
      description: String(body.description || '').trim(),
      imageUrl: `/images/recetas/${finalSlug}.webp`,
      origin: origin || 'Receta de casa',
      prepTimeMinutes: Number(body.prepTimeMinutes ?? 15),
      cookTimeMinutes: Number(body.cookTimeMinutes ?? 20),
      servings: Math.max(1, Number(body.servings ?? 4)),
      difficulty: String(body.difficulty || 'Media'),
      ingredients: Array.isArray(body.ingredients) ? body.ingredients : [],
      steps: Array.isArray(body.steps) ? body.steps : [],
    };

    const [inserted] = await db.insert(recipes).values(newRecipe);
    const [created] = await db
      .select()
      .from(recipes)
      .where(eq(recipes.id, inserted.insertId));

    return NextResponse.json(created ?? newRecipe, { status: 201 });
  } catch (error) {
    console.error('Error al guardar receta:', error);
    return NextResponse.json(
      { error: 'No se pudo guardar la receta en MySQL.' },
      { status: 500 }
    );
  }
}
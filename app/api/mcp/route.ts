import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { recipes } from '@/db/schema';

function createRecipeMcpServer() {
  const server = new McpServer({
    name: 'sabores-en-casa-mcp',
    version: '1.0.0',
  });

  // 1. Buscar recetas en MySQL
  server.tool(
    'buscar_recetas',
    'Busca recetas almacenadas en MySQL por palabra clave, ingrediente o categoría.',
    {
      query: z.string().optional().describe('Texto o ingrediente a buscar'),
      category: z
        .enum(['Platos Fuertes', 'Postres', 'Desayunos', 'Bebidas'])
        .optional()
        .describe('Categoría exacta de la receta'),
    },
    async ({ query, category }) => {
      const allRecipes = await db.select().from(recipes);

      const results = allRecipes.filter((r) => {
        const matchCat = !category || r.category === category;
        const q = query?.toLowerCase() || '';
        const matchQuery =
          !q ||
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.ingredients.some((i) => i.name.toLowerCase().includes(q));
        return matchCat && matchQuery;
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              results.map((r) => ({
                slug: r.slug,
                title: r.title,
                category: r.category,
                prepTimeMinutes: r.prepTimeMinutes,
                cookTimeMinutes: r.cookTimeMinutes,
                servings: r.servings,
                difficulty: r.difficulty,
              })),
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // 2. Obtener detalle y escalar porciones desde MySQL
  server.tool(
    'obtener_detalle_receta',
    'Obtiene ingredientes (escalados a un número de porciones) y pasos de una receta desde MySQL.',
    {
      slug: z.string().describe('Identificador slug de la receta'),
      servings: z.number().int().positive().optional().describe('Número deseado de porciones'),
    },
    async ({ slug, servings }) => {
      const [recipe] = await db.select().from(recipes).where(eq(recipes.slug, slug));

      if (!recipe) {
        return {
          isError: true,
          content: [{ type: 'text', text: `No se encontró ninguna receta con el slug "${slug}".` }],
        };
      }

      const targetServings = servings || recipe.servings;
      const ratio = targetServings / recipe.servings;

      const scaledIngredients = recipe.ingredients.map((item) => ({
        amount: item.amount !== null ? Number((item.amount * ratio).toFixed(2)) : null,
        unit: item.unit,
        name: item.name,
      }));

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                ...recipe,
                servings: targetServings,
                ingredients: scaledIngredients,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // 3. Crear una receta nueva directamente en MySQL
  server.tool(
    'crear_receta',
    'Guarda una nueva receta en la base de datos MySQL.',
    {
      slug: z.string().describe('Identificador único en minúsculas con guiones (ej. sopa-de-mani)'),
      title: z.string().describe('Título de la receta'),
      category: z.enum(['Platos Fuertes', 'Postres', 'Desayunos', 'Bebidas']),
      description: z.string().describe('Descripción breve del plato'),
      prepTimeMinutes: z.number().int().nonnegative(),
      cookTimeMinutes: z.number().int().nonnegative(),
      servings: z.number().int().positive(),
      difficulty: z.enum(['Fácil', 'Media', 'Difícil']),
      ingredients: z.array(
        z.object({
          amount: z.number().nullable(),
          unit: z.string(),
          name: z.string(),
        })
      ),
      steps: z.array(z.string()),
    },
    async (data) => {
      await db.insert(recipes).values(data);
      return {
        content: [
          {
            type: 'text',
            text: `Receta "${data.title}" guardada correctamente en MySQL (slug: ${data.slug}).`,
          },
        ],
      };
    }
  );

  return server;
}

async function handleMcpRequest(req: Request) {
  const server = createRecipeMcpServer();
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
  });

  await server.connect(transport);
  return transport.handleRequest(req);
}

export async function POST(req: Request) {
  return handleMcpRequest(req);
}

export async function GET(req: Request) {
  return handleMcpRequest(req);
}

export async function DELETE(req: Request) {
  return handleMcpRequest(req);
}
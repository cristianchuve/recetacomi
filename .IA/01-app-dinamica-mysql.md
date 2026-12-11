# Etapa 01 — Aplicación dinámica y persistencia en MySQL

## Objetivo
Convertir Sabores en Casa en una aplicación dinámica con navegación entre rutas (`/` y `/recetas/[slug]`) y persistencia real en MySQL con Drizzle ORM.

## Prompts ejecutados
- Crear el esquema de la tabla `recipes` en MySQL con Drizzle ORM y los endpoints `GET` y `POST` en `/api/recipes`.
- Conectar la pantalla principal (`app/page.tsx` y `HomeClient.tsx`) y la vista de detalle (`/recetas/[slug]`) a MySQL.
- Conectar el modal `NewRecipeModal.tsx` a `POST /api/recipes` para guardar nuevas recetas directamente en la base de datos.

## Resultado
- Aplicación dinámica funcional conectada de punta a punta a la base de datos `sabores_en_casa` en MySQL.
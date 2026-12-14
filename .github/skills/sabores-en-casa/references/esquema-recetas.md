# Esquema y Reglas de Datos — Sabores en Casa

## Categorías Oficiales de la Interfaz
Al crear o actualizar recetas mediante el servidor MCP `sabores-en-casa`, utiliza exactamente una de estas categorías para mantener consistencia con los filtros del frontend:
- `Platos Fuertes`
- `Postres`
- `Desayunos`
- `Bebidas`

## Formato Recomendado por Campo
- **Título:** Sin puntos finales, con mayúscula inicial en cada palabra principal (ej. `Cuñapé Cruceño`).
- **Descripción:** 1 a 2 oraciones cortas describiendo el origen o ingredientes clave del plato.
- **Ingredientes:** Un ingrediente por línea o elemento, especificando medida (ej. `500 g de queso criollo`, `2 tazas de almidón de yuca`).
- **Preparación:** Pasos claros y directos empezando con verbos en infinitivo o imperativo (ej. `1. Rallar el queso...`, `2. Mezclar con el almidón...`).
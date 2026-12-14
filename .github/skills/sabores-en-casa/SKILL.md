---
name: sabores-en-casa
description: Administra recetas en MySQL mediante el servidor MCP sabores-en-casa, valida la estructura de datos y automatiza el flujo de Git y GitHub (cristianchuve/recetacomi) usando el servidor MCP github. Úsalo siempre que el usuario pida crear, buscar, editar o eliminar recetas, revisar el estado del repositorio o subir cambios.
---

# Skill: Gestión de Recetas y Control de Versiones (Sabores en Casa)

## Propósito
Estandarizar la interacción entre el agente de desarrollo en VS Code, la base de datos MySQL de **Sabores en Casa** y el repositorio en GitHub (`cristianchuve/recetacomi`), asegurando que las operaciones de datos pasen por MCP y que cada entrega mantenga calidad y seguridad.

## Recursos Disponibles
- **Servidor MCP Local (`sabores-en-casa`):** `http://localhost:3000/api/mcp` — Expone herramientas para consultar, registrar, actualizar y eliminar recetas en MySQL.
- **Servidor MCP Remoto (`github`):** `https://api.githubcopilot.com/mcp/` — Expone herramientas para inspeccionar commits, ramas, issues y archivos en `cristianchuve/recetacomi`.
- **Referencia de esquema:** Consulta `references/esquema-recetas.md` antes de insertar o modificar registros en la base de datos.

---

## Procedimiento de Ejecución

### Flujo A: Gestión de Recetas (CRUD vía MCP)
Cuando el usuario solicite listar, buscar, agregar, editar o borrar una receta:
1. **Usa el servidor MCP `sabores-en-casa`** en lugar de escribir SQL directo o modificar archivos estáticos.
2. **Valida los campos obligatorios** según `references/esquema-recetas.md`:
   - `title`: Nombre claro y capitalizado (ej. *"Majadito Batido"*, *"Sopa de Maní"*).
   - `category`: Debe coincidir con una categoría válida de la interfaz (*Platos Fuertes*, *Sopas*, *Postres*, *Desayunos*, *Bebidas*).
   - `description`: Resumen breve y atractivo del platillo.
   - `ingredients`: Lista estructurada con cantidades y unidades claras.
   - `steps`: Pasos numerados en orden cronológico.
3. **Confirma el resultado** mostrando el resumen de la receta afectada y verificando que aparezca correctamente en la consulta.

### Flujo B: Control de Versiones y Entrega en GitHub
Cuando el usuario pida revisar el historial o subir cambios al repositorio:
1. **Inspección remota:** Usa el servidor MCP **`github`** para consultar el estado de `cristianchuve/recetacomi` (últimos commits, ramas o pull requests).
2. **Seguridad antes de subir:**
   - Ejecuta `git status` y verifica que **nunca** se incluyan `.env`, `.env.local` ni credenciales en texto plano.
   - Confirma que `.mcp.json` no contenga tokens expuestos.
3. **Publicación:**
   - Usa mensajes de commit semánticos en español (`feat:`, `fix:`, `docs:`, `chore:`).
   - Ejecuta `git add .`, `git commit -m "<tipo>: <descripción>"` y `git push origin main`.

---

## Restricciones
- No exponer contraseñas de MySQL ni tokens de GitHub en archivos rastreados por Git.
- Si se modifica `db/schema.ts`, recordar sincronizar la base de datos con `npx drizzle-kit push`.
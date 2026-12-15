# Reglas operativas para OpenCode (`bot_dc`)

> Este archivo es la copia operativa de las reglas de `AGENTS.md`, pensada para que OpenCode la cargue al iniciar sesión.
> Si hay conflicto entre este archivo y `AGENTS.md`, gana `AGENTS.md`.
> Última actualización: 2026-12-14.

## 1. Lectura obligatoria antes de actuar

1. `AGENTS.md`
2. `kb/wiki/INDEX.md`
3. `kb/wiki/errores-conocidos.md`
4. El archivo más reciente de `kb/output/`
5. El ticket activo en `tickets/hacer/`

Si falta un dato que cambia arquitectura, seguridad, alcance o negocio: **preguntar al dueño antes de escribir código**.

## 1.1 Metodología ODD (Outcome-Driven Development)

- **Outcome antes que código:** confirma el `Outcome esperado`, la `Señal verificable` y los `Anti-outcomes` antes de crear o editar archivos.
- **Prueba observable:** escribe primero tests rojos sobre el comportamiento del Outcome y sus casos borde; no valides solo por compilación.
- **Contrato de subagentes y OpenCode:** no cierres decisiones abiertas por tu cuenta; si el plan no alcanza el Outcome o exige cambiar arquitectura/seguridad, detente y reporta evidencia.
- **Cierre con evidencia:** ningún entregable se da por completo sin comparar **Outcome prometido vs Outcome verificado** con salidas literales.

## 2. Stack cerrado

Node.js 24 + TypeScript 7.0.2 + `discord.js` 14.28.1 + `node:sqlite` + Vitest 5.1.2 + Biome 2.6.11 + tsx 4.23.16 + dotenv 18.0.10.

- Prohibido un stack alternativo: Python u otro lenguaje, ORM pesado o runner de tests ajeno a Vitest.
- Versiones exactas en `package.json`, sin `^` ni `~`.
- Dependencias nuevas: solo con aprobación explícita del dueño.

## 3. Estándar de código

| Regla | Límite |
|---|---|
| Líneas por función | ≤ 25 |
| Parámetros por función | ≤ 3 (o un objeto de opciones tipado) |
| Anidación | ≤ 3 |
| `any` | 0 |
| `console.log` en `src/` | 0 |
| Emojis en código, logs y commits | 0 |

- SOLID y Clean Code: una responsabilidad por módulo, dependencias hacia interfaces.
- Comentarios solo para explicar el porqué.
- KISS y YAGNI: nada de abstracciones que hoy no se necesitan.
- Español para nombres de dominio; inglés para API de librerías.
- UI/UX (desde `M7`): cero plantillas genéricas; usar tokens de diseño, accesibilidad y estados (`loading`, `empty`, `error`, sin permisos) justificados con `design-taste-frontend`.

## 4. Git

- Ramas obligatorias: `feature/mX-tema`, `fix/tema`, `chore/tema`.
- Prohibido trabajar en `main`.
- Prohibido mergear a `main` sin la auditoría pre-merge (Fase D) y sin `npm run typecheck && npm run lint && npm test` en verde.
- Commits sin emojis, en español, con prefijo convencional.

## 5. Prohibiciones explícitas

- No inventar salidas de comandos, tests ni smoke tests.
- No tocar `src/` ni `tests/` en tareas documentales.
- No instalar `node_modules` en tareas documentales.
- No activar intents privilegiados (`MessageContent`, `GuildMembers`) sin aprobación.
- No versionar `.env` ni archivos `*.db`.
- No publicar el repositorio mientras el historial contenga PII (`D-18`).

## 6. Cierre de cada turno

1. `git status --short` limpio o explicado.
2. Actualizar `kb/raw/`, `kb/output/` y `kb/wiki/` según corresponda.
3. Mover el ticket a `tickets/done/` solo con evidencia del Outcome alcanzado.
4. Reportar: Outcome verificado vs prometido, qué cambió, por qué, verificación literal y dudas abiertas.

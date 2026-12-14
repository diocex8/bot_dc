---
name: replay-learnings
description: "Recupera aprendizajes y errores conocidos de kb/wiki/errores-conocidos.md y kb/output/ antes de empezar, y registra lo nuevo después de cada corrección. Úsala al iniciar una tarea, al corregir un bug o cuando el dueño pida recordar patrones y no repetir errores."
---

# Replay Learnings (integrado con `kb/`)

## Flujo obligatorio

1. **Antes de tocar código en cualquier ticket (`M0`–`M7`):**
   - Leer `kb/wiki/errores-conocidos.md` y `kb/wiki/INDEX.md`.
   - Identificar las reglas que aplican a la tarea actual. Ejemplos del stack real:
     - `node:sqlite` con una conexión persistente y `PRAGMA journal_mode = WAL`.
     - UTF-8 explícito al leer y escribir archivos en Windows.
     - Consultas con parámetros posicionales, nunca concatenación.
     - Un solo webhook por canal, reutilizado con `username` y `avatarURL`.
     - `deferReply` antes de cualquier llamada a un LLM.
     - Funciones de 25 líneas o menos y 3 parámetros o menos.
2. **Durante la ejecución:**
   - Si aparece un error nuevo o una corrección del dueño, invocar `error-memory-guard` y añadir el patrón a `kb/wiki/errores-conocidos.md` antes de cerrar el turno.
3. **Al cerrar la fase:**
   - Registrar el entregable en `kb/output/YYYY-MM-DD-sesion-mX.md` con la evidencia de los comandos ejecutados.

## Qué no hacer

- No asumir que un error ya está documentado: se busca por palabra clave en `kb/wiki/errores-conocidos.md` antes de depurar desde cero.
- No citar aprendizajes de otros proyectos ni de memoria: solo vale lo escrito en `kb/` o lo verificado en esta sesión.

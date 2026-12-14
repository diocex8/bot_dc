---
name: clean-code
description: "Principios de Clean Code de Robert C. Martin y SOLID, más la auditoría obligatoria de legibilidad humana del proyecto bot_dc (Node 24 + TypeScript). Úsala para convertir código que funciona en código que otra persona entiende en menos de 2 minutos."
---

# Clean Code & Human Readability (bot_dc)

> "El código es limpio si puede leerlo y mejorarlo un desarrollador distinto de su autor." — Grady Booch

## Auditoría obligatoria antes de commitear cualquier módulo

Cada módulo debe responder estas 5 preguntas en el ciclo de test/revisión:

1. **¿Se entiende en menos de 2 minutos?** Narrativa de arriba hacia abajo, sin one-liners arcanos ni metaprogramación.
2. **¿Los nombres dicen lo que hacen?** Verbos explícitos en funciones (`construirPromptPersonaje`, `filtrarContextoPorEscena`) y variables con significado de dominio (`mensajesRecientes`, `personajeActivo`). Prohibido `x`, `tmp`, `data2`, `proc`.
3. **¿Es fácil de entender para otra persona?** Una sola responsabilidad por función, **≤ 25 líneas**, **≤ 3 parámetros** (o un objeto de opciones tipado), anidación **≤ 3**. Dependencias hacia interfaces, no hacia implementaciones (SOLID).
4. **¿Es eficiente?** Búsquedas indexadas, SQL parametrizado, cero consultas N+1, cero llamadas redundantes al LLM, I/O asíncrona sin bloqueo.
5. **¿Se puede simplificar?** KISS y YAGNI: se elimina código muerto, abstracciones prematuras y wrappers redundantes.

## Reglas de TypeScript del proyecto

- `strict: true`; **cero `any`** explícito o implícito. Si el tipo es desconocido, se valida con Zod o un type guard, no se castea.
- Sin `as unknown as X` para salir de un problema de diseño; se corrige el diseño o se aísla en un adaptador documentado.
- Preferir tipos del dominio (`Personaje`, `Escena`, `ConfigGuild`) sobre `Record<string, unknown>`.
- `readonly` en parámetros y estructuras que no deben mutarse.
- Errores: clases propias con contexto (`ErrorConfiguracion`), nunca strings sueltos.
- Sin `console.log` en `src/`; se usa el logger estructurado.

## Convenciones

- Español para nombres de dominio; inglés para API de librerías.
- Comentarios solo para explicar el porqué, nunca el qué.
- Cero emojis en código, logs y commits.
- Un archivo, una responsabilidad. Si un módulo necesita dos razones para cambiar, se parte.

## Antipatrones prohibidos

| Antipatrón | Corrección |
|---|---|
| Función de 60 líneas que valida, consulta y publica | Partir en caso de uso + repositorio + publicador |
| 5 parámetros posicionales | Un objeto de opciones tipado |
| `try { ... } catch { }` silencioso | Loguear con contexto y decidir el siguiente paso |
| `any` para callar al compilador | Validar en el borde con Zod o type guard |
| Abstracción "por si acaso" | Se elimina hasta que exista el segundo caso real |
| Comentario que repite el código | Renombrar o reescribir la función |

## Antes de decir "listo"

- `npm run typecheck && npm run lint && npm test` con salida real.
- Revisar el diff completo, no solo las líneas que se tocaron.
- Confirmar que ningún secreto, PII ni ID hardcodeado entró al commit.

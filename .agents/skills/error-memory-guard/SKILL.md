---
name: error-memory-guard
description: "Sistema activo de aprendizaje de errores. Se usa antes de iniciar cualquier fase o ticket y en el instante en que ocurre un fallo, test rojo, bug, corrección del dueño o comportamiento inesperado. Registra la causa raíz y la regla de prevención en kb/raw/ y kb/wiki/errores-conocidos.md para que ningún agente repita el mismo error."
---

# Error Memory Guard (aprender de cada error y no repetirlo)

> **Propósito:** convertir cada fallo, corrección del dueño o error técnico en una regla permanente dentro de `kb/wiki/errores-conocidos.md`.

## 1. Cuándo se dispara (obligatorio)

1. **Antes de empezar cualquier tarea o fase (`Pre-Flight Check`):**
   - Leer `kb/wiki/errores-conocidos.md` para cargar los patrones que ya fallaron.
2. **En el instante en que ocurra cualquiera de estos eventos (`Post-Error Capture`):**
   - Un comando, build, script o `npm install` falla.
   - Un test de Vitest, `npm run typecheck` o `npm run lint` (Biome) falla por un error nuestro.
   - El dueño corrige algo que hicimos o señala una mala práctica.
   - Descubrimos una limitación o trampa de entorno (Windows, UTF-8, `node:sqlite`, API de Discord, proveedor LLM).

## 2. Protocolo paso a paso cuando ocurre un error

Nunca parchear en silencio. Seguir estos 4 pasos:

1. **Diagnosticar la causa raíz:** por qué ocurrió exactamente y qué patrón mental equivocado lo causó.
2. **Registrar el incidente en `kb/raw/`:**
   - Crear o actualizar `kb/raw/YYYY-MM-DD-hallazgos-<fase>.md` con el síntoma exacto, la causa y la solución verificada.
3. **Inmortalizar la regla preventiva en `kb/wiki/errores-conocidos.md`:**
   - Añadir una regla numerada de 2 líneas:
     - **Patrón prohibido (qué falló):** descripción exacta.
     - **Regla obligatoria (cómo se hace siempre):** solución determinista verificada por test.
4. **Añadir un test de regresión:**
   - Debe existir un test que falle si alguien reintenta el patrón.

## 3. Formato del registro

```markdown
NN. **Titulo corto del error.** Qué falló, con la evidencia mínima (archivo:línea o mensaje de error).
Regla: qué se hace siempre a partir de ahora y cómo lo verifica un test o un comando.
```

## 4. Prohibiciones

- No cerrar un turno con un error conocido y no registrado.
- No registrar una regla vaga ("tener cuidado con la base de datos"): debe ser accionable y verificable.
- No duplicar reglas: si ya existe una, se actualiza con la nueva evidencia.

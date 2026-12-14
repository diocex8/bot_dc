# AGENTS.md — Reglas de trabajo del proyecto (Bot de Rol · Discord)

> Este archivo es **vivo**: se actualiza cuando cambia una regla, se descubre un error repetible o se cierra una fase.
> Última actualización: 2026-12-14 (fase de diseño).

## 1. Optimización de tokens y comunicación

- Se aplica `token-efficiency` por defecto: respuestas al grano, listas y tablas, sin relleno.
- **La brevedad aplica a la respuesta, no al prompt.** Un prompt ambiguo genera idas y vueltas que cuestan más tokens que uno claro. Nunca recortar contexto, criterios o restricciones para "ahorrar" en la instrucción.
- Nunca sacrificar precisión técnica ni seguridad por brevedad.

## 2. Protocolo de skills (`.agents/skills/`)

Skills instaladas en el proyecto (25): `clean-code`, `prompt-craft`, `python-testing-patterns`, `fastapi-python`, `sqlite-best-practices`, `llm-security`, `owasp-audit`, `secrets-audit`, `api-audit`, `error-memory-guard`, `to-spec`, `to-tickets`, `implement`, `implement-spec`, `handoff`, `grill-me`, `grilling`, `replay-learnings`, `frontend-design`, `design-taste-frontend`, `ui-ux-pro-max`, `webapp-testing`, `python-performance-optimization`, `hybrid-search-implementation`, `rag-implementation`.

- **Prioridad obligatoria:** primero las skills de proceso (`brainstorming`, `writing-plans`, `test-driven-development`, `systematic-debugging`, `verification-before-completion`), luego las de dominio (`clean-code`, `llm-security`, `sqlite-best-practices`, `api-audit`, `secrets-audit`).
- **Transversal:** `prompt-craft` aplica siempre que se redacte un prompt para otro agente o se revise una instrucción.
- Al iniciar una fase o ticket, usar `replay-learnings` y `error-memory-guard`.

## 3. Regla de oro: código legible para humanos + 3 sub-tests obligatorios

Antes de dar por válido cualquier módulo, debe superar:

### Sub-test 1 — Funcionalidad y casos borde
- Comportamiento observable: comando responde, personaje se crea, memoria se guarda, webhook publica.
- Casos borde reales: mensajes vacíos, emojis/acentos, ráfagas, usuario sin permisos, personaje inexistente, caída del LLM.

### Sub-test 2 — Seguridad, secretos y aislamiento
- Token de Discord fuera del código y de los logs.
- Aislamiento por usuario/canal/personaje: un usuario no lee la memoria de otro.
- Anti-Prompt Injection: el personaje no revela su system prompt ni cambia de rol por orden del usuario.
- Permisos mínimos del bot; sin `Administrator` si no es imprescindible.

### Sub-test 3 — Auditoría de legibilidad humana
1. ¿Se entiende en menos de 2 minutos?
2. ¿Los nombres dicen lo que hacen? (prohibido `x`, `tmp`, `data2`, `proc`).
3. ¿Funciones ≤ 25 líneas, una sola responsabilidad, ≤ 4 parámetros, anidación ≤ 3?
4. ¿Es eficiente? (sin llamadas redundantes al LLM, sin consultas N+1, sin bucles de espera).
5. ¿Se puede simplificar? (KISS y YAGNI: si una abstracción no se necesita hoy, se elimina).

## 4. Memoria obligatoria (`kb/` y `tickets/`)

- **Al iniciar cualquier sesión:** leer `kb/wiki/INDEX.md`, `kb/wiki/errores-conocidos.md`, el `output/` más reciente y este archivo.
- **Durante y al cerrar cada fase:**
  1. Registrar ideas, pruebas o errores en `kb/raw/YYYY-MM-DD-tema.md`.
  2. Promover conocimiento validado a `kb/wiki/tema.md` (actualizando `INDEX.md`).
  3. Registrar el entregable en `kb/output/YYYY-MM-DD-sesion-mX.md` y mover el ticket `backlog/ → hacer/ → done/`.
- **Todo error repetible va a `kb/wiki/errores-conocidos.md`** con: qué pasó, causa raíz y regla para no repetirlo.

## 5. Flujo Git (ramas obligatorias)

- **Prohibido desarrollar código directamente sobre `main`.**
- Ramas:
  - Feature/fase: `feat/mX-tema` (ej. `feat/m2-personajes`)
  - Bug: `fix/tema`
  - Mantenimiento/auditoría: `chore/tema`
- **Antes de editar:** `git branch --show-current`. Si es `main`, crear la rama primero.
- **Gate para merge a `main`:**
  1. Tests funcionales, de seguridad y de legibilidad al 100 %.
  2. Linter/formateador sin errores.
  3. Documentación de `kb/` actualizada.
  4. Revisión del diff (propia o de otro agente) sin hallazgos críticos.
  5. `git checkout main && git merge --no-ff <rama>` y push.
- **Excepción:** documentación pura (`*.md`, `kb/`, `tickets/`) puede ir directa a `main`.

## 6. Prompting de élite (obligatorio para todo agente)

> Fuente: guía oficial de Anthropic — `platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices`, `claude.com/blog/best-practices-for-prompt-engineering` y `platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview`.

Un prompt es un **brief verificable**, no una frase. Si un colega con poco contexto no podría ejecutarlo, el modelo tampoco.

### 6.1 Las 10 leyes
1. **Criterio de éxito primero:** define el resultado observable y cómo se verifica.
2. **Claro y directo:** verbo de acción al inicio; di qué quieres ver, no de qué tema hablar.
3. **Contexto y motivación:** explica el *porqué* de cada regla.
4. **Especificidad:** audiencia, alcance, archivos, versión, datos, restricciones, longitud y formato.
5. **Ejemplos cuando el estilo importa:** un ejemplo relevante y un anti-ejemplo.
6. **Estructura sin ruido:** rol, contexto, tarea, restricciones, formato y criterios.
7. **Rol con moderación:** una frase de rol enfoca; un personaje exagerado caricaturiza.
8. **Permiso para la incertidumbre:** "si falta un dato que cambia la respuesta, pregúntalo o márcalo como supuesto".
9. **Formato y longitud explícitos.**
10. **Itera y evalúa:** cambia una variable a la vez; no añadas técnicas que no resuelven un problema real.

### 6.2 Plantilla mínima
```text
ROL: <quién eres y qué perspectiva aportas, en una frase>
CONTEXTO: <proyecto, estado, archivos, versión, restricciones reales>
OBJETIVO: <resultado observable>
ENTREGABLE: <archivo, diff, informe, decisión>
RESTRICCIONES: MUST / SHOULD / MUST NOT
FORMATO: <estructura, longitud, idioma, tono>
CRITERIOS DE ACEPTACIÓN: <cómo se verifica, con comandos o evidencia>
INCERTIDUMBRE: si falta un dato que cambia la respuesta, pregúntalo o márcalo como supuesto.
EJEMPLO (si aplica): <entrada → salida esperada; y un anti-ejemplo>
```

### 6.3 Reglas para el agente implementador
- Leer `AGENTS.md`, `kb/wiki/errores-conocidos.md` y el último `output/` antes de escribir una línea.
- Reformular en 3 líneas el objetivo y los criterios de aceptación antes de tocar código.
- Si falta un dato que cambia arquitectura, seguridad, alcance o negocio: **preguntar**. Si es un bug claro: prueba roja, corregir y documentar.
- **No afirmar "verde", "corregido" o "listo" sin el comando y su salida real.**
- Reportar en orden: qué cambió, por qué así, alternativas descartadas, trade-offs, verificación y dudas abiertas.
- Citar rutas y líneas; no inventar APIs, archivos ni resultados.
- Un prompt = una rama = un alcance = una fase.

### 6.4 Creatividad sin "AI slop"
1. Brief creativo obligatorio: audiencia, propósito, tono, 2–3 referencias que sí, 2–3 que no, restricciones y criterio.
2. Pedir 3 direcciones distintas y elegir una con razones.
3. Prohibido: aperturas genéricas ("en el mundo actual"), adjetivos vacíos ("robusto", "innovador", "sinergia"), listas simétricas que servirían para cualquier proyecto, repetir la pregunta y exceso de negritas para tapar falta de contenido.
4. Exigir nombres, cifras, fechas, archivos, comandos, ejemplos, una postura y sus trade-offs.
5. Prueba anti-slop: ¿la frase dice algo que solo este proyecto podría decir? Si no, reescribir.

### 6.5 Antipatrones prohibidos
- "Hazlo bonito" / "mejora esto" / "sé creativo" sin brief ni criterio.
- Mega-prompt con diez objetivos y sin prioridad.
- Mezclar decisiones abiertas con ejecución.
- Ocultar el porqué de una regla.
- Usar MAYÚSCULAS y amenazas para "forzar" comportamiento.
- No definir "hecho" ni el comando que lo verifica.

### 6.6 Checklist antes de enviar un prompt
- [ ] ¿El objetivo es un resultado observable?
- [ ] ¿Incluí contexto verificado (archivos, versión, estado)?
- [ ] ¿Separé `MUST` / `SHOULD` / `MUST NOT`?
- [ ] ¿Definí formato, longitud e idioma?
- [ ] ¿Añadí ejemplo o anti-ejemplo si el estilo importa?
- [ ] ¿Permití preguntar o decir "no sé"?
- [ ] ¿Es una sola tarea, rama o fase?
- [ ] ¿Los criterios se pueden comprobar?
- [ ] ¿Quité toda frase que no cambia la respuesta?

## 7. Seguridad (no negociable)

- **Secretos:** solo en `.env` o gestor del hosting. `.env` en `.gitignore`. Rotar si se exponen.
- **Permisos del bot:** mínimos; documentar cada uno.
- **Datos de usuarios:** no se registran en logs; la memoria es por usuario y se puede borrar.
- **Prompt injection:** system prompt inmutable, salida filtrada, sin secretos en el contexto del personaje.
- **SQL:** siempre parametrizado; nunca concatenar texto del usuario.
- **Dependencias:** versiones fijadas; revisar vulnerabilidades antes de merge.

## 8. Cierre documental obligatorio (Definition of Done)

Ningún cambio está terminado si falta:

1. Entrada en `kb/raw/` del trabajo realizado.
2. Entregable en `kb/output/` con evidencia de tests.
3. `kb/wiki/` actualizado si cambió una regla o se validó conocimiento nuevo.
4. `kb/wiki/errores-conocidos.md` actualizado si hubo un error repetible.
5. Ticket movido a `done/` con rama, commit y tests.
6. `AGENTS.md` actualizado si cambió una regla del proyecto.

## 9. Stack y comandos del proyecto

- **Estado:** propuesta pendiente de confirmación (ver `PLANNING.md` §2).
- **Propuesta:** Node.js 24 + TypeScript + `discord.js` v14, SQLite local, Vitest + Biome.
- **Alternativa:** Python 3.12+ + `discord.py`, pytest + ruff.
- Los comandos exactos (`dev`, `test`, `lint`, `build`) se fijan en `M0` y se documentan aquí.

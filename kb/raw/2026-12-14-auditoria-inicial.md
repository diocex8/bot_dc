---
tipo: raw
estado: crudo
tema: [auditoria, documentacion, skills, decisiones]
fuente: "Auditoría inicial 2026-12-14 con el handoff docs/opencode-handoff-auditoria.md"
creado: 2026-12-14
validado: null
---

# Auditoría inicial y hallazgos de la Fase A (2026-12-14)

> Registro crudo de la auditoría que abrió la rama `chore/higiene-docs-skills`. Lo validado se promovió a
> `kb/wiki/arquitectura-bot-rol.md`, `kb/wiki/reglas-prompting.md`, `kb/wiki/errores-conocidos.md`,
> `PLANNING.md` y `AGENTS.md`.

## 1. Contexto

Antes de iniciar `M0` se detectaron contradicciones entre tres documentos que numeraban las decisiones de forma distinta (`PLANNING.md`, el diseño maestro y un brief borrado). El dueño pidió una auditoría integral: dejar una sola tabla canónica, resolver enlaces rotos, limpiar el repositorio y adaptar las skills al stack real.

## 2. Hallazgos críticos

| Severidad | Hallazgo | Corrección aplicada |
|---|---|---|
| Crítica | Los avatares se declaraban locales, pero `webhook.send()` solo acepta URL HTTPS pública | `D-03`: avatares en `assets/personajes/` servidos por `ASSETS_BASE_URL` |
| Crítica | La memoria privada podía filtrarse en canales públicos (OWASP LLM02) | `D-05`: separación estricta escena pública vs. capa privada |
| Crítica | Prompt injection almacenado en memoria curada y resumen, con defensas previstas demasiado tarde | `D-10`: defensas desde `M3/M4`, delimitación y filtro anti-fuga |
| Crítica | Respuesta de `/rol` sin ACK dentro de los 3 s de Discord | `D-11`: `deferReply` efímero y cierre con `deleteReply`/`editReply` |
| Alta | El límite de webhooks documentado era incorrecto y el patrón de conexiones SQLite también | Corregido en `kb/wiki/errores-conocidos.md` #5 y #11 |
| Alta | `biome.json` incluía `*.md`, lo que rompe el lint de Biome 2.6.11 | Plan de `M0` corregido |
| Alta | `@types/node` con rango `^` y sin carpetas ni test de legibilidad | Plan de `M0` corregido |
| Alta | El logger redactaba claves, pero no secretos dentro de strings, `Error`, `BigInt` ni ciclos | Plan de `M0` corregido |
| Alta | El registro de comandos se repetía en cada recarga de `tsx watch` | Plan de `M0` corregido: `deploy:commands` + `cliente.once` |
| Media | Límites de Discord (2000 caracteres, `username` 1–80) sin documentar | Documentados en el diseño maestro §8 |

## 3. Estado del repositorio antes de la Fase A

- Existía un brief borrado del working tree que contenía datos personales en un commit antiguo. Decisión `D-18`: diferir la limpieza del historial hasta antes de publicar el repositorio.
- `kb/raw/` estaba vacía, `tickets/backlog/` y `tickets/done/` no existían.
- `kb/wiki/INDEX.md` y `kb/wiki/errores-conocidos.md` enlazaban dos wikis inexistentes.
- El README y el ticket de `M0` seguían describiendo una alternativa de stack ya descartada.

## 4. Decisiones de limpieza de skills

- **Se mantienen** las skills de proceso y de dominio útiles para `M0–M5`.
- **Se reservan para `M5`/`M7`**: `api-audit` y `design-taste-frontend`. Permanecen instaladas y marcadas como reservadas en `AGENTS.md` §4; no se mueven a una carpeta aparte para no romper las rutas de carga.
- **Se eliminan** las skills de un stack descartado, las de búsqueda vectorial que no aplican a `M4`, y las duplicadas o rotas.
- **Se crean** cuatro skills alineadas al stack real: `typescript-vitest-biome`, `discordjs-bot-patterns`, `yaml-zod-config` y `roleplay-llm-prompting`.

## 5. Pendiente

- Ejecutar `M0` (Fase B) en `feature/m0-fundacion` con TDD y smoke test real cuando el dueño aporte el token.
- Auditar la presente rama (Fase D) antes de mergear.

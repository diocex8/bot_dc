# M0 — Fundación, documentación y esqueleto del bot

- **Fase:** M0
- **Rama:** `feature/m0-fundacion`
- **Estado:** done
- **Depende de:** diseño y stack cerrados (`D-00..D-18`)

## Objetivo

Dejar el proyecto listo para construir: repositorio conectado, documentación viva, esqueleto del bot que conecta a Discord y responde `/ping`, y gate de tipos, tests y lint funcionando.

## Alcance

- [x] Inicializar el proyecto Node 24 + TypeScript 7 con dependencias de versión exacta.
- [x] Estructura de carpetas `src/`, `tests/`, `config/`, `datos/` (estas dos últimas con `.gitkeep`).
- [x] Cargar configuración desde `.env` con validación al arrancar y errores que nombren la variable.
- [x] Logger estructurado sin PII, con redacción de secretos por clave y por patrón.
- [x] Comando `/ping` con respuesta efímera y latencia.
- [x] Scripts `dev`, `start`, `deploy:commands`, `typecheck`, `test`, `lint`, `format`.
- [x] Test funcional, test de configuración, test de logger y test automatizado de legibilidad (`tests/calidad/legibilidad.test.ts`).
- [x] CI local documentada en `AGENTS.md` §10.
- [x] Registro de comandos separado en `npm run deploy:commands` y `cliente.once(Events.ClientReady)`.

## Fuera de alcance

- Personajes, IA, memoria y estructura del servidor (van en `M1`–`M4`).
- Intents privilegiados (`MessageContent`, `GuildMembers`).
- Cualquier merge a `main` antes de la auditoría pre-merge.

## Criterios de aceptación

- [x] El bot conecta con el token del `.env` y `/ping` responde de forma efímera en la guild de pruebas (`NPR#9910`, `Pong. Latencia: 0 ms`).
- [x] `npm run typecheck && npm run lint && npm test` termina con código 0 y sin warnings.
- [x] `.env` no está versionado; `.env.example` sí.
- [x] `AGENTS.md` y `README.md` actualizados con los comandos reales.
- [x] Entregable en `kb/output/2026-12-14-sesion-m0.md` y ticket movido a `tickets/done/`.

## Riesgos

- El token debe crearse en el portal de Discord y guardarse solo en `.env`; si no existe, el smoke test se reporta como pendiente y no se inventa.
- `discord.js` 14.28.1 exige Node 24; versiones anteriores rompen `node:sqlite` y los tipos.
- Biome 2.6.11 falla si `biome.json` incluye `*.md`; el plan de `M0` ya lo excluye.

## Evidencia de cierre

- Rama: `feature/m0-fundacion`
- Commit: ver `git log` de merge en `main` (`Merge branch 'feature/m0-fundacion' into main`)
- Tests: `npm run typecheck`, `npm run lint` (23 archivos, 0 errores), `npm test` (9 archivos, 32 tests en verde), `npm audit --omit=dev` (0 vulnerabilidades)
- Smoke test: aprobado en guild `1582178732129386599` (`NPR#9910`, `Comandos registrados`, `Bot conectado`, `/ping` -> `Pong. Latencia: 0 ms` efimero)
- Entregable kb: `kb/output/2026-12-14-sesion-m0.md`

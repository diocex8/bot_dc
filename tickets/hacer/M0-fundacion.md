# M0 — Fundación, documentación y esqueleto del bot

- **Fase:** M0
- **Rama:** `feature/m0-fundacion`
- **Estado:** hacer
- **Depende de:** diseño y stack cerrados (`D-00..D-18`)

## Objetivo

Dejar el proyecto listo para construir: repositorio conectado, documentación viva, esqueleto del bot que conecta a Discord y responde `/ping`, y gate de tipos, tests y lint funcionando.

## Alcance

- [ ] Inicializar el proyecto Node 24 + TypeScript 7 con dependencias de versión exacta.
- [ ] Estructura de carpetas `src/`, `tests/`, `config/`, `datos/` (estas dos últimas con `.gitkeep`).
- [ ] Cargar configuración desde `.env` con validación al arrancar y errores que nombren la variable.
- [ ] Logger estructurado sin PII, con redacción de secretos por clave y por patrón.
- [ ] Comando `/ping` con respuesta efímera y latencia.
- [ ] Scripts `dev`, `start`, `deploy:commands`, `typecheck`, `test`, `lint`, `format`.
- [ ] Test funcional, test de configuración, test de logger y test automatizado de legibilidad (`tests/calidad/legibilidad.test.ts`).
- [ ] CI local documentada en `AGENTS.md` §10.
- [ ] Registro de comandos separado en `npm run deploy:commands` y `cliente.once(Events.ClientReady)`.

## Fuera de alcance

- Personajes, IA, memoria y estructura del servidor (van en `M1`–`M4`).
- Intents privilegiados (`MessageContent`, `GuildMembers`).
- Cualquier merge a `main` antes de la auditoría pre-merge.

## Criterios de aceptación

- [ ] El bot conecta con el token del `.env` y `/ping` responde de forma efímera en la guild de pruebas.
- [ ] `npm run typecheck && npm run lint && npm test` termina con código 0 y sin warnings.
- [ ] `.env` no está versionado; `.env.example` sí.
- [ ] `AGENTS.md` y `README.md` actualizados con los comandos reales.
- [ ] Entregable en `kb/output/2026-12-14-sesion-m0.md` y ticket movido a `tickets/done/`.

## Riesgos

- El token debe crearse en el portal de Discord y guardarse solo en `.env`; si no existe, el smoke test se reporta como pendiente y no se inventa.
- `discord.js` 14.28.1 exige Node 24; versiones anteriores rompen `node:sqlite` y los tipos.
- Biome 2.6.11 falla si `biome.json` incluye `*.md`; el plan de `M0` ya lo excluye.

## Evidencia de cierre

- Rama: `feature/m0-fundacion`
- Commit:
- Tests:
- Smoke test:
- Entregable kb:

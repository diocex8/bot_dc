# M0 — Fundación, documentación y esqueleto del bot

- **Fase:** M0
- **Rama:** `feat/m0-fundacion`
- **Estado:** hacer
- **Depende de:** aprobación del diseño y elección del stack

## Objetivo

Dejar el proyecto listo para construir: repositorio conectado, documentación viva, esqueleto del bot que conecta a Discord y responde `/ping`, y gate de tests/lint funcionando.

## Alcance

- [ ] Confirmar stack (Node/TypeScript o Python).
- [ ] Inicializar el proyecto y fijar dependencias con versiones exactas.
- [ ] Estructura de carpetas `src/`, `tests/`, `config/`, `datos/`.
- [ ] Cargar configuración desde `.env` con validación al arrancar.
- [ ] Logger sin PII.
- [ ] Comando `/ping` con respuesta y latencia.
- [ ] Scripts `dev`, `test`, `lint`, `build`.
- [ ] Primer test funcional y primer test de configuración.
- [ ] CI local documentada en `AGENTS.md` §9.

## Fuera de alcance

- Personajes, IA, memoria, estructura del servidor (van en M1–M4).

## Criterios de aceptación

- [ ] El bot conecta con el token del `.env` y `/ping` responde en el servidor de pruebas.
- [ ] `npm test` (o `pytest`) en verde y `npm run lint` sin errores.
- [ ] `.env` no está versionado; `.env.example` sí.
- [ ] `AGENTS.md` y `README.md` actualizados con los comandos reales.
- [ ] Entregable en `kb/output/2026-12-14-sesion-m0.md`.

## Riesgos

- Python 3.14 puede no tener wheels para alguna dependencia; si se elige Python, verificar antes.
- El token debe crearse en el portal de Discord y guardarse solo en `.env`.

## Evidencia de cierre

- Rama:
- Commit:
- Tests:
- Entregable kb:

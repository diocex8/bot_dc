# M1 — Estructura, roles y decoracion del servidor

- **Fase:** M1
- **Rama:** `feature/m1-estructura-servidor`
- **Estado:** done
- **Depende de:** `M0` cerrado y verificado (`cd34a4e`)

## Objetivo

Definir la estructura declarativa del servidor en `config/servidor.yaml` (estetica **A — Umbral Fracturado**) y construir los modulos probados con TDD para snapshot, planificacion idempotente (`dry-run`) y aplicacion segura sin borrar canales existentes.

## Alcance

- [x] Instalar `yaml@2.9.1` y `zod@4.6.7` con versiones exactas en `package.json`.
- [x] Documentar requisitos en `docs/requisitos-m1.md` y configuracion inicial en `config/servidor.yaml`.
- [x] Esquema Zod estricto en `src/servidor/esquemaServidor.ts` + tests.
- [x] Captura/almacenamiento de snapshots JSON sin PII en `src/servidor/snapshot.ts`.
- [x] Planificador puro e idempotente en `src/servidor/planificador.ts` + tests.
- [x] Traductor de permisos en `src/servidor/permisos.ts`, ejecutor `snapshot`/`dry-run`/`apply` en `src/servidor/aplicarEstructura.ts` y CLI en `src/servidor/cliEstructura.ts` + tests.
- [x] Scripts `server:snapshot`, `server:dry-run` y `server:apply` en `package.json`.
- [x] Gate (`typecheck`, `lint`, `test`, `npm audit`) y cierre documental en `kb/` y `tickets/done/`.

## Fuera de alcance

- Borrar canales o roles existentes en Discord.
- Implementar bots de economia, autoroles o tickets (UnbelievaBoat, Zira, bot externo de tickets).
- Personajes YAML, IA o SQLite (`M2`–`M4`).

## Criterios de aceptacion

- [x] `npm run typecheck && npm run lint && npm test` y `npm audit --omit=dev` en verde.
- [x] `config/servidor.yaml` validado por test unitario contra `esquemaServidor.ts`.
- [x] Segunda pasada de `planificarCambios` produce 0 cambios y respeta canales extra (como plantilla de fichas).
- [x] `dry-run` no ejecuta mutaciones; `apply` verifica permisos y genera snapshots antes/despues.
- [x] Cero emojis, cero `any` y cero `console.log` en `src/`.

## Evidencia de cierre

- Rama: `feature/m1-estructura-servidor`
- Commit: mergeado en `main` (`Merge branch 'feature/m1-estructura-servidor' into main`)
- Tests: `npm run typecheck`, `npm run lint` (34 archivos, 0 errores), `npm test` (14 archivos, 49 tests en verde), `npm audit --omit=dev` (0 vulnerabilidades)
- Prueba en vivo: aprobada en guild `1582178732129386599` (`server:apply` = 34 cambios sin `Administrator`; `server:dry-run` posterior = `Cambios totales: 0`, 22 canales sin cambios)
- Entregable kb: `kb/output/2026-12-14-sesion-m1.md`

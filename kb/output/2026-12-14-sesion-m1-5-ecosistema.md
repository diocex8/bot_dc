---
tipo: output
estado: final
tema: [m1.5, ecosistema, discord, guias, odd]
fuente: "Rama feature/m1-5-ecosistema-servidor (2026-12-14)"
creado: 2026-12-14
validado: 2026-12-14
formato: "markdown-auditable-v1"
---

# Entregable M1.5 — Ajuste visual de M1, idea RPG y guias del ecosistema del servidor (2026-12-14)

> **Se cerro la evidencia en vivo de `M1`, se corrigio el emoji de `𝔪𝔢𝔯𝔠𝔞𝔡𝔬` (`🪙` -> `💎`) con test TDD, se registro la idea futura del sistema RPG en `kb/raw/` y se entregaron las 4 guias reproducibles para dejar listo el servidor real y sus bots externos.**

## 1. Outcome prometido vs Outcome verificado (ODD)

| Elemento | Prometido | Verificado |
|---|---|---|
| Emoji compatible en Windows (`𝔪𝔢𝔯𝔠𝔞𝔡𝔬`) | Renombrar `· 🪙 𝔪𝔢𝔯𝔠𝔞𝔡𝔬 ·` a `· 💎 𝔪𝔢𝔯𝔠𝔞𝔡𝔬 ·` en sitio sin duplicar | **Cumplido:** test rojo -> verde en `tests/servidor/planificador.test.ts` + `config/servidor.yaml` y `AGENTS.md` actualizados |
| Idea futura de sistema RPG | Registrar stats, tienda con botones, clases y poderes limitados en conjunto con IA | **Cumplido:** `kb/raw/2026-12-14-idea-sistema-rpg-stats-tienda-clases.md` enlazada en `kb/wiki/INDEX.md` |
| Paquete operativo del servidor (`M1.5`) | Textos Umbral Fracturado + guias sin `Administrator` para AutoMod, Carl-bot, Tickets.bot, UnbelievaBoat, Nekotina (sin economia), Zira, Tupperbox y paso a produccion | **Cumplido:** 4 guias en `docs/guias-servidor/` + `PLANNING.md` actualizado (`D-00`) |
| Calidad tecnica y enlaces | Gate tecnico verde y 0 enlaces rotos en `kb/` | **Cumplido:** ver tabla §2 |

## 2. Verificacion ejecutada

| Comando | Resultado observado |
|---|---|
| `npm run typecheck` | Exit 0 (`tsc --noEmit` sin errores) |
| `npm run lint` | Exit 0 (`biome check .`: 34 archivos, 0 errores) |
| `npm test` | Exit 0 (`vitest run`: 14 archivos, 54 tests pasados) |
| `npm audit --omit=dev` | Exit 0 (`found 0 vulnerabilities`) |
| Verificacion de enlaces en `kb/wiki/INDEX.md` | Todos los enlaces `[[wiki/...]]` y `[[raw/...]]` resuelven en disco |

## 3. Artefactos entregados

- `config/servidor.yaml` (`· 💎 𝔪𝔢𝔯𝔠𝔞𝔡𝔬 ·` con `conservarDesde`)
- `kb/raw/2026-12-14-idea-sistema-rpg-stats-tienda-clases.md`
- `docs/guias-servidor/01-textos-umbral-fracturado.md`
- `docs/guias-servidor/02-guia-bots-administracion-tickets.md`
- `docs/guias-servidor/03-guia-economia-entretenimiento-rol.md`
- `docs/guias-servidor/04-checklist-paso-a-servidor-real.md`
- `tickets/done/M1-5-ecosistema-servidor.md`

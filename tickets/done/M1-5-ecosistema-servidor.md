# M1.5 — Ecosistema de bots, textos del servidor y ajuste de emoji

- **Fase:** M1.5
- **Rama:** `feature/m1-5-ecosistema-servidor`
- **Estado:** done
- **Depende de:** `M1` verificado en vivo (`1582178732129386599`)

## Outcome observable (ODD)

Dejar `M1` sin glifos rotos en Windows (`🪙` -> `💎`), capturar en `kb/raw/` la vision futura de sistema RPG con stats/clases/tienda/IA y entregar las guias completas para configurar el servidor real con AutoMod, Carl-bot, Tickets.bot, UnbelievaBoat, Nekotina, Zira y Tupperbox sin duplicar funciones ni pedir `Administrator`.

## Senal de verificacion

- `tests/servidor/planificador.test.ts` demuestra que `· 🪙 𝔪𝔢𝔯𝔠𝔞𝔡𝔬 ·` se renombra en sitio a `· 💎 𝔪𝔢𝔯𝔠𝔞𝔡𝔬 ·`.
- `npm run typecheck && npm run lint && npm test` (54 tests) y `npm audit --omit=dev` en verde.
- Enlaces de `kb/wiki/INDEX.md` validados.

## Anti-outcome

- Duplicar la categoria mercado al cambiar el emoji, activar economia de Nekotina junto a UnbelievaBoat o pedir fotos de DNI en verificacion `+18`.

## Alcance

- [x] Cambio de `🪙` a `💎` en `config/servidor.yaml` con `conservarDesde` y test TDD.
- [x] Evidencia en vivo de `M1` cerrada en `kb/output/2026-12-14-sesion-m1.md` y `tickets/done/M1-estructura-servidor.md`.
- [x] Idea futura de sistema RPG registrada en `kb/raw/2026-12-14-idea-sistema-rpg-stats-tienda-clases.md`.
- [x] 4 guias operativas en `docs/guias-servidor/` y actualizacion de `PLANNING.md` (`D-00`).

## Evidencia de cierre

- Rama: `feature/m1-5-ecosistema-servidor`
- Commit: mergeado en `main` (`Merge branch 'feature/m1-5-ecosistema-servidor' into main`)
- Tests: `npm run typecheck`, `npm run lint` (34 archivos, 0 errores), `npm test` (14 archivos, 54 tests en verde), `npm audit --omit=dev` (0 vulnerabilidades)
- Entregable kb: `kb/output/2026-12-14-sesion-m1-5-ecosistema.md`

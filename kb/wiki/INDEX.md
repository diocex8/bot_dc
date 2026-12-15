# 🗂️ INDEX — Wikipedia interna (empezar siempre aquí)

> Mapa de todo el conocimiento validado del proyecto **Bot de Rol · Discord**.
> **Última entrega:** [[output/2026-12-14-sesion-m1]] — `M1` implementado y verificado localmente (49 tests, `typecheck`, `lint` y `npm audit` en verde; listo para `server:dry-run` y `server:apply` en guild de pruebas).
> **Regla obligatoria para IAs:** leer este índice, `[[wiki/errores-conocidos]]` y el último entregable de `kb/output/` antes de tocar cualquier archivo de código.

## Entradas de wiki validadas
- [[wiki/arquitectura-bot-rol]] — Capas, webhook único por canal, identidad por `interaction.user.id`, separación de memoria pública/privada y camino a `M7`.
- [[wiki/metodologia-odd]] — Metodología ODD (Outcome-Driven Development) integral para planning, integraciones, features y subagentes.
- [[wiki/errores-conocidos]] — Trampas de Discord, SQLite, secretos, memoria y seguridad de LLM que no se deben repetir.
- [[wiki/reglas-prompting]] — Reglas de prompting para agentes y para el prompt de personaje en tiempo de ejecución.

## Estado actual del proyecto
- **Fase:** `M1` implementado (`feature/m1-estructura-servidor`); siguiente paso: aplicar en guild de pruebas y abrir `M2` — personajes.
- **Verificación actual:** `npm run typecheck`, `npm run lint`, `npm test` (14 archivos, 49 tests) y `npm audit --omit=dev` en verde; `M0` probado en vivo (`NPR#9910`).
- **Próximo paso:** ejecutar `npm run server:dry-run` y `npm run server:apply` en la guild de pruebas y luego definir `M2`.

## Material crudo
- [[raw/2026-12-14-auditoria-inicial]] — Hallazgos, correcciones y decisiones de limpieza de la rama `chore/higiene-docs-skills`.
- [[raw/2026-12-14-sesion-m0]] — Hallazgos técnicos durante la ejecución de `M0`.
- [[raw/2026-12-14-sesion-m1]] — Hallazgos técnicos de `M1` (estética Umbral Fracturado, `discord.js` color hex y permisos del bot).
- [[raw/2026-12-14-reglas-odd]] — Adopción de la metodología ODD (Outcome-Driven Development) integral.

## Ideas a futuro (raw/)
- Economía y juegos: se configuran sobre UnbelievaBoat, no se programan (decisión de convivencia).
- Multi-servidor con panel web y PostgreSQL: fase `M7`, solo si el bot se abre a otros servidores.

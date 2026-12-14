# 🗂️ INDEX — Wikipedia interna (empezar siempre aquí)

> Mapa de todo el conocimiento validado del proyecto **Bot de Rol · Discord**.
> **Última entrega:** [[output/2026-12-14-sesion-m0]] — `M0` implementado y verificado localmente (32 tests, `typecheck`, `lint` y `npm audit` en verde; smoke test pendiente de `.env`).
> **Regla obligatoria para IAs:** leer este índice, `[[wiki/errores-conocidos]]` y el último entregable de `kb/output/` antes de tocar cualquier archivo de código.

## Entradas de wiki validadas
- [[wiki/arquitectura-bot-rol]] — Capas, webhook único por canal, identidad por `interaction.user.id`, separación de memoria pública/privada y camino a `M7`.
- [[wiki/errores-conocidos]] — Trampas de Discord, SQLite, secretos, memoria y seguridad de LLM que no se deben repetir.
- [[wiki/reglas-prompting]] — Reglas de prompting para agentes y para el prompt de personaje en tiempo de ejecución.

## Estado actual del proyecto
- **Fase:** `M0` completado localmente (`feature/m0-fundacion`); siguiente fase: `M1` — estructura del servidor.
- **Verificación actual:** `npm run typecheck`, `npm run lint`, `npm test` (9 archivos, 32 tests) y `npm audit --omit=dev` en verde. Smoke test en vivo pendiente de configurar `.env`.
- **Próximo paso:** definir `docs/requisitos-m1.md` con el dueño y ejecutar el smoke test de `/ping` al tener `.env`.

## Material crudo
- [[raw/2026-12-14-auditoria-inicial]] — Hallazgos, correcciones y decisiones de limpieza de la rama `chore/higiene-docs-skills`.
- [[raw/2026-12-14-sesion-m0]] — Hallazgos técnicos durante la ejecución de `M0`.

## Ideas a futuro (raw/)
- Economía y juegos: se configuran sobre UnbelievaBoat, no se programan (decisión de convivencia).
- Multi-servidor con panel web y PostgreSQL: fase `M7`, solo si el bot se abre a otros servidores.

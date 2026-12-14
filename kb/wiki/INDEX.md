# 🗂️ INDEX — Wikipedia interna (empezar siempre aquí)

> Mapa de todo el conocimiento validado del proyecto **Bot de Rol · Discord**.
> **Última entrega:** [[output/2026-12-14-sesion-m0]] — `M0` implementado y verificado localmente y en vivo (`NPR#9910`, `/ping` efímero y 32 tests en verde).
> **Regla obligatoria para IAs:** leer este índice, `[[wiki/errores-conocidos]]` y el último entregable de `kb/output/` antes de tocar cualquier archivo de código.

## Entradas de wiki validadas
- [[wiki/arquitectura-bot-rol]] — Capas, webhook único por canal, identidad por `interaction.user.id`, separación de memoria pública/privada y camino a `M7`.
- [[wiki/errores-conocidos]] — Trampas de Discord, SQLite, secretos, memoria y seguridad de LLM que no se deben repetir.
- [[wiki/reglas-prompting]] — Reglas de prompting para agentes y para el prompt de personaje en tiempo de ejecución.

## Estado actual del proyecto
- **Fase:** `M0` completado y verificado al 100 %; siguiente fase: `M1` — estructura del servidor.
- **Verificación actual:** `npm run typecheck`, `npm run lint`, `npm test` (9 archivos, 32 tests), `npm audit --omit=dev` y smoke test en vivo (`NPR#9910`, `/ping`) en verde.
- **Próximo paso:** implementar `M1` en `feature/m1-estructura-servidor`.

## Material crudo
- [[raw/2026-12-14-auditoria-inicial]] — Hallazgos, correcciones y decisiones de limpieza de la rama `chore/higiene-docs-skills`.
- [[raw/2026-12-14-sesion-m0]] — Hallazgos técnicos durante la ejecución de `M0`.

## Ideas a futuro (raw/)
- Economía y juegos: se configuran sobre UnbelievaBoat, no se programan (decisión de convivencia).
- Multi-servidor con panel web y PostgreSQL: fase `M7`, solo si el bot se abre a otros servidores.

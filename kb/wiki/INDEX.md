# 🗂️ INDEX — Wikipedia interna (empezar siempre aquí)

> Mapa de todo el conocimiento validado del proyecto **Bot de Rol · Discord**.
> **Última entrega:** [[output/2026-12-14-diseno-maestro-bot-rol]] — diseño maestro aprobado con las decisiones canónicas `D-00..D-18`.
> **Regla obligatoria para IAs:** leer este índice, `[[wiki/errores-conocidos]]` y el último entregable de `kb/output/` antes de tocar cualquier archivo de código.

## Entradas de wiki validadas
- [[wiki/arquitectura-bot-rol]] — Capas, webhook único por canal, identidad por `interaction.user.id`, separación de memoria pública/privada y camino a `M7`.
- [[wiki/errores-conocidos]] — Trampas de Discord, SQLite, secretos, memoria y seguridad de LLM que no se deben repetir.
- [[wiki/reglas-prompting]] — Reglas de prompting para agentes y para el prompt de personaje en tiempo de ejecución.

## Estado actual del proyecto
- **Fase:** `M0` — fundación, documentación y esqueleto del bot.
- **Verificación actual:** sin código todavía. Gate definido en `AGENTS.md` §6 y §10.
- **Próximo paso:** ejecutar `M0` en `feature/m0-fundacion` según `docs/superpowers/plans/2026-12-14-m0-fundacion.md`.

## Material crudo
- [[raw/2026-12-14-auditoria-inicial]] — Hallazgos, correcciones y decisiones de limpieza de la rama `chore/higiene-docs-skills`.

## Ideas a futuro (raw/)
- Economía y juegos: se configuran sobre UnbelievaBoat, no se programan (decisión de convivencia).
- Multi-servidor con panel web y PostgreSQL: fase `M7`, solo si el bot se abre a otros servidores.

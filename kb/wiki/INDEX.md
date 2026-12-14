# 🗂️ INDEX — Wikipedia interna (empezar siempre aquí)

> Mapa de todo el conocimiento validado del proyecto **Bot de Rol · Discord**.
> **Última entrega:** [[output/2026-12-14-diseno-maestro-bot-rol]] — diseño maestro aprobado (stack Node/TS, memoria de escena + capa personal, convivencia con Tupperbox).
> **Regla obligatoria para IAs:** leer este índice, `[[wiki/errores-conocidos]]` y el último entregable de `kb/output/` antes de tocar cualquier archivo de código.

## Entradas de wiki validadas
- [[wiki/arquitectura-bot-rol]] — Arquitectura elegida (personaje por webhook + comandos slash), capas, convivencia con Tupperbox/UnbelievaBoat/Zira y camino a multi-servidor. _(en redacción hasta aprobar el diseño)_
- [[wiki/errores-conocidos]] — Trampas de Discord, SQLite, secretos, memoria y seguridad de LLM que no se deben repetir.
- [[wiki/reglas-prompting]] — Reglas de prompting para el bot y para los agentes que trabajan en el proyecto.

## Estado actual del proyecto
- **Fase:** `M0` — fundación, documentación y esqueleto del bot.
- **Verificación actual:** sin código todavía. Gate definido en `AGENTS.md` §5.
- **Próximo paso:** aprobar el diseño maestro y elegir el stack definitivo.

## Ideas a futuro (raw/)
- Economía y juegos: se configuran sobre UnbelievaBoat, no se programan (decisión de convivencia).
- Multi-servidor con panel web y PostgreSQL: fase `M7`, solo si el bot se abre a otros servidores.

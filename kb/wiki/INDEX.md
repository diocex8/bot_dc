# 🗂️ INDEX — Wikipedia interna (empezar siempre aquí)

> Mapa de todo el conocimiento validado del proyecto **Bot de Rol · Discord**.
> **Última entrega:** [[output/2026-12-14-sesion-m1-5-ecosistema]] — `M1` validado en vivo (`Cambios totales: 0`), fix de emoji `💎` en `𝔪𝔢𝔯𝔠𝔞𝔡𝔬`, idea futura de sistema RPG registrada y guías completas de bots/textos del servidor.
> **Regla obligatoria para IAs:** leer este índice, `[[wiki/errores-conocidos]]` y el último entregable de `kb/output/` antes de tocar cualquier archivo de código.

## Entradas de wiki validadas
- [[wiki/arquitectura-bot-rol]] — Capas, webhook único por canal, identidad por `interaction.user.id`, separación de memoria pública/privada y camino a `M7`.
- [[wiki/metodologia-odd]] — Metodología ODD (Outcome-Driven Development) integral para planning, integraciones, features y subagentes.
- [[wiki/errores-conocidos]] — Trampas de Discord, SQLite, secretos, memoria y seguridad de LLM que no se deben repetir.
- [[wiki/reglas-prompting]] — Reglas de prompting para agentes y para el prompt de personaje en tiempo de ejecución.

## Estado actual del proyecto
- **Fase:** `M1` y `M1.5` (guías de ecosistema y servidor) completados; siguiente paso: aplicar al servidor real y abrir `M2` — personajes.
- **Verificación actual:** `npm run typecheck`, `npm run lint`, `npm test` y `npm audit --omit=dev` en verde; `M0` y `M1` probados en vivo en la guild de pruebas.
- **Próximo paso:** capturar `npm run server:snapshot` en el servidor real, configurar bots externos (`docs/guias-servidor/`) y abrir `M2`.

## Material crudo
- [[raw/2026-12-14-auditoria-inicial]] — Hallazgos, correcciones y decisiones de limpieza de la rama `chore/higiene-docs-skills`.
- [[raw/2026-12-14-sesion-m0]] — Hallazgos técnicos durante la ejecución de `M0`.
- [[raw/2026-12-14-sesion-m1]] — Hallazgos técnicos de `M1` (estética Umbral Fracturado, `discord.js` color hex y permisos del bot).
- [[raw/2026-12-14-reglas-odd]] — Adopción de la metodología ODD (Outcome-Driven Development) integral.
- [[raw/2026-12-14-sesion-m1-5-ecosistema]] — Evidencia en vivo de `M1`, ajuste de emoji `💎` y acuerdos de ecosistema de bots (`M1.5`).

## Ideas a futuro (raw/)
- [[raw/2026-12-14-idea-sistema-rpg-stats-tienda-clases]] — Sistema RPG de stats, tienda de clases/funciones con botones y poderes limitados en conjunto con el motor IA de `NPR` (post-`M4`).
- Economía y juegos: se configuran sobre UnbelievaBoat, no se programan (decisión de convivencia).
- Multi-servidor con panel web y PostgreSQL: fase `M7`, solo si el bot se abre a otros servidores.

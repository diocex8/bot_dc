# Bot de Rol · Discord

Bot de roleplay con IA para un servidor de Discord en español. Convive con **Tupperbox** (personajes), **UnbelievaBoat** (economía) y **Zira** (roles): no los reemplaza.

> **Estado:** fase de diseño (`M0` pendiente). Todavía no hay código de producto.

## Qué hace (objetivo)

- Responde **en personaje** con nombre y avatar propios, mediante webhook.
- Varios personajes con ficha, reglas y personalidad editables sin tocar código.
- Memoria por usuario, personaje y canal, acotada y borrable.
- Solo responde cuando se le invoca; límites de uso y coste.
- Servidor ordenado: categorías, canales decorados, roles y permisos coherentes.

## Documentación

| Archivo | Para qué |
|---|---|
| `idea.md` | Brief completo del proyecto para otra IA (contexto, decisiones, flujo y reglas) |
| `AGENTS.md` | Reglas de trabajo, prompting, git, seguridad y Definition of Done |
| `PLANNING.md` | Visión, stack, arquitectura, modelo de datos y fases |
| `kb/README.md` | Cómo funciona la base de conocimiento (`raw → wiki → output`) |
| `kb/wiki/INDEX.md` | Punto de entrada al conocimiento validado |
| `kb/wiki/errores-conocidos.md` | Errores que no se deben repetir |
| `docs/plantilla-requisitos.md` | Plantilla obligatoria antes de cada módulo |
| `tickets/` | Flujo `backlog → hacer → done` |

## Estructura (prevista)

```
bot_dc/
├── AGENTS.md
├── PLANNING.md
├── docs/            # requisitos y referencias
├── kb/              # base de conocimiento
├── tickets/         # flujo de trabajo
├── config/          # canales, roles y personajes (YAML)
├── src/             # código del bot
└── tests/           # pruebas
```

## Flujo de trabajo

1. Leer `kb/wiki/INDEX.md` y `kb/wiki/errores-conocidos.md`.
2. Crear rama (`feat/mX-tema`), nunca trabajar en `main`.
3. Escribir requisito y tests antes del código.
4. Gate: tests + lint + revisión de legibilidad + documentación.
5. Merge a `main` solo con todo en verde.

## Puesta en marcha

Pendiente de la fase `M0`. Requisitos previos: Node.js 24 (o Python 3.12+ si se confirma esa alternativa) y una aplicación de Discord con su bot token.

## Licencia

Privado. Todos los derechos reservados.

---
tipo: raw
estado: crudo
tema: [rol, rpg, stats, tienda, ia, futuro]
fuente: "Solicitud del dueno el 2026-12-14 (despues de cerrar M1 en vivo)"
creado: 2026-12-14
validado: null
---

# Idea futura — Sistema RPG de stats, clases, tienda con botones e IA conjunta

> **Construir un sistema RPG conectado con el motor de IA de `NPR`: estadisticas por personaje, tienda de clases y mejoras mediante botones en Discord, y poderes limitados por stats para que la IA tome decisiones y narre consecuencias reales.**

## Contexto

Actualmente la narrativa de rol es libre (`D-14`) y la economia recreativa corre en UnbelievaBoat (`D-00`). Para una fase posterior a `M4` (cuando ya existan fichas YAML en `M2`, motor IA en `M3` y persistencia `node:sqlite` en `M4`), el dueno quiere dar un salto hacia un sistema RPG estructurado.

## Que imagina el dueno

1. **Estadisticas por personaje:** atributos base y derivados guardados de forma persistente (vida, energia/mana, fuerza, agilidad, intelecto, carisma u otros a definir).
2. **Poderes y limites reales:** definir habilidades/poderes con coste, cooldown o requisitos minimos de estadisticas, evitando que un personaje haga acciones imposibles para su nivel o stats.
3. **Tienda de clases y funciones con botones:** interfaz interactiva con botones/selectores de Discord (`ActionRow`, `ButtonBuilder`, `StringSelectMenu`) donde el jugador compre o desbloquee clases, pasivas o mejoras de rol.
4. **Decision conjunta con la IA:** el sistema de estadisticas y el motor de IA trabajan juntos; la IA consulta las stats, clase y recursos disponibles del personaje (en codigo determinista, no inventando numeros) para decidir exitos, bloqueos o consecuencias narrativas.

## Nota arquitectonica preliminar (para planning futuro)

- **Pregunta abierta (`1 bot vs 2 bots`):** al llegar a esa fase, evaluar si conviene implementarlo como un **modulo integrado dentro de `NPR`** (recomendado inicialmente) o como bot separado.
  - **Ventaja de integrarlo en `NPR`:** comparte la misma conexion `node:sqlite` (ACID, transacciones atomicas al gastar recursos/stats), las fichas de personaje y el contexto del prompt LLM sin duplicar despliegues ni APIs internas.
  - **Regla clave:** los calculos de coste, tiradas/umbrales y validacion de stats deben ejecutarse en **codigo determinista TypeScript**, nunca dejarselos al LLM (OWASP LLM06 / LLM09).

## Preguntas abiertas antes de disenar

- [ ] ¿Las clases y mejoras se compran con moneda propia del sistema RP o integrando recompensas/roles con UnbelievaBoat?
- [ ] ¿Se usaran tiradas de dados o umbrales fijos por estadistica?
- [ ] ¿El dueno crea las clases/poderes en YAML versionado (como los personajes en `M2`)?

## Posible destino

- Permanecer en `kb/raw/` mientras se completa el servidor (`M1.5`) y el MVP de rol (`M2`–`M4`).
- Retomar en sesion de `grilling` para crear `docs/requisitos-rpg.md` despues de `M4`.

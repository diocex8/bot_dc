---
tipo: wiki
estado: validada
tema: [proceso, odd, subagentes, planning, integraciones]
fuente: "Decisión del dueño 2026-12-14 (rama chore/reglas-odd)"
creado: 2026-12-14
validado: 2026-12-14
---

# Metodología ODD — Outcome-Driven Development (`bot_dc`)

> **Resumen en 1 línea:** toda decisión de planning, integración, feature o delegación a subagentes parte del resultado observable (Outcome) y su evidencia verificable, nunca de una lista de archivos.

## 1. Principios operativos

1. **Outcome vs Output:** un *output* es "crear 3 archivos y 5 endpoints"; un *outcome* es "el bot aplica categorías Fraktur, canales Small Caps y roles Serif Bold en sitio sin borrar canales ni duplicarlos, verificado con `dry-run` = 0 cambios".
2. **Planning orientado a hipótesis:** si un módulo o integración no mueve un Outcome del jugador, del staff o de la seguridad del servidor, se descarta (KISS / YAGNI).
3. **Integraciones con contrato y fallback:** toda integración externa (`discord.js`, YAML/Zod, `node:sqlite`, Gemini Free, OpenRouter, Tupperbox/UnbelievaBoat/Zira) declara qué Outcome habilita, cómo falla de forma segura y cómo se prueba sin tocar producción.
4. **Anti-outcomes explícitos:** definir qué no debe ocurrir aunque el código funcione (p. ej. fuga de memoria privada en canal público, borrado de canales, doble escritura en Tupperbox).

## 2. Ejemplo en `bot_dc` (bueno vs malo)

| Enfoque | Formulación | Por qué funciona / falla |
|---|---|---|
| **Malo (Output-driven)** | "Crear `permisos.ts`, `aplicarEstructura.ts` y `cliEstructura.ts` con tests." | Puede compilar y pasar mocks, pero fallar en Discord (`50013`) o duplicar canales. |
| **Bueno (ODD)** | "**Outcome:** el servidor queda decorado con tipografía oficial y permisos mínimos sin perder mensajes existentes. **Señal:** `server:apply` termina sin errores y la segunda pasada de `server:dry-run` reporta `Cambios totales: 0`. **Anti-outcome:** usar `Administrator` o borrar canales." | Fija criterio real de aceptación, protege el servidor y guía los tests de regresión. |

## 3. Contrato ODD entre orquestador y subagentes

Todo subagente (investigador, auditor, implementador, OpenCode) opera bajo este protocolo:

1. **Brief de entrada obligatorio:**
   - `Outcome esperado`: qué capacidad o dictamen debe quedar probado.
   - `Alcance permitido`: archivos, rama y límites de herramientas.
   - `Restricciones y Anti-outcomes`: lo prohibido (sin `any`, sin emojis en `src/`, sin editar si es subagente de lectura, etc.).
   - `Evidencia requerida`: salida literal de comandos, rutas:líneas o dictamen verificable.
2. **Separación de responsabilidades:**
   - Subagente de **investigación / auditoría**: solo lee, contrasta y reporta evidencias; no edita código.
   - Subagente **implementador**: sigue TDD (rojo → verde → refactor) hacia el Outcome; no decide cambios de alcance ni arquitectura abierta.
3. **Criterio de aceptación del orquestador:** ningún trabajo de subagente se acepta por resumen narrativo; debe demostrar el Outcome con salidas reales y cero anti-outcomes.
4. **Parada por desviación:** si durante la ejecución aparece un impedimento técnico que cambia el Outcome o las restricciones, el subagente se detiene y escala el hallazgo al orquestador.

## 4. Checklist ODD antes de cerrar cualquier fase o ticket

- [ ] ¿El `Outcome observable` quedó definido antes de empezar?
- [ ] ¿Las integraciones involucradas tienen fallback y pruebas de comportamiento?
- [ ] ¿Se validó explícitamente que no ocurrió ningún `Anti-outcome`?
- [ ] ¿`kb/output/` compara **Outcome prometido vs Outcome verificado** con evidencia literal?

## Relacionadas

- [[wiki/INDEX]]
- [[wiki/arquitectura-bot-rol]]
- [[wiki/reglas-prompting]]
- `AGENTS.md`
- `.opencode/rules.md`

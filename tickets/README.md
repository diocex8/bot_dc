# 🎫 Tickets — flujo de trabajo

Cada unidad de trabajo vive en un archivo Markdown y avanza por tres carpetas:

```
backlog/  →  hacer/  →  done/
ideas      en curso     terminado y verificado
```

## Reglas

1. **Un ticket = una rama = un alcance.** No mezclar dos fases ni un fix con una feature.
2. **Ningún ticket pasa a `done/` sin gate verde** (`npm run typecheck && npm run lint && npm test` + revisión de legibilidad + documentación).
3. **El nombre del archivo** sigue `MX-tema-corto.md` (ej. `M1-estructura-servidor.md`).
4. **Al cerrar**, el ticket enlaza su entregable de `kb/output/` y su rama/commit.
5. **Si el trabajo no tenía ticket**, se registra igual en `kb/output/`.

## Plantilla de ticket

```markdown
# MX — Título

- **Fase:** MX
- **Rama:** feature/mx-tema
- **Estado:** backlog | hacer | done
- **Depende de:** —

## Outcome observable (ODD)
Qué resultado medible cambia para el jugador, staff o sistema (no listar archivos).

## Señal de verificación
Comando, test o comportamiento en vivo que demuestra el Outcome.

## Anti-outcome
Qué sería un fracaso aunque compile o pasen tests parciales.

## Alcance
- [ ] ...
- [ ] ...

## Fuera de alcance
- ...

## Criterios de aceptación
- [ ] Test/comando que lo verifica
- [ ] Documentación actualizada

## Riesgos
- ...

## Evidencia de cierre
- Rama:
- Commit:
- Tests:
- Entregable kb:
```

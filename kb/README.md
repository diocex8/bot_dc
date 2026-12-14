# 📚 kb/ — Base de conocimiento del proyecto (Bot de Rol · Discord)

> Vault de documentación para humanos e IAs.
> Objetivo: que cualquier desarrollador o agente entienda la arquitectura, el servidor, los personajes, la memoria, los fallos pasados y el estado actual sin releer todo el código.

## Pipeline (3 carpetas)

```
raw/  ──(validación: checklist de 7 puntos)──▶  wiki/  ──▶  output/
inbox      ideas crudas, hallazgos, logs       validado    entregables fechados
```

| Carpeta | Qué entra | Estado | Formato |
|---|---|---|---|
| `raw/` | Ideas sin procesar, investigaciones, volcados de requisitos, logs de fallos y pruebas del día. **Nada queda sin registrar** | crudo, sin validar | plantilla `_templates/raw.md` |
| `wiki/` | Conocimiento estructurado: arquitectura, decisiones, errores conocidos, buenas prácticas y reglas. **Solo lo que pasó el checklist** | validado | plantilla `_templates/wiki.md` + entrada en `wiki/INDEX.md` |
| `output/` | Entregables terminados: planes cerrados, diseños aprobados, esquemas SQL, guías de configuración y resúmenes auditables por sesión | final | plantilla `_templates/output.md` |

## Reglas obligatorias

1. **Toda pieza que pase de carpeta cruza el checklist de validación de 7 puntos** (abajo).
2. **Lenguaje técnico, claro y conciso.** Prohibido: ambigüedades sin alternativa, afirmaciones sin fuente medible o código ofuscado.
3. **Obsidian:** enlaces `[[wiki/tema]]`, tags YAML en el frontmatter, una idea principal por nota.
4. **Nombres:**
   - `raw/` → `YYYY-MM-DD-tema.md`
   - `wiki/` → `tema.md` (kebab-case)
   - `output/` → `YYYY-MM-DD-tipo-tema.md`
5. **Protocolo para IAs:** antes de escribir o modificar código, leer `wiki/INDEX.md`, `wiki/errores-conocidos.md` y el archivo más reciente de `output/`.

## ✅ Checklist de validación (los 7 tests del pipeline)

Una nota o módulo solo pasa a `wiki/` (o se publica como terminado en `output/`) si cumple:

- [ ] **1. Aporte real:** responde "¿esto define o mejora cómo funciona el bot, el servidor, los personajes, la memoria o la seguridad?" (si no, queda en `raw/`).
- [ ] **2. Verdad verificada:** afirmaciones comprobadas contra el código, los tests en verde, la API de Discord o una fuente oficial — nunca suposiciones.
- [ ] **3. Stack real:** aplica al stack aprobado del proyecto (ver `PLANNING.md`).
- [ ] **4. Seguridad y cero fugas:** respeta el token de Discord, los datos de usuarios, el aislamiento por usuario/canal y la protección anti-Prompt Injection.
- [ ] **5. Legibilidad humana (< 2 min):** nombres claros, funciones ≤ 25 líneas con una sola responsabilidad (SRP), ≤ 3 parámetros y anidación ≤ 3, cero sobre-ingeniería.
- [ ] **6. Claridad operativa:** una persona que no estuvo en la sesión puede ejecutarlo paso a paso.
- [ ] **7. Sin ambigüedad:** toda decisión explica *qué* se decidió, *por qué* y *bajo qué criterio*.

## Convenciones de frontmatter

```yaml
---
tipo: raw | wiki | output
estado: crudo | validada | descartada | final
tema: [discord, rol, personajes, memoria, economia, seguridad, proceso]
fuente: "dónde nació esta información"
creado: AAAA-MM-DD
validado: AAAA-MM-DD | null
---
```

## Relacionadas

- [[wiki/INDEX]]
- [[wiki/errores-conocidos]]
- `AGENTS.md` (reglas de trabajo)
- `PLANNING.md` (visión y fases)

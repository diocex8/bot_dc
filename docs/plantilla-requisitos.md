# 📋 Plantilla de requisitos (v1)

> Copiar este archivo a `docs/requisitos-<modulo>.md` y completarlo **antes** de escribir código.
> Un requisito sin criterio de aceptación verificable no es un requisito: es un deseo.

## 1. Identificación

| Campo | Valor |
|---|---|
| Módulo / feature | |
| Fase (`M0`–`M7`) | |
| Rama | `feature/...` |
| Autor | |
| Fecha | |
| Estado | borrador / en revisión / aprobado |

## 2. Problema, Outcome y objetivo (ODD)

- **Problema:** ¿qué duele hoy?
- **Outcome observable:** ¿qué resultado medible cambia para el usuario, el servidor o el sistema?
- **Hipótesis / Por qué ahora:** ¿por qué este Outcome resuelve el problema hoy?
- **Señal verificable de éxito:** ¿qué test, métrica o comportamiento en Discord demuestra que el Outcome se cumplió?
- **Anti-outcomes:** ¿qué resultado sería un fracaso aunque el código compile?

## 3. Usuarios y contexto

- **Quién lo usa:** miembros, administradores, el dueño del servidor.
- **Cuándo y dónde:** canal de texto, DM, comando slash, panel web.
- **Volumen esperado:** mensajes/día, usuarios concurrentes, tamaño del servidor.

## 4. Alcance

### Dentro
- ...

### Fuera (no-goals)
- ...

### Anti-goals (aunque funcione, sería un fracaso)
- ...

## 5. Requisitos funcionales

| ID | Requisito | Criterio de aceptación (verificable) | Prioridad |
|---|---|---|---|
| RF-01 | | | MUST |
| RF-02 | | | SHOULD |

## 6. Requisitos no funcionales

| ID | Requisito | Métrica / criterio | Prioridad |
|---|---|---|---|
| RNF-01 | Rendimiento | p. ej. respuesta < 3 s con LLM | SHOULD |
| RNF-02 | Seguridad | token fuera del código, permisos mínimos | MUST |
| RNF-03 | Legibilidad | funciones ≤ 25 líneas, nombres claros | MUST |
| RNF-04 | Coste | límite de tokens/día por usuario | SHOULD |

## 7. Datos y persistencia

- **Entidades:** usuario, personaje, conversación, mensaje, configuración.
- **Dónde vive:** SQLite local / PostgreSQL (solo fase multi-servidor).
- **Retención:** cuánto se guarda y cómo se borra a petición del usuario.
- **Datos sensibles:** ¿hay PII? ¿se cifra? ¿quién puede leerla?

## 8. Integraciones

| Integración | Para qué | Credencial | Riesgo |
|---|---|---|---|
| Discord API | canales, roles, webhooks | bot token | rate limits |
| LLM (proveedor por definir) | generar rol | API key | coste, latencia |
| Tupperbox / UnbelievaBoat / Zira | convivencia | configuración | duplicidad |

## 9. Seguridad y abuso

- **Prompt injection:** qué intenta el usuario y cómo se bloquea.
- **Spam / rate limit:** límite por usuario y por canal.
- **Contenido:** política SFW/NSFW, canales con edad restringida.
- **Secretos:** dónde viven y cómo se rotan.

## 10. Criterios de aceptación globales

- [ ] Tests funcionales en verde.
- [ ] Tests de seguridad/aislamiento en verde.
- [ ] Revisión de legibilidad humana aprobada.
- [ ] Documentación en `kb/` actualizada.
- [ ] Sin secretos ni IDs hardcodeados.
- [ ] Probado en servidor de pruebas antes de producción.

## 11. Riesgos y mitigaciones

| Riesgo | Probabilidad | Impacto | Mitigación |
|---|---|---|---|
| | | | |

## 12. Dudas abiertas (no avanzar sin respuesta)

- [ ] ...

## 13. Aprobación

- **Dueño:** _pendiente_
- **Fecha:**
- **Cambios aprobados:**

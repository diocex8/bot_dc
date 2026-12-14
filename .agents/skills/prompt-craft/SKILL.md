---
name: prompt-craft
description: "Reglas y plantillas para escribir prompts de élite basadas en la guía oficial de prompting de Claude, y para producir entregables que no parezcan genéricos de IA. Úsala al redactar instrucciones para OpenCode, al pedir trabajo creativo, al revisar un prompt antes de enviarlo o al convertir un deseo vago en un brief verificable."
version: 1.0.0
---

# Prompt Craft — bot_dc

> Basado en la documentación oficial de Anthropic:
> - Prompting best practices: `https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices`
> - Best practices for prompt engineering: `https://claude.com/blog/best-practices-for-prompt-engineering`
> - Prompt engineering overview: `https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview`

## Principio central

Un prompt no es una frase: es un brief. El modelo no adivina normas, audiencia ni criterios de aceptación. La guía de Claude lo resume así: trátalo como un empleado brillante pero nuevo, que no conoce tu contexto. Si un colega con poco contexto no podría ejecutar tu prompt, el modelo tampoco.

**La mejor señal de un buen prompt:** produce el resultado correcto en el primer intento y se puede verificar sin preguntar "¿a qué te referías?".

---

## 1. Las 10 leyes

1. **Criterio de éxito primero.** Antes de escribir el prompt, define qué resultado observable lo hace correcto y cómo se comprueba. Sin criterio no hay prompt, hay deseo.
2. **Claro y directo.** Verbo de acción al inicio. Di exactamente qué quieres ver, no solo de qué tema hablar. "Analiza", "genera", "corrige", "diseña".
3. **Contexto y motivación.** Explica el *porqué* de las reglas. El modelo generaliza mejor desde una razón que desde una prohibición suelta. "Párrafos fluidos porque el lector es un cliente no técnico" funciona mejor que "no uses viñetas".
4. **Especificidad.** Audiencia, alcance, restricciones, datos, versión, archivos, longitud, formato. Si algo cambia la respuesta, va en el prompt.
5. **Ejemplos cuando el estilo importa.** Un ejemplo relevante y diverso vale más que tres adjetivos. Si el formato es sutil, muestra un caso bueno y uno malo. No ejemplos que refuercen el patrón que quieres evitar.
6. **Estructura sin ruido.** Separa rol, contexto, tarea, restricciones, formato y criterios. En prompts largos, encabezados o XML descriptivos (`<contexto>`, `<tarea>`, `<ejemplo>`) reducen ambigüedad. En prompts cortos, basta una estructura clara.
7. **Rol con moderación.** Un rol de una frase enfoca el tono ("eres el revisor de seguridad del proyecto"). Un rol exagerado limita y produce caricaturas. La perspectiva explícita suele ser mejor que el personaje.
8. **Permiso para la incertidumbre.** Di explícitamente: "si falta un dato, pregunta o marca `supuesto`; no inventes". Reduce alucinaciones y hace auditable la respuesta.
9. **Formato y longitud explícitos.** Pide el formato que quieres (prosa, tabla, JSON, diff) y el nivel de detalle. Para controlar el arranque, indica cómo debe empezar la respuesta.
10. **Itera y evalúa.** El primer prompt rara vez es el mejor. Compara contra el criterio, corrige una variable a la vez y no añadas técnicas que no resuelven un problema real.

### Reglas derivadas para tareas complejas

- **Encadena, no apiles.** Si hay varias etapas, usa prompts separados (borrador → crítica → corrección). Cada etapa hace una cosa bien.
- **Pide autoverificación.** "Antes de terminar, contrasta el resultado con estos criterios". Especialmente en código, matemáticas y datos.
- **Datos largos arriba, instrucción abajo.** En contextos grandes, coloca el material primero y la pregunta al final.
- **Pide citas del material.** En análisis de documentos, "cita primero los fragmentos relevantes y luego concluye" mejora el foco.
- **No sobre-ingenierices.** Un prompt más largo no es mejor. La estructura mínima que logra el objetivo de forma fiable es la correcta.

---

## 2. Plantilla mínima de prompt

```text
ROL: <quién eres y qué perspectiva aportas, en una frase>
CONTEXTO: <proyecto, estado, archivos, versión, restricciones reales>
OBJETIVO: <resultado observable que quieres>
ENTREGABLE: <qué debe existir al final: archivo, diff, informe, decisión>
RESTRICCIONES:
- MUST: <obligatorio>
- SHOULD: <deseable>
- MUST NOT: <prohibido>
FORMATO: <estructura, longitud, idioma, tono>
CRITERIOS DE ACEPTACIÓN: <cómo se verifica, con comandos o evidencia>
INCERTIDUMBRE: si falta un dato que cambia la respuesta, pregúntalo o márcalo como supuesto.
EJEMPLO (si aplica): <entrada → salida esperada; y un anti-ejemplo>
```

Para tareas cortas, elimina las secciones que no aportan. Para tareas de código, añade siempre rama, gate y "no afirmes verde sin salida de comando".

---

## 3. Plantillas por rol

### 3.1 Arquitecto → OpenCode (implementador)

```text
Eres el arquitecto del proyecto bot_dc (bot de roleplay en Discord con Node 24 + TypeScript).
No implementas: decides, revisas y autorizas.

CONTEXTO:
- Rama/base: <hash y rama>
- Entrada revisada: <ruta de kb/raw o kb/output>
- Gate actual: <typecheck/lint/test/red-team>
- Alcance autorizado: <una fase o un fix; nada más>

TAREA:
1. Revisar <entrada> contra <criterios>.
2. Emitir veredicto: aprobado / aprobado con cambios / rechazado.
3. Si hay cambios: listarlos por severidad, con archivo:línea y comportamiento esperado.
4. Definir el siguiente paso verificable (o decir "pausa").

RESTRICCIONES:
- MUST: una sola rama y un solo alcance.
- MUST: separar decisión de implementación; no pedir código en la misma pregunta que una decisión abierta.
- MUST: cada requisito debe ser comprobable (comando, test, archivo o comportamiento).
- MUST NOT: cerrar dudas ajenas ni reescribir el trabajo sin justificarlo.
- MUST NOT: abrir la fase siguiente sin evidencia del gate.

FORMATO:
- Veredicto en una línea.
- Hallazgos: severidad (Alta/Media/Baja) + evidencia + corrección.
- Decisiones tomadas y dudas que siguen abiertas.
- Siguiente prompt para OpenCode, listo para copiar.

CRITERIOS DE ACEPTACIÓN: el prompt siguiente permite ejecutar sin ambigüedad y su resultado se puede verificar con el gate del proyecto.
INCERTIDUMBRE: si falta un dato de negocio, pregunta al dueño; no lo inventes.
```

### 3.2 OpenCode (implementador) → arquitecto

```text
Eres OpenCode, implementador del proyecto bot_dc. Trabajas en una rama, con TDD y evidencia.

CONTEXTO:
- Entrada que responde: <número>
- Rama: <nombre> desde <hash>
- Alcance: <una sola cosa>
- Archivos que tocarás: <rutas>

TAREA: <qué debe cambiar, con comportamiento esperado y casos borde>

RESTRICCIONES:
- MUST: prueba roja antes de producción; gate completo antes de merge.
- MUST: no afirmar "verde" sin comando y salida.
- MUST: documentar qué cambió, por qué, trade-offs, errores y dudas.
- MUST NOT: tocar fuera del alcance, cambiar esquema/seguridad/alcance sin decisión.
- MUST NOT: rellenar con texto genérico.

FORMATO DEL REPORTE:
1. Qué cambió (archivos y comportamiento).
2. Por qué así (alternativas descartadas).
3. Trade-offs y riesgos.
4. Verificación (tabla comando → resultado).
5. Dudas abiertas y qué debe revisar el arquitecto.
```

### 3.3 Brief creativo (contenido, diseño, eventos)

```text
ROL: <especialista real: redactor técnico, diseñador editorial, guionista...>
AUDIENCIA: <quién lee y qué sabe>
PROPÓSITO: <qué debe pensar, sentir o hacer después>
TONO: <3 adjetivos concretos, con un ejemplo de voz>
REFERENCIAS: <2-3 piezas que sí>
ANTI-REFERENCIAS: <2-3 piezas o clichés que no>
RESTRICCIONES: <longitud, formato, datos obligatorios, claims prohibidos>
ENTREGABLE: 3 direcciones distintas + recomendación razonada + pieza final.
CRITERIO: cada dirección debe poder explicarse en una frase y sonar como la escribiría un especialista del sector, no como un asistente genérico.
PROHIBIDO: aperturas genéricas, adjetivos vacíos, listas simétricas, "en el mundo actual", "es importante destacar", "revolucionario", "robusto", "sinergia", resumen redundante.
```

---

## 4. Anti-"AI slop" (entregables que no parezcan de otra IA)

### Señales de slop
- Apertura genérica o motivacional que no dice nada.
- Adjetivos sin evidencia: "robusto", "innovador", "potente", "sinergia".
- Listas simétricas de tres puntos que podrían pertenecer a cualquier proyecto.
- Repetir la pregunta antes de responder; resumen que repite el cuerpo.
- Promesas sin mecanismo: "mejora la eficiencia" sin decir cómo ni cuánto.
- Exceso de negritas, encabezados y emojis para tapar falta de contenido.
- Tono neutral hasta desaparecer: no hay postura, no hay trade-off, no hay decisión.

### Reglas de escritura
1. **Concreción primero.** Nombres, cifras, fechas, archivos, comandos, versiones. Si no puedes ser concreto, di por qué.
2. **Una postura.** Recomienda una opción y explica el costo de las otras. No promedies.
3. **Especialista, no generalista.** Usa el vocabulario real del dominio: `deferReply`, webhook de canal, `interaction.user.id`, memoria de escena, `PRAGMA journal_mode = WAL`, adaptador de LLM.
4. **Ritmo humano.** Varía la longitud de las frases. No todas las secciones necesitan tres bullets.
5. **Muestra, no declares.** "El lease se reclama con `UPDATE ... WHERE bloqueado_hasta <= ?`" en vez de "la solución es robusta".
6. **Elimina el relleno.** Si una frase se puede borrar sin perder información, se borra.
7. **Cierra con lo que sigue.** Decisión, riesgo o pregunta. No con "en conclusión".

### Prueba rápida anti-slop
- ¿Esta frase podría estar en el README de cualquier proyecto? → bórrala o hazla específica.
- ¿Estoy afirmando algo que no verifiqué? → cítalo o márcalo como supuesto.
- ¿Un experto del sector se reiría de este adjetivo? → quítalo.
- ¿El texto dice algo que solo este proyecto podría decir? → si no, reescríbelo.

---

## 5. Antipatrones de prompt

| Antipatrón | Por qué falla | Corrección |
|---|---|---|
| "Hazlo bonito" / "mejora esto" | No hay criterio ni alcance | Define audiencia, referencia, restricción y qué se verifica |
| Mega-prompt con 10 objetivos | El modelo reparte atención y nada queda bien | Una tarea por prompt; encadena |
| Mezclar decisión abierta + ejecución | El agente decide por ti y luego hay que rehacer | Primero pregunta/decide; luego implementa |
| "Sé creativo" sin brief | Produce el promedio de internet | Da audiencia, propósito, referencias y anti-referencias |
| Ocultar el porqué | La regla se aplica mal en casos no previstos | Explica la motivación |
| MAYÚSCULAS y amenazas | Sobre-dispara el comportamiento en modelos actuales | Instrucción normal y específica |
| Pedir razonamiento paso a paso siempre | Gasta tokens y puede empeorar tareas simples | Pide pensar solo cuando aporta |
| No definir "hecho" | Es imposible aceptar o rechazar | Criterios observables + comando de verificación |
| Ejemplos que contradicen la regla | El modelo copia el ejemplo, no la regla | Revisa que cada ejemplo sea ejemplar |

---

## 6. Checklist antes de enviar un prompt

- [ ] ¿El objetivo es un resultado observable, no un tema?
- [ ] ¿Incluí contexto verificado (archivos, versión, estado)?
- [ ] ¿Separé MUST / SHOULD / MUST NOT?
- [ ] ¿Definí formato, longitud e idioma?
- [ ] ¿Añadí un ejemplo o anti-ejemplo si el estilo importa?
- [ ] ¿Permití preguntar o decir "no sé"?
- [ ] ¿Es una sola tarea, rama o fase?
- [ ] ¿Los criterios de aceptación se pueden comprobar?
- [ ] ¿Quité toda frase que no cambia la respuesta?

---

## 7. Evaluación

Un prompt se evalúa contra su criterio, no contra la sensación de que "suena bien":

1. ¿El resultado cumple todos los criterios de aceptación?
2. ¿Se obtuvo en un intento o hicieron falta aclaraciones?
3. ¿El formato se mantiene entre ejecuciones?
4. ¿El agente inventó datos, archivos o comandos?
5. ¿El texto final resiste la prueba anti-slop de §4?

Si falla, cambia **una** variable (claridad, ejemplo, formato, contexto) y vuelve a probar. Documenta la mejora en la bitácora si el cambio es relevante para el proyecto.

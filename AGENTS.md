# AGENTS.md — Reglas de trabajo del proyecto (Bot de Rol · Discord)

> Archivo **vivo**: se actualiza cuando cambia una regla, se descubre un error repetible o se cierra una fase.
> Última actualización: 2026-12-14 (metodología ODD integral en planning, integraciones, features y subagentes, rama `chore/reglas-odd`).

## 1. Comunicación, alcance y ODD

- `token-efficiency` por defecto: respuestas al grano, tablas y listas, sin relleno.
- **La brevedad aplica a la respuesta, no al prompt.** Un prompt ambiguo cuesta más tokens que uno claro. Nunca recortar contexto, criterios o restricciones para "ahorrar".
- Un prompt = una rama = un alcance = una fase. Si el alcance crece, se abre otro ticket.
- Nunca sacrificar precisión técnica ni seguridad por brevedad.
- Prohibido afirmar "verde", "corregido" o "listo" sin el comando y su salida real.

### 1.1 Metodología ODD — Outcome-Driven Development (integral)

Todo planning, integración, feature y delegación a subagentes se rige por **resultados observables (Outcomes)**, no por listas de archivos o tareas técnicas (Outputs). Ver guía completa en `kb/wiki/metodologia-odd.md`.

1. **Outcome primero:** antes de diseñar o escribir código, definir explícitamente: **Outcome observable** (qué cambia para el jugador, staff o sistema), **Hipótesis / Porqué**, **Señal verificable** (comando, test o comportamiento medible en Discord) y **Anti-outcomes** (qué sería un fracaso aunque el código compile).
2. **Integraciones y features guiadas por Outcome:** cada integración externa (Discord API, YAML/Zod, `node:sqlite`, Gemini/OpenRouter, Tupperbox, UnbelievaBoat, Zira, bot de tickets) debe justificar el Outcome que habilita, declarar su fallback ante fallo y verificarse por comportamiento observable en TDD.
3. **Protocolo ODD para orquestador y subagentes (incluyendo OpenCode y subagentes internos):**
   - **Brief obligatorio:** toda delegación incluye `Outcome esperado`, `Alcance permitido`, `Restricciones / Anti-outcomes` y `Evidencia verificable requerida`.
   - **Separación de roles:** subagentes lectores/auditores no editan código; subagentes implementadores no cierran decisiones de arquitectura o negocio abiertas.
   - **Aceptación por evidencia:** el orquestador solo da por válido el trabajo de un subagente si su reporte demuestra el Outcome con evidencia literal y no dispara ningún anti-outcome.
   - **Parada por desviación:** si el subagente detecta que el plan no alcanza el Outcome o requiere cambiar arquitectura/seguridad, se detiene y devuelve evidencia al orquestador sin improvisar.

## 2. Stack cerrado

| Capa | Tecnología | Versión fijada |
|---|---|---|
| Runtime | Node.js | 24 (mínimo `>=24`) |
| Lenguaje | TypeScript | 7.0.2 |
| Discord | `discord.js` | 14.28.1 |
| Base de datos | `node:sqlite` nativo (WAL, `STRICT`, 1 conexión por proceso) | incluido en Node 24 |
| Config | YAML (`yaml` 2.9.1) + Zod (`zod` 4.6.7) | fijado en `M1` |
| Tests | Vitest | 5.1.2 |
| Lint/format | Biome | 2.6.11 |
| Ejecución TS | tsx | 4.23.16 |
| Entorno | dotenv | 18.0.10 |

- **Prohibido** proponer o introducir un stack alternativo (Python u otro lenguaje, ORM pesado o runner de tests ajeno a Vitest). El stack está cerrado por la decisión `D-01`.
- **Prohibido** añadir dependencias fuera de este stack sin aprobación explícita del dueño y sin justificar el coste (mantenimiento, tamaño, superficie de ataque).
- Versiones **exactas** (sin `^` ni `~`) en `package.json` para todo lo que se instale.
- Intents en `M0`: solo `Guilds`. `MessageContent` y `GuildMembers` requieren justificación escrita y aprobación.

## 3. Código legible para humanos + 3 sub-tests obligatorios

Antes de dar por válido cualquier módulo, debe superar:

### Sub-test 1 — Funcionalidad y casos borde
- Comportamiento observable: comando responde, personaje se crea, memoria se guarda, webhook publica.
- Casos borde reales: mensajes vacíos, emojis/acentos, ráfagas, usuario sin permisos, personaje inexistente, caída del LLM, interacción que no es comando, timeout de 3 s de Discord.

### Sub-test 2 — Seguridad, secretos y aislamiento
- Token de Discord fuera del código y de los logs.
- Aislamiento por usuario/canal/personaje: un usuario no lee la memoria de otro.
- La memoria privada nunca se mezcla en una salida pública por webhook.
- Anti-prompt-injection: el personaje no revela su system prompt ni cambia de rol por orden del usuario; los datos del usuario viajan delimitados en `user`, nunca en `system`.
- Permisos mínimos del bot; `Administrator` prohibido.

### Sub-test 3 — Auditoría de legibilidad humana (SOLID + Clean Code)
1. ¿Se entiende en menos de 2 minutos, de arriba hacia abajo?
2. ¿Los nombres dicen lo que hacen y pertenecen al dominio? Prohibido `x`, `tmp`, `data2`, `proc`.
3. ¿Funciones **≤ 25 líneas**, una sola responsabilidad, **≤ 3 parámetros** (o un objeto de opciones tipado), anidación **≤ 3**?
4. ¿Respeta SOLID? Una clase/módulo con una razón para cambiar; dependencias hacia interfaces, no hacia implementaciones.
5. ¿Cero `any` explícito o implícito? Tipos del dominio, no `unknown` perezoso.
6. ¿Es eficiente? Sin llamadas redundantes al LLM, sin consultas N+1, sin bucles de espera.
7. ¿Se puede simplificar? KISS y YAGNI: si una abstracción no se necesita hoy, se elimina.

### Estilo obligatorio

- **Cero emojis** en código, logs, mensajes de commit, nombres de rama y salida de CLI. La decoración con emojis y tipografías Unicode solo existe en la configuración de Discord (`config/servidor.yaml`, `M1+`).
- **Tipografía oficial de Discord (`M1+`):** las categorías usan **Fraktur** (`· 💎 𝔪𝔢𝔯𝔠𝔞𝔡𝔬 ·`), los canales usan **Small Caps** (`│·💰·ᴇᴄᴏɴᴏᴍɪᴀ`) y los roles usan **Serif Bold** (`𝐒𝐭𝐚𝐟𝐟`). Todo código que resuelva roles o nombres desde Discord debe normalizar con `NFKD` (`normalizarClaveSemantica`) para no acoplarse al estilo visual.
- **Comentarios solo para explicar el porqué**, nunca el qué. Si el código necesita un comentario para explicar qué hace, se renombra o se reescribe.
- Prohibido `console.log` en `src/`: se usa el logger estructurado.
- Sin código muerto, sin `TODO` sin ticket asociado, sin abstracciones prematuras.
- Documentación de decisiones en español; API de librerías en inglés.

### UI/UX (aplicable desde `M7`)

- Nada de plantillas genéricas ni "dashboard de admin" por defecto: tipografía, jerarquía, espaciado, paleta y estados (vacío, carga, error, sin permisos) se justifican con un brief.
- Accesibilidad obligatoria: contraste, foco visible, navegación por teclado, textos alternativos.
- Antes de construir UI se lee la skill `design-taste-frontend` y se documenta la dirección visual elegida con referencias y anti-referencias.

## 4. Skills del proyecto (`.agents/skills/`)

Skills activas (19):

| Skill | Uso |
|---|---|
| `clean-code` | Auditoría de legibilidad y SOLID antes de commit |
| `prompt-craft` | Redactar o revisar prompts y briefs |
| `error-memory-guard` | Registrar cada error repetible en `kb/wiki/errores-conocidos.md` |
| `replay-learnings` | Cargar aprendizajes al iniciar una fase |
| `llm-security` | OWASP LLM Top 10 en el motor de rol (`M3+`) |
| `owasp-audit` | Auditoría de código antes de merge |
| `secrets-audit` | Búsqueda de secretos y postura de gestión |
| `sqlite-best-practices` | Esquema, PRAGMAs y consultas (`M4`) |
| `grilling` | Interrogar planes y decisiones con el dueño |
| `handoff` | Traspasar trabajo entre sesiones y agentes |
| `to-spec` | Convertir una conversación en especificación |
| `to-tickets` | Dividir un plan en tickets con dependencias |
| `implement` | Ejecutar un ticket con TDD |
| `typescript-vitest-biome` | Stack TS 7 + Vitest 5 + Biome 2 |
| `discordjs-bot-patterns` | Patrones de `discord.js` 14.28.1 |
| `yaml-zod-config` | Validación de YAML de personajes y servidor |
| `roleplay-llm-prompting` | Prompting defensivo de roleplay y red-team |
| `api-audit` | Reservada para `M5`/`M7` (webhooks y API del panel) |
| `design-taste-frontend` | Reservada para `M7` (panel web) |

- **Prioridad:** primero las skills de proceso instaladas (`grilling`, `to-spec`, `to-tickets`, `implement`, `handoff`) junto con disciplina TDD (test rojo antes de código) y verificación literal antes de cerrar; luego las de dominio (`clean-code`, `llm-security`, `sqlite-best-practices`, `secrets-audit`).
- **Transversal:** `prompt-craft` aplica siempre que se redacte un prompt.
- Al iniciar fase o ticket: `replay-learnings` y `error-memory-guard`.
- `api-audit` y `design-taste-frontend` permanecen instaladas pero **no se usan antes de `M5`/`M7`**.

## 5. Memoria obligatoria (`kb/` y `tickets/`)

- **Al iniciar cualquier sesión:** leer `kb/wiki/INDEX.md`, `kb/wiki/errores-conocidos.md`, el `output/` más reciente y este archivo.
- **Durante y al cerrar cada fase:**
  1. Registrar ideas, pruebas o errores en `kb/raw/YYYY-MM-DD-tema.md`.
  2. Promover conocimiento validado a `kb/wiki/tema.md` (actualizando `INDEX.md`).
  3. Registrar el entregable en `kb/output/YYYY-MM-DD-sesion-mX.md`.
- **Todo error repetible va a `kb/wiki/errores-conocidos.md`** con: qué pasó, causa raíz y regla para no repetirlo.

## 6. Flujo Git (ramas obligatorias)

- **Prohibido trabajar o mergear directamente en `main`.**
- Ramas:
  - Feature/fase: `feature/mX-tema` (ej. `feature/m0-fundacion`, `feature/m2-personajes`)
  - Bug: `fix/tema`
  - Mantenimiento, auditoría o documentación: `chore/tema`
- **Antes de editar:** `git branch --show-current`. Si es `main`, crear la rama primero.
- **Gate para merge a `main`:**
  1. `npm run typecheck && npm run lint && npm test` en verde, con salida real pegada.
  2. Tests funcionales, de seguridad y de legibilidad al 100 %.
  3. Documentación de `kb/` actualizada.
  4. **Auditoría pre-merge** (Fase D del handoff) sin hallazgos Críticos ni Altos.
  5. `git checkout main && git merge --no-ff <rama>` y push.
- **Excepción:** documentación pura (`*.md`, `kb/`, `tickets/`) puede ir directa a `main` solo si el dueño lo autoriza en ese turno.
- Commits sin emojis, en español, con prefijo convencional (`feat:`, `fix:`, `docs:`, `chore:`, `test:`).

## 7. Prompting de élite (obligatorio para todo agente)

> Fuente: guía oficial de Anthropic — `platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices`, `claude.com/blog/best-practices-for-prompt-engineering` y `platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview`.

Un prompt es un **brief verificable**, no una frase. Si un colega con poco contexto no podría ejecutarlo, el modelo tampoco.

### 7.1 Las 10 leyes
1. **Criterio de éxito primero:** define el resultado observable y cómo se verifica.
2. **Claro y directo:** verbo de acción al inicio; di qué quieres ver, no de qué tema hablar.
3. **Contexto y motivación:** explica el *porqué* de cada regla.
4. **Especificidad:** audiencia, alcance, archivos, versión, datos, restricciones, longitud y formato.
5. **Ejemplos cuando el estilo importa:** un ejemplo relevante y un anti-ejemplo.
6. **Estructura sin ruido:** rol, contexto, tarea, restricciones, formato y criterios.
7. **Rol con moderación:** una frase de rol enfoca; un personaje exagerado caricaturiza.
8. **Permiso para la incertidumbre:** "si falta un dato que cambia la respuesta, pregúntalo o márcalo como supuesto".
9. **Formato y longitud explícitos.**
10. **Itera y evalúa:** cambia una variable a la vez; no añadas técnicas que no resuelven un problema real.

### 7.2 Plantilla mínima
```text
ROL: <quién eres y qué perspectiva aportas, en una frase>
CONTEXTO: <proyecto, estado, archivos, versión, restricciones reales>
OBJETIVO: <resultado observable>
ENTREGABLE: <archivo, diff, informe, decisión>
RESTRICCIONES: MUST / SHOULD / MUST NOT
FORMATO: <estructura, longitud, idioma, tono>
CRITERIOS DE ACEPTACIÓN: <cómo se verifica, con comandos o evidencia>
INCERTIDUMBRE: si falta un dato que cambia la respuesta, pregúntalo o márcalo como supuesto.
EJEMPLO (si aplica): <entrada → salida esperada; y un anti-ejemplo>
```

### 7.3 Reglas para el agente implementador
- Leer `AGENTS.md`, `kb/wiki/errores-conocidos.md` y el último `output/` antes de escribir una línea.
- Reformular en 3 líneas el objetivo y los criterios de aceptación antes de tocar código.
- Si falta un dato que cambia arquitectura, seguridad, alcance o negocio: **preguntar**. Si es un bug claro: prueba roja, corregir y documentar.
- Reportar en orden: qué cambió, por qué así, alternativas descartadas, trade-offs, verificación y dudas abiertas.
- Citar rutas y líneas; no inventar APIs, archivos ni resultados.

### 7.4 Creatividad sin "AI slop"
1. Brief creativo obligatorio: audiencia, propósito, tono, 2–3 referencias que sí, 2–3 que no, restricciones y criterio.
2. Pedir 3 direcciones distintas y elegir una con razones.
3. Prohibido: aperturas genéricas ("en el mundo actual"), adjetivos vacíos ("robusto", "innovador", "sinergia"), listas simétricas que servirían para cualquier proyecto, repetir la pregunta y exceso de negritas para tapar falta de contenido.
4. Exigir nombres, cifras, fechas, archivos, comandos, ejemplos, una postura y sus trade-offs.
5. Prueba anti-slop: ¿la frase dice algo que solo este proyecto podría decir? Si no, reescribir.

### 7.5 Antipatrones prohibidos
- "Hazlo bonito" / "mejora esto" / "sé creativo" sin brief ni criterio.
- Mega-prompt con diez objetivos y sin prioridad.
- Mezclar decisiones abiertas con ejecución.
- Ocultar el porqué de una regla.
- Usar MAYÚSCULAS y amenazas para "forzar" comportamiento.
- No definir "hecho" ni el comando que lo verifica.

### 7.6 Checklist antes de enviar un prompt
- [ ] ¿El objetivo es un resultado observable?
- [ ] ¿Incluí contexto verificado (archivos, versión, estado)?
- [ ] ¿Separé `MUST` / `SHOULD` / `MUST NOT`?
- [ ] ¿Definí formato, longitud e idioma?
- [ ] ¿Añadí ejemplo o anti-ejemplo si el estilo importa?
- [ ] ¿Permití preguntar o decir "no sé"?
- [ ] ¿Es una sola tarea, rama o fase?
- [ ] ¿Los criterios se pueden comprobar?
- [ ] ¿Quité toda frase que no cambia la respuesta?

## 8. Seguridad (no negociable)

- **Secretos:** solo en `.env` o gestor del hosting. `.env` en `.gitignore`. Rotar si se exponen.
- **Permisos del bot:** mínimos; documentar cada uno. `Administrator` prohibido.
- **Datos de usuarios:** no se registran en logs; la memoria es por usuario y se puede borrar.
- **Prompt injection:** system prompt inmutable, datos del usuario delimitados, salida filtrada, sin secretos en el contexto del personaje.
- **SQL:** siempre parametrizado; nunca concatenar texto del usuario.
- **Dependencias:** versiones fijadas; `npm audit` antes de merge.
- **Historial Git:** contiene PII en un commit antiguo (`d3cf615`). No se publica el repositorio hasta limpiar el historial (decisión `D-18`).

## 9. Cierre documental obligatorio (Definition of Done)

Ningún cambio está terminado si falta:

1. Entrada en `kb/raw/` del trabajo realizado.
2. Entregable en `kb/output/` con evidencia de tests y comparación explícita **Outcome prometido vs Outcome verificado**.
3. `kb/wiki/` actualizado si cambió una regla o se validó conocimiento nuevo.
4. `kb/wiki/errores-conocidos.md` actualizado si hubo un error repetible.
5. Ticket movido a `tickets/done/` con rama, commit, tests y evidencia del Outcome alcanzado.
6. `AGENTS.md` actualizado si cambió una regla del proyecto.

## 10. Comandos del proyecto

Se fijan en `M0` y viven en `package.json`:

| Comando | Qué hace |
|---|---|
| `npm run dev` | Ejecuta el bot con `tsx watch` |
| `npm start` | Ejecuta el bot sin watch |
| `npm run deploy:commands` | Registra los comandos slash contra Discord |
| `npm run server:snapshot` | Captura snapshot JSON del servidor en `datos/snapshots/` |
| `npm run server:dry-run` | Simula los cambios de `config/servidor.yaml` sin mutar |
| `npm run server:apply` | Aplica `config/servidor.yaml` con snapshots antes/despues |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest en modo `run` |
| `npm run lint` | `biome check .` |
| `npm run format` | `biome format --write .` |

**Gate antes de merge:** `npm run typecheck && npm run lint && npm test`.

## 11. Restricciones de alcance para OpenCode

- **Una rama por tarea.** Prohibido mezclar fases en una misma rama.
- **Prohibido** crear archivos fuera del alcance declarado del ticket. Si un cambio lo requiere, se pregunta primero.
- **Prohibido** instalar dependencias nuevas sin aprobación.
- **Prohibido** tocar `main`, el historial de commits (rebase/amend de commits ya publicados) o el remoto sin autorización.
- **Prohibido** inventar resultados de pruebas, smoke tests o salidas de comandos.
- Si una instrucción del dueño contradice este archivo, **gana la instrucción del dueño**, y este archivo se actualiza en el mismo cambio.

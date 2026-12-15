# Guía de configuración — AutoMod, Carl-bot y Tickets.bot (`M1.5`)

> **Principio ODD:** Cada bot cubre una sola responsabilidad con permisos mínimos (`Administrator` prohibido) y canaliza sus registros en `│·📋·ʟᴏɢꜱ`.

---

## 1. AutoMod nativo de Discord (gratis, instantáneo, cero bots extra)

Actívalo antes que cualquier bot externo en **Ajustes del servidor → AutoMod**:

1. **Bloqueo de spam de menciones:**
   - Límite: `5` menciones únicas por mensaje.
   - Acciones: **Bloquear mensaje** + **Enviar alerta** → canal `│·📋·ʟᴏɢꜱ`.
   - Excepciones de rol: `𝐒𝐭𝐚𝐟𝐟`, `𝐁𝐨𝐭𝐬`.
2. **Bloqueo de enlaces sospechosos / invitaciones externas:**
   - Crear regla **Palabras clave personalizadas** con patrones como `*discord.gg/*` y `*discord.com/invite/*` (si no quieres spam de otros servidores).
   - Acciones: **Bloquear mensaje** + **Enviar alerta** → `│·📋·ʟᴏɢꜱ`.
   - Excepciones de rol: `𝐒𝐭𝐚𝐟𝐟`.
3. **Filtro de spam de mensajes repetidos:**
   - Activar regla nativa **Bloquear contenido de spam**.
   - Acciones: **Bloquear mensaje** + **Enviar alerta** → `│·📋·ʟᴏɢꜱ`.

---

## 2. Carl-bot (Logs detallados, Bienvenidas y Moderación)

### A. Invitación y permisos mínimos
- Invitar desde `https://carl.gg` desmarcando `Administrator`.
- Permisos necesarios: `View Channels`, `Send Messages`, `Embed Links`, `Attach Files`, `Manage Messages`, `Kick Members`, `Ban Members`, `Moderate Members` (timeout), `Read Message History`, `View Audit Log`, `Manage Roles` (solo si necesitas mute por rol; con timeout nativo ni siquiera hace falta).
- En **Ajustes del servidor → Roles**, asigna el rol de Carl-bot debajo de `𝐒𝐭𝐚𝐟𝐟` y por encima de `𝐌𝐢𝐞𝐦𝐛𝐫𝐨` (y también añade al bot el rol visual `𝐁𝐨𝐭𝐬` si quieres agruparlo en la barra lateral).

### B. Configuración en el dashboard (`carl.gg`)
1. **Logging:**
   - Canal de logs generales: `│·📋·ʟᴏɢꜱ`.
   - Activar: *Message deleted*, *Message edited*, *Member joined*, *Member left*, *Member banned/unbanned*, *Role updates*, *Channel updates*.
   - **Ignorar canales de Tupperbox en borrados masivos** (opcional): Tupperbox borra el mensaje original del jugador al reemplazarlo por el webhook; si genera ruido en `│·📋·ʟᴏɢꜱ`, activa en Carl-bot **"Ignore webhook/bot triggers"** o excluye temporalmente mensajes que empiezan con prefijos de tupper.
2. **Feeds / Welcome:**
   - Canal de bienvenida: `│·📜·ʙɪᴇɴᴠᴇɴɪᴅᴀ`.
   - Mensaje sobrio sin tarjetas recargadas:
     `{user.mention} cruzó el umbral. Revisa <#ID_REGLAS> y elige tus roles en <#ID_AUTOROLES>.`
3. **Moderation & Automod:**
   - Usar comandos `/warn`, `/timeout`, `/kick`, `/ban` con log automático a `│·📋·ʟᴏɢꜱ`.
   - Desactivar **Reaction Roles** en Carl-bot (para no duplicar con **Zira**).

---

## 3. Tickets (`tickets.bot`) — Soporte y verificación `+18`

### A. Invitación y permisos mínimos
- Invitar desde `https://ticketsbot.net` (o `https://tickets.bot`).
- Permisos mínimos requeridos: `View Channels`, `Send Messages`, `Embed Links`, `Attach Files`, `Read Message History`, `Manage Channels`, `Manage Roles` (o `Manage Permissions` sobre la categoría de tickets). **Sin `Administrator`.**
- Coloca su rol por debajo de `𝐒𝐭𝐚𝐟𝐟`.

### B. Configuración de los 3 paneles gratuitos en el dashboard
- **Categoría destino donde se abren tickets:** `· 🎫 𝔱𝔦𝔠𝔨𝔢𝔱𝔰 ·`
- **Rol de soporte:** `𝐒𝐭𝐚𝐟𝐟`
- **Canal de transcripciones / logs:** `│·📋·ʟᴏɢꜱ`
- **Canal donde publicar el panel principal:** `│·🎫·ꜱᴏᴘᴏʀᴛᴇ`

Crea **1 panel con 3 botones** (aprovecha el límite de 3 paneles gratuitos dejando 2 libres para el futuro):

| Botón | Formulario breve (Modal) | Quién atiende |
|---|---|---|
| **Soporte / Reporte** | 1) Motivo del ticket. 2) Usuario/canal implicado (si aplica). | `𝐒𝐭𝐚𝐟𝐟` |
| **Verificación (+18)** | 1) Confirmas ser mayor de 18 años (`Sí/No`). 2) Edad aproximada o antigüedad en rol (texto breve). *Aviso: nunca adjuntar fotos de DNI.* | `𝐒𝐭𝐚𝐟𝐟` revisa antigüedad de cuenta (>= 30 días recomendado) y asigna rol `𝐕𝐞𝐫𝐢𝐟𝐢𝐜𝐚𝐝𝐨` manualmente o con `/addrole`. |
| **Duda de Ficha / Rol** | 1) Nombre de tu personaje o duda concreta. | `𝐒𝐭𝐚𝐟𝐟` |

### C. Verificación de cierre (ODD)
- Abrir 1 ticket de prueba en `│·🎫·ꜱᴏᴘᴏʀᴛᴇ` → comprobar que el canal nuevo aparece dentro de `· 🎫 𝔱𝔦𝔠𝔨𝔢𝔱𝔰 ·` invisible para `𝐌𝐢𝐞𝐦𝐛𝐫𝐨` → reclamarlo como `𝐒𝐭𝐚𝐟𝐟` → cerrarlo y confirmar que la transcripción llega a `│·📋·ʟᴏɢꜱ`.

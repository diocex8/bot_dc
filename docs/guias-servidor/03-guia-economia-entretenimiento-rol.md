# Guía de configuración — UnbelievaBoat, Nekotina, Zira y Tupperbox (`M1.5`)

> **Principio ODD:** Un bot por función. UnbelievaBoat lleva toda la economía; Nekotina aporta interacción social y minijuegos **con su economía desactivada** para no confundir monedas ni tiendas.

---

## 1. UnbelievaBoat (Economía oficial y Juegos)

### Canales permitidos
- Activo únicamente en: `│·💰·ᴇᴄᴏɴᴏᴍɪᴀ` y `│·🎲·ᴊᴜᴇɢᴏꜱ`.
- Ignorar resto de canales (sobre todo planos de rol IC y `· 🕯️ 𝔲𝔪𝔟𝔯𝔞𝔩 ·`).

### Configuración recomendada en `unbelievaboat.com`
1. **Moneda:** símbolo personalizado acorde a **Umbral Fracturado** (ej. `✦` o `⟁`, nombre *Esquirlas*).
2. **Fuentes de ingreso (balance inicial moderado para evitar inflación):**
   - `/work`: `40–90` Esquirlas, cooldown `1 hora`.
   - `/crime`: `120–240` Esquirlas (fallo `40 %`, multa `60–120`), cooldown `2 horas`.
   - `/slut`: desactivar o renombrar según preferencia del dueño.
   - Chat income (opcional): `3–8` por mensaje solo en `│·💬·ɢᴇɴᴇʀᴀʟ`, cooldown `60 s` (prohibido activarlo en canales de rol para no incentivar spam IC).
3. **Tienda (`Store`) inicial (ítems cosméticos y de rol, sin pay-to-win todavía):**
   - *Título de Rol personalizado* / *Cambio de color* (cuando definas colores permitidos).
   - *Pase de rumor / Anuncio en taberna* (el staff narra una pista o rumor de escena).
   - *(En fase futura post-`M4`, se conectará o diseñará la tienda de clases/stats del sistema RPG).*
4. **Permisos de canales en Discord:** en el panel de UnbelievaBoat → *Channel Settings*, deshabilitar comandos en todos los canales excepto `│·💰·ᴇᴄᴏɴᴏᴍɪᴀ`, `│·🎲·ᴊᴜᴇɢᴏꜱ` y `│·⚙️·ᴄᴏᴍᴀɴᴅᴏꜱ`.

---

## 2. Nekotina (Entretenimiento social, niveles y minijuegos — SIN economía duplicada)

### Invitación y permisos mínimos
- Invitar desde su sitio oficial **sin `Administrator`** (`View Channels`, `Send Messages`, `Embed Links`, `Attach Files`, `Read Message History`, `Use External Emojis`, `Add Reactions`).
- Asignarle rol `𝐁𝐨𝐭𝐬` (siempre por debajo de `𝐒𝐭𝐚𝐟𝐟`).

### Reglas clave para no chocar con UnbelievaBoat ni el rol
1. **Desactivar módulos duplicados:** en el panel/comandos de configuración de Nekotina:
   - **Desactivar economía de Nekotina** (o restringir los comandos de tienda/monedas de Nekotina en el servidor) para que la única moneda sea la de **UnbelievaBoat**.
   - **Desactivar bienvenidas y moderación/logs de Nekotina** (ya los cubren **AutoMod + Carl-bot**).
2. **Canales permitidos:** limitar la ejecución de comandos de Nekotina solo a `│·⚙️·ᴄᴏᴍᴀɴᴅᴏꜱ` y `│·🎲·ᴊᴜᴇɢᴏꜱ` (usando permisos de comandos en **Ajustes del servidor → Integraciones → Nekotina**).
3. **Qué sí activar:** acciones sociales (`/hug`, `/pat`, etc.), perfiles divertidos, pesca/mascotas o niveles sociales si quieres actividad comunitaria en `│·⚙️·ᴄᴏᴍᴀɴᴅᴏꜱ`.

---

## 3. Zira (Autoroles en `│·🧩·ᴀᴜᴛᴏʀᴏʟᴇꜱ`)

1. Publica los mensajes de categorías de roles en `│·🧩·ᴀᴜᴛᴏʀᴏʟᴇꜱ` (ej. *Pronombres*, *Avisos de Rol / Eventos*, *Plano favorito*).
2. Vincula el canal con `/channel #│·🧩·ᴀᴜᴛᴏʀᴏʟᴇꜱ` y añade pares emoji/botón → rol con Zira.
3. **Regla de seguridad obligatoria:**
   - Coloca el rol de Zira **por debajo** de `𝐒𝐭𝐚𝐟𝐟` y `𝐕𝐞𝐫𝐢𝐟𝐢𝐜𝐚𝐝𝐨`.
   - **Jamás** añadas `𝐒𝐭𝐚𝐟𝐟` ni `𝐕𝐞𝐫𝐢𝐟𝐢𝐜𝐚𝐝𝐨` en Zira. `𝐕𝐞𝐫𝐢𝐟𝐢𝐜𝐚𝐝𝐨` solo se otorga por ticket/staff.

---

## 4. Tupperbox (Personajes de jugadores)

1. Permisos necesarios en los planos de rol (`· 🗡️ 𝔭𝔩𝔞𝔫𝔬 · 𝔠𝔢𝔫𝔦𝔷𝔞 ·`, `· 🛰️ 𝔭𝔩𝔞𝔫𝔬 · 𝔫𝔢𝔵𝔬 ·`, `· 🩸 𝔞𝔟𝔦𝔰𝔪𝔬 ·`): `View Channel`, `Send Messages`, `Manage Webhooks`, `Manage Messages` (para borrar el texto original del jugador al convertirlo), `Embed Links`, `Attach Files`.
2. **Restricción recomendada:** en `│·📜·ʙɪᴇɴᴠᴇɴɪᴅᴀ`, `│·⚖️·ʀᴇɢʟᴀꜱ`, `│·📣·ᴀɴᴜɴᴄɪᴏꜱ`, `│·🎫·ꜱᴏᴘᴏʀᴛᴇ` y `· 🔒 𝔠𝔬𝔫𝔰𝔢𝔧𝔬 ·`, ejecuta `tul!cfg deny` (o niega permisos al rol de Tupperbox en esos canales) para que nadie escriba con tuppers en canales administrativos.
3. **Límite compartido de webhooks:** recuerda que Discord permite máximo **15 webhooks por canal**, compartidos entre Tupperbox y `NPR` (que solo usa 1 webhook por canal, `D-02`).

---
name: yaml-zod-config
description: "Validacion de configuracion YAML de bot_dc con Zod: fichas de personaje, estructura del servidor y variables de entorno. Usala al disenar esquemas, cargar YAML o convertir errores de validacion en mensajes utiles sin filtrar secretos."
---

# Configuracion YAML + Zod (bot_dc)

## 1. Principio

El YAML es la fuente de verdad de personajes y estructura del servidor; el codigo solo interpreta un esquema validado. Un YAML invalido no debe arrancar el bot ni publicar nada.

- Todo se valida en el borde con Zod.
- Los errores de validacion nombran el archivo, la ruta del campo y el problema; nunca el valor del secreto.
- Los esquemas viven junto al dominio, no dentro del comando que los usa.

## 2. Esquema de personaje (referencia)

```ts
import { z } from 'zod';

export const esquemaPersonaje = z.object({
  slug: z.string().regex(/^[a-z0-9-]{2,32}$/),
  nombre: z.string().min(1).max(80),
  descripcion: z.string().min(20).max(2000),
  voz: z.string().min(10).max(500),
  reglas: z.array(z.string().min(3).max(300)).max(20),
  ejemplos: z.array(z.object({ entrada: z.string(), salida: z.string() })).max(5).default([]),
  avatar: z.string().regex(/^[a-z0-9-]+\.(png|webp|jpg)$/),
  tupperNombre: z.string().min(1).max(80).optional(),
  activo: z.boolean().default(true),
});

export type Personaje = z.infer<typeof esquemaPersonaje>;
```

Reglas:
- `slug` estable: es la clave que usan los comandos.
- El nombre visible del webhook se valida aparte: 1-80 caracteres, sin `discord` ni `clyde`.
- `avatar` es un nombre de archivo relativo a `assets/personajes/`; la URL publica se construye con `ASSETS_BASE_URL`.
- Nada de rutas absolutas ni URLs externas en la ficha.

## 3. Carga de archivos

```ts
export function cargarPersonajes(contenido: unknown): readonly Personaje[] {
  const resultado = z.array(esquemaPersonaje).safeParse(contenido);
  if (!resultado.success) {
    throw new ErrorConfiguracion(formatearProblemas(resultado.error));
  }
  return resultado.data;
}
```

- `safeParse` siempre; `parse` solo cuando el stack trace no importa (scripts internos).
- Un archivo por personaje en `config/personajes/`, validados todos antes de registrar comandos.
- `strict()` en el objeto para detectar campos con typo en lugar de ignorarlos en silencio.
- Un `slug` duplicado es un error de arranque, no una advertencia.

## 4. Variables de entorno

```ts
export const esquemaEntorno = z.object({
  DISCORD_TOKEN: z.string().min(20),
  DISCORD_GUILD_ID: z.string().regex(/^\d{17,20}$/).optional(),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
});
```

- Acumular todos los problemas y lanzar una sola excepcion con la lista.
- **Nunca** incluir el valor de una variable en el mensaje de error: solo el nombre.
- `.env.example` contiene nombres y comentarios, nunca valores reales.

## 5. Formato de errores

```text
Configuracion invalida en config/personajes/lyra.yaml:
- nombre: debe tener entre 1 y 80 caracteres
- avatar: debe ser un archivo .png, .webp o .jpg
```

- Sin stack trace crudo hacia el usuario.
- Sin volcar el YAML completo en el log.
- Un error por linea, con la ruta del campo.

## 6. Checklist

- [ ] Esquema Zod junto al dominio, exportado.
- [ ] `safeParse` con mensaje accionable.
- [ ] Cero secretos en mensajes de error.
- [ ] `slug` unico verificado al cargar.
- [ ] Test con un YAML invalido representativo.

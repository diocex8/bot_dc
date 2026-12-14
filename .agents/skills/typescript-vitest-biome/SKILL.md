---
name: typescript-vitest-biome
description: "Estandar del stack de bot_dc: TypeScript 7.0.2 estricto, Vitest 5.1.2 y Biome 2.6.11 sobre Node 24. Usala al crear o revisar modulos, escribir tests, configurar el proyecto o depurar errores de tipos, lint o formato."
---

# TypeScript 7 + Vitest 5 + Biome 2 (bot_dc)

## 1. Configuracion del proyecto

`package.json` (ESM, versiones exactas):

```json
{
  "type": "module",
  "engines": { "node": ">=24" },
  "dependencies": {
    "discord.js": "14.28.1",
    "dotenv": "18.0.10",
    "tsx": "4.23.16",
    "zod": "<version exacta aprobada>"
  },
  "devDependencies": {
    "@biomejs/biome": "2.6.11",
    "@types/node": "<version exacta aprobada>",
    "typescript": "7.0.2",
    "vitest": "5.1.2"
  }
}
```

`tsconfig.json` minimo:

```json
{
  "compilerOptions": {
    "target": "ES2023",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "lib": ["ES2023"],
    "types": ["node"],
    "strict": true,
    "noEmit": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true
  },
  "include": ["src/**/*.ts", "tests/**/*.ts", "vitest.config.ts"]
}
```

`biome.json` correcto para Biome 2.6.11 (no incluir `*.md`: el lint de Markdown falla y no aporta):

```json
{
  "$schema": "https://biomejs.dev/schemas/2.6.11/schema.json",
  "files": { "includes": ["src/**", "tests/**", "vitest.config.ts", "package.json", "tsconfig.json"] },
  "formatter": { "enabled": true, "indentStyle": "space", "lineWidth": 100 },
  "linter": { "enabled": true, "rules": { "recommended": true } }
}
```

## 2. Reglas de TypeScript

- **Cero `any`.** Si el tipo es incierto, se valida en el borde con Zod o un type guard.
- Prohibido `as unknown as X` para maquillar el compilador.
- Prohibido `@ts-ignore`; si hace falta, `@ts-expect-error` con motivo escrito y ticket asociado.
- `readonly` en parametros y estructuras inmutables.
- Union types en lugar de booleanos multiples: `'debug' | 'info' | 'warn' | 'error'`, no cuatro flags.
- Errores propios con contexto: `class ErrorConfiguracion extends Error { readonly problemas: readonly string[] }`.
- `noUncheckedIndexedAccess` obliga a comprobar `array[0]`; no silenciar con `!` sin justificar.

## 3. Vitest

- Un archivo por modulo: `src/config.ts` -> `tests/config.test.ts`.
- Solo se prueba comportamiento observable, no detalles de implementacion.
- Mocks de `discord.js` con objetos minimos tipados, no con la libreria real conectada.
- Nunca llamar al LLM real en la suite; se mockea el adaptador.
- `vi.fn().mockResolvedValue(...)` y `expect(...).toHaveBeenCalledWith(...)`.
- Los tests de calidad (`tests/calidad/legibilidad.test.ts`) leen `src/` del disco y fallan si hay `console.log`, `any` explicito o emojis; el limite de 25 lineas por funcion se audita en Fase D con `clean-code`.
- Comando de la suite: `npm test` (equivale a `vitest run`). Un solo archivo: `npm test -- tests/config.test.ts`.

## 4. Biome

- `npm run lint` -> `biome check .`
- `npm run format` -> `biome format --write .`
- El formateador no decide la arquitectura: si Biome pide partir una funcion, se parte.
- No desactivar reglas con `// biome-ignore` salvo justificacion escrita.

## 5. Errores conocidos de este stack

| Sintoma | Causa | Solucion |
|---|---|---|
| `npm run lint` falla con errores en Markdown | `files.includes` con `*.md` | Quitar `*.md` del include |
| `Cannot find module 'node:sqlite'` | Node < 24 | Actualizar Node; no instalar shims |
| `ERR_REQUIRE_ESM` | Falta `"type": "module"` | Anadir `"type": "module"` |
| Tipos de `discord.js` no resuelven | `moduleResolution` distinto de `Bundler` | Usar `Bundler` |
| Vitest no encuentra tests | Include mal escrito | `include: ['tests/**/*.test.ts']` |

## 6. Checklist de cierre

- [ ] `npm run typecheck` sin errores.
- [ ] `npm run lint` sin errores ni warnings.
- [ ] `npm test` con todos los tests en verde.
- [ ] Sin `any`, sin `console.log`, sin emojis.

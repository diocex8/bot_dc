import type { Logger } from "../logger";

export function registrarFalloLogin(logger: Logger, error: unknown): void {
  logger.error("No se pudo iniciar sesión en Discord", {
    error: error instanceof Error ? error.message : "desconocido",
  });
  process.exitCode = 1;
}

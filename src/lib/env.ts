import "server-only";
import { z } from "zod";

const serverEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  APP_URL: z.url().default("http://localhost:3000"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | undefined;

/**
 * Lê e valida as variáveis de ambiente do servidor sob demanda.
 * A validação é lazy para que `next build` não exija variáveis de runtime.
 */
export function getServerEnv(): ServerEnv {
  if (cached) return cached;

  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const details = z.prettifyError(parsed.error);
    throw new Error(`Variáveis de ambiente inválidas:\n${details}`);
  }

  cached = parsed.data;
  return cached;
}

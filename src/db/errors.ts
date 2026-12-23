const PG_UNIQUE_VIOLATION = "23505";

type PgErrorLike = { code?: unknown; constraint_name?: unknown };

/** Percorre a cadeia de `cause` (Drizzle encapsula o erro do driver). */
function findPgError(error: unknown): PgErrorLike | undefined {
  let current: unknown = error;
  for (let depth = 0; current && depth < 5; depth++) {
    if (typeof current === "object" && "code" in current) {
      return current as PgErrorLike;
    }
    current = (current as { cause?: unknown }).cause;
  }
  return undefined;
}

/**
 * Retorna o nome da constraint violada quando o erro é de unicidade
 * (código 23505 do Postgres), ou `undefined` caso contrário.
 */
export function getUniqueViolationConstraint(error: unknown): string | undefined {
  const pgError = findPgError(error);
  if (pgError?.code !== PG_UNIQUE_VIOLATION) return undefined;
  return typeof pgError.constraint_name === "string"
    ? pgError.constraint_name
    : "";
}

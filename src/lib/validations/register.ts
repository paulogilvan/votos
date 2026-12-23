import { z } from "zod";
import { PLAN_IDS } from "@/lib/plans";
import {
  isReservedSlug,
  SLUG_MAX_LENGTH,
  SLUG_MIN_LENGTH,
  SLUG_PATTERN,
} from "@/lib/slug";

/** Converte string vazia (campo de formulário não preenchido) em undefined. */
const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(SLUG_MIN_LENGTH, `O slug deve ter ao menos ${SLUG_MIN_LENGTH} caracteres.`)
  .max(SLUG_MAX_LENGTH, `O slug deve ter no máximo ${SLUG_MAX_LENGTH} caracteres.`)
  .regex(SLUG_PATTERN, "Use apenas letras minúsculas, números e hífens.")
  .refine((slug) => !isReservedSlug(slug), "Este slug é reservado.");

export const registerSchema = z.object({
  name: z
    .string({ error: "Informe o nome do projeto." })
    .trim()
    .min(2, "O nome deve ter ao menos 2 caracteres.")
    .max(255, "O nome deve ter no máximo 255 caracteres."),
  slug: z.preprocess(emptyToUndefined, slugSchema.optional()),
  email: z
    .string({ error: "Informe o e-mail." })
    .trim()
    .toLowerCase()
    .pipe(z.email("E-mail inválido.").max(255, "E-mail muito longo.")),
  password: z
    .string({ error: "Informe a senha." })
    .min(8, "A senha deve ter ao menos 8 caracteres.")
    // bcrypt considera apenas os primeiros 72 bytes.
    .refine(
      (value) => new TextEncoder().encode(value).length <= 72,
      "A senha deve ter no máximo 72 bytes.",
    ),
  plan: z.enum(PLAN_IDS, { error: "Selecione um plano válido." }),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type RegisterField = keyof RegisterInput;
export type RegisterFieldErrors = Partial<Record<RegisterField, string[]>>;

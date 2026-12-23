import "server-only";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { getUniqueViolationConstraint } from "@/db/errors";
import { projects, type SubscriptionStatus } from "@/db/schema";
import { isReservedSlug, slugify, SLUG_MIN_LENGTH, withRandomSuffix } from "@/lib/slug";
import type { RegisterFieldErrors, RegisterInput } from "@/lib/validations/register";

const BCRYPT_ROUNDS = 12;
const MAX_SLUG_ATTEMPTS = 5;

/**
 * Sprint 1: o projeto nasce ativo para liberar o uso durante o desenvolvimento.
 * Na Sprint 6 passa a nascer `inactive` e é ativado pelo webhook do Stripe.
 */
const INITIAL_SUBSCRIPTION_STATUS: SubscriptionStatus = "active";

export type RegisteredProject = { id: string; slug: string; name: string };

export type RegisterProjectResult =
  | { ok: true; project: RegisteredProject }
  | { ok: false; fieldErrors: RegisterFieldErrors };

const EMAIL_TAKEN: RegisterFieldErrors = {
  email: ["Já existe um projeto cadastrado com este e-mail."],
};
const SLUG_TAKEN: RegisterFieldErrors = {
  slug: ["Este slug já está em uso. Escolha outro."],
};

async function isEmailTaken(email: string): Promise<boolean> {
  const [row] = await getDb()
    .select({ id: projects.id })
    .from(projects)
    .where(eq(projects.email, email))
    .limit(1);
  return Boolean(row);
}

export async function isSlugAvailable(slug: string): Promise<boolean> {
  if (isReservedSlug(slug)) return false;
  const [row] = await getDb()
    .select({ id: projects.id })
    .from(projects)
    .where(eq(projects.slug, slug))
    .limit(1);
  return !row;
}

/** Gera um slug livre a partir do nome, com sufixo numérico em caso de colisão. */
async function generateAvailableSlug(name: string): Promise<string> {
  const base = slugify(name);
  if (base.length >= SLUG_MIN_LENGTH && (await isSlugAvailable(base))) {
    return base;
  }

  for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
    const candidate = withRandomSuffix(base);
    if (await isSlugAvailable(candidate)) return candidate;
  }

  throw new Error("Não foi possível gerar um slug único para o projeto.");
}

/**
 * Cria um novo projeto (tenant). Espera dados já validados por `registerSchema`.
 * Conflitos de e-mail/slug são retornados como erros de campo.
 */
export async function registerProject(
  input: RegisterInput,
): Promise<RegisterProjectResult> {
  if (await isEmailTaken(input.email)) {
    return { ok: false, fieldErrors: EMAIL_TAKEN };
  }

  let slug: string;
  if (input.slug) {
    if (!(await isSlugAvailable(input.slug))) {
      return { ok: false, fieldErrors: SLUG_TAKEN };
    }
    slug = input.slug;
  } else {
    slug = await generateAvailableSlug(input.name);
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

  try {
    const [project] = await getDb()
      .insert(projects)
      .values({
        name: input.name,
        slug,
        email: input.email,
        passwordHash,
        subscriptionStatus: INITIAL_SUBSCRIPTION_STATUS,
      })
      .returning({ id: projects.id, slug: projects.slug, name: projects.name });

    return { ok: true, project };
  } catch (error) {
    // Corrida entre a verificação e o insert: a constraint única é a fonte da verdade.
    const constraint = getUniqueViolationConstraint(error);
    if (constraint === "projects_email_unique") {
      return { ok: false, fieldErrors: EMAIL_TAKEN };
    }
    if (constraint === "projects_slug_unique") {
      return { ok: false, fieldErrors: SLUG_TAKEN };
    }
    throw error;
  }
}

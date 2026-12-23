import { z } from "zod";
import { registerProject } from "@/services/projects";
import { registerSchema } from "@/lib/validations/register";

/**
 * POST /api/register
 * Cria um projeto (tenant). Na Sprint 6 passará a retornar a URL do Stripe Checkout.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Corpo da requisição inválido." }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      {
        error: "Dados inválidos.",
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      },
      { status: 422 },
    );
  }

  try {
    const result = await registerProject(parsed.data);
    if (!result.ok) {
      return Response.json(
        { error: "Conflito de dados.", fieldErrors: result.fieldErrors },
        { status: 409 },
      );
    }
    return Response.json({ project: result.project }, { status: 201 });
  } catch (error) {
    console.error("[api/register] falha ao registrar projeto", error);
    return Response.json(
      { error: "Não foi possível criar o projeto. Tente novamente." },
      { status: 500 },
    );
  }
}

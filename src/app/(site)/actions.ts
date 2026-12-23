"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { registerProject, type RegisteredProject } from "@/services/projects";
import {
  registerSchema,
  type RegisterFieldErrors,
} from "@/lib/validations/register";

export type RegisterFormValues = {
  name: string;
  slug: string;
  email: string;
  plan: string;
};

export type RegisterFormState =
  | { status: "idle" }
  | {
      status: "error";
      message: string;
      fieldErrors?: RegisterFieldErrors;
      values: RegisterFormValues;
    };

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function registerProjectAction(
  _prevState: RegisterFormState,
  formData: FormData,
): Promise<RegisterFormState> {
  const raw = {
    name: readString(formData, "name"),
    slug: readString(formData, "slug"),
    email: readString(formData, "email"),
    password: readString(formData, "password"),
    plan: readString(formData, "plan"),
  };
  // Valores devolvidos ao formulário em caso de erro (nunca a senha).
  const values: RegisterFormValues = {
    name: raw.name,
    slug: raw.slug,
    email: raw.email,
    plan: raw.plan,
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Revise os campos destacados.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
      values,
    };
  }

  let project: RegisteredProject;
  try {
    const result = await registerProject(parsed.data);
    if (!result.ok) {
      return {
        status: "error",
        message: "Revise os campos destacados.",
        fieldErrors: result.fieldErrors,
        values,
      };
    }
    project = result.project;
  } catch (error) {
    console.error("[registerProjectAction] falha ao registrar projeto", error);
    return {
      status: "error",
      message: "Não foi possível criar o projeto. Tente novamente.",
      values,
    };
  }

  // Fora do try/catch: redirect() lança uma exceção de controle do Next.
  redirect(`/${project.slug}`);
}

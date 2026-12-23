"use client";

import { useActionState, useId } from "react";
import { PLANS } from "@/lib/plans";
import type { RegisterField } from "@/lib/validations/register";
import { registerProjectAction, type RegisterFormState } from "../actions";

const initialState: RegisterFormState = { status: "idle" };

const inputClass =
  "w-full rounded-md border border-border bg-surface px-3 py-2.5 outline-none transition focus:border-foreground focus:ring-2 focus:ring-foreground/15 aria-invalid:border-red-500";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(
    registerProjectAction,
    initialState,
  );
  const formId = useId();

  const values = state.status === "error" ? state.values : undefined;
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;
  const selectedPlan = values?.plan || PLANS[0].id;

  const fieldProps = (field: RegisterField) => {
    const hasError = Boolean(fieldErrors?.[field]?.length);
    return {
      id: `${formId}-${field}`,
      name: field,
      "aria-invalid": hasError || undefined,
      "aria-describedby": hasError ? `${formId}-${field}-error` : undefined,
    };
  };

  const errorFor = (field: RegisterField) => {
    const messages = fieldErrors?.[field];
    if (!messages?.length) return null;
    return (
      <p id={`${formId}-${field}-error`} className="mt-1 text-xs text-red-600">
        {messages[0]}
      </p>
    );
  };

  return (
    <form action={formAction} noValidate className="space-y-4">
      {state.status === "error" && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
        >
          {state.message}
        </p>
      )}

      <div>
        <label htmlFor={`${formId}-name`} className="mb-1 block text-sm font-medium">
          Nome do projeto
        </label>
        <input
          {...fieldProps("name")}
          type="text"
          required
          maxLength={255}
          autoComplete="organization"
          placeholder="Minha Startup"
          defaultValue={values?.name}
          className={inputClass}
        />
        {errorFor("name")}
      </div>

      <div>
        <label htmlFor={`${formId}-slug`} className="mb-1 block text-sm font-medium">
          Endereço do board <span className="font-normal text-muted">(opcional)</span>
        </label>
        <div className="flex items-center gap-1">
          <span className="text-sm text-muted">/</span>
          <input
            {...fieldProps("slug")}
            type="text"
            maxLength={100}
            autoCapitalize="none"
            spellCheck={false}
            placeholder="minha-startup"
            defaultValue={values?.slug}
            className={inputClass}
          />
        </div>
        {errorFor("slug") ?? (
          <p className="mt-1 text-xs text-muted">
            Se deixado em branco, será gerado a partir do nome.
          </p>
        )}
      </div>

      <div>
        <label htmlFor={`${formId}-email`} className="mb-1 block text-sm font-medium">
          E-mail
        </label>
        <input
          {...fieldProps("email")}
          type="email"
          required
          autoComplete="email"
          placeholder="voce@empresa.com"
          defaultValue={values?.email}
          className={inputClass}
        />
        {errorFor("email")}
      </div>

      <div>
        <label
          htmlFor={`${formId}-password`}
          className="mb-1 block text-sm font-medium"
        >
          Senha
        </label>
        <input
          {...fieldProps("password")}
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className={inputClass}
        />
        {errorFor("password") ?? (
          <p className="mt-1 text-xs text-muted">Mínimo de 8 caracteres.</p>
        )}
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">Plano</legend>
        <div className="grid grid-cols-2 gap-3">
          {PLANS.map((plan) => (
            <label
              key={plan.id}
              className="relative flex cursor-pointer flex-col rounded-lg border border-border p-3 transition has-checked:border-foreground has-checked:ring-1 has-checked:ring-foreground"
            >
              <input
                type="radio"
                name="plan"
                value={plan.id}
                defaultChecked={selectedPlan === plan.id}
                className="sr-only"
              />
              <span className="text-sm font-medium">{plan.name}</span>
              <span className="text-lg font-semibold">
                {plan.price}
                <span className="text-xs font-normal text-muted">{plan.period}</span>
              </span>
              {plan.highlight && (
                <span className="mt-1 self-start rounded bg-marker px-1.5 text-xs font-medium text-marker-foreground">{plan.highlight}</span>
              )}
            </label>
          ))}
        </div>
        {errorFor("plan")}
      </fieldset>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-foreground px-4 py-3 font-semibold text-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Criando projeto..." : "Criar meu board"}
      </button>
    </form>
  );
}

export const PLAN_IDS = ["monthly", "yearly"] as const;
export type PlanId = (typeof PLAN_IDS)[number];

export type Plan = {
  id: PlanId;
  name: string;
  price: string;
  period: string;
  highlight?: string;
};

// Valores ilustrativos. Os preços reais virão do Stripe (Sprint 6).
export const PLANS: readonly Plan[] = [
  { id: "monthly", name: "Mensal", price: "R$ 29", period: "/mês" },
  {
    id: "yearly",
    name: "Anual",
    price: "R$ 290",
    period: "/ano",
    highlight: "2 meses grátis",
  },
];

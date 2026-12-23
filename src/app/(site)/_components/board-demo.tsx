"use client";

import { useState } from "react";

type DemoStatus = "approved" | "in_progress" | "done";

type DemoItem = {
  id: number;
  title: string;
  votes: number;
  status?: DemoStatus;
};

const STATUS_LABEL: Record<DemoStatus, string> = {
  approved: "Aprovado",
  in_progress: "Em progresso",
  done: "Feito",
};

const STATUS_DOT: Record<DemoStatus, string> = {
  approved: "bg-[#3d5afe]",
  in_progress: "bg-[#b45309]",
  done: "bg-[#15803d]",
};

const INITIAL_ITEMS: DemoItem[] = [
  { id: 1, title: "Exportar relatórios em CSV", votes: 42 },
  { id: 2, title: "Integração com o Slack", votes: 40, status: "in_progress" },
  { id: 3, title: "Modo escuro", votes: 39, status: "approved" },
  { id: 4, title: "App para Android", votes: 21 },
  { id: 5, title: "Login com Google", votes: 17, status: "done" },
];

const ROW_HEIGHT = 68;

/** Mini board interativo: votar reordena a lista, como no produto real. */
export function BoardDemo() {
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [voted, setVoted] = useState<ReadonlySet<number>>(new Set());

  const ranked = [...items].sort((a, b) => b.votes - a.votes || a.id - b.id);

  function toggleVote(id: number) {
    const hasVoted = voted.has(id);
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, votes: item.votes + (hasVoted ? -1 : 1) } : item,
      ),
    );
    setVoted((current) => {
      const next = new Set(current);
      if (hasVoted) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <figure className="rounded-xl border border-border bg-surface">
      <figcaption className="flex items-baseline justify-between gap-4 border-b border-border px-5 py-4">
        <span className="font-semibold">Sugestões da Acme</span>
        <span className="text-sm text-muted">Vote para reordenar</span>
      </figcaption>

      <ol
        className="relative"
        style={{ height: ranked.length * ROW_HEIGHT }}
        aria-label="Sugestões ordenadas por votos"
      >
        {ranked.map((item, index) => {
          const isVoted = voted.has(item.id);
          return (
            <li
              key={item.id}
              className="absolute inset-x-0 flex items-center gap-4 border-b border-border px-5 transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] last:border-b-0 motion-reduce:transition-none"
              style={{
                height: ROW_HEIGHT,
                transform: `translateY(${index * ROW_HEIGHT}px)`,
              }}
            >
              <button
                type="button"
                onClick={() => toggleVote(item.id)}
                aria-pressed={isVoted}
                aria-label={`${isVoted ? "Remover voto de" : "Votar em"} ${item.title}`}
                className={`flex h-12 w-14 shrink-0 flex-col items-center justify-center rounded-md border text-sm font-semibold tabular-nums transition-colors ${
                  isVoted
                    ? "border-marker bg-marker text-marker-foreground"
                    : "border-border hover:border-foreground"
                }`}
              >
                <svg aria-hidden viewBox="0 0 12 8" className="h-2 w-3 fill-current">
                  <path d="M6 0 12 8H0z" />
                </svg>
                {item.votes}
              </button>

              <span className="min-w-0 flex-1 truncate">{item.title}</span>

              {item.status && (
                <span className="hidden shrink-0 items-center gap-2 text-sm text-muted sm:flex">
                  <span className={`size-2 rounded-full ${STATUS_DOT[item.status]}`} />
                  {STATUS_LABEL[item.status]}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </figure>
  );
}

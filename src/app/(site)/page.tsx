import { BoardDemo } from "./_components/board-demo";
import { RegisterForm } from "./_components/register-form";

const STEPS = [
  {
    title: "Crie o board",
    description: "Escolha o nome e o endereço da página. Leva menos de um minuto.",
  },
  {
    title: "Compartilhe o link",
    description:
      "Seus usuários sugerem, votam e comentam sem criar conta. Um voto por pessoa.",
  },
  {
    title: "Mostre o andamento",
    description:
      "Marque cada ideia como aprovada, em progresso ou feita, com prazo se quiser.",
  },
];

function Wordmark() {
  return (
    <span className="flex items-center gap-2 text-lg font-bold tracking-tight">
      <span className="grid size-7 place-items-center rounded-md bg-marker text-marker-foreground">
        <svg aria-hidden viewBox="0 0 12 8" className="h-2 w-3 fill-current">
          <path d="M6 0 12 8H0z" />
        </svg>
      </span>
      vote
    </span>
  );
}

export default function LandingPage() {
  return (
    <>
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <Wordmark />
        <a
          href="#criar"
          className="rounded-md px-3 py-2 text-sm font-semibold hover:bg-foreground/5"
        >
          Criar meu board
        </a>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 pt-10 pb-20 lg:grid-cols-[1.1fr_1fr] lg:pt-16 lg:pb-28">
          <div>
            <h1 className="text-[clamp(2.75rem,6.5vw,5rem)] leading-[0.98] font-extrabold tracking-[-0.022em] [font-stretch:85%]">
              As ideias da sua comunidade, em ordem de importância.
            </h1>
            <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-muted">
              Uma página pública onde seus usuários sugerem funcionalidades e
              votam nas que mais querem. Você sabe o que construir a seguir — e
              eles acompanham o andamento.
            </p>
            <a
              href="#criar"
              className="mt-8 inline-flex rounded-md bg-foreground px-5 py-3 font-semibold text-background transition-opacity hover:opacity-90"
            >
              Criar meu board
            </a>
          </div>

          <BoardDemo />
        </section>

        <section
          id="criar"
          className="scroll-mt-6 border-t border-border bg-surface/60"
        >
          <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 py-20 lg:grid-cols-[1fr_440px] lg:gap-20">
            <div>
              <h2 className="text-3xl font-bold tracking-tight [font-stretch:85%] sm:text-4xl">
                Como funciona
              </h2>
              <ol className="mt-10 space-y-8">
                {STEPS.map((step, index) => (
                  <li key={step.title} className="grid grid-cols-[2.5rem_1fr] gap-4">
                    <span
                      aria-hidden
                      className="text-3xl leading-none font-extrabold text-muted/50 tabular-nums"
                    >
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold">{step.title}</h3>
                      <p className="mt-1 max-w-[30rem] text-muted">{step.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-xl border border-border bg-background p-6 sm:p-8">
              <h2 className="text-xl font-bold tracking-tight">
                Crie seu board de sugestões
              </h2>
              <p className="mt-1 mb-6 text-sm text-muted">
                Você entra direto na página do projeto ao terminar.
              </p>
              <RegisterForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-6xl px-6 py-8 text-sm text-muted">
        Vote, o roadmap público para produtos digitais.
      </footer>
    </>
  );
}

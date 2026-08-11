import { Boxes, PlugZap, Wheat } from 'lucide-react';
import { NavLink, Outlet } from 'react-router';

const suppliesPath = '/suprimentos?aba=fornecedores';

export function Layout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        className="fixed left-3 top-3 z-[100] -translate-y-20 rounded-lg bg-foreground px-4 py-2 text-background transition focus:translate-y-0"
        href="#conteudo-principal"
      >
        Pular para o conteúdo
      </a>

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <div className="border-b border-sidebar-border px-7 py-7">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Wheat aria-hidden="true" className="size-6" />
            </span>
            <div>
              <p className="text-xl font-bold tracking-tight">SGP</p>
              <p className="text-xs text-muted-foreground">Sistema de Gestão de Padaria</p>
            </div>
          </div>
        </div>

        <nav aria-label="Navegação principal" className="flex-1 p-4">
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Operações
          </p>
          <NavLink
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isActive
                  ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-sm'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              }`
            }
            to={suppliesPath}
          >
            <Boxes aria-hidden="true" className="size-5" />
            Suprimentos
          </NavLink>
        </nav>

        <div className="m-4 rounded-xl border border-primary/15 bg-primary/5 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-primary">
            <PlugZap aria-hidden="true" className="size-4" />
            Integração REST
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Dados carregados exclusivamente pelos serviços do back-end.
          </p>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b bg-card/95 px-4 py-3 backdrop-blur sm:px-6 lg:px-10">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground lg:hidden">
                <Wheat aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-primary lg:text-xs lg:uppercase lg:tracking-[0.16em]">
                  SGP
                </p>
                <p className="truncate text-sm text-muted-foreground">Gestão integrada de suprimentos</p>
              </div>
            </div>
            <NavLink
              aria-label="Abrir Suprimentos"
              className="inline-flex shrink-0 items-center gap-2 rounded-lg border bg-background p-2 text-sm font-semibold text-foreground sm:px-3 lg:hidden"
              to={suppliesPath}
            >
              <Boxes aria-hidden="true" className="size-4" />
              <span className="hidden sm:inline">Suprimentos</span>
            </NavLink>
            <span className="hidden items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary sm:inline-flex">
              <PlugZap aria-hidden="true" className="size-3.5" />
              Integração via REST
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10" id="conteudo-principal">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

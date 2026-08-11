import { AlertTriangle, RefreshCw } from 'lucide-react';
import { isRouteErrorResponse, useRouteError } from 'react-router';

export function RouteError() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} - ${error.statusText}`
    : 'Não foi possível abrir esta página.';

  return (
    <main className="grid min-h-screen place-items-center bg-background p-6">
      <section className="w-full max-w-lg rounded-2xl border bg-card p-8 text-center shadow-sm">
        <AlertTriangle aria-hidden="true" className="mx-auto mb-4 size-10 text-destructive" />
        <h1 className="text-2xl font-semibold">Algo saiu do esperado</h1>
        <p className="mt-2 text-muted-foreground">{message}</p>
        <button
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          onClick={() => window.location.assign('/suprimentos?aba=fornecedores')}
          type="button"
        >
          <RefreshCw aria-hidden="true" className="size-4" />
          Voltar para Suprimentos
        </button>
      </section>
    </main>
  );
}

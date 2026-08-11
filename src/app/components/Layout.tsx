import {
  AlertTriangle,
  Calculator,
  Factory,
  FileText,
  Menu,
  Package,
  ShoppingCart,
  Tag,
  TrendingUp,
  Truck,
  Users,
  Wheat,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router';

const menuItems = [
  { path: '/products', icon: Package, label: 'Produtos e Receitas' },
  { path: '/ingredients', icon: Wheat, label: 'Ingredientes' },
  { path: '/purchases', icon: ShoppingCart, label: 'Compras' },
  { path: '/suppliers?aba=fornecedores', icon: Truck, label: 'Fornecedores' },
  { path: '/customers', icon: Users, label: 'Clientes' },
  { path: '/sales', icon: TrendingUp, label: 'Vendas' },
  { path: '/production', icon: Factory, label: 'Produção' },
  { path: '/losses', icon: AlertTriangle, label: 'Perdas' },
  { path: '/loss-types', icon: Tag, label: 'Tipos de Perda' },
  { path: '/ingredient-calculator', icon: Calculator, label: 'Consulta de Ingredientes' },
  { path: '/reports', icon: FileText, label: 'Relatórios' },
] as const;

const isMenuItemActive = (currentPath: string, target: string) =>
  currentPath === target.split('?')[0];

export function Layout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <a
        className="fixed left-3 top-3 z-[100] -translate-y-20 rounded-lg bg-foreground px-4 py-2 text-background transition focus:translate-y-0"
        href="#conteudo-principal"
      >
        Pular para o conteúdo
      </a>

      <aside
        className={`${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } fixed inset-y-0 left-0 z-50 w-64 overflow-y-auto border-r border-sidebar-border bg-sidebar transition-transform duration-300 ease-in-out lg:static lg:translate-x-0`}
      >
        <div className="flex min-h-full flex-col">
          <div className="border-b border-sidebar-border p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold text-sidebar-foreground">SGP</h1>
                <p className="text-sm text-muted-foreground">Sistema de Gestão de Padaria</p>
              </div>
              <button
                aria-label="Fechar menu"
                className="text-sidebar-foreground hover:text-primary lg:hidden"
                onClick={() => setSidebarOpen(false)}
                type="button"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>
          </div>

          <nav aria-label="Navegação principal" className="flex-1 space-y-1 p-4">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = isMenuItemActive(location.pathname, item.path);

              return (
                <Link
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 transition-colors ${
                    isActive
                      ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                  }`}
                  key={item.path}
                  onClick={() => setSidebarOpen(false)}
                  to={item.path}
                >
                  <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
                  <span className="text-sm">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="border-b border-border bg-card px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              aria-expanded={sidebarOpen}
              aria-label="Abrir menu"
              className="text-foreground hover:text-primary lg:hidden"
              onClick={() => setSidebarOpen(true)}
              type="button"
            >
              <Menu aria-hidden="true" className="h-6 w-6" />
            </button>
            <div className="ml-4 flex-1 lg:ml-0">
              <p className="text-sm font-semibold text-primary">SGP</p>
              <h2 className="text-xl font-semibold text-foreground">Sistema de Gestão de Padaria</h2>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6" id="conteudo-principal">
          <Outlet />
        </main>
      </div>

      {sidebarOpen && (
        <button
          aria-label="Fechar menu"
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          type="button"
        />
      )}
    </div>
  );
}

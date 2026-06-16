import { Outlet, Link, useLocation } from 'react-router';
import {
  LayoutDashboard,
  Package,
  BookOpen,
  Wheat,
  ShoppingCart,
  Truck,
  Users,
  TrendingUp,
  Factory,
  AlertTriangle,
  Tag,
  Calculator,
  FileText,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';

const menuItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/products', icon: Package, label: 'Produtos' },
  { path: '/recipes', icon: BookOpen, label: 'Receitas' },
  { path: '/ingredients', icon: Wheat, label: 'Ingredientes / Estoque' },
  { path: '/purchases', icon: ShoppingCart, label: 'Compras' },
  { path: '/suppliers', icon: Truck, label: 'Fornecedores' },
  { path: '/customers', icon: Users, label: 'Clientes' },
  { path: '/sales', icon: TrendingUp, label: 'Vendas' },
  { path: '/production', icon: Factory, label: 'Produção' },
  { path: '/losses', icon: AlertTriangle, label: 'Perdas' },
  { path: '/loss-types', icon: Tag, label: 'Tipos de Perda' },
  { path: '/ingredient-calculator', icon: Calculator, label: 'Consulta de Ingredientes' },
  { path: '/reports', icon: FileText, label: 'Relatórios' },
];

export const Layout = () => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static overflow-y-auto`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-sidebar-border">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold text-sidebar-foreground">SGP</h1>
                <p className="text-sm text-muted-foreground">Sistema de Gestão de Padaria</p>
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden text-sidebar-foreground hover:text-primary"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Menu */}
          <nav className="flex-1 p-4 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                location.pathname === item.path ||
                (item.path === '/dashboard' && location.pathname === '/');
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-foreground hover:text-primary"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex-1 lg:ml-0 ml-4">
              <p className="text-sm font-semibold text-primary">SGP</p>
              <h2 className="text-xl font-semibold text-foreground">
                Sistema de Gestão de Padaria
              </h2>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

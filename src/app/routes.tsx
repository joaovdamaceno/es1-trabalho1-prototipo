import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, createBrowserRouter } from 'react-router';
import { LegacySuppliesRedirect } from './components/LegacySuppliesRedirect';
import { Layout } from './components/Layout';
import { RouteError } from './components/RouteError';

const AssistantPage = lazy(() =>
  import('@/features/assistant/pages/AssistantPage').then(({ AssistantPage: Page }) => ({
    default: Page,
  })),
);
const Customers = lazy(() =>
  import('./pages/Customers').then(({ Customers: Page }) => ({ default: Page })),
);
const IngredientCalculator = lazy(() =>
  import('./pages/IngredientCalculator').then(({ IngredientCalculator: Page }) => ({
    default: Page,
  })),
);
const IngredientsPage = lazy(() =>
  import('@/features/supplies/pages/IngredientsPage').then(({ IngredientsPage: Page }) => ({
    default: Page,
  })),
);
const LossTypes = lazy(() =>
  import('./pages/LossTypes').then(({ LossTypes: Page }) => ({ default: Page })),
);
const Losses = lazy(() =>
  import('./pages/Losses').then(({ Losses: Page }) => ({ default: Page })),
);
const Production = lazy(() =>
  import('./pages/Production').then(({ Production: Page }) => ({ default: Page })),
);
const Products = lazy(() =>
  import('./pages/Products').then(({ Products: Page }) => ({ default: Page })),
);
const Purchases = lazy(() =>
  import('./pages/Purchases').then(({ Purchases: Page }) => ({ default: Page })),
);
const Reports = lazy(() =>
  import('./pages/Reports').then(({ Reports: Page }) => ({ default: Page })),
);
const Sales = lazy(() =>
  import('./pages/Sales').then(({ Sales: Page }) => ({ default: Page })),
);
const SuppliersPage = lazy(() =>
  import('@/features/supplies/pages/SuppliersPage').then(({ SuppliersPage: Page }) => ({
    default: Page,
  })),
);

const withRouteLoading = (page: ReactNode) => (
  <Suspense
    fallback={
      <div aria-live="polite" className="py-12 text-center text-muted-foreground" role="status">
        Carregando página…
      </div>
    }
  >
    {page}
  </Suspense>
);

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Navigate replace to="/products" /> },
      { path: 'products', element: withRouteLoading(<Products />) },
      { path: 'assistente', element: withRouteLoading(<AssistantPage />) },
      { path: 'assistant', element: <Navigate replace to="/assistente" /> },
      { path: 'recipes', element: <Navigate replace to="/products" /> },
      { path: 'dashboard', element: <Navigate replace to="/products" /> },
      { path: 'ingredients', element: withRouteLoading(<IngredientsPage />) },
      { path: 'suppliers', element: withRouteLoading(<SuppliersPage />) },
      { path: 'offers', element: <Navigate replace to="/suppliers?aba=ingredientes" /> },
      { path: 'suprimentos', element: <LegacySuppliesRedirect /> },
      { path: 'purchases', element: withRouteLoading(<Purchases />) },
      { path: 'customers', element: withRouteLoading(<Customers />) },
      { path: 'sales', element: withRouteLoading(<Sales />) },
      { path: 'production', element: withRouteLoading(<Production />) },
      { path: 'losses', element: withRouteLoading(<Losses />) },
      { path: 'loss-types', element: withRouteLoading(<LossTypes />) },
      {
        path: 'ingredient-calculator',
        element: withRouteLoading(<IngredientCalculator />),
      },
      { path: 'reports', element: withRouteLoading(<Reports />) },
      { path: '*', element: <Navigate replace to="/products" /> },
    ],
  },
]);

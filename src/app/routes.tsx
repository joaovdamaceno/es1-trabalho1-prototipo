import { Navigate, createBrowserRouter } from 'react-router';
import { SuppliesPage } from '@/features/supplies/pages/SuppliesPage';
import { Layout } from './components/Layout';
import { RouteError } from './components/RouteError';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    errorElement: <RouteError />,
    children: [
      {
        index: true,
        element: <Navigate replace to="/suprimentos?aba=fornecedores" />,
      },
      {
        path: 'suprimentos',
        element: <SuppliesPage />,
      },
      {
        path: '*',
        element: <Navigate replace to="/suprimentos?aba=fornecedores" />,
      },
    ],
  },
]);

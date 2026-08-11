import { Navigate, useLocation } from 'react-router';

export function LegacySuppliesRedirect() {
  const location = useLocation();
  const tab = new URLSearchParams(location.search).get('aba');

  if (tab === 'ingredientes') return <Navigate replace to="/ingredients" />;
  if (tab === 'ofertas') return <Navigate replace to="/suppliers?aba=ofertas" />;
  return <Navigate replace to="/suppliers?aba=fornecedores" />;
}

import { Navigate, useLocation } from 'react-router';

export function LegacySuppliesRedirect() {
  const location = useLocation();
  const tab = new URLSearchParams(location.search).get('aba');

  if (tab === 'unidades' || tab === 'unidades-medida') {
    return <Navigate replace to="/ingredients?aba=unidades" />;
  }
  if (tab === 'ingredientes' || tab === 'tipos' || tab === 'tipos-ingrediente') {
    return <Navigate replace to="/ingredients?aba=tipos" />;
  }
  if (tab === 'ofertas' || tab === 'ingredientes-fornecedor') {
    return <Navigate replace to="/suppliers?aba=ingredientes" />;
  }
  return <Navigate replace to="/suppliers?aba=fornecedores" />;
}

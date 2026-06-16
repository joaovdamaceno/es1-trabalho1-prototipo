export const prototypeScreens = [
  { title: 'Dashboard', slug: 'dashboard', path: '/dashboard' },
  { title: 'Produtos', slug: 'produtos', path: '/products' },
  { title: 'Receitas', slug: 'receitas', path: '/recipes' },
  { title: 'Ingredientes / Estoque', slug: 'ingredientes-estoque', path: '/ingredients' },
  { title: 'Compras', slug: 'compras', path: '/purchases' },
  { title: 'Fornecedores', slug: 'fornecedores', path: '/suppliers' },
  { title: 'Clientes', slug: 'clientes', path: '/customers' },
  { title: 'Vendas', slug: 'vendas', path: '/sales' },
  { title: 'Produção', slug: 'producao', path: '/production' },
  { title: 'Perdas', slug: 'perdas', path: '/losses' },
  { title: 'Tipos de Perda', slug: 'tipos-de-perda', path: '/loss-types' },
  { title: 'Consulta de Ingredientes', slug: 'consulta-de-ingredientes', path: '/ingredient-calculator' },
  { title: 'Relatórios', slug: 'relatorios', path: '/reports' },
];

export const screenshotFileName = (index, screen) => {
  return `${String(index + 1).padStart(2, '0')}-${screen.slug}.png`;
};

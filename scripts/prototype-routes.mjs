export const prototypeScreens = [
  {
    title: 'Produtos e Receitas',
    heading: 'Produtos e Receitas',
    slug: 't2-01-produtos-e-receitas',
    path: '/products',
  },
  {
    title: 'Ingredientes',
    heading: 'Ingredientes',
    slug: 't2-02-ingredientes',
    path: '/ingredients',
  },
  {
    title: 'Compras de Ingredientes',
    heading: 'Compras de Ingredientes',
    slug: 't2-03-compras',
    path: '/purchases',
  },
  {
    title: 'Fornecedores',
    heading: 'Fornecedores',
    slug: 't2-04-fornecedores',
    path: '/suppliers?aba=fornecedores',
  },
  {
    title: 'Ofertas de Fornecedores',
    heading: 'Ofertas de fornecedores',
    slug: 't2-05-ofertas-de-fornecedores',
    path: '/suppliers?aba=ofertas',
  },
  {
    title: 'Clientes',
    heading: 'Clientes',
    slug: 't2-06-clientes',
    path: '/customers',
  },
  {
    title: 'Vendas',
    heading: 'Vendas',
    slug: 't2-07-vendas',
    path: '/sales',
  },
  {
    title: 'Produção',
    heading: 'Produção',
    slug: 't2-08-producao',
    path: '/production',
  },
  {
    title: 'Perdas de Produtos',
    heading: 'Perdas de Produtos',
    slug: 't2-09-perdas',
    path: '/losses',
  },
  {
    title: 'Tipos de Perda',
    heading: 'Tipos de Perda',
    slug: 't2-10-tipos-de-perda',
    path: '/loss-types',
  },
  {
    title: 'Consulta de Ingredientes Necessários',
    heading: 'Consulta de Ingredientes Necessários',
    slug: 't2-11-consulta-de-ingredientes',
    path: '/ingredient-calculator',
  },
  {
    title: 'Relatórios e Consultas Gerenciais',
    heading: 'Relatórios e Consultas Gerenciais',
    slug: 't2-12-relatorios',
    path: '/reports',
  },
];

export const screenshotFileName = (_index, screen) => `${screen.slug}.png`;

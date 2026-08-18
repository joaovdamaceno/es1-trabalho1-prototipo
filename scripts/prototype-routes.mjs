export const prototypeScreens = [
  {
    title: 'Produtos e Receitas',
    heading: 'Produtos e Receitas',
    slug: 't2-01-produtos-e-receitas',
    path: '/products',
  },
  {
    title: 'Tipos de Ingrediente',
    heading: 'Tipos de ingrediente',
    slug: 't2-02-tipos-de-ingrediente',
    path: '/ingredients?aba=tipos',
  },
  {
    title: 'Unidades de Medida',
    heading: 'Unidades de medida',
    slug: 't2-03-unidades-de-medida',
    path: '/ingredients?aba=unidades',
  },
  {
    title: 'Compras de Ingredientes',
    heading: 'Compras de Ingredientes',
    slug: 't2-04-compras',
    path: '/purchases',
  },
  {
    title: 'Fornecedores',
    heading: 'Fornecedores',
    slug: 't2-05-fornecedores',
    path: '/suppliers?aba=fornecedores',
  },
  {
    title: 'Ingredientes por Fornecedor',
    heading: 'Ingredientes por fornecedor',
    slug: 't2-06-ingredientes-por-fornecedor',
    path: '/suppliers?aba=ingredientes',
  },
  {
    title: 'Clientes',
    heading: 'Clientes',
    slug: 't2-07-clientes',
    path: '/customers',
  },
  {
    title: 'Vendas',
    heading: 'Vendas',
    slug: 't2-08-vendas',
    path: '/sales',
  },
  {
    title: 'Produção',
    heading: 'Produção',
    slug: 't2-09-producao',
    path: '/production',
  },
  {
    title: 'Perdas de Produtos',
    heading: 'Perdas de Produtos',
    slug: 't2-10-perdas',
    path: '/losses',
  },
  {
    title: 'Tipos de Perda',
    heading: 'Tipos de Perda',
    slug: 't2-11-tipos-de-perda',
    path: '/loss-types',
  },
  {
    title: 'Consulta de Ingredientes Necessários',
    heading: 'Consulta de Ingredientes Necessários',
    slug: 't2-12-consulta-de-ingredientes',
    path: '/ingredient-calculator',
  },
  {
    title: 'Relatórios e Consultas Gerenciais',
    heading: 'Relatórios e Consultas Gerenciais',
    slug: 't2-13-relatorios',
    path: '/reports',
  },
  {
    title: 'Assistente de IA',
    heading: 'Assistente de IA',
    slug: 't2-14-assistente-de-ia',
    path: '/assistente',
  },
];

export const screenshotFileName = (_index, screen) => `${screen.slug}.png`;

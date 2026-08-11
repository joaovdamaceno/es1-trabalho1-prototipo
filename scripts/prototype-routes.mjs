export const prototypeScreens = [
  {
    title: 'Suprimentos - Fornecedores',
    heading: 'Fornecedores, ingredientes e ofertas',
    slug: 't2-01-suprimentos-fornecedores',
    path: '/suprimentos?aba=fornecedores',
  },
  {
    title: 'Suprimentos - Ingredientes',
    heading: 'Fornecedores, ingredientes e ofertas',
    slug: 't2-02-suprimentos-ingredientes',
    path: '/suprimentos?aba=ingredientes',
  },
  {
    title: 'Suprimentos - Ofertas',
    heading: 'Fornecedores, ingredientes e ofertas',
    slug: 't2-03-suprimentos-ofertas',
    path: '/suprimentos?aba=ofertas',
  },
];

export const screenshotFileName = (_index, screen) => `${screen.slug}.png`;

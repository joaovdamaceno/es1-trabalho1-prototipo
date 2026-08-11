import { expect, test } from '@playwright/test';

test('abre Produtos e Receitas como inicio e preserva o menu original no celular', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  await expect(page).toHaveURL(/\/products$/);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Produtos e Receitas', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 2, name: 'Produtos cadastrados', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 2, name: 'Receitas cadastradas', exact: true }),
  ).toBeVisible();

  await page.getByRole('button', { name: 'Abrir menu' }).click();
  const menu = page.getByRole('navigation');

  await expect(menu.getByRole('link', { name: 'Produtos e Receitas', exact: true })).toBeVisible();
  await expect(menu.getByRole('link', { name: 'Dashboard', exact: true })).toHaveCount(0);
  await expect(menu.getByRole('link', { name: 'Home', exact: true })).toHaveCount(0);
  await expect(menu.getByRole('link', { name: 'Receitas', exact: true })).toHaveCount(0);

  expect(page.viewportSize()).toEqual({ width: 390, height: 844 });
});

test('cadastra o produto e sua receita no mesmo fluxo', async ({ page }) => {
  await page.goto('/products');

  await page.getByRole('button', { name: 'Novo Produto e Receita' }).click();
  const dialog = page.getByRole('dialog', { name: 'Novo Produto e Receita' });

  await dialog.getByLabel('Nome do Produto').fill('Pão Australiano');
  await dialog.getByLabel('Descrição').fill('Pão escuro com mel');
  await dialog.getByLabel('Custo Estimado').fill('1.25');
  await dialog.getByLabel('Preço de Venda').fill('2.50');
  await dialog
    .getByRole('combobox', { name: 'Ingrediente 1', exact: true })
    .selectOption('1');
  await dialog.getByLabel(/^Quantidade/).fill('0.35');
  await dialog.getByRole('button', { name: 'Salvar Produto e Receita' }).click();

  await expect(page.getByRole('cell', { name: 'Pão Australiano', exact: true })).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 3, name: 'Pão Australiano', exact: true }),
  ).toBeVisible();
});

test('abre todas as páginas estáticas restauradas por acesso direto', async ({ page }) => {
  const restoredPages = [
    ['/purchases', 'Compras de Ingredientes'],
    ['/customers', 'Clientes'],
    ['/sales', 'Vendas'],
    ['/production', 'Produção'],
    ['/losses', 'Perdas de Produtos'],
    ['/loss-types', 'Tipos de Perda'],
    ['/ingredient-calculator', 'Consulta de Ingredientes Necessários'],
    ['/reports', 'Relatórios e Consultas Gerenciais'],
  ] as const;

  for (const [path, heading] of restoredPages) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: heading, exact: true })).toBeVisible();
  }
});

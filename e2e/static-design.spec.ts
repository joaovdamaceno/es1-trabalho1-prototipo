import { expect, test } from '@playwright/test';

test('abre Produtos e Receitas como início e preserva o menu original no celular', async ({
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

  await expect(page.getByRole('button', { name: 'Fechar menu' })).toBeFocused();

  await expect(menu.getByRole('link', { name: 'Produtos e Receitas', exact: true })).toBeVisible();
  await expect(
    menu.getByRole('link', { name: 'Ingredientes e Unidades', exact: true }),
  ).toBeVisible();
  await expect(menu.getByRole('link', { name: 'Dashboard', exact: true })).toHaveCount(0);
  await expect(menu.getByRole('link', { name: 'Home', exact: true })).toHaveCount(0);
  await expect(menu.getByRole('link', { name: 'Receitas', exact: true })).toHaveCount(0);

  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Abrir menu' })).toBeFocused();

  expect(page.viewportSize()).toEqual({ width: 390, height: 844 });
});

test('cadastra produto e receita no mesmo fluxo com os campos do modelo E-R', async ({ page }) => {
  await page.goto('/products');

  await page.getByRole('button', { name: 'Novo Produto e Receita' }).click();
  const dialog = page.getByRole('dialog', { name: 'Novo Produto e Receita' });

  await dialog.getByLabel('Nome do Produto').fill('Pão Australiano');
  await dialog.getByLabel('Preço de Custo').fill('1.25');
  await dialog.getByLabel('Preço de Venda').fill('2.50');
  await dialog.getByLabel('Estoque Atual').fill('75');
  await dialog.getByLabel('Instruções').fill('Misturar, sovar, fermentar e assar.');
  await dialog
    .getByRole('combobox', { name: /^Tipo de ingrediente 1$/i })
    .selectOption('1');
  await dialog
    .getByRole('combobox', { name: /^Unidade 1$/i })
    .selectOption('1');
  await dialog.getByLabel(/^Quantidade 1$/i).fill('0.35');
  await dialog.getByRole('button', { name: 'Salvar Produto e Receita' }).click();

  await expect(page.getByRole('cell', { name: 'Pão Australiano', exact: true })).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 3, name: 'Pão Australiano', exact: true }),
  ).toBeVisible();
  const createdProductRow = page
    .getByRole('row')
    .filter({ has: page.getByRole('cell', { name: 'Pão Australiano', exact: true }) });
  await expect(
    createdProductRow.getByRole('cell', { name: 'Misturar, sovar, fermentar e assar.' }),
  ).toBeVisible();
  await expect(createdProductRow.getByRole('cell', { name: '75', exact: true })).toBeVisible();
});

test('abre todas as páginas restauradas por acesso direto', async ({ page }) => {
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

test('Cliente usa somente Tipo, CPF, CNPJ e Telefone além do nome', async ({ page }) => {
  await page.goto('/customers');

  await page.getByRole('button', { name: 'Novo Cliente' }).click();
  const dialog = page.getByRole('dialog', { name: 'Novo Cliente' });

  await expect(dialog.getByLabel('Tipo de Cliente')).toBeVisible();
  await expect(dialog.getByLabel('Nome', { exact: true })).toBeVisible();
  await expect(dialog.getByLabel('CPF', { exact: true })).toBeVisible();
  await expect(dialog.getByLabel('CNPJ', { exact: true })).toBeVisible();
  await expect(dialog.getByLabel('Telefone', { exact: true })).toBeVisible();
  await expect(dialog.getByLabel(/e-mail/i)).toHaveCount(0);
  await expect(dialog.getByLabel(/endereço/i)).toHaveCount(0);
  await expect(dialog.getByLabel(/ativo/i)).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Cancelar' }).click();

  await expect(page.getByRole('columnheader', { name: 'Tipo', exact: true })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'CPF', exact: true })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'CNPJ', exact: true })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Telefone', exact: true })).toBeVisible();
});

test('Produção, perdas e tipos de perda não exibem campos fora do modelo E-R', async ({ page }) => {
  await page.goto('/production');
  await page.getByRole('button', { name: 'Nova Produção' }).click();
  const productionDialog = page.getByRole('dialog', { name: 'Nova Produção' });
  await expect(productionDialog.getByLabel('Data da Produção')).toBeVisible();
  await expect(productionDialog.getByLabel('Produto Produzido')).toBeVisible();
  await expect(productionDialog.getByLabel('Quantidade Produzida')).toBeVisible();
  await expect(productionDialog.getByLabel(/funcionário/i)).toHaveCount(0);

  await page.goto('/losses');
  await page.getByRole('button', { name: 'Nova Perda' }).click();
  const lossDialog = page.getByRole('dialog', { name: 'Nova Perda' });
  await expect(lossDialog.getByLabel('Data da Perda')).toBeVisible();
  await expect(lossDialog.getByLabel('Produto', { exact: true })).toBeVisible();
  await expect(lossDialog.getByLabel('Quantidade Perdida')).toBeVisible();
  await expect(lossDialog.getByLabel('Tipo de Perda')).toBeVisible();
  await expect(lossDialog.getByLabel(/observação/i)).toHaveCount(0);

  await page.goto('/loss-types');
  await page.getByRole('button', { name: 'Novo Tipo de Perda' }).click();
  const lossTypeDialog = page.getByRole('dialog', { name: 'Novo Tipo de Perda' });
  await expect(lossTypeDialog.getByLabel('Nome do Tipo de Perda')).toBeVisible();
  await expect(lossTypeDialog.getByLabel(/descrição/i)).toHaveCount(0);
  await expect(lossTypeDialog.getByLabel(/ativo/i)).toHaveCount(0);
  await expect(page.getByRole('columnheader', { name: 'Descrição' })).toHaveCount(0);
  await expect(page.getByRole('columnheader', { name: 'Status' })).toHaveCount(0);
});

test('Compra cadastra quantidade e preço unitário e calcula os subtotais', async ({ page }) => {
  await page.goto('/purchases');

  await page.getByRole('button', { name: 'Nova Compra' }).click();
  const dialog = page.getByRole('dialog', { name: 'Nova Compra' });

  await expect(dialog.getByLabel('Fornecedor')).toBeVisible();
  await expect(dialog.getByLabel('Data da Compra')).toBeVisible();
  await dialog.getByLabel('Fornecedor').selectOption('1');
  await expect(dialog.getByLabel('Ingrediente 1')).toBeVisible();
  await expect(dialog.getByLabel('Quantidade do item 1')).toBeVisible();
  await expect(dialog.getByLabel('Preço unitário do item 1 (R$)')).toBeVisible();
  await expect(dialog.getByLabel('Subtotal do item 1')).toBeVisible();

  await dialog.getByLabel('Ingrediente 1').selectOption('2');
  await dialog.getByLabel('Quantidade do item 1').fill('3');
  await expect(dialog.getByLabel('Preço unitário do item 1 (R$)')).toHaveValue('12');
  await expect(dialog.getByLabel('Subtotal do item 1')).toHaveValue(/36,00/);
  await expect(dialog.getByText('Preço total:')).toContainText('36,00');
  await dialog.getByRole('button', { name: 'Registrar Compra' }).click();

  const createdPurchaseRow = page
    .getByRole('row')
    .filter({ has: page.getByRole('cell', { name: 'Distribuidora Alimentos Sul' }) });
  await expect(createdPurchaseRow).toContainText('Fermento biológico');
  await expect(createdPurchaseRow).toContainText('Quantidade: 3');
  await expect(createdPurchaseRow).toContainText('Preço unitário: R$ 12,00');
  await expect(createdPurchaseRow).toContainText('Subtotal: R$ 36,00');
});

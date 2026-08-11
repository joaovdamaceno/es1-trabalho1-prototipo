import { expect, test, type Page, type Request, type Route } from '@playwright/test';

type ApiRouteHandler = (route: Route, request: Request) => Promise<void>;

const supplierWire = {
  idFornecedor: 1,
  nome: 'Distribuidora Aurora',
  cnpj: '12345678000195',
};

const secondSupplierWire = {
  idFornecedor: 2,
  nome: 'Moinho Horizonte',
  cnpj: '98765432000198',
};

const ingredientWire = {
  idIngrediente: 10,
  nome: 'Farinha de trigo',
};

const secondIngredientWire = {
  idIngrediente: 11,
  nome: 'Fermento biologico',
};

const unitWire = {
  id: 20,
  nome: 'kg',
};

const offerWire = {
  id: 30,
  nome: 'Farinha Premium 5 kg',
  preco: 24.9,
  quantidade: 5,
  fornecedor: supplierWire,
  ingrediente: ingredientWire,
  unidadeMedida: unitWire,
};

const fulfillJson = (route: Route, body: unknown, status = 200) =>
  route.fulfill({
    status,
    contentType: 'application/json; charset=utf-8',
    body: JSON.stringify(body),
  });

const installApiMocks = async (
  page: Page,
  handlers: Record<string, ApiRouteHandler>,
) => {
  const unhandledRequests: string[] = [];

  await page.route(/^https?:\/\/[^/]+\/api(?:\/|$)/, async (route) => {
    const request = route.request();
    const key = `${request.method()} ${new URL(request.url()).pathname}`;
    const handler = handlers[key];

    if (handler) {
      await handler(route, request);
      return;
    }

    unhandledRequests.push(key);
    await fulfillJson(route, { message: `Mock ausente para ${key}` }, 501);
  });

  return () => expect(unhandledRequests, 'todas as chamadas /api devem ser mockadas').toEqual([]);
};

const visibleText = (page: Page, text: string | RegExp) =>
  page
    .getByText(text, typeof text === 'string' ? { exact: true } : undefined)
    .filter({ visible: true });

test.describe('/suprimentos', () => {
  test('lista e filtra fornecedores e fecha o dialogo com Escape', async ({ page }) => {
    const assertNoUnhandledRequests = await installApiMocks(page, {
      'GET /api/fornecedor': (route) =>
        fulfillJson(route, [supplierWire, secondSupplierWire]),
    });

    await page.goto('/suprimentos?aba=fornecedores');

    await expect(page).toHaveURL(/\/suprimentos\?aba=fornecedores$/);
    await expect(page.getByRole('tab', { name: 'Fornecedores' })).toHaveAttribute(
      'data-state',
      'active',
    );
    await expect(visibleText(page, supplierWire.nome)).toBeVisible();
    await expect(visibleText(page, secondSupplierWire.nome)).toBeVisible();

    const search = page.getByRole('searchbox', { name: 'Buscar fornecedores' });
    await search.fill('Horizonte');

    await expect(visibleText(page, secondSupplierWire.nome)).toBeVisible();
    await expect(visibleText(page, supplierWire.nome)).toHaveCount(0);

    const newSupplierButton = page.getByRole('button', { name: 'Novo fornecedor' });
    await newSupplierButton.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'Cadastrar fornecedor' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Cadastrar fornecedor' })).toHaveCount(0);

    assertNoUnhandledRequests();
  });

  test('cadastra fornecedor e refaz a consulta da lista', async ({ page }) => {
    const suppliers = [supplierWire];
    let getAttempts = 0;
    let postAttempts = 0;
    let receivedBody: unknown;

    const assertNoUnhandledRequests = await installApiMocks(page, {
      'GET /api/fornecedor': (route) => {
        getAttempts += 1;
        return fulfillJson(route, suppliers);
      },
      'POST /api/fornecedor': async (route, request) => {
        postAttempts += 1;
        receivedBody = request.postDataJSON();
        await new Promise((resolve) => setTimeout(resolve, 100));
        suppliers.push({
          idFornecedor: 2,
          nome: 'Moinho Central',
          cnpj: '12345678000195',
        });
        await route.fulfill({ status: 204 });
      },
    });

    await page.goto('/suprimentos?aba=fornecedores');
    await expect(visibleText(page, supplierWire.nome)).toBeVisible();

    await page.getByRole('button', { name: 'Novo fornecedor' }).click();
    await page.getByLabel(/social ou nome/i).fill('Moinho Central');
    await page.getByLabel('CNPJ').fill('12345678000195');
    await page.getByRole('button', { name: 'Salvar fornecedor' }).dblclick();

    await expect.poll(() => receivedBody).toEqual({
      nome: 'Moinho Central',
      cnpj: '12345678000195',
    });
    await expect(visibleText(page, 'Moinho Central')).toBeVisible();
    expect(getAttempts).toBeGreaterThanOrEqual(2);
    expect(postAttempts).toBe(1);

    assertNoUnhandledRequests();
  });

  test('lista ingredientes por acesso direto a aba', async ({ page }) => {
    const assertNoUnhandledRequests = await installApiMocks(page, {
      'GET /api/ingrediente': (route) =>
        fulfillJson(route, [ingredientWire, secondIngredientWire]),
    });

    await page.goto('/suprimentos?aba=ingredientes');

    await expect(page).toHaveURL(/\/suprimentos\?aba=ingredientes$/);
    await expect(page.getByRole('tab', { name: 'Ingredientes' })).toHaveAttribute(
      'data-state',
      'active',
    );
    await expect(visibleText(page, ingredientWire.nome)).toBeVisible();
    await expect(visibleText(page, secondIngredientWire.nome)).toBeVisible();
    await expect(visibleText(page, /#10/)).toBeVisible();

    assertNoUnhandledRequests();
  });

  test('lista ofertas com fornecedor, ingrediente e unidade aninhados', async ({ page }) => {
    const assertNoUnhandledRequests = await installApiMocks(page, {
      'GET /api/ingrediente-fornecedor': (route) => fulfillJson(route, [offerWire]),
    });

    await page.goto('/suprimentos?aba=ofertas');

    await expect(page).toHaveURL(/\/suprimentos\?aba=ofertas$/);
    await expect(page.getByRole('tab', { name: 'Ofertas' })).toHaveAttribute(
      'data-state',
      'active',
    );
    await expect(visibleText(page, offerWire.nome)).toBeVisible();
    await expect(visibleText(page, supplierWire.nome)).toBeVisible();
    await expect(visibleText(page, ingredientWire.nome)).toBeVisible();
    await expect(visibleText(page, '5 kg')).toBeVisible();
    await expect(visibleText(page, /24,90/)).toBeVisible();

    assertNoUnhandledRequests();
  });

  test('cadastra oferta e refaz a consulta das ofertas', async ({ page }) => {
    const offers = [offerWire];
    let getAttempts = 0;
    let receivedBody: unknown;

    const assertNoUnhandledRequests = await installApiMocks(page, {
      'GET /api/ingrediente-fornecedor': (route) => {
        getAttempts += 1;
        return fulfillJson(route, offers);
      },
      'GET /api/fornecedor': (route) => fulfillJson(route, [supplierWire]),
      'GET /api/ingrediente': (route) => fulfillJson(route, [ingredientWire]),
      'GET /api/unidade-medida': (route) => fulfillJson(route, [unitWire]),
      'POST /api/ingrediente-fornecedor': async (route, request) => {
        receivedBody = request.postDataJSON();
        offers.push({
          ...offerWire,
          id: 31,
          nome: 'Farinha Especial 10 kg',
          preco: 42.5,
          quantidade: 10,
        });
        await route.fulfill({ status: 204 });
      },
    });

    await page.goto('/suprimentos?aba=ofertas');
    await expect(visibleText(page, offerWire.nome)).toBeVisible();

    await page.getByRole('button', { name: 'Nova oferta' }).click();
    const offerDialog = page.getByRole('dialog', { name: 'Vincular oferta de fornecedor' });
    await offerDialog.getByRole('combobox', { name: /^Fornecedor/ }).selectOption('1');
    await offerDialog.getByRole('combobox', { name: /^Ingrediente/ }).selectOption('10');
    await offerDialog.getByLabel(/comercial/i).fill('Farinha Especial 10 kg');
    await offerDialog.getByLabel(/^Quantidade/).fill('10');
    await offerDialog.getByRole('combobox', { name: /^Unidade/ }).selectOption('20');
    await offerDialog.getByLabel(/^Preço/).fill('42,50');
    await offerDialog.getByRole('button', { name: 'Salvar oferta' }).click();

    await expect.poll(() => receivedBody).toEqual({
      idFornecedor: 1,
      idUnidadeMedida: 20,
      idIngrediente: 10,
      preco: 42.5,
      quantidade: 10,
      nome: 'Farinha Especial 10 kg',
    });
    await expect(visibleText(page, 'Farinha Especial 10 kg')).toBeVisible();
    expect(getAttempts).toBeGreaterThanOrEqual(2);

    assertNoUnhandledRequests();
  });
});

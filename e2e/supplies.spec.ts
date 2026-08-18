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

const unitWire = {
  id: 20,
  nome: 'Quilograma',
  sigla: 'kg',
};

const ingredientTypeWire = {
  idTipoIngrediente: 10,
  nome: 'Farinha de trigo',
  quantidadeEstoque: 25.5,
  unidadeMedida: unitWire,
};

const secondIngredientTypeWire = {
  idTipoIngrediente: 11,
  nome: 'Fermento biológico',
  quantidadeEstoque: 4,
  unidadeMedida: unitWire,
};

const ingredientWire = {
  id: 30,
  nome: 'Farinha Premium',
  fornecedor: supplierWire,
  tipoIngrediente: ingredientTypeWire,
};

const supplierPhoneWire = {
  telefone: '44999998888',
  fornecedor: supplierWire,
};

const fulfillJson = (route: Route, body: unknown, status = 200) =>
  route.fulfill({
    status,
    contentType: 'application/json; charset=utf-8',
    body: JSON.stringify(body),
  });

const fulfillEmpty = (route: Route) => route.fulfill({ status: 200, body: '' });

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

test.describe('/suppliers e /ingredients', () => {
  test('lista e filtra fornecedores com seus telefones', async ({ page }) => {
    const assertNoUnhandledRequests = await installApiMocks(page, {
      'GET /api/fornecedor': (route) =>
        fulfillJson(route, [supplierWire, secondSupplierWire]),
      'GET /api/telefone-fornecedor': (route) =>
        fulfillJson(route, [supplierPhoneWire]),
    });

    await page.goto('/suppliers?aba=fornecedores');

    await expect(page).toHaveURL(/\/suppliers\?aba=fornecedores$/);
    await expect(page.getByRole('tab', { name: 'Fornecedores' })).toHaveAttribute(
      'data-state',
      'active',
    );
    await expect(visibleText(page, supplierWire.nome)).toBeVisible();
    await expect(visibleText(page, secondSupplierWire.nome)).toBeVisible();
    await expect(visibleText(page, '(44) 99999-8888')).toBeVisible();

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
      'GET /api/telefone-fornecedor': (route) => fulfillJson(route, []),
      'POST /api/fornecedor': async (route, request) => {
        postAttempts += 1;
        receivedBody = request.postDataJSON();
        await new Promise((resolve) => setTimeout(resolve, 100));
        suppliers.push({
          idFornecedor: 2,
          nome: 'Moinho Central',
          cnpj: '12345678000195',
        });
        await fulfillEmpty(route);
      },
    });

    await page.goto('/suppliers?aba=fornecedores');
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

  test('vincula telefone ao fornecedor e refaz a consulta', async ({ page }) => {
    const phones = [supplierPhoneWire];
    let getAttempts = 0;
    let postAttempts = 0;
    let receivedBody: unknown;

    const assertNoUnhandledRequests = await installApiMocks(page, {
      'GET /api/fornecedor': (route) => fulfillJson(route, [supplierWire]),
      'GET /api/telefone-fornecedor': (route) => {
        getAttempts += 1;
        return fulfillJson(route, phones);
      },
      'POST /api/telefone-fornecedor': async (route, request) => {
        postAttempts += 1;
        receivedBody = request.postDataJSON();
        phones.push({ telefone: '44988887777', fornecedor: supplierWire });
        await fulfillEmpty(route);
      },
    });

    await page.goto('/suppliers?aba=fornecedores');
    await expect(visibleText(page, supplierWire.nome)).toBeVisible();
    await page.getByRole('button', { name: 'Novo telefone' }).click();
    await page.getByRole('combobox', { name: /^Fornecedor/ }).selectOption('1');
    await page.getByRole('textbox', { name: 'Telefone' }).fill('44988887777');
    await page.getByRole('button', { name: 'Salvar telefone' }).click();

    await expect.poll(() => receivedBody).toEqual({
      telefone: '44988887777',
      idFornecedor: 1,
    });
    await expect(visibleText(page, '(44) 98888-7777')).toBeVisible();
    expect(getAttempts).toBeGreaterThanOrEqual(2);
    expect(postAttempts).toBe(1);

    assertNoUnhandledRequests();
  });

  test('lista tipos de ingrediente com estoque e unidade', async ({ page }) => {
    const assertNoUnhandledRequests = await installApiMocks(page, {
      'GET /api/tipo-ingrediente': (route) =>
        fulfillJson(route, [ingredientTypeWire, secondIngredientTypeWire]),
    });

    await page.goto('/ingredients');

    await expect(page).toHaveURL(/\/ingredients\?aba=tipos$/);
    await expect(page.getByRole('tab', { name: 'Tipos de ingrediente' })).toHaveAttribute(
      'data-state',
      'active',
    );
    await expect(page.getByRole('heading', { name: 'Tipos de ingrediente', exact: true })).toBeVisible();
    await expect(visibleText(page, ingredientTypeWire.nome)).toBeVisible();
    await expect(visibleText(page, secondIngredientTypeWire.nome)).toBeVisible();
    await expect(visibleText(page, '25,5 kg')).toBeVisible();
    await expect(visibleText(page, /#10/)).toBeVisible();

    assertNoUnhandledRequests();
  });

  test('lista unidades de medida na aba própria', async ({ page }) => {
    const assertNoUnhandledRequests = await installApiMocks(page, {
      'GET /api/unidade-medida': (route) => fulfillJson(route, [unitWire]),
    });

    await page.goto('/suprimentos?aba=unidades');

    await expect(page).toHaveURL(/\/ingredients\?aba=unidades$/);
    await expect(page.getByRole('tab', { name: 'Unidades de medida' })).toHaveAttribute(
      'data-state',
      'active',
    );
    await expect(visibleText(page, unitWire.nome)).toBeVisible();
    await expect(visibleText(page, unitWire.sigla)).toBeVisible();
    await expect(visibleText(page, /#20/)).toBeVisible();

    assertNoUnhandledRequests();
  });

  test('cadastra unidade de medida e refaz a consulta', async ({ page }) => {
    const units = [unitWire];
    let getAttempts = 0;
    let postAttempts = 0;
    let receivedBody: unknown;

    const assertNoUnhandledRequests = await installApiMocks(page, {
      'GET /api/unidade-medida': (route) => {
        getAttempts += 1;
        return fulfillJson(route, units);
      },
      'POST /api/unidade-medida': async (route, request) => {
        postAttempts += 1;
        receivedBody = request.postDataJSON();
        units.push({ id: 21, nome: 'Litro', sigla: 'L' });
        await fulfillEmpty(route);
      },
    });

    await page.goto('/ingredients?aba=unidades');
    await expect(visibleText(page, unitWire.nome)).toBeVisible();
    await page.getByRole('button', { name: 'Nova unidade de medida' }).click();
    await page.getByLabel(/^Nome/).fill('Litro');
    await page.getByLabel(/^Sigla/).fill('L');
    await page.getByRole('button', { name: 'Salvar unidade de medida' }).dblclick();

    await expect.poll(() => receivedBody).toEqual({ nome: 'Litro', sigla: 'L' });
    await expect(visibleText(page, 'Litro')).toBeVisible();
    expect(getAttempts).toBeGreaterThanOrEqual(2);
    expect(postAttempts).toBe(1);

    assertNoUnhandledRequests();
  });

  test('cadastra tipo de ingrediente e refaz a consulta', async ({ page }) => {
    const ingredientTypes = [ingredientTypeWire];
    let getAttempts = 0;
    let receivedBody: unknown;

    const assertNoUnhandledRequests = await installApiMocks(page, {
      'GET /api/tipo-ingrediente': (route) => {
        getAttempts += 1;
        return fulfillJson(route, ingredientTypes);
      },
      'GET /api/unidade-medida': (route) => fulfillJson(route, [unitWire]),
      'POST /api/tipo-ingrediente': async (route, request) => {
        receivedBody = request.postDataJSON();
        ingredientTypes.push({
          idTipoIngrediente: 11,
          nome: 'Fermento seco',
          quantidadeEstoque: 0,
          unidadeMedida: unitWire,
        });
        await fulfillEmpty(route);
      },
    });

    await page.goto('/ingredients');
    await expect(visibleText(page, ingredientTypeWire.nome)).toBeVisible();
    await page.getByRole('button', { name: 'Novo tipo de ingrediente' }).click();
    await page.getByLabel(/^Nome/).fill('Fermento seco');
    await page.getByLabel(/^Estoque inicial/).fill('0');
    await page.getByRole('combobox', { name: /^Unidade de medida/ }).selectOption('20');
    await page.getByRole('button', { name: 'Salvar tipo de ingrediente' }).click();

    await expect.poll(() => receivedBody).toEqual({
      nome: 'Fermento seco',
      quantidadeEstoque: 0,
      idUnidadeMedida: 20,
    });
    await expect(visibleText(page, 'Fermento seco')).toBeVisible();
    expect(getAttempts).toBeGreaterThanOrEqual(2);

    assertNoUnhandledRequests();
  });

  test('lista ingredientes comerciais com fornecedor e tipo aninhados', async ({ page }) => {
    const assertNoUnhandledRequests = await installApiMocks(page, {
      'GET /api/ingrediente': (route) => fulfillJson(route, [ingredientWire]),
    });

    await page.goto('/suppliers?aba=ingredientes');

    await expect(page).toHaveURL(/\/suppliers\?aba=ingredientes$/);
    await expect(page.getByRole('tab', { name: 'Ingredientes por fornecedor' })).toHaveAttribute(
      'data-state',
      'active',
    );
    await expect(visibleText(page, ingredientWire.nome)).toBeVisible();
    await expect(visibleText(page, supplierWire.nome)).toBeVisible();
    await expect(visibleText(page, ingredientTypeWire.nome)).toBeVisible();
    await expect(page.getByRole('columnheader', { name: /preço/i })).toHaveCount(0);

    assertNoUnhandledRequests();
  });

  test('cadastra ingrediente comercial e envia somente os campos aceitos', async ({ page }) => {
    const ingredients = [ingredientWire];
    let getAttempts = 0;
    let postAttempts = 0;
    let receivedBody: unknown;

    const assertNoUnhandledRequests = await installApiMocks(page, {
      'GET /api/ingrediente': (route) => {
        getAttempts += 1;
        return fulfillJson(route, ingredients);
      },
      'GET /api/fornecedor': (route) => fulfillJson(route, [supplierWire]),
      'GET /api/tipo-ingrediente': (route) => fulfillJson(route, [ingredientTypeWire]),
      'POST /api/ingrediente': async (route, request) => {
        postAttempts += 1;
        receivedBody = request.postDataJSON();
        ingredients.push({
          id: 31,
          nome: 'Farinha Especial',
          fornecedor: supplierWire,
          tipoIngrediente: ingredientTypeWire,
        });
        await fulfillEmpty(route);
      },
    });

    await page.goto('/suppliers?aba=ingredientes');
    await expect(visibleText(page, ingredientWire.nome)).toBeVisible();
    await page.getByRole('button', { name: 'Novo ingrediente' }).click();
    await page.getByRole('combobox', { name: /^Fornecedor/ }).selectOption('1');
    await page.getByRole('combobox', { name: /^Tipo de ingrediente/ }).selectOption('10');
    await page.getByLabel(/^Nome comercial/).fill('Farinha Especial');
    await page.getByRole('button', { name: 'Salvar ingrediente' }).click();

    await expect.poll(() => receivedBody).toEqual({
      idFornecedor: 1,
      idTipoIngrediente: 10,
      nome: 'Farinha Especial',
    });
    await expect(visibleText(page, 'Farinha Especial')).toBeVisible();
    expect(getAttempts).toBeGreaterThanOrEqual(2);
    expect(postAttempts).toBe(1);

    assertNoUnhandledRequests();
  });
});

import { HttpResponse, http } from 'msw';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/test-utils';
import { IngredientsPage } from './IngredientsPage';
import { SuppliersPage } from './SuppliersPage';

const API_BASE_URL = 'http://localhost/api';
const apiUrl = (path: string) => `${API_BASE_URL}${path}`;

const supplierWire = {
  idFornecedor: 1,
  nome: 'Distribuidora Alimentos Sul',
  cnpj: '12345678000195',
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

function LocationProbe() {
  const location = useLocation();

  return (
    <output aria-label="Localização atual">
      {location.pathname}
      {location.search}
    </output>
  );
}

function renderPage(entry = '/suppliers?aba=fornecedores') {
  return renderWithProviders(
    <MemoryRouter initialEntries={[entry]}>
      <Routes>
        <Route path="/suppliers" element={<SuppliersPage />} />
        <Route path="/ingredients" element={<IngredientsPage />} />
      </Routes>
      <LocationProbe />
    </MemoryRouter>,
  );
}

describe('páginas de suprimentos', () => {
  it('consulta fornecedores, telefones, ingredientes comerciais e tipos nas rotas corretas', async () => {
    server.use(
      http.get(apiUrl('/fornecedor'), () => HttpResponse.json([supplierWire])),
      http.get(apiUrl('/telefone-fornecedor'), () => HttpResponse.json([supplierPhoneWire])),
      http.get(apiUrl('/ingrediente'), () => HttpResponse.json([ingredientWire])),
      http.get(apiUrl('/tipo-ingrediente'), () => HttpResponse.json([ingredientTypeWire])),
    );
    const user = userEvent.setup();

    const view = renderPage();

    expect(await screen.findAllByText(supplierWire.nome)).not.toHaveLength(0);
    expect(await screen.findAllByText('(44) 99999-8888')).not.toHaveLength(0);

    await user.click(screen.getByRole('tab', { name: 'Ingredientes por fornecedor' }));
    expect(await screen.findAllByText(ingredientWire.nome)).not.toHaveLength(0);
    expect(screen.getByRole('tab', { name: 'Ingredientes por fornecedor' })).toHaveAttribute(
      'data-state',
      'active',
    );
    expect(screen.getByLabelText('Localização atual')).toHaveTextContent(
      '/suppliers?aba=ingredientes',
    );

    view.unmount();
    renderPage('/ingredients');
    expect(await screen.findByRole('heading', { name: 'Tipos de ingrediente' }))
      .toBeInTheDocument();
    expect(await screen.findAllByText(ingredientTypeWire.nome)).not.toHaveLength(0);
    expect(await screen.findAllByText('25,5 kg')).not.toHaveLength(0);
  });

  it('filtra fornecedores e recupera uma consulta que falhou', async () => {
    let attempts = 0;
    server.use(
      http.get(apiUrl('/fornecedor'), () => {
        attempts += 1;
        return attempts === 1
          ? HttpResponse.json({ message: 'Serviço indisponível' }, { status: 503 })
          : HttpResponse.json([supplierWire]);
      }),
      http.get(apiUrl('/telefone-fornecedor'), () => HttpResponse.json([])),
    );
    const user = userEvent.setup();

    renderPage();

    expect(await screen.findByText('Não foi possível carregar os dados')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(await screen.findAllByText(supplierWire.nome)).not.toHaveLength(0);

    await user.type(screen.getByRole('searchbox', { name: 'Buscar fornecedores' }), 'inexistente');
    expect(await screen.findByText('Nenhum fornecedor encontrado')).toBeInTheDocument();
  });

  it('cadastra fornecedor com CNPJ canônico e recarrega a lista', async () => {
    const suppliers = [supplierWire];
    let receivedBody: unknown;
    let getAttempts = 0;
    server.use(
      http.get(apiUrl('/fornecedor'), () => {
        getAttempts += 1;
        return HttpResponse.json(suppliers);
      }),
      http.get(apiUrl('/telefone-fornecedor'), () => HttpResponse.json([])),
      http.post(apiUrl('/fornecedor'), async ({ request }) => {
        receivedBody = await request.json();
        suppliers.push({
          idFornecedor: 2,
          nome: 'Moinho Central',
          cnpj: '12345678000195',
        });
        return new HttpResponse(null, { status: 200 });
      }),
    );
    const user = userEvent.setup();

    renderPage();
    await screen.findAllByText(supplierWire.nome);
    await user.click(screen.getByRole('button', { name: 'Novo fornecedor' }));
    await user.type(screen.getByLabelText(/Razão social ou nome/), 'Moinho Central');
    await user.type(screen.getByLabelText(/^CNPJ/), '12345678000195');
    await user.click(screen.getByRole('button', { name: 'Salvar fornecedor' }));

    await waitFor(() => {
      expect(receivedBody).toEqual({ nome: 'Moinho Central', cnpj: '12345678000195' });
    });
    expect(await screen.findAllByText('Moinho Central')).not.toHaveLength(0);
    expect(getAttempts).toBeGreaterThanOrEqual(2);
  });

  it('vincula um telefone a um fornecedor e recarrega os telefones', async () => {
    const phones = [supplierPhoneWire];
    let receivedBody: unknown;
    let getAttempts = 0;
    server.use(
      http.get(apiUrl('/fornecedor'), () => HttpResponse.json([supplierWire])),
      http.get(apiUrl('/telefone-fornecedor'), () => {
        getAttempts += 1;
        return HttpResponse.json(phones);
      }),
      http.post(apiUrl('/telefone-fornecedor'), async ({ request }) => {
        receivedBody = await request.json();
        phones.push({ telefone: '44988887777', fornecedor: supplierWire });
        return new HttpResponse(null, { status: 200 });
      }),
    );
    const user = userEvent.setup();

    renderPage();
    await screen.findAllByText(supplierWire.nome);
    await user.click(screen.getByRole('button', { name: 'Novo telefone' }));
    await user.selectOptions(
      screen.getByRole('combobox', { name: /^Fornecedor/ }),
      '1',
    );
    await user.type(screen.getByRole('textbox', { name: 'Telefone' }), '44988887777');
    await user.click(screen.getByRole('button', { name: 'Salvar telefone' }));

    await waitFor(() => {
      expect(receivedBody).toEqual({ telefone: '44988887777', idFornecedor: 1 });
    });
    expect(await screen.findAllByText('(44) 98888-7777')).not.toHaveLength(0);
    expect(getAttempts).toBeGreaterThanOrEqual(2);
  });

  it('cadastra um tipo de ingrediente e recarrega a lista', async () => {
    const ingredientTypes = [ingredientTypeWire];
    let receivedBody: unknown;
    let getAttempts = 0;
    server.use(
      http.get(apiUrl('/tipo-ingrediente'), () => {
        getAttempts += 1;
        return HttpResponse.json(ingredientTypes);
      }),
      http.get(apiUrl('/unidade-medida'), () => HttpResponse.json([unitWire])),
      http.post(apiUrl('/tipo-ingrediente'), async ({ request }) => {
        receivedBody = await request.json();
        ingredientTypes.push({
          idTipoIngrediente: 11,
          nome: 'Fermento biológico',
          quantidadeEstoque: 0,
          unidadeMedida: unitWire,
        });
        return new HttpResponse(null, { status: 200 });
      }),
    );
    const user = userEvent.setup();

    renderPage('/ingredients');
    await screen.findAllByText(ingredientTypeWire.nome);
    await user.click(screen.getByRole('button', { name: 'Novo tipo de ingrediente' }));
    await user.type(screen.getByLabelText(/^Nome/), 'Fermento biológico');
    await user.type(screen.getByLabelText(/^Estoque inicial/), '0');
    await user.selectOptions(screen.getByRole('combobox', { name: /^Unidade de medida/ }), '20');
    await user.click(screen.getByRole('button', { name: 'Salvar tipo de ingrediente' }));

    await waitFor(() => {
      expect(receivedBody).toEqual({
        nome: 'Fermento biológico',
        quantidadeEstoque: 0,
        idUnidadeMedida: 20,
      });
    });
    expect(await screen.findAllByText('Fermento biológico')).not.toHaveLength(0);
    expect(getAttempts).toBeGreaterThanOrEqual(2);
  });

  it('associa ao estoque o erro de precisão antes de chamar a API', async () => {
    let postAttempts = 0;
    server.use(
      http.get(apiUrl('/tipo-ingrediente'), () => HttpResponse.json([])),
      http.get(apiUrl('/unidade-medida'), () => HttpResponse.json([unitWire])),
      http.post(apiUrl('/tipo-ingrediente'), () => {
        postAttempts += 1;
        return new HttpResponse(null, { status: 200 });
      }),
    );
    const user = userEvent.setup();

    renderPage('/ingredients');
    await screen.findByText('Nenhum tipo de ingrediente cadastrado');
    await user.click(screen.getByRole('button', { name: 'Novo tipo de ingrediente' }));
    await user.type(screen.getByLabelText(/^Nome/), 'Fermento biológico');
    await user.type(screen.getByLabelText(/^Estoque inicial/), '1,1234');
    await user.selectOptions(screen.getByRole('combobox', { name: /^Unidade de medida/ }), '20');
    await user.click(screen.getByRole('button', { name: 'Salvar tipo de ingrediente' }));

    expect(await screen.findByText('A quantidade deve ter no máximo 3 casas decimais.'))
      .toHaveAttribute('role', 'alert');
    expect(postAttempts).toBe(0);
  });

  it('mantém as abas de tipos e unidades de medida na URL e permite filtrar unidades', async () => {
    server.use(
      http.get(apiUrl('/tipo-ingrediente'), () => HttpResponse.json([ingredientTypeWire])),
      http.get(apiUrl('/unidade-medida'), () => HttpResponse.json([
        unitWire,
        { id: 21, nome: 'Litro', sigla: 'L' },
      ])),
    );
    const user = userEvent.setup();

    renderPage('/ingredients');

    expect(await screen.findByRole('heading', { name: 'Tipos de ingrediente' }))
      .toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByLabelText('Localização atual')).toHaveTextContent(
        '/ingredients?aba=tipos',
      );
    });

    await user.click(screen.getByRole('tab', { name: 'Unidades de medida' }));
    expect(await screen.findByRole('heading', { name: 'Unidades de medida' }))
      .toBeInTheDocument();
    expect(screen.getByLabelText('Localização atual')).toHaveTextContent(
      '/ingredients?aba=unidades',
    );
    expect(await screen.findAllByText('Quilograma')).not.toHaveLength(0);

    await user.type(
      screen.getByRole('searchbox', { name: 'Buscar unidades de medida' }),
      'Litro',
    );
    expect(await screen.findAllByText('Litro')).not.toHaveLength(0);
    expect(screen.queryByText('Quilograma')).not.toBeInTheDocument();
  });

  it('cadastra unidade de medida e recarrega a lista', async () => {
    const units = [unitWire];
    let receivedBody: unknown;
    let getAttempts = 0;
    server.use(
      http.get(apiUrl('/unidade-medida'), () => {
        getAttempts += 1;
        return HttpResponse.json(units);
      }),
      http.post(apiUrl('/unidade-medida'), async ({ request }) => {
        receivedBody = await request.json();
        units.push({ id: 21, nome: 'Litro', sigla: 'L' });
        return new HttpResponse(null, { status: 200 });
      }),
    );
    const user = userEvent.setup();

    renderPage('/ingredients?aba=unidades');
    await screen.findAllByText(unitWire.nome);
    await user.click(screen.getByRole('button', { name: 'Nova unidade de medida' }));
    await user.type(screen.getByLabelText(/^Nome/), 'Litro');
    await user.type(screen.getByLabelText(/^Sigla/), 'L');
    await user.click(screen.getByRole('button', { name: 'Salvar unidade de medida' }));

    await waitFor(() => {
      expect(receivedBody).toEqual({ nome: 'Litro', sigla: 'L' });
    });
    expect(await screen.findAllByText('Litro')).not.toHaveLength(0);
    expect(getAttempts).toBeGreaterThanOrEqual(2);
  });

  it('mantém o diálogo protegido enquanto o cadastro está em andamento', async () => {
    let releasePost: (() => void) | undefined;
    const postGate = new Promise<void>((resolve) => {
      releasePost = resolve;
    });
    server.use(
      http.get(apiUrl('/unidade-medida'), () => HttpResponse.json([unitWire])),
      http.post(apiUrl('/unidade-medida'), async () => {
        await postGate;
        return new HttpResponse(null, { status: 200 });
      }),
    );
    const user = userEvent.setup();

    renderPage('/ingredients?aba=unidades');
    await screen.findAllByText(unitWire.nome);
    await user.click(screen.getByRole('button', { name: 'Nova unidade de medida' }));
    await user.type(screen.getByLabelText(/^Nome/), 'Litro');
    await user.type(screen.getByLabelText(/^Sigla/), 'L');
    await user.click(screen.getByRole('button', { name: 'Salvar unidade de medida' }));
    await screen.findByRole('button', { name: 'Salvando…' });

    await user.keyboard('{Escape}');
    expect(screen.getByRole('dialog', { name: 'Cadastrar unidade de medida' }))
      .toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Fechar janela' })).toBeDisabled();

    releasePost?.();
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Cadastrar unidade de medida' }))
        .not.toBeInTheDocument();
    });
  });

  it('cadastra ingrediente comercial sem preço ou quantidade de embalagem e recarrega a lista', async () => {
    const ingredients = [ingredientWire];
    let receivedBody: unknown;
    let getAttempts = 0;
    server.use(
      http.get(apiUrl('/ingrediente'), () => {
        getAttempts += 1;
        return HttpResponse.json(ingredients);
      }),
      http.get(apiUrl('/fornecedor'), () => HttpResponse.json([supplierWire])),
      http.get(apiUrl('/tipo-ingrediente'), () => HttpResponse.json([ingredientTypeWire])),
      http.post(apiUrl('/ingrediente'), async ({ request }) => {
        receivedBody = await request.json();
        ingredients.push({
          id: 31,
          nome: 'Farinha Especial',
          fornecedor: supplierWire,
          tipoIngrediente: ingredientTypeWire,
        });
        return new HttpResponse(null, { status: 200 });
      }),
    );
    const user = userEvent.setup();

    renderPage('/suppliers?aba=ingredientes');
    await screen.findAllByText(ingredientWire.nome);
    await user.click(screen.getByRole('button', { name: 'Novo ingrediente' }));
    await user.selectOptions(await screen.findByRole('combobox', { name: /^Fornecedor/ }), '1');
    await user.selectOptions(screen.getByRole('combobox', { name: /^Tipo de ingrediente/ }), '10');
    await user.type(screen.getByLabelText(/^Nome comercial/), 'Farinha Especial');
    await user.click(screen.getByRole('button', { name: 'Salvar ingrediente' }));

    await waitFor(() => {
      expect(receivedBody).toEqual({
        idFornecedor: 1,
        idTipoIngrediente: 10,
        nome: 'Farinha Especial',
      });
    });
    expect(await screen.findAllByText('Farinha Especial')).not.toHaveLength(0);
    expect(getAttempts).toBeGreaterThanOrEqual(2);
  });

  it('bloqueia somente o cadastro de ingrediente quando faltam fornecedores ou tipos', async () => {
    server.use(
      http.get(apiUrl('/ingrediente'), () => HttpResponse.json([])),
      http.get(apiUrl('/fornecedor'), () => HttpResponse.json([])),
      http.get(apiUrl('/tipo-ingrediente'), () => HttpResponse.json([])),
    );
    const user = userEvent.setup();

    renderPage('/suppliers?aba=ingredientes');
    await screen.findByText('Nenhum ingrediente comercial cadastrado');
    await user.click(screen.getByRole('button', { name: 'Novo ingrediente' }));

    expect(await screen.findByRole('status')).toHaveTextContent(/fornecedor|tipo de ingrediente/i);
    expect(screen.queryByRole('button', { name: 'Salvar ingrediente' })).not.toBeInTheDocument();
  });
});

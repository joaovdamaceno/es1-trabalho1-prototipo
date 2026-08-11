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

const ingredientWire = {
  idIngrediente: 10,
  nome: 'Farinha de trigo',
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
  it('consulta fornecedores, ofertas e ingredientes nas páginas roteadas e persiste a aba na URL', async () => {
    server.use(
      http.get(apiUrl('/fornecedor'), () => HttpResponse.json([supplierWire])),
      http.get(apiUrl('/ingrediente'), () => HttpResponse.json([ingredientWire])),
      http.get(apiUrl('/ingrediente-fornecedor'), () => HttpResponse.json([offerWire])),
    );
    const user = userEvent.setup();

    const view = renderPage();

    expect(await screen.findAllByText(supplierWire.nome)).not.toHaveLength(0);
    await user.click(screen.getByRole('tab', { name: 'Ofertas' }));
    expect(await screen.findAllByText(offerWire.nome)).not.toHaveLength(0);
    expect(screen.getByRole('tab', { name: 'Ofertas' })).toHaveAttribute('data-state', 'active');
    expect(screen.getByLabelText('Localização atual')).toHaveTextContent(
      '/suppliers?aba=ofertas',
    );

    view.unmount();
    renderPage('/ingredients');
    expect(await screen.findAllByText(ingredientWire.nome)).not.toHaveLength(0);
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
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
    );
    const user = userEvent.setup();

    renderPage();

    expect(await screen.findByText('Não foi possível carregar os dados')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(await screen.findAllByText(supplierWire.nome)).not.toHaveLength(0);

    await user.type(screen.getByRole('searchbox', { name: 'Buscar fornecedores' }), 'inexistente');
    expect(await screen.findByText('Nenhum fornecedor encontrado')).toBeInTheDocument();
  });

  it('apresenta uma orientação quando a lista está vazia', async () => {
    server.use(http.get(apiUrl('/fornecedor'), () => HttpResponse.json([])));

    renderPage();

    expect(await screen.findByText('Nenhum fornecedor cadastrado')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Novo fornecedor' })).toBeEnabled();
  });

  it('bloqueia somente a oferta quando faltam ingredientes e unidades', async () => {
    server.use(
      http.get(apiUrl('/ingrediente-fornecedor'), () => HttpResponse.json([])),
      http.get(apiUrl('/fornecedor'), () => HttpResponse.json([supplierWire])),
      http.get(apiUrl('/ingrediente'), () => HttpResponse.json([])),
      http.get(apiUrl('/unidade-medida'), () => HttpResponse.json([])),
    );
    const user = userEvent.setup();

    renderPage('/suppliers?aba=ofertas');
    await screen.findByText('Nenhuma oferta vinculada');
    await user.click(screen.getByRole('button', { name: 'Nova oferta' }));

    expect(await screen.findByText(/carga inicial de ingredientes e unidades/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Salvar oferta' })).not.toBeInTheDocument();
  });

  it('cadastra fornecedor com CNPJ canônico e recarrega a lista', async () => {
    const suppliers = [supplierWire];
    let receivedBody: unknown;
    server.use(
      http.get(apiUrl('/fornecedor'), () => HttpResponse.json(suppliers)),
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
  });

  it('cadastra uma oferta usando os dados de referência do back-end', async () => {
    const offers = [offerWire];
    let receivedBody: unknown;
    server.use(
      http.get(apiUrl('/ingrediente-fornecedor'), () => HttpResponse.json(offers)),
      http.get(apiUrl('/fornecedor'), () => HttpResponse.json([supplierWire])),
      http.get(apiUrl('/ingrediente'), () => HttpResponse.json([ingredientWire])),
      http.get(apiUrl('/unidade-medida'), () => HttpResponse.json([unitWire])),
      http.post(apiUrl('/ingrediente-fornecedor'), async ({ request }) => {
        receivedBody = await request.json();
        offers.push({
          ...offerWire,
          id: 31,
          nome: 'Farinha Especial 10 kg',
          quantidade: 10,
          preco: 42.5,
        });
        return new HttpResponse(null, { status: 200 });
      }),
    );
    const user = userEvent.setup();

    renderPage('/suppliers?aba=ofertas');
    await screen.findAllByText(offerWire.nome);
    await user.click(screen.getByRole('button', { name: 'Nova oferta' }));
    await user.selectOptions(await screen.findByRole('combobox', { name: /^Fornecedor/ }), '1');
    await user.selectOptions(screen.getByRole('combobox', { name: /^Ingrediente/ }), '10');
    await user.type(screen.getByLabelText(/Nome\/apresentação comercial/), 'Farinha Especial 10 kg');
    await user.type(screen.getByLabelText(/^Quantidade/), '10');
    await user.selectOptions(screen.getByRole('combobox', { name: /^Unidade/ }), '20');
    await user.type(screen.getByLabelText(/Preço/), '42.50');
    await user.click(screen.getByRole('button', { name: 'Salvar oferta' }));

    await waitFor(() => {
      expect(receivedBody).toEqual({
        idFornecedor: 1,
        idUnidadeMedida: 20,
        idIngrediente: 10,
        preco: 42.5,
        quantidade: 10,
        nome: 'Farinha Especial 10 kg',
      });
    });
    expect(await screen.findAllByText('Farinha Especial 10 kg')).not.toHaveLength(0);
  });
});

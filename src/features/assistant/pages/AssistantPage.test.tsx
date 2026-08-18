import { HttpResponse, http } from 'msw';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/test-utils';
import { AssistantPage } from './AssistantPage';

const endpoint = 'http://localhost/api/chat';

describe('AssistantPage', () => {
  beforeAll(() => {
    vi.stubGlobal(
      'requestAnimationFrame',
      (callback: FrameRequestCallback) => {
        callback(0);
        return 0;
      },
    );
  });

  afterAll(() => {
    vi.unstubAllGlobals();
  });

  it('mantém o estado vazio e não envia mensagens sem conteúdo', async () => {
    let postAttempts = 0;
    server.use(
      http.post(endpoint, () => {
        postAttempts += 1;
        return HttpResponse.json({ resposta: 'Resposta inesperada' });
      }),
    );
    const user = userEvent.setup();

    renderWithProviders(<AssistantPage />);

    expect(screen.getByText('Nenhuma mensagem ainda')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Enviar mensagem' })).toBeDisabled();

    const messageInput = screen.getByRole('textbox', { name: 'Mensagem' });
    await user.type(messageInput, '   ');
    await user.keyboard('{Enter}');

    expect(postAttempts).toBe(0);
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });

  it('envia somente a mensagem e apresenta as falas do usuário e do assistente', async () => {
    let receivedBody: unknown;
    server.use(
      http.post(endpoint, async ({ request }) => {
        receivedBody = await request.json();
        return HttpResponse.json({ resposta: 'Há farinha e fermento cadastrados.' });
      }),
    );
    const user = userEvent.setup();

    renderWithProviders(<AssistantPage />);

    const messageInput = screen.getByRole('textbox', { name: 'Mensagem' });
    await user.type(messageInput, '  Quais ingredientes estão cadastrados?  ');
    await user.keyboard('{Enter}');

    expect(
      await screen.findByRole('article', { name: 'Mensagem de Assistente' }),
    ).toHaveTextContent('Há farinha e fermento cadastrados.');
    expect(screen.getByRole('article', { name: 'Mensagem de Você' })).toHaveTextContent(
      'Quais ingredientes estão cadastrados?',
    );
    expect(receivedBody).toEqual({
      mensagem: 'Quais ingredientes estão cadastrados?',
    });
    expect(messageInput).toHaveValue('');
    expect(messageInput).toHaveFocus();
  });

  it('exibe o carregamento e bloqueia um envio duplicado', async () => {
    let postAttempts = 0;
    let releaseResponse: (() => void) | undefined;
    const responseGate = new Promise<void>((resolve) => {
      releaseResponse = resolve;
    });
    server.use(
      http.post(endpoint, async () => {
        postAttempts += 1;
        await responseGate;
        return HttpResponse.json({ resposta: 'Resposta única.' });
      }),
    );
    const user = userEvent.setup();

    renderWithProviders(<AssistantPage />);

    const messageInput = screen.getByRole('textbox', { name: 'Mensagem' });
    const submitButton = screen.getByRole('button', { name: 'Enviar mensagem' });
    await user.type(messageInput, 'Mensagem enviada duas vezes');
    await user.dblClick(submitButton);

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Assistente está respondendo…',
    );
    expect(messageInput).toBeDisabled();
    expect(submitButton).toBeDisabled();
    await waitFor(() => expect(postAttempts).toBe(1));

    releaseResponse?.();

    expect(await screen.findByText('Resposta única.')).toBeInTheDocument();
    expect(postAttempts).toBe(1);
  });

  it('mantém a mensagem e permite tentar novamente após uma falha', async () => {
    let postAttempts = 0;
    const receivedBodies: unknown[] = [];
    server.use(
      http.post(endpoint, async ({ request }) => {
        postAttempts += 1;
        receivedBodies.push(await request.json());

        return postAttempts === 1
          ? HttpResponse.json(
              { message: 'Serviço de IA indisponível.' },
              { status: 503 },
            )
          : HttpResponse.json({ resposta: 'Serviço recuperado.' });
      }),
    );
    const user = userEvent.setup();

    renderWithProviders(<AssistantPage />);

    await user.type(
      screen.getByRole('textbox', { name: 'Mensagem' }),
      'Consulte meus fornecedores',
    );
    await user.click(screen.getByRole('button', { name: 'Enviar mensagem' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Serviço de IA indisponível.',
    );
    expect(screen.getAllByRole('article', { name: 'Mensagem de Você' })).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));

    expect(await screen.findByText('Serviço recuperado.')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getAllByRole('article', { name: 'Mensagem de Você' })).toHaveLength(1);
    expect(postAttempts).toBe(2);
    expect(receivedBodies).toEqual([
      { mensagem: 'Consulte meus fornecedores' },
      { mensagem: 'Consulte meus fornecedores' },
    ]);
  });
});

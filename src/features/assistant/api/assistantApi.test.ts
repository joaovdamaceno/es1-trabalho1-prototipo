import { http, HttpResponse } from 'msw';
import { apiClient } from '@/shared/api';
import { server } from '@/test/msw/server';
import {
  AssistantConfigurationError,
  AssistantContractError,
  sendAssistantMessage,
} from './assistantApi';

const endpoint = 'http://localhost/api/chat';

describe('assistantApi', () => {
  it('envia somente a mensagem normalizada e aceita a resposta canônica', async () => {
    let receivedBody: unknown;
    server.use(
      http.post(endpoint, async ({ request }) => {
        receivedBody = await request.json();
        return HttpResponse.json({ resposta: '  Olá! Como posso ajudar?  ' });
      }),
    );

    await expect(
      sendAssistantMessage('  Preciso consultar os ingredientes.  ', { endpoint }),
    ).resolves.toEqual({ message: 'Olá! Como posso ajudar?' });
    expect(receivedBody).toEqual({
      mensagem: 'Preciso consultar os ingredientes.',
    });
  });

  it('aceita texto puro como resposta', async () => {
    server.use(
      http.post(
        endpoint,
        () => new HttpResponse('  Esta é a resposta da IA.  ', {
          headers: { 'Content-Type': 'text/plain' },
        }),
      ),
    );

    await expect(sendAssistantMessage('Olá', { endpoint })).resolves.toEqual({
      message: 'Esta é a resposta da IA.',
    });
  });

  it.each([
    ['um corpo vazio', undefined],
    ['um texto vazio', '   '],
    ['um objeto sem resposta', { message: 'sem o campo esperado' }],
    ['uma resposta vazia', { resposta: '   ' }],
  ])('rejeita %s como resposta inválida', async (_description, response) => {
    server.use(
      http.post(endpoint, () => {
        if (response === undefined) {
          return new HttpResponse(null, { status: 204 });
        }

        if (typeof response === 'string') {
          return new HttpResponse(response, {
            headers: { 'Content-Type': 'text/plain' },
          });
        }

        return HttpResponse.json(response);
      }),
    );

    await expect(sendAssistantMessage('Teste', { endpoint })).rejects.toBeInstanceOf(
      AssistantContractError,
    );
  });

  it('rejeita mensagem de entrada vazia sem chamar a API', async () => {
    const postSpy = vi.spyOn(apiClient, 'post');

    await expect(sendAssistantMessage('   ', { endpoint })).rejects.toBeInstanceOf(
      AssistantContractError,
    );
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('exige a configuração do endpoint', async () => {
    const postSpy = vi.spyOn(apiClient, 'post');

    await expect(sendAssistantMessage('Olá', { endpoint: '' })).rejects.toBeInstanceOf(
      AssistantConfigurationError,
    );
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('repassa o AbortSignal ao cliente HTTP', async () => {
    const controller = new AbortController();
    const postSpy = vi
      .spyOn(apiClient, 'post')
      .mockResolvedValue({ resposta: 'Resposta' });

    await expect(
      sendAssistantMessage('Mensagem', { endpoint, signal: controller.signal }),
    ).resolves.toEqual({ message: 'Resposta' });
    expect(postSpy).toHaveBeenCalledWith(
      endpoint,
      { mensagem: 'Mensagem' },
      { signal: controller.signal, timeoutMs: 60_000 },
    );
  });

  it('permite sobrescrever o timeout específico do assistente', async () => {
    const postSpy = vi
      .spyOn(apiClient, 'post')
      .mockResolvedValue({ resposta: 'Resposta' });

    await sendAssistantMessage('Mensagem', { endpoint, timeoutMs: 5_000 });

    expect(postSpy).toHaveBeenCalledWith(
      endpoint,
      { mensagem: 'Mensagem' },
      { timeoutMs: 5_000 },
    );
  });
});

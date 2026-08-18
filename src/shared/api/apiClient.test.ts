import { ApiClient } from './apiClient';

describe('ApiClient', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('aceita respostas de sucesso com corpo vazio', async () => {
    const fetchImplementation = vi.fn().mockResolvedValue(
      new Response(null, { status: 200 }),
    );
    const client = new ApiClient({
      baseUrl: '/api',
      fetchImplementation: fetchImplementation as unknown as typeof fetch,
    });

    await expect(client.post('/fornecedor', { nome: 'Fornecedor' })).resolves.toBeUndefined();
    expect(fetchImplementation).toHaveBeenCalledWith(
      '/api/fornecedor',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ nome: 'Fornecedor' }),
      }),
    );
  });

  it('normaliza status e mensagem de erros HTTP', async () => {
    const fetchImplementation = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: 'Dados inválidos' }), {
        status: 422,
        statusText: 'Unprocessable Entity',
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    const client = new ApiClient({
      baseUrl: '/api',
      fetchImplementation: fetchImplementation as unknown as typeof fetch,
    });

    const request = client.get('/fornecedor');

    await expect(request).rejects.toMatchObject({
      name: 'ApiError',
      kind: 'http',
      status: 422,
      message: 'Dados inválidos',
      url: '/api/fornecedor',
    });
  });

  it.each([
    'http://ia.example.com/chat',
    'https://ia.example.com/chat',
  ])('usa a URL absoluta %s sem concatenar a URL base', async (absoluteUrl) => {
    const fetchImplementation = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: 'Olá' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    const client = new ApiClient({
      baseUrl: '/api',
      fetchImplementation: fetchImplementation as unknown as typeof fetch,
    });

    await expect(
      client.post(absoluteUrl, { message: 'Oi' }),
    ).resolves.toEqual({ message: 'Olá' });
    expect(fetchImplementation).toHaveBeenCalledWith(
      absoluteUrl,
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ message: 'Oi' }),
      }),
    );
  });

  it('não duplica uma base relativa que já faz parte do caminho', async () => {
    const fetchImplementation = vi.fn().mockResolvedValue(
      new Response(null, { status: 204 }),
    );
    const client = new ApiClient({
      baseUrl: '/api',
      fetchImplementation: fetchImplementation as unknown as typeof fetch,
    });

    await client.post('/api/chat', { mensagem: 'Olá' });

    expect(fetchImplementation).toHaveBeenCalledWith(
      '/api/chat',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('preserva a classificação HTTP quando o corpo de erro contém JSON inválido', async () => {
    const fetchImplementation = vi.fn().mockResolvedValue(
      new Response('{incompleto', {
        status: 500,
        statusText: 'Internal Server Error',
        headers: { 'Content-Type': 'application/problem+json' },
      }),
    );
    const client = new ApiClient({
      baseUrl: '/api',
      fetchImplementation: fetchImplementation as unknown as typeof fetch,
    });

    await expect(client.get('/fornecedor')).rejects.toMatchObject({
      kind: 'http',
      status: 500,
      message: 'A API respondeu com status 500.',
      details: { raw: '{incompleto' },
    });
  });

  it('normaliza falhas de rede', async () => {
    const fetchImplementation = vi.fn().mockRejectedValue(new TypeError('fetch failed'));
    const client = new ApiClient({
      baseUrl: '/api',
      fetchImplementation: fetchImplementation as unknown as typeof fetch,
    });

    await expect(client.get('/fornecedor')).rejects.toMatchObject({
      kind: 'network',
      status: undefined,
      url: '/api/fornecedor',
    });
  });

  it('distingue timeout de uma falha genérica de rede', async () => {
    vi.useFakeTimers();
    const fetchImplementation = vi.fn(
      (_input: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'));
          }, { once: true });
        }),
    );
    const client = new ApiClient({
      baseUrl: '/api',
      defaultTimeoutMs: 50,
      fetchImplementation: fetchImplementation as unknown as typeof fetch,
    });

    const request = client.get('/fornecedor');
    const handledRequest = request.catch((error: unknown) => error);
    await vi.advanceTimersByTimeAsync(50);

    await expect(handledRequest).resolves.toMatchObject({
      kind: 'timeout',
      status: undefined,
      url: '/api/fornecedor',
    });
  });
});

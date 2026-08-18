const DEFAULT_API_BASE_URL = '/api';
const DEFAULT_TIMEOUT_MS = 10_000;

export type ApiErrorKind =
  | 'http'
  | 'network'
  | 'timeout'
  | 'aborted'
  | 'invalid-response';

interface ApiErrorOptions {
  kind: ApiErrorKind;
  method: string;
  url: string;
  status?: number;
  statusText?: string;
  details?: unknown;
  cause?: unknown;
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly method: string;
  readonly url: string;
  readonly status: number | undefined;
  readonly statusText: string | undefined;
  readonly details?: unknown;

  constructor(message: string, options: ApiErrorOptions) {
    super(message, { cause: options.cause });
    this.name = 'ApiError';
    this.kind = options.kind;
    this.method = options.method;
    this.url = options.url;
    this.status = options.status;
    this.statusText = options.statusText;
    this.details = options.details;
  }
}

export const isApiError = (error: unknown): error is ApiError => error instanceof ApiError;

export interface ApiRequestOptions
  extends Omit<RequestInit, 'body' | 'method' | 'signal'> {
  body?: unknown;
  method?: string;
  signal?: AbortSignal;
  timeoutMs?: number;
}

interface ApiClientOptions {
  baseUrl?: string;
  defaultTimeoutMs?: number;
  fetchImplementation?: typeof fetch;
}

const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

export const API_BASE_URL = configuredBaseUrl || DEFAULT_API_BASE_URL;

const isAbsoluteHttpUrl = (path: string) => /^https?:\/\//i.test(path);

const joinUrl = (baseUrl: string, path: string) => {
  if (isAbsoluteHttpUrl(path)) {
    return path;
  }

  const normalizedBaseUrl = baseUrl.replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  if (
    normalizedBaseUrl.startsWith('/') &&
    (normalizedPath === normalizedBaseUrl ||
      normalizedPath.startsWith(`${normalizedBaseUrl}/`))
  ) {
    return normalizedPath;
  }

  return `${normalizedBaseUrl}${normalizedPath}` || '/';
};

const getPayloadMessage = (payload: unknown, fallback: string) => {
  if (typeof payload === 'string' && payload.trim()) {
    return payload.trim();
  }

  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;

    for (const key of ['message', 'detail', 'error', 'title']) {
      const value = record[key];
      if (typeof value === 'string' && value.trim()) {
        return value.trim();
      }
    }
  }

  return fallback;
};

const readResponsePayload = async (
  response: Response,
  method: string,
  url: string,
) => {
  if (response.status === 204 || response.status === 205) {
    return undefined;
  }

  const text = await response.text();
  if (!text.trim()) {
    return undefined;
  }

  const contentType = (response.headers.get('content-type') ?? '').toLowerCase();
  if (!contentType.includes('json')) {
    return text;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch (cause) {
    if (!response.ok) {
      return { raw: text };
    }

    throw new ApiError('A API retornou um JSON inválido.', {
      kind: 'invalid-response',
      method,
      url,
      status: response.status,
      statusText: response.statusText,
      details: text,
      cause,
    });
  }
};

export class ApiClient {
  private readonly baseUrl: string;
  private readonly defaultTimeoutMs: number;
  private readonly fetchImplementation: typeof fetch;

  constructor(options: ApiClientOptions = {}) {
    this.baseUrl = options.baseUrl ?? API_BASE_URL;
    this.defaultTimeoutMs = options.defaultTimeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.fetchImplementation = options.fetchImplementation ?? globalThis.fetch.bind(globalThis);
  }

  get<T>(path: string, options?: Omit<ApiRequestOptions, 'body' | 'method'>) {
    return this.request<T>(path, { ...(options ?? {}), method: 'GET' });
  }

  post<T = void>(
    path: string,
    body: unknown,
    options?: Omit<ApiRequestOptions, 'body' | 'method'>,
  ) {
    return this.request<T>(path, { ...(options ?? {}), method: 'POST', body });
  }

  async request<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
    const {
      body,
      headers: providedHeaders,
      method = 'GET',
      signal: externalSignal,
      timeoutMs = this.defaultTimeoutMs,
      ...requestInit
    } = options;
    const url = joinUrl(this.baseUrl, path);
    const normalizedMethod = method.toUpperCase();
    const controller = new AbortController();
    let timedOut = false;

    const abortFromExternalSignal = () => controller.abort(externalSignal?.reason);
    if (externalSignal?.aborted) {
      abortFromExternalSignal();
    } else {
      externalSignal?.addEventListener('abort', abortFromExternalSignal, { once: true });
    }

    const timeoutId = globalThis.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);

    const headers = new Headers(providedHeaders);
    if (!headers.has('Accept')) {
      headers.set('Accept', 'application/json');
    }
    if (body !== undefined && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    try {
      const serializedBody = body === undefined
        ? {}
        : { body: JSON.stringify(body) };
      const response = await this.fetchImplementation(url, {
        ...requestInit,
        method: normalizedMethod,
        headers,
        ...serializedBody,
        signal: controller.signal,
      });
      const payload = await readResponsePayload(response, normalizedMethod, url);

      if (!response.ok) {
        const fallbackMessage = `A API respondeu com status ${response.status}.`;
        throw new ApiError(getPayloadMessage(payload, fallbackMessage), {
          kind: 'http',
          method: normalizedMethod,
          url,
          status: response.status,
          statusText: response.statusText,
          details: payload,
        });
      }

      return payload as T;
    } catch (error) {
      if (isApiError(error)) {
        throw error;
      }

      if (controller.signal.aborted) {
        if (timedOut) {
          throw new ApiError(`A requisição excedeu o limite de ${timeoutMs} ms.`, {
            kind: 'timeout',
            method: normalizedMethod,
            url,
            cause: error,
          });
        }

        throw new ApiError('A requisição foi cancelada.', {
          kind: 'aborted',
          method: normalizedMethod,
          url,
          cause: error,
        });
      }

      throw new ApiError('Não foi possível conectar à API.', {
        kind: 'network',
        method: normalizedMethod,
        url,
        cause: error,
      });
    } finally {
      globalThis.clearTimeout(timeoutId);
      externalSignal?.removeEventListener('abort', abortFromExternalSignal);
    }
  }
}

export const apiClient = new ApiClient();

import { apiClient } from '@/shared/api';
import type {
  AssistantMessageRequest,
  AssistantMessageResponse,
  AssistantMessageResponseDTO,
  AssistantRequestOptions,
} from '../types';

const DEFAULT_ASSISTANT_ENDPOINT = '/chat';
export const ASSISTANT_TIMEOUT_MS = 60_000;
const configuredEndpoint = import.meta.env.VITE_AI_INTENT_URL?.trim();

export const ASSISTANT_ENDPOINT = configuredEndpoint || DEFAULT_ASSISTANT_ENDPOINT;

export class AssistantConfigurationError extends Error {
  constructor() {
    super('O endpoint do assistente ainda não foi configurado.');
    this.name = 'AssistantConfigurationError';
  }
}

export class AssistantContractError extends Error {
  readonly payload: unknown;

  constructor(message: string, payload?: unknown) {
    super(message);
    this.name = 'AssistantContractError';
    this.payload = payload;
  }
}

const normalizeRequest = (message: string): AssistantMessageRequest => {
  if (typeof message !== 'string' || !message.trim()) {
    throw new AssistantContractError('Informe uma mensagem antes de enviar.');
  }

  return { mensagem: message.trim() };
};

const normalizeResponse = (payload: unknown): AssistantMessageResponse => {
  if (typeof payload === 'string' && payload.trim()) {
    return { message: payload.trim() };
  }

  if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
    const message = (payload as Partial<AssistantMessageResponseDTO>).resposta;

    if (typeof message === 'string' && message.trim()) {
      return { message: message.trim() };
    }
  }

  throw new AssistantContractError(
    'A resposta do assistente não contém uma mensagem válida.',
    payload,
  );
};

export const sendAssistantMessage = async (
  message: string,
  options: AssistantRequestOptions = {},
): Promise<AssistantMessageResponse> => {
  const { endpoint: endpointOverride, ...requestOptions } = options;
  const endpoint = (endpointOverride ?? ASSISTANT_ENDPOINT).trim();
  if (!endpoint) {
    throw new AssistantConfigurationError();
  }

  const request = normalizeRequest(message);
  const response = await apiClient.post<unknown>(endpoint, request, {
    timeoutMs: ASSISTANT_TIMEOUT_MS,
    ...requestOptions,
  });

  return normalizeResponse(response);
};

export type {
  AssistantMessageRequest,
  AssistantMessageResponse,
  AssistantMessageResponseDTO,
  AssistantRequestOptions,
} from '../types';

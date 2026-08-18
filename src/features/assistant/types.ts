import type { ApiRequestOptions } from '@/shared/api';

export interface AssistantMessageRequest {
  mensagem: string;
}

export interface AssistantMessageResponseDTO {
  resposta: string;
}

export interface AssistantMessageResponse {
  message: string;
}

export interface AssistantRequestOptions
  extends Pick<ApiRequestOptions, 'signal' | 'timeoutMs'> {
  /** Permite injetar o endpoint em testes sem depender do ambiente do Vite. */
  endpoint?: string;
}

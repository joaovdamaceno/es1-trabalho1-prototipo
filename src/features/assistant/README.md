# Assistente de IA

O front disponibiliza um único chat na rota `/assistente`. A conversa existe apenas na memória da página e não é persistida.

## Contrato

O endereço do endpoint pode ser configurado por `VITE_AI_INTENT_URL`. Na ausência da variável, o front usa `/chat`; com `VITE_API_BASE_URL=/api`, o navegador chama `/api/chat` e o proxy do Vite encaminha a requisição para `POST /chat` no Spring Boot. Nenhuma chave do Gemini deve ser colocada no navegador.

Requisição:

```http
POST /api/chat
Content-Type: application/json

{
  "mensagem": "mensagem atual do usuário"
}
```

Resposta canônica:

```json
{
  "resposta": "mensagem produzida pela IA"
}
```

Por compatibilidade defensiva, o cliente também aceita uma resposta de texto puro. Corpo vazio ou objeto sem `resposta` é tratado como resposta inválida. A interface converte o DTO do back-end para seu modelo interno com `message`, sem expor essa diferença aos componentes.

Somente a mensagem atual é enviada. O front não envia histórico, intenção, identificador de sessão ou dados dos demais módulos.

Como uma chamada ao Gemini pode levar mais tempo que as demais operações REST, o chat usa timeout próprio de 60 segundos. Testes ou integrações específicas ainda podem fornecer um timeout diferente explicitamente.

## Estados da interface

- conversa vazia;
- envio em andamento, com bloqueio de submissão duplicada;
- resposta da IA;
- falha recuperável com nova tentativa;
- falha de conexão apresentada de forma clara quando o serviço não estiver disponível.

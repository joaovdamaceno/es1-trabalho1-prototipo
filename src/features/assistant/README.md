# Assistente — fase 2

Esta funcionalidade permanece deliberadamente sem rota e sem interface enquanto o endpoint de intenção não estiver disponível.

Quando o contrato for publicado, a implementação deve:

- ler a URL de `VITE_AI_INTENT_URL`, sem guardar chaves no navegador;
- aceitar somente os cinco cenários já expostos em Suprimentos, além de intenção desconhecida;
- reutilizar `features/supplies/api` para todas as consultas e transações REST;
- executar consultas imediatamente e pedir confirmação antes de qualquer `POST`;
- tratar campos ausentes e falhas do serviço como estados recuperáveis.

Não adicionar respostas simuladas ou duplicar regras de negócio neste diretório.

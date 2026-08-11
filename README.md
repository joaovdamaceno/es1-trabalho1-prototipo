# SGP — Sistema de Gestão de Padaria

Front-end do Trabalho 2 de Engenharia de Software I. A aplicação cobre os cinco cenários escolhidos pelo grupo em uma área unificada de Suprimentos e acessa o Spring Boot exclusivamente por REST.

## Requisitos

- Node.js 20 ou superior
- Back-end `padaria-back` em `http://localhost:8080`
- Carga inicial de ingredientes e unidades de medida no back-end

## Executar

```bash
npm install
# PowerShell: Copy-Item .env.example .env.local
# Bash: cp .env.example .env.local
npm run dev
```

O navegador chama `/api`; durante o desenvolvimento, o Vite encaminha essas requisições ao endereço configurado por `VITE_API_PROXY_TARGET`.

## Verificações

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run e2e
```

Os scripts `screenshots`, `pdf` e `export-prototype` continuam disponíveis para gerar o material visual da apresentação.

## Contratos usados

- `GET/POST /fornecedor`
- `GET /ingrediente`
- `GET /unidade-medida`
- `GET/POST /ingrediente-fornecedor`

O CNPJ é tratado como texto de 14 dígitos. O front não se conecta diretamente ao banco, não contém credenciais do SGBD e não executa regras transacionais de estoque.

## Dependências de integração

- `Fornecedor.cnpj` precisa ser publicado pelo back-end como texto; a versão atualmente inspecionada do back ainda usa `Integer` e deve ser alinhada pelo integrante responsável.
- Ingredientes e unidades de medida precisam existir na carga inicial. Se estiverem vazios, somente o cadastro de oferta é bloqueado e a interface explica o motivo.
- O H2 em memória pode iniciar vazio; todas as listas têm estado vazio próprio e nenhum dado fictício é inserido pelo front.

## Assistente — fase 2

A rota conversacional ainda não é publicada porque o endpoint de intenção não está disponível. O ponto de extensão e as condições de ativação estão documentados em `src/features/assistant/README.md`; não há chat simulado nem chave de IA no navegador.

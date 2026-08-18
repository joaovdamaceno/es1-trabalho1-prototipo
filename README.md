# SGP — Sistema de Gestão de Padaria

Front-end do Trabalho 2 de Engenharia de Software I. A aplicação preserva o design do Trabalho 1, remove a antiga Dashboard/Home e reúne produtos e receitas em um único fluxo.

## Alinhamento com o modelo E-R final

As telas demonstrativas seguem as tabelas e os campos do modelo E-R entregue em agosto de 2026:

- Produto: nome, preço de custo, preço de venda, estoque atual e instruções;
- ItemReceita: produto, tipo de ingrediente, unidade de medida e quantidade;
- PedidoCompra e ItemPedidoCompra: fornecedor, data, itens, quantidade, preço unitário e preço total;
- Cliente, TipoCliente e TelefoneCliente: nome, tipo, CPF, CNPJ e telefone;
- Venda e ItemVenda: cliente, data, produto, quantidade e preço unitário;
- ProducaoProduto: produto, data e quantidade;
- TipoPerda: nome;
- PerdaProduto: tipo, produto, quantidade e data.

Campos que não existem no diagrama foram removidos dessas telas. Em especial, Cliente não possui e-mail, endereço ou status ativo; Produção não possui funcionário; Perda não possui observação; e TipoPerda não possui descrição/status.

O front usa as relações semânticas entre as chaves estrangeiras e suas respectivas entidades. Nessas áreas ainda sem serviço REST, os dados permanecem locais e servem apenas para demonstrar os fluxos definidos no trabalho.

## Integração REST atual

As telas dinâmicas usam exclusivamente a API REST publicada pelo Spring Boot:

- consultar e cadastrar fornecedores;
- consultar e cadastrar telefones de fornecedores existentes;
- consultar e cadastrar tipos de ingrediente com estoque e unidade de medida;
- consultar e cadastrar ingredientes vinculados a fornecedores e tipos.
- consultar e cadastrar unidades de medida com nome e sigla.

Contratos usados:

- `GET/POST /fornecedor`
- `GET/POST /telefone-fornecedor`
- `GET/POST /tipo-ingrediente`
- `GET/POST /ingrediente`
- `GET/POST /unidade-medida`
- `GET /fornecedor/{idFornecedor}`
- `GET /tipo-ingrediente/{idTipoIngrediente}`
- `GET /ingrediente/{idIngrediente}`
- `POST /chat` para o assistente de IA

O contrato removido `/ingrediente-fornecedor` não é mais chamado. No back-end final, `/tipo-ingrediente` concentra nome, estoque e unidade; `/ingrediente` representa o ingrediente comercial associado a um fornecedor e a um tipo. O front envia somente os campos aceitos pelos DTOs reais do Spring Boot, mesmo quando o desenho E-R representa atributos planejados que ainda não aparecem na entidade Java publicada.

As demais áreas continuam demonstrativas até que o back-end publique seus contratos. Elas não são apresentadas como persistidas no banco, e nenhuma regra transacional ou acesso direto ao SGBD foi adicionado ao front.

## Requisitos

- Node.js 20 ou superior;
- back-end `padaria-back` em `http://localhost:8080`;
- `GEMINI_API_KEY` configurada no processo do back-end quando o chat for utilizado.

## Executar

```bash
npm install
# PowerShell: Copy-Item .env.example .env.local
# Bash: cp .env.example .env.local
npm run dev
```

Durante o desenvolvimento, o navegador chama `/api` e o Vite encaminha as requisições ao endereço definido em `VITE_API_PROXY_TARGET`.

## Rotas principais

- `/products`: produtos e receitas na mesma página;
- `/ingredients?aba=tipos`: tipos de ingrediente carregados da API;
- `/ingredients?aba=unidades`: unidades de medida carregadas da API;
- `/suppliers?aba=fornecedores`: fornecedores carregados da API;
- `/suppliers?aba=ingredientes`: ingredientes por fornecedor carregados da API;
- `/assistente`: chat único com o serviço de IA;
- `/purchases`, `/customers`, `/sales`, `/production`, `/losses`, `/loss-types`, `/ingredient-calculator` e `/reports`: telas demonstrativas alinhadas ao modelo E-R.

`/`, `/dashboard` e `/recipes` redirecionam para `/products`. Links antigos de `/suprimentos` também são redirecionados para a localização equivalente.

## Verificações

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run e2e
```

Os scripts `screenshots`, `pdf` e `export-prototype` geram o material visual das rotas atuais.

## Dependências de integração

- `Fornecedor.cnpj` é tratado como texto de 14 dígitos.
- O cadastro de telefone é separado do cadastro de fornecedor porque `POST /fornecedor` responde sem o ID criado.
- Unidades podem ser cadastradas na própria área de Ingredientes e precisam existir antes do cadastro de tipos; fornecedores e tipos precisam existir antes do cadastro de ingredientes.
- O H2 em memória pode iniciar vazio; as páginas REST possuem estados de carregamento, vazio e falha.
- O chat envia somente `{ mensagem }` e espera `{ resposta }`, conforme o contrato publicado pelo back-end. Falhas são apresentadas de forma recuperável e nenhuma resposta é simulada.

## Assistente de IA

O navegador chama `POST /api/chat`, e o proxy de desenvolvimento encaminha a requisição para `POST /chat` no back-end. Outro endereço pode ser configurado em `VITE_AI_INTENT_URL`. A interface mantém uma única conversa local, não envia o histórico e não contém chaves do Gemini. O chat possui timeout próprio de 60 segundos para acomodar a latência da IA. O contrato completo está em `src/features/assistant/README.md`.

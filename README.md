# SGP — Sistema de Gestão de Padaria

Front-end do Trabalho 2 de Engenharia de Software I. A aplicação preserva o design e as telas demonstrativas do Trabalho 1, remove a antiga Dashboard/Home e reúne produtos (pães) e receitas em um único fluxo.

Os cinco cenários já integrados usam exclusivamente a API REST do Spring Boot:

- consultar e cadastrar fornecedores;
- consultar ingredientes;
- consultar e cadastrar ofertas de ingrediente por fornecedor.

As demais áreas continuam estáticas até que o back-end publique seus contratos. Elas não são apresentadas como persistidas no banco.

## Requisitos

- Node.js 20 ou superior;
- back-end `padaria-back` em `http://localhost:8080`;
- carga inicial de ingredientes e unidades de medida no back-end.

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
- `/ingredients`: ingredientes carregados da API;
- `/suppliers?aba=fornecedores`: fornecedores carregados da API;
- `/suppliers?aba=ofertas`: ofertas carregadas da API;
- `/purchases`, `/customers`, `/sales`, `/production`, `/losses`, `/loss-types`, `/ingredient-calculator` e `/reports`: telas estáticas do escopo original.

`/`, `/dashboard` e `/recipes` redirecionam para `/products`. Links antigos de `/suprimentos` também são redirecionados para a nova localização equivalente.

## Verificações

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run e2e
```

Os scripts `screenshots`, `pdf` e `export-prototype` geram o material visual das rotas atuais.

## Contratos REST usados

- `GET/POST /fornecedor`
- `GET /ingrediente`
- `GET /unidade-medida`
- `GET/POST /ingrediente-fornecedor`

O navegador não acessa o banco diretamente e não contém credenciais do SGBD.

## Dependências de integração

- `Fornecedor.cnpj` precisa ser publicado pelo back-end como texto; a versão inspecionada ainda usa `Integer`.
- Ingredientes e unidades precisam existir na carga inicial. Sem eles, somente o cadastro de oferta é bloqueado.
- O H2 em memória pode iniciar vazio; as páginas REST possuem estados de carregamento, vazio e falha.

## Assistente — fase 2

A rota conversacional permanece desativada enquanto o endpoint de intenção não estiver disponível. As condições de ativação estão em `src/features/assistant/README.md`.

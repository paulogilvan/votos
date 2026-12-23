**PRD – Sistema de Sugestões Multitenancy (Vote)**

**Versão:** 1.0  
**Responsável:** Product Manager  
**Data:** 2026-12-23

\---

## 1\. Resumo Executivo

O vote é uma plataforma SaaS multitenancy onde cada cliente (tenant) ganha uma página pública para receber sugestões de funcionalidades diretamente dos seus usuários. A audiência pode sugerir ideias, votar nas que considera mais relevantes e comentar sem necessidade de cadastro. O dono do projeto gerencia o roadmap alterando status e prazos, e mantém o engajamento ativo através de assinaturas via Stripe. Tecnologicamente é uma aplicação Next.js com App Router, PostgreSQL, Drizzle ORM e TailwindCSS, hospedada via Docker.

\---

## 2\. Problema

Empresas e criadores de produtos digitais frequentemente recebem feedback misturado em diversos canais (e‑mails, redes sociais, formulários esparsos). Não possuem uma forma centralizada e democrática de:

* Coletar e organizar ideias da comunidade.
* Medir a real prioridade (vote) de cada sugestão.
* Comunicar visualmente o que está aprovado, em andamento ou finalizado.
* Evitar retrabalho e dispersão de esforços em funcionalidades de baixo interesse.

Além disso, soluções existentes costumam ser complexas demais para pequenos times ou não permitem uma página pública totalmente personalizada com a identidade do cliente.

\---

## 3\. Objetivo do Produto

Criar uma plataforma enxuta de **roadmap público orientado por votação**, que:

* Permita a qualquer pessoa abrir uma página de sugestões em minutos.
* Ofereça engajamento via votação e comentários anônimos.
* Dê ao dono do projeto ferramentas simples para categorizar e priorizar o backlog.
* Monetize através de assinatura e mantenha o serviço sustentável.

\---

## 4\. Personas (Público‑Alvo)

**4.1. Dona Mariana (PM de uma startup SaaS)**

* Quer validar demanda de features antes de investir desenvolvimento.
* Precisa de um link público que seus usuários possam acessar sem cadastro.
* Deseja personalizar a página com o logo e cores da empresa.
* Disposta a pagar uma assinatura mensal para manter o canal ativo.

**4.2. Luca (Usuário final / comunidade)**

* Usa o produto da Mariana e costuma ter ideias de melhoria.
* Não quer criar login para votar – valoriza agilidade.
* Curiosidade em ver se outros também apoiam a ideia dele.
* Gosta de ler comentários rápidos, sem identificação pessoal.

\---

## 5\. User Stories

### 5.1. Visitante (potencial cliente na Landing Page)

|ID|Eu como|Quero|Para que|
|-|-|-|-|
|US‑01|Visitante|Visualizar uma landing page atrativa explicando o serviço|Entender a proposta e decidir assinar|
|US‑02|Visitante|Preencher formulário com nome do projeto, e‑mail, senha e escolher plano|Criar meu board de sugestões e iniciar a assinatura|
|US‑03|Visitante|Ser redirecionado ao Stripe Checkout|Realizar pagamento e ativar o projeto automaticamente|

### 5.2. Usuário da Página Pública (votante)

|ID|Eu como|Quero|Para que|
|-|-|-|-|
|US‑11|Usuário|Acessar `/\[slug]` e ver o título, logo, descrição e lista de sugestões do projeto|Conhecer o propósito e contribuir|
|US‑12|Usuário|Adicionar uma nova sugestão (título + descrição)|Compartilhar minha ideia de funcionalidade|
|US‑13|Usuário|Votar (positivamente) em uma sugestão existente, uma única vez por IP|Demonstrar meu apoio sem criar conta|
|US‑14|Usuário|Retirar meu voto em uma sugestão|Corrigir um clique acidental ou mudar de opinião|
|US‑15|Usuário|Ver o total de vote de cada sugestão|Avaliar o interesse geral da comunidade|
|US‑16|Usuário|Clicar numa sugestão e ver seus comentários|Aprofundar discussão sem sair da página principal|
|US‑17|Usuário|Adicionar comentários anônimos em uma sugestão|Contribuir com detalhes ou feedback adicional|
|US‑18|Usuário|Votar/desvotar em comentários|Destacar comentários construtivos ou relevantes|

### 5.3. Dono do Projeto (logado)

|ID|Eu como|Quero|Para que|
|-|-|-|-|
|US‑21|Dono|Acessar `/slug/login`, me autenticar com e‑mail e senha|Gerenciar meu projeto|
|US‑22|Dono|Retornar à página `/\[slug]` e ver botões de exclusão em cada sugestão e dropdown de status|Moderar e organizar o backlog|
|US‑23|Dono|Alterar status da sugestão para: **Aprovado, Em progresso, Feito**|Comunicar o andamento para a comunidade|
|US‑24|Dono|Definir uma data‑limite (prazo) opcional ao aprovar uma sugestão|Dar previsibilidade aos usuários|
|US‑25|Dono|Excluir sugestões inadequadas|Manter a lista limpa|
|US‑26|Dono|Acessar a rota privada `/\[slug]/profile`|Editar informações do projeto: nome, descrição, cor, slug e logo|
|US‑27|Dono|Fazer upload de um arquivo de imagem como logo, que será redimensionado|Manter a identidade visual|
|US‑28|Dono|Abrir o portal de cobrança do Stripe (Customer Portal)|Gerenciar assinatura, atualizar cartão, cancelar|
|US‑29|Dono|Ter a garantia de que o slug editado é único em toda a plataforma|Evitar conflitos de URL|

\---

## 6\. Requisitos Funcionais

**RF01 – Landing Page:**

* Exibir informações do serviço, benefícios, planos.
* Formulário de criação de projeto: nome do projeto, slug (opcional autogerado), e‑mail do dono, senha, seleção de plano.
* Ao submeter, criar registro do projeto com status de assinatura `inactive` e redirecionar para Stripe Checkout.

**RF02 – Processamento de Assinatura (Stripe):**

* Criar customer no Stripe ao cadastrar.
* Webhook `checkout.session.completed` ativa assinatura (`subscription\_status = active`).
* Webhook `customer.subscription.deleted` ou `updated` altera status para `inactive` quando aplicável.
* Projeto inativo: formulário de sugestão, botões de voto e comentário desabilitados no frontend; requisições negadas no backend com status 403.

**RF03 – Página pública do projeto `/\[slug]`:**

* Busca por slug; se não existir, retornar 404.
* Exibir nome, descrição, cor personalizada como accent, logo (ou fallback CSS com a primeira letra).
* Listar sugestões ordenadas por `vote\_count` descendente (ou data). Cada item mostra título, vote, status (se definido) e opção de votar/desvotar.
* Formulário simples de nova sugestão (título + descrição) – habilitado apenas se assinatura ativa.
* Voto: um clique alterna o estado de "votado" para o IP. Atualização otimista no frontend.

**RF04 – Página individual da sugestão `/\[slug]/\[suggestion\_id]`:**

* Exibir detalhes completos da sugestão (título, descrição, vote, status, prazo).
* Lista de comentários ordenados por data ou vote. Cada comentário mostra descrição, data e contagem de vote.
* Permitir votar/desvotar comentários.
* Formulário de novo comentário (apenas texto) – habilitado se assinatura ativa.

**RF05 – Autenticação do dono:**

* Rota `/\[slug]/login` com formulário de e‑mail e senha.
* Validação contra hash no banco do respectivo projeto.
* Em caso de sucesso, gerar token JWT (ou sessão) vinculado ao `project\_id` e `slug`, gravado em cookie httpOnly.
* Middleware nas rotas privadas: verificar token, garantir que o slug da URL corresponde ao do token.

**RF06 – Funcionalidades exclusivas para logado:**

* No feed da sugestão, aparecer botão de excluir (ícone lixeira) e um dropdown de status para cada sugestão.
* Ao selecionar status, se for "approved", exibir campo opcional de prazo (datepicker).
* Ações confirmadas via POST/PATCH.

**RF07 – Perfil do projeto `/\[slug]/profile`:**

* Acessível apenas após autenticação (rota privada).
* Formulário para editar: nome, descrição, cor (picker), slug.
* Upload de logo: aceitar PNG/JPEG, redimensionar com sharp para dimensões máximas (ex: 400x400), salvar em `public/media/<project\_id>/logo.<ext>`, atualizar `logo\_path`.
* Ao alterar slug, validar unicidade em tempo real (debounce) e antes de salvar.
* Botão “Gerenciar assinatura” → redireciona ao Stripe Customer Portal.

**RF08 – Regras de votação:**

* vote rastreados por `(ip, project\_id, element\_type, element\_id)`.
* Se registro existe, o voto é removido (toggle). Se não, voto é adicionado.
* Denormalização: campo `vote\_count` em suggestions/comments atualizado atômicamente (increment/decrement).

**RF09 – Exclusão de sugestão:**

* Apenas dono logado pode excluir. Ao excluir, remover também comentários e vote associados (cascade).

**RF10 – Validações e Segurança:**

* Todos os inputs validados com Zod no backend.
* Rotas de escrita (POST/PATCH/DELETE) protegidas contra ações em projetos inativos (exceto as do dono, para gestão).
* Rate limiting simples nos endpoints de voto e criação de sugestão/comentário.

\---

## 7\. Arquitetura Técnica

### Stack completa

|Camada|Tecnologia|
|-|-|
|Frontend|Next.js 16 (App Router), React, TailwindCSS|
|Backend|Next.js API Routes, Server Actions|
|Banco de Dados|PostgreSQL 18|
|ORM / Migrations|Drizzle ORM|
|Containerização|Docker + Docker‑Compose|
|Background/Jobs|Webhook handler (Stripe) na mesma aplicação, sem fila dedicada|
|Autenticação|JWT via `jose` ou `iron-session`; cookie httpOnly|
|Upload/Imagem|Sharp para redimensionamento, armazenamento em disco no volume `public/media`|
|Estilo|TailwindCSS com tema customizável via CSS variables (cor fornecida pelo projeto)|
|Validação|Zod (formulários, payloads de API)|

### Padrão de projeto: camada de serviços (`src/services`)

**Regra obrigatória em todas as sprints:** rotas nunca acessam o banco de dados diretamente. Todas as consultas e escritas ficam em funções dentro de `src/services`, e a rota apenas usa essas funções.

* **Vale para:** API routes (`route.ts`), Server Actions, páginas, layouts, componentes e middleware.
* **Proibido fora de `src/services`:** importar `@/db` ou `drizzle-orm`, ou executar SQL. A única exceção é a infraestrutura do próprio banco (`src/db`, `drizzle.config.ts` e migrations).
* **Organização:** um arquivo por domínio, ex: `projects.ts`, `suggestions.ts`, `comments.ts`, `votes.ts`. Cada arquivo começa com `import "server-only"`.
* **Responsabilidade da rota:** ler a requisição, validar com Zod, verificar autenticação, chamar o serviço e montar a resposta HTTP.
* **Responsabilidade do serviço:** executar as operações de banco (incluindo transações) e as regras de negócio ligadas a elas, retornando dados ou erros de domínio, nunca objetos `Request`/`Response`.
* **Multi‑tenancy:** funções que acessam sugestões, comentários ou votos recebem o `projectId` e filtram por ele.

### Rotas (grupos de pastas)

* **Grupo `(site)`**: Landing page.

  * `(site)/page.tsx` → Landing.
  * `(site)/api/stripe/webhook` → Webhook do Stripe.
* **Grupo `(app)`**: Aplicação multitenancy.

  * `(app)/\[slug]/page.tsx` → Página pública do projeto.
  * `(app)/\[slug]/\[suggestion\_id]/page.tsx` → Página detalhada da sugestão.
  * `(app)/\[slug]/login/page.tsx` → Login do dono.
  * `(app)/\[slug]/profile/page.tsx` → Perfil do projeto (privado).
  * API endpoints:

    * `POST /api/\[slug]/suggestions` – cria sugestão.
    * `POST /api/\[slug]/suggestions/\[id]/vote` – vota/desvota sugestão.
    * `GET /api/\[slug]/suggestions` – listar (filtros).
    * `GET /api/\[slug]/suggestions/\[id]` – detalhe.
    * `DELETE /api/\[slug]/suggestions/\[id]` – deletar (admin).
    * `PATCH /api/\[slug]/suggestions/\[id]` – atualizar status/prazo (admin).
    * `POST /api/\[slug]/suggestions/\[id]/comments` – criar comentário.
    * `POST /api/\[slug]/comments/\[id]/vote` – votar/desvotar comentário.
    * `POST /api/\[slug]/login` – autenticação.
    * `PATCH /api/\[slug]/profile` – atualizar projeto (incluindo slug/logo/cor).
    * `POST /api/\[slug]/profile/logo` – upload de imagem.

### Modelagem de Dados (Refinada)

Tabelas:

**projects**

|Coluna|Tipo|Restrições|Descrição|
|-|-|-|-|
|id|uuid (pk)|default gen\_random\_uuid()|Identificador único interno|
|slug|varchar(100)|unique, not null|Slug da URL pública|
|name|varchar(255)|not null|Nome do projeto|
|description|text||Descrição/mensagem de boas‑vindas|
|email|varchar(255)|unique, not null|E‑mail de login do dono|
|password\_hash|text|not null|Hash bcrypt da senha|
|logo\_path|varchar(500)||Caminho relativo, ex: `/media/<id>/logo.png`|
|color|varchar(7)|default '#3B82F6'|Cor principal (hex)|
|stripe\_customer\_id|varchar(100)||ID do cliente no Stripe|
|stripe\_subscription\_id|varchar(100)||ID da assinatura ativa|
|subscription\_status|varchar(20)|default 'inactive'|`active`, `inactive`, `past\_due`, etc|
|created\_at|timestamptz|default now()||
|updated\_at|timestamptz|default now()||

**suggestions**

|Coluna|Tipo|Restrições|Descrição|
|-|-|-|-|
|id|serial (pk)|||
|project\_id|uuid (fk)|references projects(id) on delete cascade||
|title|varchar(255)|not null||
|description|text|||
|vote\_count|integer|default 0, not null|Contagem desnormalizada|
|status|varchar(20)||`null` (padrão), `approved`, `in\_progress`, `done`|
|due\_date|timestamptz||Opcional, informado quando status = approved|
|created\_at|timestamptz|default now()||

**comments**

|Coluna|Tipo|Restrições|Descrição|
|-|-|-|-|
|id|serial (pk)|||
|project\_id|uuid (fk)|references projects(id) on delete cascade||
|suggestion\_id|integer (fk)|references suggestions(id) on delete cascade||
|description|text|not null||
|vote\_count|integer|default 0, not null|Contagem desnormalizada|
|created\_at|timestamptz|default now()||

**votes**

|Coluna|Tipo|Restrições|Descrição|
|-|-|-|-|
|id|serial (pk)|||
|project\_id|uuid (fk)|references projects(id) on delete cascade||
|element\_type|varchar(20)|not null, check (`suggestion`, `comment`)||
|element\_id|integer|not null|ID da sugestão ou comentário|
|ip\_address|varchar(45)|not null|IPv4 ou IPv6|
|created\_at|timestamptz|default now()||

**Constraints adicionais:**

* UNIQUE (project\_id, element\_type, element\_id, ip\_address) – garante um voto por IP por elemento.

\---

## 8\. Fluxos Principais

### 8.1. Criação do tenant (Onboarding)

1. Visitante acessa landing page.
2. Preenche nome do projeto, e‑mail, senha, escolhe plano.
3. Frontend chama API de registro (`POST /api/register`) que:

   * Valida dados (Zod).
   * Verifica unicidade de e‑mail e slug (gerado automaticamente a partir do nome ou fornecido).
   * Cria registro em `projects` com `subscription\_status = inactive` e hash da senha.
   * Cria `stripe\_customer\_id` via API Stripe.
   * Cria uma Checkout Session para o preço escolhido e retorna a URL.
4. Frontend redireciona para o Stripe Checkout.
5. Após pagamento, Stripe chama webhook `checkout.session.completed`, que atualiza `subscription\_status = active`, `stripe\_subscription\_id`.
6. Projeto fica disponível em `/\[slug]`.

### 8.2. Interação pública (votação e comentário)

1. Usuário acessa `/\[slug]`.
2. Vê a lista de sugestões. Clica em “Votar” numa sugestão.
3. Frontend envia `POST /api/\[slug]/suggestions/\[id]/vote` (cookie/IP identificado pelo server).
4. Backend:

   * Verifica se o projeto está ativo (`subscription\_status = active`), caso contrário retorna 403.
   * Busca voto existente por `(project\_id, element\_type='suggestion', element\_id, ip)`.
   * Se existe, deleta o registro e decrementa `vote\_count` na sugestão.
   * Se não, insere e incrementa `vote\_count`.
   * Retorna novo `vote\_count`.
5. Frontend atualiza a UI (cor do botão e contador).

### 8.3. Gerenciamento pelo dono

1. Dono acessa `/\[slug]/login`, informa credenciais.
2. Backend valida, gera JWT com `{ projectId, slug }` e define cookie.
3. Redireciona para `/\[slug]`. Middleware detecta cookie e injeta `isOwner` prop.
4. Na página, aparecem dropdown de status e botão de deletar em cada sugestão.
5. Ao mudar status para “approved”, campo de prazo opcional é exibido; submeter envia `PATCH /api/\[slug]/suggestions/\[id]` com body validado por Zod.
6. Acesso a `/\[slug]/profile` passa pelo middleware que confere permissão; página exibe formulário de edição e upload.

### 8.4. Upload de logo e redimensionamento

1. No perfil, dono seleciona arquivo (input file).
2. FormData enviado para `POST /api/\[slug]/profile/logo`.
3. Backend:

   * Verifica tipo e tamanho (ex: máx 2MB).
   * Usa sharp para redimensionar mantendo proporção e recortar quadrado 400x400.
   * Salva em `public/media/<projectId>/logo.png` (substitui se existente).
   * Atualiza `logo\_path` no banco.
   * Retorna novo caminho para exibição imediata.

\---

## 9\. Regras de Negócio Importantes

* **Multi‑tenancy:** Um projeto = um tenant. Todo recurso (sugestão, comentário, voto) pertence a um projeto e deve ser escopado por `project\_id`.
* **Votação única por IP:** O IP é obtido do header `x-forwarded-for` ou `req.socket`. Em caso de NAT ou proxy, pode ocorrer limitação, mas é a estratégia definida.
* **Voto em comentários:** Funciona da mesma forma que em sugestões, incluindo toggle.
* **Anonimato de comentários:** Nenhuma informação de autor é armazenada. Apenas a descrição e data.
* **Assinatura e acesso:** A validação de permissão para criar sugestão, votar e comentar verifica `subscription\_status = 'active'`. Se inativo, retornar erro 403 e frontend desabilita interações. O dono ainda pode realizar ações administrativas e acessar o perfil.
* **Prazo e status:**

  * Status `null` = não revisado.
  * Ao mudar para `approved`, o campo `due\_date` pode ser preenchido (opcional). Não há lógica de bloqueio automático; é apenas informativo.
* **Unicidade do slug:** Ao criar via landing, pode ser sugerido ou gerado automaticamente (ex: `projeto-1234`). Durante edição no perfil, valida‑se contra toda a tabela, excluindo o próprio ID.
* **Exclusão de sugestão:** Removeção em cascata de comentários e vote vinculados. Ação irreversível e restrita ao dono.
* **Segurança de rota privada:** Middleware que lê o cookie JWT e compara `slug` do token com o parâmetro da rota. Se não conferir, redireciona para login.

\---

## 10\. Telas (Resumo)

|Tela|Descrição|Público|
|-|-|-|
|**Landing**|Apresentação do produto, formulário de criação de projeto, seleção de plano.|Visitante|
|**Projeto Público** (`/\[slug]`)|Header com logo (ou fallback), nome, descrição; grade de sugestões com vote e status; formulário de nova sugestão; botão “Login” no canto.|Todos|
|**Sugestão Individual** (`/\[slug]/\[id]`)|Detalhes da sugestão, status, prazo (se houver); lista de comentários com votação; formulário de novo comentário.|Todos|
|**Login** (`/\[slug]/login`)|Formulário simples de e‑mail e senha.|Dono|
|**Projeto Logado**|Mesma visualização pública, porém com controles de admin (dropdown de status, ícone de deletar) ao lado de cada sugestão.|Dono logado|
|**Perfil do Projeto** (`/\[slug]/profile`)|Formulário de edição (nome, descrição, cor, slug), upload de logo, botão “Gerenciar assinatura” (Stripe).|Dono logado|
|**404 / Erro**|Páginas de fallback para slug inválido, projeto não encontrado ou acesso negado.|Todos|

\---

## 11\. Integrações

* **Stripe:** Checkout Sessions (assinatura), Customer Portal (gestão de cobrança), Webhooks (`checkout.session.completed`, `customer.subscription.updated`, `deleted`).
* **Armazenamento de logo:** Disco local no servidor (pasta `public/media`). Em ambiente com Docker, volume mapeado para persistência. Não há integração com S3/cloud no MVP.

\---

## 12\. Ordem Geral de Implementação (Roadmap de Sprints)

### Fase 1 – Fundação e Onboarding Inicial (Sprint 1)

1. Configurar repositório, Docker Compose (PostgreSQL + App), Drizzle ↔ DB.
2. Implementar modelos e migrations: `projects`, `suggestions`, `comments`, `votes`.
3. Criar grupo de rota `(site)` com landing simples focada no formulário de registro (sem versão completa de marketing neste estágio).
4. Implementar registro inicial (`POST /api/register`) criando projeto temporariamente ativo para liberar uso durante o desenvolvimento.
5. Configurar validação Zod e server actions básicos.

### Fase 2 – Páginas Públicas e Votação (Sprint 2)

1. Criar grupo `(app)` e rota `\[slug]` com busca do projeto e renderização de sugestões.
2. Formulário de criação de sugestão.
3. Lógica de votação (API toggle, denormalização).
4. Página individual de sugestão, comentários e votação em comentários.

### Fase 3 – Autenticação e Área do Dono (Sprint 3)

1. Tela de login e endpoint `POST /api/\[slug]/login`.
2. Middleware de autenticação para rotas protegidas.
3. Adaptar página pública com controles de admin (status, exclusão) quando logado.
4. Implementar atualização de status/prazo e exclusão de sugestão.

### Fase 4 – Perfil e Personalização (Sprint 4)

1. Tela de perfil com formulários de edição (texto, cor, slug).
2. Upload e redimensionamento de logo com Sharp.

### Fase 5 – Refinamentos de Produto (Sprint 5)

1. Melhorar UX da landing inicial e preparar estrutura para versão de marketing completa no futuro.
2. Tratamento de erros, páginas 404 e feedback de validação.
3. Testes de integração manuais, ajustes de CSS e responsividade.

### Fase 6 – Integração Stripe e Regras de Ativação (Sprint 6)

1. Integrar criação de customer e Checkout Session via API do Stripe.
2. Implementar webhook do Stripe e atualização de status de assinatura (`active`/`inactive`).
3. Implementar validação de assinatura ativa nos endpoints públicos (403) e desabilitar interações no frontend quando inativo.
4. Adicionar botão de acesso ao Stripe Customer Portal no perfil.
5. Testar ciclo completo: registro inicial temporariamente ativo → pagamento → ativação oficial via webhook.

### Fase 7 – Estabilização Pós-Billing (Sprint 7)

1. Revisar fluxos ponta a ponta após entrada do Stripe.
2. Corrigir regressões e ajustar regras de negócio ligadas a cobrança/assinatura.
3. Tratamento de erros, páginas 404 e feedback de validação.
4. Executar rodada final de testes de integração e usabilidade.


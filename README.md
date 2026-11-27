# 🍕 DeliverySystem

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

**Sistema full-stack de delivery com operação para cliente, restaurante e entregador.**

</div>

---

## Conteúdo

- [Visão Geral](#visão-geral)
- [Stack e Ferramentas](#stack-e-ferramentas)
- [Arquitetura](#arquitetura)
- [Fluxo de Negócio](#fluxo-de-negócio)
- [Funcionalidades Centrais](#funcionalidades-centrais)
- [Métricas do Projeto](#métricas-do-projeto)
- [Pré-requisitos](#pré-requisitos)
- [Configuração Local](#configuração-local)
- [Scripts](#scripts)
- [Variáveis de Ambiente](#variáveis-de-ambiente)
- [API](#api)
- [Segurança](#segurança)
- [Diagramas](#diagramas)
- [Licença](#licença)
- [Autores](#autores)

## Visão Geral

### Objetivos

- Simular uma plataforma de delivery ponta a ponta com múltiplos perfis de usuário.
- Implementar fluxo completo de pedido: descoberta, carrinho, checkout, preparo, entrega e avaliação.
- Organizar backend em camadas para facilitar evolução e manutenção.

### Situação em que o sistema se aplica

- Projetos acadêmicos e de portfólio para demonstrar arquitetura full-stack realista.
- Cenários com regras diferentes por papel (cliente, restaurante, entregador).
- Exercícios de integração frontend SPA + API REST + banco relacional.

### Solução implementada

A solução combina uma API REST em Node/Express e uma SPA em React/Vite, com autenticação JWT, validação em rotas, separação em controllers/services/repositories e persistência em MySQL com modelagem relacional para todo o ciclo de delivery.

### Por que essa solução

- Express + React oferecem agilidade de desenvolvimento e ecossistema maduro.
- JWT simplifica autenticação stateless para APIs.
- A separação em camadas reduz acoplamento e melhora testabilidade.
- MySQL entrega consistência relacional para pedidos, itens, status e avaliações.

## Stack e Ferramentas

### Backend

- Node.js 18+
- Express 5
- MySQL2
- JSON Web Token (`jsonwebtoken`)
- `bcryptjs`, `express-validator`, `helmet`, `cors`, `morgan`

### Frontend

- React 19
- Vite 7
- React Router DOM 7
- Axios

### Banco de dados

- MySQL 8
- Scripts SQL: `database/schema.sql` e `database/seed.sql`

## Arquitetura

```text
DeliverySystem/
  backend/
    config/
    controllers/
    middlewares/
    models/
    repositories/
    routes/
    services/
    validators/
    server.js
  frontend/
    src/
      components/
      context/
      hooks/
      pages/
      services/
      utils/
      App.jsx
  database/
    schema.sql
    seed.sql
```

### Organização por camadas (backend)

- Rotas: mapeamento HTTP e composição de middlewares.
- Controllers: entrada/saída HTTP.
- Services: regras de negócio e orquestração.
- Repositories: acesso a dados.
- Validators/Middlewares: integridade de payload, auth e tratamento de erro.

## Fluxo de Negócio

```mermaid
flowchart LR
  U[Cliente] --> FE[Frontend React]
  FE --> API[Express API /api]
  API --> AUTH[JWT + Middlewares]
  AUTH --> SERV[Services]
  SERV --> REPO[Repositories]
  REPO --> DB[(MySQL)]
  API --> RST[Portal Restaurante]
  API --> DRV[Portal Entregador]
  DB --> ORD[Pedidos e Status]
```

## Funcionalidades Centrais

### Cliente

- Cadastro/login.
- Gestão de endereços.
- Exploração de restaurantes e cardápios.
- Carrinho, checkout e acompanhamento do pedido.
- Confirmação de entrega e avaliação.

### Restaurante

- Cadastro/login próprio.
- Gestão de perfil e endereço.
- CRUD de categorias e itens de cardápio.
- Painel de pedidos e transição de status.
- Gestão/atribuição de entregadores.

### Entregador

- Visualização de entregas atribuídas.
- Atualização de status da entrega.
- Histórico operacional.

## Métricas do Projeto

Snapshot técnico da base atual:

- 68 arquivos JavaScript no backend.
- 61 arquivos de código/estilo no frontend (`js`, `jsx`, `css`).
- 7 módulos de rota na API.
- 67 handlers HTTP mapeados no conjunto de rotas.
- 10 tabelas no schema relacional principal.
- 3 perfis de usuário com fluxo dedicado.

## Pré-requisitos

- Node.js 18+
- npm 9+
- MySQL 8+

## Configuração Local

1. Clone:

```bash
git clone https://github.com/Shizuo0/DeliverySystem.git
cd DeliverySystem
```

2. Instale dependências:

```bash
cd backend && npm install
cd ../frontend && npm install
```

3. Configure banco:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p delivery_db < database/seed.sql
```

4. Configure variáveis de ambiente (seções abaixo).

5. Execute:

```bash
# Terminal 1
cd backend
npm run dev

# Terminal 2
cd frontend
npm run dev
```

URLs padrão:

- Frontend: http://localhost:5173
- API: http://localhost:3000/api
- Health: http://localhost:3000/api/health

## Scripts

### Backend

- `npm run dev` inicia com `nodemon`.
- `npm start` inicia modo padrão.
- `npm run test:db` testa conexão com MySQL.
- `npm test` roda os testes (`node:test`, Node 22+): rate limit, headers do helmet, sanitização de log e insert parametrizado de itens do pedido. Não precisa de banco.

### Frontend

- `npm run dev` desenvolvimento.
- `npm run build` build de produção.
- `npm run preview` preview do build.
- `npm run lint` lint do frontend.

## Variáveis de Ambiente

### Backend (`backend/.env`)

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=delivery_db
DB_PORT=3306

PORT=3000
NODE_ENV=development

JWT_SECRET=your_jwt_secret_key_here_change_in_production
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d

FRONTEND_URL=http://localhost:5173
# Rate limiting (opcional; padrões entre parênteses)
# RATE_LIMIT_WINDOW_MS=60000   # janela (1 min)
# RATE_LIMIT_AUTH_MAX=10       # login/cadastro por IP por janela
# RATE_LIMIT_API_MAX=100       # demais rotas /api por IP por janela
# TRUST_PROXY=1                # defina quando estiver atrás de proxy reverso
```

### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:3000/api
```

## API

### Prefixo base

- `/api`

### Grupos principais

- `/auth`
- `/clientes`
- `/restaurantes`
- `/pedidos`
- `/entregadores`
- `/avaliacoes`
- `/health`

## Segurança

- Hash de senha com `bcryptjs`.
- Autenticação JWT para rotas protegidas.
- Validação de payload com `express-validator`.
- Headers de segurança com `helmet`.
- CORS configurável por ambiente.
- Rate limiting com `express-rate-limit`: 10 req/min por IP em login e cadastro (clientes e restaurantes) e 100 req/min no restante de `/api`, configurável por env. Resposta 429 com `code: RATE_LIMIT_EXCEEDED`.
- Logs sanitizados (`utils/logSanitizer.js`): e-mail, CPF, CNPJ, senhas e tokens são mascarados no log de erro e na URL registrada pelo `morgan`.
- Todas as queries usam placeholders do `mysql2` (incluindo o insert em lote de itens do pedido); os `UPDATE` dinâmicos montam só nomes de coluna fixos no código.
- Limite de 100 kb no corpo das requisições.
- Middleware centralizado de tratamento de erro.

## Diagramas

### Diagrama Conceitual (Entidade-Relacionamento)

![Diagrama Conceitual](./diagrams/DiagramaConceitual.png)

### Diagrama de Classes

![Diagrama de Classes](./diagrams/DiagramaClasses.png)

## Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## Autores

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/Shizu0n">
        <img src="https://github.com/Shizu0n.png" width="100px;" alt="Paulo Shizuo"/>
        <br />
        <sub><b>Paulo Shizuo Vasconcelos Tatibana</b></sub>
      </a>
    </td>
    <td align="center">
      <a href="https://github.com/gigio-mm">
        <img src="https://github.com/gigio-mm.png" width="100px;" alt="Gigio Moura"/>
        <br />
        <sub><b>Gigio Moura Melo</b></sub>
      </a>
    </td>
  </tr>
</table>

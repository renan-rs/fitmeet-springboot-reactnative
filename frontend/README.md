# FITMeet — Frontend

Aplicação web da plataforma **FITMeet**, desenvolvida em React 19 + Vite + TypeScript como parte do **Bootcamp SysMap Full Stack 2026**.

A plataforma permite que usuários se cadastrem, criem e participem de atividades físicas, realizem check-in, acompanhem seu perfil, XP e conquistas.

---

## Observação importante

Este frontend consome o **backend fornecido como template do bootcamp**, executado via Docker. Ele **não** se conecta ao backend desenvolvido individualmente — para isso seria necessário ajustar as URLs no `.env`.

---

## Pré-requisitos

- Node.js LTS
- npm
- Docker + Docker Compose (para executar via compose.yml)

---

## Variáveis de ambiente

**O ARQUIVO .env FOI DISPONIBILIZADO AQUI APENAS POR SE TRATAR DE UM PROJETO PARA  FINS DE APRENDIZADO**

Confira se existe o arquivo `.env` na raiz do `frontend/`, se não, crie-o com o seguinte conteúdo:

```env
VITE_API_URL=http://localhost:3000
```

| Variável       | Descrição                         | Default               |
|----------------|-----------------------------------|-----------------------|
| `VITE_API_URL` | URL padrão da API REST do backend | http://localhost:3000 |

---

## Como executar com Docker Compose

O arquivo compose.yml define tres serviços: app, db (Postgres) e localstack (S3). 
**É recomendado excluir as imagens dos serviços já baixadas no docker ao rodar o compose novamente pois o backend tem um Data Initializer que verifica e cria o bucket do localstack caso ele não exista, e também traz um seed de ActivityTypes e Achievements. A aplicacao usa as variaveis:

- DATABASE_URL=postgresql://bootcamp:bootcamp@postgres:5432/bootcamp
- S3_ENDPOINT=http://localstack:4566
  - caso o bucket não exista, rode o comando para criar: 
  ```bash
  docker exec -it localstack awslocal s3 mb s3://bootcamp
  ```

## Suba os serviços - Ordem de execução:

O frontend depende do backend estar rodando. Siga a ordem abaixo.

### 1. Subir o backend via Docker

Na raiz da pasta **`/frontend`** do repositório, rode:

```bash
docker compose up -d
```

Isso sobe o PostgreSQL, o LocalStack (S3) e a API REST disponibilizados para este projeto frontend.

Aguarde todos os serviços iniciarem. A API fica disponível em `http://localhost:3000`.

### 2. Instalar dependências do frontend

```bash
npm install
```

### 3. Rode o servidor de desenvolvimento

```bash
npm run dev
```

Aplicação disponível em `http://localhost:5173`

---

## Outros comandos

### Build de produção

```bash
npm run build
```

```bash
# Preview do build
npm run preview
```

### Testes

```bash
npm run test
```

```bash
# (modo CI)
npm run test:run
```

### Lint

```bash
# Verificar erros de lint
npm run lint
```

## Parar os serviços:

```bash
docker compose down
```
---

## Stack

| Tecnologia | Versão | Uso |
|------------|--------|-----|
| React | 19 | UI |
| TypeScript | 6 | Tipagem |
| Vite | 8 | Build e dev server |
| React Router | 7 | Roteamento |
| Tailwind CSS | 4 | Estilização |
| shadcn/ui (Base UI) | 4 | Componentes |
| Axios | 1.16 | Requisições HTTP |
| Leaflet + react-leaflet | 1.9 / 5.0 | Mapas |
| Lucide React | 1.14 | Ícones |
| Vitest | 4.1 | Testes |
| Testing Library | 16.3 | Utilitários de teste |

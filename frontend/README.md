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

Confira se existe o arquivo `.env` na raiz do `frontend/`, se não, crie-o com o seguinte conteúdo:

```env
VITE_API_URL=http://localhost:3000
```

| Variável       | Descrição                       |
|----------------|---------------------------------|
| `VITE_API_URL` | URL padrão da API REST do backend |

---

## Como executar com Docker Compose

O arquivo compose.yml define tres serviços: app, db (Postgres) e localstack (S3). 
**É recomendado excluir as imagens dos serviços já baixadas no docker ao rodar o compose novamente pois o backend tem um Data Initializer que verifica e cria o bucket do localstack caso ele não exista, e também traz um seed de ActivityTypes e Achievements. A aplicacao usa as variaveis:

- DATABASE_URL=postgresql://bootcamp:bootcamp@postgres:5432/bootcamp
- S3_ENDPOINT=http://localstack:4566
  - caso o bucket não existe, rode o comando para criar: 
  ```bash
  docker exec -it localstack awslocal s3 mb s3://bootcamp
  ```

Suba os serviços:

## Ordem de execução

O frontend depende do backend estar rodando. Siga a ordem abaixo:

### 1. Subir o backend via Docker

A partir da raiz do repositório:

```bash
cd backend
docker compose up -d
```

Isso sobe o PostgreSQL, o LocalStack (S3) e a API REST.

Aguarde todos os serviços iniciarem. A API fica disponível em `http://localhost:3000`.

### 2. Instalar dependências do frontend

```bash
cd frontend
npm install
```

### 3. Rodar o frontend

```bash
npm run dev
```

Aplicação disponível em `http://localhost:5173`

---

## Outros comandos

```bash
# Rodar os testes (execução única)
npm run test:run

# Rodar os testes em modo watch (reexecuta ao salvar)
npm run test

# Verificar erros de lint
npm run lint

# Gerar build de produção
npm run build

# Visualizar o build de produção localmente
npm run preview
```

Parar os serviços:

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

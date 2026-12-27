# FITMeet

Plataforma social de atividades onde usuários se cadastram, criam e participam de eventos, acumulam XP, sobem de nível e desbloqueiam conquistas.

Desenvolvido por **Renan Araujo Siqueira** como projeto do **Bootcamp SysMap Full Stack 2026**.

---

## Estrutura do repositório

```
/
├── backend/    # API REST — Java 25 + Spring Boot
├── frontend/   # React 19 + Vite + TypeScript
└── mobile/     # React Native
```

---

## Backend - Projeto individual

REST API que expõe todos os recursos da plataforma. Autenticação via JWT, armazenamento de imagens no S3 (LocalStack em dev) e banco de dados PostgreSQL.

Veja o [README do backend](./backend/README.md) para instruções completas de como rodar.

### Início rápido

```bash
# Clone o repositório
cd backend

# Rodar testes apenas (não precisam de infraestrutura)
./gradlew test

# Subir a aplicação
docker compose up --build
```

API disponível em `http://localhost:8080`
Swagger UI em `http://localhost:8080/swagger-ui.html` / `http://localhost:8080/swagger-ui/index.html`

### Stack

- Java 25 + Spring Boot 4.0.5
- PostgreSQL 15
- LocalStack (S3)
- Gradle 9.4.1

### Sistema de XP e Nível

| Evento                               | XP     |
|--------------------------------------|--------|
| Check-in em atividade                | +50 XP |
| Criador recebe um check-in           | +20 XP |
| Concluir atividade com participantes | +50 XP |

A cada 100 XP acumulados o usuário sobe um nível.

### Conquistas

| Nome            | Critério                 | Quando é desbloqueada                                                                  |
|-----------------|--------------------------|----------------------------------------------------------------------------------------|
| Câmera, Ação!   | FIRST_AVATAR             | Primeiro upload de avatar                                                              |
| Subindo na Vida | FIRST_LEVEL_UP           | Primeiro aumento de nível                                                              |
| Primeiro Passo  | FIRST_CHECK_IN           | Primeiro check-in em atividade                                                         |
| Líder NATO      | FIRST_ACTIVITY_CREATED   | Primeira atividade criada                                                              |
| Ponto Final     | FIRST_ACTIVITY_CONCLUDED | Primeira atividade concluída (apenas atividades com um mais participantes confirmados) |

---

## Frontend

Aplicação web desenvolvida em **React 19 + Vite + TypeScript**. Interface completa da plataforma FITMEET — cadastro, login, criação e participação em atividades, check-in, perfil e sistema de conquistas.

**Este projeto frontend foi desenvolvido utilizando o Backend disponibilizado no template inicial (Desafio.zip) via docker. A pasta backend/ dentro deste repositório tem pequenas diferenças em alguns responses da API**

**O ARQUIVO .env FOI DISPONIBILIZADO DENTRO DE `/FRONTEND` APENAS POR SE TRATAR DE UM PROJETO PARA FINS DE APRENDIZADO**

Veja o [README do frontend](./frontend/README.md) para instruções completas de como rodar.

### Início rápido

O frontend depende do backend estar rodando. Siga a ordem abaixo:

```bash
cd frontend

# Subir backend disponibilizado
docker compose up -d

# Instalar dependências
npm install

# Rodar em desenvolvimento (requer backend rodando via Docker)
npm run dev

# Rodar testes
npm run test:run
```

Aplicação disponível em `http://localhost:5173`

### Stack

- React 19 + TypeScript 6
- Vite 8
- React Router 7
- Tailwind CSS 4
- Leaflet (mapas)
- Vitest + Testing Library (testes)

---

---

## Mobile

Aplicação Android desenvolvida em **React Native 0.85 + TypeScript**. Consome o mesmo backend do módulo de frontend (via Docker).

Veja o [README do mobile](./mobile/Bootcamp/README.md) para instruções completas de como rodar.

### Início rápido

```bash
cd mobile/Bootcamp

# Subir o backend (compose.yml já incluso na pasta)
docker compose up -d

# Instalar dependências
npm install

# Rodar no emulador Android
npm run android
```

### Observação de rede

O emulador Android não acessa `localhost`. O projeto usa `10.0.2.2` hardcoded em `src/api/api.ts`, que é o endereço do host no emulador. Para dispositivo físico, substituir pelo IP da máquina na rede.

### Stack

- React Native 0.85 + TypeScript
- React Navigation (Stack)
- Axios + react-native-keychain
- react-native-maps, react-native-image-picker, phosphor-react-native

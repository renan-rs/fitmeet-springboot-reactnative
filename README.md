# ALLctivities

Plataforma social de atividades onde usuários se cadastram, criam e participam de eventos, acumulam XP, sobem de nível e desbloqueiam conquistas.

Desenvolvido por **Renan Araujo Siqueira** como projeto do **Bootcamp SysMap Full Stack 2026**.

---

## Estrutura do repositório

```
/
├── backend/    # API REST — Java 25 + Spring Boot
├── frontend/   # Em breve
└── mobile/     # Em breve
```

---

## Backend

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

> Em desenvolvimento.

---

## Mobile

> Em desenvolvimento.

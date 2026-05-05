# ALLctivities — Backend

REST API de uma plataforma social de atividades. Usuários se cadastram, criam e participam de atividades, acumulam XP, sobem de nível e desbloqueiam conquistas.

Desenvolvido como projeto do **Bootcamp SysMap Full Stack 2026**.

---

## Stack

- **Java 25** + **Spring Boot 4.0.5**
- **Spring Data JPA** + Hibernate (schema gerenciado 100% pelo Liquibase)
- **Spring Security** com autenticação JWT
- **PostgreSQL 15**
- **LocalStack** (emulador de AWS S3 para desenvolvimento)
- **Gradle 9.4.1**

---

## Pré-requisitos

- [Docker](https://www.docker.com/) instalado e rodando

Só isso. JDK e Gradle não precisam estar instalados localmente se você rodar via Docker.

1. **Clone o repositório.**

---

## Rodando a aplicação

### Tudo via Docker (recomendado)

Dentro da pasta `backend/`:

```bash
# Primeira vez ou após alterar o código
docker compose up --build

# Subir sem rebuildar (código não mudou)
docker compose up

# Parar tudo
docker compose down
```

A API estará disponível em `http://localhost:8080`.

### Só a infraestrutura (desenvolvimento local)

Se preferir rodar o backend pelo IntelliJ ou terminal:

```bash
# Sobe apenas PostgreSQL e LocalStack
docker compose up postgres localstack

# Em outro terminal, na pasta backend/
./gradlew bootRun
```

---

## Outros comandos úteis

```bash
# Compilar
./gradlew build

# Rodar testes
./gradlew test

# Rodar um teste específico
./gradlew test --tests "com.renanrs.allctivities.service.ActivityServiceTest"

# Limpar e recompilar
./gradlew clean build
```

---

## Documentação da API

Com a aplicação rodando, acesse o Swagger UI:

```
http://localhost:8080/swagger-ui.html
```

---

## Formato de datas nas requisições

Campos de data/hora (ex: `scheduledDate`) aceitam qualquer formato ISO 8601 com offset de fuso horário:

| Formato                   | Exemplo                         |
|---------------------------|---------------------------------|
| UTC com `Z`               | `2026-05-05T00:30:00Z`          |
| UTC com offset explícito  | `2026-05-05T00:30:00.000+00:00` |
| Offset negativo (ex: BRT) | `2026-05-05T00:30:00.000-03:00` |
| Qualquer offset positivo  | `2026-05-05T00:30:00+05:30`     |

A data é sempre convertida para UTC internamente antes de ser salva.

---

## Banco de dados

- **Host:** `localhost:5432`
- **Database:** `allctivities_db`
- **Usuário/Senha:** `postgres` / `postgres`

As migrations são aplicadas automaticamente pelo Liquibase ao subir a aplicação.

---

## Armazenamento de imagens (S3 / LocalStack)

- **Endpoint:** `http://localhost:4566`
- **Bucket:** `images`
- **Access Key / Secret Key:** `test` / `test`
- **O LocalStack gratuito não persiste os dados mesmo definindo PERSISTENCE=1**

Ao subir pela primeira vez, o `DataInitializer` faz o upload automático no LocalStack de:
- Avatar padrão dos usuários
- Imagens dos tipos de atividade
- Imagens dos achievements (nomeadas com o nome do critério para facilitar o uso localhost:8080)

---

## Sistema de XP, Nível e Conquistas

### XP

| Evento                                                           | XP recebido |
|------------------------------------------------------------------|-------------|
| Participante faz check-in                                        | +50 XP      |
| Criador recebe um check-in                                       | +20 XP      |
| Criador conclui atividade com participantes que fizeram check-in | +50 XP      |

### Nível

A cada **100 XP** acumulados o usuário sobe um nível automaticamente. A fórmula é:

```
nível = XP total ÷ 100 (inteiro)
```

Exemplos: 0–99 XP → nível 0, 100–199 XP → nível 1, 200–299 XP → nível 2.

### Conquistas

Desbloqueadas automaticamente na primeira vez que o usuário realiza determinada ação.

| Nome            | Critério                 | Quando é desbloqueada          |
|-----------------|--------------------------|--------------------------------|
| Câmera, Ação!   | FIRST_AVATAR             | Primeiro upload de avatar      |
| Subindo na Vida | FIRST_LEVEL_UP           | Primeiro aumento de nível      |
| Primeiro Passo  | FIRST_CHECK_IN           | Primeiro check-in em atividade |
| Líder NATO      | FIRST_ACTIVITY_CREATED   | Primeira atividade criada      |
| Ponto Final     | FIRST_ACTIVITY_CONCLUDED | Primeira atividade concluída   |

---

## Tipos de atividade

Populados automaticamente na primeira inicialização:

| Nome              | Descrição                                    |
|-------------------|----------------------------------------------|
| Caminhada         | Atividades de caminhada ao ar livre          |
| Esportes Radicais | Atividades de esportes radicais e adrenalina |
| Estudos           | Atividades voltadas ao aprendizado e estudos |
| Futebol           | Partidas e treinos de futebol                |
| Inclusão          | Atividades voltadas à inclusão social        |
| Infantil          | Atividades recreativas para crianças         |
| Terceira Idade    | Atividades voltadas para a terceira idade    |

---

## Variáveis de ambiente (Docker)

Quando o backend sobe via `docker compose`, duas variáveis sobrescrevem o `application.yaml` para apontar para os containers da rede Docker:

| Variável                | Valor                                             |
|-------------------------|---------------------------------------------------|
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://postgres:5432/allctivities_db` |
| `AWS_S3_ENDPOINT`       | `http://localstack:4566`                          |

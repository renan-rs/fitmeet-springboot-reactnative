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

> O `docker compose up --build` **não executa os testes** — o Dockerfile usa `-x test` intencionalmente.
> Rode os testes separadamente antes de buildar. Para mais informações veja o tópico [Testes](#testes).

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

## <span id="testes">Testes</span>

Os testes são **unitários** (Mockito) e não precisam de banco de dados nem LocalStack para rodar.

> O `docker compose up --build` **não executa os testes** — o Dockerfile usa `-x test` intencionalmente. 
> Rode os testes separadamente antes de buildar.

```bash
# Rodar todos os testes
./gradlew test

# Rodar um teste específico
./gradlew test --tests "com.renanrs.allctivities.service.ActivityServiceTest"
```

---

## Outros comandos úteis

```bash
# Compilar
./gradlew build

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

### Conquistas - Achievements

Desbloqueadas automaticamente na primeira vez que o usuário realiza determinada ação.

| Nome            | Critério                 | Quando é desbloqueada                                                                     |
|-----------------|--------------------------|-------------------------------------------------------------------------------------------|
| Câmera, Ação!   | FIRST_AVATAR             | Primeiro upload de avatar                                                                 |
| Subindo na Vida | FIRST_LEVEL_UP           | Primeiro aumento de nível                                                                 |
| Primeiro Passo  | FIRST_CHECK_IN           | Primeiro check-in em atividade                                                            |
| Líder NATO      | FIRST_ACTIVITY_CREATED   | Primeira atividade criada                                                                 |
| Ponto Final     | FIRST_ACTIVITY_CONCLUDED | Primeira atividade concluída (apenas atividades com um ou mais participantes confirmados) |

---

## Tipos de atividade - Activity Types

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


## Cenários de uso exemplo
### Criador de atividade
1. Registre `Usuário A` no endpoint `/auth/register`.
2. Faça login através do endpoint `/auth/sign-in` e copie o token. A partir daqui, todas as requisições devem passar o `token`.
3. Crie uma atividade através do endpoint `/activities/new`. Para isso você precisará passar um `typeId` que pode ser encontrado chamando `/activities/types`. Copie o id da atividade criada. 
4. Deverá ganhar o achievement `FIRST_ACTIVITY_CREATED` por ser sua primeira atividade criada. 
5. Se a atividade for públicos, outros usuários poderão se inscrever e virar participantes. Se não, cabe ao criador da atividade aprovar ou não a inscrição de um participante através do endpoint `/activities/{id}/approve` passando o id da atividade e o id do participante que pode ser pego no endpoint `/activities/{id}/participants` (não é o id do usuário). 
6. Quando um usuário se inscrever, e estiver aprovado para a atividade, o criador deve informar o `confirmationCode` que foi gerado durante a criação da atividade, para os participantes confirmarem presença através do `/activities/{id}/check-in` quando chegar a data/hora da atividade. 
7. Quando um usuário faz check-in em sua atividade, você ganha XP (em menor quantidade). 
8. Após concluir sua atividade, os usuários não mais poderão fazer check-in. 
9. Se for sua primeira atividade concluída e houver participantes que fizeram check-in nela você ganhará o achievement `FIRST_ACTIVITY_CONCLUDED` e consequentemente mais XP.

### Usuário participante de atividade
1. Registre `Usuário B` no endpoint `/auth/register`.
2. Faça login através do endpoint `/auth/sign-in` e copie o token. A partir daqui, todas as requisições devem passar o `token`.
3. Encontre uma atividade para se inscrever através do endpoint `/activities` ou `/activities/all`.
4. Se a atividade for pública e ainda não ocorreu, você poderá se inscrever. Se for privada e ainda não ocorreu, poderá se inscrever, mas precisará ser aprovado (ou não) pelo criado da atividade.
5. Ao ser aprovado em uma atividade, quando ela estiver ocorrendo, você poderá confirmar presença como participante através do endpoint `/activities/{id}/check-in` passando o `confirmationCode` informado pelo criador da atividade. Só é possível confirmar a presença se a data/hora que estiver tentando fazer check-in for maior ou igual à data cadastrada no scheduledDate da atividade, e se a atividade ainda não foi concluída pelo criado.
6. Quando fizer um check-in, você ganha XP, e se for seu primeiro check-in deverá ganhar o achievement `FIRST_CHECK_IN`.

### Destravando o achievement FIRST_AVATAR
1. Faça login com um usuário ativo através do endpoint `/auth/sign-in` e copie o token. A partir daqui, todas as requisições devem passar o `token`. 
2. Através do endpoint `/user/avatar` faça o upload de uma imagem de perfil. 
3. Na primeira troca de avatar, você ganhará o achievement `FIRST_AVATAR`

### Destravando o achievement FIRST_LEVEL_UP
1. Ao subir de level pela primeira vez, ganhará o achievement `FIRST_LEVEL_UP`

## Resumo curto para ganhar XP
- Usuário criador de uma atividade ganha 20 XP quando participantes fazem check in em sua atividade.
- Usuário criador de uma atividade ganha 50 XP quando conclui uma atividade em que participantes fizeram check-in.
- Usuário participante de uma atividade ganha 50 XP quando faz check-in em uma atividade.

# FITMEET — Mobile

Aplicação mobile da plataforma **FITMEET**, desenvolvida em **React Native** como parte do **Bootcamp SysMap Full Stack 2026**.

A plataforma permite que usuários se cadastrem, criem e participem de atividades físicas, realizem check-in, acompanhem XP, nível e conquistas.

> Focado em **Android**. iOS não foi validado.

---

## Pré-requisitos

- Node.js LTS
- npm
- JDK 17 ou superior
- Android Studio com Android SDK instalado
- Emulador Android configurado (ou dispositivo físico)
- Docker (para subir o backend)

Siga o guia oficial de configuração do ambiente React Native antes de prosseguir:
https://reactnative.dev/docs/set-up-your-environment

---

## Backend

O mobile consome o **mesmo backend utilizado pelo módulo de frontend** do bootcamp (não o online). O arquivo `compose.yml` (mesmo do disponibilizado no módulo frontend) já está incluso nesta pasta e sobe três serviços:

| Serviço    | Imagem                          | Porta |
|------------|---------------------------------|-------|
| API REST   | `igorsouzzza/bootcamp-2025-1`   | 3000  |
| PostgreSQL | `postgres`                      | 5432  |
| LocalStack | `localstack/localstack:3.8.1`   | 4566  |

### Subir o backend

```bash
# Na pasta mobile/Bootcamp/
docker compose up -d
```

Aguarde todos os containers iniciarem. A API ficará disponível em `http://localhost:3000`.

### Derrubar o backend

```bash
docker compose down
```

---

## Endereços no emulador Android

O emulador Android **não enxerga `localhost`** da máquina host. O endereço correto é `10.0.2.2`, que já está configurado de forma hardcoded no projeto:

| Recurso        | URL no emulador                          |
|----------------|------------------------------------------|
| API REST       | `http://10.0.2.2:3000`                  |
| Imagens (S3)   | `http://10.0.2.2:4566/bootcamp/<file>`  |

Esses valores estão definidos em `src/api/api.ts`. Se for rodar em **dispositivo físico**, substitua `10.0.2.2` pelo IP da sua máquina na rede local.

---

## Instalação e execução

### 1. Instalar dependências

```bash
npm install
```

### 2. Subir o backend (se ainda não estiver rodando)

```bash
docker compose up -d
```

### 3. Iniciar o Metro (bundler)

```bash
npm start
```

### 4. Rodar no Android (em outro terminal)

```bash
npm run android
```

O app será instalado e aberto automaticamente no emulador ou dispositivo conectado.

---

## Outros comandos

```bash
# Iniciar Metro e abrir o app Android em um só comando
npm run android

# Apenas o Metro (bundler JS)
npm start


# Limpar cache do Metro
npm start -- --reset-cache
```

---

## Troubleshooting

**App não conecta à API**
- Confirme que o backend está rodando: `docker compose ps`, e o bucket do localstack foi criado. (LocalStack nao persiste no docker)
- Verifique que está usando emulador (IP `10.0.2.2`) e não dispositivo físico com `localhost`
- Verifique se inseriu a API KEY do Google maps ao arquivo /mobile/bootcamp/android/app/src/main/AndroidManifest, na chave:
```
<meta-data
        android:name="com.google.android.geo.API_KEY"
        android:value="<chave_api_aqui>"/>
```

**Metro travado ou módulo não encontrado**
```bash
npm start -- --reset-cache
```

**Build Android falha**
```bash
cd android && ./gradlew clean && cd ..
npm run android
```

---

## Algumas considerações finais
Devido as regras de negócios variarem em alguns aspectos do projeto frontend e mobile, minha intenção foi seguir a risca uma documentação e as regras de negócio de cada documentação. Por exemplo a questão de exibir o código de confirmação da atividade na visão do criador da atividade quando faltar 30 minutos para iniciar a atividade, ou não ser possível mais aceitar/negar participantes 30 minutos antes da atividade ou mesmo poder editar uma atividade até a data/hora dela iniciar. Ou seja, regras que o frontend apresentou mas o mobile não. E por se tratar do mesmo sistema, achei que fazia sentido tentar manter a consistencia e usar do bom senso e apliquei essas mesmas regras do frontend no mobile também, peço que seja considerado a intenção se tiver feito mal.

## Validações.
### Registro e Editar Perfil
- CPF deve ser válido, "111.111.111-11' não funciona, existe um algoritmo que calcula e valida.
- Email deve ser válido no padrão nome@dominio.com...
- Senha no mínimo 6 caracteres.
- Nome não pode conter números.
### Criação e edição de atividade.
- Campos obrigatórios
- Data não pode ser anterior a data/hora atual.

## Algumas regras de negócio aplicadas
### Visão do Organizador (isCreator)

  Ícone de editar no header:
  - Visível apenas para o criador (não aparece para participantes)
  - Clicável (navega para edição) enquanto !isNear && !isEnded && !isCancelled
  - Quando isNear: ícone ainda aparece, mas ao clicar exibe toast "A atividade está prestes a começar"
  - Quando isEnded ou isCancelled: ícone some

  Botões de aprovar/negar participantes:
  - Coluna de ação só aparece para o criador
  - Enquanto !isStarted + participante WAITING: dois botões ativos (coração verde / X vermelho)
  - Quando isStarted + participante WAITING: dois ícones faded/desabilitados (sem interação)
  - Participante APPROVED: coração verde faded (sempre)
  - Participante REJECTED: X vermelho faded (sempre)

  Botão de rodapé:
  - Antes de isStarted: nenhum botão (ações são apenas via header)
  - Após isStarted (e não isEnded): "Finalizar Atividade" — ativo
  - Após isEnded: "Atividade finalizada" — desabilitado/faded
  - isCancelled: nenhum botão

  Código de confirmação:
  - Aparece quando isNear && !isEnded && !isCancelled (30 min de antecedência, para o criador se preparar)

### Visão do Participante (!isCreator)
Botão de rodapé — antes de isStarted:

  ┌───────────────────────────────────────────────────────────────┐
  │  Status  │                       Botão                        │
  ├───────────────────────────────────────────────────────────────┤
  │ null     │ "Participar" (ativo)                               │
  ├───────────────────────────────────────────────────────────────┤
  │ WAITING  │ "Aguardando aprovação" (desabilitado)              │
  ├───────────────────────────────────────────────────────────────┤
  │ APPROVED │ "Sair" (ativo)                                     │
  ├───────────────────────────────────────────────────────────────┤
  │ REJECTED │ "Inscrição Negada" (vermelho sólido, desabilitado) │
  └───────────────────────────────────────────────────────────────┘

  Após isStarted (e não isEnded):

  ┌─────────────────────────────────────────────────────────────────────────┐
  │     Status      │                       Exibição                        │
  ├─────────────────────────────────────────────────────────────────────────┤
  │ APPROVED        │ Campo de check-in inline + botão "Confirmar Presença" │
  ├─────────────────────────────────────────────────────────────────────────┤
  │ null ou WAITING │ "Atividade em andamento" (desabilitado)               │
  ├─────────────────────────────────────────────────────────────────────────┤
  │ REJECTED        │ "Inscrição Negada" (vermelho sólido, desabilitado)    │
  └─────────────────────────────────────────────────────────────────────────┘

  Após isEnded:
  - Todos os estados: "Atividade finalizada" — só borda cinza, sem fundo, texto cinza, desabilitado

  isCancelled: nenhum botão

---

## Stack

| Tecnologia | Versão | Uso |
|---|---|---|
| React Native | 0.85.3 | Framework mobile |
| React | 19.2.3 | UI |
| TypeScript | 5.x | Tipagem |
| React Navigation (Stack) | 7.x | Navegação |
| Axios | 1.x | Requisições HTTP |
| react-native-keychain | 10.x | Persistência de token |
| react-native-maps | 1.x | Mapas |
| react-native-image-picker | 8.x | Seleção de imagem |
| phosphor-react-native | 3.x | Ícones |
| react-native-toast-message | 2.x | Notificações |
| react-native-safe-area-context | 5.x | Safe areas |
| react-native-gesture-handler | 3.x | Gestos e FlatList |
| react-native-svg | 15.x | SVG |

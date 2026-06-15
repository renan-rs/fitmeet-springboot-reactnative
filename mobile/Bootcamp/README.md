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

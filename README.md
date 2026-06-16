# BonfireFit

Rastreador de treinos para Android que importa dados do Health Connect e os armazena no Supabase, vinculados ao usuário autenticado.

## Stack

- [Expo SDK 56](https://expo.dev) + [Expo Router](https://expo.github.io/router)
- [NativeWind 4](https://www.nativewind.dev) (Tailwind CSS para React Native)
- [Supabase](https://supabase.com) — Auth + banco de dados
- [react-native-health-connect](https://matinzd.github.io/react-native-health-connect) *(mock ativo — requer Development Build)*
- [lucide-react-native](https://lucide.dev) — ícones

## Estrutura de pastas

```
bonfirefit/
├── app/
│   ├── _layout.tsx              # Root Stack + guard de autenticação
│   ├── (auth)/
│   │   ├── login.tsx            # Login com email/senha
│   │   └── cadastro.tsx         # Cadastro com validação
│   └── (app)/
│       ├── _layout.tsx          # Tabs: Treinos + Estatísticas
│       ├── index.tsx            # Histórico de treinos + botão de sync
│       ├── estatisticas.tsx     # Totais e médias
│       └── treino/
│           └── [id].tsx         # Detalhe: duração, calorias, FC, zona
├── components/
│   ├── TreinoCard.tsx
│   ├── StatCard.tsx
│   └── ui/
│       ├── Button.tsx           # Variantes: primário / secundário / ghost
│       └── Input.tsx            # Com label, erro e placeholder
├── constants/
│   └── colors.ts                # Tokens de cor — usar sempre, nunca hex direto
├── hooks/
│   └── useAuth.ts               # signIn, signUp, signOut, estado de sessão
├── lib/
│   ├── supabase.ts              # Client com persistência via AsyncStorage
│   └── healthConnect.ts         # Mock + TODO comments para SDK real
├── supabase-schema.sql          # Schema com RLS — executar no Supabase
├── global.css                   # Diretivas do Tailwind/NativeWind
├── tailwind.config.js
├── babel.config.js
└── metro.config.js
```

## Configuração

### 1. Variáveis de ambiente

Copie `.env.example` para `.env` e preencha com suas credenciais do Supabase:

```bash
cp .env.example .env
```

```env
EXPO_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=sua-anon-key
```

### 2. Banco de dados

Execute o arquivo `supabase-schema.sql` no **SQL Editor** do seu projeto Supabase. Ele cria as tabelas `treinos` e `frequencia_cardiaca` com Row Level Security habilitado.

### 3. Instalar dependências

```bash
npm install
```

### 4. Rodar

```bash
# Android (Expo Go — usa mock data)
npm run android

# iOS
npm run ios
```

## Health Connect (produção)

O app atualmente usa **mock data** para funcionar no Expo Go. Para usar o Health Connect real:

1. Instale o SDK nativo:
   ```bash
   npx expo install react-native-health-connect
   ```

2. No arquivo `lib/healthConnect.ts`, substitua a função `lerSessoesDoHealthConnect` pelo código marcado com `TODO: HEALTH CONNECT`.

3. Gere um **Development Build**:
   ```bash
   npx expo run:android
   ```

As permissões do Android já estão configuradas em `app.json`:
- `android.permission.health.READ_EXERCISE`
- `android.permission.health.READ_TOTAL_CALORIES_BURNED`
- `android.permission.health.READ_HEART_RATE`

## Schema do banco

```sql
treinos (id, user_id, tipo, inicio, fim, duracao_minutos, calorias, created_at)
frequencia_cardiaca (id, treino_id, bpm_medio, bpm_maximo, created_at)
```

Ambas as tabelas têm RLS ativo — cada usuário acessa apenas seus próprios dados via `auth.uid()`.

## Design

- Tema escuro com tokens definidos em `constants/colors.ts`
- Border radius padrão: 12px
- Ícones exclusivamente via `lucide-react-native`
- Referências visuais: Nike Training Club, Strava

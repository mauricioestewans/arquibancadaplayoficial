# Arquibancada Play - Fase 1 (Mobile)

## 📱 Descrição do Projeto

O **Arquibancada Play** é um aplicativo mobile completo para streaming de conteúdo esportivo, desenvolvido com tecnologias modernas e arquitetura profissional. Esta é a **Fase 1** do projeto, que inclui as funcionalidades core do aplicativo mobile (iOS e Android).

O aplicativo permite aos usuários:
- 🎥 Assistir lives e vídeos sob demanda de eventos esportivos
- 👤 Criar conta e fazer login com autenticação segura
- 📺 Explorar categorias de esportes e eventos
- ❤️ Favoritar times e competições
- 🔔 Receber notificações de lives e eventos
- 📊 Acompanhar estatísticas e histórico de visualizações

---

## 📂 Estrutura de Pastas

```
arquibancada_play/
├── nodejs_space/              # Backend API (NestJS + PostgreSQL)
│   ├── src/                   # Código-fonte do backend
│   │   ├── auth/             # Módulo de autenticação (JWT)
│   │   ├── users/            # Gestão de usuários
│   │   ├── videos/           # Gestão de vídeos e lives
│   │   ├── categories/       # Categorias de esportes
│   │   ├── favorites/        # Sistema de favoritos
│   │   └── notifications/    # Notificações push
│   ├── prisma/               # Schema do banco de dados
│   ├── dist/                 # Build de produção
│   ├── package.json          # Dependências do backend
│   ├── .env                  # Configurações de ambiente
│   └── README.md            # Documentação do backend
│
├── react_native_space/        # Frontend Mobile (React Native + Expo)
│   ├── src/                  # Código-fonte do aplicativo
│   │   ├── screens/          # Telas do aplicativo
│   │   ├── components/       # Componentes reutilizáveis
│   │   ├── navigation/       # Configuração de navegação
│   │   ├── services/         # Integração com API
│   │   ├── contexts/         # Context API (autenticação, tema)
│   │   ├── utils/            # Funções utilitárias
│   │   └── types/            # TypeScript types
│   ├── assets/               # Imagens, fontes, ícones
│   ├── dist/                 # Builds para distribuição
│   ├── app.json              # Configuração do Expo
│   ├── eas.json              # Configuração do EAS Build
│   └── package.json          # Dependências do frontend
│
├── .abacusai/                # Configurações da plataforma Abacus.AI
└── README.md                 # Este arquivo
```

---

## 🚀 Instalação e Execução - Backend

### Pré-requisitos
- Node.js v20+ e Yarn
- PostgreSQL 14+
- Porta 3000 disponível

### Passo a Passo

1. **Navegue até a pasta do backend:**
   ```bash
   cd nodejs_space
   ```

2. **Instale as dependências:**
   ```bash
   yarn install
   ```

3. **Configure as variáveis de ambiente:**
   
   Edite o arquivo `.env` (já existe no projeto) e ajuste as configurações do banco de dados se necessário:
   ```env
   DATABASE_URL="postgresql://usuario:senha@localhost:5432/arquibancada_play"
   JWT_SECRET="sua-chave-secreta-aqui"
   PORT=3000
   ```

4. **Execute as migrations do banco de dados:**
   ```bash
   npx prisma migrate dev
   ```

5. **Popule o banco com dados iniciais (opcional):**
   ```bash
   npx prisma db seed
   ```

6. **Inicie o servidor de desenvolvimento:**
   ```bash
   yarn start:dev
   ```

7. **Verifique se está funcionando:**
   - API rodando em: `http://localhost:3000`
   - Documentação Swagger: `http://localhost:3000/api`

---

## 📱 Instalação e Execução - Frontend Mobile

### Pré-requisitos
- Node.js v20+ e Yarn
- Expo CLI (`npm install -g expo-cli`)
- Aplicativo **Expo Go** instalado no dispositivo móvel (Android/iOS)
- Ou emulador Android Studio / Xcode configurado

### Passo a Passo

1. **Navegue até a pasta do frontend:**
   ```bash
   cd react_native_space
   ```

2. **Instale as dependências:**
   ```bash
   yarn install
   ```

3. **Configure a URL do backend:**
   
   Edite o arquivo `src/services/api.ts` e ajuste a baseURL para apontar para seu backend:
   ```typescript
   // Se testando no dispositivo físico, use o IP local da sua máquina
   baseURL: 'http://192.168.1.X:3000'
   
   // Se testando no emulador Android
   baseURL: 'http://10.0.2.2:3000'
   
   // Se testando no emulador iOS
   baseURL: 'http://localhost:3000'
   ```

4. **Inicie o Expo:**
   ```bash
   yarn start
   ```

5. **Execute no dispositivo/emulador:**
   - **Dispositivo físico:** Escaneie o QR Code com o app Expo Go
   - **Android:** Pressione `a` no terminal
   - **iOS:** Pressione `i` no terminal

---

## 🔐 Credenciais de Teste

Use as credenciais abaixo para testar o aplicativo:

**E-mail:** `teste@arquibancada.com`  
**Senha:** `teste123`

Ou crie uma nova conta diretamente no aplicativo usando a tela de registro.

---

## 🛠️ Tecnologias Utilizadas

### Backend (nodejs_space)
- **NestJS** v11 - Framework Node.js progressivo
- **TypeScript** - Tipagem estática
- **PostgreSQL** - Banco de dados relacional
- **Prisma ORM** v6.7 - ORM moderno para Node.js
- **JWT** - Autenticação via tokens
- **Bcrypt** - Criptografia de senhas
- **Passport.js** - Middleware de autenticação
- **Swagger/OpenAPI** - Documentação automática da API
- **Class Validator** - Validação de dados

### Frontend Mobile (react_native_space)
- **React Native** - Framework mobile multiplataforma
- **Expo SDK 54** - Toolchain para React Native
- **TypeScript** - Tipagem estática
- **React Navigation** v7 - Navegação entre telas
- **Axios** - Cliente HTTP
- **AsyncStorage** - Armazenamento local persistente
- **Expo AV** - Reprodução de vídeo e áudio
- **Expo Camera** - Acesso à câmera do dispositivo
- **Expo Notifications** - Notificações push
- **Date-fns** - Manipulação de datas
- **React Native Gesture Handler** - Gestos e animações

---

## 📋 Próximos Passos

### Fase 2 - Plataforma Web (Em planejamento)
- Dashboard administrativo para gerenciar conteúdo
- Interface web responsiva para visualização de lives e vídeos
- Painel de analytics e estatísticas de audiência
- Sistema de moderação de comentários e chat ao vivo
- Integração com CDN para streaming otimizado

### Fase 3 - Recursos Avançados (Futuro)
- Sistema de assinaturas e pagamentos (Stripe/PayPal)
- Chat ao vivo durante transmissões
- Sistema de recompensas e gamificação
- Multi-idiomas (i18n)
- Modo offline para vídeos salvos
- Integração com redes sociais (compartilhamento)
- Analytics avançado de engajamento
- Sistema de recomendação baseado em IA

---

## 📝 Notas Importantes

1. **Banco de Dados:** Certifique-se de que o PostgreSQL está rodando antes de iniciar o backend.

2. **Conexão Mobile-Backend:** O dispositivo móvel e o computador rodando o backend devem estar na mesma rede Wi-Fi.

3. **CORS:** O backend já está configurado para aceitar requisições de qualquer origem em desenvolvimento.

4. **Builds de Produção:**
   - Backend: `yarn build` e `yarn start:prod`
   - Mobile: Use EAS Build (`eas build --platform android` ou `--platform ios`)

5. **Variáveis de Ambiente:** Nunca commit arquivos `.env` com credenciais reais em repositórios públicos.

---

## 📞 Suporte e Contato

Para dúvidas, sugestões ou reportar problemas:
- Abra uma issue no repositório do projeto
- Entre em contato com a equipe de desenvolvimento

---

**Desenvolvido com ❤️ pela equipe Arquibancada Play**  
*Versão 1.0.0 - Fase 1 (Mobile) - Fevereiro 2026*

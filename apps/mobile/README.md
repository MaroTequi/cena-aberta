# Cena Aberta mobile

App em React Native e Expo Router. A landing oferece cadastro por convite e login. O cadastro usa o mesmo serviço de e-mail do site. O link recebido permite criar a senha e completar o perfil. Entre no app com a conta confirmada para acessar o catálogo e avaliar episódios.

Configure EXPO_PUBLIC_API_URL em .env.local com a origem HTTPS do site, a mesma usada em NEXTAUTH_URL. Na pasta apps/mobile, execute npm ci e npm start. Abra o projeto no Expo Go compatível com o SDK 58. Na prévia web hospedada em outra origem, os botões da landing abrem a conta no site.

Para validar, execute npm run lint e npm run typecheck.

Depois de publicar `br.com.cenaaberta.mobile` na Google Play, configure `EXPO_PUBLIC_GOOGLE_PLAY_LISTED=true` no build. O Perfil passa a usar a página da loja para recomendar e avaliar o app. Antes da publicação, o botão de recomendação compartilha o site.

## Gerar um APK no Windows

Na raiz do projeto, execute `./scripts/build-apk.ps1` com o projeto Android preparado para a versão desejada. Para usar uma pasta de compilação curta e já sincronizada com o código atual, passe `-AndroidDirectory C:/caminho/android`.

O instalador fica em `releases/android/`. Cada geração recebe versão, código de versão e horário UTC no nome. O JSON ao lado registra o SHA-256 e pode ser versionado no Git. Os APKs ficam no disco local. Os instaladores anteriores conservam o nome de distribuição original.

## Instalar no iPhone por IPA ad hoc

O perfil `ios-adhoc` gera um aplicativo Release para iPhone físico. Ele usa o mesmo servidor Alpha do APK. Confira no Safari do aparelho se o endereço definido no perfil está acessível, inclusive pela rede privada se o servidor exigir. A instalação usa assinatura Apple Distribution e um perfil ad hoc que inclui o UDID do iPhone.

Na pasta `apps/mobile`, com uma conta Expo e acesso a uma equipe ativa do Apple Developer Program, execute na primeira configuração:

```powershell
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest device:create
```

Vincule ao projeto Cena Aberta da equipe e abra o link de registro no Safari do iPhone. Conclua o cadastro do aparelho. Para gerar o IPA:

```powershell
npx eas-cli@latest build --platform ios --profile ios-adhoc
```

Selecione a equipe Apple e o iPhone cadastrado ao configurar a assinatura. Quando o build terminar, abra a página do build no Safari do aparelho e toque em **Install**. A mesma página permite baixar o arquivo `.ipa`. Se o iOS solicitar, ative o Modo de Desenvolvedor em Ajustes → Privacidade e Segurança e confirme após reiniciar. Para incluir outro iPhone depois, registre-o e use `npx eas-cli@latest build:resign` com o perfil atualizado. [Distribuição interna pelo Expo](https://docs.expo.dev/build/internal-distribution/)

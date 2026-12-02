# Plano iOS do Cena Aberta

Base verificada em 1 de dezembro de 2026. Primeira entrega proposta para iPhone, em português do Brasil, com a mesma conta, catálogo e biblioteca do Android. A distribuição começa pelo TestFlight interno e segue para beta externo e App Store Brasil. Suporte dedicado a iPad e outros países pode ser decidido depois do beta.

## 1. Preparar titularidade e ambientes

- **Titular do produto** — definir quem aparecerá como vendedor e confirmar a equipe no Apple Developer Program. Para organização, prever verificação da entidade e D‑U‑N‑S. A referência anual é US$ 99 ou o valor local informado pela Apple. O titular cuida do aceite de contratos, autenticação de dois fatores e pagamento. [Inscrição da Apple](https://developer.apple.com/help/account/membership/program-enrollment/)
- **Engenharia** — confirmar acesso ao projeto Expo/EAS e à equipe no App Store Connect. Usar como candidato o identificador `br.com.cenaaberta.mobile` e verificar a disponibilidade antes de registrar. Guardar o Apple Team ID, o ID numérico da ficha e os acessos de assinatura nos serviços próprios. Dar aos colaboradores acesso por função.
- **Infraestrutura** — definir origens HTTPS para homologação e produção. O último APK usa um endereço Alpha em `ts.net`. Verificar acesso externo em rede celular, certificado, e-mails, imagens e links. Se o acesso depender da rede privada, disponibilizar um ambiente de revisão acessível pela internet. Validar que `EXPO_PUBLIC_API_URL`, origem de autenticação e links de cadastro apontam para o mesmo ambiente.
- **Saída** — equipe correta selecionada, ficha vinculada ao identificador, ambiente acessível e pelo menos um iPhone disponível para testar.

## 2. Gerar o primeiro build para iPhone

A base atual usa Expo SDK 58, React Native 0.88.1 e Expo Router. O app está em `apps/mobile`, na versão 0.1.10. Há um script de execução para iOS, mas o app.json ainda não define a identidade iOS e os perfis EAS existentes só personalizam o Android.

- Configurar `ios.bundleIdentifier`, número de build crescente, suporte inicial a iPhone, ícone de distribuição e projeto EAS. Definir a versão mínima de iOS pela compatibilidade efetiva do Expo e dos módulos usados. Registrar essa versão na matriz de testes.
- Criar perfis separados para simulador e distribuição pela loja. Para o TestFlight, gerar um IPA de distribuição App Store. Configurar incremento do número de build e a ficha de destino em `eas.json`. Manter variáveis de ambiente distintas e credenciais fora do repositório.
- Rodar `npm ci`, lint, TypeScript e Expo Doctor. A partir de `apps/mobile`, compilar com `eas build --platform ios --profile production`. Escolher imagem EAS compatível com o Expo e as exigências de envio. Em dezembro de 2026, a Apple exige pelo menos Xcode 26 e SDK iOS 26 para upload. Revalidar se o envio ficar para abril de 2027 ou depois. [Requisitos para envio](https://developer.apple.com/app-store/submitting/) · [Mínimo vigente](https://developer.apple.com/news/upcoming-requirements/?id=04282026a)
- O Windows pode iniciar a compilação e o envio pelo EAS. O simulador local exige macOS com Xcode. O teste de instalação no iPhone pode ser feito pelo TestFlight. [Fluxo iOS do Expo](https://docs.expo.dev/submit/testflight/)
- **Saída** — IPA assinado, processado no App Store Connect, com versão, número do build e revisão do código registrados.

## 3. Adaptar os fluxos que dependem da plataforma

| Área | Trabalho e critério de aceite |
|---|---|
| Conta e WebViews | Testar convite, confirmação por e-mail, recuperação de senha, login, reinício e logout. Abrir Sélete, Estatísticas, Configurações e feedback em sequência no iPhone. A mesma sessão deve funcionar nas telas nativas e no WKWebView, inclusive depois de suspender o app. Após sair, as páginas privadas devem pedir autenticação. |
| Perfil e loja | Manter os ícones das opções. Recomendar pelo compartilhamento nativo do iPhone. Durante o beta, compartilhar o site público escolhido. Após a publicação, usar o ID iOS para recomendar e avaliar na App Store. A flag existente da Google Play controla somente Android. |
| Interface | Conferir recortes de tela, barra inferior, indicador de início, teclado e gesto de voltar. Validar o botão Sélete, áreas de toque, fontes ampliadas, VoiceOver e Reduzir Movimento. Conferir carregamento, falhas de rede e recuperação nas telas incorporadas. |
| Biblioteca e catálogo | Validar as capas e a mesma grade em Explorar, Vou ver e Já vistos. Testar o primeiro swipe, vários swipes enquanto a rede está lenta, retorno e última página. A bolinha deve ficar central nas páginas intermediárias. |
| Comunidade | Testar Amigos com duas contas de teste, convite, aceite e remoção. Testar Resenhas em Todas, Só amigos e Por obra, incluindo spoiler, obra sem resultados e controles de denúncia. |
| Obra e anexos | Conferir Onde assistir acima do elenco, expansão e recolhimento, links externos e retorno. Enviar feedback com imagem usando uma conta de teste, conferir recebimento e acesso ao painel apenas por administrador. Conferir as descrições de uso correspondentes às permissões realmente solicitadas. |

## 4. Fechar privacidade, moderação e acesso de revisão

- Mapear dados efetivamente tratados pelo app, backend, WebViews e SDKs, incluindo e-mail, perfil, atividade, amizades, resenhas e imagens de feedback. Conciliar política pública, ficha de privacidade da loja e manifestos dos SDKs. Revisar declaração de criptografia e classificação etária conforme as funcionalidades presentes no binário. [Privacidade na App Store](https://developer.apple.com/app-store/app-privacy-details/)
- Testar a exclusão iniciada em Perfil → Configurações com conta descartável. Verificar o destino das resenhas, dados associados e sessões. Hoje existe uma opção web de pausar ou excluir. A aceitação depende do fluxo completo funcionar dentro do app. [Exclusão de conta](https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion/)
- Auditar conteúdo de usuários em resenhas, perfis e salas. Verificar filtragem, denúncia, bloqueio de usuário abusivo, contato de suporte e atendimento das denúncias. O botão de remover amizade, isoladamente, não comprova bloqueio. Implementar o que faltar e retestar com duas contas. [Diretrizes de revisão, seção 1.2](https://developer.apple.com/app-store/review/guidelines/)
- Conferir direitos e atribuições de cartazes, metadados e marcas de provedores, inclusive nas capturas da loja. Preparar uma conta de revisão ativa com biblioteca, amizades e resenhas de exemplo. Documentar como entrar e testar Sélete, sem depender de um convite novo, de acesso à caixa de e-mail da equipe ou de VPN particular. [Orientações para uma revisão completa](https://developer.apple.com/help/app-review/before-submitting-for-review/complete-review/)
- **Saída** — conta de revisão ensaiada fora da rede da equipe, exclusão e moderação verificadas, política e suporte publicados.

## 5. TestFlight e homologação

1. Enviar o build selecionado com `eas submit --platform ios --id <id-do-build-EAS>`. Instalar pelo TestFlight interno e executar a matriz acima. Testar instalação limpa, atualização com sessão existente e abertura de links com o app fechado.
2. Cobrir um iPhone de tela pequena e outro de tela maior, a versão mínima suportada e uma versão atual de iOS. Usar simuladores para ampliar a cobertura de layout e ao menos um aparelho físico para teclado, anexos, compartilhamento, gestos, sessão e rede celular.
3. Corrigir problemas que impeçam login, leitura, navegação, moderação ou recuperação de erro. Distribuir a um grupo externo pequeno após a revisão beta aplicável. Pedir relatos com tela, modelo, versão de iOS e número do build. [TestFlight](https://developer.apple.com/testflight/)
4. **Aceite** — fluxos principais concluídos em aparelho físico, atualização preservando dados, nenhum defeito conhecido que exponha conteúdo privado ou impeça uso dos fluxos principais. Registrar falhas menores e versão em que serão tratadas.

## 6. Publicar e acompanhar

- Preparar ficha em pt-BR com nome, subtítulo, descrição, categoria, classificação etária, suporte, política e capturas reais do build final. Destacar Explorar, listas, Amigos, Resenhas e Sélete. Preencher disponibilidade e notas de revisão no App Store Connect.
- Selecionar o mesmo build homologado, enviar para App Review e escolher liberação manual para coordenar o lançamento com o backend. Após a publicação, abrir a página brasileira da loja, verificar instalação limpa e validar os links de recomendação e avaliação.
- Nas primeiras 48 horas, acompanhar falhas de inicialização, login, WebViews, imagens e relatos pelo feedback. Manter o backend compatível com a versão Android e o iOS já instalado. Para defeitos no binário, preparar uma atualização com novo número de build e repetir o teste afetado.

**Primeiro marco verificável** — abrir o Cena Aberta pelo TestFlight em um iPhone, entrar com uma conta de teste e navegar de Explorar para uma obra, Sélete e Perfil usando a mesma sessão. Isso antecipa o teste da principal integração específica de iOS antes de investir na ficha pública.


# Ink Referral Studio

PRD — LTK Tattoo Studio
App web de indicações, agendamento e financeiro · Versão 1.0 · Baseado no protótipo e nas decisões da conversa
1. Visão geral
Produto: app web mobile-first (PWA) do estúdio LTK Tattoo Studio, com experiência de rede social (Instagram), em que o cliente acompanha suas indicações, agenda sessões e vê seus pagamentos.
Problema: a tatuadora oferece “10 indicações = 1 tatuagem grátis”, hoje controlado à mão pelo direct do Instagram e pelo WhatsApp. Não há contagem confiável, agenda organizada, nem controle de sinal e parcelas.
Objetivos
• Contar indicações de forma automática e confiável, com validação da tatuadora.
• Permitir agendar dia e horário sem troca de mensagens.
• Cobrar sinal e parcelas por Pix e mostrar tudo na aba Financeiro.
• Dar à tatuadora um painel simples para agenda, indicações, clientes e pagamentos.
Fora do escopo da v1: loja de produtos, chat interno, app nativo nas lojas, nota fiscal automática, múltiplos tatuadores.
2. Papéis de usuário
• Cliente: entra com Google, vê Início, Flores, Agendar, Financeiro e Perfil.
• Admin (tatuadora): acessa também /admin. O papel fica em profiles.role e nunca pode ser alterado pelo próprio usuário.
• Visitante indicado: chega por link ?ref=CODIGO, entra com Google e vira cliente com indicador vinculado.
3. Stack e integrações
• Front: React + TypeScript + Tailwind + shadcn/ui + framer-motion, gerado no Lovable e versionado no GitHub.
• Backend: Supabase (Auth com Google, Postgres com RLS, Storage, Realtime, Edge Functions, pg_cron). Região São Paulo, se disponível.
• Agendamento: Cal.com embutido (@calcom/embed-react, modo inline) com webhook para o Supabase.
• Pagamentos: Asaas (Pix, boleto, cartão e cobrança parcelada), com webhook. Confirmar na conta: taxas, limites e Pix parcelado.
• E-mail transacional: Resend (confirmação e lembrete 24h).
• Segredos: chaves do Asaas, Cal.com e Resend apenas em Supabase Secrets. Nenhum dado de cartão é guardado no banco, só IDs do Asaas.
4. Identidade visual
Inspiração: logo da LTK (monograma Didone, lírio fine line, lua crescente, estrelas de quatro pontas, arcos pontilhados, linha orbital, “TATTOO STUDIO” espaçado). O app é claro e floral, com tinta escura nos ornamentos.
Tokens
• Fundo #F7F6F2 (branco quente) · cartão #FFFFFF · tinta #2B2F36.
• Azul pastel #BCD7EE, azul principal #7FA6CC · amarelo pastel #F6E3A1 · cinza #E3E5E8.
• Texto secundário #5F6670 (contraste mínimo AA sobre o fundo; nunca abaixo disso).
• Modo escuro opcional (fase 3), com os mesmos tokens invertidos.
Tipografia: Bodoni Moda para títulos, números grandes e monograma; Inter para o corpo. Corpo mínimo 14 px, legendas mínimo 12 px.
Ornamentos (SVG, sem degradês): lírio fine line com hachuras e pontilhado, lua crescente, estrela de quatro pontas, arco pontilhado, elipse orbital, divisor com estrela. Usar o SVG oficial da logo (fornecido pelo cliente) no login e no cabeçalho. Versão simplificada do lírio para ícones pequenos.
Movimento
• Entradas suaves (200 a 500 ms), curtida com coração, flor que “nasce” ao ser conquistada, linha orbital que se desenha no login.
• Nada gira ou pisca em loop contínuo. Estrelas podem brilhar só no login.
• Respeitar prefers-reduced-motion: sem animações, só mudança de estado.
Acessibilidade: alvos de toque de 44 px, contraste AA, foco visível, rótulos nos ícones.
5. Navegação
Barra inferior com 5 abas: Início, Flores, Agendar, Financeiro, Perfil. Rotas: /login, /, /flores, /agendar, /financeiro, /perfil, /admin/* (apenas admin, com layout responsivo, útil também no celular).
6. Telas e comportamento
6.1 Login e onboarding
• Tela com monograma reduzido (cabe em telas de 640 px de altura sem rolar), texto curto e botão “Entrar com Google”.
• Primeiro acesso: pedir WhatsApp (obrigatório, com máscara BR), confirmar “tenho 18 anos ou mais”, aceitar termos e política de privacidade (LGPD) e, opcionalmente, informar um código de indicação (preenchido se vier de ?ref=).
• Nome, e-mail e foto vêm do Google.
• Critério de aceite: usuário novo não chega ao app sem concluir o onboarding.
6.2 Início
• No topo, o cartão “Suas flores” (progresso x/10, barra e botão “Ver minhas flores”). É a ação principal do produto.
• Destaques estáticos por estilo (Blackwork, Fine Line, Minimalismo, Anime, Flores) que filtram o feed.
• Feed com fotos reais de portfolio_posts (imagem, legenda, estilo). Curtir com toque duplo. Botão “Agendar” em cada post.
• Estado vazio elegante quando não houver posts.
6.3 Flores (indicações)
• Cartão com contador, barra e 10 espaços (lírio simplificado quando conquistado).
• Código pessoal com “Copiar” e “Compartilhar” (Web Share API; alternativa wa.me com mensagem pronta e link ?ref=CODIGO).
• Lista de indicados com status: Aguardando 1ª sessão, Pronta para validar, Validada, Recusada.
• Ao chegar em 10 flores validadas: banner “Tatuagem liberada” com botão “Agendar minha tatuagem”.
• Não existe botão de simulação em produção.
6.4 Agendar (duas etapas)
Etapa 1 — Detalhes da tattoo (tela própria):
• Tipo: Orçamento, Sessão, ou Tatuagem das 10 flores (só habilitada se houver recompensa disponível).
• Nome e e-mail do Google (somente leitura).
• WhatsApp para contato (preenchido do perfil, editável).
• “Essa é a sua primeira tatuagem?” Sim / Não (obrigatório).
• Estilo (chips), região do corpo e ideia (texto livre).
• Até 2 imagens de referência: jpg, png ou webp, até 5 MB cada, com pré-visualização e remoção. Enviadas ao Supabase Storage em bucket privado.
• Botão “Escolher dia e horário” cria booking_requests e booking_request_images e segue.
Etapa 2 — Dia e horário (Cal.com embutido):
• Embed inline com tema nas cores do app. Nome e e-mail pré-preenchidos e travados; WhatsApp e “primeira tatuagem” pré-preenchidos como perguntas do evento; campo oculto request_id.
• Eventos no Cal.com: orcamento, sessao-pequena, sessao-media, sessao-grande, tatuagem-10-flores. Endereço do estúdio no evento.
• Após reservar: tela de sucesso e, se houver sinal, botão “Pagar sinal por Pix”.
• Observação: o Cal.com não oferece upload de arquivo; por isso as imagens são enviadas na etapa 1.
6.5 Financeiro
• Resumo: total pago, total em aberto, próximo vencimento.
• Aba Transações: data, descrição (por exemplo, “Sinal — Sessão 12/12”), valor, método (Pix, cartão, boleto, dinheiro) e status (pago, pendente, vencido, reembolsado).
• Aba Parcelamentos: cartão por plano com “3 de 6 pagas”, barra, valor da parcela, próximo vencimento e lista das parcelas.
• Adiantar pagamento (botão em cada plano ativo): abre sheet para escolher “Próxima parcela”, “N parcelas” (stepper) ou “Quitar tudo”. Mostra o valor total, gera Pix com QR code e copia-e-cola, acompanha o pagamento em tempo real (Realtime) e confirma com animação. Regra padrão: as parcelas pagas são as próximas em ordem de vencimento, sem desconto (decisões na seção 10).
• Pix pendente do sinal aparece no topo com botão “Pagar agora”.
• Dados vêm só das tabelas do Supabase, atualizadas por webhook.
6.6 Perfil
• Foto, nome, e-mail, WhatsApp editável, código de indicação, próximos agendamentos, histórico, sair, excluir conta e dados (LGPD).
• Botão de painel admin apenas para role = admin.
6.7 Admin
• Agenda: hoje, semana e pendentes. Detalhe do agendamento com WhatsApp (wa.me), selo “Primeira tatuagem”, ideia, estilo e galeria das imagens de referência. Ações: Confirmar, Recusar, Remarcar (link do Cal.com), Marcar como concluída, Não compareceu.
• Indicações: fila “Prontas para validar” (indicado concluiu a 1ª sessão). Ações: Validar ou Recusar com motivo.
• Clientes: busca, progresso de flores, histórico de sessões e pagamentos. Botão “Liberar tatuagem” quando houver recompensa disponível.
• Pagamentos: cobranças, criar parcelamento para um agendamento, registrar pagamento em dinheiro ou Pix manual, ver adiantamentos.
• Portfólio: enviar fotos, legenda, estilo, ordenar e publicar.
• Configurações: percentual do sinal, duração por tamanho, textos das regras.
7. Regras de negócio
1.  Código de indicação único por usuário (6 a 8 caracteres, sem ambiguidade).
2.  O indicador é definido no cadastro (ou por ?ref=) e não pode mudar. Auto-indicação é bloqueada.
3.  Uma pessoa só pode ser indicada uma vez e deve ser cliente novo (sem sessão anterior concluída).
4.  A flor só conta quando a 1ª sessão do indicado é marcada como concluída e a tatuagem valida a indicação.
5.  A cada 10 flores validadas gera-se 1 recompensa (reward_claims, status available). O progresso é calculado: validadas menos 10 vezes as recompensas já criadas.
6.  A recompensa só pode ser usada no evento tatuagem-10-flores. O app esconde a opção sem recompensa e o webhook também checa (reserva sem direito vai para pendente com alerta ao admin).
7.  Sinal: percentual configurável do valor da sessão, cobrado por Pix logo após a reserva. Reserva sem sinal pago em 24 h é marcada como pendente de pagamento (prazo configurável).
8.  Todo webhook é idempotente (tabela webhook_events) e valida assinatura ou token.
9.  Cliente só vê os próprios dados. Admin vê todos.
8. Modelo de dados (Supabase)
Valores monetários em centavos. Todas as tabelas têm id uuid e created_at.
• profiles: id (igual a auth.users.id), full_name, email, avatar_url, whatsapp, role (client ou admin, padrão client), referral_code (único), referred_by (nulo ou profiles.id), adult_confirmed, consent_at.
• referrals: referrer_id, referred_id (único), appointment_id, status (pending, ready, validated, rejected), validated_by, validated_at, reject_reason.
• reward_claims: user_id, status (available, scheduled, redeemed), appointment_id.
• booking_requests: user_id, type, whatsapp, first_tattoo, style, body_area, idea, consumed.
• booking_request_images: request_id, storage_path, com limite de 2 por pedido (trigger).
• appointments: user_id, request_id, cal_booking_uid (único), type, starts_at, ends_at, status (pending, confirmed, declined, cancelled, done, no_show), total_cents, deposit_cents.
• installment_plans: user_id, appointment_id, asaas_installment_id, total_cents, installments_count, status.
• payments: user_id, appointment_id, plan_id, installment_number, asaas_payment_id (único), kind (deposit, balance, installment), method (pix, credit_card, boleto, cash), amount_cents, status (pending, paid, overdue, refunded, cancelled), due_date, paid_at, invoice_url.
• portfolio_posts: image_path, caption, style, position, published.
• post_likes: post_id, user_id (único por par).
• webhook_events: provider, event_id (único), payload, processed_at.
• studio_settings (1 linha): deposit_percent, deposit_deadline_hours, reward_rules_text.
Segurança (RLS)
• Função is_admin() (security definer) lê profiles.role.
• Cliente: lê e escreve só linhas com user_id = auth.uid(); não altera role, referred_by nem status de agendamento, indicação ou pagamento.
• Admin: leitura e escrita em tudo.
• portfolio_posts publicados são públicos para leitura.
• Storage: bucket privado references (pasta por usuário, leitura por URL assinada); bucket público portfolio.
9. Edge Functions
• calcom-webhook: valida assinatura. BOOKING_CREATED cria ou atualiza appointments pelo request_id, cria a cobrança do sinal e a indicação (pending) se houver referred_by. BOOKING_CANCELLED e BOOKING_RESCHEDULED atualizam a reserva. Conclusão da sessão é manual no admin.
• asaas-webhook: valida token. Eventos de cobrança atualizam payments (pago, vencido, reembolsado).
• create-deposit-charge: gera cobrança Pix do sinal.
• create-prepay-charge: gera cobrança Pix para adiantar parcelas do plano do próprio usuário.
• create-installment-plan (admin): cria o parcelamento no Asaas e as linhas em payments.
• complete-appointment (admin): marca done e move a indicação para ready.
• validate-referral (admin): valida ou recusa e cria a recompensa quando atingir 10.
• send-reminders: agendada por pg_cron, envia e-mail 24 h antes.
10. Decisões em aberto
• O Pix pode ser cobrado dentro do Cal.com? Não confirmado. Neste PRD o sinal é cobrado pelo Asaas depois da reserva.
• Valor do sinal e política de cancelamento (sinal reembolsável ou não).
• Idade mínima: 18 anos, ou menores com autorização do responsável.
• Limite da tatuagem de recompensa (tamanho, região) e prazo de validade.
• Adiantamento: quita as próximas parcelas ou as últimas? Dá desconto?
• Parcelamento no cartão é gerenciado pelo banco do cliente; “adiantar” vale para parcelas Pix ou boleto geradas pelo estúdio.
• Emissão de nota fiscal e enquadramento fiscal da tatuadora.
• Regra do indicado: o que acontece se ele cancelar ou não comparecer.
11. Requisitos não funcionais
• Mobile-first, instalável (PWA), carregamento rápido: imagens WebP, carregamento preguiçoso, skeletons.
• LGPD: consentimento explícito, exclusão de conta e dados, imagens privadas, mínimo de dados pessoais.
• Segurança: validar entradas e tipos de arquivo no servidor, limitar tamanho e quantidade, limitar taxa nas funções, segredos só no servidor.
• Observabilidade: log de webhooks e erros no painel do Supabase.
• Testes: fluxos críticos (indicação, reserva, pagamento, adiantamento) com cenários de falha e webhooks duplicados.
12. Fases
• Fase 1 (MVP): login e onboarding, Início com portfólio, Flores, Agendar (detalhes + Cal.com + webhook), Admin (Agenda, Indicações, Clientes, Portfólio).
• Fase 2: Financeiro com Asaas (sinal, parcelamentos, adiantar pagamento), e-mails de confirmação e lembrete.
• Fase 3: modo escuro, push (PWA), comentários, relatórios, remarcação pelo app.
Se preferir, o sinal por Pix pode entrar já na Fase 1.
13. Prompts para o Lovable
Cole o PRD (seções 1 a 9) no conhecimento do projeto, se disponível, e envie os prompts abaixo um de cada vez, conferindo o resultado antes de seguir.
Prompt 1 — Base e design system
Crie um app web mobile-first chamado “LTK Tattoo Studio” com React, TypeScript, Tailwind, shadcn/ui e framer-motion. Siga as seções 4 e 5 do PRD. Configure tokens de cor, fontes (Bodoni Moda nos títulos e Inter no corpo), componentes base e a barra inferior de 5 abas (Início, Flores, Agendar, Financeiro, Perfil). Crie as rotas /login, /, /flores, /agendar, /financeiro, /perfil e /admin protegida. Ornamentos em SVG: lírio fine line com hachuras, lua crescente, estrela de quatro pontas, arco pontilhado, linha orbital. Sem degradês nos ornamentos. Nada em loop contínuo, e respeite prefers-reduced-motion. Texto secundário #5F6670, corpo mínimo 14px, alvos de toque de 44px. Sem dados fictícios.
Prompt 2 — Banco de dados e segurança
Conecte ao Supabase. Crie as migrations das tabelas da seção 8 do PRD, com chaves estrangeiras, índices, restrição de no máximo 2 imagens por pedido de agendamento e a função is_admin(). Ative RLS em todas as tabelas com as regras da seção 8: cliente só acessa suas linhas, não altera role, referred_by nem status; admin acessa tudo; portfolio_posts publicados são públicos. Crie o bucket privado “references” (pasta por usuário, URL assinada) e o bucket público “portfolio”. Gere o referral_code automaticamente no cadastro.
Prompt 3 — Login e onboarding
Implemente login com Google via Supabase Auth e o onboarding da seção 6.1: WhatsApp com máscara brasileira, confirmação de 18 anos, aceite de termos e privacidade, código de indicação opcional (preenchido por ?ref=). Salve em profiles. Bloqueie o app até o onboarding terminar. Tela de login com monograma reduzido que caiba em 640px de altura sem rolar.
Prompt 4 — Início e Flores
Implemente Início e Flores conforme as seções 6.2 e 6.3. No Início, o cartão “Suas flores” fica no topo; depois destaques estáticos por estilo e o feed de portfolio_posts com fotos reais, curtir com toque duplo e botão Agendar. Em Flores: progresso x/10, 10 espaços, código com copiar e compartilhar (Web Share e wa.me com ?ref=), lista de indicados com status e banner “Tatuagem liberada” ao atingir 10. Calcule o progresso a partir de referrals validadas e reward_claims. Sem botão de simulação.
Prompt 5 — Agendar
Implemente a aba Agendar em duas etapas (seção 6.4). Etapa 1: tipo (a opção da tatuagem das 10 flores só habilitada se houver reward_claims disponível), nome e e-mail do Google somente leitura, WhatsApp, pergunta “Essa é a sua primeira tatuagem?” (Sim/Não), estilo, região, ideia e upload de até 2 imagens (jpg, png, webp, até 5 MB) para o bucket privado “references”, com pré-visualização. Ao continuar, crie booking_requests e booking_request_images. Etapa 2: embed inline do Cal.com (@calcom/embed-react) com o tema do app, nome e e-mail pré-preenchidos e travados, WhatsApp e primeira tatuagem pré-preenchidos, e o request_id em campo oculto. Use variáveis de ambiente para os slugs dos eventos.
Prompt 6 — Painel admin
Implemente /admin conforme a seção 6.7, acessível só com role admin. Abas: Agenda (com detalhe, WhatsApp via wa.me, selo de primeira tatuagem e galeria das imagens de referência por URL assinada; ações Confirmar, Recusar, Remarcar, Concluir, Não compareceu), Indicações (fila para validar ou recusar), Clientes, Pagamentos, Portfólio (upload, ordem, publicar) e Configurações. Use Realtime para a agenda e um badge de pendências. As ações de status chamam as Edge Functions complete-appointment e validate-referral.
Prompt 7 — Webhooks e pagamentos
Crie as Edge Functions da seção 9. calcom-webhook: valide a assinatura, seja idempotente via webhook_events, trate BOOKING_CREATED, CANCELLED e RESCHEDULED, vincule pelo request_id e crie a cobrança do sinal e a indicação pendente. asaas-webhook: valide o token, seja idempotente e atualize payments. Crie create-deposit-charge, create-prepay-charge e create-installment-plan usando a API do Asaas com a chave em Supabase Secrets. Nunca grave dados de cartão.
Prompt 8 — Aba Financeiro
Implemente a aba Financeiro conforme a seção 6.5: resumo (pago, em aberto, próximo vencimento), abas Transações e Parcelamentos, método de pagamento em cada transação, cartão de parcelamento com “3 de 6 pagas” e barra de progresso, e o botão “Adiantar pagamento” que abre um sheet para escolher próxima parcela, N parcelas ou quitar tudo. Gere o Pix com QR code e copia-e-cola por create-prepay-charge e acompanhe o pagamento em tempo real, com animação de confirmação. Leia apenas as tabelas do Supabase (RLS).

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://ink-referral-studio.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/20c63d4e-03ae-46d9-a712-d094e2b44bb5).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

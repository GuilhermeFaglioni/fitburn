# 010 — Landing page da Fitburn Brasil (proposta comercial)

- **Status**: TODO
- **Branch**: `feat/<nº desta issue>-landing-page`, a partir de `main` (seção 3 do fluxo agêntico); PR para `main`
- **Tipo**: UI (seção 5 do fluxo agêntico): **PR sem auto-merge, com `ready-for-human`** até o Guilherme aprovar.
- **Implementador**: Claude Sonnet 5.5
- **Escopo estimado**: pacote novo `packages/landing` (~25 arquivos), 1 Dockerfile e 1 template de nginx novos, ajustes em 2 Dockerfiles, no compose do Coolify, no `package.json` da raiz e em 4 documentos.

Este plano é autocontido: todo o conteúdo, os tokens, as decisões e os critérios de aceite estão aqui. Decisão de produto ou de design que não estiver aqui **não é sua**. Pare e pergunte (comentário no PR com `needs-info`). Dúvida pequena (nome de arquivo, ordem de import) você resolve com o mais simples e registra no corpo do PR.

---

## 0. Leia antes

1. `AGENTS.md`, `GLOSSARY.md`, `docs/decisions.md` (D-038 em especial), `docs/agents/fluxo-agentico.md` (seções 4 e 5).
2. `docs/design/design-system.md` e `packages/web/src/styles/tokens.css`: a landing usa **estes** tokens, importados do app, sem cópia.
3. `docker-compose.coolify.yml`, `docker/web/Dockerfile`, `docker/web/nginx.conf`: o novo serviço segue o mesmo padrão.

## 1. Contexto e decisões (todas aprovadas pelo dono do produto em 2026-11-10)

A landing é uma **proposta comercial**: o Guilherme vai oferecê-la à Fitburn Brasil, um estúdio de musculação no bairro Silveira, em BH. Ela fica no domínio de demonstração dele, fora do índice do Google, até a venda. Depois troca de domínio só por configuração.

| # | Decisão |
|---|---|
| L1 | **Objetivo único:** agendar a aula experimental gratuita. Sem preço público. |
| L2 | **CTA principal:** WhatsApp `5531985141034` com mensagem pronta. **Secundário:** ligar para (31) 3567-8819. |
| L3 | **Stack:** pacote `packages/landing` com **Astro**, saída 100% estática, **zero JS próprio**. O único script é o do analytics. Sem React e sem ilhas. |
| L4 | **Visual:** tokens do app (`packages/web/src/styles/tokens.css`) + estilo editorial (tipografia grande, numeração como elemento gráfico, laranja como acento, ênfase em itálico Cormorant). Títulos em DM Sans 700, como no app. |
| L5 | **Tema: só escuro.** Exceção ao D-038, que vale para cliente e admin. A landing é peça de marketing e segue o registro noturno da marca. O `<html>` sai com `data-theme="dark"`, o que ativa o bloco escuro de `tokens.css`. Sem botão de tema. |
| L6 | **Botão primário:** fundo `--brand` (#ED6E34) com **texto escuro #0A0A0A (6,49:1)**. O botão do app (texto branco no gradiente, 3,05:1 e 2,43:1) **não** é reaproveitado. |
| L7 | **O app não aparece na landing.** Nenhum link para ele. |
| L8 | **Endereço:** `https://site.fitburn.faglionidev.com`. O app continua em `fitburn.faglionidev.com`, sem mudança nenhuma, e o service worker dele nunca vê a landing. |
| L9 | **Indexação:** `noindex` enquanto for proposta, controlado por variável de ambiente (`PUBLIC_INDEXABLE`). |
| L10 | **Sem formulário** (não coleta dado pessoal). **Sem blog.** |
| L11 | **Analytics:** Umami hospedado no Coolify do Guilherme, sem cookies, com eventos nos cliques de WhatsApp e telefone. O script só entra se as variáveis existirem. |
| L12 | **Mapa:** iframe do Google Maps, com carregamento adiado e proporção fixa. |
| L13 | **Deploy:** novo serviço `landing` no mesmo compose do Coolify. **Você não faz deploy.** Entrega o build, o compose e o runbook. |
| L14 | **H1:** "Chega de treinar sozinho. Musculação com 1 professor para cada *4 alunos*, no Silveira." |
| L15 | **Fotos:** banco de imagens com licença livre (Unsplash ou Pexels), apenas para representar, com tratamento em preto e branco. O alt descreve a cena e **nunca** diz que é o estúdio Fitburn. Trocar pelas fotos reais antes de ir ao ar no domínio da Fitburn. |
| L16 | **Fora da página até o dono confirmar:** "mais de 10 anos", prazo de resposta, Fitburn Zone, depoimentos, nota do Google, nomes e registros da equipe de saúde, e-mail, CNPJ e domingo. Fica o limite de 400 alunos, que está no site oficial. |
| L17 | **Nome padronizado:** "Fitburn Brasil". Logo = chama do `flame.svg` + wordmark "FITBURN" em DM Sans 700 com tracking largo, até o vetor oficial chegar. |

### Regras de copy (valem para qualquer texto que você precisar escrever)

- Fato verificável no lugar de adjetivo. Frases curtas, "você", sem exclamação.
- **Proibido:** superlativo sem prova ("o melhor", "o mais completo"), promessa de resultado ou prazo, promessa de cura ou tratamento, "metodologia exclusiva", "resultados rápidos", urgência falsa, antes/depois, "Clique aqui", "Saiba mais".
- Use **exatamente** o conteúdo da seção 5. Não invente texto novo de conteúdo. Texto técnico (alt, `aria-label`) você escreve seguindo estas regras.

---

## 2. Arquivos

### Criar

```
packages/landing/
├── package.json
├── astro.config.mjs
├── tsconfig.json
├── vitest.config.ts
├── CREDITS.md                       # fotos: URL, autor, licença, data do download
├── public/
│   ├── flame.svg                    # cópia idêntica de packages/web/public/flame.svg (teste confere)
│   ├── og.png                       # 1200x630, gerado por scripts/og.mjs e commitado
│   └── apple-touch-icon.png         # 180x180, gerado pelo mesmo script
├── og/og.html                       # molde do OG, usa os mesmos tokens e fontes
├── scripts/og.mjs                   # playwright-core + CHROMIUM_PATH, como scripts/check-360
├── src/
│   ├── pages/
│   │   ├── index.astro
│   │   └── robots.txt.ts            # depende de PUBLIC_INDEXABLE
│   ├── layouts/BaseLayout.astro     # <head>, meta, JSON-LD, fontes, analytics, skip link
│   ├── components/
│   │   ├── Logo.astro
│   │   ├── CtaLink.astro            # variantes: primary | secondary | ghost; tipos: whatsapp | tel | plain
│   │   ├── SectionHeading.astro     # kicker + H2 com ênfase
│   │   ├── Photo.astro              # <Picture> com P&B, proporção fixa, alt obrigatório
│   │   ├── Header.astro
│   │   ├── Hero.astro
│   │   ├── Facts.astro
│   │   ├── Differentials.astro
│   │   ├── HowItWorks.astro
│   │   ├── Modalities.astro
│   │   ├── HealthTeam.astro
│   │   ├── Amenities.astro
│   │   ├── Plans.astro
│   │   ├── Faq.astro
│   │   ├── Visit.astro              # CTA final + endereço + horários + mapa
│   │   ├── Footer.astro
│   │   └── MobileActionBar.astro
│   ├── content/
│   │   ├── site.ts                  # NAP, horários, telefones, redes, mensagens de WhatsApp, URLs
│   │   ├── copy.ts                  # todos os textos das seções (seção 5 deste plano)
│   │   └── faq.ts                   # perguntas e respostas (a mesma fonte para o HTML e o JSON-LD)
│   ├── lib/
│   │   ├── whatsapp.ts              # whatsappUrl(message) -> https://wa.me/5531985141034?text=...
│   │   ├── schema.ts                # gymJsonLd(site), faqJsonLd(faq)
│   │   └── env.ts                   # leitura tipada de PUBLIC_* com padrões
│   ├── styles/
│   │   ├── landing-tokens.css       # SÓ os tokens novos da seção 3.2
│   │   └── base.css                 # importa tokens do app + landing-tokens; reset, foco, skip link, reveal
│   └── assets/photos/               # 6 fotos (seção 6)
└── test/
    ├── build.test.ts                # lê dist/index.html já buildado
    ├── seo.test.ts
    ├── schema.test.ts
    ├── links.test.ts
    ├── a11y-static.test.ts
    ├── tokens.test.ts
    ├── budget.test.ts
    └── lib.test.ts                  # whatsappUrl, schema e env (unitários)

docker/landing/
├── Dockerfile
└── nginx.conf.template              # envsubst da imagem oficial do nginx (ANALYTICS_ORIGIN)
```

### Alterar

| Arquivo | Mudança |
|---|---|
| `package.json` (raiz) | `"dev:landing": "pnpm --filter @fitburn/landing dev"`. Em `test`, acrescentar `&& pnpm --filter @fitburn/landing test`. Acrescentar `"test:landing"`. |
| `docker/web/Dockerfile`, `docker/api/Dockerfile` | `COPY packages/landing/package.json packages/landing/` junto dos outros `package.json`, para o `--frozen-lockfile` não quebrar. |
| `docker-compose.coolify.yml` | Serviço `landing` (seção 8). |
| `docs/decisions.md` | D-039 e D-040 (seção 9). |
| `docs/design/design-system.md` | Seção "Landing (aprovados em 2026-11-10)" com os tokens da seção 3.2. |
| `docs/deploy-coolify.md` | Seção "Landing" (seção 8). |
| `README.md` | `pnpm dev:landing` e o pacote na lista do monorepo. |

Criar também `docs/landing/antes-de-publicar.md`, com a lista da seção 11.

---

## 3. Tokens e estilo

### 3.1 Tokens do app (sem cópia)

`src/styles/base.css` começa com:

```css
@import "../../../web/src/styles/tokens.css";
@import "./landing-tokens.css";
```

O `<html>` tem `data-theme="dark"`, e é isso que ativa o bloco `:root[data-theme="dark"]` de `tokens.css`. **Não** redeclare nenhum token do app. O Dockerfile da landing precisa copiar `packages/web/src/styles/tokens.css` (seção 8).

Tokens do app que a landing usa (valores no escuro):
- **Cores:** `--bg` #0A0A0A, `--bg-soft`, `--surface` #161311, `--surface-2` #1E1916, `--ink` #FFF, `--ink-2`, `--muted` #A39A94, `--faint`, `--line`, `--line-2`, `--brand` #ED6E34, `--brand-strong` #F08A5A, `--brand-hover` #F58A55, `--brand-tint`, `--brand-line`, `--grad-text`.
- **Raios e sombras:** `--r-sm`, `--r-md`, `--r-lg`, `--r-xl`, `--r-pill`, `--sh-1`, `--sh-2`, `--sh-cta`, `--sh-focus`.
- **Espaçamento:** `--s-1` a `--s-24`.
- **Tipografia:** `--font-sans`, `--font-serif`, `--text-display` (clamp 34–72px), `--text-h1` (24px, título de card), `--text-h3`, `--text-body`, `--text-small`, `--text-kicker`, `--weight-*`, `--leading-*`, `--tracking-*`.
- **Movimento:** `--ease-out`, `--duration-state`, `--press-scale`.

### 3.2 Tokens novos da landing (`landing-tokens.css`)

São os únicos valores literais permitidos fora de `tokens.css`. Cada um leva um comentário com o motivo.

```css
:root {
  /* H2 de seção de marketing (proposta: 52px / 1.06, fluido, mínimo 28px). Não é token do app. */
  --text-h2-marketing: clamp(28px, 4.6vw, 52px);
  --leading-h2-marketing: 1.06;
  /* Linha de apoio do H1 (segunda frase do herói). */
  --text-hero-sub: clamp(22px, 3.2vw, 36px);
  /* Lead (subtítulo do herói e intros de seção). */
  --text-lead: clamp(17px, 1.6vw, 20px);
  /* Rótulo do botão da landing: 17px, como no site atual (o app usa --text-action, 15px). */
  --text-cta: 17px;
  /* Alvo de toque mínimo do botão. */
  --cta-min-h: 52px;
  /* Texto sobre o laranja de marca: escuro, 6,49:1 sobre #ED6E34 e 8,15:1 sobre --brand-hover (decisão L6). */
  --cta-ink: #0A0A0A;
  /* Container da proposta (1240px) e gutter de 48px no desktop. O app usa --container-max 1200px. */
  --landing-max: 1240px;
  --landing-gutter: var(--s-4);
  --landing-gutter-lg: var(--s-12);
  /* Respiro vertical entre seções. */
  --section-y: var(--s-16);
  --section-y-lg: var(--s-24);
  /* Deslocamento do fade-up de entrada (inventário: 16 a 24px). */
  --reveal-shift: 20px;
  /* Altura da barra fixa de ações no celular (o body reserva esse espaço). */
  --action-bar-h: 72px;
}
@media (prefers-reduced-motion: reduce) {
  :root { --reveal-shift: 0px; }
}
```

### 3.3 Regras visuais

- **Fundo:** `--bg`. As seções alternam `--bg` e `--surface` para criar ritmo. Cards em `--surface-2`, com borda `--line` e raio `--r-lg`.
- **Laranja é acento:** botão primário, números da faixa de fatos, numeração 01–04, ênfases. Nunca como fundo de área grande; a única exceção é o botão.
- **Ênfase em título:** `<em>` com `font-family: var(--font-serif); font-style: italic; font-weight: 700`, cor `--brand-strong` (8,0:1 sobre `--bg`). Uma ênfase por título, no máximo.
- **Kicker:** `--text-kicker`, 700, `--tracking-kicker`, caixa alta, cor `--brand-strong`.
- **Display:** H1 com `--text-display`, `--leading-display`, `--tracking-display`, 700. H2 com `--text-h2-marketing`, `--tracking-display`.
- **Números de destaque** (faixa de fatos e 01–04): `--text-display`, cor `--brand` (6,06:1 sobre `--surface`), `font-variant-numeric: tabular-nums`.
- **Texto de apoio:** `--muted` (6,7:1 sobre `--surface`). Não use `--faint` em texto corrido.
- **Botão primário:**
  - fundo `--brand`, texto `--cta-ink`, `--text-cta`, 700, `min-height: var(--cta-min-h)`, raio `--r-md`, sombra `--sh-cta`;
  - hover `--brand-hover`, active `scale(var(--press-scale))`, transições com `--duration-state` e `--ease-out`.
- **Botão secundário:** transparente, borda `--line-2`, texto `--ink`; no hover, borda `--brand-line`.
- **Foco:** `:focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; box-shadow: var(--sh-focus); }`.
- **Layout:**
  - container `max-width: var(--landing-max)`, padding lateral `--landing-gutter`, que vira `--landing-gutter-lg` a partir de 1024px;
  - mobile primeiro; breakpoints 640, 900 e 1024px;
  - sem rolagem horizontal em 320px.
- **Reveal (fade-up):** só CSS, sem JS. O conteúdo é sempre visível por padrão; o reveal é melhoria progressiva:
  ```css
  @media (prefers-reduced-motion: no-preference) {
    @supports (animation-timeline: view()) {
      .reveal { animation: reveal linear both; animation-timeline: view(); animation-range: entry 0% entry 40%; }
    }
  }
  @keyframes reveal { from { opacity: 0; transform: translateY(var(--reveal-shift)); } to { opacity: 1; transform: none; } }
  ```
  Aplique em seções e cards. **Nunca** no herói, porque atrasaria o LCP.
- **Fotos:** `filter: grayscale(1) contrast(1.05)` na `<img>`, `aspect-ratio` fixo no contêiner e raio `--r-lg` (`--r-xl` no herói).
- **Fontes:** autohospedadas com `@fontsource/dm-sans` (400, 500, 700, subset latin) e `@fontsource/cormorant` (só itálico 700, latin). `font-display: swap`. Faça `preload` só do woff2 de DM Sans 700 latin. **Não** use Google Fonts: um domínio a menos e a CSP fica `font-src 'self'`.

---

## 4. Configuração técnica

### 4.1 `package.json` de `@fitburn/landing`

- `"private": true`, `"type": "module"`.
- **Todas** as dependências vão em `devDependencies`: `astro`, `@astrojs/sitemap`, `@fontsource/dm-sans`, `@fontsource/cormorant`, `vitest`, `node-html-parser` (para os testes), `typescript` (a mesma versão do repo) e `@astrojs/check`, se for usado. O site é estático e nada vai para produção como pacote; assim `pnpm audit --prod` da CI não passa a auditar o Astro.
- Use a **versão estável mais recente** do Astro e dos plugins no momento da instalação (`pnpm view astro version`), sem `latest` solto. O lockfile fixa as versões.
- Scripts:
  - `"dev": "astro dev --port 4321"`
  - `"build": "astro build"`
  - `"preview": "astro preview"`
  - `"test": "astro build && vitest run"` (a CI roda `test` antes de `build`, então o teste builda sozinho)
  - `"typecheck": "astro check"`
  - `"og": "node scripts/og.mjs"`
- **Risco conhecido:** o repo usa TypeScript 7. Se `astro check` não funcionar com ele, troque `typecheck` por `tsc --noEmit -p tsconfig.json`, cobrindo `src/**/*.ts` e `test/**/*.ts`, e registre a troca no PR. Não rebaixe o TypeScript do repo.

### 4.2 `astro.config.mjs`

- `site: process.env.PUBLIC_SITE_URL ?? "https://site.fitburn.faglionidev.com"`.
- `output: "static"`, `trailingSlash: "never"`, `build: { inlineStylesheets: "never", format: "file" }`. CSS em arquivo permite `style-src 'self'` sem `'unsafe-inline'`. Atributos `style=""` também são bloqueados por essa CSP, então **não use `style=` inline**.
- `integrations: [sitemap()]`.
- `image`: serviço sharp padrão.
- Nenhum `<script>` do Astro deve aparecer no build. O teste de orçamento confere.

### 4.3 Variáveis de ambiente (build)

| Variável | Padrão | Uso |
|---|---|---|
| `PUBLIC_SITE_URL` | `https://site.fitburn.faglionidev.com` | canonical, `og:url`, sitemap, JSON-LD `url` |
| `PUBLIC_INDEXABLE` | `false` | `"true"` remove o `noindex` e coloca `Sitemap:` no robots.txt |
| `PUBLIC_UMAMI_SRC` | vazio | URL do `script.js` do Umami; vazio = sem analytics |
| `PUBLIC_UMAMI_WEBSITE_ID` | vazio | `data-website-id` |

`src/lib/env.ts` lê, valida (URL sem barra final; booleano só `"true"`) e exporta. O analytics só entra se **as duas** variáveis do Umami existirem.

Variável de **runtime** do nginx: `ANALYTICS_ORIGIN` (ex.: `https://umami.faglionidev.com`), usada na CSP. Pode ficar vazia.

### 4.4 `<head>` (BaseLayout)

```html
<html lang="pt-BR" data-theme="dark">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Estúdio de Musculação no Silveira, BH | Aula Grátis | Fitburn</title>
<meta name="description" content="Musculação no Silveira, BH: 1 professor para cada 4 alunos, avaliação completa e aula experimental grátis. Agende pelo WhatsApp.">
<link rel="canonical" href="{SITE_URL}/">
<meta name="robots" content="noindex, nofollow">        <!-- só se PUBLIC_INDEXABLE != true -->
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#0A0A0A">
<link rel="icon" type="image/svg+xml" href="/flame.svg">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" as="font" type="font/woff2" crossorigin href="{dm-sans-700-latin.woff2}">
<!-- Open Graph / Twitter -->
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Fitburn Brasil">
<meta property="og:title" content="Chega de treinar sozinho. | Fitburn Brasil">
<meta property="og:description" content="Musculação no Silveira, BH, com 1 professor para cada 4 alunos. Sua primeira aula é grátis.">
<meta property="og:url" content="{SITE_URL}/">
<meta property="og:image" content="{SITE_URL}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Fitburn Brasil: musculação com 1 professor para cada 4 alunos, no Silveira, BH.">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{ExerciseGym}</script>
<script type="application/ld+json">{FAQPage}</script>
<!-- analytics, se configurado -->
<script defer src="{PUBLIC_UMAMI_SRC}" data-website-id="{ID}" data-domains="{host do SITE_URL}"></script>
```

- **Sem `meta keywords`** e com uma única meta description.
- O `theme-color` literal é exceção aceita: atributo HTML, sem acesso a token.

### 4.5 robots.txt (`src/pages/robots.txt.ts`)

- **Não indexável:** `User-agent: *` + `Allow: /`. O bloqueio vem do `noindex` na página e do header `X-Robots-Tag` do nginx. Não use `Disallow`, senão o Google não lê o `noindex`.
- **Indexável:** `User-agent: *`, `Allow: /` e `Sitemap: {SITE_URL}/sitemap-index.xml`.

---

## 5. Conteúdo final, seção por seção

Todo texto vive em `src/content/copy.ts`, `site.ts` e `faq.ts`. Os componentes só leem desses arquivos. O texto abaixo é o **final**; copie exatamente, inclusive pontuação e acentos. *Itálico* = `<em>` (ênfase da seção 3.3).

### 5.0 Dados (`site.ts`)

```ts
name: "Fitburn Brasil"
address: { street: "Rua Ilacir Pereira Lima, 166, Loja 04", district: "Silveira", city: "Belo Horizonte", region: "MG", postalCode: "31140-540", country: "BR" }
addressDisplay: "Rua Ilacir Pereira Lima, 166, Loja 04 · Silveira, Belo Horizonte, MG · CEP 31140-540"
geo: { lat: -19.8925232, lng: -43.9288867 }
phone: { display: "(31) 3567-8819", tel: "+553135678819" }
whatsapp: { display: "(31) 9 8514-1034", number: "5531985141034" }
hours: [
  { days: "Segunda a sexta", opens: "05:30", closes: "22:00", schemaDays: ["Monday","Tuesday","Wednesday","Thursday","Friday"] },
  { days: "Sábado", opens: "08:00", closes: "12:00", schemaDays: ["Saturday"] },
]
hoursShort: "Seg a sex, 5h30 às 22h · sáb, 8h às 12h"
social: {
  instagram: "https://www.instagram.com/fitburnbrasil/",
  facebook: "https://www.facebook.com/Fitburn.treinamentofuncional",
  youtube: "https://www.youtube.com/channel/UCFyNZEz9lIOhao_MRHbTeHw",
}
messages: {
  trial: "Olá! Quero agendar minha aula experimental grátis no Fitburn.",
  plans: "Olá! Quero conhecer os planos do Fitburn.",
}
maps: {
  embed: "https://www.google.com/maps?q=Rua%20Ilacir%20Pereira%20Lima%2C%20166%2C%20Silveira%2C%20Belo%20Horizonte%20-%20MG&z=16&output=embed",
  link:  "https://www.google.com/maps/search/?api=1&query=Rua%20Ilacir%20Pereira%20Lima%2C%20166%2C%20Silveira%2C%20Belo%20Horizonte%20-%20MG",
}
paymentAccepted: "Cartão de crédito, cartão de débito, Pix e dinheiro"
```

`whatsappUrl(msg)` = `https://wa.me/5531985141034?text=${encodeURIComponent(msg)}`.

Todo link externo usa `rel="noopener"`. Os de WhatsApp e redes abrem em nova aba (`target="_blank"`) e o rótulo acessível avisa ("abre em nova aba", texto visualmente oculto).

### 5.1 Cabeçalho (`Header`)

- **Comportamento:** fixo no topo (`position: sticky`), fundo `--bg` com borda inferior `--line`.
- **Esquerda:** Logo (chama + "FITBURN", `aria-label="Fitburn Brasil, início"`, aponta para `#inicio`).
- **Navegação** (a partir de 900px; abaixo disso fica escondida, sem menu hambúrguer porque não há JS): Como funciona (`#como-funciona`) · Modalidades (`#modalidades`) · Estrutura (`#estrutura`) · Dúvidas (`#duvidas`) · Contato (`#contato`).
- **Direita:** CtaLink primário, pequeno no celular: **"Agendar aula grátis"** → `whatsappUrl(trial)`. Evento Umami `cta-whatsapp`, local `header`.
- Primeiro elemento do `<body>`: skip link **"Pular para o conteúdo"** → `#conteudo`, que é o `<main>`.

### 5.2 Herói (`Hero`, `id="inicio"`)

- **Layout:** duas colunas a partir de 1024px (texto à esquerda, foto à direita). No celular, texto em cima e foto embaixo.
- Kicker: **ESTÚDIO DE MUSCULAÇÃO · SILVEIRA, BH**
- H1 (único da página):
  - Linha 1, `--text-display`: **Chega de treinar sozinho.**
  - Linha 2, `--text-hero-sub`, peso 500, cor `--ink-2`: **Musculação com 1 professor para cada *4 alunos*, no Silveira.**
  - As duas linhas ficam no mesmo `<h1>`, em `<span>` com `display: block`.
- Lead (`--text-lead`, `--muted`): **Avaliação de entrada, treino individual e no máximo 400 alunos no estúdio. A primeira aula é por nossa conta.**
- Botões:
  - primário **"Agendar minha aula grátis"** → `whatsappUrl(trial)`, evento `cta-whatsapp`, local `hero`;
  - secundário **"Ligar agora"** → `tel:+553135678819`, evento `cta-telefone`, local `hero`.
- Linha de apoio (`--text-small`, `--muted`): **Seg a sex, 5h30 às 22h · sáb, 8h às 12h**
- Foto `hero` (seção 6): `loading="eager"`, `fetchpriority="high"`, proporção 4:5 no celular e 5:6 no desktop.

### 5.3 Faixa de fatos (`Facts`)

- Fundo `--surface`. Quatro itens em grade: 2×2 no celular, 4 colunas a partir de 900px. Número grande + legenda.
- `<ul>` com `aria-label="Fitburn em números"`:

| Número | Legenda |
|---|---|
| **1:4** | professor para cada 4 alunos |
| **400** | alunos no máximo, por escolha |
| **5h30** | o primeiro treino do dia |
| **2** | avaliações de entrada: bioimpedância e biomecânica |

O "1:4" precisa de leitura acessível: `aria-label="1 professor para cada 4 alunos"` no item, com o número visual em `aria-hidden`.

### 5.4 Diferenciais (`Differentials`)

- Kicker: **NÃO SOMOS UMA ACADEMIA COMUM**
- H2: **Não é promessa. É *estrutura*.**
- Lista ordenada (`<ol>`). O número 01–04 é visual (`aria-hidden`). Cada item tem um H3 e um parágrafo:
  - **01 · Acompanhamento real:** Um professor para cada 4 alunos. Seu treino é corrigido, ajustado e evoluído em cada sessão, sem fila e sem esperar a sua vez.
  - **02 · Avaliação antes do primeiro treino:** Bioimpedância e avaliação biomecânica individuais. Seu plano é feito para o seu corpo, não para uma turma genérica.
  - **03 · Saúde no mesmo lugar:** Nutrição, fisioterapia, endocrinologia e nutrologia no estúdio, conversando com o seu treino.
  - **04 · Ambiente premium:** Espaço climatizado, café de cortesia, toalha gelada, cadeira de massagem e bota de recovery.
- Fechamento, em destaque (`--text-lead`, borda esquerda `--brand`): **Limite de 400 alunos. Isso não é limitação, é escolha: ninguém aqui é apenas mais um.**
- CTA primário: **"Agendar minha aula grátis"**, local `diferenciais`.

### 5.5 Como funciona (`HowItWorks`, `id="como-funciona"`)

- Kicker: **COMO FUNCIONA**
- H2: **Três passos até o seu *primeiro treino*.**
- `<ol>` com três cartões:
  1. **Agende pelo WhatsApp:** Mande uma mensagem e escolha o horário da sua aula experimental grátis.
  2. **Aula e avaliação:** Você treina com a gente e faz a avaliação de entrada: bioimpedância e avaliação biomecânica.
  3. **Plano individual:** Seu professor monta o treino para o seu objetivo. Turmas de no máximo 4 alunos, com iniciantes e avançados juntos e o treino adaptado a cada um.

### 5.6 Modalidades (`Modalities`, `id="modalidades"`)

- Kicker: **MODALIDADES**
- H2: **Do treino completo ao *treino expresso*.**
- Dois cartões lado a lado a partir de 900px:

| | Fitburn Class | Fitburn Express |
|---|---|---|
| Etiqueta (chip `--r-pill`, `--brand-tint` / `--brand-strong`) | **Até 60 min** | **Até 30 min · desde 5h30** |
| Texto | Sessões de musculação de até 60 minutos, com 1 professor para cada 4 alunos e treino adaptado às suas metas. | Para quem tem agenda apertada: musculação de até 30 minutos, a partir das 5h30, com 1 professor para cada 4 alunos. Você começa o dia treinado. |

- Foto `modalidade` (seção 6) ao lado ou abaixo dos cartões.

### 5.7 Saúde no mesmo lugar (`HealthTeam`)

- Kicker: **EQUIPE DE SAÚDE**
- H2: **O seu treino *não fica sozinho*.**
- Lead: **Especialistas no mesmo endereço do seu treino, falando a mesma língua do seu professor.**
- Três itens (H3 + parágrafo):
  - **Nutrição:** Plano alimentar alinhado à sua rotina e aos seus treinos, com acompanhamento próximo.
  - **Fisioterapia:** Prevenção, reabilitação e performance, com técnicas como o Método Busquet, integradas ao seu treino.
  - **Endocrinologia e Nutrologia:** Avaliação de exames e do histórico clínico, integrada ao treino e à nutrição.
- **Não** escreva nomes, registros, "tratar", "curar" ou "equilíbrio hormonal". Isso só entra quando os registros profissionais chegarem (seção 11).

### 5.8 Estrutura (`Amenities`, `id="estrutura"`)

- Fundo `--surface`.
- Kicker: **ESTRUTURA**
- H2: **Treinar bem começa no *ambiente*.**
- Lista com ícone (SVG inline próprio, traço `currentColor`, `aria-hidden`):
  - **Espaço climatizado**
  - **Café de cortesia**
  - **Toalha gelada durante o treino**
  - **Cadeira de massagem**
  - **Bota de recovery**
- Grade de fotos `estrutura-1` a `estrutura-4`: 2 colunas no celular, 4 no desktop, proporção 1:1, `loading="lazy"`.

### 5.9 Planos (`Plans`)

- Kicker: **PLANOS**
- H2: **Seu plano é montado *na conversa*.**
- Cartão único (`--surface-2`, `--r-xl`, borda `--brand-line`):
  - Texto: **Os planos são apresentados depois da sua aula grátis, conforme o seu objetivo e a sua rotina.**
  - Subtítulo H3: **No plano anual você tem:**
  - Lista com marcador ✓ (ícone SVG `aria-hidden`):
    - Avaliação de bioimpedância
    - Sessão de massagem relaxante
    - Trancamento de plano
    - Avaliação nutricional
    - Eventos exclusivos do Fitburn
  - CTA secundário: **"Conhecer os planos"** → `whatsappUrl(plans)`, evento `cta-whatsapp`, local `planos`.
- **Nenhum valor em R$.**

### 5.10 Dúvidas (`Faq`, `id="duvidas"`)

- Kicker: **DÚVIDAS**
- H2: **Perguntas *frequentes*.**
- Cada item é um `<details>` com `<summary>` (o ícone "+" vira "−" via CSS quando `[open]`). A pergunta fica num H3 dentro do summary. Ordem e texto exatos (`faq.ts`):

1. **A primeira aula é grátis?**
   Sim. A aula experimental é gratuita. Agende pelo WhatsApp e escolha o melhor horário para você.
2. **Preciso ter experiência?**
   Não. As turmas são heterogêneas: iniciantes, intermediários e avançados treinam juntos, e o treino é adaptado individualmente para cada um.
3. **Como são as turmas?**
   No máximo 4 alunos por professor, em sala climatizada.
4. **Não compareci à minha aula. Posso repor?**
   Sim. A reposição é agendada pelos nossos canais de atendimento, sujeita à disponibilidade de vaga e horário na semana em vigor.
5. **Quais as formas de pagamento?**
   Cartão de crédito, débito, Pix e dinheiro. O pagamento é feito na recepção do estúdio.
6. **Quais as vantagens do plano anual?**
   Avaliação de bioimpedância, sessão de massagem relaxante, trancamento de plano, avaliação nutricional e participação em eventos exclusivos do Fitburn.
7. **Como funciona o cancelamento do plano?**
   Pode ser pedido a qualquer momento, pessoalmente, desde que as mensalidades estejam em dia. As condições contratuais estão disponíveis na recepção.

- Abaixo: **Não achou sua dúvida?** + link **"Fale com a gente no WhatsApp"** → `whatsappUrl(trial)`, local `duvidas`.

### 5.11 CTA final e local (`Visit`, `id="contato"`)

- Fundo `--surface`. Duas colunas a partir de 1024px.
- **Coluna 1:**
  - Kicker: **AULA EXPERIMENTAL**
  - H2: **Sua primeira aula é *por nossa conta*.**
  - Lead: **Mande uma mensagem, escolha o horário e venha conhecer o estúdio.**
  - Botões: primário **"Agendar minha aula grátis"** (local `contato`) e secundário **"Ligar agora"** (local `contato`).
  - Bloco `<address>`, endereço em uma linha por parte:
    - Rua Ilacir Pereira Lima, 166, Loja 04
    - Silveira, Belo Horizonte, MG
    - CEP 31140-540
  - Telefones:
    - **WhatsApp** (31) 9 8514-1034, com link;
    - **Telefone** (31) 3567-8819, com `tel:`.
  - Horários: `<dl>` com Segunda a sexta 05:30 às 22:00 e Sábado 08:00 às 12:00.
- **Coluna 2:** mapa.
  ```html
  <iframe src="{maps.embed}" title="Mapa: Fitburn Brasil, Rua Ilacir Pereira Lima, 166, Silveira, Belo Horizonte"
          loading="lazy" referrerpolicy="no-referrer-when-downgrade" width="600" height="450"></iframe>
  ```
  - contêiner com `aspect-ratio: 4/3`, raio `--r-lg`, `overflow: hidden`, borda `--line`;
  - iframe a 100% × 100%, `border: 0` via classe;
  - abaixo, o link **"Abrir no Google Maps"** → `maps.link`, nova aba.

### 5.12 Rodapé (`Footer`)

- Logo, `addressDisplay`, os dois telefones e `hoursShort`.
- Redes: **Instagram**, **Facebook** e **YouTube**, com ícones SVG próprios, `aria-label` "Fitburn Brasil no Instagram (abre em nova aba)" e equivalentes.
- **© 2026 Fitburn Brasil**
- **Nada além disso:** sem créditos de SEO, sem blocos de links, sem link para o app. O crédito das fotos fica em `CREDITS.md`, não na página. Se alguma licença exigir atribuição visível, ela vai numa linha discreta no rodapé ("Fotos ilustrativas: autores no Unsplash/Pexels") e o motivo é registrado no PR.

### 5.13 Barra fixa no celular (`MobileActionBar`)

- **Comportamento:** visível só abaixo de 900px; `position: fixed` embaixo, com `padding-bottom: env(safe-area-inset-bottom)`; fundo `--surface`, borda superior `--line`; altura `--action-bar-h`.
- Dois botões lado a lado:
  - **"WhatsApp"** (primário, local `barra`);
  - **"Ligar"** (secundário, local `barra`).
- O `body` ganha `padding-bottom: calc(var(--action-bar-h) + env(safe-area-inset-bottom))` abaixo de 900px, para não cobrir o rodapé.
- `<nav aria-label="Ações rápidas">`.

### 5.14 Eventos de analytics

Atributos do Umami, sem JS próprio:
- `data-umami-event="cta-whatsapp"` ou `"cta-telefone"`;
- `data-umami-event-local="<local>"`.

Locais possíveis: `header`, `hero`, `diferenciais`, `planos`, `duvidas`, `contato`, `barra`.

---

## 6. Fotos (banco de imagens, provisórias)

| Slot | Uso | Proporção | Busca sugerida |
|---|---|---|---|
| `hero` | Herói | 4:5 / 5:6 | "personal trainer coaching woman squat", "strength training coach gym dark" |
| `modalidade` | Modalidades | 3:2 | "small group strength training", "dumbbell training coach" |
| `estrutura-1..4` | Estrutura | 1:1 | "modern gym interior dark", "gym towel water", "gym equipment rack", "massage chair" ou "recovery boots" |

**Critérios:**
- licença Unsplash ou Pexels, conferida na página de cada foto;
- sem logotipo ou marca visível;
- ambiente escuro ou neutro;
- treino supervisionado em pequeno grupo, quando possível;
- rosto em destaque só se for inevitável;
- nada de corpo à mostra estilo antes/depois;
- original de até 2400px no lado maior, em `src/assets/photos/<slot>.jpg`.

**Uso na página:**
- `Photo.astro` usa `<Picture>` de `astro:assets` com `formats={["avif","webp"]}`, `widths={[480, 768, 1080, 1600]}`, `sizes` coerente com o layout, `width` e `height` explícitos;
- `alt` descritivo e genérico, por exemplo "Professor acompanha aluna durante agachamento com barra". Nunca "aluna da Fitburn" nem "estúdio Fitburn";
- `CREDITS.md`: slot, URL da foto, autor, licença e data do download.

Se você não tiver acesso à internet para baixar as fotos, use placeholders sólidos (`--surface-2`, com a proporção do slot e o texto "Foto" em `--muted`), registre no PR e siga. Os slots e as proporções não mudam.

---

## 7. SEO

### 7.1 Metas da página `/`

| Campo | Valor |
|---|---|
| title (58 caracteres) | Estúdio de Musculação no Silveira, BH \| Aula Grátis \| Fitburn |
| description (≤155) | Musculação no Silveira, BH: 1 professor para cada 4 alunos, avaliação completa e aula experimental grátis. Agende pelo WhatsApp. |
| H1 | Chega de treinar sozinho. Musculação com 1 professor para cada 4 alunos, no Silveira. |
| Intenções de busca (texto natural, **sem** `meta keywords`) | "estúdio de musculação no Silveira BH", "musculação com acompanhamento em BH", "personal training em grupo pequeno BH", "aula experimental grátis de musculação BH", "academia no Silveira Belo Horizonte". Os termos aparecem naturalmente no H1, no kicker, nos H2, na faixa de fatos, no endereço e no FAQ. Não force repetição. |

### 7.2 JSON-LD (`src/lib/schema.ts`, gerado de `site.ts` e `faq.ts`, nunca escrito à mão)

**`ExerciseGym`:**
```json
{
  "@context": "https://schema.org",
  "@type": "ExerciseGym",
  "@id": "{SITE_URL}/#gym",
  "name": "Fitburn Brasil",
  "url": "{SITE_URL}/",
  "image": "{SITE_URL}/og.png",
  "logo": "{SITE_URL}/flame.svg",
  "description": "{meta description}",
  "telephone": "+55 31 3567-8819",
  "address": { "@type": "PostalAddress", "streetAddress": "Rua Ilacir Pereira Lima, 166, Loja 04", "addressLocality": "Belo Horizonte", "addressRegion": "MG", "postalCode": "31140-540", "addressCountry": "BR" },
  "geo": { "@type": "GeoCoordinates", "latitude": -19.8925232, "longitude": -43.9288867 },
  "hasMap": "{maps.link}",
  "openingHoursSpecification": [
    { "@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday","Tuesday","Wednesday","Thursday","Friday"], "opens": "05:30", "closes": "22:00" },
    { "@type": "OpeningHoursSpecification", "dayOfWeek": ["Saturday"], "opens": "08:00", "closes": "12:00" }
  ],
  "contactPoint": [{ "@type": "ContactPoint", "contactType": "customer service", "telephone": "+55 31 98514-1034", "availableLanguage": "pt-BR" }],
  "paymentAccepted": "Cartão de crédito, cartão de débito, Pix e dinheiro",
  "sameAs": ["{instagram}", "{facebook}", "{youtube}"]
}
```
Sem `priceRange` e sem `aggregateRating`.

**`FAQPage`:** `mainEntity` com as 7 perguntas, `name` = pergunta e `acceptedAnswer.text` = resposta, **idênticas** ao HTML.

**Escape:** serialize com `JSON.stringify` e troque `<` por `<` antes de inserir no HTML.

### 7.3 Outros

- `sitemap-index.xml` gerado pelo `@astrojs/sitemap`, com uma URL.
- Página 404: `src/pages/404.astro`, com `noindex`, H1 "Página não encontrada" e link para o início.
- Um só redirecionamento no máximo (`http` → `https`, feito pelo Traefik).

---

## 8. Deploy (você prepara, o Guilherme executa)

### 8.1 `docker/landing/Dockerfile`

- **Estágio `build`:** `node:22-bookworm-slim`, corepack/pnpm como em `docker/web/Dockerfile`.
  - Copia os `package.json` de todos os pacotes e instala com `--frozen-lockfile --filter "@fitburn/landing..."`.
  - Copia `packages/landing` e **`packages/web/src/styles/tokens.css`** (mesmo caminho relativo).
  - Recebe `ARG`/`ENV` `PUBLIC_SITE_URL`, `PUBLIC_INDEXABLE`, `PUBLIC_UMAMI_SRC` e `PUBLIC_UMAMI_WEBSITE_ID`.
  - Roda `pnpm --filter @fitburn/landing build`.
- **Estágio final:** `nginx:1.27-alpine`.
  - Copia `dist` para `/usr/share/nginx/html` e `nginx.conf.template` para `/etc/nginx/templates/default.conf.template` (envsubst automático da imagem oficial).
  - `ENV ANALYTICS_ORIGIN=""` e `ENV NGINX_ENVSUBST_FILTER="^ANALYTICS_ORIGIN$"`, para o envsubst não comer as variáveis `$uri` do nginx.
  - Healthcheck em `/healthz`, como no web.

### 8.2 `docker/landing/nginx.conf.template`

- `server_tokens off`, `/healthz` igual ao do web, `try_files $uri $uri.html =404`, `error_page 404 /404.html`.
- `gzip on` para html, css, js, svg e xml. O Traefik não comprime por padrão.
- **Cache:** `/_astro/*` com `public, max-age=31536000, immutable`; HTML, `robots.txt` e `sitemap*` com `no-cache`; `og.png`, `flame.svg` e `apple-touch-icon.png` com `max-age=86400`.
- **Headers em todos os blocos de `location`** (lembre que o `add_header` não herda quando o bloco declara o seu):
  ```
  Content-Security-Policy: default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'none'; script-src 'self' ${ANALYTICS_ORIGIN}; connect-src 'self' ${ANALYTICS_ORIGIN}; style-src 'self'; font-src 'self'; img-src 'self' data:; frame-src https://www.google.com https://maps.google.com
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  X-Content-Type-Options: nosniff
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  X-Robots-Tag: noindex, nofollow      # só enquanto for proposta; ver 8.4
  ```
  O `X-Robots-Tag` fica atrás de uma variável `ROBOTS_TAG` (padrão `noindex, nofollow`; vazio = sem header), também no `NGINX_ENVSUBST_FILTER`. Se ficar complexo, mantenha fixo e documente a troca no runbook.

### 8.3 `docker-compose.coolify.yml`

```yaml
  landing:
    build:
      context: .
      dockerfile: docker/landing/Dockerfile
      args:
        PUBLIC_SITE_URL: ${LANDING_SITE_URL:-https://site.fitburn.faglionidev.com}
        PUBLIC_INDEXABLE: ${LANDING_INDEXABLE:-false}
        PUBLIC_UMAMI_SRC: ${LANDING_UMAMI_SRC:-}
        PUBLIC_UMAMI_WEBSITE_ID: ${LANDING_UMAMI_WEBSITE_ID:-}
    restart: unless-stopped
    environment:
      ANALYTICS_ORIGIN: ${LANDING_ANALYTICS_ORIGIN:-}
    expose:
      - "80"
    logging: *default-logging
```

Sem `depends_on` e sem `ports`. Atualize o comentário do topo do arquivo: agora **dois** serviços recebem domínio, `web` e `landing`.

### 8.4 Runbook (`docs/deploy-coolify.md`, seção "Landing")

1. Criar o DNS `A` de `site.fitburn.faglionidev.com` para o IP da VPS.
2. No Coolify, serviço `landing` → Domains: `https://site.fitburn.faglionidev.com:80`.
3. Variáveis `LANDING_*`. O Umami é opcional: criar o site no Umami e copiar `script.js` e o website ID.
4. Redeploy. Conferir:
   - `curl -sI https://site.fitburn.faglionidev.com/` mostra os headers da 8.2 e `X-Robots-Tag`;
   - `/robots.txt` está certo;
   - `/healthz` responde `ok`;
   - o app em `fitburn.faglionidev.com` continua igual.
5. **Ir ao ar no domínio da Fitburn** (futuro):
   - `LANDING_SITE_URL=https://www.fitburnbrasil.com.br`, `LANDING_INDEXABLE=true`, `ROBOTS_TAG` vazio;
   - cumprir antes a lista de `docs/landing/antes-de-publicar.md`.

---

## 9. Documentação de decisões

Em `docs/decisions.md`, na seção "Interface e tema" ou numa nova "Landing", siga o formato das linhas existentes e acrescente um bloco de detalhe como o do D-037:

- **D-039 — Landing page em `packages/landing` (Astro estático):** pacote separado, sem JS próprio, tokens importados do app, em `site.fitburn.faglionidev.com` com `noindex` enquanto for proposta comercial. Domínio de produção (`fitburnbrasil.com.br`) por variável de ambiente. Data 2026-11-10. Aprovado. **Motivo:** desempenho e SEO de página de marketing, e o PWA do app fica intocado. O D-031 continua pendente para o domínio de produção do app.
- **D-040 — Landing só no tema escuro:** exceção ao D-038, que vale para cliente e admin. A landing segue o registro noturno da marca (site e Instagram) e não tem alternância. Aprovado.

Em `docs/design/design-system.md`, acrescente a seção **"Landing (aprovados em 2026-11-10)"**: tabela com cada token da 3.2 (Token | Valor | Motivo) e a regra do botão (L6), com os contrastes.

---

## 10. Testes (Vitest, em `packages/landing/test`)

Os testes leem `dist/` (o script `test` builda antes) com `node-html-parser`. **Escreva os testes antes ou junto da implementação de cada seção.** Cada item abaixo é pelo menos um `it`.

**`build.test.ts`: estrutura**
- `dist/index.html` existe; `<html lang="pt-BR" data-theme="dark">`.
- Exatamente 1 `<h1>`, com o texto do L14 (sem as tags).
- Ordem dos H2 = ordem das seções 5.4 a 5.11. Nenhum salto de nível (H2 → H4).
- As âncoras `#inicio`, `#conteudo`, `#como-funciona`, `#modalidades`, `#estrutura`, `#duvidas` e `#contato` existem.
- Skip link é o primeiro elemento focável e aponta para o `<main id="conteudo">`.
- Os textos-chave da seção 5 aparecem literalmente (H2, os 4 diferenciais, os 3 passos, as 2 modalidades, os 5 itens do plano anual).
- **Nenhum** texto proibido em lugar algum do HTML: "10 anos", "Fitburn Zone", "R$", "mais completo", "o melhor", "garantid", "Clique aqui", "Saiba mais", "Laguna", "seo Muniz", "Link112", "nachegada", "emcadasessão", "massageme".

**`seo.test.ts`**
- title igual ao da 7.1 e com no máximo 60 caracteres; uma única meta description, igual e com no máximo 155.
- Sem `meta[name=keywords]`.
- Canonical = `PUBLIC_SITE_URL + "/"`.
- `og:image` absoluta e `public/og.png` com 1200×630 (leia o cabeçalho PNG).
- Com `PUBLIC_INDEXABLE` ausente: `meta robots` contém `noindex` e o `robots.txt` não tem `Sitemap:`.
- Em build com `PUBLIC_INDEXABLE=true` (o teste roda `astro build` com essa env num `outDir` temporário): sem `noindex` e `robots.txt` com `Sitemap:`.
- `sitemap-index.xml` existe.
- `404.html` tem `noindex`.

**`schema.test.ts`**
- Os dois blocos `ld+json` fazem parse.
- `ExerciseGym` tem os campos da 7.2, sem `priceRange` e sem `aggregateRating`.
- Endereço, telefones e horários do JSON-LD batem com o texto visível da seção Contato (fonte única `site.ts`, mas confira no HTML).
- As 7 perguntas e respostas do `FAQPage` são idênticas aos `<summary>` e às respostas renderizadas, na mesma ordem.
- Nenhum `</script` dentro do JSON.

**`links.test.ts`**
- Todo `href` externo pertence à lista permitida: `wa.me`, `www.google.com/maps`, `www.instagram.com`, `www.facebook.com`, `www.youtube.com`. `tel:` só com `+553135678819`.
- Todo link de WhatsApp tem `text=` decodificável para uma das 2 mensagens de `site.ts`.
- Todo `target="_blank"` tem `rel` com `noopener`.
- Todo CTA de WhatsApp ou telefone tem `data-umami-event` e `data-umami-event-local` com valor da lista da 5.14.
- Nenhum link para `fitburn.faglionidev.com` (o app, L7) nem para `/app`.
- O único iframe é o do Maps, com `title`, `loading="lazy"` e `src` igual a `maps.embed`.

**`a11y-static.test.ts`**
- Toda `<img>` tem `alt` não vazio (exceto decorativas com `alt=""` e `aria-hidden`), `width` e `height`. Nenhum alt contém "Fitburn".
- Só a imagem do herói tem `fetchpriority="high"` e `loading="eager"`; todas as outras têm `loading="lazy"`.
- Todo SVG decorativo tem `aria-hidden="true"`; todo link só com ícone tem `aria-label`.
- Nenhum atributo `style=` no HTML (CSP `style-src 'self'`).
- `<details>` e `<summary>`: 7 itens.

**`tokens.test.ts`**
- Os CSS do `dist` e de `src/styles` e os `<style>` dos `.astro` **não** têm cor hex, `rgb(` nem `px` literal fora de `landing-tokens.css`. Exceções permitidas: `0`, `1px` de borda, `100%`, e os valores dentro de `@media` de breakpoint. Use a mesma ideia dos testes `*-css.test.ts` do web.
- `base.css` importa `../../../web/src/styles/tokens.css` e nenhum arquivo da landing redeclara token do app (`--brand:`, `--bg:` etc.).
- `landing-tokens.css` tem exatamente os tokens da 3.2.
- `public/flame.svg` é byte a byte igual a `packages/web/public/flame.svg`.
- Contraste (calcule a razão WCAG no teste, como em `test/theme-css.test.ts` do web):
  - `--cta-ink` sobre `--brand` ≥ 4.5;
  - `--cta-ink` sobre `--brand-hover` (escuro) ≥ 4.5;
  - `--muted` sobre `--surface` e sobre `--bg` ≥ 4.5;
  - `--brand-strong` (escuro) sobre `--bg` ≥ 4.5;
  - `--brand` sobre `--surface` ≥ 3 (números grandes).

**`budget.test.ts`: orçamento de performance**
- Nenhum `.js` em `dist/` e nenhum `<script>` no HTML além dos `ld+json` e do Umami (quando configurado).
- CSS total em `dist/_astro/*.css` ≤ 30 KB sem compressão.
- `index.html` ≤ 60 KB.
- A soma das fontes woff2 referenciadas ≤ 120 KB.
- A maior variante AVIF do herói ≤ 180 KB, e todas as outras imagens geradas ≤ 120 KB cada.
- Com `PUBLIC_UMAMI_*` definidos (build em `outDir` temporário): o script do Umami tem `defer`, `data-website-id` e `data-domains`.

**`lib.test.ts`: unitários**
- `whatsappUrl` codifica acentos e `!`.
- `gymJsonLd` e `faqJsonLd` com dados de exemplo.
- `env.ts`: `PUBLIC_INDEXABLE` só é verdadeiro com `"true"`, e a URL perde a barra final.

---

## 11. Antes de publicar no domínio da Fitburn (`docs/landing/antes-de-publicar.md`)

Lista para o dono do produto, **fora do escopo deste PR**:

1. Fotos reais do estúdio e da equipe, com autorização de uso de imagem de quem aparece. Substituem todas as fotos de banco.
2. Logo em vetor oficial.
3. Confirmar o limite de 400 alunos e o tempo de casa (CNPJ aberto em 2019; o site diz "mais de 10 anos").
4. Confirmar os horários: segunda abre 05:30 ou 06:00? Sábado? Domingo?
5. Nomes e registros profissionais da equipe de saúde (CRN, CREFITO, CRM). Só então nomes e descrições mais detalhadas entram na seção 5.7.
6. Depoimentos com autorização por escrito, e o link e a nota do Google Meu Negócio, se houver. Reabre a seção de prova social.
7. E-mail de contato, se houver, e prazo de resposta do WhatsApp.
8. Meta numérica de conversão.
9. Trocar `LANDING_SITE_URL` e `LANDING_INDEXABLE`, tirar `ROBOTS_TAG`, enviar o sitemap no Search Console e alinhar o nome, o endereço e o telefone no Instagram, Facebook e Google Meu Negócio.
10. Plano para o blog atual: redirecionamentos 301, para não perder o tráfego orgânico.

---

## 12. Critérios de aceite

### Funcional e conteúdo
- [ ] Todas as seções da 5, na ordem, com o texto exato. Nenhum texto proibido (1 e 10).
- [ ] Todos os CTAs abrem o WhatsApp com a mensagem certa, ou ligam para o fixo.
- [ ] Nenhum link para o app.
- [ ] Barra fixa no celular, sem cobrir conteúdo; some a partir de 900px.
- [ ] Funciona com JS desligado, de forma idêntica (exceto o analytics).

### Visual
- [ ] Só tokens do app + `landing-tokens.css` (teste `tokens.test.ts`).
- [ ] Tema escuro, sem alternância. O laranja aparece só como acento.
- [ ] Sem rolagem horizontal em 320, 375, 768, 1024, 1280 e 1440px.
- [ ] Reveal só com `animation-timeline`, desligado com reduced motion e nunca no herói.
- [ ] Screenshots em 375px e 1440px anexados ao PR, página inteira. Use `scripts/check-360` como modelo, com playwright-core e `CHROMIUM_PATH`.

### SEO
- [ ] Testes `seo.test.ts` e `schema.test.ts` verdes.
- [ ] O JSON-LD valida sem erros no validador do schema.org: cole o HTML do build no PR ou num comentário com o resultado.
- [ ] Lighthouse SEO = 100 no build com `PUBLIC_INDEXABLE=true`. No build `noindex`, a única falha aceita é "Page is blocked from indexing".

### Performance (Lighthouse mobile, `astro preview` local, 3 execuções, mediana; resultado no PR)
- [ ] Performance ≥ 95, Accessibility = 100, Best Practices ≥ 95.
- [ ] LCP ≤ 2,0 s (laboratório), CLS ≤ 0,05, TBT ≤ 50 ms.
- [ ] LCP é a foto do herói ou o H1, nunca o iframe. O iframe só carrega perto da viewport.
- [ ] `budget.test.ts` verde.

### Acessibilidade
- [ ] Um H1 e hierarquia de títulos sem saltos.
- [ ] Skip link funcionando e foco visível em tudo.
- [ ] Alvos de toque ≥ 48px.
- [ ] Contraste AA (teste).
- [ ] O FAQ funciona só com teclado.
- [ ] O iframe tem `title`.

### Infra e repo
- [ ] `docker build -f docker/landing/Dockerfile .` passa. Com `docker run -p 8080:80`, o `/`, o `/healthz`, o `/robots.txt` e os headers da 8.2 estão certos.
- [ ] `docker build` do `web` e da `api` continuam passando, com o `package.json` da landing copiado.
- [ ] Suíte completa da raiz verde: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`.
- [ ] Docs atualizados: `decisions.md` (D-039 e D-040), `design-system.md`, `deploy-coolify.md`, `README.md` e `docs/landing/antes-de-publicar.md`.
- [ ] `packages/web` não foi alterado (exceto pela leitura de `tokens.css`): `git diff --stat main -- packages/web` vazio.

## 13. Ordem sugerida de trabalho

1. Esqueleto do pacote: `package.json`, `astro.config.mjs`, `tsconfig`, `vitest.config`, `base.css` com os tokens, BaseLayout, `index.astro` vazio. `pnpm install`, então `build.test.ts` mínimo verde.
2. `site.ts`, `copy.ts`, `faq.ts`, `lib/*` + `lib.test.ts`.
3. Componentes na ordem da página, cada um com os seus asserts em `build.test.ts` e `links.test.ts`.
4. JSON-LD, metas, robots, sitemap, 404 + `seo.test.ts` e `schema.test.ts`.
5. Fotos + `Photo.astro` + `CREDITS.md`; OG + `apple-touch-icon` (`pnpm --filter @fitburn/landing og`).
6. `tokens.test.ts`, `a11y-static.test.ts`, `budget.test.ts`.
7. Docker + nginx + compose + runbook; Dockerfiles do web e da api.
8. Docs de decisão e design system.
9. Lighthouse e screenshots; suíte completa; PR para `main` com `ready-for-human`, **sem auto-merge**. O corpo do PR descreve as decisões pequenas que você tomou, os resultados do Lighthouse e os screenshots.

**Não faça:** deploy; mudanças em `packages/web` ou `packages/api`; rodar `pnpm demo:reset` ou seeds; texto de conteúdo fora da seção 5; JS no cliente; Google Fonts; formulário; link para o app.

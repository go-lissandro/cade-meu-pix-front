# Spec 0001: site público com demonstração

Status: em implementação · 02/01/2027

A outra metade está na [spec 0001 da API](https://github.com/go-lissandro/cade-meu-pix/blob/main/docs/specs/0001-publicacao-gratuita-com-demo.md).

## Objetivo

Hoje a única página aberta é o login, então o Google não tem o que ler e o visitante não tem o que ver. O site passa a ter uma página inicial pública, e o painel pode ser testado sem cadastro.

## O que muda

1. `/` vira a página de apresentação. O painel passa para `/dashboard`; `/clients`, `/charges` e `/calendar` ficam onde estão.
2. Com `VITE_DEMO_MODE=true`, a página inicial e `/login` têm o botão "Testar a demonstração", que chama `POST /auth/demo` e abre o painel. O formulário de login e cadastro some, porque o ambiente público não guarda contas.
3. Sem a variável (o padrão), `/login` continua com entrar e criar conta.
4. Dentro da demonstração, a lateral avisa que os dados são fictícios e somem em 24 horas.
5. O nome exibido é Cadê Meu Pix em todas as telas, no lugar de CobraPro.

## Para o Google

- O texto da página inicial sai pronto no HTML do build, sem depender de JavaScript.
- Título, descrição, endereço canônico, dados estruturados com o autor, `robots.txt` e `sitemap.xml`.
- Login e telas do painel levam `noindex`. Endereço que não existe responde 404 de verdade.

## Publicação

Cloudflare Workers, só com arquivos estáticos (`wrangler.jsonc`). Variáveis de build: `VITE_API_URL` e `VITE_DEMO_MODE=true`. `SITE_URL` troca o endereço canônico, se ele mudar.

## Pronto quando

- [ ] Testes, lint e build passam
- [ ] O fluxo completo funciona no navegador contra a API real: entrar, registrar pagamento, sair
- [ ] A página inicial funciona no celular e pelo teclado

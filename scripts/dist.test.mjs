// Confere o que o build publica. Rode depois de `npm run build`.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const ler = (f) => readFileSync(new URL(`../dist/${f}`, import.meta.url), 'utf8');
const SITE = (process.env.SITE_URL || 'https://cade-meu-pix.lissandroperf7.workers.dev').replace(/\/$/, '');

test('a página inicial sai com o texto pronto no HTML', () => {
  const html = ler('index.html');
  assert.match(html, /<html lang="pt-BR">/);
  assert.match(html, /<h1[^>]*>.*Cadê meu Pix/s);
  assert.match(html, /Lissandro Miranda Rocha/);
  assert.ok(html.includes(`<link rel="canonical" href="${SITE}/" />`));
  assert.doesNotMatch(html, /noindex|lovable/i);
});

test('os dados estruturados são válidos e apontam o autor', () => {
  const [, bloco] = ler('index.html').match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
  const dados = JSON.parse(bloco);
  assert.equal(dados.author.name, 'Lissandro Miranda Rocha');
  assert.equal(dados.url, `${SITE}/`);
});

test('login, painel e 404 existem e ficam fora do Google', () => {
  for (const f of ['login', 'dashboard', 'clients', 'charges', 'calendar', '404']) {
    const html = ler(`${f}.html`);
    assert.match(html, /<meta name="robots" content="noindex" \/>/, f);
    assert.doesNotMatch(html, /rel="canonical"|ld\+json/, f);
    assert.match(html, /<div id="root"><\/div>/, f);
  }
});

test('robots e sitemap usam o endereço do site', () => {
  assert.ok(ler('robots.txt').includes(`Sitemap: ${SITE}/sitemap.xml`));
  assert.ok(ler('sitemap.xml').includes(`<loc>${SITE}/</loc>`));
});

test('a imagem de compartilhamento citada existe', () => {
  const [, url] = ler('index.html').match(/property="og:image" content="([^"]+)"/);
  assert.ok(existsSync(new URL(`../dist${new URL(url).pathname}`, import.meta.url)));
});

test('só a página inicial leva o código do Search Console', () => {
  assert.match(ler('index.html'), /<meta name="google-site-verification" content="[\w-]{43}" \/>/);
  assert.doesNotMatch(ler('login.html'), /google-site-verification/);
});

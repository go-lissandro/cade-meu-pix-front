// Depois do `vite build`: grava a página inicial com o texto pronto (para o Google e para
// quem abre com conexão lenta) e um HTML vazio, com noindex, para cada tela do painel.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';

const SITE = (process.env.SITE_URL || 'https://cade-meu-pix.lissandroperf7.workers.dev').replace(/\/$/, '');
const TITULO = 'Cadê Meu Pix: controle de cobranças para autônomos';
const DESCRICAO =
  'Sistema de cobranças para autônomos e pequenos negócios: clientes, vencimentos, pagamentos parciais e painel. Projeto de Lissandro Miranda Rocha.';
const TELAS = ['login', 'dashboard', 'clients', 'charges', 'calendar', '404'];

const dados = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Cadê Meu Pix',
  url: `${SITE}/`,
  description: DESCRICAO,
  inLanguage: 'pt-BR',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  isAccessibleForFree: true,
  sameAs: ['https://go-lissandro.github.io/projetos/cade-meu-pix/', 'https://github.com/go-lissandro/cade-meu-pix'],
  author: {
    '@type': 'Person',
    name: 'Lissandro Miranda Rocha',
    alternateName: 'Lissandro Rocha',
    url: 'https://go-lissandro.github.io/',
    sameAs: ['https://github.com/go-lissandro', 'https://www.linkedin.com/in/lissandro-miranda-rocha'],
  },
};

const seo = `<meta name="description" content="${DESCRICAO}" />
    <meta name="author" content="Lissandro Miranda Rocha" />
    <link rel="canonical" href="${SITE}/" />
    <meta name="google-site-verification" content="wnRwcPRbgiflCd9xwUkGXHbkuRlAPT1JpgwLSE-5NVA" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="pt_BR" />
    <meta property="og:site_name" content="Cadê Meu Pix" />
    <meta property="og:title" content="${TITULO}" />
    <meta property="og:description" content="${DESCRICAO}" />
    <meta property="og:url" content="${SITE}/" />
    <meta property="og:image" content="${SITE}/compartilhar.png" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${JSON.stringify(dados)}</script>`;

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', mode: 'production' });
let conteudo;
try {
  conteudo = (await vite.ssrLoadModule('/src/prerender.tsx')).renderLanding();
} finally {
  await vite.close();
}

const dist = (f) => new URL(`../dist/${f}`, import.meta.url);
const base = await readFile(dist('index.html'), 'utf8');
// O título grande não pode esperar o CSS para descobrir a fonte
const fonte = (await readdir(dist('assets'))).find((f) => /^bricolage-grotesque-latin-wght.*\.woff2$/.test(f));
if (!fonte) throw new Error('Fonte do título não encontrada no build');
const preload = `<link rel="preload" href="/assets/${fonte}" as="font" type="font/woff2" crossorigin />\n    `;
await writeFile(
  dist('index.html'),
  base.replace('<!--seo-->', () => preload + seo).replace('<div id="root"></div>', () => `<div id="root">${conteudo}</div>`),
);
for (const tela of TELAS) {
  await writeFile(dist(`${tela}.html`), base.replace('<!--seo-->', '<meta name="robots" content="noindex" />'));
}
await writeFile(dist('robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
await writeFile(
  dist('sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${SITE}/</loc></url>\n</urlset>\n`,
);
console.log(`Página inicial e ${TELAS.length} telas gravadas para ${SITE}`);

/* Editar uma medida e clicar logo num botão não pode perder o clique: node testes/clique.js [pasta da app] */
const { chromium } = require('playwright'), path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '../app'));
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1280, height: 850 } }); let perdidos = 0; const N = 5;
  await c.route('**/*', r => { const u = new URL(r.request().url()); return u.host === 'v.test' ? r.fulfill({ path: path.join(dir, u.pathname === '/' ? 'index.html' : u.pathname) }) : r.abort(); });
  await Promise.all(Array.from({ length: N }, async () => {
    const p = await c.newPage(); await p.goto('http://v.test/#projetos'); await p.locator('[data-v=bancada]').click(); await p.fill('#n-W', '1800'); await p.locator('[data-a=criar]').click(); await p.waitForSelector('#pl-0');
    await p.fill('#pl-0', '3000'); await p.keyboard.press('Tab'); await p.fill('#pl-0', '1800'); await p.locator('[data-a=mais-p]').click(); if (!await p.locator('#pl-5').count()) perdidos++;
  }));
  await b.close(); console.log(perdidos ? `${perdidos} de ${N} cliques perdidos` : 'cliques ok'); process.exit(perdidos ? 1 : 0);
})();

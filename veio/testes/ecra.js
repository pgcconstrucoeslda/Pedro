const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const out = process.argv[2], dir = path.join(__dirname, '../app');
(async () => {
  const s = http.createServer((q, r) => { const f = path.join(dir, q.url.split('?')[0] === '/' ? 'index.html' : path.basename(q.url)); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.css') ? 'text/css' : f.endsWith('.js') ? 'text/javascript' : 'text/html' }); r.end(d); }); }).listen(0);
  const u = 'http://localhost:' + s.address().port + '/', b = await chromium.launch(); const erros = [];
  for (const [n, w, h, cs] of [['pc', 1280, 850, 'light'], ['tel', 375, 780, 'dark']]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: cs }), p = await c.newPage(); p.on('pageerror', e => erros.push(e.message));
    for (const v of ['projetos', 'corte', 'orcamento', 'identificar', 'madeiras']) { await p.goto(u + '#' + v); await p.waitForTimeout(300); const lg = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (lg > 0) erros.push(`${n}/${v} transborda ${lg}px`); await p.screenshot({ path: `${out}/${n}_${v}.png`, fullPage: v !== 'madeiras' }); }
    await p.goto(u + '#projetos'); await p.locator('[data-v=bancada]').click(); await p.fill('#n-W', '1800'); await p.locator('[data-a=criar]').click(); await p.waitForSelector('#pl-0');
    const ck = (x, m) => { if (!x) erros.push(n + ': ' + m); };
    ck(await p.inputValue('#pl-0') === '1800', 'medida não passou'); await p.fill('#pl-0', '3000'); await p.keyboard.press('Tab'); ck((await p.textContent('#planos')).includes('Não cabem'), 'sem aviso de peça grande');
    ck(await p.evaluate(() => document.activeElement.id) === 'pw-0', 'foco perdido'); await p.fill('#pl-0', '1800'); { const n0 = await p.locator('[data-c=L][data-p]').count(); for (let i = 1; i <= 6; i++) { await p.fill('#pl-0', i % 2 ? '3000' : '1800'); await p.locator('[data-a=mais-p]').click(); await p.waitForTimeout(60); ck(await p.locator('[data-c=L][data-p]').count() === n0 + i, 'clique perdido depois de editar (' + i + ')'); } ck(!(await p.textContent('#planos')).includes('Não cabem'), 'plano não atualizado'); }
    await p.locator('nav a[href="#orcamento"]').click(); await p.waitForSelector('#mp-0'); const a = await p.textContent('#g-conf'); await p.fill('#mp-0', '80'); await p.keyboard.press('Tab'); ck(+await p.textContent('#g-conf') === a - 1, 'confirmação de preço');
    await p.locator('[data-a=apagar]').click(); await p.locator('#aviso button').click(); ck(await p.inputValue('#o-nome') === 'Bancada de oficina', 'anular'); await p.waitForTimeout(700);
    await p.goto(u + '?2#projetos'); await p.waitForTimeout(300); await p.locator('nav a[href="#corte"]').click(); await p.waitForTimeout(200); ck(await p.inputValue('#o-nome') === 'Bancada de oficina', 'não persistiu'); await p.screenshot({ path: `${out}/${n}_bancada.png`, fullPage: true });
    await c.close();
  }
  await b.close(); s.close(); console.log(erros.length ? erros : 'sem erros'); process.exit(erros.length ? 1 : 0);
})();

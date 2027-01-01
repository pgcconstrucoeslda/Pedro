/* Plano único na página, com PDF e Excel guardados: node testes/juntar_ecra.js <pasta-saida> <pasta-com-xlsx.js-e-pdf.js> */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), assert = require('assert');
const [, , out, libs] = process.argv, dir = path.join(__dirname, '../app');
(async () => {
  const b = await chromium.launch(), erros = [];
  await Promise.all([['pc', 1280, 850, 'light'], ['tel', 375, 780, 'dark']].map(async ([n, w, h, cs]) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: cs });
    await c.route('**/*', r => { const u = new URL(r.request().url()); if (u.host === 'v.test') return r.fulfill({ path: path.join(dir, u.pathname === '/' ? 'index.html' : u.pathname) }); if (u.href.includes('xlsx')) return r.fulfill({ path: libs + '/xlsx.js' }); if (u.href.includes('jspdf')) return r.fulfill({ path: libs + '/pdf.js' }); return r.abort(); });
    const feitos = []; await c.exposeFunction('_save', (f, a) => { feitos.push(f); fs.writeFileSync(path.join(out, n + '_' + f), Buffer.from(a, 'base64')); });
    await c.addInitScript(() => { const N = { downloads: { save: async ({ filename, data }) => { let s = ''; new Uint8Array(data).forEach(x => s += String.fromCharCode(x)); await _save(filename, btoa(s)); } } }; window.claude = { use: async k => N[k] || null }; });
    const p = await c.newPage(); p.on('pageerror', e => erros.push(n + ': ' + e.message)); const u = 'http://v.test/';
    /* Uma obra própria com medida alterada tem de entrar no plano */
    await p.goto(u + '#projetos'); await p.locator('[data-v=bancada]').click(); await p.fill('#n-W', '1800'); await p.locator('[data-a=criar]').click(); await p.waitForSelector('#zona-juntar');
    assert.equal(await p.textContent('#j-n'), '18 projetos escolhidos'); assert((await p.textContent('#j-lista')).includes('Medidas da obra “Bancada de oficina”'));
    await p.locator('#j-teto').click(); assert.equal(await p.textContent('#j-n'), '17 projetos escolhidos'); await p.locator('[data-a=j-nenhum]').click(); assert(await p.locator('[data-a=juntar]').isDisabled());
    await p.locator('[data-a=j-todos]').click(); await p.locator('#zona-juntar').screenshot({ path: `${out}/${n}_escolha.png` }); await p.locator('[data-a=juntar]').click(); await p.waitForTimeout(300);
    assert.equal(await p.inputValue('#o-nome'), 'Plano único: oficina'); assert.equal(await p.inputValue('#pl-0'), '1800', 'ignorou a obra'); assert((await p.textContent('#resumo')).includes('poupas')); assert(!(await p.textContent('#planos')).match(/Não cabem|inválido/));
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, 'transborda'); await p.screenshot({ path: `${out}/${n}_plano.png`, fullPage: true });
    await p.locator('#d-pecas summary').click(); const t0 = Date.now(); await p.fill('#pq-0', '3'); await p.keyboard.press('Tab'); await p.waitForTimeout(50); console.log(n, 'redesenhar', Date.now() - t0 - 50, 'ms'); await p.fill('#pq-0', '2'); await p.keyboard.press('Tab');
    await p.locator('[data-a=xlsx]').click(); await p.waitForTimeout(1500); await p.locator('[data-a=pdf]').click(); await p.waitForTimeout(1500); await p.locator('[data-a=montagem-j][data-v="2"]').click(); await p.waitForTimeout(2500); assert.equal(feitos.length, 3, 'ficheiros ' + feitos);
    await p.locator('nav a[href="#orcamento"]').click(); await p.waitForSelector('#mp-0'); await p.screenshot({ path: `${out}/${n}_orc.png` }); assert(!(await p.textContent('#vista')).includes('NaN'));
    await p.waitForTimeout(900); await p.goto(u + '?2#corte'); await p.waitForTimeout(900); assert((await p.textContent('#sel-obra')).includes('Plano único: oficina'), 'não persistiu'); await c.close();
  }));
  await b.close(); console.log(erros.length ? erros : 'plano único ok'); process.exit(erros.length ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(1); });

/* Conta, IA e exportação com a plataforma simulada: node testes/plataforma.js <pasta-saida> <pasta-com-xlsx.js-e-pdf.js> */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), assert = require('assert');
const [, , out, libs] = process.argv, dir = path.join(__dirname, '../app');
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1280, height: 900 } }), nuvem = {}, erros = [];
  await c.route('**/*', r => { const u = new URL(r.request().url()); if (u.host === 'veio.test') return r.fulfill({ path: path.join(dir, u.pathname === '/' ? 'index.html' : u.pathname) }); if (u.href.includes('xlsx')) return r.fulfill({ path: libs + '/xlsx.js' }); if (u.href.includes('jspdf')) return r.fulfill({ path: libs + '/pdf.js' }); return r.abort(); });
  await c.exposeFunction('_grava', (id, d) => { if (d) nuvem[id] = d; else delete nuvem[id]; }); await c.exposeFunction('_le', () => nuvem);
  await c.exposeFunction('_save', (n, a) => fs.writeFileSync(path.join(out, n), Buffer.from(a, 'base64')));
  await c.addInitScript(() => {
    let cb; const emite = async () => { const n = await _le(); cb?.({ metadata: { fromCache: false }, docs: Object.entries(n).map(([id, v]) => ({ id, exists: true, data: () => Object.freeze(v) })) }); };
    const col = { doc: id => ({ set: async d => { await _grava(id, d); emite(); }, delete: async () => { await _grava(id, null); emite(); } }), onSnapshot: f => { cb = f; setTimeout(emite, 100); } };
    const sample = async (p, o) => { o.onText({ text: 'Sim, com <b>cuidado</b>.', delta: '' }); return { text: 'x' }; };
    sample.limits = async () => ({ images: { maxCount: 1 } });
    sample.json = async () => ({ titulo: 'Carvalho <img src=x onerror="window.furo=1">', resumo: 'Raios visíveis.', cand: [{ nome: 'Carvalho europeu', lat: 'Quercus robur', ficha: 'carvalho', conf: 'media', porque: 'Raios largos' }, { nome: 'X', conf: 'inventada' }], testes: ['Ver o topo'] });
    const N = { sample, user: { id: async () => 'u1' }, db: { collection: p => { if (p !== 'data/users/u1') throw 1; return col; } }, downloads: { save: async ({ filename, data }) => { let s = ''; new Uint8Array(data).forEach(x => s += String.fromCharCode(x)); await _save(filename, btoa(s)); return { status: 'saved' }; } } };
    window.claude = { use: async n => N[n] || null };
  });
  const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message)); const u = 'http://veio.test/';
  await p.goto(u); await p.waitForTimeout(400); assert.equal(Object.keys(nuvem).length, 0, 'gravou ao abrir');
  for (const [i, id] of ['cabeceira', 'horta'].entries()) { await p.goto(u + '?' + i + '#projetos'); await p.waitForTimeout(300); await p.locator(`[data-v=${id}]`).click(); await p.locator('[data-a=criar]').click(); await p.waitForTimeout(700);
    await p.locator('[data-a=pdf]').click(); await p.waitForTimeout(1200); await p.locator('[data-a=xlsx]').click(); await p.waitForTimeout(1200); }
  await p.goto(u + '?7#projetos'); await p.waitForTimeout(300); await p.locator('[data-v=estante]').click(); await p.fill('#n-W', '900'); await p.locator('[data-a=montagem]').click(); await p.waitForFunction(() => !document.querySelector('#aviso').textContent.startsWith('A preparar'), null, { timeout: 8000 });
  { const f = path.join(out, fs.readdirSync(out).find(n => /estante.*montagem.*\.pdf$/i.test(n)) || 'falta'), t = require('child_process').execFileSync('pdftotext', ['-layout', f, '-']).toString(); assert(t.includes('Largura 900') && t.includes('Montagem passo a passo') && t.includes('Vista de trás'), 'PDF de montagem'); }
  assert.equal(Object.values(nuvem).filter(x => x.kind === 'obra').length, 2);
  await p.goto(u + '?9#projetos'); await p.waitForTimeout(400); await p.locator('[data-v=horta]').click(); await p.locator('#p-0').check(); await p.waitForTimeout(800); assert.deepEqual(Object.values(nuvem).find(x => x.tpl === 'horta').feitos, [0]);
  await p.locator('nav a[href="#orcamento"]').click(); await p.waitForSelector('#bp-D120'); await p.fill('#bp-D120', '12.5'); await p.keyboard.press('Tab'); await p.locator('[data-a=aplicar]').click(); assert.equal(await p.inputValue('#mp-0'), '12.5'); await p.waitForTimeout(800); assert.equal(Object.values(nuvem).find(x => x.kind === 'prefs').precos.D120.preco, 12.5);
  const tot = await p.textContent('#g-total'); await p.locator('#iva-inc').uncheck(); assert.notEqual(await p.textContent('#g-total'), tot); await p.locator('#iva-inc').check(); assert.equal(await p.textContent('#g-total'), tot); await p.locator('[data-a=mais-h]').click(); await p.waitForTimeout(700); await p.locator('nav a[href="#projetos"]').click(); await p.waitForSelector('#pergunta');
  await p.fill('#pergunta', 'Posso?'); await p.locator('#f-ajuda button').click(); await p.waitForFunction(() => document.querySelector('#resposta').textContent.startsWith('Sim'), null, { timeout: 5000 }); assert.equal(await p.textContent('#resposta'), 'Sim, com <b>cuidado</b>.');
  await p.locator('nav a[href="#identificar"]').click(); await p.waitForSelector('#foto');
  /* Foto escolhida depois de a página se redesenhar: o campo antigo já não está no documento, mas a foto não se pode perder */
  { const h = await p.$('#foto'); await p.evaluate(() => vIdent()); await h.setInputFiles({ name: 'b.png', mimeType: 'image/png', buffer: await p.screenshot() }); await p.waitForTimeout(200); assert(await p.locator('[data-a=identificar]').isEnabled(), 'foto perdida ao redesenhar'); }
  await p.setInputFiles('#foto', { name: 'a.png', mimeType: 'image/png', buffer: await p.screenshot() }); await p.locator('[data-a=identificar]').click(); await p.waitForTimeout(800);
  assert(!(await p.evaluate(() => window.furo)), 'HTML da IA executado'); assert((await p.textContent('#res-id')).includes('Confiança média')); assert(Object.values(nuvem).some(x => x.kind === 'ident')); await p.screenshot({ path: out + '/ident.png', fullPage: true });
  await p.locator('#res-id [data-a=ficha]').click(); await p.waitForTimeout(200); assert(await p.locator('#m-carvalho').isVisible());
  await p.goto(u + '?x#corte'); await p.waitForTimeout(500); assert((await p.textContent('#onde')).includes('tua conta')); assert.equal(await p.inputValue('#o-nome'), 'Horta elevada');
  await b.close(); assert.deepEqual(erros, []); console.log('plataforma ok');
})().catch(e => { console.error(e); process.exit(1); });

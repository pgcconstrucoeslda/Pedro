/* node testes/testar.js [parte/partes | id]: sem argumento corre tudo; 1/4 a 4/4 em paralelo cobrem o mesmo */
global.Motor = require('../app/motor.js'); global.Precos = require('../app/precos.js'); const M = global.Motor, P = require('../app/projetos.js'), assert = require('assert');
const [parte, partes] = (process.argv[2] || '1/1').split('/'), so = p => partes ? P.lista.indexOf(p) % partes === parte % partes : p.id === parte;
let n = 0; const t = (nome, f) => { f(); n++; console.log('ok', nome); };
const obra = g => ({ kerf: 3.2, pecas: g.pecas, mats: g.mats, ferr: g.ferr, horas: 0, taxa: 0, ivaInc: true, imprev: 10, iva: 23 });
const junto = (a, b) => Math.max(...P.folgas(a, b).flatMap(f => [f.ab, f.ba]));
const cruza = (a, b) => a.pol || b.pol ? junto(a, b) < -.01 : ['x', 'y', 'z'].every(k => a[k] + a['d' + k] > b[k] + .01 && b[k] + b['d' + k] > a[k] + .01);
for (const p of P.lista.filter(so)) t('projeto ' + p.id + ': mínimos, padrão, máximos e aleatórios', () => {
  const casos = [2, 3, 4].map(i => Object.fromEntries(p.par.map(q => [q[0], q[i]])));
  for (let k = 0; k < 25; k++) casos.push(Object.fromEntries(p.par.map(q => [q[0], Math.round(q[3] + Math.random() * (q[4] - q[3]))])));
  for (const c of casos) {
    const g = P.gerar(p, c), tag = p.id + JSON.stringify(c);
    g.caixas.forEach((a, i) => { assert(a.dx > 0 && a.dy > 0 && a.dz > 0 && a.z >= 0, tag + a.nome); assert(a.pol ? Math.abs(a.T - P.MAT[a.mat].T) < .01 : ['dx', 'dy', 'dz'].some(d => Math.abs(a[d] - P.MAT[a.mat].T) < .01), 'espessura ' + tag + a.nome); g.caixas.slice(i + 1).forEach(b => assert(!cruza(a, b), `colisão ${a.nome}/${b.nome} ${tag}`)); });
    for (const q of g.pecas) if (P.MAT[q.mat].tipo === 'barra') assert(Math.abs(q.W - P.MAT[q.mat].W) < .06, `largura ${q.nome} ${q.W} ${tag}`);
    assert.equal(g.pecas.reduce((s, q) => s + q.q, 0), g.caixas.length);
    const pl = M.planear(obra(g)); pl.planos.forEach(x => assert(x.conf.ok, tag + JSON.stringify(x.conf) + JSON.stringify(x.fora))); assert(!pl.invalidas.length);
  }
});
const barra = { id: 'b', tipo: 'barra', L: 1000, W: 50, T: 20 };
const pl = (pecas, mats, kerf) => M.planear({ kerf, pecas, mats }).planos[0];
t('barra: o fio de serra conta', () => { const q = [{ nome: 'x', mat: 'b', L: 500, W: 50, q: 2 }]; assert.equal(pl(q, [barra], 0).compra, 1); assert.equal(pl(q, [barra], 3).compra, 2); });
t('barra: encontra o ótimo onde a regra "maior primeiro" falha', () => { const q = [44, 24, 24, 22, 21, 17, 8, 8, 6, 6].map(v => ({ nome: 'x', mat: 'b', L: v * 10, W: 50, q: 1 })); assert.equal(pl(q, [{ ...barra, L: 610 }], 0).compra, 3); });
t('painel: 4 peças exatas num painel sem fio de serra', () => { const q = [{ nome: 'x', mat: 'p', L: 500, W: 500, q: 4 }], m = { id: 'p', tipo: 'painel', L: 1000, W: 1000, T: 18 }; assert.equal(pl(q, [m], 0).compra, 1); assert.equal(pl(q, [m], 3).compra, 4); });
t('painel: só roda quando permitido', () => { const m = { id: 'p', tipo: 'painel', L: 1000, W: 500, T: 18 }; assert.equal(pl([{ nome: 'x', mat: 'p', L: 400, W: 900, q: 1 }], [m], 3).fora.length, 1); assert.equal(pl([{ nome: 'x', mat: 'p', L: 400, W: 900, q: 1, roda: true }], [m], 3).fora.length, 0); });
t('peça grande demais é assinalada, não omitida', () => { const r = pl([{ nome: 'x', mat: 'b', L: 1200, W: 50, q: 2 }], [barra], 3); assert.equal(r.fora.length, 2); assert(!r.conf.ok); });
t('orçamento conferido à mão', () => { const o = { kerf: 0, pecas: [{ nome: 'x', mat: 'b', L: 600, W: 50, q: 2 }], mats: [{ ...barra, preco: 10 }], ferr: [{ q: 5, preco: 2 }], horas: 2, taxa: 15, imprev: 10, iva: 23 }; const r = M.orcamento(o, M.planear(o)); assert.deepEqual([r.sMat, r.sFerr, r.sMao, r.sub, r.imp, r.base, r.iva, r.total], [20, 10, 30, 60, 6, 66, 15.18, 81.18]); assert.equal(r.porConf, 2); });
t('orçamento com IVA incluído e embalagens', () => { const o = { ivaInc: true, kerf: 0, pecas: [{ nome: 'x', mat: 'b', L: 600, W: 50, q: 2 }], mats: [{ ...barra, preco: 10 }], ferr: [{ q: 51, emb: 50, preco: 2 }, { q: 50, emb: 50, preco: 1 }], horas: 2, taxa: 50, imprev: 10, iva: 23 }; const r = M.orcamento(o, M.planear(o)); assert.deepEqual([r.sMat, r.sFerr, r.sMao, r.sub, r.imp, r.total, r.iva], [20, 5, 123, 148, 14.8, 162.8, 30.44]); });
t('dados dos projetos e da base completos', () => { assert.equal(new Set(P.lista.map(p => p.id)).size, 57); for (const p of P.lista) { assert(P.CAT[p.cat] && P.passos(p, P.base(p)).length >= 5 && p.ferr.every(f => P.FERR[f]), p.id); } for (const b of [...Object.values(Precos.MAT), ...Object.values(Precos.ART)]) assert(b.preco > 0 && (b.est ? !b.url : /^https:\/\/www\.leroymerlin\.pt\//.test(b.url)), b.nome); });
t('obra de engraxar antiga, só com comprimento, mantém o desenho e os 9 passos', () => { const e = P.de('engraxar'), c = P.completo(e, { L: 350 }); assert.deepEqual(c, { L: 350, n: 2, a: 1 }); assert.equal(P.passos(e, c).length, 9); assert.equal(P.gerar(e, c).pecas.length, 9); });
t('nenhuma peça solta nos desenhos', () => { for (const p of P.lista) { const c = P.gerar(p, P.base(p)).caixas; c.forEach((a, i) => assert((p.id === 'cleat' && a.nome.startsWith('Régua de parede')) /* fixa-se à parede */ || c.some((b, j) => j !== i && junto(a, b) < 3.5), `${p.id}: ${a.nome} solta`)); } });
const Mo = require('../app/montagem.js');
for (const p of P.lista.filter(so)) t('montagem ' + p.id + ': todas as peças entram uma vez e sem bater', () => {
  const casos = [2, 3, 4].map(i => Object.fromEntries(p.par.map(q => [q[0], q[i]]))); for (let k = 0; k < 4; k++) casos.push(Object.fromEntries(p.par.map(q => [q[0], Math.round(q[3] + Math.random() * (q[4] - q[3]))])));
  casos.forEach((c, k) => { const f = Mo.figuras(p, c), tag = p.id + JSON.stringify(c); assert.deepEqual(f.porUsar, [], tag); assert.deepEqual(f.presas, [], 'presas ' + tag); if (!k) assert.deepEqual(f.vazias, [], tag); assert.equal(f.figs.reduce((s, x) => Math.max(s, x.passo), 0) < P.passos(p, c).length, true, tag); assert(f.figs.every((x, i) => !i || x.passo >= f.figs[i - 1].passo), 'ordem ' + tag); if (p.id !== 'tear') assert.deepEqual(f.soltos, [], tag); f.figs.forEach(x => Mo.cena(x)); });
});
t('geometria inclinada: colisão e medida de corte', () => { const cubo = (x, y, z) => ({ x, y, z, dx: 10, dy: 10, dz: 10 }), tri = { x: 0, y: 0, z: 0, dx: 10, dy: 10, dz: 10, eixo: 'x', pol: [[0, 0], [0, 10], [10, 0]] }; assert(!cruza(tri, cubo(0, 5, 5)), 'encosta na face inclinada'); assert(cruza(tri, cubo(0, 4.9, 4.9))); const e = P.gerar(P.de('braco'), { A: 1000, H: 600 }).pecas.find(q => q.nome.startsWith('Escora')); assert(Math.abs(e.L - 450 * Math.SQRT2) < .1 && Math.abs(e.W - 70) < .1); });
/* Parafusos: atravessam a peça de fora, ficam dentro da que os recebe, longe das arestas, não se cruzam, há acesso para a aparafusadora e a conta bate com a lista de compras */
const Fx = require('../app/fixacoes.js');
for (const p of P.lista.filter(p => so(p) && (Mo.FUROS[p.id] || Fx.FIX[p.id]))) t('parafusos ' + p.id + ': posições, pontas, acesso e quantidades', () => {
  const casos = [P.base(p), ...[3, 4].map(i => Object.fromEntries(p.par.map(q => [q[0], q[i]])))]; for (const q of p.par) for (const v of [q[3], q[4]]) casos.push({ ...P.base(p), [q[0]]: v });
  for (let k = 0; k < 6; k++) casos.push(Object.fromEntries(p.par.map(q => [q[0], Math.round(q[3] + Math.random() * (q[4] - q[3]))])));
  for (const c of casos) {
    const cx = P.montar(p, c).caixas, F = cx.map(P.faces), at = (s, k) => s.p.map((v, i) => v - s.n[i] * k), dentro = (b, q) => { let m = -1e9; for (const f of F[b]) m = Math.max(m, (q[0] - f.v[0][0]) * f.n[0] + (q[1] - f.v[0][1]) * f.n[1] + (q[2] - f.v[0][2]) * f.n[2]); return m; };
    const manual = !!Mo.FUROS[p.id], l = manual ? Mo.furos(p, c).flatMap(x => x.parafusos) : Fx.parafusos(p, c), tag = s => `${p.id} ${JSON.stringify(c)} ${cx[s.de].nome} > ${cx[s.para].nome} ${s.art} em ${s.p.map(Math.round)}`;
    if (!manual) Fx.FIX[p.id].l.filter(r => !r[5]?.quando || r[5].quando(c)).forEach(([ps, de, para]) => assert(l.some(s => s.passo === (typeof ps === 'function' ? ps(c) : ps) && cx[s.de].nome.startsWith(de) && cx[s.para].nome.startsWith(para)), `${p.id}: ligação sem contacto ${de} > ${para} ${JSON.stringify(c)}`));
    /* Distância às arestas laterais: 3 diâmetros, ou meia espessura nas peças finas */
    const lateral = (b, s, q) => -Math.max(...F[b].filter(f => Math.abs(f.n.reduce((a, v, i) => a + v * s.n[i], 0)) < .5).map(f => f.n.reduce((a, v, i) => a + v * (q[i] - f.v[0][i]), 0)));
    const ordem = []; if (!manual) { const f = Mo.figuras(p, c).figs; f.forEach((x, k) => x.novas.forEach(i => ordem[i] ??= { k, passo: x.passo, sub: x.sub })); }
    for (const s of l) {
      assert(Math.abs(dentro(s.de, s.p)) < .1, 'cabeça à face: ' + tag(s)); let a = 0; if (s.via != null) a = s.atravessa; else while (dentro(s.de, at(s, a + .5)) < 0) a += .5;
      assert(dentro(s.para, at(s, a + 1)) < 0, 'não encosta: ' + tag(s)); assert(s.L - a >= (s.cola ? 1.6 : 3.6) * s.d, `penetração ${s.L - a}: ${tag(s)}`); assert(dentro(s.para, at(s, s.L)) < -3.95, 'ponta sai: ' + tag(s));
      const min = Math.min(3 * s.d, Math.min(...['dx', 'dy', 'dz'].filter((_, i) => !s.n[i]).flatMap(k => [cx[s.de][k], cx[s.para][k]])) / 2, cx[s.de].mat === 'CP5' ? 4.5 : 99) - .1;
      for (const [b, q] of [[s.de, s.p], [s.de, at(s, a - 1)], [s.para, at(s, a + 1)], [s.para, at(s, s.L - 1)]]) { const g = cx[b].pol && cx[b].nome.startsWith('Escora') ? 8 : min; assert(lateral(b, s, q) >= g, `aresta ${lateral(b, s, q).toFixed(1)} < ${g}: ${tag(s)}`); }
      cx.forEach((b, i) => { if (i === s.de || i === s.para || i === s.via) return; for (let k = 2; k <= s.L; k += 4) assert(dentro(i, at(s, k)) > -.05, `entra em ${b.nome}: ${tag(s)}`);
        /* 150 mm livres à frente da cabeça, contando só as peças já montadas no mesmo conjunto */
        const o = ordem[i], m = ordem[s.de], r = ordem[s.para]; if (o && m && r && m.passo <= s.passo && r.passo <= s.passo && o.passo < s.passo && (o.sub === m.sub || !o.sub && !r.sub)) for (let k = 4; k <= 150; k += 12) assert(dentro(i, at(s, -k)) > -.05, `sem acesso por ${b.nome}: ${tag(s)}`); });
    }
    if (!manual) { const pl = Fx.planos(p, c); assert.equal(pl.reduce((a, x) => a + x.q * x.pt.length, 0), l.length, 'planos ' + p.id); pl.forEach(x => x.pt.forEach(([u, v]) => assert(u > 0 && v > 0 && u < x.w && v < x.h))); }
    const conta = {}; l.forEach(s => conta[s.art] = (conta[s.art] || 0) + 1); (Fx.FIX[p.id]?.extra || []).filter(x => x.art).forEach(x => conta[x.art] = (conta[x.art] || 0) + (typeof x.q === 'function' ? x.q(c) : x.q));
    for (const art in conta) assert.equal(p.hw(c).filter(h => h.art === art).reduce((a, h) => a + h.q, 0), conta[art], art); if (!manual) p.hw(c).filter(h => /^p\d/.test(h.art)).forEach(h => assert(conta[h.art], h.art + ' por posicionar'));
    /* Afastamento entre parafusos: distância mínima entre os dois eixos */
    l.forEach((a, i) => l.slice(i + 1).forEach(b => { if (Math.hypot(...a.p.map((v, k) => v - b.p[k])) > a.L + b.L) return; let m = 1e9; for (let u = 0; u <= a.L; u += 2) { const q = at(a, u), w = b.p.reduce((s, v, k) => s + (v - q[k]) * b.n[k], 0), x = at(b, Math.min(b.L, Math.max(0, w))); m = Math.min(m, Math.hypot(...q.map((v, k) => v - x[k]))); } assert(m >= (a.d + b.d) / 2 + 2, `cruzam-se a ${m.toFixed(1)}: ${tag(a)} / ${tag(b)}`); }));
  }
});
t('flecha: 764 mm, 280 × 18, 30 kg/m', () => assert(Math.abs(M.flecha(764, 280, 18, 30) - 1.6) < .1));
console.log(n + ' testes passaram');
for (const p of P.lista.filter(so)) { const g = P.gerar(p, P.base(p)), o = obra(g), x = M.planear(o), r = M.orcamento(o, x); console.log(p.id.padEnd(11), x.planos.map(q => `${q.mat.id}:${q.compra}(mín ${q.min}, ${(q.desperdicio * 100).toFixed(0)}%)`).join(' '), r.total); }

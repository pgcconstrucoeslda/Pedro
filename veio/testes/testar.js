/* node testes/testar.js */
global.Motor = require('../app/motor.js'); global.Precos = require('../app/precos.js'); const M = global.Motor, P = require('../app/projetos.js'), assert = require('assert');
let n = 0; const t = (nome, f) => { f(); n++; console.log('ok', nome); };
const obra = g => ({ kerf: 3.2, pecas: g.pecas, mats: g.mats, ferr: g.ferr, horas: 0, taxa: 0, ivaInc: true, imprev: 10, iva: 23 });
const junto = (a, b) => Math.max(...P.folgas(a, b).flatMap(f => [f.ab, f.ba]));
const cruza = (a, b) => a.pol || b.pol ? junto(a, b) < -.01 : ['x', 'y', 'z'].every(k => a[k] + a['d' + k] > b[k] + .01 && b[k] + b['d' + k] > a[k] + .01);
for (const p of P.lista) t('projeto ' + p.id + ': mínimos, padrão, máximos e aleatórios', () => {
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
t('dados dos projetos e da base completos', () => { assert.equal(new Set(P.lista.map(p => p.id)).size, 55); for (const p of P.lista) { assert(P.CAT[p.cat] && P.passos(p, P.base(p)).length >= 5 && p.ferr.every(f => P.FERR[f]), p.id); } for (const b of [...Object.values(Precos.MAT), ...Object.values(Precos.ART)]) assert(b.preco > 0 && (b.est ? !b.url : /^https:\/\/www\.leroymerlin\.pt\//.test(b.url)), b.nome); });
t('obra de engraxar antiga, só com comprimento, mantém o desenho e os 9 passos', () => { const e = P.de('engraxar'), c = P.completo(e, { L: 350 }); assert.deepEqual(c, { L: 350, n: 2, a: 1 }); assert.equal(P.passos(e, c).length, 9); assert.equal(P.gerar(e, c).pecas.length, 9); });
t('nenhuma peça solta nos desenhos', () => { for (const p of P.lista) { const c = P.gerar(p, P.base(p)).caixas; c.forEach((a, i) => assert((p.id === 'cleat' && a.nome.startsWith('Régua de parede')) /* fixa-se à parede */ || c.some((b, j) => j !== i && junto(a, b) < 3.5), `${p.id}: ${a.nome} solta`)); } });
const Mo = require('../app/montagem.js');
for (const p of P.lista) t('montagem ' + p.id + ': todas as peças entram uma vez e sem bater', () => {
  const casos = [2, 3, 4].map(i => Object.fromEntries(p.par.map(q => [q[0], q[i]]))); for (let k = 0; k < 4; k++) casos.push(Object.fromEntries(p.par.map(q => [q[0], Math.round(q[3] + Math.random() * (q[4] - q[3]))])));
  casos.forEach((c, k) => { const f = Mo.figuras(p, c), tag = p.id + JSON.stringify(c); assert.deepEqual(f.porUsar, [], tag); assert.deepEqual(f.presas, [], 'presas ' + tag); if (!k) assert.deepEqual(f.vazias, [], tag); assert.equal(f.figs.reduce((s, x) => Math.max(s, x.passo), 0) < P.passos(p, c).length, true, tag); assert(f.figs.every((x, i) => !i || x.passo >= f.figs[i - 1].passo), 'ordem ' + tag); if (p.id !== 'tear') assert.deepEqual(f.soltos, [], tag); f.figs.forEach(x => Mo.cena(x)); });
});
t('geometria inclinada: colisão e medida de corte', () => { const cubo = (x, y, z) => ({ x, y, z, dx: 10, dy: 10, dz: 10 }), tri = { x: 0, y: 0, z: 0, dx: 10, dy: 10, dz: 10, eixo: 'x', pol: [[0, 0], [0, 10], [10, 0]] }; assert(!cruza(tri, cubo(0, 5, 5)), 'encosta na face inclinada'); assert(cruza(tri, cubo(0, 4.9, 4.9))); const e = P.gerar(P.de('braco'), { A: 1000, H: 600 }).pecas.find(q => q.nome.startsWith('Escora')); assert(Math.abs(e.L - 450 * Math.SQRT2) < .1 && Math.abs(e.W - 70) < .1); });
/* Parafusos: atravessam a peça de fora, ficam dentro da que os recebe, longe das arestas, e a conta bate com a lista de compras */
for (const p of P.lista.filter(p => Mo.FUROS[p.id])) t('parafusos ' + p.id + ': posições, pontas e quantidades', () => {
  const casos = [P.base(p)]; for (const q of p.par) for (const v of [q[3], q[4]]) casos.push({ ...P.base(p), [q[0]]: v });
  for (const c of casos) {
    const cx = P.gerar(p, c).caixas, l = Mo.furos(p, c).flatMap(x => x.parafusos), at = (s, k) => s.p.map((v, i) => v - s.n[i] * k), dentro = (b, q) => Math.max(...P.faces(b).map(f => (q[0] - f.v[0][0]) * f.n[0] + (q[1] - f.v[0][1]) * f.n[1] + (q[2] - f.v[0][2]) * f.n[2]));
    for (const s of l) {
      assert(Math.abs(dentro(cx[s.de], s.p)) < .1, 'cabeça à face'); let a = 0; while (dentro(cx[s.de], at(s, a + .5)) < 0) a += .5;
      assert(Math.abs(dentro(cx[s.para], at(s, a + .5))) < 1, 'encosta ao pé'); assert(s.L - a >= 5.5 * s.d, 'penetração ' + (s.L - a)); assert(dentro(cx[s.para], at(s, s.L)) < -5, 'ponta dentro');
      assert(dentro(cx[s.de], at(s, a / 2)) <= -3 * s.d + .1, 'aresta da travessa'); assert(dentro(cx[s.para], at(s, a + 13)) <= -3 * s.d + .1, 'aresta do pé');
      cx.forEach((b, i) => { if (i !== s.de && i !== s.para) assert(dentro(b, at(s, s.L)) > 0, 'não entra noutra peça'); });
    }
    for (const art of new Set(l.map(s => s.art))) assert.equal(l.filter(s => s.art === art).length, p.hw(c).filter(h => h.art === art).reduce((a, h) => a + h.q, 0), art);
    l.forEach((a, i) => l.slice(i + 1).forEach(b => assert(Math.hypot(...a.p.map((v, k) => v - b.p[k])) >= 5 * a.d, 'afastamento')));
  }
});
t('flecha: 764 mm, 280 × 18, 30 kg/m', () => assert(Math.abs(M.flecha(764, 280, 18, 30) - 1.6) < .1));
console.log(n + ' testes passaram');
for (const p of P.lista) { const g = P.gerar(p, P.base(p)), o = obra(g), x = M.planear(o), r = M.orcamento(o, x); console.log(p.id.padEnd(11), x.planos.map(q => `${q.mat.id}:${q.compra}(mín ${q.min}, ${(q.desperdicio * 100).toFixed(0)}%)`).join(' '), r.total); }

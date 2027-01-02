/* Plano único de vários projetos: node testes/juntar.js */
global.Motor = require('../app/motor.js'); global.Precos = require('../app/precos.js'); global.Projetos = require('../app/projetos.js'); require('../app/fixacoes.js');
const M = global.Motor, P = global.Projetos, J = require('../app/juntar.js'), assert = require('assert'); let n = 0; const t = (x, f) => { f(); n++; console.log('ok', x); };
const obra = (p, c) => { const g = P.gerar(p, c); return { tpl: p.id, par: c, pecas: g.pecas, mats: g.mats, ferr: g.ferr, horas: p.horas }; };
const of = P.lista.filter(p => p.cat === 'oficina'), chave = p => `${p.nome}|${p.L}|${p.W}|${!!p.roda}`;
let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
function confere(itens, limite) {
  const o = J.unir(itens), pl = M.planear(o), sep = J.separado(o);
  assert(pl.planos.every(q => q.conf.ok), 'plano inválido'); assert.equal(pl.invalidas.length, 0);
  /* Cada peça do projeto aparece no plano, com a referência número + letra e o material certo */
  const conta = {}; pl.planos.forEach(q => q.bins.forEach(b => b.itens.forEach(p => { const k = [p.ref, p.nome, p.L, p.W, q.mat.nome].join('|'); conta[k] = (conta[k] || 0) + 1; })));
  let total = 0; itens.forEach((x, i) => x.pecas.forEach((p, k) => { const c = [i + 1 + M.letra(k), p.nome, p.L, p.W, x.mats.find(m => m.id === p.mat).nome].join('|'); assert.equal(conta[c], p.q, c); total += p.q; }));
  assert.equal(pl.total, total); assert.equal(new Set(o.pecas.map(p => p.ref)).size, o.pecas.length, 'referências repetidas');
  /* Nunca compra mais do que projeto a projeto */
  const junto = pl.planos.reduce((a, q) => a + q.compra * q.mat.preco, 0), isol = itens.reduce((a, x) => a + M.planear({ ...x, kerf: o.kerf }).planos.reduce((b, q) => b + q.compra * q.mat.preco, 0), 0);
  assert(Math.abs(isol - sep.custo) < .02, `separado ${sep.custo} ≠ ${isol}`); assert(junto <= isol + .01, `junto ${junto} > ${isol}`);
  /* Parafusos e ferragens: soma exata */
  for (const f of o.ferr) if (!['cola', 'colad4', 'verniz', 'oleo'].includes(f.art)) assert.equal(f.q, M.r2(itens.flatMap(x => x.ferr).filter(g => g.art === f.art).reduce((a, g) => a + g.q, 0)), f.nome);
  return { o, pl };
}
t('os 18 da oficina, medidas iniciais', () => { const { pl } = confere(of.map(p => obra(p, P.base(p)))); assert.equal(pl.planos.find(q => q.mat.id === 'CP18').compra, 6); });
t('40 conjuntos ao acaso com medidas ao acaso', () => { for (let k = 0; k < 40; k++) { const l = P.lista.filter(() => r() < .25); if (l.length < 2) continue; confere(l.map(p => obra(p, Object.fromEntries(p.par.map(q => [q[0], Math.round(q[3] + (q[4] - q[3]) * r())]))))); } });
t('os 57 de uma vez', () => { const h = Date.now(); confere(P.lista.map(p => obra(p, P.base(p)))); assert(Date.now() - h < 8000, 'lento'); });
t('material com medidas alteradas numa obra não se mistura', () => { const a = obra(of[0], P.base(of[0])), b = obra(of[1], P.base(of[1])); b.mats = b.mats.map(m => m.id === 'CP18' ? { ...m, L: 2000, W: 1200, trim: 0, preco: 20, conf: true } : m); const { o } = confere([a, b]); assert.equal(o.mats.filter(m => m.nome === 'Contraplacado 18 mm').length, 2); });
t('preço confirmado prevalece', () => { const a = obra(of[0], P.base(of[0])), b = obra(of[1], P.base(of[1])); b.mats = b.mats.map(m => ({ ...m, preco: 50, conf: true })); assert.equal(J.unir([a, b]).mats.find(m => m.id === 'CP18').preco, 50); });
t('artigo que já tens (quantidade zero) não entra', () => { const a = obra(of[0], P.base(of[0])), b = obra(of[1], P.base(of[1])); for (const x of [a, b]) x.ferr.forEach(f => { if (f.art === 'cola') f.q = 0; }); assert(!J.unir([a, b]).ferr.some(f => f.art === 'cola')); });
t('áreas: um cubo sobre outro', () => { const m = P.montar; P.montar = () => ({ caixas: [0, 1000].map(z => ({ x: 0, y: 0, z, dx: 1000, dy: 1000, dz: 1000 })) }); const a = J.areas({}, {}); P.montar = m; assert.equal(a.junta, 1); assert.equal(a.sup, 10); });
console.log(n + ' testes do plano único passaram');

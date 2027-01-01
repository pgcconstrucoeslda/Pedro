/* Junta vários projetos numa só obra, para cortar tudo dos mesmos painéis e barras. */
const Juntar = (() => {
  /* Rendimento por embalagem, em m2. Cola: cerca de 200 g/m2 de junta. Verniz e óleo: duas demãos a cerca de 11 m2 por litro. */
  const RENDE = { cola: 3.75, colad4: 3.75, verniz: 4, oleo: 4 }, JUNTA = { cola: 1, colad4: 1 };
  const K = ['x', 'y', 'z'];
  function areas(t, par) {
    const cx = Projetos.montar(t, par).caixas; let sup = 0, junta = 0;
    cx.forEach((a, i) => {
      sup += 2 * (a.dx * a.dy + a.dy * a.dz + a.dx * a.dz);
      for (let j = i + 1; j < cx.length; j++) { const b = cx[j];
        for (const k of K) {
          if (Math.abs(a[k] + a['d' + k] - b[k]) > .6 && Math.abs(b[k] + b['d' + k] - a[k]) > .6) continue;
          const o = K.filter(q => q !== k).map(q => Math.min(a[q] + a['d' + q], b[q] + b['d' + q]) - Math.max(a[q], b[q]));
          if (o.every(v => v > 1)) { junta += o[0] * o[1]; break; }
        } }
    });
    return { sup: Math.max(0, sup - 2 * junta) / 1e6, junta: junta / 1e6 };
  }
  const igual = (a, b) => a.tipo === b.tipo && ['L', 'W', 'T', 'trim'].every(c => (+a[c] || 0) === (+b[c] || 0));

  /* itens: obras de um projeto cada, com tpl, par, pecas, mats, ferr e horas. */
  function unir(itens, kerf = 3) {
    const o = { juntos: [], pecas: [], mats: [], ferr: [], horas: 0, kerf };
    itens.forEach((x, i) => {
      const n = i + 1, t = Projetos.de(x.tpl), par = Projetos.completo(t, x.par), troca = {}; let ar;
      o.juntos.push({ n, tpl: x.tpl, nome: t.nome, par }); o.horas += +x.horas || 0;
      for (const m of x.mats) {
        if (!x.pecas.some(p => p.mat === m.id && p.q > 0)) continue;
        let j = o.mats.find(q => (q.id === m.id || q.de === m.id) && igual(q, m));
        if (!j) { j = { ...m }; if (o.mats.some(q => q.id === m.id)) { j.de = m.id; j.id = `${m.id}-${n}`; } o.mats.push(j); }
        else if (m.conf && !j.conf) Object.assign(j, { preco: m.preco, fonte: m.fonte, conf: true });
        troca[m.id] = j.id;
      }
      x.pecas.forEach((p, k) => o.pecas.push({ ...p, mat: troca[p.mat] || p.mat, ref: n + Motor.letra(k), proj: n }));
      for (const f of x.ferr) {
        if (!(+f.q > 0)) continue;
        const r = RENDE[f.art]; let q = +f.q; if (r) { ar ||= areas(t, par); q = (JUNTA[f.art] ? ar.junta : ar.sup) / r; }
        const j = o.ferr.find(g => (f.art ? g.art === f.art : !g.art && g.nome === f.nome) && g.un === f.un && (+g.emb || 1) === (+f.emb || 1));
        if (!j) o.ferr.push({ ...f, q }); else { j.q += q; if (f.conf && !j.conf) Object.assign(j, { preco: f.preco, fonte: f.fonte, conf: true }); }
      }
    });
    o.ferr.forEach(f => { f.q = RENDE[f.art] ? Math.max(.1, Math.ceil(f.q * 10 - 1e-6) / 10) : +f.q.toFixed(2); });
    return o;
  }

  /* O mesmo material, comprado projeto a projeto: serve para mostrar quanto se poupa. */
  function separado(o) {
    const r = { painel: 0, barra: 0, custo: 0, proj: {} };
    for (const j of o.juntos || []) {
      const pl = Motor.planear({ ...o, pecas: o.pecas.filter(p => p.proj === j.n) }); let c = 0;
      pl.planos.forEach(p => { r[p.mat.tipo === 'painel' ? 'painel' : 'barra'] += p.compra; c += p.compra * (+p.mat.preco || 0); });
      r.proj[j.n] = Motor.r2(c); r.custo += c;
    }
    r.custo = Motor.r2(r.custo); return r;
  }
  return { unir, separado, areas };
})();
if (typeof module !== 'undefined') module.exports = Juntar;

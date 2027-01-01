/* Motor de cálculo: otimização de corte, verificação e orçamento. Medidas em mm. */
const Motor = (() => {
  const EPS = 0.01;
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function baralha(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function letra(i) { let s = ''; i++; while (i > 0) { i--; s = String.fromCharCode(65 + i % 26) + s; i = Math.floor(i / 26); } return s; }

  /* Expande quantidades em peças individuais, com a letra da linha da lista. */
  function expandir(pecas) {
    const out = [];
    pecas.forEach((p, i) => { for (let k = 0; k < (p.q | 0); k++) out.push({ ref: p.ref || letra(i), nome: p.nome, mat: p.mat, L: +p.L, W: +p.W, roda: !!p.roda }); });
    return out;
  }

  /* 1D: barras, ripas e tábuas. */
  function cortarBarras(itens, m, kerf) {
    const S = m.L - 2 * (m.trim || 0), fora = [], ok = [];
    itens.forEach(p => (p.L > S + EPS || Math.abs(p.W - m.W) > 0.5 ? fora : ok).push(p));
    const tenta = ordem => {
      const bins = [];
      for (const p of ordem) {
        let best = null;
        for (const b of bins) { const r = S - b.usado - (b.itens.length ? kerf : 0) - p.L; if (r >= -EPS && (!best || r < best.r)) best = { b, r }; }
        const b = best ? best.b : (bins.push({ itens: [], usado: 0 }), bins[bins.length - 1]);
        const x = b.usado + (b.itens.length ? kerf : 0);
        b.itens.push({ ...p, x }); b.usado = x + p.L;
      }
      return bins;
    };
    const nota = bins => bins.length * 1e6 - Math.max(0, ...bins.map(b => S - b.usado));
    let melhor = tenta(ok.slice().sort((a, b) => b.L - a.L));
    const min = Math.ceil((ok.reduce((s, p) => s + p.L + kerf, 0)) / (S + kerf) - 1e-9);
    const r = rng(7);
    for (let i = 0; i < 300 && melhor.length > min; i++) { const t = tenta(baralha(ok, r)); if (nota(t) < nota(melhor)) melhor = t; }
    return { tipo: 'barra', mat: m, bins: melhor, fora, min: ok.length ? min : 0 };
  }

  /* 2D: painéis, com cortes de guilhotina (de lado a lado, possíveis em serra de mesa ou de calha). */
  function cortarPaineis(itens, m, kerf) {
    const tr = m.trim || 0, SL = m.L - 2 * tr, SW = m.W - 2 * tr, fora = [], ok = [];
    const cabe = p => (p.L <= SL + EPS && p.W <= SW + EPS) || (p.roda && p.W <= SL + EPS && p.L <= SW + EPS);
    itens.forEach(p => (cabe(p) ? ok : fora).push(p));
    const tenta = (ordem, regra, corte) => {
      const bins = [];
      const poe = (b, p) => {
        let best = null;
        b.livres.forEach((f, i) => {
          for (const rot of p.roda ? [false, true] : [false]) {
            const w = (rot ? p.W : p.L) + kerf, h = (rot ? p.L : p.W) + kerf;
            if (w > f.w + EPS || h > f.h + EPS) continue;
            const n = regra === 0 ? Math.min(f.w - w, f.h - h) : regra === 1 ? f.w * f.h - w * h : f.y * 1e5 + f.x;
            if (!best || n < best.n) best = { n, i, w, h, rot, f };
          }
        });
        if (!best) return false;
        const { i, w, h, rot, f } = best;
        b.itens.push({ ...p, x: f.x, y: f.y, w: w - kerf, h: h - kerf, rot });
        const rw = f.w - w, rh = f.h - h;
        const horiz = corte === 0 ? rw < rh : corte === 1 ? rw >= rh : corte === 2;
        const a = horiz ? { x: f.x, y: f.y + h, w: f.w, h: rh } : { x: f.x, y: f.y + h, w, h: rh };
        const c = horiz ? { x: f.x + w, y: f.y, w: rw, h } : { x: f.x + w, y: f.y, w: rw, h: f.h };
        b.livres.splice(i, 1, ...[a, c].filter(q => q.w > kerf + 1 && q.h > kerf + 1));
        return true;
      };
      for (const p of ordem) {
        if (bins.some(b => poe(b, p))) continue;
        const b = { itens: [], livres: [{ x: 0, y: 0, w: SL + kerf, h: SW + kerf }] }; bins.push(b); poe(b, p);
      }
      return bins;
    };
    const sobra = b => Math.max(0, ...b.livres.map(f => Math.max(0, f.w - kerf) * Math.max(0, f.h - kerf)));
    const nota = bins => bins.length * 1e10 - (bins.length ? Math.max(...bins.map(sobra)) : 0);
    const ords = [(a, b) => b.L * b.W - a.L * a.W, (a, b) => b.L - a.L, (a, b) => b.W - a.W || b.L - a.L, (a, b) => Math.max(b.L, b.W) - Math.max(a.L, a.W)].map(f => ok.slice().sort(f));
    const r = rng(11); let melhor = null;
    const ver = t => { if (!melhor || nota(t) < nota(melhor)) melhor = t; };
    for (const o of ords) for (let g = 0; g < 3; g++) for (let c = 0; c < 4; c++) ver(tenta(o, g, c));
    const voltas = ok.length > 120 ? 40 : 250;
    for (let i = 0; i < voltas; i++) ver(tenta(baralha(ok, r), i % 3, (i >> 2) % 4));
    const min = ok.length ? Math.max(1, Math.ceil(ok.reduce((s, p) => s + p.L * p.W, 0) / (SL * SW) - 1e-9)) : 0;
    melhor.forEach(b => { b.sobra = b.livres.map(f => ({ ...f, w: f.w - kerf, h: f.h - kerf })).sort((a, c) => c.w * c.h - a.w * a.h)[0] || null; });
    return { tipo: 'painel', mat: m, bins: melhor, fora, min };
  }

  /* Confere o plano por contas independentes das que o geraram. */
  function verificar(res, itens, kerf) {
    const erros = [], m = res.mat, tr = m.trim || 0; let n = 0;
    res.bins.forEach((b, bi) => {
      n += b.itens.length;
      b.itens.forEach((p, i) => {
        if (res.tipo === 'barra') {
          if (p.x < -EPS || p.x + p.L > m.L - 2 * tr + EPS) erros.push(`Peça ${p.ref} sai da barra ${bi + 1}`);
          b.itens.slice(i + 1).forEach(q => { if (p.x + p.L + kerf > q.x + EPS && q.x + q.L + kerf > p.x + EPS) erros.push(`Peças ${p.ref} e ${q.ref} sobrepostas`); });
        } else {
          const okDim = p.rot ? Math.abs(p.w - p.W) < EPS && Math.abs(p.h - p.L) < EPS && p.roda : Math.abs(p.w - p.L) < EPS && Math.abs(p.h - p.W) < EPS;
          if (!okDim) erros.push(`Peça ${p.ref} com medida ou sentido errado`);
          if (p.x < -EPS || p.y < -EPS || p.x + p.w > m.L - 2 * tr + EPS || p.y + p.h > m.W - 2 * tr + EPS) erros.push(`Peça ${p.ref} sai do painel ${bi + 1}`);
          b.itens.slice(i + 1).forEach(q => { if (p.x + p.w + kerf > q.x + EPS && q.x + q.w + kerf > p.x + EPS && p.y + p.h + kerf > q.y + EPS && q.y + q.h + kerf > p.y + EPS) erros.push(`Peças ${p.ref} e ${q.ref} sobrepostas`); });
        }
      });
    });
    if (n + res.fora.length !== itens.length) erros.push(`Colocadas ${n} de ${itens.length} peças`);
    return { ok: !erros.length && !res.fora.length, colocadas: n, total: itens.length, erros };
  }

  function planear(obra) {
    const kerf = Math.max(0, +obra.kerf || 0), todos = expandir(obra.pecas);
    const planos = obra.mats.map(m => {
      const itens = todos.filter(p => p.mat === m.id && p.L > 0 && p.W > 0);
      const res = (m.tipo === 'painel' ? cortarPaineis : cortarBarras)(itens, m, kerf);
      const bruto = res.bins.length * (m.tipo === 'painel' ? m.L * m.W : m.L);
      const util = res.bins.reduce((s, b) => s + b.itens.reduce((t, p) => t + (m.tipo === 'painel' ? p.L * p.W : p.L), 0), 0);
      return { ...res, itens, compra: res.bins.length, bruto, util, desperdicio: bruto ? 1 - util / bruto : 0, conf: verificar(res, itens, kerf) };
    });
    const invalidas = todos.filter(p => !(p.L > 0 && p.W > 0) || !obra.mats.some(m => m.id === p.mat));
    return { planos, invalidas, total: todos.length };
  }

  const r2 = v => Math.round((v + Number.EPSILON) * 100) / 100;
  /* As ferragens compram-se em embalagens inteiras. Com ivaInc, os preços de loja já têm IVA e só a mão de obra o acrescenta. */
  function orcamento(obra, plano) {
    const tx = (+obra.iva || 0) / 100;
    const mats = plano.planos.map(p => ({ id: p.mat.id, nome: p.mat.nome, q: p.compra, un: p.mat.tipo === 'painel' ? 'painel' : 'barra', preco: +p.mat.preco || 0, conf: !!p.mat.conf, total: r2(p.compra * (+p.mat.preco || 0)) }));
    const ferr = obra.ferr.map(f => { const compra = Math.ceil((+f.q || 0) / (+f.emb || 1) - 1e-9); return { ...f, compra, total: r2(compra * (+f.preco || 0)) }; });
    const sMat = r2(mats.reduce((s, x) => s + x.total, 0)), sFerr = r2(ferr.reduce((s, x) => s + x.total, 0));
    const mao = r2((+obra.horas || 0) * (+obra.taxa || 0)), ivaMao = obra.ivaInc ? r2(mao * tx) : 0, sMao = r2(mao + ivaMao), sub = r2(sMat + sFerr + sMao);
    const imp = r2(sub * (+obra.imprev || 0) / 100), base = r2(sub + imp), iva = obra.ivaInc ? r2(base - base / (1 + tx)) : r2(base * tx);
    const porConf = mats.filter(x => x.q && !x.conf).length + ferr.filter(x => +x.q && !x.conf).length;
    return { mats, ferr, sMat, sFerr, mao, ivaMao, sMao, sub, imp, base, iva, total: obra.ivaInc ? base : r2(base + iva), porConf };
  }

  /* Flecha a meio vão de prateleira simplesmente apoiada, carga uniforme q em kg/m. */
  function flecha(vao, larg, esp, q, E = 6000) { const I = larg * esp ** 3 / 12; return 5 * (q * 9.81 / 1000) * vao ** 4 / (384 * E * I); }

  return { letra, expandir, planear, verificar, orcamento, flecha, r2 };
})();
if (typeof module !== 'undefined') module.exports = Motor;

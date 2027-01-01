/* Posição dos parafusos, calculada a partir dos contactos entre peças.
   FIX[id] = { l: ligações, extra: parafusos que dependem da ferragem comprada, notas }
   Cada ligação: [passo (base 0), peça atravessada, peça que recebe, artigo, posições, opções]. As peças identificam-se pelo início do nome.
   Posições, por eixo do projeto (x, y, z): [margem, afastamento máximo] reparte ao longo do contacto; uma função (a, b, de, para, par) devolve
   as coordenadas; sem indicação fica ao centro. "diag: 12" põe dois em diagonal a 12 mm das arestas; "pts" dá pontos [u, v] relativos ao contacto.
   Opções: se(de, para, par) filtra contactos; cola: a ligação vive da cola e o parafuso só aperta.
   A quantidade de parafusos da lista de compras sai daqui. */
const Fixacoes = (() => {
  const P = typeof Projetos !== 'undefined' ? Projetos : require('./projetos.js'), K = ['x', 'y', 'z'];
  const DIM = { p316: [3, 16], p320: [3, 20], p330: [3.5, 30], p430: [4, 30], p440: [4, 40], p450: [4, 50], p560: [5, 60], p580: [5, 80], p6120: [6, 120] }, BROCA = { 3: 2, 3.5: 2, 4: 2.5, 5: 3, 6: 4 };
  const meio = (b, k) => b[k] + b['d' + k] / 2, perto = (a, b) => Math.abs(a - b) < .6;
  const reparte = (a, b, m, s) => { const c = b - a - 2 * m; if (c <= 0) return [(a + b) / 2]; const n = Math.ceil(c / s - 1e-6); return Array.from({ length: n + 1 }, (_, i) => a + m + c * i / n); };
  const CALCO = [1, 'Calço do rodízio', 'Fundo', 'p430', { x: [12, 100], y: [12, 100] }, { cola: 1 }], RODA = { q: 16, art: 'p430', txt: 'Rodízios: 4 parafusos de 30 mm em cada um. Usa a chapa do rodízio como molde, centrada no calço, sem acertar nos parafusos dos cantos.' };
  /* Distâncias à aresta de dentro da perna, à frente e atrás */
  const perna2 = i => (a, b, de, para, par) => { const p = de.nome === 'Perna' ? de : para; return i.map(v => meio(p, 'y') < par.D / 2 ? p.y + p.dy - v : p.y + v); };
  /* Por cima da travessa de fixação, e as costas a meio desses pontos, para não se cruzarem */
  const trav = s => (a, b) => reparte(a, b, 62, s), entre = s => (a, b) => { const l = reparte(a, b, 62, s); return [a + 27, ...l.slice(1).map((v, i) => (v + l[i]) / 2), b - 27]; };
  const FIX = {
    bancada: { l: [
      [1, 'Travessa curta', 'Travessa longa', 'p6120', { z: [18, 34] }],
      [2, 'Travessa curta', 'Perna', 'p580', { y: (a, b, de, para, par) => [meio(para, 'y') < par.D / 2 ? b - 25 : a + 25], z: [18, 34] }],
      [4, 'Prateleira', 'Travessa', 'p450', { x: [100, 340], y: [100, 360] }],
      [5, 'Tampo', 'Travessa', 'p450', { x: [100, 340], y: [100, 360] }],
      [6, 'Tampo', 'Tampo', 'p430', { x: (a, b) => reparte(a, b, 25, 300), y: (a, b) => reparte(a, b, 25, 210) }, { cola: 1, se: (de, para) => de.z < para.z }]] },
    painel: { l: [
      [1, 'Painel', 'Fundo da caixa', 'p450', { x: [50, 200] }], [1, 'Painel', 'Prateleira', 'p450', { x: [50, 200] }],
      [2, 'Painel', 'Topo da caixa', 'p450', { z: [20, 40] }], [2, 'Fundo da caixa', 'Topo da caixa', 'p450', { y: (a, b) => b - a > 125 ? [a + 60, b - 42] : [a + 60] }],
      [2, 'Topo da caixa', 'Frente da caixa', 'p450', { z: [12, 16] }], [2, 'Fundo da caixa', 'Frente da caixa', 'p450', { x: [80, 260] }]] },
    aparafusadoras: { l: [
      [2, 'Aba', 'Montante', 'p450', { y: [40, 150] }], [2, 'Prateleira', 'Montante', 'p450', { y: [68, 90] }],
      [3, 'Ilharga', 'Base e topo', 'p450', { y: [40, 100] }], [3, 'Ilharga', 'Prateleira', 'p450', { y: [40, 100] }], [3, 'Ilharga', 'Travessa', 'p450', { z: [15, 50] }], [3, 'Base e topo', 'Travessa', 'p450', { x: trav(200) }],
      [4, 'Costas', 'Ilharga', 'p316', { z: [50, 160] }], [4, 'Costas', 'Base e topo', 'p316', { x: entre(200) }], [4, 'Costas', 'Prateleira', 'p316', { x: [50, 160] }], [4, 'Costas', 'Travessa', 'p316', { x: entre(200) }]],
      extra: [{ q: 16, art: 'p316', txt: 'Dobradiças de caneco: 4 parafusos de 16 mm em cada uma, pelos furos da própria dobradiça.' }] },
    grampos: { l: [[2, 'Régua', 'Prumo', 'p450', { diag: 12 }]] },
    retalhosmovel: { l: [CALCO,
      [2, 'Lateral', 'Costas', 'p450', { z: [40, 180] }], [2, 'Lateral', 'Frente', 'p450', { z: [40, 150] }], [3, 'Lateral', 'Divisória', 'p450', { z: [40, 180] }],
      [3, 'Fundo', 'Lateral', 'p450', { y: [150, 130] }], [3, 'Fundo', 'Costas', 'p450', { x: [132, 200] }], [3, 'Fundo', 'Frente', 'p450', { x: [132, 200] }], [3, 'Fundo', 'Divisória', 'p450', { x: [132, 200] }]], extra: [RODA] },
    chapas: { l: [CALCO,
      [2, 'Topo fechado', 'Divisória', 'p450', { z: [50, 150] }], [3, 'Fundo', 'Divisória', 'p450', { x: [132, 200] }], [3, 'Fundo', 'Topo fechado', 'p450', { y: [150, 200] }]], extra: [RODA] },
    cleat: { l: [
      [4, 'Régua do suporte', 'Costas', 'p430', { x: [30, 120], z: (a, b) => [b - 36, b - 12] }, { cola: 1 }],
      [5, 'Costas', 'Prateleira', 'p450', { x: [50, 100] }], [5, 'Costas', 'Porta', 'p450', { x: [50, 100] }], [5, 'Costas', 'Esquadro', 'p450', { z: (a, b) => [b - 50, b - 15] }], [5, 'Prateleira', 'Esquadro', 'p450', { y: a => [a + 60] }]] },
    gaveteiro: { l: [
      [2, 'Guia', 'Ilharga', 'p320', { y: [70, 200] }, { cola: 1 }], [3, 'Base e topo', 'Ilharga', 'p440', { y: [40, 110] }],
      [3, 'Costas', 'Base e topo', 'p316', { x: [40, 170] }], [3, 'Costas', 'Ilharga', 'p316', { z: [50, 200] }],
      [4, 'Lado da gaveta', 'Topo da gaveta', 'p330', { z: [20, 52] }], [5, 'Fundo da gaveta', 'Lado', 'p316', { y: [70, 140] }], [5, 'Fundo da gaveta', 'Topo', 'p316', { x: [30, 200] }],
      [6, 'Topo da gaveta', 'Frente', 'p320', { x: [20, 200], z: [30, 40] }, { cola: 1 }]] },
    lixas: { l: [
      [2, 'Prateleira', 'Separador', 'p440', { y: [50, 120] }, { se: (de, para) => de.z > para.z }], [3, 'Ilharga', 'Prateleira', 'p440', { y: [35, 120] }],
      [4, 'Costas', 'Ilharga', 'p316', { z: [40, 110] }], [4, 'Costas', 'Prateleira', 'p316', { x: [50, 200] }]] },
    mesamovel: { l: [
      [1, 'Travessa curta', 'Travessa longa', 'p6120', { z: [18, 34] }], [2, 'Perna', 'Travessa curta', 'p580', { y: perna2([15]), z: [18, 34] }],
      [3, 'Travessa longa', 'Apoio', 'p6120', { z: [18, 34] }], [3, 'Prateleira', 'Travessa', 'p450', { x: [100, 300], y: [100, 300] }],
      [4, 'Calço', 'Perna', 'p450', { y: perna2([30, 58]) }], [4, 'Calço', 'Travessa curta', 'p450', { y: (a, b, de, para, par) => [meio(de, 'y') < par.D / 2 ? b - 20 : a + 20] }]],
      extra: [RODA, { q: 32, art: 'p316', txt: 'Esquadros do tampo: 4 parafusos de 16 mm em cada um, para não furarem o tampo de 18 mm.' }] },
    teto: { l: [[2, 'Montante', 'Travessa de carga', 'p580', { pts: () => [[17, 53], [53, 53], [35, 17]] }], [5, 'Montante', 'Barrote', 'p580', { pts: () => [[15, 35], [55, 35], [35, 15]] }]] },
    fresas: { l: [
      [3, 'Ilharga', 'Base e topo', 'p450', { y: [30, 130] }], [3, 'Ilharga', 'Prateleira', 'p450', { y: [25, 130] }], [3, 'Ilharga', 'Travessa', 'p450', { z: [15, 30] }], [3, 'Base e topo', 'Travessa', 'p450', { x: trav(130) }],
      [4, 'Costas', 'Ilharga', 'p316', { z: [50, 130] }], [4, 'Costas', 'Base e topo', 'p316', { x: entre(130) }], [4, 'Costas', 'Travessa', 'p316', { x: entre(130) }]],
      extra: [{ q: 8, art: 'p316', txt: 'Dobradiças de caneco: 4 parafusos de 16 mm em cada uma, pelos furos da própria dobradiça.' }] },
    braco: { l: [[1, 'Braço', 'Montante', 'p6120', { x: [18, 34] }], [2, 'Montante', 'Escora', 'p6120', { z: a => [a + 74] }], [2, 'Braço', 'Escora', 'p6120', { x: (a, b) => [b - 74] }]],
      extra: [{ q: 8, art: 'p430', txt: 'Dobradiças de portão, aba do montante: 4 parafusos de 30 mm em cada uma, pelos furos da própria dobradiça.' }, { q: 8, art: 'p320', txt: 'Dobradiças de portão, aba da placa de parede: 4 parafusos de 20 mm em cada uma. Os de 30 mm furavam a placa de 21 mm.' }] },
    colas: { l: [
      [2, 'Fundo', 'Aba', 'p440', { x: [50, 110] }], [2, 'Fundo', 'Divisória', 'p440', { x: [50, 110] }],
      [3, 'Topo', 'Fundo', 'p440', { y: [40, 90] }], [3, 'Topo', 'Aba', 'p440', { z: [25, 40] }], [3, 'Topo', 'Divisória', 'p440', { z: [35, 80] }], [3, 'Topo', 'Pega', 'p440', {}]] },
    retalhos: { l: [
      [2, 'Divisória', 'Frente', 'p450', { z: (a, b, de, para, par) => de.x < para.x && de.x > 5 ? reparte(vizinha(par, para), b, 25, 70) : reparte(a, b, 30, 120) }],
      [3, 'Fundo', 'Divisória', 'p450', { y: [40, 140] }], [3, 'Fundo', 'Frente', 'p450', { x: [60, 160] }],
      [4, 'Costas', 'Divisória', 'p316', { z: [40, 150] }], [4, 'Costas', 'Fundo', 'p316', { x: [45, 130] }]] },
    estacao: { l: [[2, 'Mesa', 'Encosto', 'p450', { x: [60, 190] }], [3, 'Base', 'Apoio', 'p450', { y: [50, 180] }], [3, 'Mesa', 'Apoio', 'p450', { y: [85, 400] }]] },
    caixa: { l: [
      [2, 'Aba', 'Fundo', 'p440', { x: [50, 110] }], [3, 'Topo', 'Aba', 'p440', { z: [25, 80] }], [3, 'Topo', 'Fundo', 'p440', { y: [45, 100] }], [4, 'Topo', 'Pega', 'p440', {}]] },
  };
  /* Altura da frente da caixa à esquerda, que já tapa a divisória quando a seguinte é aparafusada */
  function vizinha(par, para) { const al = [.45, .7, 1].map(f => Math.round(par.H * f)), i = para.nome.includes('médios') ? 0 : 1; return 18 + Math.round(al[i] * .6); }

  const memo = new WeakMap();
  /* Lista de parafusos: p = ponto da cabeça, n = normal para fora, de e para = índices das caixas */
  function parafusos(t, par) {
    const f = FIX[t.id]; if (!f) return []; const ch = JSON.stringify(par), m = memo.get(t) || {}; if (m.ch === ch) return m.l;
    const cx = P.montar(t, par).caixas, l = [];
    f.l.forEach(([passo, de, para, art, pos, op = {}]) => cx.forEach((a, i) => { if (a.nome.startsWith(de)) cx.forEach((b, j) => {
      if (i === j || !b.nome.startsWith(para) || op.se && !op.se(a, b, par)) return;
      for (let e = 0; e < 3; e++) {
        const k = K[e], lado = perto(a[k] + a['d' + k], b[k]) ? -1 : perto(a[k], b[k] + b['d' + k]) ? 1 : 0; if (!lado) continue;
        const o = K.filter(q => q !== k), r = o.map(q => [Math.max(a[q], b[q]), Math.min(a[q] + a['d' + q], b[q] + b['d' + q])]); if (r.some(([p, q]) => q - p < 3)) continue;
        let pts; if (pos.diag) pts = [[r[0][0] + pos.diag, r[1][1] - pos.diag], [r[0][1] - pos.diag, r[1][0] + pos.diag]];
        else if (pos.pts) pts = pos.pts(par).map(p => [r[0][0] + p[0], r[1][0] + p[1]]);
        else { const [U, V] = o.map((q, n) => { const s = pos[q]; return typeof s === 'function' ? s(...r[n], a, b, par) : s ? reparte(...r[n], ...s) : [(r[n][0] + r[n][1]) / 2]; }); pts = U.flatMap(u => V.map(v => [u, v])); }
        const n = [0, 0, 0]; n[e] = lado; for (const [u, v] of pts) { const p = [0, 0, 0]; p[e] = lado > 0 ? a[k] + a['d' + k] : a[k]; p[K.indexOf(o[0])] = u; p[K.indexOf(o[1])] = v; l.push({ passo, art, d: DIM[art][0], L: DIM[art][1], p, n, de: i, para: j, atravessa: a['d' + k], cola: !!op.cola }); }
        break;
      }
    }); }));
    memo.set(t, { ch, l }); return l;
  }
  const contar = (t, par) => { const c = {}; parafusos(t, par).forEach(s => c[s.art] = (c[s.art] || 0) + 1); (FIX[t.id].extra || []).forEach(x => c[x.art] = (c[x.art] || 0) + x.q); return c; };
  for (const t of P.lista) if (FIX[t.id]) { const antes = t.hw; t.hw = par => [...Object.entries(contar(t, par)).sort((a, b) => b[0].localeCompare(a[0])).map(([a, q]) => P.ferragem(a, q)), ...antes(par)]; }

  /* Plano de furação: cada face furada, vista de fora. u cresce para a direita do papel e v para cima */
  const VIS = { '0+': ['do lado direito', 1, -1, 2, 1, 'cima', 'trás'], '0-': ['do lado esquerdo', 1, 1, 2, 1, 'cima', 'frente'], '1+': ['de frente', 0, 1, 2, 1, 'cima', 'direita'], '1-': ['de trás', 0, -1, 2, 1, 'cima', 'esquerda'], '2+': ['de cima', 0, 1, 1, -1, 'trás', 'direita'], '2-': ['de baixo', 0, 1, 1, 1, 'frente', 'direita'] };
  function planos(t, par) {
    const l = parafusos(t, par), cx = P.montar(t, par).caixas, g = new Map(), sai = [];
    for (const s of l) { const e = s.n.findIndex(v => v), c = [s.passo, s.de, e + (s.n[e] > 0 ? '+' : '-'), s.art].join('|'); g.has(c) ? g.get(c).push(s) : g.set(c, [s]); }
    for (const [c, q] of g) {
      const [passo, de, f, art] = c.split('|'), a = cx[de], [vista, eu, su, ev, sv, cima, direita] = VIS[f], e = +f[0];
      const pu = v => su > 0 ? v - a[K[eu]] : a[K[eu]] + a['d' + K[eu]] - v, pv = v => sv > 0 ? v - a[K[ev]] : a[K[ev]] + a['d' + K[ev]] - v, w = a['d' + K[eu]], h = a['d' + K[ev]];
      const cont = a.pol && a.eixo === K[e] ? a.pol.map(p => { const o = K.filter(k => k !== a.eixo); return [pu(a[K[eu]] + p[o.indexOf(K[eu])]), pv(a[K[ev]] + p[o.indexOf(K[ev])])]; }) : [[0, 0], [w, 0], [w, h], [0, h]];
      const rec = [...new Set(q.map(s => s.para))].map(j => { const b = cx[j], x = [pu(b[K[eu]]), pu(b[K[eu]] + b['d' + K[eu]])].sort((m, n) => m - n), y = [pv(b[K[ev]]), pv(b[K[ev]] + b['d' + K[ev]])].sort((m, n) => m - n); return { nome: b.nome, x: x.map(v => Math.min(w, Math.max(0, v))), y: y.map(v => Math.min(h, Math.max(0, v))) }; });
      const pt = q.map(s => [pu(s.p[eu]), pv(s.p[ev])]), ass = (fu, fv) => pt.map(([u, v]) => [Math.round((fu ? w - u : u) * 2), Math.round((fv ? h - v : v) * 2)].join()).sort().join(';') + `|${Math.round(w)}|${Math.round(h)}`, ch = [passo, a.nome, art].join('|');
      const ig = sai.find(x => x.ch === ch && [0, 1, 2, 3].some(k => ass(k & 1, k & 2) === x.ass)); if (ig) { ig.q++; if (ig.ass !== ass(0, 0)) ig.esp = true; continue; }
      sai.push({ ch, ass: ass(0, 0), passo: +passo, i: a.i, nome: a.nome, mat: a.mat, art, d: q[0].d, L: q[0].L, atravessa: q[0].atravessa, vista, cima, direita, w, h, cont, rec, pt, q: 1 });
    }
    return sai.sort((a, b) => a.passo - b.passo || a.i - b.i);
  }
  return { FIX, BROCA, parafusos, planos };
})();
if (typeof module !== 'undefined') module.exports = Fixacoes;

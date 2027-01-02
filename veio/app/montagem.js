/* Instruções de montagem ilustradas.
   SEQ liga os passos escritos às peças que entram em cada figura. Formato: figuras separadas por ";", cada uma com
   "<índice do passo> [~][=][sub:]<peça> + <peça>". A peça é o nome, ou o início dele, seguido de um filtro facultativo:
   <x >x <z >z (metade menor ou maior nesse eixo) ou #a, #a-b (ordem de criação). "sub:" monta um conjunto à parte e "*sub" junta-o.
   "-y", "+y"... a seguir ao passo impõe o lado por onde a peça entra.
   "=" desenha sem afastar as peças e "~" monta sem figura (conjuntos repetidos). */
const Montagem = (() => {
  const P = typeof module !== 'undefined' ? require('./projetos.js') : Projetos;
  const MESA = '1 Perna + Travessa curta; 2 Travessa longa; ';
  const SEQ = {
    estante: '3 Ilharga<x + Base e topo + Prateleira; 3 Ilharga; 4 Costas',
    armario: '1 Ilharga<x + Base e topo + Prateleira; 1 Ilharga; 2 Costas; 4 Porta',
    secretaria: '2 Travessa traseira + Travessa frontal + Ilharga; 4 Tampo',
    cabeceira: '1 Base e divisória + Ilharga; 2 Tampo; 2 Costas; 3 g:Lado da gaveta + Topo da gaveta; 3 g:Fundo da gaveta; 4 *g; 5 Frente da gaveta',
    centro: MESA + '4 Ripa da prateleira; 5 Tampo',
    jantar: '0 g:Tampo; 2 Travessa curta + Travessa longa; 3 Perna; 4 Apoio do tampo; 5 *g',
    tamborete: MESA + '4 Assento', consola: MESA + '4 Tampo',
    bancoentrada: '1 Base + Ilharga; 1 Rodapé; 2 Divisória; 3 Assento; 4 Costas',
    bengaleiro: '2 g:Prateleira dos sapatos + Lado do banco; 2 g:Assento; 3 Painel de costas + *g; 4 Esquadro; 4 Prateleira de cima; 5 Régua dos cabides',
    espelho: '1 Aro de trás, ao alto + Aro de trás, deitado; 1 Moldura ao alto + Moldura deitada; 3 Prateleira; 3 Esquadro',
    candeeiro: '0 Base; 1 Poste; 2 Braço; 2 Escora; 3 Travessa da mesinha + Pé da mesinha; 4 Tampo da mesinha',
    discos: '2 Ilharga e divisória#1 + Prateleira; 2 Ilharga e divisória; 3 Base e topo; 3 Costas; 4 Porta',
    tv: '2 Base e topo<z + Pé; 3 g:Prateleira + Ilharga e divisória#1-2; 3 *g; 3 Ilharga e divisória; 3 Base e topo; 4 Costas; 5 Porta',
    toalheiro: '3 Montante<x + Varão; 3 Montante',
    cabeceirasusp: '1 Travessa de fixação + Ilharga; 2 Base e topo; 3 Divisória',
    especiarias: '1 Lado<x + Prateleira e topo; 1 Lado; 2 Resguardo; 2 -y Régua de fixação',
    velas: '1 Bloco; 3 Base', vaso: '0 Fundo hexagonal; 3 Ripa',
    poltronacorda: '1 Perna + Travessa lateral; 1 Braço; 2 Calço; 3 Travessa do assento; 4 Esticador; 5 g:Travessa das costas + Montante das costas; 5 *g',
    relogio: '0 Tábua do meio + Tábua de canto; 2 Travessa de trás',
    tear: '1 Pé + Montante; 2 Escora; 3 Travessa dos fios; 5 g:Régua + Naveta',
    galo: '0 Travessa de baixo + Tábua; 2 Peça do jogo', torre: '2 =Bloco#0-11; 5 =Bloco',
    chaves: '1 Costas + Prateleira; 2 Esquadro',
    passaros: '3 Lado<z + Frente e costas<z; 3 Lado + Frente e costas; 3 Lado de cima + Costas de cima + Frente de cima; 4 -z Fundo; 5 Tábua do telhado; 7 Régua de fixação',
    tabua: '2 Ripa',
    engraxar: ({ n, a }) => { const k = n > 1 ? 1 : 0; return (k ? '1 Tábua do lado + Reforço de canto; 2 Tábua do topo; ' : '1 Tábua do topo + Tábua do lado; ') + `${2 + k} Tábua do fundo; ${3 + k} Divisória; ${4 + k} g:Tábua da tampa + Travessa da tampa; ${a ? `${5 + k} g:Calço do apoio; ${5 + k} g:Apoio do pé; ` : ''}${6 + k + a} *g`; },
    banco: '1 Travessa curta + Travessa longa; 2 Perna; 2 Apoio intermédio; 4 Régua do assento',
    mesajardim: '1 Travessa curta + Travessa longa; 2 Perna; 2 Apoio intermédio; 4 Régua do tampo',
    poltrona: '1 Travessa lateral + Travessa do assento; 2 Perna traseira + Perna da frente; 3 Régua do assento; 4 Régua das costas; 5 Braço',
    horta: '1 Prumo de canto + Régua curta; 2 Régua longa; 3 Apoio do fundo; 3 Régua do fundo',
    arrumo: '2 Prumo + Apoio da prateleira; 3 Régua de costas; 4 Régua lateral; 4 Régua da prateleira; 5 Topo',
    lenha: '2 Pilar + Viga do piso; 3 Barrote do piso; 4 Régua do piso + Régua do piso, curta; 5 Viga da frente + Viga de trás; 6 Régua de trás + Régua lateral; 7 Régua da divisória; 8 Apoio da prateleira; 8 Régua da prateleira; 9 Caibro; 10 Ripa do telhado',
    bancada: '1 Travessa curta + Travessa longa; 2 Perna; 4 Prateleira; 5 Tampo#1; 6 Tampo',
    painel: '1 Painel + Fundo da caixa + Prateleira estreita; 2 Topo da caixa; 2 Frente da caixa',
    aparafusadoras: '2 g:Montante + Aba de suspensão; 2 g:Prateleira; 3 Ilharga<x + Base e topo; 3 *g; 3 Ilharga; 3 -y Travessa de fixação; 4 Costas; 5 Porta',
    grampos: '2 Prumo + Régua',
    retalhosmovel: '1 Fundo + Calço; 2 g:Costas + Frente + Lateral; 3 g:Divisória; 3 *g',
    chapas: '1 Fundo + Calço; 2 g:Topo fechado + Divisória; 3 *g',
    cleat: '2 Régua de parede#0; 3 Régua de parede; 4 g:Costas do suporte + Régua do suporte; 5 g:Esquadro + Prateleira; 5 g:Porta-ferramentas; 6 *g',
    gaveteiro: '2 Ilharga e divisória + Guia; 3 Base e topo; 3 Costas; 4 g:Lado da gaveta#0-1 + Topo da gaveta#0-1; 5 g:Fundo da gaveta#0; 6 g:Frente da gaveta#0; 6 ~h:Lado da gaveta + Topo da gaveta + Fundo da gaveta + Frente da gaveta; 6 *g + *h',
    lixas: '2 Prateleira + Separador; 3 Ilharga; 4 Costas',
    mesamovel: '1 Travessa curta + Travessa longa; 2 Perna; 3 Apoio do tampo; 3 Prateleira; 4 Calço do rodízio; 5 Tampo',
    cavaletes: '1 g:Pé#0-1 + Travessa superior#0 + Travessa inferior#0; 2 ~h:Pé#0-1 + Travessa superior#0 + Travessa inferior#0; 2 ~i:Pé#0-1 + Travessa superior#0 + Travessa inferior#0; 2 ~j:Pé + Travessa superior + Travessa inferior; 3 +y *h + *g + *j + *i',
    teto: '2 g:Travessa de carga + Montante; 4 Barrote de teto; 5 *g',
    fresas: '3 Ilharga<x + Base e topo + Prateleira; 3 Ilharga; 3 -y Travessa de fixação; 4 Costas; 5 Porta',
    braco: '1 Montante + Braço; 2 Escora; 3 Placa de parede',
    colas: '2 Fundo + Aba + Divisória central; 3 Topo<x + Pega; 3 Topo; 4 Separador',
    retalhos: '2 g:Divisória, pequenos + Frente, pequenos; 2 g:Divisória, médios + Frente, médios; 2 g:Divisória, compridos + Frente, compridos; 3 Fundo + *g; 4 Costas, pequenos + Costas, médios + Costas, compridos',
    estacao: '2 g:Mesa lateral + Encosto; 3 Base + Apoio; 3 *g',
    caixa: '2 Fundo + Aba; 3 Topo; 4 Pega',
    casinha: '1 Parede de trás + Lado da porta + Prumo; 2 Parede lateral; 2 Verga; 3 Ripa do teto',
    torrinha: ({ b }) => '2 Pilar#0-3 + Prumo + Reforço + Viga do piso; 3 Barrote do piso; 3 Tábua da areia; 4 Régua do piso + Régua do piso, curta; 5 Montante da parede + Montante da parede de trás; 5 Frechal; 6 Tábua de trás + Tábua do lado; 6 Tábua da guarda + Testeira; 7 g:Caibro#0-1 + Tirante#0; 7 ~h:Caibro#0-1 + Tirante#0; 7 ~i:Caibro + Tirante; 7 *g + *h + *i; 8 Tábua do telhado; 9 e:Montante da escada + Degrau; 9 +y *e' + (b ? '; 10 Pilar do baloiço; 10 c:Perna do cavalete + Chapuz do cavalete + Travessa do cavalete; 10 *c; 10 Viga do baloiço' : ''),
    arvore: '2 Base + Prumo; 3 Ripa', lanterna: '2 Base e tampa<z + Coluna; 2 Base e tampa',
    prenda: '2 Topo + Lado; 3 Tábua do fundo; 5 g:Tábua da tampa + Travessa da tampa; 6 *g',
  };
  /* Posição dos parafusos. Por projeto, uma lista de pormenores:
     { passo, titulo, txt, desenhos, parafusos?, mostra? }
     parafusos: { art, L, p: ponto da cabeça, n: normal para fora, de: caixa atravessada, para: caixa que recebe }, em coordenadas do projeto.
     mostra: peças a desenhar em perspetiva com os parafusos marcados.
     desenhos: { nome, w, h, formas: [pontos, material, tracejado?], cabecas, perfis: [cabeça, ponta, d], eixos, cotas: ['h'|'v', a, b, posição, texto?] }, em mm reais à escala 1:1. */
  const FUROS = {
    cavaletes(par, caixas) {
      const s = Math.sin(Math.PI / 12), c = Math.cos(Math.PI / 12), W = par.W, parafusos = [];
      const pes = caixas.map((b, i) => i).filter(i => caixas[i].i === 0), trs = caixas.map((b, i) => i).filter(i => caixas[i].i > 0);
      trs.forEach(j => {
        const q = Math.floor(j / 4), t = caixas[j], meus = pes.filter(i => Math.floor(i / 4) === q), k = q % 2 ? -1 : 1;
        /* Aresta de cima da face de fora da travessa: o canto mais alto do perfil */
        const [cy, cz] = t.pol.reduce((a, b) => b[1] > a[1] ? b : a), y = t.y + cy, z = t.z + cz;
        for (const x of [72, 92, W - 92, W - 72]) { const v = x === 72 || x === W - 72 ? 12 : 32; parafusos.push({ art: 'p450', d: 4, L: 50, p: [x, y + k * v * s, z - v * c], n: [0, k * c, s], de: j, para: meus.find(i => x > caixas[i].x && x < caixas[i].x + 44) }); }
      });
      /* Perfil do topo, aberto: a = distância à face de dentro do pé, l = distância ao longo do pé */
      const P2 = (k, a, l) => [91 + k * (l * s + a * c), 9 + l * c - a * s], pe = k => [P2(k, 0, 5), P2(k, 5, 5 * s / c), P2(k, 44, 44 * s / c), P2(k, 44, 78), P2(k, 0, 78)], tr = k => [P2(k, 44, 19), P2(k, 71, 19), P2(k, 71, 63), P2(k, 44, 63)];
      return [
        { passo: 2, titulo: 'Posição dos parafusos nos cruzamentos', parafusos, mostra: [0, 1, 2, 3],
          txt: ['As 8 travessas furam-se todas da mesma maneira: 4 furos cada, 2 por ponta. Na outra ponta, o desenho é em espelho. Faz a primeira, confirma e usa-a como molde.', 'Marca a aresta de cima antes de furar. Para furar o pé, marca 50 mm na broca com fita e fura até aí, a contar da face da travessa.'],
          desenhos: [
            { nome: 'Ponta esquerda da travessa, vista de fora', w: 112, h: 62, formas: [[[[60, 1], [104, 1], [104, 60], [60, 60]], 'P44'], [[[0, 8.2], [112, 8.2], [112, 52.2], [0, 52.2]], 'R27'], [[[60, 8.2], [104, 8.2], [104, 52.2], [60, 52.2]], null, true]],
              cabecas: [[72, 20.2], [92, 40.2]], cotas: [['h', 0, 72, 66], ['h', 72, 92, 66], ['h', 0, 60, 72], ['h', 60, 104, 72], ['v', 8.2, 20.2, 116], ['v', 20.2, 40.2, 116], ['v', 40.2, 52.2, 116]] },
            { nome: 'Corte pelo cruzamento', w: 52, h: 71, formas: [[[[4, 27], [48, 27], [48, 71], [4, 71]], 'P44'], [[[0, 0], [52, 0], [52, 27], [0, 27]], 'R27']],
              perfis: [[[16, 0], [16, 50], 4], [[36, 0], [36, 50], 4]], cotas: [['v', 0, 27, 55], ['v', 27, 50, 55], ['v', 50, 71, 55]] }] },
        { passo: 3, titulo: 'Posição das dobradiças', parafusos: [],
          txt: ['Uma dobradiça por par de pés, 4 no total, centrada nos 44 mm do pé. O eixo fica no chanfro, abaixo do topo.', 'Usa a própria dobradiça como molde: marca pelos furos dela e abre com broca de 2 mm, a 15 mm de fundo. Os furos do desenho são indicativos.', 'O eixo não pode ter mais de 44 mm de comprimento, a largura do pé. Confirma antes de comprar.'],
          desenhos: [{ nome: 'Topo do cavalete aberto, visto de lado', w: 182, h: 86, formas: [[pe(-1), 'P44'], [pe(1), 'P44'], [tr(-1), 'R27'], [tr(1), 'R27']],
            perfis: [-1, 1].flatMap(k => [[P2(k, 71, 31), P2(k, 21, 31), 4], [P2(k, 71, 51), P2(k, 21, 51), 4], [P2(k, 0, 14), P2(k, 19, 14), 3], [P2(k, 0, 25), P2(k, 19, 25), 3]]),
            chapas: [-1, 1].map(k => [[91, 13], P2(k, 0, 5), P2(k, 0, 31)]), eixos: [[91, 12.5, 2.5]], cotas: [] }] },
      ];
    },
  };
  const furos = (t, par) => FUROS[t.id] ? FUROS[t.id](par, P.gerar(t, par).caixas) : [];
  const K = ['x', 'y', 'z'], E = .05, EIXOS = [[0, 0, 1], [0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, -1, 0], [0, 0, -1]];
  const esc = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mais = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
  const mover = (c, d) => ({ ...c, x: c.x + d[0], y: c.y + d[1], z: c.z + d[2] });
  const passa = (f, d) => f.some(q => q.ab - Math.max(0, esc(d, q.n)) >= -E || q.ba + Math.min(0, esc(d, q.n)) >= -E);
  const limites = cx => K.map(k => [Math.min(...cx.map(c => c[k])), Math.max(...cx.map(c => c[k] + c['d' + k]))]);

  function escolher(caixas, usado, txt) {
    const [, nome, filtro = ''] = txt.match(/^(.*?)\s*([<>][xyz]|#\d+(?:-\d+)?)?$/), livres = caixas.map((c, i) => i).filter(i => !usado.has(i)), exato = caixas.some(c => c.nome === nome);
    let l = livres.filter(i => exato ? caixas[i].nome === nome : caixas[i].nome.startsWith(nome));
    if (filtro[0] === '#') { const [a, b = a] = filtro.slice(1).split('-').map(Number); l = l.slice(a, b + 1); }
    else if (filtro && l.length) { const k = filtro[1], m = i => caixas[i][k] + caixas[i]['d' + k] / 2, v = l.map(m), meio = (Math.min(...v) + Math.max(...v)) / 2; l = l.filter(i => filtro[0] === '<' ? m(i) < meio : m(i) >= meio); }
    return l;
  }

  /* Direção por onde cada bloco (peça ou conjunto) entra sem bater no que já está montado */
  function afastar(caixas, blocos, postas, tam, lado) {
    const des = new Map(), dir = [], presas = [];
    for (const bl of blocos) {
      const antes = [...postas, ...des.keys()], pares = []; for (const i of bl) for (const j of antes) pares.push({ j, f: P.folgas(caixas[i], caixas[j]) });
      /* Folga de contacto: o maior afastamento entre todos os eixos. Encosta se for menor que 4 mm */
      const toca = pares.map(p => { let m = { g: -1e9 }; for (const q of p.f) { if (q.ab > m.g + 1e-6) m = { g: q.ab, n: q.n.map(v => -v) }; if (q.ba > m.g + 1e-6) m = { g: q.ba, n: q.n }; } return { ...p, ...m }; }).filter(p => p.g < 4);
      if (!toca.length && (bl.length === 1 || !antes.length)) { bl.forEach(i => des.set(i, [0, 0, 0])); dir.push(null); continue; }
      const cand = lado ? [lado] : [...EIXOS]; if (!lado) toca.forEach(p => { if (!cand.some(d => esc(d, p.n) > .999)) cand.push(p.n); });
      const nota = d => toca.reduce((s, p) => s + Math.max(0, esc(d, p.n)) * (esc(d, p.n) > .999 ? 1 : .4), 0) / (toca.length || 1);
      const ord = cand.map((d, i) => ({ d, n: nota(d) - i * .001 })).sort((a, b) => b.n - a.n);
      let r = null; for (const k of [1, .6, .35, .2, .1]) { const q = ord.find(c => pares.every(p => passa(p.f, c.d.map(v => v * tam * k)))); if (q) { r = { d: q.d, t: tam * k }; break; } }
      if (!r) { presas.push(bl); r = { d: ord[0].d, t: 0 }; }
      let v = r.d.map(x => x * r.t); const grupo = toca.filter(p => des.has(p.j));
      /* Se tudo o que toca já vai afastado, acompanha-o; se algo está parado, só se desvia do que tem à frente */
      if (grupo.length && !toca.some(p => !des.has(p.j) || Math.hypot(...des.get(p.j)) < 1)) v = mais(v, grupo.map(p => des.get(p.j)).sort((a, b) => esc(b, b) - esc(a, a))[0]);
      else { const e = Math.max(0, ...grupo.filter(p => esc(r.d, p.n) > .7).map(p => esc(des.get(p.j), r.d))); v = mais(v, r.d, e); }
      bl.forEach(i => des.set(i, v)); dir.push(r.d);
    }
    const m = Math.max(0, ...[...des.values()].map(v => Math.hypot(...v))), lim = tam * 2.6; if (m > lim) des.forEach((v, i) => des.set(i, v.map(x => x * lim / m)));
    return { des, dir, presas };
  }

  function figuras(t, par) {
    const { caixas } = P.gerar(t, par), usado = new Set(), subs = { '': new Set() }, figs = [], presas = [], vazias = [];
    const txt = typeof SEQ[t.id] === 'function' ? SEQ[t.id](par) : SEQ[t.id], tam = (() => { const l = limites(caixas).map(([a, b]) => b - a); return .2 * Math.max(...l); })();
    for (const parte of txt.split(';')) {
      const [, passo, lado, mudo, junto, sub = '', resto] = parte.trim().match(/^(\d+) (?:([+-][xyz]) )?(~?)(=?)(?:([a-z]):)?(.*)$/), blocos = [];
      for (const s of resto.split(' + ')) {
        if (s[0] === '*') { const g = subs[s[1]]; if (g?.size) blocos.push([...g]); delete subs[s[1]]; continue; }
        const l = escolher(caixas, usado, s.trim()); if (!l.length) vazias.push(s); l.forEach(i => { usado.add(i); blocos.push([i]); });
      }
      const base = subs[sub] ||= new Set(); if (!blocos.length) continue;
      const todas = [...base, ...blocos.flat()], ls = limites(todas.map(i => caixas[i])).map(([a, b]) => b - a), r = afastar(caixas, blocos, base, sub ? Math.min(tam, .3 * Math.max(...ls)) : tam, lado && K.map(k => k === lado[1] ? +(lado[0] + 1) : 0)); presas.push(...r.presas.map(b => caixas[b[0]].nome));
      if (!mudo) figs.push({ passo: +passo, sub, novas: blocos.flat(), blocos, base: [...base], des: junto ? new Map() : r.des, dir: r.dir, caixas });
      blocos.flat().forEach(i => base.add(i));
    }
    return { figs, caixas, presas, vazias, porUsar: caixas.filter((_, i) => !usado.has(i)).map(c => c.nome), soltos: Object.keys(subs).filter(s => s && subs[s].size) };
  }

  /* Roda o conjunto 180° para mostrar as peças que entram por trás ou por baixo */
  const espelhar = (c, ks) => { const r = { ...c }; for (const k of ks) { r[k] = -(c[k] + c['d' + k]); if (c.pol && c.eixo !== k) { const u = K.filter(a => a !== c.eixo).indexOf(k); r.pol = r.pol.map(p => p.map((v, i) => i === u ? c['d' + k] - v : v)); } } return r; };
  const VISTA = { frente: [], tras: ['x', 'y'], baixo: ['y', 'z'] };
  function vistaDe(f) {
    let t = 0, b = 0, n = 0; f.blocos.forEach((_, i) => { const d = f.dir[i]; if (!d) return; n++; if (d[1] < -.6) t++; else if (d[1] > .6) t--; if (d[2] < -.6) b++; else if (d[2] > .6) b--; });
    if (!f.des.size || !n) return 'frente'; if (b > n / 3) return 'baixo'; if (t > n / 3) return 'tras';
    const x = f.dir.filter(d => d && Math.abs(d[0]) > .6), y = f.dir.filter(d => d && d[1] > .6).length; return x.length > n / 2 && !y && x.every(d => d[0] < 0) ? 'tras' : 'frente';
  }
  const iso = p => [(p[0] - p[1]) * .866, (p[0] + p[1]) * .5 - p[2]];
  function cena(f) {
    const vista = vistaDe(f), ks = VISTA[vista], gira = v => v.map((x, i) => ks.includes(K[i]) ? -x : x), nova = new Set(f.novas);
    const cx = [...f.base, ...f.novas].map(i => ({ ...espelhar(mover(f.caixas[i], f.des.get(i) || [0, 0, 0]), ks), id: i })), polis = [], rot = {};
    for (const c of P.ordenar(cx)) {
      let maior = 0; for (const { n: q, v } of P.faces(c)) { const s = q[0] + q[1] + q[2]; if (s < 1e-6) continue; const pts = v.map(iso), ar = Math.abs(pts.reduce((a, p, k) => { const r = pts[(k + 1) % pts.length]; return a + p[0] * r[1] - r[0] * p[1]; }, 0));
        polis.push({ pts, nova: nova.has(c.id), luz: Math.min(1, .64 * q[0] * q[0] + .84 * q[1] * q[1] + q[2] * q[2]), mat: c.mat }); if (ar > maior) { maior = ar; if (nova.has(c.id) && !(c.i in rot && rot[c.i].ar >= ar)) rot[c.i] = { ar, p: [0, 1].map(k => pts.reduce((a, p) => a + p[k], 0) / pts.length) }; } }
      for (const p of f.parafusos || []) if (p.de === c.id) { const n = gira(p.n); if (n[0] + n[1] + n[2] > 0) polis.push({ marca: true, pts: [iso(gira(mais(p.p, f.des.get(c.id) || [0, 0, 0])))] }); }
    }
    const vistas = new Set(), setas = []; f.blocos.forEach(bl => { const d = f.des.get(bl[0]); if (!d || Math.hypot(...d) < 1) return; const l = limites(bl.map(i => f.caixas[i])), de = iso(gira(mais(l.map(([a, b]) => (a + b) / 2), d))), v = iso(gira(d)), m = Math.hypot(...v); if (m < 1) return; const ch = bl.length > 1 ? 'g' + bl[0] : f.caixas[bl[0]].nome + v.map(x => Math.sign(Math.round(x))); if (f.blocos.length > 8 && vistas.has(ch)) return; vistas.add(ch); setas.push([de, [de[0] - v[0] * .85, de[1] - v[1] * .85]]); });
    return { vista, polis, rot, setas };
  }

  /* Vista ortogonal: u e v são os eixos do papel, n o eixo de observação */
  const ORTO = { frente: { u: 0, v: 2, n: [0, 1, 0], sobe: true }, lado: { u: 1, v: 2, n: [-1, 0, 0], sobe: true }, cima: { u: 0, v: 1, n: [0, 0, 1], sobe: false } };
  function orto(caixas, q) { const o = ORTO[q], perto = c => { const i = o.n.findIndex(v => v), a = c[K[i]], b = a + c['d' + K[i]]; return o.n[i] > 0 ? b : -a; }; return [...caixas].sort((a, b) => perto(a) - perto(b)).flatMap(c => P.faces(c).filter(f => esc(f.n, o.n) > 1e-6).map(f => ({ mat: c.mat, pts: f.v.map(p => [p[o.u], o.sobe ? -p[o.v] : p[o.v]]) }))); }

  /* Operações de cada passo, lidas do próprio texto. Ignora frases de proibição e a palavra "cola" como nome */
  const ICONES = [['Cortar', /\bcorta(-|\b)|serrote/i], ['Medir e marcar', /\bmede\b|\bmarca\b/i], ['Furar', /\bfura(-|\b)|furo prévio|escarei|(abre|faz)[^.]* furos?\b/i], ['Colar', /\bcola\b|\bcolad[ao]/i], ['Aparafusar', /aparafus|(com|põe|por) [^.]*parafusos?\b/i], ['Esquadria e nível', /diagonais|(confere|mantêm) a esquadria|a esquadro\b|\bnivela\b|(confere o|\bao) prumo/i], ['Lixar', /\blixa(-|\b)|boleia|quebra [^.]*arestas|arredonda/i], ['Acabamento', /verniz|óleo|demãos|\bpinta\b|acabamento|velatura/i], ['Fixar à parede', /(fixa|prende|encosta|nivela)[^.]*(à|na) parede(?! de trás)/i], ['Deixar secar', /secar|curar/i]];
  const icones = s => { const l = s.match(/[^.:]+[.:]?/g).filter(x => !/^\s*(Não|Nunca|Sem)(\s|$)/i.test(x)).join(' ').replace(/\b(a|na|da) cola\b/gi, '').replace(/O verniz faria[^.]*/, ''); return ICONES.filter(i => i[1].test(l)).map(i => i[0]).slice(0, 5); };

  /* Documento A4. `D` é o construtor jsPDF */
  function pdf(D, t, par, letra) {
    const d = new D({ unit: 'mm', format: 'a4', compress: true }), g = P.gerar(t, par), F = figuras(t, par), passos = P.passos(t, par), FU = furos(t, par), FX = typeof Fixacoes !== 'undefined' ? Fixacoes : require('./fixacoes.js'), PF = FX.parafusos(t, par), PL = FX.planos(t, par), L = limites(g.caixas), dim = L.map(([a, b]) => Math.round(b - a)), nr = v => String(Math.round(v * 10) / 10).replace('.', ',');
    const T = s => String(s).replace(/Ø/g, 'diam. '), AZUL = [29, 79, 145]; let y = 0;
    const tx = (s, x, yy, tam = 10, neg, op) => { d.setFont('helvetica', neg ? 'bold' : 'normal'); d.setFontSize(tam); d.text(Array.isArray(s) ? s : T(s), x, yy, op); }, parte = (s, w, tam, neg) => { d.setFont('helvetica', neg ? 'bold' : 'normal'); d.setFontSize(tam); return d.splitTextToSize(T(s), w); };
    const cor = (c, f) => [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * f));
    const poli = (pts, e, ox, oy) => { const q = pts.map(p => [ox + p[0] * e, oy + p[1] * e]); d.lines([...q.slice(1), q[0]].map((p, i) => [p[0] - q[i][0], p[1] - q[i][1]]), q[0][0], q[0][1], [1, 1], 'FD', true); };
    const bola = (x, yy, s, r = 2.5) => { d.setFillColor(...AZUL); d.setDrawColor(255); d.setLineWidth(.25); d.circle(x, yy, r, 'FD'); d.setTextColor(255); tx(s, x, yy + r * .42, r * 3.1, true, { align: 'center' }); d.setTextColor(30); };
    const seta = ([a, b], e, ox, oy) => { const p = [ox + a[0] * e, oy + a[1] * e], q = [ox + b[0] * e, oy + b[1] * e], m = Math.hypot(q[0] - p[0], q[1] - p[1]); if (m < 2.5) return; const u = [(q[0] - p[0]) / m, (q[1] - p[1]) / m]; for (const [w, c] of [[1.3, [255, 255, 255]], [.55, AZUL]]) { d.setDrawColor(...c); d.setLineWidth(w); d.line(...p, q[0] - u[0] * 1.8, q[1] - u[1] * 1.8); } d.setFillColor(...AZUL); d.triangle(...q, q[0] - u[0] * 2.6 - u[1] * 1.2, q[1] - u[1] * 2.6 + u[0] * 1.2, q[0] - u[0] * 2.6 + u[1] * 1.2, q[1] - u[1] * 2.6 - u[0] * 1.2, 'F'); };
    const VERM = [190, 30, 30], cabeca = (x, yy, r) => { d.setFillColor(255); d.setDrawColor(...VERM); d.setLineWidth(.35); d.circle(x, yy, r, 'FD'); d.line(x - r * .6, yy, x + r * .6, yy); d.line(x, yy - r * .6, x, yy + r * .6); };
    const pormenor = (q, x, yy) => {
      tx(q.nome, x, yy - 3, 9, true); const at = p => [x + p[0], yy + p[1]]; d.setLineJoin('round');
      for (const [pts, mat, tra] of q.formas) { const a = pts.map(at); if (tra) { d.setDrawColor(70, 50, 35); d.setLineWidth(.2); d.setLineDashPattern([1.5, 1], 0); a.forEach((p, i) => d.line(...p, ...a[(i + 1) % a.length])); d.setLineDashPattern([], 0); } else { d.setFillColor(...cor(P.MAT[mat].cor, 1)); d.setDrawColor(70, 50, 35); d.setLineWidth(.25); poli(pts, 1, x, yy); } }
      (q.chapas || []).forEach(l => { d.setDrawColor(...AZUL); d.setLineWidth(1); l.slice(1).forEach((p, i) => d.line(...at(l[i]), ...at(p))); });
      (q.perfis || []).forEach(([a, b, di]) => { const m = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / m, (b[1] - a[1]) / m], n = [-u[1], u[0]], pt = (l, t) => at([a[0] + u[0] * l + n[0] * t, a[1] + u[1] * l + n[1] * t]); d.setDrawColor(...VERM); d.setFillColor(...VERM); d.setLineWidth(.2); d.triangle(...pt(0, di), ...pt(0, -di), ...pt(di, 0), 'F'); d.setLineWidth(di * .4); d.line(...pt(1, 0), ...pt(m - 2, 0)); d.triangle(...pt(m - 3, di * .2), ...pt(m - 3, -di * .2), ...pt(m, 0), 'F'); d.setLineWidth(.2); for (let l = m * .4; l < m - 2; l += 1.6) d.line(...pt(l, di / 2), ...pt(l + .8, -di / 2)); });
      (q.eixos || []).forEach(([a, b, r]) => { d.setFillColor(255); d.setDrawColor(...AZUL); d.setLineWidth(.5); d.circle(x + a, yy + b, r, 'FD'); });
      (q.cabecas || []).forEach(p => cabeca(...at(p), 3.5));
      d.setDrawColor(...AZUL); d.setTextColor(...AZUL); d.setLineWidth(.2);
      for (const [e, a, b, c] of q.cotas) { const h = e === 'h', p = v => h ? [x + v, yy + c] : [x + c, yy + v]; d.line(...p(a), ...p(b)); for (const v of [a, b]) { const [i, j] = p(v); d.line(i - .9, j + .9, i + .9, j - .9); } const [i, j] = p((a + b) / 2); h ? tx(nr(b - a), i, j - .9, 8, true, { align: 'center' }) : tx(nr(b - a), i + 1.4, j + 1, 8, true); }
      d.setTextColor(30);
    };
    const cabe = (pts, x, yy, w, h, max = 1e9) => { const X = pts.map(p => p[0]), Y = pts.map(p => p[1]), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), f = Math.max(...Y), e = Math.min(w / (b - a), h / (f - c), max); return [e, x + (w - (a + b) * e) / 2, yy + (h - (c + f) * e) / 2]; };
    const quadro = (ce, x, yy, w, h, todas) => {
      const [e, ox, oy] = cabe([...ce.polis.flatMap(p => p.pts), ...ce.setas.flat()], x + 3, yy + 3, w - 6, h - 6); d.setLineJoin('round');
      const rm = ce.polis.filter(p => p.marca).length > 30 ? .7 : 1;
      for (const p of ce.polis) { if (p.marca) { cabeca(ox + p.pts[0][0] * e, oy + p.pts[0][1] * e, rm); continue; } const n = p.nova || todas; d.setFillColor(...(n ? cor(P.MAT[p.mat].cor, p.luz) : [245, 244, 242].map(v => Math.round(v * (.55 + .45 * p.luz))))); d.setDrawColor(...(n ? [60, 40, 25] : [150, 148, 145])); d.setLineWidth(n ? .28 : .15); poli(p.pts, e, ox, oy); }
      ce.setas.forEach(s => seta(s, e, ox, oy)); const pos = Object.entries(ce.rot).map(([i, r]) => ({ i: +i, x: ox + r.p[0] * e, y: oy + r.p[1] * e }));
      for (let k = 0; k < 30; k++) pos.forEach((a, i) => pos.slice(i + 1).forEach(b => { let u = a.x - b.x, v = a.y - b.y, m = Math.hypot(u, v); if (m >= 5.4) return; if (m < .01) { u = 1; v = 0; m = 1; } const s = (5.5 - Math.min(m, 5.4)) / 2; a.x += u / m * s; a.y += v / m * s; b.x -= u / m * s; b.y -= v / m * s; }));
      pos.forEach(p => bola(Math.min(x + w - 3, Math.max(x + 3, p.x)), Math.min(yy + h - 3, Math.max(yy + 3, p.y)), letra(p.i)));
    };
    const cab = s => { d.setTextColor(30); tx(t.nome, 14, 14, 9, true); tx(s, 196, 14, 9, false, { align: 'right' }); d.setDrawColor(...AZUL); d.setLineWidth(.5); d.line(14, 16.5, 196, 16.5); y = 24; };
    const titulo = s => { tx(s, 14, y, 13, true); y += 6; };

    /* Folha 1: vistas ortogonais à escala */
    cab('Desenho'); y = 26; tx(t.nome, 14, y, 19, true); y += 7; const de = parte(t.desc, 182, 10); tx(de, 14, y); y += de.length * 4.6 + 1; tx(`Largura ${dim[0]}, profundidade ${dim[1]}, altura ${dim[2]}. Cotas em mm.`, 14, y, 10, true); y += 4;
    const nota = t.nota?.(par), notas = nota ? parte(nota.txt + (nota.mau ? ' Reduz a largura ou acrescenta um apoio a meio.' : ''), 182, 9) : [], alt = 276 - y - notas.length * 4.2 - 6, ESC = [1, 2, 2.5, 5, 7.5, 10, 12.5, 15, 20, 25, 30, 40, 50], M = 24, V = 14;
    const den = ESC.find(s => dim[0] / s + dim[1] / s <= 182 - 2 * M && dim[2] / s + dim[1] / s <= alt - 2 * V - 14) || 60, w1 = dim[0] / den, h1 = dim[2] / den, p1 = dim[1] / den;
    const seg = (a, b, c, e) => d.line(a, b, c, e), niveis = (k, pecas) => [...new Set(pecas.flatMap(c => [c[K[k]] - L[k][0], c[K[k]] + c['d' + K[k]] - L[k][0]]).map(v => Math.round(v * 10) / 10))].sort((a, b) => a - b);
    const espalha = (v, min) => { const p = [...v]; for (let n = 0; n < 200; n++) { let ok = true; for (let i = 1; i < p.length; i++) { const f = min - (p[i] - p[i - 1]); if (f > .01) { p[i] += f / 2; p[i - 1] -= f / 2; ok = false; } } if (ok) break; } return p; };
    const vista = (q, x, yy, w, h, nome) => {
      const o = ORTO[q], ox = x - L[o.u][0] / den, oy = o.sobe ? yy + h + L[o.v][0] / den : yy - L[o.v][0] / den; d.setDrawColor(70, 50, 35); d.setLineWidth(.18); for (const p of orto(g.caixas, q)) { d.setFillColor(...cor(P.MAT[p.mat].cor, 1)); poli(p.pts, 1 / den, ox, oy); }
      tx(nome, x + w / 2, yy - 2.5, 9, true, { align: 'center' }); d.setDrawColor(...AZUL); d.setTextColor(...AZUL); d.setLineWidth(.15);
      /* Níveis acumulados a partir da origem, como numa planta; se não couberem, só a cota total */
      const nu = niveis(o.u, g.caixas), nv = niveis(o.v, g.caixas), cu = nu.length * 2.9 <= w + 10 ? nu : [0, dim[o.u]], cv = nv.length * 2.9 <= h + 8 ? nv : [0, dim[o.v]];
      const pu = espalha(cu.map(v => x + v / den), 2.9); cu.forEach((v, i) => { const a = x + v / den; seg(a, yy + h + 1, a, yy + h + 2); seg(a, yy + h + 2, pu[i], yy + h + 4); tx(nr(v), pu[i] + .9, yy + h + 11.5, 6.5, v === dim[o.u], { angle: 90 }); });
      const pv = espalha(cv.map(v => o.sobe ? -v / den : v / den).sort((a, b) => a - b), 2.9); [...cv].sort((a, b) => o.sobe ? b - a : a - b).forEach((v, i) => { const b0 = o.sobe ? yy + h : yy, a = b0 + (o.sobe ? -v : v) / den; seg(x + w + 1, a, x + w + 2, a); seg(x + w + 2, a, x + w + 4, b0 + pv[i]); tx(nr(v), x + w + 4.5, b0 + pv[i] + .8, 6.5, v === dim[o.v]); });
      d.setTextColor(30);
    };
    y += 8; const x0 = 16, x2 = x0 + w1 + M; vista('frente', x0, y, w1, h1, 'Frente'); vista('lado', x2, y, p1, h1, 'Lado esquerdo'); const y2 = y + h1 + V + 9; vista('cima', x0, y2, w1, p1, 'Planta');
    const tudo = { figs: 0, base: [], novas: g.caixas.map((_, i) => i), blocos: [], dir: [], des: new Map(), caixas: g.caixas }, inteira = { ...cena(tudo), rot: {} }, hp = y + alt - 8 - y2; if (182 - w1 - M > 40 && hp > 30) { tx('Perspetiva', x2 + (196 - x2) / 2, y2 - 2.5, 9, true, { align: 'center' }); quadro(inteira, x2, y2, 196 - x2, Math.min(hp, 90), true); }
    tx(`Escala 1:${nr(den)} em A4, impresso a 100%. Os números são distâncias à esquerda, ao fundo das costas ou ao chão.`, 14, 277 - notas.length * 4.2, 8); if (notas.length) tx(notas, 14, 282 - notas.length * 4.2, 9);

    /* Folha 2: vista explodida, peças, ferragens */
    d.addPage(); cab('Peças e materiais'); titulo('Vista explodida'); const ex = P.explodir(g.caixas, .35), ce = cena({ ...tudo, caixas: ex }); quadro(ce, 14, y - 2, 182, 104, true); y += 108;
    const linha = (h = 5) => { if (y + h > 282) { d.addPage(); cab('Peças e materiais'); } }; titulo('Peças, com a medida de corte');
    g.pecas.forEach((p, i) => { linha(5.6); bola(17, y - 1.2, letra(i), 2.2); tx(`${p.q} ×`, 22, y); tx(p.nome, 32, y, 10, true); tx(`${nr(p.L)} × ${nr(p.W)} × ${nr(P.MAT[p.mat].T)}`, 98, y); tx(parte(P.MAT[p.mat].nome, 58, 9)[0], 138, y, 9); y += 5.6; });
    y += 5; linha(20); titulo('Ferragens e consumíveis'); t.hw(par).forEach(f => { const a = P.artigo(f.art, f.q); linha(); tx(`${a.q} ${a.un === 'un' ? '×' : a.un}`, 14, y); tx(a.nome, 32, y); y += 5; });
    y += 5; linha(20); titulo('Ferramentas'); const fe = parte(t.ferr.map(f => P.FERR[f]).join(', ') + '. Óculos, proteção auditiva e máscara de pó em todos os cortes.', 182, 10); linha(fe.length * 4.6); tx(fe, 14, y); y += fe.length * 4.6;

    /* Passos */
    const ICO = { 'Cortar': (x, v) => { d.line(x + 1, v + 5, x + 7, v + 2); for (let i = 0; i < 4; i++) d.line(x + 1.5 + i * 1.5, v + 4.8 - i * .75, x + 2.2 + i * 1.5, v + 5.6 - i * .75); }, 'Medir e marcar': (x, v) => { d.rect(x + 1, v + 2.7, 6, 2.6); for (let i = 1; i < 6; i++) d.line(x + 1 + i, v + 2.7, x + 1 + i, v + (i % 2 ? 3.6 : 4.2)); }, 'Furar': (x, v) => { d.line(x + 4, v + 1, x + 4, v + 5.4); d.line(x + 3, v + 2, x + 5, v + 2.8); d.line(x + 3, v + 3.4, x + 5, v + 4.2); d.line(x + 1, v + 6.5, x + 3.2, v + 6.5); d.line(x + 4.8, v + 6.5, x + 7, v + 6.5); }, 'Colar': (x, v) => { d.triangle(x + 4, v + 1.2, x + 2.4, v + 4.6, x + 5.6, v + 4.6, 'F'); d.circle(x + 4, v + 4.9, 1.7, 'F'); }, 'Aparafusar': (x, v) => { d.line(x + 2.3, v + 1.4, x + 5.7, v + 1.4); d.line(x + 2.3, v + 1.4, x + 4, v + 2.8); d.line(x + 5.7, v + 1.4, x + 4, v + 2.8); d.line(x + 4, v + 2.8, x + 4, v + 6.8); for (let i = 0; i < 3; i++) d.line(x + 3, v + 3.9 + i, x + 5, v + 3.4 + i); }, 'Esquadria e nível': (x, v) => { d.rect(x + 1.2, v + 1.8, 5.6, 4.4); d.line(x + 1.2, v + 1.8, x + 6.8, v + 6.2); d.line(x + 6.8, v + 1.8, x + 1.2, v + 6.2); }, 'Lixar': (x, v) => { d.rect(x + 1.5, v + 3, 5, 2, 'F'); d.line(x + 1, v + 6.2, x + 7, v + 6.2); }, 'Acabamento': (x, v) => { d.line(x + 4, v + 1, x + 4, v + 3.6); d.rect(x + 2.2, v + 3.6, 3.6, 1, 'F'); for (let i = 0; i < 4; i++) d.line(x + 2.5 + i, v + 4.6, x + 2.5 + i, v + 6.8); }, 'Fixar à parede': (x, v) => { d.rect(x + 1.2, v + 1, 1.3, 6, 'F'); d.line(x + 2.5, v + 4, x + 6.5, v + 4); d.line(x + 6.5, v + 3, x + 6.5, v + 5); }, 'Deixar secar': (x, v) => { d.circle(x + 4, v + 4, 2.9); d.line(x + 4, v + 4, x + 4, v + 2.1); d.line(x + 4, v + 4, x + 5.4, v + 4.6); } };
    d.addPage(); cab('Montagem'); titulo('Montagem passo a passo'); tx('Cada figura mostra a cores as peças que entram e a cinzento as que já estão montadas. As peças aparecem com a forma final.', 14, y - 1, 9); y += 4; if (PL.length) { tx('Os círculos vermelhos são parafusos, só dos lados à vista. As cotas estão nos planos de furação, no fim.', 14, y - 1, 9); y += 4; }
    if (PF.length) F.figs.forEach(f => { const n = new Set(f.novas), b = new Set(f.base); f.parafusos = PF.filter(s => s.passo === f.passo && (n.has(s.de) && (n.has(s.para) || b.has(s.para)) || b.has(s.de) && n.has(s.para))); });
    const nomeV = { tras: 'Vista de trás', baixo: 'Vista de baixo' }, filas = [];
    passos.forEach((s, i) => { const fs = F.figs.filter(f => f.passo === i), po = FU.filter(p => p.passo === i); if (!fs.length) po.filter(p => p.mostra).forEach(p => fs.push({ passo: i, novas: p.mostra, base: [], blocos: [], dir: [], des: new Map(), caixas: g.caixas, parafusos: p.parafusos })); filas.push({ i, s, f: fs[0], n: fs.length, k: 0 }); fs.slice(1).forEach((f, k) => filas.push({ i, s: '', f, n: fs.length, k: k + 1 })); po.forEach(p => filas.push({ po: p })); });
    for (const q of filas) {
      if (q.po) {
        const p = q.po, tl = p.txt.map(s => parte(s, 180, 9)), hd = Math.max(...p.desenhos.map(f => Math.max(f.h, ...f.cotas.filter(c => c[0] === 'h').map(c => c[3])))), alt = tl.reduce((a, l) => a + l.length * 4.1 + 2, 0), h = 24 + hd + alt; if (y + h > 284) { d.addPage(); cab('Montagem'); }
        d.setDrawColor(215); d.setLineWidth(.2); d.line(14, y, 196, y); tx(p.titulo, 14, y + 6, 10.5, true); tx('Escala 1:1 em A4, impresso a 100%. Cotas em mm.', 196, y + 6, 8, false, { align: 'right' });
        let x = 14; for (const f of p.desenhos) { pormenor(f, x, y + 17); x += f.w + 10; } let v = y + 17 + hd + 7; tl.forEach(l => { tx(l, 14, v, 9); v += l.length * 4.1 + 2; }); y += h + 2; continue;
      }
      const li = q.s ? parte(q.s, q.f ? 58 : 168, 10) : [], ic = q.s ? icones(q.s) : [], pe = {}; if (q.f) q.f.novas.forEach(i => { const c = q.f.caixas[i].i; pe[c] = (pe[c] || 0) + 1; }); const lp = Object.entries(pe), nomes = lp.map(([i, n]) => parte(`${n} × ${g.pecas[i].nome}`, 50, 9)), hp2 = nomes.reduce((a, n) => a + n.length * 4 + 1.6, 0);
      const hi = ic.length ? (q.f ? Math.ceil(ic.length / 2) * 9 : 10) : 0, ht = 7 + li.length * 4.6 + hi + (q.f ? hp2 + 4 : 0), h = q.f ? Math.max(76, ht) : ht; if (y + h > 284) { d.addPage(); cab('Montagem'); }
      d.setDrawColor(215); d.setLineWidth(.2); d.line(14, y, 196, y); let v = y + 7; bola(18, y + 6, String(q.i + 1), 3.4); if (q.n > 1) tx(`Figura ${q.k + 1} de ${q.n}`, 26, v, 8.5, true); if (q.n > 1) v += 5; if (li.length) { tx(li, 26, v); v += li.length * 4.6; } 
      ic.forEach((n, k) => { const x = q.f ? 26 + (k % 2) * 32 : 26 + k * 34, yy = q.f ? v - 2 + Math.floor(k / 2) * 9 : v - 2; d.setDrawColor(...AZUL); d.setFillColor(...AZUL); d.setLineWidth(.35); ICO[n](x, yy); tx(n, x + 9, yy + 5, 7.5); }); v += hi;
      if (q.f) { v += 2; lp.forEach(([i], k) => { bola(28, v - 1.1, letra(+i), 2.1); tx(nomes[k], 32, v, 9); v += nomes[k].length * 4 + 1.6; }); const c = cena(q.f); quadro(c, 90, y + 2, 106, h - 4); if (c.vista !== 'frente') { d.setTextColor(...AZUL); tx(nomeV[c.vista], 196, y + 5, 8.5, true, { align: 'right' }); d.setTextColor(30); } if (q.f.sub) tx('Conjunto montado à parte', 90, y + 5, 8.5, true); }
      y += h + 2;
    }
    /* Planos de furação: uma face por desenho, com cotas acumuladas a partir do canto de baixo, à esquerda */
    if (PL.length) {
      d.addPage(); cab('Planos de furação'); titulo('Planos de furação');
      const intro = parte('Cada desenho mostra a face por onde entra o parafuso, vista de fora. As cotas contam-se a partir da esquerda e de baixo do desenho. O tracejado é a peça que fica por trás. Fura a peça da frente com a broca do diâmetro do parafuso e escareia; na de trás, usa a broca indicada.', 182, 9); tx(intro, 14, y - 1, 9); y += intro.length * 4.1 + 3;
      const ex = (FX.FIX[t.id].extra || []).map(e => e.txt); if (t.hw(par).some(f => f.art === 'buchas')) ex.push('Fixação à parede: depende da parede e da bucha.');
      if (ex.length) { tx('O que não está marcado', 14, y, 9, true); y += 4.3; ex.forEach(s => { const l = parte(s, 182, 9); tx(l, 14, y, 9); y += l.length * 4.1 + .6; }); y += 1.5; }
      const ESCP = [1, 2, 2.5, 5, 7.5, 10, 12.5, 15, 20, 25], unico = l => [...new Set(l.map(v => Math.round(v * 2) / 2))].sort((a, b) => a - b).filter((v, i, a) => !i || v - a[i - 1] > 1);
      const blocos = PL.map(p => {
        const nu = unico(p.pt.map(q => q[0])), nv = unico(p.pt.map(q => q[1])), eu = [0, ...nu, Math.round(p.w)], ev = [0, ...nv, Math.round(p.h)];
        const den = ESCP.find(s => p.w / s <= 148 && p.h / s <= 105) || 30, dm = p.w / den > 62 && p.h / den < 62 ? den : ESCP.find(s => s >= den && p.w / s <= 62 && p.h / s <= 75 && eu.length * 2.9 <= p.w / s + 14 && ev.length * 2.9 <= p.h / s + 12) || den, w = p.w / dm, h = p.h / dm, meia = w <= 62, lar = meia ? 88 : 182;
        const nome = parte(`Passo ${p.passo + 1}: ${p.nome}`, lar - 8, 10, true), art = P.ferragem(p.art, 1).nome, rec = [...new Set(p.rec.map(r => r.nome))].join(', ');
        const txt = [`${p.q > 1 ? p.q + ' peças iguais' + (p.esp ? ', algumas em espelho' : '') + ', ' + p.pt.length + ' furos em cada' : p.pt.length + (p.pt.length > 1 ? ' furos' : ' furo')}. ${art}.`, `Entra em: ${rec}. Atravessa ${nr(p.atravessa)} mm e entra ${nr(p.L - p.atravessa)}. Broca na peça de trás: ${nr(FX.BROCA[p.d])} mm.`, `Vista ${p.vista}, com ${p.cima} em cima e ${p.direita} à direita. Escala 1:${nr(dm)}.`].map(s => parte(s, lar - 2, 8));
        return { ...p, eu, ev, den: dm, dw: w, dh: h, meia, lar, nome, txt, alt: 4 + nome.length * 4.4 + txt.reduce((a, l) => a + l.length * 3.6, 0) + 5 + h + 17 };
      });
      const desenha = (p, x, yy) => {
        let v = yy + 5; bola(x + 2.5, v - 1.2, letra(p.i), 2.3); tx(p.nome, x + 7, v, 10, true); v += p.nome.length * 4.4; p.txt.forEach(l => { tx(l, x, v, 8); v += l.length * 3.6; }); v += 3;
        const X = u => x + 2 + u / p.den, Y = h => v + p.dh - h / p.den, h0 = v + p.dh; d.setLineJoin('round'); d.setFillColor(...cor(P.MAT[p.mat].cor, 1)); d.setDrawColor(70, 50, 35); d.setLineWidth(.25); poli(p.cont.map(q => [q[0] / p.den, -q[1] / p.den]), 1, x + 2, h0);
        d.setDrawColor(120, 95, 70); d.setLineWidth(.15); d.setLineDashPattern([1, .8], 0); p.rec.forEach(r => d.rect(X(r.x[0]), Y(r.y[1]), (r.x[1] - r.x[0]) / p.den, (r.y[1] - r.y[0]) / p.den)); d.setLineDashPattern([], 0);
        const raio = Math.max(.8, Math.min(1.6, p.d / p.den)); p.pt.forEach(q => cabeca(X(q[0]), Y(q[1]), raio)); d.setDrawColor(...AZUL); d.setTextColor(...AZUL); d.setLineWidth(.15);
        const pu = espalha(p.eu.map(X), 2.9), pv = espalha(p.ev.map(Y).reverse(), 2.9).reverse(), x1 = X(p.w);
        p.eu.forEach((c, i) => { d.line(X(c), h0 + 1, X(c), h0 + 2); d.line(X(c), h0 + 2, pu[i], h0 + 4); tx(nr(c), pu[i] + .9, h0 + 11, 6.5, !i || i === p.eu.length - 1, { angle: 90 }); });
        p.ev.forEach((c, i) => { d.line(x1 + 1, Y(c), x1 + 2, Y(c)); d.line(x1 + 2, Y(c), x1 + 4, pv[i]); tx(nr(c), x1 + 4.5, pv[i] + .8, 6.5, !i || i === p.ev.length - 1); }); d.setTextColor(30);
      };
      /* Dois desenhos lado a lado quando ambos cabem em meia folha */
      for (let i = 0; i < blocos.length; i++) { const a = blocos[i], b = a.meia && blocos[i + 1]?.meia ? blocos[++i] : null, h = Math.max(a.alt, b ? b.alt : 0); if (y + h > 284) { d.addPage(); cab('Planos de furação'); } d.setDrawColor(215); d.setLineWidth(.2); d.line(14, y, 196, y); desenha(a, 14, y); if (b) desenha(b, 108, y); y += h; }
    }
    /* O resultado já está na folha 1; aqui só se houver espaço, para não gastar uma folha */
    if (!PL.length && 284 - y >= 55) { d.setDrawColor(215); d.setLineWidth(.2); d.line(14, y, 196, y); y += 7; titulo('Resultado final'); quadro(inteira, 50, y - 4, 110, Math.min(284 - y, 84), true); }
    const n = d.getNumberOfPages(); for (let i = 1; i <= n; i++) { d.setPage(i); d.setTextColor(110); tx('Veio carpintaria. Projeto não ensaiado: confirma as medidas antes de cortar.', 14, 291, 8); tx(`${i} de ${n}`, 196, 291, 8, false, { align: 'right' }); }
    return d.output('arraybuffer');
  }
  return { SEQ, FUROS, furos, figuras, cena, icones, pdf };
})();
if (typeof module !== 'undefined') module.exports = Montagem;

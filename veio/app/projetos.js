/* Projetos originais. Cada um descreve caixas 3D (x largura, y profundidade, z altura, mm);
   a lista de peças é extraída dessas caixas, por isso desenho e medidas nunca divergem.
   Preços: exemplos para arrancar, a confirmar pelo utilizador. */
const Projetos = (() => {
  const MAT = {
    CP18: { nome: 'Contraplacado bétula 18 mm', tipo: 'painel', L: 2500, W: 1250, T: 18, trim: 5, preco: 75, cor: '#e8c489' },
    CP12: { nome: 'Contraplacado bétula 12 mm', tipo: 'painel', L: 2500, W: 1250, T: 12, trim: 5, preco: 52, cor: '#e8c489' },
    CP5: { nome: 'Contraplacado 5 mm', tipo: 'painel', L: 2500, W: 1250, T: 5, trim: 5, preco: 24, cor: '#c99a5b' },
    B90: { nome: 'Barrote pinho 90 × 90', tipo: 'barra', L: 3000, W: 90, T: 90, trim: 0, preco: 22, cor: '#dca566' },
    B45: { nome: 'Barrote pinho 90 × 45', tipo: 'barra', L: 3000, W: 90, T: 45, trim: 0, preco: 9.5, cor: '#cf9250' },
    P70: { nome: 'Prumo pinho tratado 70 × 70', tipo: 'barra', L: 2400, W: 70, T: 70, trim: 0, preco: 13, cor: '#b98a4e' },
    R95: { nome: 'Régua pinho tratado 95 × 28', tipo: 'barra', L: 2400, W: 95, T: 28, trim: 0, preco: 7, cor: '#d8a765' },
    T145: { nome: 'Tábua pinho tratado 145 × 28', tipo: 'barra', L: 3000, W: 145, T: 28, trim: 0, preco: 13.5, cor: '#d8a765' },
    P45: { nome: 'Prumo pinho tratado 45 × 45', tipo: 'barra', L: 2400, W: 45, T: 45, trim: 0, preco: 5, cor: '#b98a4e' },
    F40: { nome: 'Ripa faia aplainada 40 × 30', tipo: 'barra', L: 2000, W: 40, T: 30, trim: 0, preco: 12, cor: '#e0ab7c' },
    V28: { nome: 'Varão faia Ø28', tipo: 'barra', L: 2000, W: 28, T: 28, trim: 0, preco: 8, cor: '#c98d5a' },
  };
  const FERR = { serra: 'Serra circular ou de calha', esquadria: 'Serra de esquadria', tico: 'Serra tico-tico', berbequim: 'Berbequim / aparafusadora', lixadora: 'Lixadora', grampos: 'Grampos', tupia: 'Tupia', plaina: 'Plaina' };
  const h = (nome, q, un, preco) => ({ nome, q, un, preco });
  const lista = [
    { id: 'estante', nome: 'Estante aberta', nivel: 1, horas: 6, onde: 'Interior', ferr: ['serra', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Caixa em contraplacado com prateleiras e costas que travam o conjunto.',
      par: [['W', 'Largura', 800, 400, 1200], ['H', 'Altura', 1200, 500, 2200], ['D', 'Profundidade', 280, 180, 400], ['n', 'Prateleiras', 3, 1, 6]],
      build({ W, H, D, n }, b) {
        b('Costas', 'CP5', 0, 0, 0, W, 5, H, 'z');
        b('Ilharga', 'CP18', 0, 5, 0, 18, D, H, 'z'); b('Ilharga', 'CP18', W - 18, 5, 0, 18, D, H, 'z');
        b('Base e topo', 'CP18', 18, 5, 0, W - 36, D, 18, 'x'); b('Base e topo', 'CP18', 18, 5, H - 18, W - 36, D, 18, 'x');
        const v = (H - 36 - n * 18) / (n + 1);
        for (let i = 1; i <= n; i++) b('Prateleira', 'CP18', 18, 5, 18 + i * v + (i - 1) * 18, W - 36, D, 18, 'x');
      },
      hw: ({ n }) => [h('Parafusos 4 × 50 mm', (n + 2) * 6, 'un', .06), h('Parafusos 3 × 16 mm (costas)', 24, 'un', .03), h('Cola branca D3', 1, 'frasco', 6), h('Verniz ou óleo, 0,75 L', 1, 'lata', 18), h('Fixação à parede em L', 2, 'un', 1.5)],
      nota: ({ W, D }) => { const v = W - 36, f = Motor.flecha(v, D, 18, 30); return { txt: `Prateleira com vão de ${v} mm e 30 kg/m: flecha estimada de ${f.toFixed(1).replace('.', ',')} mm, para um limite de ${(v / 300).toFixed(1).replace('.', ',')} mm (L/300). Admite apoio simples, E = 6000 MPa e não conta a fluência.`, mau: f > v / 300 }; },
      passos: ['Corta as peças pelo plano de corte e marca cada uma com a sua letra.', 'Marca nas duas ilhargas, encostadas uma à outra, a posição de todas as prateleiras. Assim ficam iguais.', 'Fura as ilhargas com broca de 4 mm e escareia por fora.', 'Cola e aparafusa base, topo e prateleiras a uma ilharga. Fecha com a outra e aperta com grampos.', 'Mede as duas diagonais. Quando forem iguais, fixa as costas, que mantêm a esquadria.', 'Lixa com grão 120 e depois 180, limpa o pó e aplica duas demãos de acabamento.', 'Fixa a estante à parede pelo topo, com bucha adequada ao suporte. Evita que tombe.'] },
    { id: 'secretaria', nome: 'Secretária de painel', nivel: 1, horas: 5, onde: 'Interior', ferr: ['serra', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Tampo, duas ilhargas e duas travessas. Sai quase toda de um só painel.',
      par: [['W', 'Largura', 1200, 900, 1500], ['D', 'Profundidade', 600, 450, 750], ['H', 'Altura', 740, 650, 780]],
      build({ W, D, H }, b) {
        b('Tampo', 'CP18', 0, 0, H - 18, W, D, 18, 'x');
        b('Ilharga', 'CP18', 40, 20, 0, 18, D - 40, H - 18, 'z'); b('Ilharga', 'CP18', W - 58, 20, 0, 18, D - 40, H - 18, 'z');
        b('Travessa traseira', 'CP18', 58, 60, H - 318, W - 116, 18, 300, 'x'); b('Travessa frontal', 'CP18', 58, D - 78, H - 78, W - 116, 18, 60, 'x');
      },
      hw: () => [h('Parafusos 4 × 50 mm', 20, 'un', .06), h('Esquadros metálicos 40 mm', 6, 'un', .8), h('Cola branca D3', 1, 'frasco', 6), h('Pés niveladores', 4, 'un', 1.2), h('Verniz ou óleo, 0,75 L', 1, 'lata', 18)],
      passos: ['Corta as peças. Deixa o fio do tampo ao longo da largura.', 'Marca nas ilhargas a posição das travessas: a traseira a 40 mm da aresta, a frontal a 40 mm da frente.', 'Cola e aparafusa as travessas entre as ilhargas, sobre uma superfície plana.', 'Confere as diagonais vistas de trás e deixa a cola secar com grampos.', 'Assenta o tampo com 40 mm de balanço de cada lado e fixa-o por baixo com os esquadros.', 'Boleia as arestas do tampo com lixa de grão 120, lixa tudo a 180 e aplica o acabamento.'] },
    { id: 'cabeceira', nome: 'Mesa de cabeceira', nivel: 3, horas: 9, onde: 'Interior', ferr: ['serra', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Uma gaveta sobre corrediças e um nicho aberto por baixo.',
      par: [['W', 'Largura', 450, 350, 650], ['D', 'Profundidade', 400, 330, 500], ['H', 'Altura', 520, 420, 650]],
      build({ W, D, H }, b) {
        const dc = D - 5, wi = W - 36, len = Math.floor((dc - 28) / 50) * 50, z0 = H - 18 - 150, bw = wi - 26, y0 = D - 18 - len;
        b('Costas', 'CP5', 0, 0, 0, W, 5, H, 'z'); b('Tampo', 'CP18', 0, 5, H - 18, W, dc, 18, 'x');
        b('Ilharga', 'CP18', 0, 5, 0, 18, dc, H - 18, 'z'); b('Ilharga', 'CP18', W - 18, 5, 0, 18, dc, H - 18, 'z');
        b('Base e divisória', 'CP18', 18, 5, 60, wi, dc, 18, 'x'); b('Base e divisória', 'CP18', 18, 5, z0 - 18, wi, dc, 18, 'x');
        b('Frente da gaveta', 'CP18', 20, D - 18, z0 + 2, wi - 4, 18, 146, 'x');
        b('Fundo da gaveta', 'CP5', 31, y0, z0 + 15, bw, len, 5, 'y');
        b('Lado da gaveta', 'CP18', 31, y0, z0 + 20, 18, len, 100, 'y'); b('Lado da gaveta', 'CP18', 31 + bw - 18, y0, z0 + 20, 18, len, 100, 'y');
        b('Topo da gaveta', 'CP18', 49, y0, z0 + 20, bw - 36, 18, 100, 'x'); b('Topo da gaveta', 'CP18', 49, D - 36, z0 + 20, bw - 36, 18, 100, 'x');
      },
      hw: ({ D }) => [h(`Corrediças ${Math.floor((D - 33) / 50) * 50} mm, 12,7 mm de folga`, 1, 'par', 9), h('Puxador', 1, 'un', 4), h('Parafusos 4 × 40 mm', 32, 'un', .05), h('Parafusos 3 × 16 mm', 30, 'un', .03), h('Cola branca D3', 1, 'frasco', 6), h('Verniz ou óleo, 0,75 L', 1, 'lata', 18)],
      passos: ['Confirma a folga das corrediças que compraste. O desenho conta com 13 mm de cada lado.', 'Corta o corpo e monta ilhargas, base e divisória com cola e parafusos.', 'Fixa o tampo e, com as diagonais iguais, as costas.', 'Monta a caixa da gaveta e aparafusa o fundo por baixo. Mede a largura real antes de seguir.', 'Aparafusa as corrediças ao corpo e à gaveta, niveladas e recuadas 18 mm da frente.', 'Coloca a frente com 2 mm de folga em toda a volta, usando calços, e aparafusa-a por dentro.', 'Lixa, aplica o acabamento e monta o puxador no fim.'] },
    { id: 'caixa', nome: 'Caixa de ferramentas', nivel: 1, horas: 2, onde: 'Oficina', ferr: ['tico', 'berbequim', 'lixadora'],
      desc: 'Cinco peças e um varão. Bom primeiro projeto.',
      par: [['L', 'Comprimento', 450, 300, 700], ['W', 'Largura', 220, 160, 300], ['h', 'Altura das abas', 130, 90, 180]],
      build({ L, W, h: a }, b) {
        const H = a + 120;
        b('Topo', 'CP12', 0, 0, 0, 12, W, H, 'z'); b('Topo', 'CP12', L - 12, 0, 0, 12, W, H, 'z');
        b('Aba', 'CP12', 12, 0, 0, L - 24, 12, a, 'x'); b('Aba', 'CP12', 12, W - 12, 0, L - 24, 12, a, 'x');
        b('Fundo', 'CP12', 12, 12, 0, L - 24, W - 24, 12, 'x'); b('Pega (varão)', 'V28', 12, W / 2 - 14, H - 55, L - 24, 28, 28, 'x');
      },
      hw: () => [h('Parafusos 3,5 × 35 mm', 22, 'un', .04), h('Cola branca D3', 1, 'frasco', 6)],
      passos: ['Corta as peças. Se quiseres, chanfra os cantos superiores dos topos com a tico-tico.', 'Marca o centro da pega nos dois topos ao mesmo tempo, para ficar nivelada.', 'Cola e aparafusa as abas ao fundo.', 'Junta os topos e aparafusa-os às abas e ao fundo.', 'Coloca o varão com cola e um parafuso por cada topo, com furo prévio para não rachar.', 'Quebra todas as arestas com lixa de grão 120.'] },
    { id: 'tabua', nome: 'Tábua de cozinha', nivel: 2, horas: 4, onde: 'Interior', ferr: ['esquadria', 'grampos', 'lixadora', 'plaina'],
      desc: 'Ripas de faia coladas lado a lado, com 10 mm a mais em cada ponta para acertar.',
      par: [['L', 'Comprimento final', 380, 250, 600], ['n', 'Ripas', 6, 4, 10]],
      build({ L, n }, b) { for (let i = 0; i < n; i++) b('Ripa (em bruto)', 'F40', 0, i * 40, 0, L + 20, 40, 30, 'x'); },
      hw: () => [h('Cola D4, própria para contacto alimentar', 1, 'frasco', 9), h('Óleo mineral alimentar', 1, 'frasco', 8), h('Pés de borracha', 4, 'un', .5)],
      passos: ['Corta as ripas e dispõe-nas com os anéis alternados, para reduzir o empeno.', 'Passa a plaina nas faces de colagem até não se ver luz entre elas.', 'Aplica cola em todas as juntas e aperta com grampos por cima e por baixo.', 'Raspa o excesso ao fim de 30 minutos e respeita o tempo de cura indicado na cola.', 'Aplaina as faces, corta as pontas à medida final e boleia as arestas.', 'Lixa até grão 220, humedece, deixa secar e volta a lixar.', 'Aplica óleo alimentar até a madeira deixar de absorver.'] },
    { id: 'bancada', nome: 'Bancada de oficina', nivel: 2, horas: 8, onde: 'Oficina', ferr: ['serra', 'esquadria', 'berbequim', 'grampos'],
      desc: 'Pernas de 90 × 90, tampo duplo de 36 mm e prateleira inferior.',
      par: [['W', 'Largura', 1500, 1000, 2400], ['D', 'Profundidade', 650, 500, 800], ['H', 'Altura', 900, 750, 1000]],
      build({ W, D, H }, b) {
        const t = H - 36;
        b('Tampo', 'CP18', 0, 0, H - 18, W, D, 18, 'x'); b('Tampo', 'CP18', 0, 0, t, W, D, 18, 'x');
        for (const x of [50, W - 140]) for (const y of [50, D - 140]) b('Perna', 'B90', x, y, 0, 90, 90, t, 'z');
        for (const z of [150, t - 90]) { for (const y of [50, D - 95]) b('Travessa longa', 'B45', 140, y, z, W - 280, 45, 90, 'x'); for (const x of [50, W - 95]) b('Travessa curta', 'B45', x, 140, z, 45, D - 280, 90, 'y'); }
        b('Prateleira', 'CP18', 140, 50, 240, W - 280, D - 100, 18, 'x');
      },
      hw: () => [h('Parafusos estruturais 6 × 120 mm', 32, 'un', .45), h('Parafusos 4,5 × 60 mm', 40, 'un', .08), h('Parafusos 4 × 30 mm (tampo)', 24, 'un', .05), h('Cola branca D3, 750 g', 1, 'frasco', 9)],
      passos: ['Corta pernas e travessas. Verifica se as quatro pernas têm exatamente a mesma altura.', 'Monta no chão as duas laterais: duas pernas e duas travessas curtas, faceadas por fora.', 'Fura previamente com 4 mm e aperta dois parafusos estruturais em cada ligação.', 'Une as laterais com as travessas longas e confere as diagonais em planta.', 'Pousa a prateleira sobre as travessas inferiores e aparafusa-a.', 'Cola as duas placas do tampo, aparafusa de baixo para cima e deixa curar com pesos.', 'Fixa o tampo às travessas superiores com 50 mm de balanço em toda a volta.'] },
    { id: 'banco', nome: 'Banco de jardim', nivel: 2, horas: 5, onde: 'Exterior', ferr: ['esquadria', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Assento de réguas com folga para a água escorrer.',
      par: [['W', 'Largura', 1200, 600, 1800], ['H', 'Altura', 450, 400, 500], ['n', 'Réguas do assento', 4, 3, 5]],
      build({ W, H, n }, b) {
        const D = n * 95 + (n - 1) * 6, t = H - 28;
        for (let i = 0; i < n; i++) b('Régua do assento', 'R95', 0, i * 101, t, W, 95, 28, 'x');
        for (const x of [50, W - 120]) for (const y of [20, D - 90]) b('Perna', 'P70', x, y, 0, 70, 70, t, 'z');
        for (const y of [20, D - 48]) b('Travessa longa', 'R95', 120, y, t - 95, W - 240, 28, 95, 'x');
        for (const x of [50, W - 78]) b('Travessa curta', 'R95', x, 90, t - 95, 28, D - 180, 95, 'y');
        const k = Math.max(1, Math.ceil((W - 100) / 600) - 1);
        for (let i = 1; i <= k; i++) b('Apoio central', 'R95', 120 + (W - 240) * i / (k + 1) - 14, 48, t - 95, 28, D - 96, 95, 'y');
      },
      hw: ({ n }) => [h('Parafusos inox A2 5 × 80 mm', 28, 'un', .22), h('Parafusos inox A2 4,5 × 50 mm', n * 6, 'un', .14), h('Óleo ou velatura de exterior, 0,75 L', 1, 'lata', 22)],
      passos: ['Corta as peças e trata todos os topos cortados com protetor. É por aí que a água entra.', 'Monta as duas laterais com pernas e travessas curtas.', 'Junta as travessas longas e depois os apoios centrais, faceados por cima.', 'Confere que o banco assenta sem oscilar e que as diagonais são iguais.', 'Aparafusa as réguas com calços de 6 mm entre elas e furo prévio junto às pontas.', 'Boleia as arestas do assento e aplica duas demãos de acabamento de exterior.'] },
    { id: 'horta', nome: 'Horta elevada', nivel: 1, horas: 4, onde: 'Exterior', ferr: ['esquadria', 'berbequim'],
      desc: 'Canteiro de tábuas com fundo ventilado e manta geotêxtil.',
      par: [['W', 'Comprimento', 1200, 600, 2400], ['D', 'Largura', 600, 400, 1000], ['r', 'Fiadas', 3, 2, 5]],
      build({ W, D, r }, b) {
        for (let i = 0; i < r; i++) { for (const y of [0, D - 28]) b('Tábua longa', 'T145', 0, y, i * 145, W, 28, 145, 'x'); for (const x of [0, W - 28]) b('Tábua curta', 'T145', x, 28, i * 145, 28, D - 56, 145, 'y'); }
        for (const x of [28, W - 73]) for (const y of [28, D - 73]) b('Prumo de canto', 'P45', x, y, 0, 45, 45, r * 145, 'z');
        for (const y of [28, D - 73]) b('Apoio do fundo', 'P45', 73, y, 0, W - 146, 45, 45, 'x');
        const e = W - 146, n = Math.floor((e + 8) / 153), g = n > 1 ? (e - n * 145) / (n - 1) : 0;
        for (let i = 0; i < n; i++) b('Tábua do fundo', 'T145', 73 + i * (145 + g), 28, 45, 145, D - 56, 28, 'y');
      },
      hw: ({ r, W, D }) => [h('Parafusos inox A2 5 × 60 mm', r * 16 + 30, 'un', .18), h('Manta geotêxtil', Math.ceil((W + 600) * (D + 600) / 1e5) / 10, 'm²', 1.8), h('Agrafos inox', 1, 'caixa', 4)],
      passos: ['Corta as tábuas e trata os topos. Confirma com o fornecedor que o tratamento é adequado a hortícolas.', 'Aparafusa as tábuas curtas a dois prumos de canto, começando pela fiada de baixo.', 'Une os dois lados com as tábuas longas, fiada a fiada.', 'Fixa os apoios do fundo por dentro e aparafusa neles as tábuas do fundo, com folga.', 'Forra com manta geotêxtil e agrafa-a abaixo do bordo.', 'Coloca o canteiro nivelado no sítio definitivo antes de encher. Cheio, não se move.'] },
  ];
  function gerar(t, par) {
    const caixas = [], pecas = [];
    t.build(par, (nome, mat, x, y, z, dx, dy, dz, fio) => {
      const m = MAT[mat], d = { x: dx, y: dy, z: dz }, L = d[fio], o = ['x', 'y', 'z'].filter(a => a !== fio), iT = o.findIndex(a => Math.abs(d[a] - m.T) < .01);
      const W = d[o[1 - iT]];
      let i = pecas.findIndex(p => p.nome === nome && p.mat === mat && Math.abs(p.L - L) < .01 && Math.abs(p.W - W) < .01);
      if (i < 0) i = pecas.push({ nome, mat, L, W, q: 0, roda: false }) - 1;
      pecas[i].q++; caixas.push({ nome, mat, x, y, z, dx, dy, dz, i, fio });
    });
    const mats = [...new Set(pecas.map(p => p.mat))].map(id => { const { cor, ...m } = MAT[id]; return { id, ...m, conf: false }; });
    return { caixas, pecas, mats, ferr: t.hw(par).map(f => ({ ...f, conf: false })) };
  }
  const base = t => Object.fromEntries(t.par.map(p => [p[0], p[2]]));
  return { MAT, FERR, lista, gerar, base, de: id => lista.find(t => t.id === id) };
})();
if (typeof module !== 'undefined') module.exports = Projetos;

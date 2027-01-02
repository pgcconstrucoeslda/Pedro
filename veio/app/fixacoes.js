/* Posição dos parafusos, calculada a partir dos contactos entre peças.
   FIX[id] = { l: ligações, extra: parafusos que dependem da ferragem comprada, notas }
   Cada ligação: [passo (base 0), peça atravessada, peça que recebe, artigo, posições, opções]. As peças identificam-se pelo início do nome.
   Posições, por eixo do projeto (x, y, z): [margem, afastamento máximo] reparte ao longo do contacto; uma função (a, b, de, para, par) devolve
   as coordenadas; sem indicação fica ao centro. "diag: 12" põe dois em diagonal a 12 mm das arestas; "pts" dá pontos [u, v] relativos ao contacto.
   Opções: se(de, para, par) filtra contactos; quando(par) liga a regra só nalgumas variantes; via: atravessa também a peça igual que está por fora; cola: a ligação vive da cola e o parafuso só aperta.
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
  const esqt = n => ({ q: n * 4, art: 'p316', txt: `Esquadros do tampo: ${n}, com 4 parafusos de 16 mm em cada um, para não furarem o tampo de 18 mm.` }), dobras = n => ({ q: n * 4, art: 'p316', txt: 'Dobradiças de caneco: 4 parafusos de 16 mm em cada uma, pelos furos da própria dobradiça.' });
  const ESQP = { q: 4, art: 'p316', txt: 'Esquadros da parede: 2 parafusos de 16 mm em cada um, no topo do móvel. O outro lado leva a bucha.' };
  /* Estrutura leve: as travessas longas ficam para dentro das pernas, por isso os dois grupos de parafusos têm acesso */
  const LEVE = [[1, 'Travessa curta', 'Perna', 'p450', { diag: 12 }], [2, 'Travessa curta', 'Travessa longa', 'p580', { z: a => [a + 14, a + 26] }]];
  /* Exterior: os parafusos horizontais ficam abaixo da ponta dos que prendem as réguas de cima */
  const baixo = (a, b) => [a + 20, b - 50], EXT = [[1, 'Travessa curta', 'Travessa longa', 'p560', { z: baixo }], [2, 'Travessa curta', 'Perna', 'p560', { y: (a, b, de, para, par) => para.y < 30 ? [a + 40, b - 15] : [a + 15, b - 40], z: baixo }], [2, 'Travessa longa', 'Apoio', 'p560', { z: baixo }, { quando: p => p.W > 732 }], [4, 'Régua', 'Travessa curta', 'p560', { y: [25, 70] }], [4, 'Régua', 'Apoio', 'p560', { y: [25, 70] }, { quando: p => p.W > 732 }]];
  const eixo = z => 219 - (z - 315) * Math.tan(Math.PI / 12); // eixo das costas da poltrona de corda, como em projetos.js
  /* Prumo da casinha: para dentro, para os parafusos das duas faces do canto não se encontrarem */
  const canto = k => (a, b, de, para) => [para[k] < 20 ? a + 30 : b - 30];
  const TG = Math.tan(Math.PI / 6);
  /* Pilares de 70 × 100 com réguas nas duas faces do canto: as laterais aparafusam-se para dentro, para não encontrarem as da frente e as de trás */
  const DENTRO = { y: (a, b, de, para, par) => [meio(para, 'y') < par.D / 2 ? b - 15 : a + 15], z: (a, b) => b - a < 80 ? [(a + b) / 2] : [a + 25, b - 25] }, FORA = (a, b, de, para, par) => [meio(para, 'x') < par.W / 2 ? b - 18 : a + 18];
  /* Só aparafusa a tábua a um montante se o apanhar em 50 mm ou mais */
  const APANHA = (de, para) => Math.min(de.z + de.dz, para.z + para.dz) - Math.max(de.z, para.z) >= 50;
  const ESTRADO = (i, j, k) => [[i, 'Viga do piso', 'P', 'p6120', { x: FORA, z: [25, 50] }], [j, 'Barrote do piso', 'Viga do piso', 'p6120', { diag: 22 }], [k, 'Régua do piso', 'Barrote do piso', 'p560', { y: [25, 70] }]];
  const num = (q, par) => typeof q === 'function' ? q(par) : q;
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
    /* Casa e jardim */
    estante: { l: [
      [3, 'Ilharga', 'Base e topo', 'p450', { y: [40, 110] }], [3, 'Ilharga', 'Prateleira', 'p450', { y: [40, 110] }],
      [4, 'Costas', 'Ilharga', 'p316', { z: [50, 160] }], [4, 'Costas', 'Base e topo', 'p316', { x: [60, 180] }], [4, 'Costas', 'Prateleira', 'p316', { x: [60, 180] }]], extra: [ESQP] },
    armario: { l: [
      [1, 'Ilharga', 'Base e topo', 'p450', { y: [40, 110] }], [1, 'Ilharga', 'Prateleira', 'p450', { y: [40, 110] }],
      [2, 'Costas', 'Ilharga', 'p316', { z: [50, 160] }], [2, 'Costas', 'Base e topo', 'p316', { x: [60, 180] }], [2, 'Costas', 'Prateleira', 'p316', { x: [60, 180] }]], extra: [dobras(4), ESQP] },
    secretaria: { l: [[2, 'Ilharga', 'Travessa traseira', 'p450', { z: [40, 110] }], [2, 'Ilharga', 'Travessa frontal', 'p450', { z: [15, 30] }]], extra: [esqt(6)] },
    cabeceira: { l: [
      [1, 'Ilharga', 'Base e divisória', 'p440', { y: [45, 110] }], [2, 'Tampo', 'Ilharga', 'p440', { y: [45, 110] }],
      [2, 'Costas', 'Ilharga', 'p316', { z: [50, 160] }], [2, 'Costas', 'Base e divisória', 'p316', { x: [60, 170] }], [2, 'Costas', 'Tampo', 'p316', { x: [60, 170] }],
      [3, 'Lado da gaveta', 'Topo da gaveta', 'p440', { z: [20, 60] }], [3, 'Fundo da gaveta', 'Lado', 'p316', { y: [50, 130] }], [3, 'Fundo da gaveta', 'Topo', 'p316', { x: [50, 150] }],
      [5, 'Topo da gaveta', 'Frente', 'p430', { x: [60, 300], z: [30, 40] }, { cola: 1 }]], extra: [{ q: 12, art: 'p316', txt: 'Corrediças: 3 parafusos de 16 mm em cada calha, pelos furos da própria corrediça.' }] },
    centro: { l: [...LEVE, [4, 'Ripa', 'Travessa longa', 'p430', {}, { cola: 1 }]], extra: [esqt(6)] },
    jantar: { l: [
      [0, 'Tampo', 'Tampo', 'p430', { x: [40, 300], y: [40, 260] }, { cola: 1, se: (de, para) => de.z < para.z }],
      [2, 'Travessa curta', 'Travessa longa', 'p6120', { z: [18, 34] }], [3, 'Perna', 'Travessa curta', 'p580', { y: perna2([15]), z: [18, 34] }], [4, 'Travessa longa', 'Apoio', 'p6120', { z: [18, 34] }]],
      extra: [{ q: 40, art: 'p430', txt: 'Esquadros do tampo: 10, com 4 parafusos de 30 mm em cada um. O tampo tem 36 mm, por isso não o furam.' }] },
    tamborete: { l: LEVE, extra: [esqt(4)] },
    consola: { l: LEVE, extra: [esqt(6), { q: 2, art: 'p316', txt: 'Esquadro da parede: 2 parafusos de 16 mm por baixo do tampo. O lado da parede leva a bucha.' }] },
    bancoentrada: { l: [
      [1, 'Ilharga', 'Base', 'p450', { y: [45, 120] }], [1, 'Ilharga', 'Rodapé', 'p450', { z: [15, 30] }], [1, 'Base', 'Rodapé', 'p450', { x: [80, 280] }], [2, 'Base', 'Divisória', 'p450', { y: [45, 120] }],
      [3, 'Assento', 'Ilharga', 'p450', { y: [45, 120] }], [3, 'Assento', 'Divisória', 'p450', { y: [45, 120] }],
      [4, 'Costas', 'Ilharga', 'p316', { z: [50, 160] }], [4, 'Costas', 'Base', 'p316', { x: [60, 180] }], [4, 'Costas', 'Divisória', 'p316', { z: [50, 160] }]] },
    bengaleiro: { l: [
      [2, 'Lado', 'Prateleira dos sapatos', 'p450', { y: [45, 130] }], [2, 'Assento', 'Lado', 'p450', { y: [45, 130] }],
      [3, 'Painel', 'Lado', 'p450', { z: [60, 170] }], [3, 'Painel', 'Assento', 'p450', { x: [60, 220] }], [3, 'Painel', 'Prateleira dos sapatos', 'p450', { x: [60, 220] }],
      [4, 'Painel', 'Esquadro', 'p450', { z: (a, b) => [a + 70, b - 25] }], [4, 'Painel', 'Prateleira de cima', 'p450', { x: [80, 220] }], [4, 'Prateleira de cima', 'Esquadro', 'p450', { y: a => [a + 45, a + 95] }],
      [5, 'Régua dos cabides', 'Painel', 'p320', { x: [40, 180], z: [20, 60] }, { cola: 1 }]], extra: [{ txt: 'Cabides: pelos furos do próprio cabide, com parafusos até 25 mm. A régua e o painel somam 30 mm.' }] },
    espelho: { l: [
      [2, 'Aro de trás, ao alto', 'Moldura ao alto', 'p330', { z: [40, 160] }, { cola: 1 }], [2, 'Aro de trás, deitado', 'Moldura deitada', 'p330', { x: [30, 150] }, { cola: 1 }], [2, 'Aro de trás, deitado', 'Moldura ao alto', 'p330', { x: [14, 24] }, { cola: 1 }],
      [3, 'Moldura ao alto', 'Prateleira', 'p330', { x: (a, b, de) => de.x < 1 ? [a + 54, a + 80] : [b - 80, b - 54] }], [3, 'Moldura deitada', 'Prateleira', 'p330', { x: [40, 150] }], [3, 'Prateleira', 'Esquadro', 'p330', { y: a => [a + 12, a + 27] }]],
      extra: [{ q: 8, art: 'p320', txt: 'Taliscas do espelho: 8, com um parafuso de 20 mm em cada uma, para dentro dos aros e nunca por cima do vidro.' }] },
    candeeiro: { l: [
      [1, 'Base', 'Poste', 'p6120', { diag: 18 }, { via: 1 }], [2, 'Braço', 'Poste', 'p6120', { diag: 18 }], [2, 'Poste', 'Escora', 'p580', { z: a => [a + 46] }], [2, 'Braço', 'Escora', 'p580', { x: (a, b) => [b - 46] }],
      [3, 'Travessa da mesinha', 'Poste', 'p450', { diag: 12 }], [3, 'Base', 'Pé', 'p580', { diag: 15 }, { via: 1 }], [4, 'Tampo', 'Travessa', 'p450', { y: [40, 110] }], [4, 'Tampo', 'Pé', 'p450', { diag: 12 }]] },
    discos: { l: [
      [2, 'Ilharga e divisória', 'Prateleira', 'p450', { y: [45, 120] }], [3, 'Base e topo', 'Ilharga e divisória', 'p450', { y: [45, 120] }],
      [3, 'Costas', 'Ilharga e divisória', 'p316', { z: [50, 150] }], [3, 'Costas', 'Base e topo', 'p316', { x: [60, 150] }], [3, 'Costas', 'Prateleira', 'p316', { x: [60, 150] }]], extra: [dobras(3)] },
    tv: { l: [
      [2, 'Base e topo', 'Pé', 'p580', { diag: 15 }], [3, 'Ilharga e divisória', 'Prateleira', 'p450', { y: [45, 120] }], [3, 'Base e topo', 'Ilharga e divisória', 'p450', { y: [45, 120] }],
      [4, 'Costas', 'Ilharga e divisória', 'p316', { z: [50, 150] }], [4, 'Costas', 'Base e topo', 'p316', { x: [60, 180] }], [4, 'Costas', 'Prateleira', 'p316', { x: [60, 180] }]], extra: [dobras(4)] },
    toalheiro: { l: [[3, 'Montante', 'Varão', 'p450', {}]] },
    cabeceirasusp: { l: [
      [1, 'Ilharga', 'Travessa', 'p450', { z: [20, 40] }], [2, 'Base e topo', 'Ilharga', 'p450', { y: [40, 110] }], [2, 'Base e topo', 'Travessa', 'p450', { x: (a, b) => [a + 70, b - 70] }],
      [3, 'Base e topo', 'Divisória', 'p450', { y: [50, 120] }, { se: de => de.z < 1 }], [3, 'Travessa', 'Divisória', 'p450', { z: [20, 40] }]] },
    especiarias: { l: [[1, 'Lado', 'Prateleira', 'p330', { y: [20, 52] }], [2, 'Lado', 'Resguardo', 'p330', { z: [12, 16] }], [2, 'Lado', 'Régua', 'p330', { z: [12, 16] }]] },
    poltronacorda: { l: [
      [1, 'Perna', 'Travessa lateral', 'p6120', { z: [18, 34] }], [1, 'Braço', 'Perna', 'p6120', { diag: 18 }], [2, 'Calço', 'Perna', 'p450', { y: [14, 32], z: a => [a + 29] }],
      [3, 'Perna', 'Travessa do assento', 'p6120', { z: [18, 34] }], [3, 'Travessa lateral', 'Travessa do assento', 'p6120', { z: [18, 34] }], [4, 'Travessa do assento', 'Esticador', 'p580', { x: [15, 20], z: a => [a + 15] }],
      [5, 'Montante', 'Travessa das costas', 'p6120', { pts: () => [[28.8, 56.7], [37.6, 23.9]] }], [5, 'Montante', 'Travessa lateral', 'p580', { abs: () => [297, 333].map(z => [eixo(z), z]) }], [5, 'Montante', 'Braço', 'p580', { abs: () => [-20, 20].map(d => [eixo(575) + d, 575]) }]],
      extra: [{ q: 16, art: 'p430', txt: 'Esquadros da travessa de trás: 4 parafusos de 30 mm em cada um, sem acertar nos de 120 mm.' }] },
    chaves: { l: [[1, 'Prateleira', 'Costas', 'p330', { x: [40, 160] }], [2, 'Costas', 'Esquadro', 'p330', { z: (a, b) => [b - 20] }]] },
    engraxar: { l: [
      [1, 'Tábua do lado', 'Tábua do topo', 'p330', { z: [20, 52] }, { quando: p => p.n === 1 }],
      [1, 'Tábua do lado', 'Reforço', 'p330', { x: (a, b, de, para) => [para.x < 20 ? a + 28 : b - 28], z: [20, 60] }, { quando: p => p.n > 1 }], [2, 'Tábua do topo', 'Reforço', 'p330', { z: [20, 60] }, { quando: p => p.n > 1 }],
      [p => p.n > 1 ? 3 : 2, 'Tábua do fundo', 'Tábua do lado', 'p330', { x: (a, b) => [a + 60, b - 60] }], [p => p.n > 1 ? 3 : 2, 'Tábua do fundo', 'Tábua do topo', 'p330', {}],
      [p => p.n > 1 ? 4 : 3, 'Tábua do lado', 'Divisória', 'p330', { z: [20, 52] }],
      [p => p.n > 1 ? 5 : 4, 'Travessa da tampa', 'Tábua da tampa', 'p320', { x: [20, 60] }, { cola: 1, quando: p => p.n === 1 && !p.a }], [p => p.n > 1 ? 5 : 4, 'Travessa da tampa', 'Tábua da tampa', 'p330', { y: [18, 45] }, { cola: 1, quando: p => p.n > 1 || !!p.a }],
      [p => p.n > 1 ? 6 : 5, 'Tábua da tampa', 'Calço', 'p330', {}, { quando: p => !!p.a }], [p => p.n > 1 ? 6 : 5, 'Apoio', 'Calço', 'p330', { y: [12, 80] }, { quando: p => !!p.a }]] },
    passaros: { l: [
      [3, 'Lado', 'Frente', 'p330', { z: [20, 52] }], [3, 'Lado', 'Costas', 'p330', { z: [20, 52] }], [4, 'Lado', 'Fundo', 'p330', { y: [25, 60] }], [7, 'Régua de fixação', 'Frente e costas', 'p330', { z: [25, 60] }, { cola: 1 }], [7, 'Régua de fixação', 'Costas', 'p330', { z: [25, 60] }, { cola: 1 }]],
      extra: [{ q: 8, art: 'p330', txt: 'Telhado: 4 parafusos de 30 mm por tábua, 2 de cada lado, a 21 mm da ponta, perpendiculares à tábua. Entram a meio da espessura dos lados.' }] },
    banco: { l: EXT }, mesajardim: { l: EXT },
    poltrona: { l: [
      [1, 'Travessa lateral', 'Travessa do assento', 'p560', { z: baixo }], [2, 'Travessa lateral', 'Perna', 'p560', { y: (a, b, de, para) => para.nome === 'Perna traseira' ? [a + 39, b - 16] : [a + 16, b - 39], z: baixo }],
      [3, 'Régua do assento', 'Travessa do assento', 'p560', { x: [25, 70] }], [4, 'Régua das costas', 'Perna', 'p560', { diag: 20 }], [5, 'Braço', 'Perna da frente', 'p560', { diag: 25 }]],
      extra: [{ q: 8, art: 'p320', txt: 'Esquadros dos braços: um por baixo de cada braço, à face da perna traseira, com 4 parafusos de 20 mm.' }] },
    horta: { l: [
      [1, 'Régua curta', 'Prumo', 'p560', { diag: 25 }], [2, 'Régua longa', 'Prumo', 'p560', { pts: () => [[20, 45], [50, 75]] }], [3, 'Régua longa', 'Apoio', 'p560', { x: [60, 400] }], [3, 'Régua do fundo', 'Apoio', 'p560', { x: [25, 70] }]] },
    arrumo: { l: [
      [2, 'Prumo', 'Apoio', 'p6120', { y: (a, b) => [b - 18], z: [18, 34] }], [3, 'Régua de costas', 'Prumo', 'p560', { diag: 25 }], [4, 'Régua lateral', 'Prumo', 'p560', { pts: () => [[85, 30], [85, 90]] }],
      [4, 'Régua da prateleira', 'Apoio', 'p560', { x: [25, 70], y: a => [a + 15] }], [5, 'Topo', 'Prumo', 'p450', { pts: () => [[20, 60], [50, 75]] }]] },
    lenha: { l: [
      ...ESTRADO(2, 3, 4), [5, 'Viga da frente', 'Pilar', 'p6120', { diag: 25 }], [5, 'Viga de trás', 'Pilar', 'p6120', { diag: 25 }],
      [6, 'Régua de trás', 'Pilar', 'p560', { diag: 25 }], [6, 'Régua lateral', 'Pilar', 'p560', DENTRO], [7, 'Régua da divisória', 'Pilar', 'p560', DENTRO],
      [8, 'Apoio da prateleira', 'Pilar', 'p560', DENTRO], [8, 'Régua da prateleira', 'Apoio', 'p560', { y: [25, 70] }]],
      extra: [{ q: p => 2 * P.abrigo(p).n, art: 'p6120', txt: 'Caibros: um parafuso de 120 mm na vertical em cada apoio, a 50 mm da aresta de trás da viga, com furo prévio de 4 mm em toda a altura do caibro.' }, { q: p => 8 * P.abrigo(p).n, art: 'p430', txt: 'Esquadros dos caibros: 4 parafusos de 30 mm em cada um.' }, { q: p => P.abrigo(p).n * (Math.ceil(((p.D + 300) / P.abrigo(p).c - 40) / 380) + 1), art: 'p560', txt: 'Ripas do telhado: um parafuso de 60 mm em cada cruzamento, ao centro da ripa e do caibro.' }] },
    /* Jogos, crianças e festas */
    torrinha: { l: [
      [2, 'Reforço', 'Pilar', 'p6120', { x: FORA, z: [90, 260] }], [2, 'Reforço', 'Prumo', 'p6120', { x: [25, 30], z: [90, 260] }], ...ESTRADO(2, 3, 4),
      [3, 'Tábua da areia, frente', 'P', 'p560', { diag: 25 }], [3, 'Tábua da areia, lado', 'Pilar', 'p560', DENTRO],
      [5, 'Régua do piso', 'Montante', 'p560', { x: (a, b, de, para, par) => [a < 1 ? 52 : par.W - 52] }, { se: (de, para) => para.dx < 90 }], [5, 'Frechal', 'Pilar', 'p6120', { x: FORA, y: (a, b, de, para, par) => meio(para, 'y') < par.D / 2 ? [a + 50, a + 75] : [b - 75, b - 50] }], [5, 'Frechal', 'Montante', 'p6120', { x: FORA, y: [30, 50] }],
      [6, 'Tábua de trás', 'Pilar', 'p560', { diag: 25 }], [6, 'Tábua de trás', 'Montante', 'p560', { diag: 25 }, { se: APANHA }], [6, 'Tábua do lado', 'Pilar', 'p560', DENTRO], [6, 'Tábua do lado', 'Montante', 'p560', { diag: 25 }, { se: APANHA }],
      [6, 'Tábua da guarda, lado', 'Pilar', 'p560', DENTRO], [6, 'Tábua da guarda, lado', 'Montante', 'p560', { diag: 25 }], [6, 'Tábua da guarda, frente', 'P', 'p560', { diag: 25 }], [6, 'Testeira', 'Pilar', 'p560', { pts: () => [[25, 25], [45, 50]] }],
      ...[0, 1].map(d => [7, 'Tirante', 'Caibro', 'p560', { abs: p => [100, 140].map(z => { const x = (z - 35 / Math.cos(Math.PI / 6) + 70 * TG) / TG; return [d ? p.W - x : x, p.P + p.H + 70 + z]; }) }, { se: (de, para) => (para.x > 1) === !!d }]),
      [9, 'Montante da escada', 'Degrau', 'p6120', { y: (a, b, de, para) => [meio(para, 'y')], z: (a, b, de, para) => [para.z + 18, para.z + 52] }, { cola: 1 }],
      [10, 'Tábua da guarda, lado', 'Pilar do baloiço', 'p560', { diag: 25 }, { quando: p => !!p.b }], [10, 'Tábua da areia, lado', 'Pilar do baloiço', 'p560', { diag: 25 }, { quando: p => !!p.b }],
      ...['Chapuz', 'Travessa do'].map(n => [10, n, 'Perna', 'p560', { y: (a, b, de, para, par) => { const Y = P.baloico(par.D), d = 50 / Math.cos(Math.PI / 12) + (1920 - meio(de, 'z')) * Math.tan(Math.PI / 12); return [meio(para, 'y') > Y ? Y + d : Y - d]; }, z: (a, b, de, para) => de.x < para.x && de.nome.startsWith('Chapuz') ? [a + 30, b - 30] : [a + 50, b - 50] }, { quando: p => !!p.b }]),
      [10, 'Viga do baloiço', 'Pilar', 'p6120', { pts: () => [[52, 25], [52, 75]] }, { quando: p => !!p.b }], [10, 'Viga do baloiço', 'Perna', 'p6120', { x: [20, 40], y: (a, b, de, para, par) => [P.baloico(par.D) + (meio(para, 'y') > P.baloico(par.D) ? 32 : -32)] }, { quando: p => !!p.b }]],
      extra: [{ q: 3, art: 'p560', txt: 'Cumeeira: um parafuso de 60 mm em diagonal por par de caibros.' }, { q: 24, art: 'p430', txt: 'Esquadros dos caibros: um por apoio, do lado de dentro, com 4 parafusos de 30 mm.' }, { q: p => 12 * Math.ceil(p.W / 2 / Math.cos(Math.PI / 6) / 120), art: 'p560', txt: 'Tábuas do telhado: dois parafusos de 60 mm em cada cruzamento com um caibro, a 25 mm das arestas da tábua.' }, { q: 4, art: 'p6120', txt: 'Topo da escada: dois parafusos de 120 mm por montante, na horizontal, a 40 e 80 mm abaixo do piso e a meio da largura, para dentro do pilar.' }] },
    velas: { l: [[3, 'Base', 'Bloco', 'p330', { diag: 18 }]] },
    vaso: { l: [[3, 'Ripa', 'Fundo', 'p330', {}, { cola: 1, se: (de, para) => para.z !== 12 }]], extra: [{ q: 8, art: 'p330', txt: 'O plano mostra duas das seis ripas. As outras quatro furam-se nas mesmas cotas, sempre perpendiculares à face do fundo.' }] },
    relogio: { l: [[2, 'Travessa', 'Tábua', 'p330', { z: [20, 60] }, { cola: 1 }]] },
    tear: { l: [
      [1, 'Pé', 'Montante', 'p450', { diag: 12 }], [2, 'Escora', 'Montante', 'p450', { abs: () => [[120, 108], [138, 132]] }], [3, 'Travessa dos fios', 'Montante', 'p450', { z: [12, 20] }]],
      extra: [{ txt: 'Pregos: de 8 em 8 mm ao longo das duas travessas dos fios, como diz o passo 5.' }] },
    galo: { l: [[0, 'Travessa de baixo', 'Tábua', 'p330', { y: [20, 60] }, { cola: 1 }]] },
    casinha: { l: [
      [1, 'Parede de trás', 'Prumo', 'p440', { x: canto('x'), z: [60, 250] }], [1, 'Lado da porta', 'Prumo', 'p440', { x: canto('x'), z: [60, 250] }],
      [2, 'Parede lateral', 'Prumo', 'p440', { y: canto('y'), z: [60, 250] }], [2, 'Verga', 'Prumo', 'p440', { x: canto('x'), z: [40, 100] }],
      [3, 'Ripa', 'Parede de trás', 'p440', {}], [3, 'Ripa', 'Verga', 'p440', {}]],
      extra: [{ q: 4, art: 'p316', txt: 'Esquadros da parede: 2 parafusos de 16 mm em cada um, por cima das ripas do teto, junto à parede. O outro lado leva a bucha.' }] },
    arvore: { l: [[2, 'Base', 'Prumo', 'p450', { x: [12, 20], y: [12, 20] }], [3, 'Ripa', 'Prumo', 'p440', { diag: 12 }]] },
    lanterna: { l: [[2, 'Base e tampa', 'Coluna', 'p440', {}]] },
    prenda: { l: [
      [2, 'Lado', 'Topo', 'p330', { z: [20, 52] }], [3, 'Tábua do fundo', 'Lado', 'p330', { x: (a, b) => [a + 60, b - 60] }], [3, 'Tábua do fundo', 'Topo', 'p330', {}],
      [5, 'Travessa da tampa', 'Tábua da tampa', 'p320', { x: [20, 60] }, { cola: 1 }]] },
  };
  /* Altura da frente da caixa à esquerda, que já tapa a divisória quando a seguinte é aparafusada */
  function vizinha(par, para) { const al = [.45, .7, 1].map(f => Math.round(par.H * f)), i = para.nome.includes('médios') ? 0 : 1; return 18 + Math.round(al[i] * .6); }

  const memo = new WeakMap();
  /* Lista de parafusos: p = ponto da cabeça, n = normal para fora, de e para = índices das caixas */
  function parafusos(t, par) {
    const f = FIX[t.id]; if (!f) return []; const ch = JSON.stringify(par), m = memo.get(t) || {}; if (m.ch === ch) return m.l;
    const cx = P.montar(t, par).caixas, l = [];
    f.l.forEach(([ps, de, para, art, pos, op = {}]) => { if (op.quando && !op.quando(par)) return; const passo = typeof ps === 'function' ? ps(par) : ps; cx.forEach((a, i) => { if (a.nome.startsWith(de)) cx.forEach((b, j) => {
      if (i === j || !b.nome.startsWith(para) || op.se && !op.se(a, b, par)) return;
      for (let e = 0; e < 3; e++) {
        const k = K[e], lado = perto(a[k] + a['d' + k], b[k]) ? -1 : perto(a[k], b[k] + b['d' + k]) ? 1 : 0; if (!lado) continue;
        const o = K.filter(q => q !== k), r = o.map(q => [Math.max(a[q], b[q]), Math.min(a[q] + a['d' + q], b[q] + b['d' + q])]); if (r.some(([p, q]) => q - p < 3)) continue;
        let pts; if (pos.diag) pts = [[r[0][0] + pos.diag, r[1][1] - pos.diag], [r[0][1] - pos.diag, r[1][0] + pos.diag]];
        else if (pos.abs) pts = pos.abs(par);
        else if (pos.pts) pts = pos.pts(par).map(p => [r[0][0] + p[0], r[1][0] + p[1]]);
        else { const [U, V] = o.map((q, n) => { const s = pos[q]; return typeof s === 'function' ? s(...r[n], a, b, par) : s ? reparte(...r[n], ...s) : [(r[n][0] + r[n][1]) / 2]; }); pts = U.flatMap(u => V.map(v => [u, v])); }
        const n = [0, 0, 0]; n[e] = lado; for (const [u, v] of pts) { const p = [0, 0, 0]; p[e] = lado > 0 ? a[k] + a['d' + k] : a[k]; p[K.indexOf(o[0])] = u; p[K.indexOf(o[1])] = v; if (op.via) { const c = cx.findIndex((q, h) => h !== i && q.nome === a.nome && perto(lado > 0 ? q[k] : q[k] + q['d' + k], p[e])), q = cx[c]; p[e] += lado * q['d' + k]; l.push({ passo, art, d: DIM[art][0], L: DIM[art][1], p, n, de: c, via: i, para: j, atravessa: a['d' + k] + q['d' + k], cola: !!op.cola }); }
          else l.push({ passo, art, d: DIM[art][0], L: DIM[art][1], p, n, de: i, para: j, atravessa: a['d' + k], cola: !!op.cola }); }
        break;
      }
    }); }); });
    memo.set(t, { ch, l }); return l;
  }
  const contar = (t, par) => { const c = {}; parafusos(t, par).forEach(s => c[s.art] = (c[s.art] || 0) + 1); (FIX[t.id].extra || []).filter(x => x.art).forEach(x => c[x.art] = (c[x.art] || 0) + num(x.q, par)); return c; };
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
      const ig = sai.find(x => x.ch === ch && (cima === 'cima' ? [0, 1] : [0, 1, 2, 3]).some(k => ass(k & 1, k & 2) === x.ass)); if (ig) { ig.q++; if (ig.ass !== ass(0, 0)) ig.esp = true; continue; }
      sai.push({ ch, ass: ass(0, 0), passo: +passo, i: a.i, nome: a.nome, mat: a.mat, art, d: q[0].d, L: q[0].L, atravessa: q[0].atravessa, vista, cima, direita, w, h, cont, rec, pt, q: 1 });
    }
    return sai.sort((a, b) => a.passo - b.passo || a.i - b.i);
  }
  return { FIX, BROCA, parafusos, planos };
})();
if (typeof module !== 'undefined') module.exports = Fixacoes;

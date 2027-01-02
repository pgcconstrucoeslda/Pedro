/* Projetos originais, desenhados para esta aplicação com secções correntes de loja. Cada um descreve caixas 3D
   (x largura, y profundidade, z altura, mm); a lista de peças sai dessas caixas, por isso desenho e medidas nunca divergem. */
const Projetos = (() => {
  const MAT = Precos.MAT, ART = Precos.ART;
  const FERR = { serra: 'Serra circular ou de calha', esquadria: 'Serra de esquadria', tico: 'Serra tico-tico', berbequim: 'Berbequim / aparafusadora', lixadora: 'Lixadora', grampos: 'Grampos', plaina: 'Plaina' };
  const CAT = { interior: 'Casa', jardim: 'Jardim', oficina: 'Oficina', criancas: 'Crianças', festas: 'Épocas e presentes', jogos: 'Jogos e artesanato' };
  const h = (art, q, nome) => { const { est, ...a } = ART[art]; return { art, ...a, nome: nome || a.nome, q }; };
  const fila = (ini, fim, larg, folga, f) => { const e = fim - ini, n = Math.max(1, Math.floor((e + folga) / (larg + folga))), g = n > 1 ? (e - n * larg) / (n - 1) : 0; for (let i = 0; i < n; i++) f(n > 1 ? ini + i * (larg + g) : ini + (e - larg) / 2); };
  /* Tampo de réguas de deck sobre estrutura de exterior: serve o banco e a mesa */
  const exterior = (b, W, H, n, tampo) => {
    const D = n * 120 + (n - 1) * 6, t = H - 21;
    for (let i = 0; i < n; i++) b(tampo, 'D120', 0, i * 126, t, W, 120, 21, 'x');
    for (const x of [50, W - 120]) for (const y of [20, D - 120]) b('Perna', 'B100', x, y, 0, 70, 100, t, 'z');
    for (const x of [120, W - 141]) b('Travessa curta', 'D120', x, 20, t - 120, 21, D - 40, 120, 'y');
    for (const y of [20, D - 41]) b('Travessa longa', 'D120', 141, y, t - 120, W - 282, 21, 120, 'x');
    const k = Math.max(0, Math.ceil((W - 282) / 450) - 1); for (let i = 1; i <= k; i++) b('Apoio intermédio', 'D120', 141 + (W - 282) * i / (k + 1) - 10.5, 41, t - 120, 21, D - 82, 120, 'y');
    return k;
  };
  /* Estrutura leve de 44 × 44 com travessas de 44 × 27: mesa de centro e banco alto */
  const leve = (b, W, D, t, baixo) => {
    for (const x of [30, W - 74]) for (const y of [30, D - 74]) b('Perna', 'P44', x, y, 0, 44, 44, t, 'z');
    for (const z of [baixo, t - 44]) { for (const x of [74, W - 101]) b('Travessa curta', 'R27', x, 30, z, 27, D - 60, 44, 'y'); for (const y of [74, D - 101]) b('Travessa longa', 'R27', 101, y, z, W - 202, 27, 44, 'x'); }
  };
  const costas = z => 219 - (z - 315) * Math.tan(Math.PI / 12); // eixo das costas da poltrona, a 15° da vertical
  const vagas = W => Math.floor((W - 36 - 75) / 120);
  const calcos = (b, W, D, r = 0) => { for (const x of [r, W - 120 - r]) for (const y of [r, D - 120 - r]) b('Calço do rodízio', 'CP18', x, y, 0, 120, 120, 18, 'x'); };
  /* Estrado de exterior: vigas encostadas por dentro aos pilares de 70 × 100, barrotes deitados por cima e réguas de deck. P é a cota do piso;
     F e T são as posições dos pilares da frente e de trás. Cada vão tem barrotes encostados aos pilares, para as réguas curtas apoiarem nas pontas. */
  const estrado = (b, W, D, P, F, T, folga) => {
    for (const y of [100, D - 170]) b('Viga do piso', 'B100', 0, y, P - 191, W, 70, 100, 'x');
    const u = [...new Set([...F, ...T])].sort((p, q) => p - q);
    for (let i = 1; i < u.length; i++) { const a = u[i - 1] + 70, e = u[i] - 100, n = e - a < 100 ? 0 : Math.ceil((e - a) / 480); for (let k = 0; k <= n; k++) b('Barrote do piso', 'B100', n ? a + (e - a) * k / n : a, 0, P - 91, 100, D, 70, 'y'); }
    for (const [l, y] of [[F, D - 120], [T, 0]]) for (let i = 1; i < l.length; i++) b('Régua do piso, curta', 'D120', l[i - 1] + 70, y, P - 21, l[i] - l[i - 1] - 70, 120, 21, 'x');
    fila(120 + folga, D - 120 - folga, 120, folga, y => b('Régua do piso', 'D120', 0, y, P - 21, W, 120, 21, 'x'));
  };
  /* Abrigo para lenha: telhado a 12° a cair para trás; a viga de trás fica à cota que dá essa inclinação */
  const abrigo = ({ W, D, H, N }) => { const a = Math.PI / 15, t = Math.tan(a); return { P: 191, xm: W - 140 - N, t, c: Math.cos(a), Zb: Math.ceil(H - (D - 100) * t), n: Math.ceil((W - 8) / 600) + 1 }; };
  const baloico = D => D / 2 + 100; // eixo da viga do baloiço, ao lado do montante da parede
  const ACAB = 'Lixa com grão 120 e depois 180, limpa o pó e aplica duas demãos de acabamento.';
  const lista = [
    { id: 'estante', cat: 'interior', nome: 'Estante aberta', nivel: 1, horas: 6, ferr: ['serra', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Caixa em contraplacado com prateleiras e costas que travam o conjunto.',
      par: [['W', 'Largura', 800, 400, 1200], ['H', 'Altura', 1200, 500, 2200], ['D', 'Profundidade', 280, 180, 400], ['n', 'Prateleiras', 3, 1, 6, 1]],
      build({ W, H, D, n }, b) {
        b('Costas', 'CP5', 0, 0, 0, W, 5, H, 'z');
        b('Ilharga', 'CP18', 0, 5, 0, 18, D, H, 'z'); b('Ilharga', 'CP18', W - 18, 5, 0, 18, D, H, 'z');
        b('Base e topo', 'CP18', 18, 5, 0, W - 36, D, 18, 'x'); b('Base e topo', 'CP18', 18, 5, H - 18, W - 36, D, 18, 'x');
        const v = (H - 36 - n * 18) / (n + 1);
        for (let i = 1; i <= n; i++) b('Prateleira', 'CP18', 18, 5, 18 + i * v + (i - 1) * 18, W - 36, D, 18, 'x');
      },
      hw: ({ n }) => [h('cola', 1), h('verniz', 1), h('esq', 2), h('buchas', 2)],
      nota: ({ W, D }) => { const v = W - 36, f = Motor.flecha(v, D, 18, 30); return { txt: `Prateleira com vão de ${v} mm e 30 kg/m: flecha estimada de ${f.toFixed(1).replace('.', ',')} mm, para um limite de ${(v / 300).toFixed(1).replace('.', ',')} mm (L/300). Admite apoio simples, E = 6000 MPa e não conta a fluência.`, mau: f > v / 300 }; },
      passos: ['Corta as peças pelo plano de corte e marca cada uma com a sua letra.', 'Marca nas duas ilhargas, encostadas uma à outra, a posição de todas as prateleiras. Assim ficam iguais.', 'Fura as ilhargas com broca de 4 mm e escareia por fora.', 'Cola e aparafusa base, topo e prateleiras a uma ilharga. Fecha com a outra e aperta com grampos.', 'Mede as duas diagonais. Quando forem iguais, fixa as costas, que mantêm a esquadria.', ACAB, 'Fixa a estante à parede pelo topo, com bucha adequada ao suporte. Evita que tombe.'] },
    { id: 'armario', cat: 'interior', nome: 'Armário baixo com portas', nivel: 3, horas: 10, ferr: ['serra', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Arrumação fechada com uma prateleira interior e duas portas sobrepostas.',
      par: [['W', 'Largura', 800, 600, 1000], ['H', 'Altura', 800, 600, 1000], ['D', 'Profundidade do corpo', 350, 280, 450]],
      build({ W, H, D }, b) {
        b('Costas', 'CP5', 0, 0, 0, W, 5, H, 'z'); b('Ilharga', 'CP18', 0, 5, 0, 18, D, H, 'z'); b('Ilharga', 'CP18', W - 18, 5, 0, 18, D, H, 'z');
        b('Base e topo', 'CP18', 18, 5, 0, W - 36, D, 18, 'x'); b('Base e topo', 'CP18', 18, 5, H - 18, W - 36, D, 18, 'x');
        b('Prateleira', 'CP18', 18, 5, H / 2 - 9, W - 36, D - 25, 18, 'x');
        b('Porta', 'CP18', 1.5, D + 5, 2, W / 2 - 3, 18, H - 4, 'z'); b('Porta', 'CP18', W / 2 + 1.5, D + 5, 2, W / 2 - 3, 18, H - 4, 'z');
      },
      hw: () => [h('dobr', 4), h('pux', 2), h('niv', 4), h('cola', 1), h('verniz', 1), h('esq', 2), h('buchas', 2)],
      passos: ['Corta as peças e confirma que as duas portas têm a mesma medida.', 'Marca a prateleira nas duas ilhargas ao mesmo tempo, cola e aparafusa o corpo.', 'Iguala as diagonais e fixa as costas.', 'Abre nas portas os furos de 35 mm para as dobradiças, com a distância à aresta indicada pelo fabricante. Experimenta primeiro numa sobra.', 'Monta as portas com 3 mm de folga ao centro e afina nas dobradiças.', ACAB, 'Monta puxadores e pés e fixa o armário à parede.'] },
    { id: 'secretaria', cat: 'interior', nome: 'Secretária de painel', nivel: 1, horas: 5, ferr: ['serra', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Tampo, duas ilhargas e duas travessas. Sai quase toda de um só painel.',
      par: [['W', 'Largura', 1200, 900, 1500], ['D', 'Profundidade', 600, 450, 750], ['H', 'Altura', 740, 650, 780]],
      build({ W, D, H }, b) {
        b('Tampo', 'CP18', 0, 0, H - 18, W, D, 18, 'x');
        b('Ilharga', 'CP18', 40, 20, 0, 18, D - 40, H - 18, 'z'); b('Ilharga', 'CP18', W - 58, 20, 0, 18, D - 40, H - 18, 'z');
        b('Travessa traseira', 'CP18', 58, 60, H - 318, W - 116, 18, 300, 'x'); b('Travessa frontal', 'CP18', 58, D - 78, H - 78, W - 116, 18, 60, 'x');
      },
      hw: () => [h('esq', 6), h('cola', 1), h('niv', 4), h('verniz', 1)],
      passos: ['Corta as peças. Deixa o fio do tampo ao longo da largura.', 'Marca nas ilhargas a posição das travessas: a traseira a 40 mm da aresta, a frontal a 40 mm da frente.', 'Cola e aparafusa as travessas entre as ilhargas, sobre uma superfície plana.', 'Confere as diagonais vistas de trás e deixa a cola secar com grampos.', 'Assenta o tampo com 40 mm de balanço de cada lado e fixa-o por baixo com os esquadros.', 'Boleia as arestas do tampo com lixa de grão 120, lixa tudo a 180 e aplica o acabamento.'] },
    { id: 'cabeceira', cat: 'interior', nome: 'Mesa de cabeceira', nivel: 3, horas: 9, ferr: ['serra', 'berbequim', 'lixadora', 'grampos'],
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
      hw: ({ D }) => { const l = Math.floor((D - 33) / 50) * 50; return [l === 350 ? h('corr', 1) : h('corrx', 1, `Corrediças de esferas ${l} mm`), h('pux', 1), h('cola', 1), h('verniz', 1)]; },
      passos: ['Confirma a folga das corrediças que compraste. O desenho conta com 13 mm de cada lado.', 'Corta o corpo e monta ilhargas, base e divisória com cola e parafusos.', 'Aparafusa o tampo por cima, com as cabeças escareadas e tapadas, e, com as diagonais iguais, fixa as costas.', 'Monta a caixa da gaveta e aparafusa o fundo por baixo. Mede a largura real antes de seguir.', 'Aparafusa as corrediças ao corpo e à gaveta, niveladas e recuadas 18 mm da frente.', 'Coloca a frente com 2 mm de folga em toda a volta, usando calços. Prende-a por dentro com cola e parafusos de 30 mm, que não a atravessam.', 'Lixa, aplica o acabamento e monta o puxador no fim.'] },
    { id: 'centro', cat: 'interior', nome: 'Mesa de centro', nivel: 2, horas: 6, ferr: ['serra', 'esquadria', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Tampo de contraplacado e prateleira de ripas por baixo, para revistas e mantas.',
      par: [['W', 'Largura', 1000, 700, 1300], ['D', 'Profundidade', 550, 400, 700], ['H', 'Altura', 420, 350, 500]],
      build({ W, D, H }, b) { b('Tampo', 'CP18', 0, 0, H - 18, W, D, 18, 'x'); const z = Math.min(90, H - 278); /* 150 mm livres para aparafusar as ripas */ leve(b, W, D, H - 18, z); fila(101, W - 101, 40, 30, x => b('Ripa da prateleira', 'R22', x, 30, z + 44, 40, D - 60, 22, 'y')); },
      hw: ({ W }) => [h('esq', 6), h('cola', 1), h('verniz', 1)],
      passos: ['Corta pernas, travessas e ripas. Agrupa as peças iguais e confirma o comprimento de todas.', 'Aparafusa as travessas curtas à face interior das pernas, com cola e furo prévio de 2,5 mm.', 'Une as duas laterais com as travessas longas, aparafusadas através das curtas.', 'Confere diagonais e apoio no chão antes de a cola secar.', 'Distribui as ripas com folgas iguais, cola-as e aparafusa-as às travessas inferiores com parafusos de 30 mm.', 'Fixa o tampo por baixo com esquadros, boleia as arestas e aplica o acabamento.'] },
    { id: 'jantar', cat: 'interior', nome: 'Mesa de jantar', nivel: 3, horas: 12, ferr: ['serra', 'esquadria', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Tampo duplo de 36 mm sobre estrutura de pinho com travamento inferior.',
      par: [['W', 'Largura', 1600, 1200, 2000], ['D', 'Profundidade', 850, 750, 950], ['H', 'Altura', 750, 720, 780]],
      build({ W, D, H }, b) {
        const t = H - 36; b('Tampo', 'CP18', 0, 0, t, W, D, 18, 'x'); b('Tampo', 'CP18', 0, 0, H - 18, W, D, 18, 'x');
        for (const x of [60, W - 110]) for (const y of [60, D - 130]) b('Perna', 'P50', x, y, 0, 50, 70, t, 'z');
        for (const z of [120, t - 70]) for (const x of [110, W - 160]) b('Travessa curta', 'P50', x, 60, z, 50, D - 120, 70, 'y');
        for (const y of [60, D - 110]) b('Travessa longa', 'P50', 160, y, t - 70, W - 320, 50, 70, 'x'); b('Travessa longa', 'P50', 160, D / 2 - 25, 120, W - 320, 50, 70, 'x');
        const k = Math.ceil((W - 320) / 700) - 1; for (let i = 1; i <= k; i++) b('Apoio do tampo', 'P50', 160 + (W - 320) * i / (k + 1) - 25, 110, t - 70, 50, D - 220, 70, 'y');
      },
      hw: () => [h('esq', 10), h('cola', 1), h('verniz', 2)],
      passos: ['Cola as duas placas do tampo com uma camada fina e contínua. Aparafusa por baixo e deixa curar numa superfície plana.', 'Corta pernas e travessas. Verifica que as quatro pernas são iguais.', 'Monta o quadro antes das pernas: travessas longas entre as curtas, com parafusos de 120 mm através das curtas e furo prévio. Com as pernas no sítio, já não entram.', 'Encosta as pernas por fora das travessas curtas, com cola, e aparafusa-as de fora para dentro com parafusos de 80 mm. Escareia e tapa as cabeças.', 'Coloca os apoios do tampo, aparafusados através das travessas longas, e confere as diagonais.', 'Centra o tampo e fixa-o por baixo com esquadros, sem atravessar a face superior.', 'Boleia bem as arestas, lixa e aplica pelo menos três demãos no tampo.'] },
    { id: 'tamborete', cat: 'interior', nome: 'Banco alto', nivel: 2, horas: 4, ferr: ['serra', 'esquadria', 'berbequim', 'lixadora'],
      desc: 'Banco quadrado com travamento em baixo. Ajusta a altura para mesa ou balcão.',
      par: [['W', 'Lado do assento', 340, 320, 420], ['H', 'Altura', 450, 420, 700]],
      build({ W, H }, b) { b('Assento', 'CP18', 0, 0, H - 18, W, W, 18, 'x'); leve(b, W, W, H - 18, 120); },
      hw: () => [h('esq', 4), h('cola', 1), h('verniz', 1)],
      passos: ['Corta as quatro pernas de uma vez, com um batente na serra.', 'Cola e aparafusa as travessas curtas à face interior das pernas.', 'Une as duas laterais com as travessas longas, aparafusadas através das curtas ao lado das pernas, e confere a esquadria.', 'Põe o banco numa superfície plana e corrige a perna que oscilar.', 'Fixa o assento por baixo com esquadros e arredonda os cantos.', ACAB + ' Experimenta a estabilidade antes de usar, sobretudo na altura de balcão.'] },
    { id: 'consola', cat: 'interior', nome: 'Consola de entrada', nivel: 2, horas: 6, ferr: ['serra', 'esquadria', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Mesa alta e estreita, com travamento em baixo, para encostar à parede.',
      par: [['W', 'Largura', 1100, 800, 1400], ['D', 'Profundidade', 300, 250, 400], ['H', 'Altura', 800, 700, 900]],
      build({ W, D, H }, b) { b('Tampo', 'CP18', 0, 0, H - 18, W, D, 18, 'x'); leve(b, W, D, H - 18, 150); },
      hw: () => [h('esq', 7), h('cola', 1), h('verniz', 1)],
      nota: () => ({ txt: 'É alta e pouco funda, por isso tomba com facilidade. Prende-a à parede com um esquadro.', mau: false }),
      passos: ['Corta pernas e travessas em série, com batente.', 'Aparafusa as travessas curtas à face interior das pernas, com cola e furo prévio de 2,5 mm.', 'Une as duas laterais com as travessas longas, em cima e em baixo, aparafusadas através das curtas ao lado das pernas.', 'Confere as diagonais e o apoio no chão antes de a cola secar.', 'Fixa o tampo por baixo com esquadros, com o mesmo balanço dos dois lados.', ACAB, 'Encosta à parede e prende-a com um esquadro por baixo do tampo.'] },
    { id: 'bancoentrada', cat: 'interior', nome: 'Banco de entrada com sapateira', nivel: 2, horas: 6, ferr: ['serra', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Assento largo com vãos para sapatos por baixo.',
      par: [['W', 'Largura', 1000, 700, 1300], ['D', 'Profundidade', 350, 300, 420], ['H', 'Altura', 450, 400, 500], ['n', 'Vãos', 2, 2, 3, 1]],
      build({ W, D, H, n }, b) {
        b('Costas', 'CP5', 0, 0, 0, W, 5, H - 18, 'x'); b('Assento', 'CP18', 0, 0, H - 18, W, D + 5, 18, 'x'); for (const x of [0, W - 18]) b('Ilharga', 'CP18', x, 5, 0, 18, D, H - 18, 'z'); b('Base', 'CP18', 18, 5, 60, W - 36, D, 18, 'x');
        const v = (W - 36 - (n - 1) * 18) / n; for (let i = 1; i < n; i++) b('Divisória', 'CP18', 18 + i * v + (i - 1) * 18, 5, 78, 18, D, H - 96, 'z'); b('Rodapé', 'CP18', 18, D - 30, 0, W - 36, 18, 60, 'x');
      },
      hw: () => [h('cola', 1), h('verniz', 1)],
      nota: ({ W, D, H, n }) => ({ txt: `Cada vão tem ${Math.round((W - 36 - (n - 1) * 18) / n)} × ${D} × ${H - 96} mm.${W > 1000 && n < 3 ? ' Com esta largura, usa três vãos para o assento não fletir.' : ''}`, mau: false }),
      passos: ['Corta as peças e marca a base e as divisórias.', 'Cola e aparafusa a base às ilhargas e o rodapé por baixo dela.', 'Aparafusa as divisórias por baixo da base.', 'Cola e aparafusa o assento às ilhargas e às divisórias, com as cabeças escareadas e tapadas.', 'Iguala as diagonais e fixa as costas, que travam o banco.', 'Boleia a aresta da frente do assento, lixa e enverniza.'] },
    { id: 'bengaleiro', cat: 'interior', nome: 'Bengaleiro com banco', nivel: 2, horas: 9, ferr: ['serra', 'esquadria', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Banco com sapateira, painel de costas, cabides e prateleira para chapéus.',
      par: [['W', 'Largura', 800, 600, 1000], ['H', 'Altura', 1800, 1600, 2000], ['D', 'Profundidade do banco', 380, 320, 420]],
      build({ W, H, D }, b) {
        b('Painel de costas', 'CP18', 0, 0, 0, W, 18, H, 'z'); for (const x of [0, W - 18]) b('Lado do banco', 'CP18', x, 18, 0, 18, D - 18, 432, 'z'); b('Assento', 'CP18', 0, 18, 432, W, D - 18, 18, 'x'); b('Prateleira dos sapatos', 'CP18', 18, 18, 130, W - 36, D - 18, 18, 'x');
        b('Prateleira de cima', 'CP18', 0, 18, H - 120, W, 230, 18, 'x'); for (const x of [30, W - 48]) b.poli('Esquadro (triângulo)', 'CP18', 'x', x, 18, [[18, H - 280], [18, H - 120], [178, H - 120]]); b('Régua dos cabides', 'R12', 0, 18, H - 400, W, 12, 92, 'x');
      },
      hw: ({ W }) => [h('cabide', Math.floor((W - 120) / 150) + 1), h('cola', 1), h('verniz', 2), h('buchas', 4)],
      nota: ({ W, H }) => ({ txt: `Leva ${Math.floor((W - 120) / 150) + 1} cabides, a ${H - 354} mm do chão. Tem de ficar preso à parede em quatro pontos: com casacos pendurados, tomba para a frente.`, mau: false }),
      passos: ['Corta as peças. O painel de costas é grande: pede o corte na loja ou usa guia e apoio dos dois lados.', 'Marca no painel a posição do banco, da prateleira e da régua.', 'Monta o banco: lados, prateleira dos sapatos e assento, com cola e parafusos.', 'Aparafusa o banco ao painel, por trás.', 'Fixa os esquadros e a prateleira de cima, também por trás, e aperta a prateleira aos esquadros por cima.', 'Cola a régua dos cabides e aperta-a pela frente com parafusos de 20 mm. Os de 30 mm furam o painel. Depois lixa e enverniza tudo.', 'Encosta à parede, confere o prumo e fixa em quatro pontos, dois deles na zona da régua.', 'Aparafusa os cabides a 150 mm uns dos outros.'] },
    { id: 'espelho', cat: 'interior', nome: 'Espelho com prateleira', nivel: 2, horas: 5, ferr: ['esquadria', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Moldura larga com encaixe atrás para o espelho e uma prateleira estreita em baixo.',
      par: [['W', 'Largura', 500, 400, 650], ['H', 'Altura', 800, 600, 1100]],
      build({ W, H }, b) {
        for (const x of [0, W - 40]) b('Aro de trás, ao alto', 'R22', x, 0, 0, 40, 22, H, 'z'); for (const z of [0, H - 40]) b('Aro de trás, deitado', 'R22', 40, 0, z, W - 80, 22, 40, 'x');
        for (const x of [0, W - 92]) b('Moldura ao alto', 'R12', x, 22, 0, 92, 12, H, 'z'); for (const z of [0, H - 92]) b('Moldura deitada', 'R12', 92, 22, z, W - 184, 12, 92, 'x');
        b('Prateleira', 'R12', 0, 34, 70, W, 92, 12, 'x'); for (const x of [30, W - 42]) b.poli('Esquadro (triângulo)', 'R12', 'x', x, 12, [[34, 10], [34, 70], [94, 70]]);
      },
      hw: ({ W, H }) => [h('espelho', Math.ceil((W - 84) * (H - 84) / 1e4)), h('cola', 1), h('verniz', 1), h('buchas', 4)],
      nota: ({ W, H }) => ({ txt: `Encomenda o espelho com ${W - 84} × ${H - 84} mm e 4 mm de espessura: o encaixe tem 2 mm de folga a toda a volta. Ficam à vista ${W - 184} × ${H - 184} mm. Confirma a medida com a moldura já feita.`, mau: false }),
      passos: ['Corta as peças da moldura e confere que os pares são iguais.', 'Cola a moldura da frente aos aros de trás, com as juntas desencontradas. São os aros que unem os cantos.', 'Aparafusa por trás, com parafusos de 30 mm, e confere as diagonais.', 'Cola a prateleira e aparafusa-a por trás. Cola os esquadros por baixo e aparafusa-os por cima, através da prateleira.', 'Lixa e enverniza antes de pôr o vidro.', 'Mede o encaixe e encomenda o espelho. Usa luvas ao manuseá-lo.', 'Assenta o espelho com tiras de feltro e prende-o atrás com oito taliscas de madeira, sem apertar o vidro.', 'Pendura a moldura pelos aros, em quatro pontos, nunca por um só prego.'] },
    { id: 'candeeiro', cat: 'interior', nome: 'Candeeiro de pé com mesinha', nivel: 3, horas: 8, ferr: ['serra', 'esquadria', 'berbequim', 'lixadora'],
      desc: 'Poste com braço para a luz e um tampo pequeno a meia altura, ao lado do sofá.',
      par: [['H', 'Altura do poste', 1500, 1300, 1700], ['m', 'Altura da mesinha', 550, 450, 650]],
      build({ H, m }, b) {
        for (const z of [0, 18]) b('Base', 'CP18', 0, 0, z, 420, 400, 18, 'x'); b('Poste', 'P44', 40, 178, 36, 44, 44, H - 36, 'z'); b('Braço', 'P44', 40, 178, H, 360, 44, 44, 'x');
        const k = 200, e = 44 * Math.SQRT2; b.poli('Escora (pontas a 45°)', 'P44', 'y', 178, 44, [[84, H - k], [84 + k, H], [84 + k - e, H], [84, H - k + e]]);
        b('Travessa da mesinha', 'R27', 84, 50, m - 62, 27, 300, 44, 'y'); b('Pé da mesinha', 'P44', 330, 178, 36, 44, 44, m - 54, 'z'); b('Tampo da mesinha', 'CP18', 84, 50, m - 18, 320, 300, 18, 'x');
      },
      hw: () => [h('suspe', 1), h('abajur', 1), h('borr', 4), h('cola', 1), h('verniz', 1)],
      nota: () => ({ txt: 'Usa um cabo de suspensão já montado, com ficha, interruptor e marcação CE, e uma lâmpada LED até 10 W. Não faças ligações elétricas dentro da madeira e deixa 100 mm entre a lâmpada e qualquer peça. O cabo de 1,8 m fica justo: conta com uma extensão.', mau: false }),
      passos: ['Corta as peças e cola as duas placas da base uma à outra.', 'Aparafusa o poste por baixo da base, com dois parafusos de 120 mm e cola, e confere o prumo.', 'Fixa o braço ao topo do poste com dois parafusos de 120 mm e a escora ao canto dos dois, com um de 80 mm em cada ponta.', 'Aparafusa a travessa ao poste e o pé da mesinha por baixo da base, com parafusos de 80 mm.', 'Assenta o tampo na travessa e no pé, com cola e parafusos.', 'Lixa, enverniza e deixa secar.', 'Prende o cabo ao poste e ao braço com abraçadeiras, sem o apertar nem o furar, e pendura o abajur na ponta.', 'Puxa de leve pelo braço: se a base levantar, aumenta-a ou põe-lhe peso.'] },
    { id: 'discos', cat: 'interior', nome: 'Móvel para discos', nivel: 3, horas: 12, ferr: ['serra', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Dois vãos abertos para discos de vinil e um lado fechado com porta.',
      par: [['W', 'Largura', 900, 760, 1200], ['D', 'Profundidade', 360, 330, 420]],
      build({ W, D }, b) {
        const H = 744, v = (W - 54) / 2; b('Costas', 'CP5', 0, 0, 0, W, 5, H, 'x'); for (const z of [0, H - 18]) b('Base e topo', 'CP18', 0, 5, z, W, D, 18, 'x'); for (const x of [0, 18 + v, W - 18]) b('Ilharga e divisória', 'CP18', x, 5, 18, 18, D, H - 36, 'z');
        for (const x of [18, 36 + v]) b('Prateleira', 'CP18', x, 5, x === 18 ? 348 : 378, v, D, 18, 'x'); b('Porta', 'CP18', W / 2 + 1, D + 5, 2, W / 2 - 3, 18, H - 4, 'z');
      },
      hw: () => [h('dobr', 3), h('pux', 1), h('niv', 4), h('cola', 1), h('verniz', 1), h('buchas', 2)],
      nota: ({ W, D }) => { const v = (W - 54) / 2, f = Motor.flecha(v, D, 18, 75); return { txt: `Cada vão tem ${v} × ${D} mm e 330 mm de altura no vão mais baixo. Cheio de discos pesa cerca de 75 kg por metro: flecha estimada da prateleira de ${f.toFixed(1).replace('.', ',')} mm, para um limite de ${(v / 300).toFixed(1).replace('.', ',')} mm (L/300). Admite apoio simples, E = 6000 MPa e não conta a fluência.`, mau: f > v / 300 }; },
      passos: ['Mede a capa maior que tens. O desenho conta com 315 mm.', 'Corta as peças e marca as prateleiras: a da esquerda a 330 mm da base e a da direita a 360 mm.', 'Cola e aparafusa as prateleiras à divisória e depois às ilhargas. Ficam desencontradas 30 mm em altura, para os parafusos dos dois lados não baterem na divisória.', 'Fecha com base e topo, iguala as diagonais e fixa as costas com parafusos a cada 150 mm.', 'Fura a porta para as três dobradiças, ensaiando primeiro numa sobra, e afina as folgas.', ACAB, 'Monta os pés niveladores e o puxador. Com o móvel carregado não o arrastes.', 'Prende o móvel à parede em dois pontos.'] },
    { id: 'tv', cat: 'interior', nome: 'Móvel de TV', nivel: 3, horas: 12, ferr: ['serra', 'esquadria', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Móvel baixo com duas portas nos extremos e vão aberto ao centro para os aparelhos.',
      par: [['W', 'Largura', 1500, 1200, 1800], ['D', 'Profundidade', 400, 350, 450], ['H', 'Altura', 480, 420, 550]],
      build({ W, D, H }, b) {
        const v = (W - 72) / 3; b('Costas', 'CP5', 0, 0, 100, W, 5, H - 100, 'x'); for (const z of [100, H - 18]) b('Base e topo', 'CP18', 0, 5, z, W, D, 18, 'x'); for (let i = 0; i < 4; i++) b('Ilharga e divisória', 'CP18', i * (v + 18), 5, 118, 18, D, H - 136, 'z');
        b('Prateleira', 'CP18', 36 + v, 5, Math.round((100 + H) / 2) - 9, v, D - 20, 18, 'x'); for (const x of [1.5, W - v - 28.5]) b('Porta', 'CP18', x, D + 5, 102, v + 27, 18, H - 104, 'z');
        for (const x of [30, W / 2 - 22, W - 74]) for (const y of [35, D - 69]) b('Pé', 'P44', x, y, 0, 44, 44, 100, 'z');
      },
      hw: () => [h('dobr', 4), h('pux', 2), h('cola', 1), h('verniz', 1), h('buchas', 2)],
      nota: ({ W, H }) => ({ txt: `Vão central de ${Math.round((W - 72) / 3)} mm. Pousa a televisão sobre as divisórias, até 30 kg, e prende-a à parede se houver crianças. Altura da face de cima: ${H} mm.`, mau: false }),
      passos: ['Mede os aparelhos e deixa 50 mm livres para o calor.', 'Corta as peças e marca as quatro peças verticais na base e no topo.', 'Fura os pés e aparafusa-os já à base, por cima, com dois parafusos de 80 mm e cola. Depois do móvel montado, a aparafusadora não chega a todos.', 'Aparafusa a prateleira às duas divisórias centrais e depois todas as verticais à base e ao topo.', 'Iguala as diagonais e fixa as costas. Abre dois furos de 60 mm para cabos e ventilação.', 'Fura as portas para as dobradiças, monta-as e afina as folgas.', ACAB, 'Encosta à parede, nivela e prende em dois pontos.'] },
    { id: 'toalheiro', cat: 'interior', nome: 'Escada para toalhas', nivel: 1, horas: 3, ferr: ['esquadria', 'berbequim', 'lixadora'],
      desc: 'Escada decorativa com degraus redondos, encostada e presa à parede.',
      par: [['W', 'Largura', 450, 350, 600], ['H', 'Altura', 1700, 1300, 2000], ['n', 'Varões', 5, 3, 6, 1]],
      build({ W, H, n }, b) { for (const x of [0, W - 27]) b('Montante', 'R27', x, 0, 0, 27, 44, H, 'z'); for (let i = 0; i < n; i++) b('Varão', 'V28', 27, 8, 250 + i * (H - 400) / (n - 1), W - 54, 28, 28, 'x'); },
      hw: ({ n }) => [h('borr', 2), h('cola', 1), h('verniz', 1), h('buchas', 2)],
      nota: ({ H, n }) => ({ txt: `Varões a cada ${Math.round((H - 400) / (n - 1))} mm. Serve só para toalhas: não é uma escada e não aguenta uma pessoa. Prende-a em cima para não escorregar.`, mau: false }),
      passos: ['Corta os montantes e os varões, todos com o mesmo comprimento.', 'Marca os furos nos dois montantes, encostados um ao outro.', 'Fura os montantes com 4 mm e os topos dos varões com 2,5 mm, para não racharem.', 'Monta com cola e um parafuso por ponta, sobre uma superfície plana.', 'Corta a ponta de baixo dos montantes a 10° para assentar bem no chão.', 'Lixa e aplica três demãos de verniz resistente à humidade, também nos topos.', 'Cola os pés de borracha e prende a parte de cima à parede em dois pontos.'] },
    { id: 'cabeceirasusp', cat: 'interior', nome: 'Mesa de cabeceira suspensa', nivel: 2, horas: 4, ferr: ['serra', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Dois nichos abertos, fixados à parede, sem pernas.',
      par: [['W', 'Largura', 500, 350, 650], ['D', 'Profundidade', 300, 220, 350], ['H', 'Altura', 250, 200, 350]],
      build({ W, D, H }, b) {
        for (const z of [0, H - 18]) b('Base e topo', 'CP18', 0, 0, z, W, D, 18, 'x'); for (const x of [0, W - 18]) b('Ilharga', 'CP18', x, 0, 18, 18, D, H - 36, 'y'); b('Travessa de fixação', 'CP18', 18, 0, H - 98, W - 36, 18, 80, 'x'); b('Divisória', 'CP18', W / 2 - 9, 18, 18, 18, D - 18, H - 36, 'y');
      },
      hw: () => [h('cola', 1), h('verniz', 1), h('buchas', 3)],
      nota: () => ({ txt: 'Conta com 12 kg no máximo, em parede de tijolo ou betão. Em gesso cartonado, fixa-a aos montantes ou a um reforço. Não te apoies nela para levantar.', mau: false }),
      passos: ['Corta as peças e marca a divisória ao centro.', 'Cola e aparafusa a travessa às ilhargas, encostada ao topo.', 'Junta base e topo, com as cabeças escareadas e tapadas, e confere as diagonais.', 'Coloca a divisória, aparafusada por baixo e pela travessa.', ACAB, 'Marca a altura do colchão, nivela e fixa pela travessa em três pontos.'] },
    { id: 'especiarias', cat: 'interior', nome: 'Porta-especiarias de parede', nivel: 1, horas: 3, ferr: ['esquadria', 'berbequim', 'lixadora'],
      desc: 'Prateleiras estreitas com resguardo, para frascos pequenos.',
      par: [['W', 'Largura', 400, 250, 600], ['n', 'Prateleiras', 4, 3, 6, 1]],
      build({ W, n }, b) {
        for (const x of [0, W - 12]) b('Lado', 'R12', x, 0, 0, 12, 92, n * 130 + 12, 'z'); for (let i = 0; i <= n; i++) b('Prateleira e topo', 'R12', 12, 0, i * 130, W - 24, 92, 12, 'x'); for (let i = 0; i < n; i++) b('Resguardo', 'R22', 12, 70, i * 130 + 12, W - 24, 22, 40, 'x');
        b('Régua de fixação', 'R22', 12, 0, n * 130 - 40, W - 24, 22, 40, 'x');
      },
      hw: ({ n }) => [h('cola', 1), h('verniz', 1), h('buchas', 2)],
      nota: () => ({ txt: 'Espaço útil de 70 mm de fundo e 118 mm de altura por prateleira (78 mm atrás, na de cima). Mede o teu frasco mais alto. Afasta-o do fogão: o calor estraga as especiarias.', mau: false }),
      passos: ['Corta as peças e marca as prateleiras nos dois lados, encostados um ao outro.', 'Cola e aparafusa as prateleiras a um dos lados, com furo prévio de 2 mm, e fecha com o outro.', 'Coloca os resguardos à face da frente e a régua de fixação por baixo do topo.', 'Confere a esquadria e deixa secar.', 'Lixa e enverniza.', 'Fixa à parede pela régua, em dois pontos.'] },
    { id: 'velas', cat: 'jogos', nome: 'Conjunto de castiçais', nivel: 1, horas: 2, ferr: ['esquadria', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Castiçais baixos, de alturas diferentes, para velas pequenas em copo.',
      par: [['n', 'Castiçais', 3, 2, 3, 1]],
      build({ n }, b) { for (let i = 0; i < n; i++) { const x = i * 120; b('Base', 'R12', x, 0, 0, 92, 92, 12, 'x'); for (let j = 0; j <= i; j++) b('Bloco', 'P50', x + 11, 11, 12 + j * 50, 70, 70, 50, 'x'); } },
      hw: () => [h('cola', 1)],
      nota: () => ({ txt: 'Usa sempre um copo de vidro ou de metal entre a vela e a madeira e nunca deixes a chama sozinha. Para decoração permanente, prefere velas LED. Não apliques verniz junto à chama.', mau: false }),
      passos: ['Corta os blocos e as bases com batente. Prende sempre a peça.', 'Cola os blocos uns aos outros, com a mesma direção do veio, e aperta com grampos.', 'Fura o bloco de cima ao centro, com broca de 40 mm e 15 mm de fundo, ou com o diâmetro do teu copo mais 1 mm.', 'Cola e aparafusa a base por baixo.', 'Lixa até grão 180 e deixa a madeira ao natural.'] },
    { id: 'vaso', cat: 'jogos', nome: 'Vaso de ripas', nivel: 2, horas: 3, ferr: ['esquadria', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Vaso hexagonal para flores secas, ou com um frasco de vidro lá dentro.',
      par: [['H', 'Altura', 280, 200, 400]],
      build({ H }, b) {
        const R = 92 / Math.sqrt(3), hex = [0, 1, 2, 3, 4, 5].map(i => [Math.cos((i + 1) * Math.PI / 3) * R + 80, Math.sin((i + 1) * Math.PI / 3) * R + 80]); for (let i = 0; i < 3; i++) b.poli('Fundo hexagonal', 'R12', 'z', i * 12, 12, hex);
        for (let i = 0; i < 6; i++) { const a = (i + .5) * Math.PI / 3, c = Math.cos(a), s = Math.sin(a), p = (r, t) => [80 + r * c - t * s, 80 + r * s + t * c]; b.poli('Ripa', 'R22', 'z', 0, H, [p(46, -20), p(46, 20), p(68, 20), p(68, -20)], true); }
      },
      hw: () => [h('cola', 1), h('verniz', 1)],
      nota: ({ H }) => ({ txt: `Cabe um frasco até 85 mm de diâmetro. A madeira não é estanque: para flores com água usa sempre o frasco. Altura interior de ${H - 36} mm.`, mau: false }),
      passos: ['Corta três quadrados da régua e cola-os uns sobre os outros.', 'Marca o hexágono com 92 mm entre faces e corta os lados a 60°.', 'Corta as seis ripas iguais e lixa-as antes de montar.', 'Cola cada ripa a uma face do fundo e prende-a com dois parafusos, a 6 e a 30 mm da ponta de baixo, com furo prévio.', 'Aperta em volta com uma cinta ou elástico até a cola secar.', 'Enverniza e coloca o frasco de vidro.'] },
    { id: 'poltronacorda', cat: 'interior', nome: 'Poltrona com assento de corda', nivel: 3, horas: 20, ferr: ['esquadria', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Estrutura de pinho, costas inclinadas a 15° e assento e costas em corda enrolada e entrelaçada.',
      par: [['W', 'Largura', 700, 640, 780], ['D', 'Profundidade', 700, 660, 760], ['H', 'Altura das costas', 880, 820, 950]],
      build({ W, D, H }, b) {
        for (const e of [0, 1]) {
          const X = (x, d) => e ? W - x - d : x; for (const y of [0, D - 70]) b('Perna', 'P50', X(20, 50), y, 0, 50, 70, 550, 'z'); b('Braço', 'P50', X(0, 70), 0, 550, 70, D, 50, 'y'); b('Travessa lateral', 'P50', X(20, 50), 70, 280, 50, D - 140, 70, 'y');
          b('Calço da travessa da frente', 'R27', X(70, 27), D - 65, 286, 27, 60, 44, 'y');
          b.poli('Montante das costas', 'P50', 'x', X(70, 50), 50, [[costas(260) - 36.235, 260], [costas(H) - 36.235, H], [costas(H) + 36.235, H], [costas(260) + 36.235, 260]]);
        }
        b('Travessa do assento', 'P50', 70, D - 60, 330, W - 140, 50, 70, 'x'); b('Travessa do assento', 'P50', 70, 120, 280, W - 140, 50, 70, 'x');
        const l = D - 230, m = 50 / l, v = 70 * Math.hypot(1, m); b.poli('Esticador do assento', 'P50', 'x', W / 2 - 25, 50, [[170, 245], [D - 60, 295], [D - 60, 295 + v], [170, 245 + v]]);
        const s = Math.sin(Math.PI / 12), c = Math.cos(Math.PI / 12); for (const z of [460, H - 45]) { const y = costas(z), p = (i, j) => [y - s * i + c * j, z + c * i + s * j]; b.poli('Travessa das costas', 'P50', 'x', 120, W - 240, [p(-35, -25), p(35, -25), p(35, 25), p(-35, 25)], true); }
      },
      hw: ({ W, D, H }) => [h('esq', 4), h('cordapp', Math.ceil((W - 240) / 10 * (2 * (D - 130) + 2 * (H - 505) + 480) / 1000 * 1.15)), h('cola', 1), h('verniz', 1)],
      nota: () => ({ txt: 'O assento vai de 400 mm à frente a 350 mm atrás. É uma cadeira: todas as ligações contam. Experimenta-a primeiro com sacos de areia e reaperta-a ao fim de um mês. Não foi calculada nem ensaiada.', mau: false }),
      passos: ['Corta as peças direitas e agrupa-as. Corta os montantes das costas com as duas pontas paralelas, a 15°.', 'Monta as duas laterais em espelho: pernas, travessa lateral e braço, com cola e parafusos de 120 mm. Escareia fundo para os parafusos pegarem bem na segunda peça.', 'Aparafusa um calço por dentro de cada perna da frente, com o topo a 330 mm do chão.', 'Une as laterais com as duas travessas do assento. A da frente pousa nos calços. Reforça a de trás com esquadros.', 'Aparafusa o esticador entre as duas travessas. É ele que impede a corda de as puxar uma para a outra.', 'Monta as costas à parte, com os montantes e as duas travessas, e fixa-as às travessas laterais e aos braços, com dois parafusos de 80 mm em cada ponto, apertados pelo lado de dentro.', 'Boleia todas as arestas onde passa a corda, com raio de 5 mm, lixa e enverniza. Deixa secar por completo.', 'Prende a corda com um agrafo ou nó e enrola-a entre as travessas do assento, a cada 10 mm e sempre muito esticada.', 'Entrelaça a segunda passagem na perpendicular, por cima e por baixo. Repete nas costas.', 'Ensaia com 50 kg e depois com 100 kg de sacos, durante uma hora, antes de te sentares.'] },
    { id: 'relogio', cat: 'jogos', nome: 'Relógio de parede', nivel: 1, horas: 3, ferr: ['esquadria', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Mostrador octogonal de tábuas coladas, com espaço atrás para o mecanismo.',
      par: [['n', 'Tábuas', 3, 3, 4, 1]],
      build({ n }, b) {
        const W = n * 92, c = Math.min(88, Math.round(W * .293)); for (const x of [W / 2 - 70, W / 2 + 30]) b('Travessa de trás', 'R22', x, 0, 20, 40, 22, W - 40, 'z');
        b.poli('Tábua de canto (cortes a 45°)', 'R12', 'y', 22, 12, [[0, 92], [W, 92], [W, c], [W - c, 0], [c, 0], [0, c]]); b.poli('Tábua de canto (cortes a 45°)', 'R12', 'y', 22, 12, [[0, W - 92], [W, W - 92], [W, W - c], [W - c, W], [c, W], [0, W - c]]);
        for (let i = 1; i < n - 1; i++) b('Tábua do meio', 'R12', 0, 22, i * 92, W, 12, 92, 'x');
      },
      hw: ({ n }) => [h('meca', 1), h('cola', 1), h('verniz', 1)],
      nota: ({ n }) => ({ txt: `Mostrador de ${n * 92} mm. Escolhe um mecanismo com rosca de 18 mm ou mais, porque a madeira tem 12 mm, e com caixa até 56 mm de largura e 20 mm de fundo. Se tiveres uma prancha com a casca, usa-a no lugar das tábuas.`, mau: false }),
      passos: ['Corta as tábuas à medida e cola-as lado a lado, com grampos. Não uses parafusos nas juntas.', 'Marca o centro e corta os quatro cantos a 45°.', 'Cola e aparafusa por trás as duas travessas, com 60 mm livres entre elas para o mecanismo.', 'Traça uma circunferência. Marca o raio seis vezes ao longo dela: são as horas pares. Divide cada arco ao meio para as ímpares.', 'Fura o centro com o diâmetro da rosca e faz as marcas das horas com broca de 6 mm, a 4 mm de fundo.', 'Lixa até grão 180, enverniza e deixa secar.', 'Monta o mecanismo e os ponteiros, todos às 12, e acerta a hora.'] },
    { id: 'tear', cat: 'jogos', nome: 'Tear de mesa', nivel: 2, horas: 4, ferr: ['esquadria', 'berbequim', 'lixadora'],
      desc: 'Tear vertical para tapeçaria, com pés e escoras. Inclui régua e duas navetas.',
      par: [['W', 'Largura', 500, 350, 700], ['H', 'Altura', 600, 420, 800]],
      build({ W, H }, b) {
        for (const e of [0, 1]) { const X = x => e ? W - x - 27 : x; b('Pé', 'R27', X(0), 0, 0, 27, 260, 44, 'y'); b('Montante', 'R27', X(27), 108, 0, 27, 44, H, 'z'); const q = 44 * Math.SQRT2; b.poli('Escora (pontas a 45°)', 'R27', 'x', X(0), 27, [[12, 44], [122, 154], [122 + q, 154], [12 + q, 44]]); }
        for (const z of [60, H - 54]) b('Travessa dos fios', 'R27', 27, 152, z, W - 54, 27, 44, 'x');
        b('Régua de separar os fios', 'R22', 54, 110, 0, W - 108, 22, 40, 'x'); for (const z of [40, 80]) b('Naveta', 'R22', 60, 110, z, 120, 22, 40, 'x');
      },
      hw: ({ W }) => [h('pregos', 2 * (Math.floor((W - 108) / 8) + 1)), h('cola', 1)],
      nota: ({ W, H }) => ({ txt: `Área de tecer de cerca de ${W - 108} × ${H - 158} mm, com ${Math.floor((W - 108) / 8) + 1} fios a cada 8 mm.`, mau: false }),
      passos: ['Corta as peças e lixa-as muito bem: qualquer farpa prende o fio.', 'Aparafusa cada montante à face de dentro do seu pé, a esquadro, com dois parafusos.', 'Cola as escoras ao pé e ao montante e aperta cada uma ao montante com dois parafusos.', 'Une as duas laterais com as travessas dos fios e confere as diagonais.', 'Marca as duas travessas de 8 em 8 mm, fura com 1 mm e crava os pregos até ficarem 10 mm de fora, um pouco inclinados para fora.', 'Arredonda a régua e adelgaça as navetas para 10 mm, com entalhe nas pontas para o fio.', 'Monta a teia com tensão igual em todos os fios, do centro para os lados.'] },
    { id: 'galo', cat: 'jogos', nome: 'Jogo do galo', nivel: 1, horas: 2, ferr: ['esquadria', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Tabuleiro de três tábuas com dez peças. Bom para aproveitar sobras.', par: [],
      build(_, b) {
        for (const x of [26, 210]) b('Travessa de baixo', 'R22', x, 10, 0, 40, 256, 22, 'y'); for (let i = 0; i < 3; i++) b('Tábua', 'R12', 0, i * 92, 22, 276, 92, 12, 'x');
        for (let i = 0; i < 10; i++) b('Peça do jogo', 'R22', (i % 3) * 92 + 26, (Math.floor(i / 3) % 3) * 92 + 26, i < 9 ? 34 : 56, 40, 40, 22, 'x');
      },
      hw: () => [h('cola', 1), h('verniz', 1)],
      nota: () => ({ txt: 'Tabuleiro de 276 × 276 mm, com casas de 92 mm. As peças têm 40 mm: se for para crianças com menos de 3 anos, faz peças maiores, porque estas podem ser levadas à boca.', mau: false }),
      passos: ['Corta as três tábuas e une-as por baixo com as duas travessas, com cola e parafusos. As juntas já fazem duas das linhas.', 'Marca as outras duas linhas a 92 e 184 mm e abre-as com serrote, a 2 mm de fundo.', 'Corta as dez peças com um batente. Prende sempre a ripa: nunca segures à mão peças de 40 mm junto ao disco.', 'Desenha uma cruz em cinco e um círculo nas outras cinco, com ferro de queimar ou tinta.', 'Arredonda todas as arestas, lixa a grão 180 e aplica verniz indicado para brinquedos (EN 71-3).'] },
    { id: 'torre', cat: 'jogos', nome: 'Torre de blocos', nivel: 1, horas: 4, ferr: ['esquadria', 'lixadora'],
      desc: 'Jogo de equilíbrio: tira-se um bloco de cada vez e põe-se no topo.',
      par: [['n', 'Camadas', 18, 12, 18, 1]],
      build({ n }, b) { for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) i % 2 ? b('Bloco', 'R27', j * 44, 0, i * 27, 44, 132, 27, 'y') : b('Bloco', 'R27', 0, j * 44, i * 27, 132, 44, 27, 'x'); },
      hw: () => [h('alim', 1)],
      nota: ({ n }) => ({ txt: `${n * 3} blocos e ${n * 27} mm de altura. O comprimento do bloco tem de ser três vezes a largura real da ripa: mede-a antes de cortar.`, mau: false }),
      passos: ['Mede a largura da ripa em vários pontos e multiplica por três: é o comprimento do bloco.', 'Corta todos os blocos com o mesmo batente e a ripa bem presa.', 'Empilha quatro camadas e confirma que ficam quadradas.', 'Lixa as faces largas a grão 180 e quebra as arestas. Os blocos têm de deslizar.', 'Passa uma camada fina de óleo e limpa o excesso. O verniz faria os blocos colar.', 'Joga no chão ou numa mesa baixa, longe de vidros.'] },
    { id: 'chaves', cat: 'interior', nome: 'Porta-chaves com prateleira', nivel: 1, horas: 2, ferr: ['esquadria', 'berbequim', 'lixadora'],
      desc: 'Ganchos para chaves e uma prateleira estreita para o correio, à entrada.',
      par: [['L', 'Comprimento', 400, 250, 700]],
      build({ L }, b) { b('Costas', 'R12', 0, 0, 0, L, 12, 92, 'x'); b('Prateleira', 'R12', 0, 0, 92, L, 92, 12, 'x'); for (const x of [20, L - 32]) b.poli('Esquadro (triângulo)', 'R12', 'x', x, 12, [[12, 32], [12, 92], [72, 92]]); },
      hw: ({ L }) => [h('gancho', Math.floor((L - 100) / 60) + 1), h('cola', 1), h('verniz', 1), h('buchas', 2)],
      nota: ({ L }) => ({ txt: `Leva ${Math.floor((L - 100) / 60) + 1} ganchos, a cada 60 mm.`, mau: false }),
      passos: ['Corta as peças. Os dois esquadros saem de um quadrado de 60 mm cortado na diagonal.', 'Cola a prateleira sobre as costas e aparafusa-a por cima.', 'Cola os esquadros e prende-os com um parafuso por trás, com furo prévio de 2 mm.', 'Lixa e enverniza.', 'Marca os ganchos, fura com 1,5 mm e enrosca-os à mão.', 'Fixa à parede em dois pontos, com buchas adequadas ao suporte.'] },
    { id: 'passaros', cat: 'jardim', nome: 'Casa para pássaros', nivel: 2, horas: 4, ferr: ['esquadria', 'berbequim', 'lixadora'],
      desc: 'Caixa-ninho com telhado inclinado e fundo que sai para limpar.',
      par: [['W', 'Largura', 140, 130, 180]],
      build({ W }, b) {
        const k = 50, t = 26 / 116, a = Math.atan(t), c = Math.cos(a), s = Math.sin(a), top = y => k + 276 - y * t, z = k + 184;
        b('Régua de fixação', 'R22', W / 2 - 20, -22, 0, 40, 22, 380, 'z'); b('Fundo (sem cola)', 'R12', 12, 12, k, W - 24, 92, 12, 'x');
        for (const q of [k, k + 92]) { for (const x of [0, W - 12]) b('Lado', 'R12', x, 0, q, 12, 116, 92, 'y'); for (const y of [0, 104]) b('Frente e costas', 'R12', 12, y, q, W - 24, 12, 92, 'x'); }
        for (const x of [0, W - 12]) b.poli('Lado de cima (inclinado)', 'R12', 'x', x, 12, [[116, z], [0, z], [0, top(0)], [116, top(116)]]);
        b.poli('Costas de cima (aresta a 13°)', 'R12', 'x', 12, W - 24, [[0, z], [0, top(0)], [12, top(12)], [12, z]], true); b.poli('Frente de cima (a abrir)', 'R12', 'x', 12, W - 24, [[104, z], [104, top(104)], [116, top(116)], [116, z]], true);
        for (const i of [0, 92]) { const y = i * c, q = top(0) - i * s; b.poli('Tábua do telhado', 'R12', 'x', -15, W + 30, [[y, q], [y + 92 * c, q - 92 * s], [y + 92 * c + 12 * s, q - 92 * s + 12 * c], [y + 12 * s, q + 12 * c]], true); }
      },
      hw: () => [h('cola', 1), h('oleo', 1)],
      nota: ({ W }) => ({ txt: `Por dentro tem ${W - 24} × 92 mm. Com entrada de 28 a 32 mm serve para chapins. Não uses madeira tratada nem acabamento por dentro. A cola D3 não aguenta chuva contínua: para o exterior prefere D4.`, mau: false }),
      passos: ['Corta as peças. A frente de cima sai da régua inteira e depois abre-se para 69 mm na face de dentro, com a aresta a 13°, com serra de mesa ou serrote.', 'Fura a entrada na segunda tábua da frente, com broca craniana de 28 a 32 mm e o centro a 130 mm acima do fundo.', 'Risca a face de dentro da frente, para as crias conseguirem trepar.', 'Monta as paredes, fila a fila, com cola e dois parafusos por canto.', 'Faz quatro furos de 6 mm no fundo e prende-o só com parafusos, para o tirares na limpeza.', 'Cola e aparafusa o telhado e veda a junta das duas tábuas.', 'Aplica óleo só por fora e deixa arejar duas semanas.', 'Cola e aparafusa a régua às costas da caixa. Depois prende-a a uma parede ou tronco, a 2 ou 3 m do chão, longe do alcance de gatos e virada entre norte e nascente.'] },
    { id: 'tabua', cat: 'interior', nome: 'Tábua de cozinha', nivel: 2, horas: 4, ferr: ['esquadria', 'grampos', 'lixadora', 'plaina'],
      desc: 'Ripas de faia coladas lado a lado, com 10 mm a mais em cada ponta para acertar.',
      par: [['L', 'Comprimento final', 380, 250, 600], ['n', 'Ripas', 6, 4, 10, 1]],
      build({ L, n }, b) { for (let i = 0; i < n; i++) b('Ripa (em bruto)', 'F40', 0, i * 40, 0, L + 20, 40, 30, 'x'); },
      hw: () => [h('colad4', 1), h('alim', 1), h('borr', 4)],
      passos: ['Corta as ripas e dispõe-nas com os anéis alternados, para reduzir o empeno.', 'Passa a plaina nas faces de colagem até não se ver luz entre elas.', 'Confirma no rótulo que a cola serve para contacto alimentar. Aplica em todas as juntas e aperta com grampos por cima e por baixo.', 'Raspa o excesso ao fim de 30 minutos e respeita o tempo de cura indicado na cola.', 'Aplaina as faces, corta as pontas à medida final e boleia as arestas.', 'Lixa até grão 220, humedece, deixa secar e volta a lixar.', 'Aplica o óleo até a madeira deixar de absorver.'] },
    { id: 'engraxar', cat: 'interior', nome: 'Caixa de engraxar', nivel: 1, horas: 3, ferr: ['esquadria', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Um lado para escovas e outro para latas de pomada, com tampa encaixada. Podes fazê-la mais alta e juntar um apoio para o pé.',
      par: [['L', 'Comprimento', 360, 320, 420], ['n', 'Tábuas em altura', 1, 1, 2, 1], ['a', 'Apoio do pé (0 não, 1 sim)', 0, 0, 1, 1]],
      antes: { n: 2, a: 1 },
      build({ L, n, a }, b) {
        const t = 12 + n * 92, baixa = n === 1 && !a;
        for (const y of [0, 92]) b('Tábua do fundo', 'R12', 0, y, 0, L, 92, 12, 'x');
        for (let i = 0; i < n; i++) { const z = 12 + i * 92; for (const y of [0, 172]) b('Tábua do lado', 'R12', 0, y, z, L, 12, 92, 'x'); for (const x of [0, L - 12]) b('Tábua do topo', 'R12', x, 12, z, 12, 160, 92, 'y'); }
        if (n > 1) for (const x of [12, L - 52]) for (const y of [12, 150]) b('Reforço de canto', 'R22', x, y, 12, 40, 22, 160, 'z');
        b('Divisória', 'R12', L - 134, 12, 12, 12, 160, 92, 'y');
        for (const y of [0, 92]) b('Tábua da tampa', 'R12', 0, y, t, L, 92, 12, 'x');
        if (baixa) for (const x of [14, L - 106]) b('Travessa da tampa', 'R12', x, 14, t - 12, 92, 156, 12, 'y'); else for (const x of [14, L - 54]) b('Travessa da tampa', 'R22', x, 14, t - 22, 40, 156, 22, 'y');
        if (a) { for (const x of [60, L - 82]) b('Calço do apoio', 'R22', x, 46, t + 12, 22, 92, 40, 'y'); b('Apoio do pé', 'R12', 50, 46, t + 52, L - 100, 92, 12, 'x'); }
      },
      hw: () => [h('cola', 1), h('verniz', 1)],
      nota: ({ L, n, a }) => ({ txt: `Espaço para escovas: ${L - 146} × 160 mm. Espaço para latas: 110 × 160 mm. Altura livre de ${n * 92} mm, ou ${n * 92 - (n === 1 && !a ? 12 : 22)} mm debaixo das travessas da tampa.${n > 1 ? ' Os reforços ocupam 40 × 22 mm em cada canto.' : ''}${a ? ' O apoio serve para pousar o pé estando sentado, não para subir.' : ''}`, mau: false }),
      passos: ({ n, a }) => [n > 1 ? 'Corta tudo menos as travessas da tampa. Separa os pares e confirma que têm o mesmo comprimento.' : 'Corta tudo menos as travessas da tampa. Separa os pares, confirma que têm o mesmo comprimento e lixa já as faces de dentro.',
        ...(n > 1 ? ['Monta os dois lados: duas tábuas encostadas, coladas na junta e aparafusadas a um reforço em cada ponta, recuado 12 mm da ponta e faceado por baixo. Dois parafusos por tábua em cada ponta.', 'Junta as tábuas dos topos entre os dois lados, com cola e dois parafusos por ponta. Desencontra-os em altura dos parafusos dos lados, para não baterem dentro do reforço.']
          : ['Cola os topos entre os lados e aperta com grampos. Quando as diagonais forem iguais, põe dois parafusos de 30 mm em cada canto, com furo prévio de 2 mm e escareado.']),
        'Confere outra vez as diagonais, cola o fundo e fixa cada tábua com quatro parafusos de 30 mm, com furo prévio de 2 mm, ao centro da espessura dos lados.', 'Experimenta as escovas e as latas e acerta a posição da divisória, sem a pôr debaixo das travessas da tampa. Prende-a com dois parafusos de 30 mm por lado.',
        `Mede a largura interior, desconta 4 mm e corta as travessas. Cola-as e aparafusa-as às tábuas da tampa, duas fixações por tábua${n === 1 && !a ? ', com os parafusos de 20 mm. Os de 30 mm furam a tampa' : ''}.`,
        ...(a ? ['Aparafusa os calços por baixo da tampa e depois o apoio por cima, com as cabeças bem escareadas para não riscarem o sapato.'] : []), 'Boleia as arestas, lixa e enverniza por dentro e por fora. A graxa mancha a madeira em bruto.', 'Levanta a caixa sempre por baixo: a tampa é só encaixada.'] },
    { id: 'banco', cat: 'jardim', nome: 'Banco de jardim', nivel: 2, horas: 5, ferr: ['esquadria', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Assento de réguas de deck com folga para a água escorrer.',
      par: [['W', 'Largura', 1200, 700, 1800], ['H', 'Altura', 450, 400, 500], ['n', 'Réguas do assento', 3, 3, 4, 1]],
      build({ W, H, n }, b) { exterior(b, W, H, n, 'Régua do assento'); },
      hw: ({ n, W }) => [h('oleo', 1)],
      passos: ['Corta as peças e trata todos os topos cortados com protetor. É por aí que a água entra.', 'Monta o aro antes das pernas, numa superfície plana: travessas longas entre as curtas, aparafusadas através das curtas.', 'Encosta as pernas por fora das travessas curtas, faceadas por cima, e aparafusa-as de dentro para fora. Junta os apoios intermédios, aparafusados através das travessas longas.', 'Confere que o banco assenta sem oscilar e que as diagonais são iguais.', 'Aparafusa as réguas com calços de 6 mm entre elas e furo prévio junto às pontas.', 'Boleia as arestas do assento e aplica duas demãos de óleo de exterior.'] },
    { id: 'mesajardim', cat: 'jardim', nome: 'Mesa de jardim', nivel: 2, horas: 7, ferr: ['esquadria', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Combina com o banco: a mesma estrutura, à altura de refeição.',
      par: [['W', 'Largura', 1500, 1000, 2200], ['H', 'Altura', 740, 700, 780], ['n', 'Réguas do tampo', 6, 5, 7, 1]],
      build({ W, H, n }, b) { exterior(b, W, H, n, 'Régua do tampo'); },
      hw: ({ n, W }) => [h('oleo', 2)],
      passos: ['Corta as peças e trata os topos cortados com protetor.', 'Monta o aro antes das pernas, numa superfície plana: travessas longas entre as curtas, aparafusadas através das curtas.', 'Encosta as pernas por fora das travessas curtas, faceadas por cima, e aparafusa-as de dentro para fora. Reparte os apoios intermédios e aparafusa-os através das travessas longas.', 'Confere as diagonais e se a mesa oscila. Se oscilar, junta escoras a 45° entre pernas e travessas.', 'Aparafusa as réguas do tampo com calços de 6 mm, começando pelas duas de fora.', 'Lixa o tampo, boleia as arestas e aplica duas demãos de óleo.'] },
    { id: 'poltrona', cat: 'jardim', nome: 'Poltrona de jardim', nivel: 2, horas: 7, ferr: ['esquadria', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Linhas direitas, braços largos e assento de réguas. Pede uma almofada nas costas.',
      par: [['n', 'Réguas do assento', 4, 4, 9, 1], ['D', 'Profundidade', 680, 580, 750], ['H', 'Altura das costas', 850, 840, 950]],
      build({ n, D, H }, b) {
        const W = 182 + n * 120 + (n - 1) * 6;
        for (const x of [0, W - 70]) { b('Perna traseira', 'B100', x, 21, 0, 70, 100, H, 'z'); b('Perna da frente', 'B100', x, D - 100, 0, 70, 100, 560, 'z'); }
        for (const x of [70, W - 91]) b('Travessa lateral', 'D120', x, 21, 260, 21, D - 21, 120, 'y');
        const L = W - 182; for (const y of [21, (D - 21) / 2 + 10, D - 21]) b('Travessa do assento', 'D120', 91, y, 260, L, 21, 120, 'x');
        for (let i = 0; i < n; i++) b('Régua do assento', 'D120', 91 + i * 126, 21, 380, 120, D - 21, 21, 'y');
        for (const z of [440, 580, 720]) b('Régua das costas', 'D120', 0, 0, z, W, 21, 120, 'x');
        for (const x of [0, W - 120]) b('Braço', 'D120', x, 121, 560, 120, D - 121, 21, 'y');
      },
      hw: () => [h('esq', 2), h('oleo', 1)],
      passos: ['Corta as peças e trata os topos cortados.', 'Monta o aro do assento antes das pernas: as três travessas entre as duas laterais, aparafusadas por fora.', 'Encosta as pernas por fora do aro e aparafusa-as de dentro para fora.', 'Aparafusa as réguas do assento com calços de 6 mm.', 'Fixa as réguas das costas por trás das pernas traseiras.', 'Assenta os braços sobre as pernas da frente e prende-os às traseiras com um esquadro por baixo.', 'Arredonda braços e frente do assento, lixa e aplica óleo. Com 8 ou 9 réguas fica um sofá de dois lugares.'],
      nota: ({ n }) => n > 6 ? { txt: `Com ${n} réguas o assento vence ${n * 126 - 6} mm entre laterais. Acrescenta um pé a meio da travessa central.`, mau: false } : null },
    { id: 'horta', cat: 'jardim', nome: 'Horta elevada', nivel: 1, horas: 4, ferr: ['esquadria', 'berbequim'],
      desc: 'Canteiro de réguas com fundo ventilado e manta geotêxtil.',
      par: [['W', 'Comprimento', 1200, 600, 2400], ['D', 'Largura', 600, 400, 1000], ['r', 'Fiadas', 3, 3, 6, 1]],
      build({ W, D, r }, b) {
        for (let i = 0; i < r; i++) { for (const y of [0, D - 21]) b('Régua longa', 'D120', 0, y, i * 120, W, 21, 120, 'x'); for (const x of [0, W - 21]) b('Régua curta', 'D120', x, 21, i * 120, 21, D - 42, 120, 'y'); }
        for (const x of [21, W - 91]) for (const y of [21, D - 121]) b('Prumo de canto', 'B100', x, y, 0, 70, 100, r * 120, 'z');
        for (const y of [21, D - 121]) b('Apoio do fundo', 'B100', 91, y, 0, W - 182, 100, 70, 'x');
        fila(91, W - 91, 120, 8, x => b('Régua do fundo', 'D120', x, 21, 70, 120, D - 42, 21, 'y'));
      },
      hw: ({ r, W, D }) => [h('geo', Math.ceil((W + 600) * (D + 600) / 1e5) / 10), h('agr', 1)],
      passos: ['Corta as réguas e trata os topos. Confirma com o fornecedor que o tratamento é adequado a hortícolas.', 'Aparafusa as réguas curtas a dois prumos de canto, começando pela fiada de baixo.', 'Une os dois lados com as réguas longas, fiada a fiada.', 'Encosta os apoios do fundo por dentro e aparafusa-os por fora, através das réguas longas de baixo. Aparafusa neles as réguas do fundo, com folga.', 'Forra com manta geotêxtil e agrafa-a abaixo do bordo.', 'Coloca o canteiro nivelado no sítio definitivo antes de encher. Cheio, não se move.'],
      nota: ({ W, r }) => W > 1500 && r > 3 ? { txt: 'Com este comprimento e altura, a terra empurra as réguas para fora. Junta um prumo a meio de cada lado longo.', mau: true } : null },
    { id: 'arrumo', cat: 'jardim', nome: 'Arrumo de alpendre', nivel: 3, horas: 12, ferr: ['serra', 'esquadria', 'berbequim', 'grampos'],
      desc: 'Móvel alto com prateleiras para lenha ou ferramentas. Tem topo plano: usa-o só em zona coberta.',
      par: [['W', 'Largura', 1100, 800, 1200], ['D', 'Profundidade', 550, 450, 700], ['H', 'Altura', 1700, 1400, 2000], ['n', 'Prateleiras', 3, 2, 4, 1]],
      build({ W, D, H, n }, b) {
        for (const x of [21, W - 91]) for (const y of [21, D - 100]) b('Prumo', 'B100', x, y, 0, 70, 100, H, 'z');
        const k = Math.floor((H + 6) / 126); for (let i = 0; i < k; i++) { const z = i * 126; for (const x of [0, W - 21]) b('Régua lateral', 'D120', x, 0, z, 21, D, 120, 'y'); b('Régua de costas', 'D120', 21, 0, z, W - 42, 21, 120, 'x'); }
        for (let i = 0; i < n; i++) { const z = 60 + Math.round(i * (H - 460) / (n - 1)); for (const y of [46, D - 75]) b('Apoio da prateleira', 'P50', 91, y, z, W - 182, 50, 70, 'x'); fila(91, W - 91, 120, 10, x => b('Régua da prateleira', 'D120', x, 21, z + 70, 120, D - 21, 21, 'y')); }
        b('Topo', 'CP18', 0, 0, H, W, D, 18, 'x');
      },
      hw: ({ n, H }) => [h('oleo', 3), h('buchas', 4)],
      passos: ['Confirma que o sítio é coberto e que o chão está nivelado.', 'Corta tudo e trata os topos. Marca nos quatro prumos a altura das prateleiras.', 'Aparafusa os apoios entre os prumos, com parafusos de 120 mm e furo prévio.', 'Levanta o conjunto, confere o prumo e reveste as costas com calços de 6 mm. São elas que travam o móvel.', 'Reveste as laterais e monta as réguas das prateleiras de baixo para cima, para teres espaço para a aparafusadora.', 'Aparafusa o topo e aplica duas demãos de óleo em todas as faces.', 'Fixa o móvel à parede em dois pontos antes de o carregar.'] },
    { id: 'lenha', cat: 'jardim', nome: 'Abrigo para lenha', nivel: 2, horas: 14, ferr: ['esquadria', 'berbequim', 'grampos'],
      desc: 'Estrado arejado, paredes de réguas com folga, telhado a cair para trás e nicho para gravetos.',
      par: [['W', 'Largura', 2000, 1500, 2300], ['D', 'Profundidade', 800, 650, 900], ['H', 'Altura dos pilares da frente', 1900, 1600, 2100], ['N', 'Largura do nicho', 450, 400, 600]],
      build({ W, D, H, N }, b) {
        const { P, xm, Zb, t, c, n } = abrigo({ W, D, H, N }), xs = Math.round(xm / 2) - 35;
        for (const x of [0, xm, W - 70]) { b('Pilar da frente', 'B100', x, D - 100, 0, 70, 100, H, 'z'); b('Pilar de trás', 'B100', x, 0, 0, 70, 100, Zb, 'z'); } b('Pilar de trás', 'B100', xs, 0, 0, 70, 100, Zb, 'z');
        estrado(b, W, D, P, [0, xm, W - 70], [0, xs, xm, W - 70], 15);
        for (let z = 30; z + 120 <= Zb; z += 150) { b('Régua de trás', 'D120', -21, -21, z, W + 42, 21, 120, 'x'); for (const x of [-21, W]) b('Régua lateral', 'D120', x, 0, z, 21, D, 120, 'y'); }
        for (let z = P + 9; z + 120 <= Zb; z += 150) b('Régua da divisória', 'D120', xm - 21, 0, z, 21, D, 120, 'y');
        for (const x of [xm + 70, W - 91]) b('Apoio da prateleira', 'D120', x, 0, P + 500, 21, D, 120, 'y'); fila(0, D, 120, 15, y => b('Régua da prateleira', 'D120', xm + 70, y, P + 620, W - 140 - xm, 120, 21, 'x'));
        b('Viga da frente', 'B100', -21, D - 100, H, W + 42, 100, 70, 'x'); b('Viga de trás', 'B100', -21, 0, Zb, W + 42, 100, 70, 'x');
        /* Caibros apoiados na aresta de trás de cada viga */
        const z = y => Zb + 70 + y * t, h = 70 / c, y0 = -150, y1 = D + 150; for (let i = 0; i < n; i++) b.poli('Caibro', 'P50', 'x', -21 + i * (W - 8) / (n - 1), 50, [[y0, z(y0)], [y1, z(y1)], [y1, z(y1) + h], [y0, z(y0) + h]]);
        const m = Math.ceil(((y1 - y0) / c - 40) / 380), s = t * c; for (let i = 0; i <= m; i++) { const d = i * ((y1 - y0) / c - 40) / m, y = y0 + d * c, q = z(y0) + h + d * s; b.poli('Ripa do telhado', 'R22', 'x', -71, W + 142, [[y, q], [y + 40 * c, q + 40 * s], [y + 40 * c - 22 * s, q + 40 * s + 22 * c], [y - 22 * s, q + 22 * c]], true); }
      },
      hw: p => { const { n } = abrigo(p); return [h('placa', Math.ceil((p.W + 142) / 720)), h('bloco', 2 * (Math.ceil(p.W / 600) + 1)), h('esq', 2 * n), h('estaca', 4), h('oleo', 4)]; },
      nota: ({ W, D, H }) => ({ txt: `Conta com cerca de ${Math.round(W * D * (H - 500) / 1e9 * 450 / 50) * 50} kg de lenha quando está cheio. Assenta-o em terreno firme, sobre os blocos, que não aparecem no desenho e somam à altura. Abre para a frente: não empilhes acima de 1,2 m sem travar os topos. O telhado leva placas onduladas, que também não aparecem no desenho. É uma construção de jardim, sem cálculo estrutural.`, mau: false }),
      passos: ['Escolhe um sítio plano, arejado e afastado de lareiras e grelhadores. Nivela duas filas de blocos, uma por baixo de cada viga do piso e respetivos pilares, com afastamento até 600 mm.', 'Corta as peças. Deixa caibros, ripas e placas do telhado para quando a estrutura estiver de pé e medida.', 'No chão, aparafusa cada viga do piso aos pilares do seu lado, com a face de baixo à face dos pilares. Confere a esquadria.', 'Põe os dois quadros de pé sobre os blocos, com escoras provisórias, e liga-os com os barrotes do piso.', 'Confere o nível e as diagonais e aparafusa as réguas do piso, com folga para o ar passar.', 'Aparafusa a viga da frente e a de trás ao topo dos pilares, com parafusos de 120 mm e furo prévio.', 'Monta as réguas de trás e dos lados, de baixo para cima, com um calço de 30 mm. São elas que travam o abrigo.', 'Monta a divisória pelo lado da lenha, para a carga encostar aos pilares.', 'Aparafusa os apoios e as réguas da prateleira do nicho.', 'Marca os caibros no sítio. Abre em cada apoio um entalhe de 10 mm de fundo, para assentarem numa faixa de 47 mm. Prende cada apoio com um parafuso de 120 mm, na vertical, e um esquadro.', 'Aparafusa as ripas do telhado aos caibros.', 'Cobre com as placas onduladas: começa pelo lado contrário ao vento dominante, sobrepõe uma onda e prende com os pregos ou parafusos indicados pelo fabricante, na crista da onda.', 'Aplica óleo nos cortes e nas peças que não são tratadas. Crava quatro estacas e prende-as aos pilares dos cantos, por causa do vento.'] },
    { id: 'bancada', cat: 'oficina', nome: 'Bancada de oficina', nivel: 2, horas: 8, ferr: ['serra', 'esquadria', 'berbequim', 'grampos'],
      desc: 'Pernas de 100 × 70, tampo duplo de 36 mm e prateleira inferior.',
      par: [['W', 'Largura', 1500, 1000, 2400], ['D', 'Profundidade', 650, 500, 800], ['H', 'Altura', 900, 750, 1000]],
      build({ W, D, H }, b) {
        const t = H - 36;
        b('Tampo', 'CP18', 0, 0, H - 18, W, D, 18, 'x'); b('Tampo', 'CP18', 0, 0, t, W, D, 18, 'x');
        for (const x of [50, W - 120]) for (const y of [50, D - 150]) b('Perna', 'B100', x, y, 0, 70, 100, t, 'z');
        for (const z of [150, t - 70]) { for (const x of [120, W - 170]) b('Travessa curta', 'P50', x, 50, z, 50, D - 100, 70, 'y'); for (const y of [50, D - 100]) b('Travessa longa', 'P50', 170, y, z, W - 340, 50, 70, 'x'); }
        b('Prateleira', 'CP18', 120, 50, 220, W - 240, D - 100, 18, 'x');
      },
      hw: () => [h('cola', 1)],
      passos: ['Corta pernas e travessas. Verifica se as quatro pernas têm exatamente a mesma altura.', 'Faz dois quadros iguais, o de baixo e o de cima: une as travessas longas às curtas com parafusos de 120 mm, por fora, com furo prévio de 4 mm.', 'Encosta os quadros às pernas e aparafusa-os por dentro, com dois parafusos de 80 mm por ligação. As cabeças dos de 120 mm ficam tapadas pelas pernas, por isso têm de ir antes.', 'Confere as diagonais em planta e aperta tudo.', 'Pousa a prateleira sobre as travessas inferiores e aparafusa-a.', 'Pousa a primeira placa do tampo, com 50 mm de balanço em toda a volta, e aparafusa-a por cima às travessas superiores, com parafusos de 50 mm.', 'Cola a segunda placa por cima, aparafusa de baixo para cima com parafusos de 30 mm e deixa curar com pesos.'] },
    { id: 'painel', cat: 'oficina', nome: 'Painel de ferramentas', nivel: 1, horas: 3, ferr: ['serra', 'esquadria', 'berbequim', 'lixadora'],
      desc: 'Painel de parede com caixa em baixo, prateleira estreita e lugar para ganchos.',
      par: [['W', 'Largura', 900, 500, 1200], ['H', 'Altura', 650, 450, 900], ['D', 'Profundidade da caixa', 180, 120, 220]],
      build({ W, H, D }, b) {
        b('Painel', 'CP18', 0, 0, 0, W, 18, H, 'x'); b('Fundo da caixa', 'CP18', 0, 18, 0, W, D - 18, 18, 'x');
        for (const x of [0, W - 18]) b('Topo da caixa', 'CP18', x, 18, 18, 18, D - 18, 80, 'y'); b('Frente da caixa', 'R22', 18, D - 22, 18, W - 36, 22, 40, 'x');
        b('Prateleira estreita', 'CP18', 0, 18, Math.round(H * .55), W, 80, 18, 'x');
      },
      hw: () => [h('cola', 1), h('buchas', 6), h('verniz', 1)],
      passos: ['Corta as peças e faz já na prateleira estreita os furos para chaves e formões.', 'Aparafusa por trás do painel o fundo da caixa e a prateleira.', 'Cola e aparafusa os topos, por trás e por baixo, e depois a frente.', 'Lixa e enverniza antes de montar na parede.', 'Fixa à parede em seis pontos, com buchas adequadas ao suporte.', 'Dispõe as ferramentas no chão, marca os contornos e só depois coloca os ganchos.'] },
    { id: 'aparafusadoras', cat: 'oficina', nome: 'Armário para aparafusadoras', nivel: 3, horas: 9, ferr: ['serra', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Armário de parede: as máquinas ficam penduradas pelo punho e os carregadores na prateleira de cima.',
      par: [['W', 'Largura', 600, 480, 900], ['H', 'Altura', 600, 540, 800], ['D', 'Profundidade do corpo', 250, 220, 320]],
      build({ W, H, D }, b) {
        b('Costas', 'CP5', 0, 0, 0, W, 5, H, 'z'); for (const x of [0, W - 18]) b('Ilharga', 'CP18', x, 5, 0, 18, D, H, 'z'); for (const z of [0, H - 18]) b('Base e topo', 'CP18', 18, 5, z, W - 36, D, 18, 'x');
        b('Travessa de fixação', 'CP18', 18, 5, H - 98, W - 36, 18, 80, 'x'); const z = H - 206; b('Prateleira', 'CP18', 18, 5, z, W - 36, D - 10, 18, 'x');
        const k = vagas(W) + 1, x0 = (W - (k - 1) * 120) / 2; for (let i = 0; i < k; i++) { b('Montante', 'CP18', x0 + i * 120 - 9, 5, z - 110, 18, D - 20, 110, 'y'); b('Aba de suspensão', 'CP18', x0 + i * 120 - 37.5, 5, z - 128, 75, D - 20, 18, 'y'); }
        for (const x of [1.5, W / 2 + 1.5]) b('Porta', 'CP18', x, D + 5, 2, W / 2 - 3, 18, H - 4, 'z');
      },
      hw: ({ W }) => [h('dobr', 4), h('pux', 2), h('cola', 1), h('verniz', 1), h('buchas', 4)],
      nota: ({ W, H }) => ({ txt: `Leva ${vagas(W)} máquinas, em ranhuras de 45 mm, com ${H - 352} mm livres por baixo das abas. Mede primeiro o punho e a altura da tua máquina com a bateria. Conta com 25 kg no máximo.`, mau: false }),
      passos: ['Mede a máquina mais larga e a mais alta. Se o punho tiver mais de 40 mm, afasta mais os montantes.', 'Corta as peças e marca a prateleira nas duas ilhargas ao mesmo tempo.', 'Cola e aparafusa cada aba por baixo do seu montante, centrada, e depois os montantes à prateleira, por cima.', 'Monta o corpo com a prateleira já completa. Fixa a travessa por baixo do topo, colada e aparafusada às ilhargas.', 'Iguala as diagonais e fixa as costas. Abre um furo de 30 mm para os cabos, atrás da prateleira.', 'Fura as portas para as dobradiças de caneco, ensaiando primeiro numa sobra, e afina as folgas.', 'Pendura o armário pela travessa de fixação, em quatro pontos. As costas de 5 mm não servem para isso.', 'Carrega as baterias com as portas abertas e sob vigilância, porque os carregadores aquecem.'] },
    { id: 'grampos', cat: 'oficina', nome: 'Painel para grampos', nivel: 1, horas: 3, ferr: ['esquadria', 'berbequim', 'lixadora'],
      desc: 'Réguas afastadas da parede, onde os grampos ficam presos pela própria boca.',
      par: [['W', 'Largura', 1000, 600, 1400], ['H', 'Altura', 800, 500, 1100], ['n', 'Réguas', 3, 2, 4, 1]],
      build({ W, H, n }, b) { const k = Math.ceil((W - 164) / 500); for (let i = 0; i <= k; i++) b('Prumo', 'P44', 60 + i * (W - 164) / k, 0, 0, 44, 44, H, 'z'); for (let i = 0; i < n; i++) b('Régua', 'R27', 0, 44, 20 + i * (H - 84) / (n - 1), W, 27, 44, 'x'); },
      hw: ({ W, n }) => { const k = Math.ceil((W - 164) / 500) + 1; return [h('buchas', k * 2), h('verniz', 1)]; },
      nota: () => ({ txt: 'Ficam 44 mm livres atrás das réguas. Para prender os prumos à parede, os parafusos têm de atravessar 44 mm de madeira e entrar pelo menos 50 mm na bucha.', mau: false }),
      passos: ['Corta prumos e réguas e quebra as arestas.', 'Deita os prumos no chão, à distância final, e confere as diagonais.', 'Aparafusa cada régua aos prumos com dois parafusos de 50 mm e furo prévio.', 'Enverniza e deixa secar.', 'Nivela o painel na parede e fixa cada prumo em dois pontos, com buchas adequadas ao suporte.', 'Pendura os grampos maiores em baixo e junto aos prumos.'] },
    { id: 'retalhosmovel', cat: 'oficina', nome: 'Carrinho para retalhos', nivel: 2, horas: 6, ferr: ['serra', 'berbequim', 'lixadora'],
      desc: 'Lados inclinados: peças compridas atrás, curtas à frente, tudo sobre rodízios.',
      par: [['W', 'Largura', 600, 450, 900], ['D', 'Profundidade', 550, 500, 700], ['H', 'Altura atrás', 750, 600, 900]],
      build({ W, D, H }, b) {
        calcos(b, W, D); b('Fundo', 'CP18', 0, 0, 18, W, D, 18, 'x'); const f = Math.round(H * .45);
        for (const x of [0, W - 18]) b.poli('Lateral (frente inclinada)', 'CP18', 'x', x, 18, [[0, 36], [0, 36 + H], [180, 36 + H], [D, 36 + f], [D, 36]]);
        b('Costas', 'CP18', 18, 0, 36, W - 36, 18, H, 'z'); b('Divisória', 'CP18', 18, 160, 36, W - 36, 18, H - 100, 'z'); b('Frente', 'CP18', 18, D - 18, 36, W - 36, 18, f - 10, 'x');
      },
      hw: () => [h('roda', 4), h('cola', 1), h('verniz', 1)],
      nota: ({ H }) => ({ txt: `Altura total de cerca de ${H + 136} mm, com os rodízios. Carrega no máximo 80 kg e põe as peças pesadas em baixo.`, mau: false }),
      passos: ['Corta os retângulos. Marca o corte inclinado numa lateral, corta-o e usa-a como molde da outra.', 'Cola e aparafusa os calços por baixo do fundo, nos cantos.', 'Aparafusa as costas e a frente a uma lateral, com furo prévio, e fecha com a outra.', 'Coloca a divisória a 160 mm das costas e assenta o conjunto no fundo.', 'Boleia as arestas de cima e lixa.', 'Aparafusa os rodízios aos calços com parafusos de 30 mm e trava-os antes de carregar.'] },
    { id: 'chapas', cat: 'oficina', nome: 'Carrinho para chapas', nivel: 2, horas: 7, ferr: ['serra', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Painéis ao alto, separados por tipo, que entram a deslizar por um dos topos.',
      par: [['W', 'Comprimento', 1000, 800, 1200], ['D', 'Largura', 600, 550, 700], ['H', 'Altura das divisórias', 550, 450, 700], ['n', 'Compartimentos', 3, 2, 4, 1]],
      build({ W, D, H, n }, b) { calcos(b, W, D); b('Fundo', 'CP18', 0, 0, 18, W, D, 18, 'x'); b('Topo fechado', 'CP18', 0, 0, 36, 18, D, H, 'z'); for (let i = 0; i <= n; i++) b('Divisória', 'CP18', 18, i * (D - 18) / n, 36, W - 18, 18, H, 'x'); },
      hw: ({ n }) => [h('roda', 4), h('cola', 1)],
      nota: ({ D, n }) => ({ txt: `Cada compartimento tem ${Math.round((D - 18 * (n + 1)) / n)} mm. Limite de 100 kg no total: uma placa inteira de contraplacado de 18 mm pesa cerca de 30 kg. Não o uses para placas inteiras ao alto, porque pode tombar: serve para meias placas e sobras.`, mau: false }),
      passos: ['Corta as divisórias todas com a mesma medida e marca a posição delas no fundo e no topo fechado.', 'Cola e aparafusa os calços por baixo do fundo.', 'Aparafusa as divisórias ao topo fechado, começando pelas de fora.', 'Assenta o conjunto no fundo, com cola, e aparafusa por baixo a cada 200 mm.', 'Encera ou lixa bem o fundo para as placas deslizarem.', 'Aparafusa os rodízios aos calços. Trava as quatro rodas ao carregar e reparte o peso pelos dois lados.'] },
    { id: 'cleat', cat: 'oficina', nome: 'Painel de encaixe (french cleat)', nivel: 2, horas: 6, ferr: ['serra', 'berbequim', 'lixadora'],
      desc: 'Réguas cortadas a 45° na parede. Os suportes encaixam por cima e mudam de sítio sem ferramentas. Inclui dois.',
      par: [['W', 'Largura', 1200, 700, 2000], ['n', 'Réguas', 4, 2, 6, 1]],
      build({ W, n }, b) {
        const z = (n - 1) * 170; for (let i = 0; i < n; i++) b.poli('Régua de parede (aresta a 45°)', 'CP18', 'x', 0, W, [[0, i * 170], [0, i * 170 + 52], [18, i * 170 + 70], [18, i * 170]], true);
        for (const x of [40, W - 340]) { b.poli('Régua do suporte (aresta a 45°)', 'CP18', 'x', x, 300, [[0, z + 122], [0, z + 52], [18, z + 70], [18, z + 122]], true); b('Costas do suporte', 'CP18', x, 18, z - 150, 300, 18, 272, 'x'); }
        b('Prateleira', 'CP18', 40, 36, z - 20, 300, 150, 18, 'x'); for (const x of [50, 312]) b.poli('Esquadro (triângulo)', 'CP18', 'x', x, 18, [[36, z - 120], [36, z - 20], [166, z - 20]]);
        b('Porta-ferramentas (a furar)', 'CP18', W - 340, 36, z + 20, 300, 80, 18, 'x');
      },
      hw: ({ W, n }) => [h('buchas', n * (Math.ceil(W / 400) + 1)), h('cola', 1), h('verniz', 1)],
      nota: ({ W, n }) => ({ txt: `Ocupa ${W} × ${(n - 1) * 170 + 70} mm de parede, com réguas a cada 170 mm. Conta com 15 kg por suporte, se a parede e as buchas o permitirem.`, mau: false }),
      passos: ['Corta as réguas com 70 mm e depois inclina o disco a 45° para abrir a aresta de cima. Usa guia e empurrador e mantém as mãos longe do disco.', 'As réguas dos suportes têm o mesmo corte, mas montam-se viradas para baixo. Confirma que encaixam antes de continuar.', 'Fixa a primeira régua nivelada, com a ponta da aresta afastada da parede. Aparafusa a cada 400 mm.', 'Usa um calço de 100 mm para manter igual o espaço entre réguas.', 'Cola e aparafusa a régua de cada suporte às costas, com parafusos de 30 mm.', 'Monta a prateleira sobre os dois esquadros. Fura o porta-ferramentas à medida das tuas e aparafusa-o por trás.', 'Enverniza e pendura: o suporte desce 18 mm até encostar e fica apoiado na régua de baixo.'] },
    { id: 'gaveteiro', cat: 'oficina', nome: 'Gaveteiro para ferragens', nivel: 3, horas: 16, ferr: ['serra', 'esquadria', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Gavetas pequenas que deslizam pelo próprio fundo, sem corrediças.',
      par: [['o', 'Largura de cada vão', 180, 140, 300], ['D', 'Profundidade', 300, 250, 350], ['c', 'Colunas', 3, 2, 4, 1], ['r', 'Gavetas por coluna', 4, 2, 5, 1]],
      build({ o, D, c, r }, b) {
        const W = 15 + c * (o + 15), H = 30 + r * 118; b('Costas', 'CP5', 0, 0, 0, W, 5, H, 'x'); for (const z of [0, H - 15]) b('Base e topo', 'CP15', 0, 5, z, W, D, 15, 'x');
        for (let i = 0; i <= c; i++) b('Ilharga e divisória', 'CP15', i * (o + 15), 5, 15, 15, D, H - 30, 'z');
        for (let i = 0; i < c; i++) for (let j = 0; j < r; j++) {
          const x = 15 + i * (o + 15), z = 15 + j * 118; for (const g of [x, x + o - 15]) b('Guia', 'CP15', g, 5, z, 15, D - 15, 15, 'y');
          b('Fundo da gaveta', 'CP5', x + 6, 10, z + 15, o - 12, D - 20, 5, 'y'); for (const g of [x + 17, x + o - 29]) b('Lado da gaveta', 'R12', g, 10, z + 20, 12, D - 20, 92, 'y'); for (const y of [10, D - 22]) b('Topo da gaveta', 'R12', x + 29, y, z + 20, o - 58, 12, 92, 'x');
          b('Frente da gaveta', 'CP15', x + 2, D - 10, z + 2, o - 4, 15, 114, 'x');
        }
      },
      hw: ({ c, r }) => [h('cola', 1), h('verniz', 1)],
      nota: ({ o, D, c, r }) => ({ txt: `${c * r} gavetas, num móvel de ${15 + c * (o + 15)} × ${D + 5} × ${30 + r * 118} mm. Cada gaveta tem por dentro ${o - 58} × ${D - 44} × 92 mm. O fundo apoia 9 mm em cada guia: não passes de 4 kg por gaveta.`, mau: false }),
      passos: ['Faz primeiro uma gaveta e um vão de ensaio. Só depois cortes o resto: todas as folgas dependem disto.', 'Corta as peças em série, com batente, e separa-as por letra.', 'Cola e aparafusa as guias às divisórias antes de montar o corpo, com um calço de 103 mm entre elas. É a cola que segura: os parafusos só apertam.', 'Cola e aparafusa divisórias, base e topo. Confere cada vão em cima e em baixo e fixa as costas.', 'Monta as caixas das gavetas com cola e parafusos de 30 mm, com furo prévio de 2 mm.', 'Fixa os fundos com parafusos de 16 mm, centrados: saem 11 mm para cada lado e é por aí que a gaveta desliza.', 'Coloca cada frente com calços de 2 mm e aparafusa-a por dentro. Abre nela um furo de 25 mm para puxar.', 'Lixa, passa cera nas guias e enverniza só por fora.', 'Se ficar sobre a bancada, prende-o à parede.'] },
    { id: 'lixas', cat: 'oficina', nome: 'Organizador de discos de lixa', nivel: 1, horas: 4, ferr: ['serra', 'berbequim', 'lixadora'],
      desc: 'Um vão por grão, à medida do disco.',
      par: [['o', 'Largura do vão', 165, 135, 240], ['c', 'Colunas', 3, 2, 5, 1], ['r', 'Filas', 3, 2, 5, 1]],
      build({ o, c, r }, b) {
        const W = 15 + c * (o + 15), H = 15 + r * 95; b('Costas', 'CP5', 0, 0, 0, W, 5, H, 'x'); for (const x of [0, W - 15]) b('Ilharga', 'CP15', x, 5, 0, 15, o, H, 'z');
        for (let j = 0; j <= r; j++) b('Prateleira', 'CP15', 15, 5, j * 95, W - 30, o, 15, 'x'); for (let j = 0; j < r; j++) for (let i = 1; i < c; i++) b('Separador', 'CP15', i * (o + 15), 5, 15 + j * 95, 15, o, 80, 'y');
      },
      hw: ({ c, r }) => [h('cola', 1), h('verniz', 1), h('buchas', 2)],
      nota: ({ o, c, r }) => ({ txt: `${c * r} vãos de ${o} × 80 mm, para discos até ${o - 10} mm. O móvel mede ${15 + c * (o + 15)} × ${o + 5} × ${15 + r * 95} mm.`, mau: false }),
      passos: ['Mede os teus discos e junta 15 mm: é a largura do vão.', 'Corta as peças e marca as prateleiras nas duas ilhargas ao mesmo tempo.', 'Monta fila a fila, de baixo para cima: cola os separadores e prende-os com um parafuso através da prateleira de cima.', 'Aparafusa as ilhargas às prateleiras, com dois parafusos por ponta.', 'Iguala as diagonais e fixa as costas.', 'Lixa, enverniza, marca o grão em cada vão e fixa à parede.'] },
    { id: 'mesamovel', cat: 'oficina', nome: 'Mesa de montagem móvel', nivel: 2, horas: 8, ferr: ['serra', 'esquadria', 'berbequim', 'grampos'],
      desc: 'Tampo acessível dos quatro lados, prateleira em baixo e rodízios com travão.',
      par: [['W', 'Largura', 1200, 900, 1800], ['D', 'Profundidade', 750, 600, 900], ['H', 'Altura sem rodízios', 780, 600, 850]],
      build({ W, D, H }, b) {
        const t = H - 18; calcos(b, W, D, 20); b('Tampo', 'CP18', 0, 0, t, W, D, 18, 'x'); for (const x of [30, W - 80]) for (const y of [30, D - 100]) b('Perna', 'P50', x, y, 18, 50, 70, t - 18, 'z');
        for (const z of [18, t - 70]) { for (const x of [80, W - 130]) b('Travessa curta', 'P50', x, 30, z, 50, D - 60, 70, 'y'); for (const y of [30, D - 80]) b('Travessa longa', 'P50', 130, y, z, W - 260, 50, 70, 'x'); }
        b('Apoio do tampo', 'P50', W / 2 - 25, 80, t - 70, 50, D - 160, 70, 'y'); b('Prateleira', 'CP18', 80, 30, 88, W - 160, D - 60, 18, 'x');
      },
      hw: () => [h('esq', 8), h('roda', 4), h('cola', 1)],
      nota: ({ H }) => ({ txt: `Altura total de cerca de ${H + 100} mm, com os rodízios. Carrega no máximo 100 kg. Não serve para subir nem para bater formão com as rodas soltas.`, mau: false }),
      passos: ['Corta pernas e travessas e confirma que as quatro pernas são iguais.', 'Faz dois quadros iguais, o de baixo e o de cima: une as travessas longas às curtas com parafusos de 120 mm, por fora, com furo prévio de 4 mm.', 'Encosta as pernas aos quadros e aparafusa-as por fora, com dois parafusos de 80 mm por ligação. Tapam as cabeças dos de 120 mm, por isso vão depois.', 'Aparafusa o apoio do tampo entre as travessas longas, confere as diagonais e aparafusa a prateleira por cima.', 'Vira a mesa e aparafusa os calços por baixo das pernas, com parafusos de 50 mm, e depois os rodízios.', 'Centra o tampo e fixa-o por baixo com esquadros, para não ter parafusos à vista.', 'Se usares grampos de bancada, fura o tampo com 20 mm a cada 150 mm, longe das travessas.'] },
    { id: 'cavaletes', cat: 'oficina', nome: 'Par de cavaletes dobráveis', nivel: 2, horas: 5, ferr: ['esquadria', 'berbequim', 'lixadora'],
      desc: 'Dois quadros por cavalete, unidos por dobradiças. Fecham e guardam-se encostados à parede.',
      par: [['W', 'Largura', 700, 500, 900], ['H', 'Altura', 750, 600, 850]],
      build({ W, H }, b) {
        const a = Math.PI / 12, s = Math.sin(a), c = Math.cos(a), T = s / c, e = 44 / c;
        for (const y0 of [0, 620]) for (const k of [1, -1]) {
          const q = l => l.map(([y, z]) => [y0 + k * y, z]), barra = z => { const y = (H - z) * T + e; return q([[y, z], [y + 44 * s, z - 44 * c], [y + 44 * s + 27 * c, z - 44 * c + 27 * s], [y + 27 * c, z + 27 * s]]); };
          for (const x of [60, W - 104]) b.poli('Pé (pontas a 15°)', 'P44', 'x', x, 44, q([[H * T, 0], [0, H], [e, H], [H * T + e, 0]]));
          b.poli('Travessa superior', 'R27', 'x', 0, W, barra(H - 27 * s), true); b.poli('Travessa inferior', 'R27', 'x', 0, W, barra(220), true);
        }
      },
      hw: () => [h('p450', 32), h('dobc', 4), h('p320', 16), h('corda', 1), h('cola', 1)],
      nota: () => ({ txt: 'Limite de 80 kg bem repartidos pelo par. Não serve de andaime nem para subir. A corda entre os pés é indispensável: sem ela, o cavalete abre.', mau: false }),
      passos: ['Regula a esquadria para 15° e corta os oito pés com as duas pontas paralelas, usando um batente.', 'Monta os quatro quadros sobre um molde desenhado no chão, para saírem iguais. A travessa superior fica ao nível do topo dos pés.', 'Marca cada travessa a 72 e a 92 mm das duas pontas: o furo de fora a 12 mm da aresta de cima, o de dentro a 32 mm. Fura com broca de 4 mm na travessa e de 2,5 mm no pé, escareia, cola e põe os parafusos de 50 mm.', 'Chanfra 5 mm a aresta interior do topo dos pés, para o eixo da dobradiça não ficar saliente. Encosta os quadros dois a dois pelas faces de dentro e aparafusa as dobradiças nessas faces, ao centro do pé, com o eixo em cima.', 'Abre o cavalete até os pés assentarem por inteiro e prende a corda entre as travessas inferiores, dos dois lados, já esticada.', 'Experimenta com pouco peso e confirma que nada mexe antes de trabalhar em cima.'] },
    { id: 'teto', cat: 'oficina', nome: 'Suporte de madeira para teto', nivel: 3, horas: 6, ferr: ['esquadria', 'berbequim'],
      desc: 'Pórticos suspensos para réguas e barrotes compridos. Só para laje de betão maciço.',
      par: [['D', 'Largura útil', 450, 300, 600], ['H', 'Altura', 450, 350, 600], ['n', 'Pórticos', 3, 2, 4, 1], ['e', 'Distância entre pórticos', 600, 400, 800]],
      build({ D, H, n, e }, b) { for (let i = 0; i < n; i++) { const x = i * e, L = D + 140; b('Barrote de teto', 'P50', x, 0, H - 50, 70, L, 50, 'y'); b('Travessa de carga', 'P50', x + 20, 0, 0, 50, L, 70, 'y'); for (const y of [0, L - 70]) b('Montante', 'P50', x + 70, y, 0, 50, 70, H, 'z'); } },
      hw: ({ n }) => [h('ancora', n * 2)],
      nota: ({ n }) => ({ txt: `Limite de ${n * 20} kg no total (20 kg por pórtico), bem repartidos. É um valor prudente, não um cálculo. Confirma a laje e a ancoragem na ficha do fabricante. Não montes em abobadilha, teto falso, gesso cartonado ou estuque, nem por cima de um sítio onde alguém trabalhe ou durma.`, mau: false }),
      passos: ['Confirma que a laje é maciça e onde passam tubos e cabos. Se for aligeirada ou tiveres dúvidas, não montes este suporte.', 'Corta as peças e escolhe madeira sem nós grandes junto às ligações.', 'Aparafusa os dois montantes à face da travessa de carga, com três parafusos de 80 mm por ligação e furo prévio.', 'Fura os barrotes de teto para as ancoragens, a 100 mm de cada ponta. Marca e fura a laje com a profundidade indicada na ficha.', 'Fixa os barrotes ao teto, com anilha larga, e aperta com o binário indicado pelo fabricante.', 'Com ajuda, levanta cada pórtico e aparafusa os montantes aos barrotes, com três parafusos por ligação.', 'Ensaia com metade da carga durante um dia. Procura folgas, fissuras ou parafusos a sair antes de carregar o resto.', 'Carrega e descarrega com um escadote estável e volta a verificar as ligações de seis em seis meses.'] },
    { id: 'fresas', cat: 'oficina', nome: 'Armário para fresas', nivel: 2, horas: 6, ferr: ['serra', 'berbequim', 'lixadora'],
      desc: 'Armário de parede pouco fundo, com prateleiras furadas para as hastes.',
      par: [['W', 'Largura', 400, 300, 550], ['H', 'Altura', 450, 350, 700], ['D', 'Profundidade do corpo', 120, 100, 160], ['n', 'Prateleiras', 3, 2, 4, 1]],
      build({ W, H, D, n }, b) {
        b('Costas', 'CP5', 0, 0, 0, W, 5, H, 'z'); for (const x of [0, W - 18]) b('Ilharga', 'CP18', x, 5, 0, 18, D, H, 'z'); for (const z of [0, H - 18]) b('Base e topo', 'CP18', 18, 5, z, W - 36, D, 18, 'x'); b('Travessa de fixação', 'CP18', 18, 5, H - 78, W - 36, 18, 60, 'x');
        const v = (H - 96) / (n + .5); for (let i = 0; i < n; i++) b('Prateleira (a furar)', 'CP18', 18, 5, 18 + v * (i + .5) - 9, W - 36, D - 20, 18, 'x'); b('Porta', 'CP18', 1.5, D + 5, 2, W - 3, 18, H - 4, 'z');
      },
      hw: ({ n }) => [h('dobr', 2), h('pux', 1), h('cola', 1), h('verniz', 1), h('buchas', 2)],
      nota: ({ W, n }) => { const k = Math.floor((W - 76) / 45) + 1; return { txt: `Com furos a cada 45 mm e duas filas por prateleira, leva cerca de ${k * 2 * n} fresas. As de diâmetro maior ocupam dois lugares.`, mau: false }; },
      passos: ['Separa as fresas por haste e mede a mais alta.', 'Corta as peças e marca os furos nas prateleiras, a 45 mm uns dos outros.', 'Fura com 0,5 mm a mais do que a haste (6, 8 ou 12 mm) e 12 mm de profundidade, sem atravessar. Experimenta numa sobra.', 'Monta o corpo com as prateleiras e a travessa, com cola e parafusos.', 'Iguala as diagonais e fixa as costas.', 'Fura a porta para as dobradiças, monta-a e afina a folga.', 'Enverniza, marca os diâmetros e fixa à parede pela travessa.'] },
    { id: 'braco', cat: 'oficina', nome: 'Braço para mangueira de pó', nivel: 2, horas: 3, ferr: ['esquadria', 'berbequim'],
      desc: 'Braço giratório de parede que mantém a mangueira do aspirador fora da bancada.',
      par: [['A', 'Comprimento do braço', 1000, 600, 1200], ['H', 'Altura do montante', 600, 500, 800]],
      build({ A, H }, b) {
        const k = Math.min(H - 80, Math.round(A * .45)); b('Placa de parede', 'D120', 0, 0, 0, 21, 120, H + 70, 'z'); b('Montante', 'P50', 21, 35, 0, 70, 50, H, 'z'); b('Braço', 'P50', 21, 35, H, A, 50, 70, 'x');
        const e = 70 * Math.SQRT2; b.poli('Escora (pontas a 45°)', 'P50', 'y', 35, 50, [[91, H - k], [91 + k, H], [91 + k - e, H], [91, H - k + e]]);
      },
      hw: () => [h('dobp', 2), h('abrac', 1), h('buchas', 6), h('verniz', 1)],
      nota: ({ A }) => ({ txt: `Alcança ${A + 21} mm a partir da parede. Só para a mangueira, até 5 kg na ponta. Não pendures ferramentas.`, mau: false }),
      passos: ['Corta o montante, o braço e a escora, esta com as pontas a 45°.', 'Aparafusa o braço ao topo do montante e confere o esquadro.', 'Encosta a escora ao canto, fura e fixa-a com um parafuso de 120 mm em cada ponta.', 'Aparafusa as duas dobradiças ao montante e à placa de parede, com os eixos alinhados ao prumo.', 'Fixa a placa à parede em seis pontos, com buchas adequadas ao suporte.', 'Prende a mangueira com abraçadeiras largas, sem a apertar, e confirma que roda sem esforço e sem bater em nada.'] },
    { id: 'colas', cat: 'oficina', nome: 'Organizador para colas', nivel: 2, horas: 4, ferr: ['serra', 'berbequim', 'lixadora'],
      desc: 'Tabuleiro com pega para frascos, pincéis e espátulas, com divisões dos dois lados.',
      par: [['L', 'Comprimento', 450, 350, 600], ['W', 'Largura', 260, 220, 320], ['n', 'Divisões por lado', 4, 2, 5, 1]],
      build({ L, W, n }, b) {
        for (const x of [0, L - 15]) b.poli('Topo (cantos inclinados)', 'CP15', 'x', x, 15, [[0, 0], [0, 110], [W / 2 - 40, 300], [W / 2 + 40, 300], [W, 110], [W, 0]]);
        b('Fundo', 'CP15', 15, 0, 0, L - 30, W, 15, 'x'); for (const y of [0, W - 15]) b('Aba', 'CP15', 15, y, 15, L - 30, 15, 90, 'x'); b('Divisória central', 'CP15', 15, W / 2 - 7.5, 15, L - 30, 15, 150, 'x'); b('Pega (varão)', 'V28', 15, W / 2 - 14, 250, L - 30, 28, 28, 'x');
        for (let i = 1; i < n; i++) for (const y of [15, W / 2 + 7.5]) b('Separador', 'CP5', 15 + i * (L - 30) / n - 2.5, y, 15, 5, W / 2 - 22.5, 90, 'y');
      },
      hw: () => [h('cola', 1), h('verniz', 1)],
      nota: ({ L, W, n }) => ({ txt: `Cada divisão tem ${Math.round((L - 30 - 5 * (n - 1)) / n)} × ${Math.round(W / 2 - 22.5)} mm. Mede o teu frasco mais largo.`, mau: false }),
      passos: ['Corta os dois topos sobrepostos, para os cantos inclinados saírem iguais.', 'Marca o centro da pega nos dois topos, ao mesmo tempo.', 'Cola e aparafusa as abas e a divisória central ao fundo.', 'Fecha com os topos e fixa o varão com cola e um parafuso por topo, com furo prévio.', 'Cola os separadores, acertados ao tamanho dos teus frascos.', 'Boleia as arestas e enverniza, para a cola seca sair com facilidade.'] },
    { id: 'retalhos', cat: 'oficina', nome: 'Organizador de retalhos', nivel: 1, horas: 5, ferr: ['serra', 'berbequim', 'lixadora'],
      desc: 'Três caixas em escada: retalhos pequenos, médios e compridos.',
      par: [['W', 'Largura', 900, 600, 1200], ['D', 'Profundidade', 350, 250, 450], ['H', 'Altura da caixa maior', 700, 500, 1000]],
      build({ W, D, H }, b) {
        const q = (W - 18) / 3, al = [.45, .7, 1].map(f => Math.round(H * f)); b('Fundo', 'CP18', 0, 5, 0, W, D, 18, 'x'); ['pequenos', 'médios', 'compridos'].forEach((m, i) => {
          b('Divisória, ' + m, 'CP18', i * q, 5, 18, 18, D, al[i], 'z'); b('Costas, ' + m, 'CP5', i * q + (i ? 9 : 0), 0, 0, i === 1 ? q : q + 9, 5, al[i] + 18, 'z'); b('Frente, ' + m, 'CP18', i * q + 18, D - 13, 18, q - 18, 18, Math.round(al[i] * .6), 'x'); });
        b('Divisória, compridos', 'CP18', W - 18, 5, 18, 18, D, H, 'z');
      },
      hw: () => [h('cola', 1), h('verniz', 1), h('buchas', 2)],
      nota: ({ W, D }) => ({ txt: `Cada caixa tem cerca de ${Math.round((W - 18) / 3 - 18)} × ${D - 18} mm por dentro.`, mau: false }),
      passos: ['Corta as peças e agrupa-as por caixa: pequenos, médios e compridos.', 'Marca no fundo a posição das quatro divisórias.', 'Aparafusa as frentes às divisórias, da esquerda para a direita. Nas divisórias comuns, a frente da direita só leva parafusos acima da frente vizinha: em baixo fica presa ao fundo.', 'Assenta o conjunto no fundo, com cola, e aparafusa por baixo.', 'Iguala as diagonais e fixa as costas.', 'Boleia as arestas das frentes, lixa, enverniza e prende à parede pela caixa maior.'] },
    { id: 'estacao', cat: 'oficina', nome: 'Extensão para serra de esquadria', nivel: 2, horas: 6, ferr: ['serra', 'berbequim', 'lixadora'],
      desc: 'Duas mesas laterais à altura da serra, com encosto. Pousa na bancada ou nos cavaletes.',
      par: [['W', 'Comprimento total', 2000, 1500, 2400], ['S', 'Espaço para a serra', 650, 500, 800], ['D', 'Profundidade', 450, 400, 600], ['a', 'Altura da mesa da serra', 100, 70, 150]],
      build({ W, S, D, a }, b) {
        const q = (W - S) / 2, y = Math.round(D * .35); b('Base', 'CP18', 0, 0, 0, W, D, 18, 'x');
        for (const x of [0, W - q]) { for (const u of [0, (q - 18) / 2, q - 18]) b('Apoio', 'CP18', x + u, 0, 18, 18, D, a - 18, 'y'); b('Mesa lateral', 'CP18', x, 0, a, q, D, 18, 'x'); b('Encosto', 'R27', x, y, a + 18, q, 27, 44, 'x'); }
      },
      hw: () => [h('cola', 1), h('verniz', 1)],
      nota: ({ W, S, a }) => ({ txt: `Cada mesa lateral tem ${(W - S) / 2} mm. O topo fica ${a} mm acima da face de cima da base, onde a serra assenta: mede isso na tua serra antes de cortar. Confirma também que o braço roda até 45° no espaço deixado.`, mau: false }),
      passos: ['Mede a serra: altura da mesa, largura com o braço rodado para os dois lados e posição dos furos de fixação.', 'Corta a base, as mesas e os apoios. Os apoios decidem a altura, por isso corta-os todos com o mesmo batente.', 'Aparafusa cada encosto à sua mesa, por baixo, antes de montar o resto: depois a aparafusadora já não cabe entre a mesa e a base.', 'Cola e aparafusa os apoios à base, por baixo, e as mesas aos apoios, por cima.', 'Pousa a serra centrada no espaço, encosta uma régua comprida às mesas e confere o nível. Corrige com folhas de cartão por baixo da serra.', 'Alinha a serra de modo que os encostos laterais fiquem 1 mm recuados e só depois a aparafusa à base, pelos furos dela.', 'Prende o conjunto à bancada com grampos antes de ligar a serra.'] },
    { id: 'caixa', cat: 'oficina', nome: 'Caixa de ferramentas', nivel: 1, horas: 2, ferr: ['tico', 'berbequim', 'lixadora'],
      desc: 'Cinco peças e um varão. Bom primeiro projeto.',
      par: [['L', 'Comprimento', 450, 300, 700], ['W', 'Largura', 220, 160, 300], ['h', 'Altura das abas', 130, 90, 180]],
      build({ L, W, h: a }, b) {
        const H = a + 120;
        b('Topo', 'CP15', 0, 0, 0, 15, W, H, 'z'); b('Topo', 'CP15', L - 15, 0, 0, 15, W, H, 'z');
        b('Aba', 'CP15', 15, 0, 0, L - 30, 15, a, 'x'); b('Aba', 'CP15', 15, W - 15, 0, L - 30, 15, a, 'x');
        b('Fundo', 'CP15', 15, 15, 0, L - 30, W - 30, 15, 'x'); b('Pega (varão)', 'V28', 15, W / 2 - 14, H - 55, L - 30, 28, 28, 'x');
      },
      hw: () => [h('cola', 1)],
      passos: ['Corta as peças. Se quiseres, chanfra os cantos superiores dos topos com a tico-tico.', 'Marca o centro da pega nos dois topos ao mesmo tempo, para ficar nivelada.', 'Cola e aparafusa as abas ao fundo.', 'Junta os topos e aparafusa-os às abas e ao fundo.', 'Coloca o varão com cola e um parafuso por cada topo, com furo prévio para não rachar.', 'Quebra todas as arestas com lixa de grão 120.'] },
    { id: 'casinha', cat: 'criancas', nome: 'Casinha de brincar', nivel: 2, horas: 10, ferr: ['serra', 'esquadria', 'tico', 'berbequim', 'lixadora'],
      desc: 'Para interior: paredes baixas aos lados, porta larga e teto de ripas aberto.',
      par: [['W', 'Largura', 1100, 1000, 1200], ['D', 'Profundidade', 900, 700, 1100], ['H', 'Altura', 1250, 1100, 1400]],
      build({ W, D, H }, b) {
        const a = (W - 500) / 2, m = Math.round(H * .5);
        b('Parede de trás', 'CP15', 0, 0, 0, W, 15, H, 'z'); for (const x of [0, W - 15]) b('Parede lateral', 'CP15', x, 15, 0, 15, D - 30, m, 'y');
        for (const x of [0, W - a]) b('Lado da porta', 'CP15', x, D - 15, 0, a, 15, H - 180, 'z'); b('Verga', 'CP15', 0, D - 15, H - 180, W, 15, 180, 'x');
        for (const x of [15, W - 59]) for (const y of [15, D - 59]) b('Prumo', 'P44', x, y, 0, 44, 44, H, 'z');
        fila(0, W, 40, 80, x => b('Ripa do teto', 'R22', x, 0, H, 40, D, 22, 'y'));
      },
      hw: ({ W }) => [h('cola', 1), h('verniz', 2), h('esq', 2), h('buchas', 2)],
      passos: ['Corta os painéis. Se quiseres janelas, desenha-as com cantos redondos e corta-as com a tico-tico.', 'Aparafusa os prumos à parede de trás e aos lados da porta.', 'Junta as paredes laterais e depois a verga.', 'Fixa as ripas do teto com folgas iguais. Não servem para trepar.', 'Arredonda todas as arestas e cantos, lixa a grão 180 e tapa as cabeças dos parafusos.', 'Aplica verniz indicado para brinquedos (norma EN 71-3, no rótulo).', 'Prende a casinha à parede para não tombar.'],
      nota: () => ({ txt: 'Não é um brinquedo certificado. Verifica cantos, folgas onde caibam dedos e estabilidade, e vigia a brincadeira.', mau: false }) },
    { id: 'torrinha', cat: 'criancas', nome: 'Casinha alta com areia e baloiço', nivel: 3, horas: 40, ferr: ['serra', 'esquadria', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Plataforma com telhado de duas águas sobre uma caixa de areia. O baloiço é facultativo e tem apoios próprios até ao chão.',
      par: [['W', 'Largura', 1500, 1350, 1700], ['D', 'Profundidade', 1190, 1100, 1500], ['P', 'Altura da plataforma', 1000, 900, 1200], ['H', 'Altura dos pilares acima do piso', 1250, 1200, 1350], ['b', 'Baloiço (0 não, 1 sim)', 1, 0, 1, 1]],
      build({ W, D, P, H, b: bal }, b) {
        const Ze = P + H, Zp = Ze + 70, E = 520;
        for (const x of [0, W - 70]) for (const y of [0, D - 100]) b('Pilar', 'B100', x, y, 0, 70, 100, Ze, 'z'); b('Prumo da entrada', 'B100', E, D - 100, 0, 70, 100, P + 750, 'z');
        for (const [x, y] of [[0, 100], [W - 100, 100], [0, D - 170], [W - 100, D - 170], [E - 15, D - 170]]) b('Reforço do pilar', 'B100', x, y, 0, 100, 70, P - 191, 'z');
        estrado(b, W, D, P, [0, E, W - 70], [0, W - 70], 5);
        for (const z of [0, 126]) { b('Tábua da areia, frente', 'D120', -21, D, z, W + 42, 21, 120, 'x'); b('Tábua da areia, lado', 'D120', W, 0, z, 21, D, 120, 'y'); }
        for (const x of [0, W - 70]) b('Montante da parede', 'B100', x, D / 2 - 50, P, 70, 100, H, 'z'); b('Montante da parede de trás', 'B100', W / 2 - 50, 0, P, 100, 70, H, 'z');
        for (const x of [0, W - 100]) b('Frechal', 'B100', x, 0, Ze, 100, D, 70, 'y');
        const j = Math.ceil((P + 700) / 126); for (let i = 0; i * 126 + 120 <= Zp; i++) { b('Tábua de trás', 'D120', -21, -21, i * 126, W + 42, 21, 120, 'x'); if (i !== j && i !== j + 1) b('Tábua do lado', 'D120', -21, 0, i * 126, 21, D, 120, 'y'); }
        for (let i = 0; i < 6; i++) { b('Tábua da guarda, lado', 'D120', W, 0, P + i * 126, 21, D, 120, 'y'); b('Tábua da guarda, frente', 'D120', E, D, P + i * 126, W + 21 - E, 21, 120, 'x'); } b('Testeira', 'D120', -21, D, Ze - 120, W + 42, 21, 120, 'x');
        /* Telhado a 30°: o caibro assenta 70 mm no frechal */
        const t = Math.tan(Math.PI / 6), c = Math.cos(Math.PI / 6), s = .5, e = 70 / c - 70 * t, esp = p => p.map(([x, z]) => [W - x, z]), M = W / 2;
        const ca = [[M, Zp + (M - 70) * t], [70, Zp], [0, Zp], [0, Zp + e], [M, Zp + e + M * t]], xa = z => (z - e) / t, ti = [[xa(60), Zp + 60], [W - xa(60), Zp + 60], [W - xa(180), Zp + 180], [xa(180), Zp + 180]];
        for (const [y, yt] of [[0, 50], [D / 2 - 25, D / 2 + 25], [D - 50, D - 71]]) { b.poli('Caibro', 'P50', 'y', y, 50, ca); b.poli('Caibro', 'P50', 'y', y, 50, esp(ca)); b.poli('Tirante', 'D120', 'y', yt, 21, ti); }
        const k = Math.ceil(M / c / 120); for (let i = 0; i < k; i++) { const p = d => [M - d * c, Zp + e + M * t - d * s], A = p(i * 120), B = p(i * 120 + 120), q = [A, B, [B[0] - 21 * s, B[1] + 21 * c], [A[0] - 21 * s, A[1] + 21 * c]]; b.poli('Tábua do telhado', 'D120', 'y', -121, D + 242, q, true); b.poli('Tábua do telhado', 'D120', 'y', -121, D + 242, esp(q), true); }
        /* Escada a 70° do chão, com mais de 230 mm livres entre degraus */
        const g = Math.tan(Math.PI / 9), w = 100 / Math.cos(Math.PI / 9), yi = z => D + (P - 150 - z) * g, n = Math.floor(P / 300), r = P / n;
        for (const x of [0, E]) b.poli('Montante da escada', 'B100', 'x', x, 70, [[yi(0) + w, 0], [yi(P) + w, P], [D, P], [D, P - 150], [yi(0), 0]]); for (let i = 1; i < n; i++) b('Degrau', 'B100', 70, yi(i * r - 35) + (w - 100) / 2, i * r - 70, E - 70, 100, 70, 'x');
        if (bal) {
          const Y = baloico(D), T = 1920, xf = W + 1650, v = Math.tan(Math.PI / 12), o = 100 / Math.cos(Math.PI / 12), pe = [[Y + o, T], [Y + o + T * v, 0], [Y + T * v, 0], [Y, T]];
          b('Pilar do baloiço', 'B100', W + 21, Y - 50, 0, 70, 100, T, 'z'); b.poli('Perna do cavalete', 'B100', 'x', xf, 70, pe); b.poli('Perna do cavalete', 'B100', 'x', xf, 70, pe.map(([y, z]) => [2 * Y - y, z]));
          for (const x of [xf - 21, xf + 70]) b('Chapuz do cavalete', 'D120', x, Y - 140, T - 130, 21, 280, 120, 'y'); b('Travessa do cavalete', 'D120', xf + 70, Y - 400, T / 2, 21, 800, 120, 'y'); b('Viga do baloiço', 'B100', W + 21, Y - 50, T, 1729, 100, 70, 'x');
        }
      },
      hw: ({ W, D, b }) => [...b ? [h('baloico', 1)] : [], h('estaca', b ? 6 : 4), h('esq', 6), h('geo', Math.ceil(W * D / 1e6 + 1)), h('areia', Math.ceil(W * D * .15 / 1e6 * 1600 / 25)), h('oleo', 4)],
      nota: ({ P, b }) => ({ txt: `Queda possível de ${P} mm, mais a altura da guarda (750 mm): põe casca de pinheiro, areia ou piso amortecedor à volta e deixa 2 m livres${b ? ', também à frente e atrás do baloiço' : ''}. Para 3 crianças até 50 kg cada${b ? ', uma de cada vez no baloiço' : ''}, sempre vigiadas. Não é um brinquedo certificado nem tem cálculo estrutural: confirma-o com a norma EN 71-8 antes de o usares. Não serve para espaços públicos.`, mau: false }),
      passos: ({ b }) => ['Escolhe terreno firme e plano, sem raízes, muros, cabos ou ramos a menos de 2 m. Marca o retângulo da base e nivela-o.', 'Corta as peças e escolhe barrotes sem nós grandes nem fendas. Boleia todas as arestas ao alcance das crianças, com raio de 3 mm ou mais.', 'No chão, aparafusa os reforços e as vigas do piso aos pilares, um quadro para a frente e outro para trás. As vigas assentam nos reforços, que levam o peso ao chão. O prumo da entrada fica a 450 mm do pilar esquerdo.', 'Levanta os dois quadros, escora-os e liga-os com os barrotes do piso. Fecha a caixa de areia à frente e à direita e confere nível, prumo e diagonais.', 'Aparafusa as réguas do piso.', 'Aparafusa os dois montantes laterais por baixo do piso. O de trás fica preso só pelas tábuas do passo seguinte. Assenta os frechais em cima dos pilares e prende-os.', 'Reveste a parede de trás e a do lado esquerdo desde o chão, com folgas de 6 mm. São elas que travam a casinha. Deixa a janela no sítio do desenho. Monta depois as tábuas da guarda e a testeira.', 'No chão, monta os três pares de caibros com o respetivo tirante e cruza um parafuso na cumeeira. Assenta-os nos frechais e prende cada apoio com um esquadro.', 'Aparafusa as tábuas do telhado, da cumeeira para baixo. Não é estanque: se quiseres, cobre-o com placa asfáltica.', 'Monta a escada no chão, com cola de exterior e dois parafusos em cada ponta dos degraus. Encosta-a aos pilares da entrada e aparafusa-a de frente.',
        ...b ? ['Monta o cavalete do baloiço no chão. Aparafusa o pilar do baloiço às tábuas da caixa de areia e da guarda, pelo lado de dentro. Com ajuda, põe o cavalete de pé, assenta a viga nos dois apoios e prende-a com parafusos de 120 mm.'] : [], `Crava as estacas de ancoragem e prende-as aos pilares dos cantos${b ? ' e às pernas do cavalete' : ''}. Nenhum pé pode levantar. Forra a caixa com geotêxtil e deita 150 mm de areia lavada, própria para brincar.`, 'Lixa as farpas, tapa ou embute as cabeças dos parafusos e aplica óleo adequado a brinquedos. Deixa secar o tempo indicado.', `Ensaia antes da primeira brincadeira: um adulto empurra a casinha em todas as direções e carrega o piso${b ? '. Pendura o baloiço a 400 mm do chão, a meio da viga, e carrega-o com 100 kg parados' : ''}. Nada pode abanar ou estalar. Repete a verificação todos os meses e no início da primavera.`] },
    { id: 'arvore', cat: 'festas', nome: 'Árvore de Natal de ripas', nivel: 1, horas: 2, ferr: ['esquadria', 'berbequim', 'lixadora'],
      desc: 'Ripas cada vez mais curtas sobre um prumo. Desmonta-se e guarda-se direita.',
      par: [['W', 'Largura em baixo', 700, 400, 1000], ['n', 'Ripas', 9, 6, 14, 1]],
      build({ W, n }, b) {
        const c = W / 2; b('Base', 'CP18', c - 180, 0, 0, 360, 360, 18, 'x'); b('Prumo', 'P44', c - 22, 158, 18, 44, 44, n * 70 + 130, 'z');
        for (let i = 0; i < n; i++) { const l = Math.max(60, Math.round(W * (1 - i / n) / 10) * 10); b('Ripa ' + (i + 1), 'R22', c - l / 2, 202, 120 + i * 70, l, 22, 40, 'x'); }
      },
      hw: ({ n }) => [h('pano', 1)],
      passos: ['Corta as ripas da maior para a mais pequena e numera-as por trás.', 'Marca o centro de cada ripa e uma linha ao eixo do prumo.', 'Aparafusa o prumo à base, por baixo, com quatro parafusos.', 'Fixa as ripas de baixo para cima com um calço de 30 mm entre elas.', 'Lixa e pinta ou deixa ao natural. Decora com luzes LED.'] },
    { id: 'lanterna', cat: 'festas', nome: 'Lanterna de mesa', nivel: 1, horas: 2, ferr: ['serra', 'esquadria', 'berbequim', 'lixadora'],
      desc: 'Decoração de outono e inverno, para luz LED. Não uses velas acesas.',
      par: [['S', 'Lado', 180, 140, 260], ['h', 'Altura das colunas', 260, 160, 420]],
      build({ S, h: a }, b) { b('Base e tampa', 'CP18', 0, 0, 0, S, S, 18, 'x'); b('Base e tampa', 'CP18', 0, 0, a + 18, S, S, 18, 'x'); for (const x of [10, S - 50]) for (const y of [10, S - 32]) b('Coluna', 'R22', x, y, 18, 40, 22, a, 'z'); },
      hw: () => [h('cola', 1), h('pano', 1)],
      passos: ['Corta as quatro colunas com o mesmo batente, para a tampa ficar nivelada.', 'Marca a posição das colunas na base e copia-a para a tampa.', 'Fura e escareia por fora, cola e aparafusa.', 'Lixa e aplica velatura ou tinta.', 'Coloca a luz LED. O contraplacado não resiste a uma chama.'] },
    { id: 'prenda', cat: 'festas', nome: 'Caixa para oferecer', nivel: 1, horas: 2, ferr: ['esquadria', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Caixa com tampa encaixada, toda na mesma régua. Com 350 mm leva duas garrafas de vinho deitadas.',
      par: [['L', 'Comprimento', 350, 200, 420]],
      build({ L }, b) {
        for (const y of [0, 92]) b('Tábua do fundo', 'R12', 0, y, 0, L, 92, 12, 'x');
        for (const y of [0, 172]) b('Lado', 'R12', 0, y, 12, L, 12, 92, 'x'); for (const x of [0, L - 12]) b('Topo', 'R12', x, 12, 12, 12, 160, 92, 'y');
        for (const y of [0, 92]) b('Tábua da tampa', 'R12', 0, y, 104, L, 92, 12, 'x'); for (const x of L < 240 ? [L / 2 - 46] : [14, L - 106]) b('Travessa da tampa', 'R12', x, 14, 92, 92, 156, 12, 'y');
      },
      hw: ({ L }) => [h('cola', 1), h('verniz', 1)],
      nota: ({ L }) => ({ txt: `Por dentro ficam ${L - 24} × 160 mm, com 80 mm de altura livre debaixo das travessas da tampa. ${L >= 330 ? 'Cabem duas garrafas com até 80 mm de diâmetro e ' + (L - 24) + ' mm de altura: mede as tuas. As de espumante são mais largas e não cabem.' : 'É curta para uma garrafa de vinho de 300 mm: para isso usa pelo menos 330 mm.'}`, mau: false }),
      passos: ['Corta as peças pelo plano de corte e confirma os pares: dois lados, dois topos, duas tábuas de fundo e duas de tampa com o mesmo comprimento.', 'Lixa já as faces que ficam por dentro, a grão 120 e depois 180.', 'Cola os topos entre os lados e aperta com grampos. Quando as diagonais forem iguais, põe dois parafusos de 30 mm em cada canto, com furo prévio de 2 mm e escareado.', 'Cola as duas tábuas do fundo à moldura e fixa cada uma com quatro parafusos de 30 mm, ao centro da espessura dos lados.', 'Mede o interior real. Junta as tábuas da tampa viradas para baixo e centra as travessas: devem ficar 2 mm recuadas de cada lado para entrarem na caixa.', 'Cola e fixa as travessas com parafusos de 20 mm, dois por tábua. Não uses os de 30 mm aqui, porque furam a tampa.', 'Experimenta a tampa, boleia as arestas e aplica o acabamento por fora. Deixa arejar antes de oferecer.'] },
  ];
  function montar(t, par) {
    const caixas = [], pecas = [];
    const juntar = (nome, mat, L, W, caixa) => {
      let i = pecas.findIndex(p => p.nome === nome && p.mat === mat && Math.abs(p.L - L) < .01 && Math.abs(p.W - W) < .01);
      if (i < 0) i = pecas.push({ nome, mat, L, W, q: 0, roda: false }) - 1;
      pecas[i].q++; caixas.push({ nome, mat, ...caixa, i });
    };
    const b = (nome, mat, x, y, z, dx, dy, dz, fio) => {
      const m = MAT[mat], d = { x: dx, y: dy, z: dz }, L = d[fio], o = ['x', 'y', 'z'].filter(a => a !== fio), iT = o.findIndex(a => Math.abs(d[a] - m.T) < .01);
      const W = d[o[1 - iT]];
      juntar(nome, mat, L, W, { x, y, z, dx, dy, dz, fio });
    };
    /* Peça com cortes inclinados: polígono convexo no plano perpendicular a `eixo`, com espessura d a partir de a. O primeiro lado dá o fio.
       Com perfil = true é a secção que tem a forma do polígono e a peça corre ao longo do eixo. A medida de corte é o retângulo que a contém. */
    b.poli = (nome, mat, eixo, a, d, pol, perfil) => {
      const [u, v] = ['x', 'y', 'z'].filter(k => k !== eixo), ex = (i, j) => { const l = pol.map(p => p[0] * i + p[1] * j); return Math.max(...l) - Math.min(...l); };
      const c = [pol[1][0] - pol[0][0], pol[1][1] - pol[0][1]], m = Math.hypot(...c), A = ex(c[0] / m, c[1] / m), B = ex(-c[1] / m, c[0] / m), r = n => Math.round(n * 10) / 10, min = [0, 1].map(k => Math.min(...pol.map(p => p[k])));
      /* De uma régua corta-se sempre a largura toda; o que sobra abre-se depois */
      const larg = r(perfil ? (Math.abs(A - MAT[mat].T) < .01 ? B : A) : B), W = MAT[mat].tipo === 'barra' && larg < MAT[mat].W ? MAT[mat].W : larg;
      juntar(nome, mat, r(perfil ? d : A), W, { [eixo]: a, ['d' + eixo]: d, [u]: min[0], ['d' + u]: ex(1, 0), [v]: min[1], ['d' + v]: ex(0, 1), eixo, pol: pol.map(p => [p[0] - min[0], p[1] - min[1]]), T: perfil ? Math.min(A, B) : d });
    };
    t.build(par, b);
    return { caixas, pecas };
  }
  const gerar = (t, par) => { const { caixas, pecas } = montar(t, par); return { caixas, pecas, mats: [...new Set(pecas.map(p => p.mat))].map(material), ferr: t.hw(par).map(f => ({ ...f, conf: false })) }; };
  /* Geometria de sólidos convexos, para ordenar o desenho e detetar colisões */
  const faces = c => {
    const o = [c.x, c.y, c.z], K = ['x', 'y', 'z'], e = c.pol ? K.indexOf(c.eixo) : 2, [u, v] = [0, 1, 2].filter(k => k !== e), pol = c.pol || [[0, 0], [c.dx, 0], [c.dx, c.dy], [0, c.dy]], D = c['d' + K[e]];
    const pt = (p, h) => { const r = [...o]; r[u] += p[0]; r[v] += p[1]; r[e] += h; return r; }, eixo = s => { const r = [0, 0, 0]; r[e] = s; return r; };
    const m = [0, 1].map(k => pol.reduce((s, p) => s + p[k], 0) / pol.length), l = [{ n: eixo(1), v: pol.map(p => pt(p, D)) }, { n: eixo(-1), v: pol.map(p => pt(p, 0)) }];
    pol.forEach((p, i) => { const q = pol[(i + 1) % pol.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); let a = (q[1] - p[1]) / L, b = (p[0] - q[0]) / L; if (a * (p[0] - m[0]) + b * (p[1] - m[1]) < 0) { a = -a; b = -b; } const n = [0, 0, 0]; n[u] = a; n[v] = b; l.push({ n, v: [pt(p, 0), pt(q, 0), pt(q, D), pt(p, D)] }); });
    return l;
  };
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /* Eixos de separação: devolve, por eixo, a folga de a para b e de b para a */
  const folgas = (a, b) => {
    const A = faces(a), B = faces(b), V = [A, B].map(f => [...f[0].v, ...f[1].v]), ar = f => [f[0].n, ...f.slice(2).map(q => cruz(f[0].n, q.n))], ns = [...A, ...B].map(f => f.n);
    for (const p of ar(A)) for (const q of ar(B)) { const n = cruz(p, q), m = Math.hypot(...n); if (m > 1e-6) ns.push(n.map(x => x / m)); }
    return ns.map(n => { const [p, q] = V.map(l => { const d = l.map(x => x[0] * n[0] + x[1] * n[1] + x[2] * n[2]); return [Math.min(...d), Math.max(...d)]; }); return { n, ab: q[0] - p[1], ba: p[0] - q[1] }; });
  };
  const explodir = (caixas, e) => {
    const lim = a => [Math.min(...caixas.map(c => c[a])), Math.max(...caixas.map(c => c[a] + c['d' + a]))], cen = ['x', 'y', 'z'].map(a => (lim(a)[0] + lim(a)[1]) / 2);
    return caixas.map(c => { const o = { ...c }; ['x', 'y', 'z'].forEach((a, i) => o[a] += (c[a] + c['d' + a] / 2 - cen[i]) * e); return o; });
  };
  /* Ordem de desenho, de trás para a frente, na vista axonométrica */
  const ordenar = cx => {
    const E = .05, reto = (a, b) => a.x + a.dx <= b.x + E || a.y + a.dy <= b.y + E || a.z + a.dz <= b.z + E;
    const tras = (a, b) => a.pol || b.pol ? folgas(a, b).some(f => { const d = f.n[0] + f.n[1] + f.n[2]; return (d > 1e-6 && f.ab >= -E) || (d < -1e-6 && f.ba >= -E); }) : reto(a, b);
    const iv = (c, a, b) => { if (!c.pol) return [c[a] - c[b] - c['d' + b], c[a] + c['d' + a] - c[b]]; const K = { x: 0, y: 1, z: 2 }, f = faces(c), l = [...f[0].v, ...f[1].v].map(p => p[K[a]] - p[K[b]]); return [Math.min(...l), Math.max(...l)]; }, toca = (p, q) => [['x', 'y'], ['x', 'z'], ['y', 'z']].every(([a, b]) => { const u = iv(p, a, b), v = iv(q, a, b); return u[0] < v[1] - E && v[0] < u[1] - E; });
    const n = cx.length, antes = cx.map(() => []); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (toca(cx[i], cx[j])) { if (tras(cx[i], cx[j])) antes[j].push(i); else if (tras(cx[j], cx[i])) antes[i].push(j); }
    const ordem = [], v = new Set(), vis = i => { if (v.has(i)) return; v.add(i); antes[i].forEach(vis); ordem.push(cx[i]); }; cx.forEach((_, i) => vis(i));
    return ordem;
  };
  const material = id => { const { cor, est, ...m } = MAT[id]; return { id, ...m, conf: false }; };
  const artigo = (id, q) => ({ ...h(id, q), conf: false });
  const base = t => Object.fromEntries(t.par.map(p => [p[0], p[2]]));
  /* Obras guardadas antes de um projeto ganhar parâmetros mantêm o desenho com que foram criadas */
  const completo = (t, par) => ({ ...base(t), ...t.antes, ...par });
  const passos = (t, par) => typeof t.passos === 'function' ? t.passos(par) : t.passos;
  return { MAT, FERR, CAT, abrigo, baloico, completo, passos, faces, folgas, explodir, ordenar, lista, gerar, montar, ferragem: h, base, material, artigo, de: id => lista.find(t => t.id === id) };
})();
if (typeof module !== 'undefined') module.exports = Projetos;

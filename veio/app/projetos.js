/* Projetos originais, desenhados para esta aplicação com secções correntes de loja. Cada um descreve caixas 3D
   (x largura, y profundidade, z altura, mm); a lista de peças sai dessas caixas, por isso desenho e medidas nunca divergem. */
const Projetos = (() => {
  const MAT = Precos.MAT, ART = Precos.ART;
  const FERR = { serra: 'Serra circular ou de calha', esquadria: 'Serra de esquadria', tico: 'Serra tico-tico', berbequim: 'Berbequim / aparafusadora', lixadora: 'Lixadora', grampos: 'Grampos', plaina: 'Plaina' };
  const CAT = { interior: 'Casa', jardim: 'Jardim', oficina: 'Oficina', criancas: 'Crianças', festas: 'Épocas e presentes' };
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
    for (const z of [baixo, t - 44]) { for (const x of [74, W - 101]) b('Travessa curta', 'R27', x, 30, z, 27, D - 60, 44, 'y'); for (const y of [30, D - 57]) b('Travessa longa', 'R27', 101, y, z, W - 202, 27, 44, 'x'); }
  };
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
      hw: ({ n }) => [h('p450', (n + 2) * 6), h('p316', 24), h('cola', 1), h('verniz', 1), h('esq', 2), h('buchas', 2)],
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
      hw: () => [h('p450', 20), h('p316', 40), h('dobr', 4), h('pux', 2), h('niv', 4), h('cola', 1), h('verniz', 1), h('esq', 2), h('buchas', 2)],
      passos: ['Corta as peças e confirma que as duas portas têm a mesma medida.', 'Marca a prateleira nas duas ilhargas ao mesmo tempo, cola e aparafusa o corpo.', 'Iguala as diagonais e fixa as costas.', 'Abre nas portas os furos de 35 mm para as dobradiças, com a distância à aresta indicada pelo fabricante. Experimenta primeiro numa sobra.', 'Monta as portas com 3 mm de folga ao centro e afina nas dobradiças.', ACAB, 'Monta puxadores e pés e fixa o armário à parede.'] },
    { id: 'secretaria', cat: 'interior', nome: 'Secretária de painel', nivel: 1, horas: 5, ferr: ['serra', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Tampo, duas ilhargas e duas travessas. Sai quase toda de um só painel.',
      par: [['W', 'Largura', 1200, 900, 1500], ['D', 'Profundidade', 600, 450, 750], ['H', 'Altura', 740, 650, 780]],
      build({ W, D, H }, b) {
        b('Tampo', 'CP18', 0, 0, H - 18, W, D, 18, 'x');
        b('Ilharga', 'CP18', 40, 20, 0, 18, D - 40, H - 18, 'z'); b('Ilharga', 'CP18', W - 58, 20, 0, 18, D - 40, H - 18, 'z');
        b('Travessa traseira', 'CP18', 58, 60, H - 318, W - 116, 18, 300, 'x'); b('Travessa frontal', 'CP18', 58, D - 78, H - 78, W - 116, 18, 60, 'x');
      },
      hw: () => [h('p450', 20), h('p316', 24), h('esq', 6), h('cola', 1), h('niv', 4), h('verniz', 1)],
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
      hw: ({ D }) => { const l = Math.floor((D - 33) / 50) * 50; return [l === 350 ? h('corr', 1) : h('corrx', 1, `Corrediças de esferas ${l} mm`), h('pux', 1), h('p440', 32), h('p316', 30), h('cola', 1), h('verniz', 1)]; },
      passos: ['Confirma a folga das corrediças que compraste. O desenho conta com 13 mm de cada lado.', 'Corta o corpo e monta ilhargas, base e divisória com cola e parafusos.', 'Fixa o tampo e, com as diagonais iguais, as costas.', 'Monta a caixa da gaveta e aparafusa o fundo por baixo. Mede a largura real antes de seguir.', 'Aparafusa as corrediças ao corpo e à gaveta, niveladas e recuadas 18 mm da frente.', 'Coloca a frente com 2 mm de folga em toda a volta, usando calços, e aparafusa-a por dentro.', 'Lixa, aplica o acabamento e monta o puxador no fim.'] },
    { id: 'centro', cat: 'interior', nome: 'Mesa de centro', nivel: 2, horas: 6, ferr: ['serra', 'esquadria', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Tampo de contraplacado e prateleira de ripas por baixo, para revistas e mantas.',
      par: [['W', 'Largura', 1000, 700, 1300], ['D', 'Profundidade', 550, 400, 700], ['H', 'Altura', 420, 350, 500]],
      build({ W, D, H }, b) { b('Tampo', 'CP18', 0, 0, H - 18, W, D, 18, 'x'); leve(b, W, D, H - 18, 90); fila(101, W - 101, 40, 30, x => b('Ripa da prateleira', 'R22', x, 30, 134, 40, D - 60, 22, 'y')); },
      hw: ({ W }) => [h('p450', 32), h('p440', Math.floor((W - 172) / 70) * 2), h('p316', 24), h('esq', 6), h('cola', 1), h('verniz', 1)],
      passos: ['Corta pernas, travessas e ripas. Agrupa as peças iguais e confirma o comprimento de todas.', 'Aparafusa as travessas curtas à face interior das pernas, com cola e furo prévio de 2,5 mm.', 'Une as duas laterais com as travessas longas, aparafusadas através das curtas.', 'Confere diagonais e apoio no chão antes de a cola secar.', 'Distribui as ripas com folgas iguais e aparafusa-as às travessas inferiores.', 'Fixa o tampo por baixo com esquadros, boleia as arestas e aplica o acabamento.'] },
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
      hw: () => [h('p6120', 16), h('p580', 16), h('p430', 40), h('esq', 10), h('cola', 1), h('verniz', 2)],
      passos: ['Cola as duas placas do tampo com uma camada fina e contínua. Aparafusa por baixo e deixa curar numa superfície plana.', 'Corta pernas e travessas. Verifica que as quatro pernas são iguais.', 'Aparafusa as travessas curtas à face interior das pernas, em cima e em baixo.', 'Une as laterais com as travessas longas, com parafusos de 120 mm através das curtas e furo prévio.', 'Coloca os apoios do tampo e confere as diagonais.', 'Centra o tampo e fixa-o por baixo com esquadros, sem atravessar a face superior.', 'Boleia bem as arestas, lixa e aplica pelo menos três demãos no tampo.'] },
    { id: 'tamborete', cat: 'interior', nome: 'Banco alto', nivel: 2, horas: 4, ferr: ['serra', 'esquadria', 'berbequim', 'lixadora'],
      desc: 'Banco quadrado com travamento em baixo. Ajusta a altura para mesa ou balcão.',
      par: [['W', 'Lado do assento', 340, 320, 420], ['H', 'Altura', 450, 420, 700]],
      build({ W, H }, b) { b('Assento', 'CP18', 0, 0, H - 18, W, W, 18, 'x'); leve(b, W, W, H - 18, 120); },
      hw: () => [h('p450', 32), h('p316', 16), h('esq', 4), h('cola', 1), h('verniz', 1)],
      passos: ['Corta as quatro pernas de uma vez, com um batente na serra.', 'Cola e aparafusa as travessas curtas à face interior das pernas.', 'Une as duas laterais com as travessas longas e confere a esquadria.', 'Põe o banco numa superfície plana e corrige a perna que oscilar.', 'Fixa o assento por baixo com esquadros e arredonda os cantos.', ACAB + ' Experimenta a estabilidade antes de usar, sobretudo na altura de balcão.'] },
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
      hw: ({ n, a }) => [h('p330', n > 1 ? 52 + a * 8 : 20 + a * 16), ...(n === 1 && !a ? [h('p320', 8)] : []), h('cola', 1), h('verniz', 1)],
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
      hw: ({ n, W }) => [h('p560', 24 + n * 2 * (Math.max(0, Math.ceil((W - 282) / 450) - 1) + 2)), h('oleo', 1)],
      passos: ['Corta as peças e trata todos os topos cortados com protetor. É por aí que a água entra.', 'Aparafusa as travessas curtas à face interior das pernas, faceadas por cima.', 'Junta as travessas longas e depois os apoios intermédios.', 'Confere que o banco assenta sem oscilar e que as diagonais são iguais.', 'Aparafusa as réguas com calços de 6 mm entre elas e furo prévio junto às pontas.', 'Boleia as arestas do assento e aplica duas demãos de óleo de exterior.'] },
    { id: 'mesajardim', cat: 'jardim', nome: 'Mesa de jardim', nivel: 2, horas: 7, ferr: ['esquadria', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Combina com o banco: a mesma estrutura, à altura de refeição.',
      par: [['W', 'Largura', 1500, 1000, 2200], ['H', 'Altura', 740, 700, 780], ['n', 'Réguas do tampo', 6, 5, 7, 1]],
      build({ W, H, n }, b) { exterior(b, W, H, n, 'Régua do tampo'); },
      hw: ({ n, W }) => [h('p560', 24 + n * 2 * (Math.max(0, Math.ceil((W - 282) / 450) - 1) + 2)), h('oleo', 2)],
      passos: ['Corta as peças e trata os topos cortados com protetor.', 'Monta as duas laterais: pernas por fora, travessa curta por dentro, faceadas por cima.', 'Une as laterais com as travessas longas e reparte os apoios intermédios.', 'Confere as diagonais e se a mesa oscila. Se oscilar, junta escoras a 45° entre pernas e travessas.', 'Aparafusa as réguas do tampo com calços de 6 mm, começando pelas duas de fora.', 'Lixa o tampo, boleia as arestas e aplica duas demãos de óleo.'] },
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
      hw: ({ n }) => [h('p560', 44 + n * 6), h('oleo', 1)],
      passos: ['Corta as peças e trata os topos cortados.', 'Aparafusa cada travessa lateral à face interior de uma perna traseira e de uma da frente. Faz a segunda lateral em espelho.', 'Une as laterais com as três travessas do assento.', 'Aparafusa as réguas do assento com calços de 6 mm.', 'Fixa as réguas das costas por trás das pernas traseiras.', 'Assenta os braços sobre as pernas da frente e aparafusa-os também às traseiras.', 'Arredonda braços e frente do assento, lixa e aplica óleo. Com 8 ou 9 réguas fica um sofá de dois lugares.'],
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
      hw: ({ r, W, D }) => [h('p560', r * 16 + 30), h('geo', Math.ceil((W + 600) * (D + 600) / 1e5) / 10), h('agr', 1)],
      passos: ['Corta as réguas e trata os topos. Confirma com o fornecedor que o tratamento é adequado a hortícolas.', 'Aparafusa as réguas curtas a dois prumos de canto, começando pela fiada de baixo.', 'Une os dois lados com as réguas longas, fiada a fiada.', 'Fixa os apoios do fundo por dentro e aparafusa neles as réguas do fundo, com folga.', 'Forra com manta geotêxtil e agrafa-a abaixo do bordo.', 'Coloca o canteiro nivelado no sítio definitivo antes de encher. Cheio, não se move.'],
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
      hw: ({ n, H }) => [h('p560', Math.floor((H + 6) / 126) * 12 + n * 28), h('p6120', n * 4), h('p450', 12), h('oleo', 3), h('buchas', 4)],
      passos: ['Confirma que o sítio é coberto e que o chão está nivelado.', 'Corta tudo e trata os topos. Marca nos quatro prumos a altura das prateleiras.', 'Aparafusa os apoios entre os prumos, com parafusos de 120 mm e furo prévio.', 'Levanta o conjunto, confere o prumo e reveste as costas com calços de 6 mm. São elas que travam o móvel.', 'Reveste as laterais e monta as réguas das prateleiras.', 'Aparafusa o topo e aplica duas demãos de óleo em todas as faces.', 'Fixa o móvel à parede em dois pontos antes de o carregar.'] },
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
      hw: () => [h('p6120', 16), h('p580', 16), h('p450', 24), h('p430', 24), h('cola', 1)],
      passos: ['Corta pernas e travessas. Verifica se as quatro pernas têm exatamente a mesma altura.', 'Aparafusa as travessas curtas à face interior das pernas, com parafusos de 80 mm. Ficam duas laterais.', 'Fura previamente com 4 mm e une as laterais com as travessas longas, com parafusos de 120 mm através das curtas.', 'Confere as diagonais em planta e aperta tudo.', 'Pousa a prateleira sobre as travessas inferiores e aparafusa-a.', 'Cola as duas placas do tampo, aparafusa de baixo para cima e deixa curar com pesos.', 'Fixa o tampo às travessas superiores com 50 mm de balanço em toda a volta.'] },
    { id: 'painel', cat: 'oficina', nome: 'Painel de ferramentas', nivel: 1, horas: 3, ferr: ['serra', 'esquadria', 'berbequim', 'lixadora'],
      desc: 'Painel de parede com caixa em baixo, prateleira estreita e lugar para ganchos.',
      par: [['W', 'Largura', 900, 500, 1200], ['H', 'Altura', 650, 450, 900], ['D', 'Profundidade da caixa', 180, 120, 220]],
      build({ W, H, D }, b) {
        b('Painel', 'CP18', 0, 0, 0, W, 18, H, 'x'); b('Fundo da caixa', 'CP18', 0, 18, 0, W, D - 18, 18, 'x');
        for (const x of [0, W - 18]) b('Topo da caixa', 'CP18', x, 18, 18, 18, D - 18, 80, 'y'); b('Frente da caixa', 'R22', 18, D - 22, 18, W - 36, 22, 40, 'x');
        b('Prateleira estreita', 'CP18', 0, 18, Math.round(H * .55), W, 80, 18, 'x');
      },
      hw: () => [h('p450', 24), h('cola', 1), h('buchas', 6), h('verniz', 1)],
      passos: ['Corta as peças e faz já na prateleira estreita os furos para chaves e formões.', 'Aparafusa por trás do painel o fundo da caixa e a prateleira.', 'Cola os topos e a frente da caixa.', 'Lixa e enverniza antes de montar na parede.', 'Fixa à parede em seis pontos, com buchas adequadas ao suporte.', 'Dispõe as ferramentas no chão, marca os contornos e só depois coloca os ganchos.'] },
    { id: 'caixa', cat: 'oficina', nome: 'Caixa de ferramentas', nivel: 1, horas: 2, ferr: ['tico', 'berbequim', 'lixadora'],
      desc: 'Cinco peças e um varão. Bom primeiro projeto.',
      par: [['L', 'Comprimento', 450, 300, 700], ['W', 'Largura', 220, 160, 300], ['h', 'Altura das abas', 130, 90, 180]],
      build({ L, W, h: a }, b) {
        const H = a + 120;
        b('Topo', 'CP15', 0, 0, 0, 15, W, H, 'z'); b('Topo', 'CP15', L - 15, 0, 0, 15, W, H, 'z');
        b('Aba', 'CP15', 15, 0, 0, L - 30, 15, a, 'x'); b('Aba', 'CP15', 15, W - 15, 0, L - 30, 15, a, 'x');
        b('Fundo', 'CP15', 15, 15, 0, L - 30, W - 30, 15, 'x'); b('Pega (varão)', 'V28', 15, W / 2 - 14, H - 55, L - 30, 28, 28, 'x');
      },
      hw: () => [h('p440', 22), h('cola', 1)],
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
      hw: ({ W }) => [h('p440', 60 + Math.floor((W + 80) / 120) * 2), h('cola', 1), h('verniz', 2), h('esq', 2), h('buchas', 2)],
      passos: ['Corta os painéis. Se quiseres janelas, desenha-as com cantos redondos e corta-as com a tico-tico.', 'Aparafusa os prumos à parede de trás e aos lados da porta.', 'Junta as paredes laterais e depois a verga.', 'Fixa as ripas do teto com folgas iguais. Não servem para trepar.', 'Arredonda todas as arestas e cantos, lixa a grão 180 e tapa as cabeças dos parafusos.', 'Aplica verniz indicado para brinquedos (norma EN 71-3, no rótulo).', 'Prende a casinha à parede para não tombar.'],
      nota: () => ({ txt: 'Não é um brinquedo certificado. Verifica cantos, folgas onde caibam dedos e estabilidade, e vigia a brincadeira.', mau: false }) },
    { id: 'arvore', cat: 'festas', nome: 'Árvore de Natal de ripas', nivel: 1, horas: 2, ferr: ['esquadria', 'berbequim', 'lixadora'],
      desc: 'Ripas cada vez mais curtas sobre um prumo. Desmonta-se e guarda-se direita.',
      par: [['W', 'Largura em baixo', 700, 400, 1000], ['n', 'Ripas', 9, 6, 14, 1]],
      build({ W, n }, b) {
        const c = W / 2; b('Base', 'CP18', c - 180, 0, 0, 360, 360, 18, 'x'); b('Prumo', 'P44', c - 22, 158, 18, 44, 44, n * 70 + 130, 'z');
        for (let i = 0; i < n; i++) { const l = Math.max(60, Math.round(W * (1 - i / n) / 10) * 10); b('Ripa ' + (i + 1), 'R22', c - l / 2, 202, 120 + i * 70, l, 22, 40, 'x'); }
      },
      hw: ({ n }) => [h('p450', 4), h('p440', n * 2), h('pano', 1)],
      passos: ['Corta as ripas da maior para a mais pequena e numera-as por trás.', 'Marca o centro de cada ripa e uma linha ao eixo do prumo.', 'Aparafusa o prumo à base, por baixo, com quatro parafusos.', 'Fixa as ripas de baixo para cima com um calço de 30 mm entre elas.', 'Lixa e pinta ou deixa ao natural. Decora com luzes LED.'] },
    { id: 'lanterna', cat: 'festas', nome: 'Lanterna de mesa', nivel: 1, horas: 2, ferr: ['serra', 'esquadria', 'berbequim', 'lixadora'],
      desc: 'Decoração de outono e inverno, para luz LED. Não uses velas acesas.',
      par: [['S', 'Lado', 180, 140, 260], ['h', 'Altura das colunas', 260, 160, 420]],
      build({ S, h: a }, b) { b('Base e tampa', 'CP18', 0, 0, 0, S, S, 18, 'x'); b('Base e tampa', 'CP18', 0, 0, a + 18, S, S, 18, 'x'); for (const x of [10, S - 50]) for (const y of [10, S - 32]) b('Coluna', 'R22', x, y, 18, 40, 22, a, 'z'); },
      hw: () => [h('p440', 8), h('cola', 1), h('pano', 1)],
      passos: ['Corta as quatro colunas com o mesmo batente, para a tampa ficar nivelada.', 'Marca a posição das colunas na base e copia-a para a tampa.', 'Fura e escareia por fora, cola e aparafusa.', 'Lixa e aplica velatura ou tinta.', 'Coloca a luz LED. O contraplacado não resiste a uma chama.'] },
    { id: 'prenda', cat: 'festas', nome: 'Caixa para oferecer', nivel: 1, horas: 2, ferr: ['esquadria', 'berbequim', 'lixadora', 'grampos'],
      desc: 'Caixa com tampa encaixada, toda na mesma régua. Com 350 mm leva duas garrafas de vinho deitadas.',
      par: [['L', 'Comprimento', 350, 200, 420]],
      build({ L }, b) {
        for (const y of [0, 92]) b('Tábua do fundo', 'R12', 0, y, 0, L, 92, 12, 'x');
        for (const y of [0, 172]) b('Lado', 'R12', 0, y, 12, L, 12, 92, 'x'); for (const x of [0, L - 12]) b('Topo', 'R12', x, 12, 12, 12, 160, 92, 'y');
        for (const y of [0, 92]) b('Tábua da tampa', 'R12', 0, y, 104, L, 92, 12, 'x'); for (const x of L < 240 ? [L / 2 - 46] : [14, L - 106]) b('Travessa da tampa', 'R12', x, 14, 92, 92, 156, 12, 'y');
      },
      hw: ({ L }) => [h('p330', 16), h('p320', L < 240 ? 4 : 8), h('cola', 1), h('verniz', 1)],
      nota: ({ L }) => ({ txt: `Por dentro ficam ${L - 24} × 160 mm, com 80 mm de altura livre debaixo das travessas da tampa. ${L >= 330 ? 'Cabem duas garrafas com até 80 mm de diâmetro e ' + (L - 24) + ' mm de altura: mede as tuas. As de espumante são mais largas e não cabem.' : 'É curta para uma garrafa de vinho de 300 mm: para isso usa pelo menos 330 mm.'}`, mau: false }),
      passos: ['Corta as peças pelo plano de corte e confirma os pares: dois lados, dois topos, duas tábuas de fundo e duas de tampa com o mesmo comprimento.', 'Lixa já as faces que ficam por dentro, a grão 120 e depois 180.', 'Cola os topos entre os lados e aperta com grampos. Quando as diagonais forem iguais, põe dois parafusos de 30 mm em cada canto, com furo prévio de 2 mm e escareado.', 'Cola as duas tábuas do fundo à moldura e fixa cada uma com quatro parafusos de 30 mm, ao centro da espessura dos lados.', 'Mede o interior real. Junta as tábuas da tampa viradas para baixo e centra as travessas: devem ficar 2 mm recuadas de cada lado para entrarem na caixa.', 'Cola e fixa as travessas com parafusos de 20 mm, dois por tábua. Não uses os de 30 mm aqui, porque furam a tampa.', 'Experimenta a tampa, boleia as arestas e aplica o acabamento por fora. Deixa arejar antes de oferecer.'] },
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
    return { caixas, pecas, mats: [...new Set(pecas.map(p => p.mat))].map(material), ferr: t.hw(par).map(f => ({ ...f, conf: false })) };
  }
  const material = id => { const { cor, est, ...m } = MAT[id]; return { id, ...m, conf: false }; };
  const artigo = (id, q) => ({ ...h(id, q), conf: false });
  const base = t => Object.fromEntries(t.par.map(p => [p[0], p[2]]));
  /* Obras guardadas antes de um projeto ganhar parâmetros mantêm o desenho com que foram criadas */
  const completo = (t, par) => ({ ...base(t), ...t.antes, ...par });
  const passos = (t, par) => typeof t.passos === 'function' ? t.passos(par) : t.passos;
  return { MAT, FERR, CAT, completo, passos, lista, gerar, base, material, artigo, de: id => lista.find(t => t.id === id) };
})();
if (typeof module !== 'undefined') module.exports = Projetos;

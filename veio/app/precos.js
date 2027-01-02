/* Base de preços. Origem: resultados públicos de pesquisa do site leroymerlin.pt, vistos em 31-12-2026, preços de prateleira com IVA.
   O site não permite leitura automática das páginas: os valores podem estar desatualizados e devem ser confirmados.
   est: true = estimativa, não foi encontrado preço na loja. */
const Precos = (() => {
  const S = 'https://www.leroymerlin.pt/produtos/', R = S + 'madeiras-e-acrilicos/ripas-de-madeira/', F = S + 'ferragens/ferragens-de-fixacao/parafusos/';
  const DATA = '31-12-2026';
  const MAT = {
    CP18: { nome: 'Contraplacado 18 mm', tipo: 'painel', L: 2440, W: 1220, T: 18, trim: 5, preco: 86.99, ref: '18896794', url: S + 'placa-de-contraplacado-2500x1220x18mm-18896794.html', cor: '#e8c489' },
    CP15: { nome: 'Contraplacado 15 mm', tipo: 'painel', L: 2440, W: 1220, T: 15, trim: 5, preco: 67.99, url: S + 'madeiras-e-acrilicos/paineis-para-construcao/', cor: '#e8c489' },
    CP5: { nome: 'Contraplacado 5 mm', tipo: 'painel', L: 2440, W: 1220, T: 5, trim: 5, preco: 37.99, ref: '18896752', url: S + 'placa-de-contraplacado-2500x1220x5mm-18896752.html', cor: '#c99a5b' },
    B100: { nome: 'Barrote pinho tratado 100 × 70', tipo: 'barra', L: 3000, W: 100, T: 70, trim: 0, preco: 17.89, ref: '19824350', url: S + 'barrote-pinho-tipo-madeira-macica-tratado-3-00x0-1x0-07m-19824350.html', cor: '#c49a5c' },
    P50: { nome: 'Pinho aplainado 70 × 50', tipo: 'barra', L: 2500, W: 70, T: 50, trim: 0, preco: 15.99, url: R + 'ripas-de-pinho-aplainadas-p.html', cor: '#dca566' },
    P44: { nome: 'Casquinha aplainada 44 × 44', tipo: 'barra', L: 2400, W: 44, T: 44, trim: 0, preco: 9.49, url: R, cor: '#e6b878' },
    R27: { nome: 'Casquinha aplainada 44 × 27', tipo: 'barra', L: 2400, W: 44, T: 27, trim: 0, preco: 6.45, url: R, cor: '#d9a562' },
    R22: { nome: 'Pinho aplainado 40 × 22', tipo: 'barra', L: 2600, W: 40, T: 22, trim: 0, preco: 3.99, url: R + 'ripas-de-pinho-aplainadas-p.html', cor: '#e2b36f' },
    R12: { nome: 'Casquinha aplainada 92 × 12', tipo: 'barra', L: 2400, W: 92, T: 12, trim: 0, preco: 6.79, ref: '17579814', url: S + 'ripa-de-madeira-aplainada-casquinha-branca-12x92x2400mm-17579814.html', cor: '#ecc88d' },
    D120: { nome: 'Régua de deck pinho classe 4, 120 × 21', tipo: 'barra', L: 2400, W: 120, T: 21, trim: 0, preco: 9.89, url: S + 'pavimentos-e-revestimentos/pavimentos-e-revestimentos-exteriores/decks-para-exterior/deck-de-madeira-pinho-p.html', cor: '#d8a765' },
    V28: { nome: 'Varão faia envernizado Ø28', tipo: 'barra', L: 2000, W: 28, T: 28, trim: 0, preco: 4.79, ref: '17900715', url: S + 'varao-para-cortinado-inspire-madeira-envernizada-d28mm-2m-faia-17900715.html', cor: '#c98d5a' },
    F40: { nome: 'Ripa faia aplainada 40 × 30', tipo: 'barra', L: 2000, W: 40, T: 30, trim: 0, preco: 12, est: true, cor: '#e0ab7c' },
  };
  const ART = {
    p316: { nome: 'Parafusos 3 × 16 mm', un: 'un', emb: 50, preco: 1.59, url: F + 'parafusos-para-madeira/parafusos-para-madeira-standers-p.html' },
    p330: { nome: 'Parafusos 3,5 × 30 mm', un: 'un', emb: 250, preco: 6.29, ref: '82231846', url: S + '250-parafusos-standers-plano-oval-pz-cromado-3-5x30-82231846.html' },
    p320: { nome: 'Parafusos inox A2 3 × 20 mm', un: 'un', emb: 35, preco: 2.79, url: F + 'parafusos-inox/' },
    p430: { nome: 'Parafusos 4 × 30 mm', un: 'un', emb: 250, preco: 6.69, url: F + 'parafusos-para-madeira/parafusos-para-madeira-standers-p.html' },
    p440: { nome: 'Parafusos 4 × 40 mm', un: 'un', emb: 150, preco: 6.09, url: F + 'parafusos-para-madeira/parafusos-para-madeira-standers-p.html' },
    p450: { nome: 'Parafusos 4 × 50 mm', un: 'un', emb: 200, preco: 11.89, url: F + 'parafusos-pretos-para-madeira-p.html' },
    p560: { nome: 'Parafusos inox A2 5 × 60 mm', un: 'un', emb: 60, preco: 9.09, url: F + 'parafusos-inox/' },
    p580: { nome: 'Parafusos inox A2 5 × 80 mm', un: 'un', emb: 35, preco: 10.99, url: F + 'parafusos-inox/' },
    p6120: { nome: 'Parafusos 6 × 120 mm', un: 'un', emb: 25, preco: 16.2, url: F + 'parafusos-para-madeira/parafusos-para-madeira-fischer-p.html' },
    cola: { nome: 'Cola branca D3, 750 g', un: 'frasco', emb: 1, preco: 10.29, ref: '82010107', url: S + 'cola-branca-para-madeira-uhu-resist-agua-750gr-82010107.html' },
    verniz: { nome: 'Verniz aquoso interior, 0,75 L', un: 'lata', emb: 1, preco: 10.99, ref: '16699774', url: S + 'tintas-e-drogaria/tintas-e-tratamentos-para-madeiras-interiores/vernizes-para-madeiras-interiores/verniz-luxens-aquoso-madeira-0-75l-incolor-16699774.html' },
    oleo: { nome: 'Óleo teca para exterior, 0,75 L', un: 'lata', emb: 1, preco: 11.19, ref: '88831737', url: S + 'oleo-teca-madeira-exterior-alta-resistencia-incolor-mate-0-75-l-luxens-88831737.html' },
    alim: { nome: 'Óleo para madeira em contacto com alimentos, 0,25 L', un: 'lata', emb: 1, preco: 10.09, ref: '14703010', url: S + 'oleo-para-madeira-bloom-incolor-0-25l-14703010.html' },
    dobr: { nome: 'Dobradiça de caneco reta 35 mm', un: 'un', emb: 1, preco: 2.34, ref: '79671876', url: S + 'dobradica-de-caneco-reta-35mm-niquelada-110-para-moveis-de-cozinha-1-unidade-79671876.html' },
    pux: { nome: 'Puxador', un: 'un', emb: 1, preco: 3.49, ref: '18692793', url: S + 'ferragens/ferragens-para-moveis/puxadores-para-moveis/puxador-para-movel-prata-e-branco-18692793.html' },
    esq: { nome: 'Esquadros zincados 40 × 40 mm', un: 'un', emb: 12, preco: 5.99, ref: '94885826', url: S + '12-esquadros-reforcados-40x40x15x2mm-zincado-94885826.html' },
    niv: { nome: 'Pés niveladores M8', un: 'un', emb: 4, preco: 2.85, ref: '14892402', url: S + 'ferragens/ferragens-para-moveis/pes-para-moveis/4-niveladores-para-pes-m8-4-unidades-14892402.html' },
    corr: { nome: 'Corrediças de esferas 350 mm', un: 'par', emb: 1, preco: 7.49, ref: '88794743', url: S + 'conjunto-de-corredicas-de-rolamentos-de-esferas-pk44-gamet-para-uma-gaveta-extensao-total-carga-maxima-30-kg-l-350-mm-88794743.html' },
    roda: { nome: 'Rodízio giratório com travão, 75 mm, 50 kg', un: 'un', emb: 1, preco: 5.09, ref: '82629515', url: S + 'roda-com-travao-standers-360-75mm-50kg-preto-82629515.html' },
    dobc: { nome: 'Dobradiça retangular 20 × 60 mm', un: 'un', emb: 1, preco: 1.49, ref: '15041061', url: S + 'dobradica-retangular-20x60mm-15041061.html' },
    cordapp: { nome: 'Corda entrançada de polipropileno 6 mm, 20 m', un: 'm', emb: 20, preco: 6.29, ref: '89112716', url: S + 'corda-polipropileno-branco-6-mm-20-metros-standers-89112716.html' },
    geo: { nome: 'Manta geotêxtil, rolo 1 × 10 m', un: 'm²', emb: 10, preco: 11.49, ref: '93509502', url: S + 'malha-anti-ervas-geotextil-1x10-m-93509502.html' },
    placa: { nome: 'Placa asfáltica ondulada, 2 × 0,81 m', un: 'un', emb: 1, preco: 15.37, ref: '18347364', url: S + 'placa-asfaltica-easyfix-preto-2x0-81m-18347364.html' },
    baloico: { nome: 'Assentos de baloiço com cordas e ganchos, conjunto de 2', un: 'un', emb: 2, preco: 71.99, ref: '93171159', url: S + 'assentos-de-baloico-com-cordas-2-pcs-37x15-cm-polietileno-azul-93171159.html' },
    estaca: { nome: 'Estaca metálica de ancoragem ao solo', un: 'un', emb: 1, preco: 6, est: true },
    bloco: { nome: 'Bloco maciço de betão para apoio', un: 'un', emb: 1, preco: 3, est: true },
    areia: { nome: 'Areia lavada para brincar, saco de 25 kg', un: 'saco', emb: 1, preco: 4, est: true },
    colad4: { nome: 'Cola D4 para junta colada', un: 'frasco', emb: 1, preco: 9, est: true },
    corrx: { nome: 'Corrediças de esferas, outra medida', un: 'par', emb: 1, preco: 9, est: true },
    borr: { nome: 'Pés de borracha', un: 'un', emb: 4, preco: 3, est: true },
    agr: { nome: 'Agrafos inox', un: 'caixa', emb: 1, preco: 4, est: true },
    buchas: { nome: 'Buchas e parafusos para parede', un: 'un', emb: 10, preco: 4, est: true },
    dobp: { nome: 'Dobradiça reforçada de portão', un: 'un', emb: 1, preco: 6, est: true },
    ancora: { nome: 'Ancoragem metálica M10 × 120 para betão', un: 'un', emb: 1, preco: 3, est: true },
    corda: { nome: 'Corda de 6 mm, 5 m', un: 'un', emb: 1, preco: 4, est: true },
    abrac: { nome: 'Abraçadeiras largas para mangueira', un: 'un', emb: 2, preco: 5, est: true },
    meca: { nome: 'Mecanismo de relógio com ponteiros, rosca de 18 mm', un: 'un', emb: 1, preco: 19, est: true },
    pregos: { nome: 'Pregos finos 1,5 × 25 mm', un: 'un', emb: 200, preco: 3, est: true },
    gancho: { nome: 'Ganchos de rosca pequenos', un: 'un', emb: 10, preco: 3, est: true },
    cabide: { nome: 'Cabide de parede preto, 1 gancho', un: 'un', emb: 1, preco: 5.75, ref: '90572163', url: S + 'cabide-preto-soul-90572163.html' },
    espelho: { nome: 'Espelho liso de 4 mm à medida', un: 'dm²', emb: 1, preco: 1.24, ref: '16622991', url: S + 'espelho-a-medida-liso-4mm-16622991.html' },
    suspe: { nome: 'Cabo E27 de 1,8 m com interruptor e ficha', un: 'un', emb: 1, preco: 15.5, ref: '78588389', url: S + 'kit-de-tomada-e27-preto-com-cabo-textil-preto-de-1-8m-interruptor-e-ficha-78588389.html' },
    abajur: { nome: 'Abajur leve até 250 mm', un: 'un', emb: 1, preco: 12, est: true },
    pano: { nome: 'Luz LED a pilhas', un: 'un', emb: 1, preco: 5, est: true },
  };
  const fonte = x => x.est ? 'Estimativa, sem preço encontrado' : `Leroy Merlin, ${x.ref ? 'ref. ' + x.ref + ', ' : ''}visto em ${DATA}`;
  for (const o of [MAT, ART]) for (const x of Object.values(o)) x.fonte = fonte(x);
  return { MAT, ART, DATA };
})();
if (typeof module !== 'undefined') module.exports = Precos;

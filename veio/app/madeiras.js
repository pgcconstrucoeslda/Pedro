/* Valores de referência aproximados (12% de humidade); durabilidade do cerne na escala da EN 350 (1 muito durável, 5 não durável). */
const Madeiras = [
  ['pinho-bravo', 'Pinho bravo', 'Pinus pinaster', 'Resinosa', 560, 2, '3 a 4', 'ie', '#e2b26e', '#b87434', 'Estrutura, pavimento, mobiliário rústico', 'Nós e resina frequentes. Limpa a resina antes de colar ou envernizar.'],
  ['casquinha', 'Casquinha (pinho silvestre)', 'Pinus sylvestris', 'Resinosa', 510, 2, '3 a 4', 'ie', '#ecc88d', '#c98a4a', 'Caixilharia, carpintaria, mobiliário', 'Fácil de trabalhar. No exterior precisa de tratamento.'],
  ['espruce', 'Espruce', 'Picea abies', 'Resinosa', 450, 1, '4', 'i', '#f2dcae', '#d7b478', 'Estrutura, lamelado colado, painéis', 'Leve e resistente para o peso. Absorve mal os preservadores.'],
  ['criptomeria', 'Criptoméria', 'Cryptomeria japonica', 'Resinosa', 300, 1, '5', 'ie', '#cf9a6b', '#8e5533', 'Revestimento, forros, caixas', 'Muito leve e macia: marca com facilidade. Comum nos Açores.'],
  ['cedro-vermelho', 'Cedro vermelho', 'Thuja plicata', 'Resinosa', 370, 1, '2 a 3', 'e', '#c27a4d', '#7f4125', 'Revestimento exterior, coberturas', 'Usa fixações em inox: o aço corrente mancha a madeira.'],
  ['carvalho', 'Carvalho europeu', 'Quercus robur / petraea', 'Folhosa', 710, 4, '2 a 4', 'ie', '#cfa468', '#8f6532', 'Mobiliário, pavimento, escadas', 'Rico em taninos: mancha a preto em contacto com aço e humidade.'],
  ['castanho', 'Castanho', 'Castanea sativa', 'Folhosa', 590, 3, '2', 'ie', '#c39a63', '#84592f', 'Caixilharia, vigas, mobiliário tradicional', 'Parecido com o carvalho, mas sem raios largos à vista. Também tem taninos.'],
  ['nogueira', 'Nogueira europeia', 'Juglans regia', 'Folhosa', 650, 3, '3', 'i', '#8a623f', '#4b301d', 'Mobiliário fino, folheado', 'Trabalha-se muito bem e fica bem só com óleo.'],
  ['faia', 'Faia', 'Fagus sylvatica', 'Folhosa', 710, 4, '5', 'i', '#e3b48c', '#bd8257', 'Cadeiras, bancadas, utensílios', 'Move-se bastante com a humidade. Pequenos traços escuros no fio ajudam a reconhecê-la.'],
  ['freixo', 'Freixo', 'Fraxinus excelsior', 'Folhosa', 690, 4, '5', 'i', '#ead3a4', '#b4935c', 'Cabos de ferramentas, mobiliário curvado', 'Elástico e resistente ao choque. Veio muito marcado.'],
  ['cerejeira', 'Cerejeira', 'Prunus avium', 'Folhosa', 610, 3, '3 a 4', 'i', '#c98a5a', '#955532', 'Mobiliário, folheado, torneados', 'Escurece com a luz. Expõe todas as peças por igual.'],
  ['betula', 'Bétula', 'Betula pendula', 'Folhosa', 650, 3, '5', 'i', '#efd9b0', '#cda976', 'Contraplacado, mobiliário', 'Fio discreto e cor uniforme. É a base de muitos contraplacados.'],
  ['eucalipto', 'Eucalipto', 'Eucalyptus globulus', 'Folhosa', 760, 4, '5', 'i', '#d3ab83', '#99683f', 'Pavimento, mobiliário', 'Seca com dificuldade e tende a fender. Compra-o já seco em estufa.'],
  ['mogno-africano', 'Mogno africano (khaya)', 'Khaya ivorensis', 'Folhosa', 520, 2, '3', 'i', '#b2694a', '#74382a', 'Mobiliário, painéis, barcos', 'Fio por vezes entrecruzado: aplaina com lâmina bem afiada.'],
  ['sapelli', 'Sapelli', 'Entandrophragma cylindricum', 'Folhosa', 650, 3, '3', 'ie', '#a4573a', '#663023', 'Portas, caixilharia, folheado', 'Reflexo em faixas nos cortes radiais e cheiro a cedro em fresco.'],
  ['iroko', 'Iroko (câmbala)', 'Milicia excelsa', 'Folhosa', 650, 3, '1 a 2', 'e', '#a97a42', '#6b4722', 'Exterior, decks, caixilharia', 'O pó irrita a pele e as vias respiratórias: usa máscara. Pode ter depósitos minerais que desgastam as lâminas.'],
  ['teca', 'Teca', 'Tectona grandis', 'Folhosa', 670, 3, '1 a 3', 'e', '#b5854a', '#75501f', 'Mobiliário de exterior, barcos', 'Oleosa: desengordura antes de colar. A teca de plantação jovem dura menos.'],
].map(a => ({ id: a[0], nome: a[1], lat: a[2], tipo: a[3], dens: a[4], dur: a[5], en: a[6], uso: a[7], cor: a[8], veio: a[9], usos: a[10], nota: a[11] }));
if (typeof module !== 'undefined') module.exports = Madeiras;

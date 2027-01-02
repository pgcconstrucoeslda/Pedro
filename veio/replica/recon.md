# Mapa de análise: WoodSense (iOS / Android)

Âmbito: projetos, corte, materiais e identificação por foto. Para uso pessoal. Data: 2026-12-31.

## Fontes
| # | fonte | URL | notas |
| --- | --- | --- | --- |
| 1 | Site | https://woodsensepro.com/ | lido |
| 2 | App Store | https://apps.apple.com/us/app/id6754165620 | lido: descrição, versões, cerca de 4 avaliações |
| 3 | Google Play | https://play.google.com/store/apps/details?id=com.woodworkingplan.woodidentify | sem conteúdo legível |

A aplicação original não foi instalada nem usada, e as capturas da loja não puderam ser lidas. Ecrãs e fluxos abaixo são **deduzidos** dos textos.

## Ciclo principal
Escolher um projeto, saber o que comprar e cortar, e construir passo a passo; identificar madeira por foto.

## Ecrãs deduzidos
| ID | ecrã | finalidade | na Veio |
| --- | --- | --- | --- |
| S01 | Questionário inicial | nível, ferramentas, tipo de plano | filtros sempre editáveis |
| S02 | Biblioteca | escolher projeto | Projetos |
| S03 | Projeto | passos, ferramentas, madeira, IA | Projetos |
| S04 | Lista de corte e compras | medidas e material | Corte e Orçamento |
| S05 | Fotografia e resultado | espécie, propriedades, estilo | Identificar |
| S06 | Propriedades da madeira | densidade, dureza, usos | Madeiras |

## Fluxos
- F01 Construir: S02 > S03 > S04. Na Veio: projeto, medidas, “Criar obra”, plano de corte.
- F02 Identificar: S05 > S06. Exceções: foto fraca, não é madeira, sem autorização.

## Modelo de dados da Veio
- Obra: nome, projeto, medidas, peças, materiais, ferragens, disco, horas, taxa, imprevistos, IVA, passos feitos.
- Identificação: título, resumo, hipóteses com confiança, testes. A foto não é guardada.

## Preços do original (App Store, EUA)
Gratuita com compras: 3,99, 29,99 e 39,99 dólares; o período não vem indicado.

Matriz completa em `features.csv`.

## Tipos de projeto anunciados e resposta da Veio
A lista de projetos da WoodSense não é pública. Os tipos vêm da App Store, de https://on6t.com/app/woodsense-wood-plans-guides (texto do Google Play) e de https://theappfuel.com/app/6754165620 (anúncios). Só o tipo foi aproveitado: desenho, medidas e passos são originais.

| tipo anunciado | na Veio |
| --- | --- |
| Estantes, prateleiras, arrumação | Estante aberta |
| Armários e organização | Armário baixo com portas, Mesa de cabeceira |
| Mesas de jantar e de centro, bancos | Mesa de jantar, Mesa de centro, Banco alto |
| Mesas, bancos e cadeiras de jardim | Mesa, Banco e Poltrona de jardim |
| Floreiras e canteiros | Horta elevada |
| Bancadas e arrumação de oficina | Bancada, Painel e Caixa de ferramentas |
| Casinhas de brincar | Casinha de brincar (interior) |
| Abrigo de alpendre | Arrumo de alpendre (zona coberta) |
| Épocas festivas e presentes | Árvore de ripas, Lanterna, Caixa para oferecer |
| Tábuas de cozinha (referidas numa avaliação) | Tábua de cozinha |
| Acrescentado por nós | Secretária de painel, Caixa de engraxar |

## Preços Leroy Merlin
Recolhidos em 2026-12-31 nos resultados de pesquisa do site leroymerlin.pt; o site recusa leitura automática das páginas e isso foi respeitado.
- Contraplacado 18 mm: apareceram 86,99 e 59,99 euros para a mesma referência; usado o mais alto.
- Painéis: o título diz 2500 × 1220, mas a ficha do de 5 mm indica 2440; usado 2440 em todos.
- Ripa 92 × 12: 6,79 e 6,59 euros; parafusos 3,5 × 30: 6,29 e 5,59 euros. Usado o mais alto.
- Sem preço encontrado: ripa de faia, cola D4, corrediças de outras medidas, pés de borracha, agrafos, buchas e luz LED. São estimativas, assinaladas na aplicação.

## Anúncio "15 projetos de oficina" (captura enviada pelo utilizador, 2027-01-01)
Só a ideia de cada modelo foi aproveitada. As medidas do anúncio têm incoerências (por exemplo, prateleira de 156 cm numa mesa de 122 cm) e não foram usadas.

| n.º | anúncio | na Veio |
| --- | --- | --- |
| 1 | Armário para aparafusadoras (título cortado) | Armário para aparafusadoras |
| 2 | Painel para grampos (título cortado) | Painel para grampos |
| 3 | Carrinho para retalhos (título cortado) | Carrinho para retalhos |
| 4 | Carrinho para chapas | Carrinho para chapas |
| 5 | Painel com french cleat | Painel de encaixe (french cleat) |
| 6 | Gaveteiro para ferragens | Gaveteiro para ferragens |
| 7 | Organizador de discos de lixa | Organizador de discos de lixa |
| 8 | Mesa de montagem móvel | Mesa de montagem móvel |
| 9 | Cavaletes dobráveis | Par de cavaletes dobráveis |
| 10 | Suporte de madeira para teto | Suporte de madeira para teto |
| 11 | Armário para fresas de tupia | Armário para fresas |
| 12 | Braço para mangueira de pó | Braço para mangueira de pó |
| 13 | Organizador para cola | Organizador para colas |
| 14 | Organizador de retalhos | Organizador de retalhos |
| 15 | Extensão para estação de esquadria | Extensão para serra de esquadria |

Preços novos: rodízio 75 mm com travão 5,09 euros (ref. 82629515) e dobradiça 20 × 60 a 1,49 euros (ref. 15041061), vistos nos resultados de pesquisa. Dobradiça de portão, ancoragem M10, corda e abraçadeiras são estimativas.

## SkillWood - DIY crafts (captura do utilizador e App Store, 2027-01-01)
Fonte: https://apps.apple.com/us/app/skillwood-diy-crafts/id6797011332. A lista de projetos não é pública; a versão 1.0.9 anuncia 55 projetos novos e as categorias Workshop, Crafts, Garden, Games & Gifts. Só as ideias foram aproveitadas.

| origem | modelo | na Veio |
| --- | --- | --- |
| captura | Poltrona com corda entrelaçada | Poltrona com assento de corda |
| captura | Relógio de parede de bordo natural | Relógio de parede (tábuas direitas) |
| captura | Tear de tapeçaria de mesa | Tear de mesa |
| categoria Jogos, proposta nossa | - | Jogo do galo, Torre de blocos |
| categorias Artesanato e Jardim, proposta nossa | - | Porta-chaves, Casa para pássaros |

Funções que a SkillWood anuncia e a Veio não tem: avaliação do valor de peças, guia de reparação por foto, criação de projeto por texto, exportação DXF, calculadora de flecha independente, cursos e artigos.

Preço novo: corda de polipropileno 6 mm, 20 m, 6,29 euros (ref. 89112716). Mecanismo de relógio, pregos finos e ganchos são estimativas.

## Anúncio da SkillWood "12+ home projects" (captura do utilizador, 2027-01-01)
Só as ideias foram aproveitadas.

| anúncio | na Veio |
| --- | --- |
| Spice rack | Porta-especiarias de parede |
| Candle holders | Conjunto de castiçais |
| Wood vase | Vaso de ripas |
| Entryway bench | Banco de entrada com sapateira |
| Hall tree | Bengaleiro com banco |
| Console table | Consola de entrada |
| Mirror + shelf | Espelho com prateleira |
| Floor lamp | Candeeiro de pé com mesinha |
| Record cabinet | Móvel para discos |
| Media console | Móvel de TV |
| Towel ladder | Escada para toalhas |
| Nightstand | Mesa de cabeceira suspensa (a de chão já existia) |

Preços novos: cabide 5,75 euros (ref. 90572163), espelho à medida 124 euros/m² (ref. 16622991, indicado como esgotado no índice), cabo E27 15,50 euros (ref. 78588389). O abajur é estimativa.

## Anúncios da WoodSense vistos a 02-01-2027

Duas capturas do utilizador: casinha com caixa de areia e baloiço, e abrigo para lenha. Só se aproveitou o tipo de projeto; desenho, medidas, fixações e passos são próprios (`torrinha` e `lenha`).

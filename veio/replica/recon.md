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

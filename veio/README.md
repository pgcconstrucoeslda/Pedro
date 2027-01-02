# Veio: projetos, corte e orçamento em madeira
Aplicação web original, com funções equivalentes às da WoodSense (ver `replica/`), sem reutilizar marca, textos ou planos.

- `app/motor.js`: otimização de corte, verificação e orçamento
- `app/projetos.js`: projetos paramétricos (a lista de peças sai da geometria 3D)
- `app/montagem.js`: instruções ilustradas em PDF (que peças entram em cada passo, por que lado, vistas à escala, pormenor dos cavaletes em `FUROS`)
- `app/fixacoes.js`: posição dos parafusos em todos os outros projetos que os levam, planos de furação e contagem para a lista de compras
- `app/juntar.js`: junta vários projetos num só plano de corte (referência = número do projeto + letra da peça); cola, verniz e óleo contados pela área
- `app/precos.js`: base de preços Leroy Merlin, com referência, ligação e data
- `app/madeiras.js`: fichas de espécies
- `app/app.js`, `estilo.css`, `index.html`: interface

Testes: `node testes/testar.js` (ou em paralelo, `1/4` a `4/4`), `node testes/juntar.js`, `node testes/juntar_ecra.js <saída> <pasta com xlsx.js e pdf.js>`, `node testes/ecra.js <saída>`, `node testes/clique.js`, `node testes/plataforma.js <saída> <pasta com xlsx.js e pdf.js>`.

Abrir `app/index.html` diretamente funciona, mas a identificação por foto, a exportação e a sincronização só existem na página do claude.ai.

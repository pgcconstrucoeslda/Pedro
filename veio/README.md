# Veio: projetos, corte e orçamento em madeira
Aplicação web original, com funções equivalentes às da WoodSense (ver `replica/`), sem reutilizar marca, textos ou planos.

- `app/motor.js`: otimização de corte, verificação e orçamento
- `app/projetos.js`: projetos paramétricos (a lista de peças sai da geometria 3D)
- `app/montagem.js`: instruções ilustradas em PDF (que peças entram em cada passo, por que lado, vistas à escala, pormenor dos cavaletes em `FUROS`)
- `app/fixacoes.js`: posição dos parafusos nos restantes projetos de oficina, casa e jardim, planos de furação e contagem para a lista de compras
- `app/precos.js`: base de preços Leroy Merlin, com referência, ligação e data
- `app/madeiras.js`: fichas de espécies
- `app/app.js`, `estilo.css`, `index.html`: interface

Testes: `node testes/testar.js`, `node testes/ecra.js <saída>`, `node testes/clique.js`, `node testes/plataforma.js <saída> <pasta com xlsx.js e pdf.js>`.

Abrir `app/index.html` diretamente funciona, mas a identificação por foto, a exportação e a sincronização só existem na página do claude.ai.

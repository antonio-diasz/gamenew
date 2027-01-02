# O passeio da Caca

Jogo HTML infantil. Abra o index.html. O codigo fica em src/.

Gerar: `python3 src/build.py` (precisa de Pillow). Testar: `python3 tools/bot.py` e `python3 tools/teste.py` (precisa de Playwright).

Duas abas: o passeio (50 fases, `src/game.js` e `src/brincadeiras.js`) e as letras (43 lições de alfabetização, `src/letras.js`, com o conteúdo em `src/letras.json`). Testar as letras: `python3 tools/letras.py`; jogar como uma pessoa, com toques reais: `python3 tools/mao.py letras` ou `fases`. Textos para gravar a voz: `docs/letras-falas.md`.

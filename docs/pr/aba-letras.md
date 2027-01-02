# Segunda aba: as Letras da Cacá, um jogo de alfabetização

**O que muda:** no alto do início e do mapa há duas abas, o passeio e o "AB". O AB abre uma trilha com 9 unidades e 43 lições curtas, dos nomes das figuras até ler 18 palavras. O passeio fica como estava: mesmas 50 fases, mesma loja, mesmo save.

- **6 exercícios:** tocar e ouvir, achar, partir a palavra em pedacinhos, passar o dedo na letra, montar com sílabas e ler.
- **Todo passo começa com o pedido falado**, e o botão verde repete. A voz é a do aparelho, em português do Brasil. Sem voz, aparecem o pedido escrito e, para achar, o modelo; nada prende.
- **Progresso à vista:** uma pedrinha por passo e o carro da Cacá a andar. Na trilha, a lição feita mostra a figura aprendida.
- **Erro calmo:** no primeiro a voz diz o que foi tocado; no segundo a resposta certa destaca-se. O passo difícil volta uma vez no fim.
- **Mão:** só na primeira vez de passar o dedo e de montar, e depois se a criança ficar parada.
- **Não há** vidas, ofensiva, relógio, pontos, prêmio ou dinheiro. As letras não dão estrelas. Depois de 3 lições seguidas a voz sugere ir brincar lá fora, uma vez.
- A primeira lição de cada unidade está sempre aberta, para quem já sabe parte do caminho.
- **Arte nova:** a abelha, feita em `arte-fonte/make5.py`. As letras são desenhadas pelo jogo.

**Código:** `src/letras.js` (jogo), `src/letras.json` (conteúdo), ligações pequenas em `src/game.js`. Save próprio: `passeio-caca-letras-1`.

**Trocar a voz por gravações:** `docs/letras-falas.md` traz cada texto e o nome do arquivo. Uma lição passa a usar os MP3 quando todas as falas dela existirem, para não misturar duas vozes.

**Como testar:** abrir o AB, fazer a lição 1.1 com som, depois a 3.1 (passar o dedo na letra A) e a 4.3 (montar e ler PATO). Voltar ao passeio e ver que as estrelas são as mesmas.

**Resultado (navegador, toques simulados):** `tools/letras.py` (novo) acaba as 43 lições seguindo a dica, errando duas vezes em cada escolha e só com toques ao acaso; também sem voz e com três vozes avariadas. `tools/bot.py` acaba as 50 fases do passeio; `tools/teste.py` e `tools/seguranca.py` sem falhas. Telas conferidas em 390x844 e 390x664. Nada foi ouvido num aparelho de verdade.

**Falta antes de juntar:** ouvir a voz num iPhone e num Android, sobretudo as sílabas; aprovação da pedagoga, do design e do revisor; e uma criança a jogar.

# Plano: o passeio da Cacá (31/12/2026)

Para quem vai mexer no `game.js`. Completa `estrategia.md` e `principios.md`; não repete o que já foi feito.

**Marcas:** [E] pesquisa que abri · [M] mercado ou opinião · [J] julgamento meu · [T] medido por mim no jogo ou na prova.
**Limites:** medi no Chromium em tela 390x844, sem iPhone e sem a criança. O `game.js` mudou enquanto eu trabalhava; os números de banho são da versão das 17h21. Medidas na tela virtual 1080x2340.

## 1. O que faz parecer amador

| # | Defeito | Prova |
|---|---|---|
| 1 | **A Cacá encolhe cerca de 20% quando sorri.** As três artes têm larguras diferentes (492, 605, 518), mas são desenhadas com a mesma largura. A cabeça diminui e os pés sobem 73 unidades | [T] escala 1,22 parada, 0,99 feliz |
| 2 | **É uma foto trocada por outra.** Nunca pisca, não olha para nada, não mastiga e a boca não se mexe quando a voz fala | [T] `cap()` só estica a imagem inteira |
| 3 | **Tocar na barriga dela não faz nada.** A área do pulo está fixa em (540,700), mas na fruta ela está em y 900 | [T] y 650 e 800 pulam; 950 e 1100 não |
| 4 | **O banho é rápido para quem esfrega e longo para quem só toca.** Isso explica as duas queixas da família | [T] 15 esfregadas ou 41 toques por fase (antes, 55 toques) |
| 5 | **Lama e espuma são adesivos**, e o corpo é cortado reto na bacia | `l_banho1.png` |
| 6 | **A estrela da vitória tapa a cena**, inclusive o bicho que ele acabou de acertar | `l_sombra2.png` |
| 7 | **Sombras não tem Cacá**, e nada se mexe quando a tela está parada | [T] 0,00% dos pixels mudam em 0,5 s |
| 8 | **Seis falas chamadas não existem:** `pares`, `sombra`, `quem`, `fase2`, `tchau`, `mundo` | [T] |

## 2. Prioridade 1: a Cacá viva (já tem prova pronta)

Fiz uma prova separada, sem gastar e sem arte nova. As caras de olho fechado e de boca aberta saíram da arte "feliz", encaixadas no corpo parado.

Arquivos em `prova_caca/`:
- `prova.mp4` e `video_folha.png`: ver primeiro.
- `prova.html`: abrir e esfregar.
- `caca_viva.js`: o componente para levar ao jogo.
- `partes.py`: gera `caca_idle.png`, `caca_fecha.png` e `caca_boca.png`.

A prova já faz: piscar, olhar, respirar, orelha que mexe, cabeça que acompanha o dedo, pelo que cede, riso, mastigar, sacudir, pular, e lama presa ao corpo que sai onde o dedo passa.
**Falta:** a textura da lama (está provisória), o teste no iPhone e o sincronismo da boca com a voz.

### Como integrar
1. `build.py`: embutir `caca_fecha.png` e `caca_boca.png` (cerca de 230 KB a mais).
2. Criar uma `CacaViva` ao carregar. Chamar `passo(dt)` uma vez por quadro.
3. `cap(x,y,pose,w)` passa a desenhar com ela, **ancorada nos pés**: `pes = y + w*0.71`.
4. Se o WebGL faltar (`CacaViva` devolve `null`) ou for perdido (`webglcontextlost`), voltar às imagens com a escala certa: feliz `w*1.26`, triste `w*1.11` (esta medida a olho; conferir), pés no mesmo ponto. **Fazer essa correção de escala já, mesmo antes do resto.**
5. Braços para cima (arte feliz) só na festa final: achata 0,12 s, troca no ponto mais baixo, estica e assenta.

### Comportamento
| Quando | O que ela faz | Medida |
|---|---|---|
| Parada | respira; pisca; uma orelha mexe | piscar 0,3 s, a cada 5 a 9 s; orelha a cada 4 a 9 s |
| A voz pede algo | olha para a criança e mexe a boca | boca pelo volume da fala |
| A criança arrasta | olhos e cabeça seguem a peça | chega em até 0,3 s |
| Fruta perto da boca (menos de 350) | abre a boca | antes de soltar |
| Come | três mordidas; a fruta some em 3 pedaços; engole; sorri | cerca de 1,8 s |
| Esfregam ou tocam nela | fecha os olhos, inclina para o dedo, a orelha do lado mexe | começa em até 0,1 s |
| Erro | olha para a peça, inclina a cabeça, depois olha para a certa | sem cara triste, 1,2 s |
| 6 s sem toque | olha para o alvo e volta para a criança | substitui o anel piscando |
| Acerto | ri 1,2 s | um movimento por vez |

- Boca: em `pump()`, ligar `s.connect(an); an.connect(ac.destination)` com um [AnalyserNode](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Visualizations_with_Web_Audio_API). Boca aberta acima de um limiar de volume. Não usar nos `som_*`, que são dos bichos.
- Toque nela: usar a posição real de cada cena, não (540,700).
- Trocar os `*.15` e `*.2` por quadro por `1-Math.exp(-0.693*dt/meia_vida)`. Assim o movimento [não depende da taxa de quadros](https://theorangeduck.com/page/spring-roll-call).

**Por quê**
- [E] Em 52 crianças típicas de 2,3 anos em média, [5 piscadas por minuto, de 0,3 s](https://pmc.ncbi.nlm.nih.gov/articles/PMC3248475). Daí a duração; a frequência ficou um pouco maior por [J].
- [M] No Dr. Panda, [os olhos seguem o objeto arrastado](https://omazingkidsllc.com/2016/09/09/app-review-dr-panda-bath-time/). No Sago Mini Friends, [os personagens riem com a água e olham o chuveiro encantados](https://www.hbook.com/story/sago-mini-friends-app-review).
- [M] Em jogos, [antecipação curta e partes do corpo que se movem em tempos diferentes](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games) evitam o ar de boneco duro.
- [J] Isto melhora qualidade e clareza. Não há prova de que ensine mais: num estudo com 176 crianças, [uma pessoa que reagia à criança pelo vídeo não ensinou mais palavras](https://www.frontiersin.org/articles/10.3389/fpsyg.2018.02195).

### Aceite
- [ ] Altura da cabeça varia menos de 3% entre todas as expressões; pés variam menos de 5 unidades.
- [ ] Em 20 s sem tocar: ao menos 2 piscadas e 1 orelha.
- [ ] Tocar em testa, barriga e pé, em todas as cenas: reação visível no quadro de 0,1 s.
- [ ] Vídeo de 10 s sem som: alguém de fora diz para onde ela olha.
- [ ] No iPhone da família: 50 quadros por segundo ou mais, e ela volta normal depois de sair do app e retornar.

## 3. Prioridade 2: um banho excelente

Fazer só esta cena até ficar boa. Depois levar o método às outras.

| Etapa | A criança faz | O que se vê e ouve | Avança quando |
|---|---|---|---|
| 1. Suja | nada (1,5 s) | ela olha a própria barriga e olha para a criança; fala `bath` | sozinho |
| 2. Ensaboar | esfrega ou toca em qualquer parte | lama sai no lugar do dedo; espuma pequena nasce ali, nunca sobre os olhos; ela ri | resta 30% da lama; o resto escorre em 0,6 s |
| 3. Enxaguar | move o chuveiro | filetes de água, pelo escurece (`molhado` de 0 a 1), espuma escorre para a bacia | a espuma acaba |
| 4. Toalha | esfrega com a toalha | pelo clareia onde passou; ela fecha os olhos | 70% seco |
| 5. Limpa | nada | sacode com gotas, sorri, olha para a criança por 3 s | sozinho |

- **Pincel** (em pixels da arte): toque com raio 95 e força 1; esfregada com raio 70 e força 0,3 por movimento. Em 15 simulações com pontos ao acaso, limpar até sobrar 30% levou [T] 16 toques (12 a 21) ou 15 esfregadas (11 a 21).
- **Uma sujeira só**, em qualquer ordem. Tirar a divisão em focinho, barriga e pés, que obriga a adivinhar.
- **Lama:** pintar em `C.pele`, recortada pela silhueta. Precisa de textura fosca; nem bolhas brilhantes, nem os círculos da prova.
- **Pés cortados:** redesenhar a borda da frente da bacia e uma faixa de água translúcida por cima do corpo.
- **Som:** esfregar, água e pano em ruído filtrado baixo. Nada em volume maior que a voz.
- **"Cacá limpinha!"** fica, porque a família pediu um aviso. Vai menor, para o adulto; quem conta à criança é a cena. Tirar a estrela gigante.
- **Ritmo:** 45 a 75 s [J]. O tempo vem do prazer de esfregar, não de trava.

**Por quê:** [M] no Dr. Panda, [água quente ou fria muda a cara do personagem](https://omazingkidsllc.com/2016/09/09/app-review-dr-panda-bath-time/). O Toca Pet Doctor funciona [sem texto, relógio, placar nem som agressivo no erro](https://screenwiseapp.com/media/toca-pet-doctor-app). [E] Aos 30 meses, a maioria [faz de conta que dá comida a um boneco e segue rotinas simples](https://cdc.gov/act-early/milestones/30-months.html): banho e comida são os temas certos.

### Aceite
- [ ] Só tocando: 20 toques ou menos para tirar a lama. Só esfregando: 10 a 20.
- [ ] Nenhuma parte da lama, da espuma ou da toalha fica flutuando fora do corpo.
- [ ] Olhos sempre visíveis.
- [ ] Sem som e sem ler, um adulto de fora conta as cinco etapas.
- [ ] a família joga e aprova antes de levar o método às outras cenas.

## 4. Prioridade 3: consertos rápidos em todas as cenas

1. **Estrela:** tirar do centro. Vitória é a Cacá e os bichos festejando por 2,5 s, com no máximo 6 partículas.
2. **Falas mudas, sem gravar nada novo** (decisão já registrada na seção 7 da estratégia):
   - `pares`: a Cacá olha para uma carta, ela vira sozinha com o som do bicho e desvira. Depois é a vez da criança.
   - `sombra`: `find_` do bicho da vez.
   - `quem`: tirar; o `som_` do bicho já é a pergunta.
   - `fase2`, `tchau`, `mundo`: tirar as chamadas. No fim, ela boceja e dorme em silêncio.
3. **Sombras:** pôr a Cacá no alto, com largura 380, e descer as sombras.
4. **Áreas de toque pequenas** (equivalente num iPhone de 6,1 pol.): duas cestas 16,7 mm, para 190 de raio; casa 15,5 mm, para 170. Meta: [2 cm](https://www.nngroup.com/articles/children-ux-physical-development/). Conferir que não se sobrepõem.
5. **Mão espalmada:** aceitar o dedo que caiu mais perto de uma peça e ignorar os outros. [E] Entre crianças de 2 anos, [71% usaram vários dedos e 39% a mão inteira](https://pmc.ncbi.nlm.nih.gov/articles/PMC8200401).
6. **Toque durante a fala:** guardar o último toque válido e executar quando a trava acabar, sem cortar a voz. [E] Crianças de 2 anos com menos autocontrole [tocaram 27,5 vezes durante a instrução, contra 12,1 das outras](https://pmc.ncbi.nlm.nih.gov/articles/PMC5388766).

### Aceite
- [ ] Nenhum `say()` aponta para áudio que não existe.
- [ ] Nada cobre o item acertado.
- [ ] Batidas com três dedos em cada cena por 20 s: nenhuma peça some e nenhuma cena trava.

## 5. Prioridade 4: os bichos também vivos

- Vaca, sapo, pato e porco foram feitos no Blender (`art4_src/make.py`), e o Blender roda aqui. Renderizar de graça duas variações de cada: olhos fechados e boca aberta.
- Material mais fosco e íris maior, para aproximar da Cacá. Hoje ela tem pelo e eles parecem plástico.
- No jogo: piscar em tempos diferentes, abrir a boca no `som_*` e, no acerto, agachar 0,1 s antes de pular.
- [ ] Aceite: Cacá e bichos lado a lado parecem do mesmo jogo, na opinião da família.

## 6. Prioridade 5: menos brincadeiras, melhores

**Recomendo** mostrar no mapa quatro: bichos, fruta, banho e balões. Cesta, memória e sombras ficam guardadas, sem apagar, até passarem no mesmo aceite. São as que mais exigem para 2 anos [J]. A família pode reverter; avisar a ele.

A fase 2 fica como está. Só consertar a fala.

## 7. O que os estudos dizem, e o que não dizem

| Pergunta | Achado [E] | Consequência |
|---|---|---|
| Tela sensível ao toque ensina? | Em 36 artigos com 4.206 crianças de até 5 anos, [efeito médio de 0,46, maior com a idade; contra papel, 0,11, e contra objetos, 0,10](https://pmc.ncbi.nlm.nih.gov/articles/PMC6305619) | ensina algo, mas quase não supera o brinquedo real; manter o "Agora juntos" |
| O que aprende passa para o real? | Num estudo de 2 a 4 anos, [só os de 4 passaram as palavras com segurança para o objeto real](https://pmc.ncbi.nlm.nih.gov/articles/PMC5388766) | não prometer que ele aprende só jogando |
| Consegue arrastar? | Entre 25 e 38 meses, [73% a 84% de sucesso](https://rd.springer.com/chapter/10.1007/978-3-319-22668-2_42) | **corrige a estratégia:** arrastar pode ficar, com encaixe generoso e toque como alternativa |
| Consegue girar e ampliar? | Abaixo de 30 meses, [27% a 47%](https://rd.springer.com/chapter/10.1007/978-3-319-22668-2_42) | não usar |
| Repetir ajuda? | Em 3 dias, crianças de 2 anos [tiveram 54% menos erros motores e 56% menos ajuda](https://pmc.ncbi.nlm.nih.gov/articles/PMC8200401) (adulto junto, amostra pequena) | manter as regras iguais entre sessões |
| Ritmo lento faz bem? | Revisão de 15 estudos com TV: [resultados contraditórios sobre ritmo](https://pmc.ncbi.nlm.nih.gov/articles/PMC11044375) | "calmo" é escolha de valor e gosto, não promessa científica |
| Apps "educativos" são bons? | De 124, [58% tiveram qualidade baixa](https://pmc.ncbi.nlm.nih.gov/articles/PMC8916741); efeitos e prêmios soltos contaram contra | elogio diz o que ele fez |
| O desenho faz pai e filho conversarem? | Revisão de 15 estudos: [perguntas embutidas em livros digitais aumentaram a conversa](https://www.education.ox.ac.uk/oxford-education-deanery/digest/supporting-parent-child-interactions-with-digital-media-through-digital-design-can-it-be-done-and-if-so-how/) (maioria de 3 a 5 anos) | o cartão "Agora juntos" deve ser uma pergunta |

**Uso de telas**
- Brasil: [44% dos bebês de até 2 anos e 71% das crianças de 3 a 5 têm acesso à internet](https://sul21.com.br/noticias/geral/2025/12/acesso-a-internet-na-primeira-infancia-mais-do-que-dobrou-desde-2015/).
- EUA: [40% têm tablet próprio aos 2 anos; o tempo com jogos subiu 65% desde 2020](https://about.commonsensemedia.org/press-room/press-releases/digital-childhood-starts-at-age-two-landmark-study-shows-evolution-of-young-childrens-media-use) (até 8 anos).
- Limite do CDC aos 30 meses: [até 1 h por dia, com adulto presente](https://cdc.gov/act-early/milestones/30-months.html).

**Referências de estilo [M]**
- Pok Pok: [sons gravados de objetos reais, feitos para não cansar](https://developer.apple.com/news/?id=5bcex7xf), e [sem aplauso nem pontos](https://www.superparent.com/?p=8504).
- Sago Mini: nos testes, a personagem que corria até cada toque [ficou caótica, e o estúdio desacelerou](https://developer.apple.com/news/?id=3t6o5jec) (3 a 6 anos).
- Não joguei esses apps; são relatos de páginas e análises.

## 8. Ordem de trabalho
1. Escala das poses e área de toque da Cacá.
2. `CacaViva` no banho e na fruta. Testar no iPhone.
3. Banho completo. **Parar e mostrar à família.**
4. Consertos da seção 4.
5. `CacaViva` nas outras cenas; bichos no Blender.
6. Observar o menino.

**Regra de aprovação:** ninguém aprova por foto. Quem aprova joga cada cena três vezes (só tocando, só esfregando, batendo com a mão aberta), grava a tela e marca os aceites.

**Com o menino:** 5 minutos, adulto ao lado, sem ensinar. Anotar [onde hesita, onde o toque faz outra coisa, onde para, o que pergunta, se segue ou larga, e a cara dele](https://joanganzcooneycenter.org/?p=10091). Uma sessão só não decide nada.

## 9. Não verificado
- Nada rodou em iPhone. Sem placa de vídeo, a prova levou 22 ms por quadro; no aparelho pode ser melhor, mas é preciso medir.
- O estudo da Universitat Politècnica de València com taxas por gesto (toque incluído) não abriu; usei outro da mesma equipe.
- "O melhor do mundo" ninguém garante. O que dá para garantir é cumprir os aceites acima.

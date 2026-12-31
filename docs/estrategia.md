# O passeio da Cacá: estratégia (31/12/2026)

Feito pelo agente estrategista, com parecer do agente pedagoga. São agentes de IA: não substituem pedagogo nem advogado. Ninguém aqui viu a criança jogar. Nada nisto garante sucesso.

Marcas usadas: **[E]** pesquisa ou diretriz · **[M]** mercado (popularidade ou opinião) · **[J]** julgamento meu.

> As seções 1 e 2 descrevem o jogo das 15h29. O `game.js` mudou às 16h06 (já há cena `fim` e a buzina saiu); as cinco falas mudas continuam sem áudio.

## 1. Veredito

A arte e a Cacá são fortes. O que mais atrapalha hoje não é gráfico: há telas mudas, toques sem resposta e desafios acima de 2 anos.

| Brincadeira | Chance de prender hoje [J] | Motivo |
|---|---|---|
| Banho | alta | esfregar em qualquer lugar vale, faz de conta de rotina. Passos 2 a 4 sem fala |
| Achar o bicho | alta | um toque e som de bicho. Espera de 5,6 s depois do acerto |
| Dar fruta (fase 1) | boa | alimentar a Cacá, um toque resolve |
| Balões (fase 1) | boa | estourar é gostoso, mas o balão "errado" não estoura |
| Contar na cesta | média | até 3 é cedo; pedido de banana não diz a quantidade |
| Fruta e cesta, fase 2 | baixa a média | só arraste; a das duas cestas começa muda |
| Memória | baixa a média | começa muda; 3 pares é cedo |
| Sombras | baixa | começa muda, só arraste, 4 sombras na fase 2 |

**"Boom" para o público:** hoje não vejo base para esperar. O mercado está cheio e as marcas infantis brasileiras têm bilhões de visualizações. Para o seu filho, as chances melhoram muito com as mudanças abaixo, e isso dá para observar (seção 3).

## 2. As 8 mudanças, em ordem de impacto

Coordenadas na tela virtual 1080x2340. Num iPhone de 6,1 pol., 100 unidades são cerca de 6 mm.

### 1. Toda tela fala, com a voz de casa
> **Revisto na seção 7:** por ora, sem voz nova. Não gravar nem gerar; usar as falas que já existem.
- **Defeito achado:** `pares`, `sombra`, `cestas`, `quem` e `fase2` são chamadas em `game.js`, mas não há áudio. Saem em silêncio.
- Banho: falar ao entrar em cada passo (dentro de `banho.next`). Cesta com banana: trocar `find_banana` por `banana_1/2/3`.
- Pai ou mãe gravam no Gravador do iPhone, devagar, com voz animada, um arquivo por fala:

| arquivo | fala |
|---|---|
| pares | Ache os dois iguais! |
| sombra | Cada bichinho na sua sombra! |
| cestas | Maçã numa cesta, banana na outra! |
| quem | Quem faz esse som? |
| fase2 | Mais uma vez! |
| bolhas / chuveiro / escova | Estoura as bolhas! / Agora o chuveiro! / Vamos escovar os dentinhos! |
| banana_1 / 2 / 3 | Eu quero uma banana. / Agora duas bananas. / Agora três bananas. |
| oi | Oi, [nome]! Vamos passear? |
| achou_nome | Você achou, [nome]! (entra no rodízio de elogios) |
| achou | Achou! |
| tchau / mundo | Tchau, [nome], até amanhã! / Vamos achar uma banana de verdade? |
| passeio | refrão cantado de 10 s (início e festa) |

- Converter para mp3 e pôr em `godot/piquenique/audio/` (o `build.py` embute todo mp3 dali): `ffmpeg -i x.m4a -af loudnorm=I=-16 -ac 1 -ar 44100 -b:a 96k x.mp3`
- Tirar a música sintética que toca sem parar (`setInterval` dentro de `audio()`).
- Sem gravação: gerar as falas com o Kokoro local (grátis, em `assets/`, vozes `pf_dora`, `pm_alex`). Soa diferente da voz atual.
- **Por quê:** [E] aos 24 meses, crianças [aprenderam palavras novas melhor com a voz da mãe](https://research-portal.uu.nl/en/publications/beneficial-effects-of-the-mothers-voice-on-infants-novel-word-lea/); [a fala dirigida à criança ajuda](https://pmc.ncbi.nlm.nih.gov/articles/PMC3828035) (17 e 21 meses). Nome próprio: [J], apoiado só de longe por um [estudo pequeno com livros personalizados](https://oro.open.ac.uk/40613) (3 a 4 anos, 18 crianças).
- **Pedagoga:** aprova. Gravação opcional; o nome fica só no aparelho; sem música contínua. Fase muda não pode ser dada como pronta.

### 2. Todo toque responde, e menos espera
- Hoje o toque é ignorado por até 5,6 s após acerto nos bichos, 5 a 6 s na festa, 2,3 s no começo da fruta e até 2,2 s após erro.
- Toque no vazio: anel branco (raio 20 a 90 em 0,3 s) e som baixo (520 Hz, volume 0,05). Toque na Cacá: pulinho. Toque num boneco durante espera: balança, sem avançar e sem cortar a fala.
- Bichos: `S.wait` 5,6 para 3,4 s, com elogio genérico só a cada 2 acertos. Festa: 3,5 s (fase 1) e 4,5 s (fase 2), trocando de tela só quando a fala acabar (`t>winT && !src && !queue.length`). Fruta: `S.ready` 2,3 para 1,3 s. Trava após erro: 0,8 s.
- Palma na tela: hoje um segundo dedo solta a peça que está sendo arrastada (`pointerdown`, `SC[scene].up()`). Ignorar o segundo toque enquanto o primeiro se mexeu há menos de 1,5 s.
- **Por quê:** [J] no código. [E] toque que responde ao objeto certo [ajudou os de 24 a 27 meses a aprender palavra, mas atrapalhou os de 28 a 32](https://core.ac.uk/download/270042326.pdf); "tocar em qualquer lugar" não ensinou mais. Por isso a resposta ao toque solto é discreta.
- **Pedagoga:** aprova com ajuste: resposta discreta, sem cortar fala nem render mais que o acerto.

### 3. Nível de 2 anos
- Memória: sempre 2 pares (na fase 2, outros bichos). Sombras: sempre 3.
- Contar: sequência 1, 2, 1, 2, 3. No 3, se parar após dois avisos, as frutas que faltam pulam sozinhas, contando.
- Balões: qualquer um estoura e diz a cor; o errado volta de baixo em 1 s; só o pedido avança e ganha festa. A cor pedida nunca falta. Fase 2: 6 balões em vez de 9.
- **Por quê:** [E] o [CDC lista aos 30 meses](https://cdc.gov/act-early/milestones/30-months.html) reconhecer ao menos uma cor. [M] parear figuras [por volta de 27 meses, memória logo depois](https://blog.lovevery.com/child-development/make-me-a-match-your-toddlers-matching-skills/) (blog de empresa).
- **Pedagoga:** memória 2 pares fica (3 depois), sombras 3 fica (4 depois), contar 1 e 2 fica (3 como desafio, sem insistir), cores como exploração, sem exigir acerto.

### 4. Fundo calmo e alvos grandes
![atual e proposta](estrategia_mock_atual_x_proposta.png)

(da esquerda: bichos hoje, proposta; fruta hoje, proposta)
- Nas brincadeiras, usar `estrategia_bg_calmo.jpg` (desfoque 3, cor 70%, pano clareado). Início e mapa ficam como estão. Não contar com `ctx.filter` no Safari.
- `BW={vaca:390,sapo:390,pato:380,porco:390}`, `BP=[[250,1400],[830,1440],[540,1900]]`.
- Fruta (fase 1): escala 1,15 para 1,55 (arrastando 1,75), raio de toque 170 para 200. Maçãs da cesta: 1,1 para 1,35, raio 175. Balões da fase 2: escala 0,95 para 1,15.
- Mapa: nó raio 118 para 150, toque 135 para 190. Ordem: bichos, banho, fruta, balões, cesta, memória, sombras, começando embaixo, perto do carro (hoje o sugerido é o do topo): `y=520+(6-i)*235` e estrada sem `.reverse()`.
- Testei só bichos e fruta na imagem. Conferir as outras ao implementar.
- **Por quê:** [E] [alvos de pelo menos 2 cm](https://www.nngroup.com/articles/children-ux-physical-development/) para crianças pequenas; em jardim de infância, [sala muito decorada distraiu mais e ensinou menos](https://www.cmu.edu/news/stories/archives/2014/may/may27_decoratedclassrooms.html) (sala de aula, não tela). Hoje a maçã vermelha fica sobre xadrez vermelho.
- **Pedagoga:** aprova.

### 5. Arraste que perdoa
- Raio de encaixe, só no alvo certo: duas cestas 270 para 420; amigos 330 para 420; sombras 250 para 380; cesta 330 para 420.
- Soltou longe de tudo: a peça fica ali 3 s antes de voltar, para continuar o arraste.
- **Por quê:** [E] [arrastar com precisão é difícil nessa idade](https://www.nngroup.com/articles/children-ux-physical-development/); tocar é o gesto [mais intuitivo](https://joanganzcooneycenter.org/?p=19607).
- **Pedagoga:** aprova com ajuste: "perto" só completa no alvo certo; demonstração só com a criança parada.

### 6. Os amigos chegam ao piquenique
- Bichos, fase 1: 4 rodadas (cada bicho uma vez). O achado pula em 0,8 s para um lugar ao lado da Cacá (x 150 ou 930, y 830 ou 1060, a 60%), fica ali e pula se tocado. No fim, todos festejam.
- Começo de cada brincadeira: a Cacá sobe de trás da toalha em 0,5 s com "Achou!".
- **Por quê:** [J] dá história e mostra o avanço sem placar. [E] menores de 3 [não entenderam indicadores simbólicos de progresso](http://faculty.washington.edu/jkientz/papers/Hiniker-HiddenSymbols-IJHCS2016.pdf); progresso concreto funcionou (só 11 das 34 crianças tinham 2 a 3 anos).
- **Pedagoga:** aprova.

### 7. Erro sem X e sem buzina
- Tirar o balão com X (`nope`) e os 7 `tone(260,...)`. Hoje o balão com o item riscado ao lado da Cacá parece um novo pedido.
- Errou: a peça balança e diz o nome; já no 1º erro a certa pula duas vezes e brilha.
- Parado 6 s: repete o pedido e o alvo pula. Parado 12 s, nos de arraste: uma cópia meio transparente desliza até o lugar. Sai a mãozinha.
- **Por quê:** [E] no mesmo [estudo](http://faculty.washington.edu/jkientz/papers/Hiniker-HiddenSymbols-IJHCS2016.pdf), crianças de 2 anos não entenderam a demonstração com mão desenhada (amostra pequena; não testou X). O resto é [J].
- **Pedagoga:** aprova tirar X e buzina e a dica pelo próprio objeto. Disse não confirmar o estudo; a fonte está no link.

### 8. Um fim claro
- Depois das 7, ou de 10 min (conferir só no fim de uma brincadeira): anoitece, a Cacá fecha os olhos (pose `happy`), falas `tchau` e `mundo`. Tocar nela só a faz se mexer. Sem botão de jogar.
- O botão da casa continua com **um toque**. "Missão concluída" continua.
- Fora do código: ligar o [Acesso Guiado](https://support.apple.com/en-us/ht202612) do iPhone (3 cliques no botão lateral; aceita limite de tempo).
- **Por quê:** [E] [paradas naturais e rotina reduziram a briga; aviso de "faltam 2 minutos" piorou](https://www.washington.edu/news/2016/05/05/two-minute-warnings-make-kids-screen-time-tantrums-worse/) (1 a 5 anos). Os 10 min são [J].
- **Pedagoga:** aprova o ritual com ajuste; **vetou** exigir segurar 1 s na casa (foi pedido um toque).

## 3. Como saber se funcionou
Três sessões de 5 a 10 min, adulto ao lado, sem ensinar. Anotar: onde ele toca e nada acontece; onde larga ou aperta a casa; qual pede de novo; que palavras ou sons repete; como reage ao parar. Fazer antes e depois das mudanças. Uma criança mostra o que funciona para ela, não o que venderia.

## 4. O que está em alta [M]
Popularidade, não prova de aprendizado nem de saúde.
- Netflix, 1º semestre de 2026: [Ms. Rachel foi o título infantil mais visto](https://about.netflix.com/en/news/what-we-watched-the-first-half-of-2026) (69 milhões); Danny Go!, 26 milhões. A Ms. Rachel usa [música, repetição e pausas para a criança responder](https://www.southwales.ac.uk/news/2025/september/songs-for-littles-the-research-that-explains-youtube-sensation-ms-rachel/).
- EUA: [Bluey liderou o streaming no 1º semestre de 2025](https://kidscreen.com/?p=224213); [Patrulha Canina e Gabby](https://worldscreen.com/tvkids/?p=31566) entre os primeiros na Netflix.
- Brasil: [Galinha Pintadinha](https://billboard.com.br/galinha-pintadinha/) (34 bilhões no YouTube) e [Mundo Bita](https://www.meioemensagem.com.br/midia/mundo-bita-quer-expandir-presenca-internacional-em-2026) (20 bilhões): música e repetição.
- Parte dos pais busca [conteúdo mais lento e calmo](https://abcnews.com/family/story/slow-tv-movement/?id=118533593). O [Pok Pok](https://developer.apple.com/news/?id=5bcex7xf) aposta nisso: sons discretos, sem barulheira.
- Capivara está em moda no Brasil: [produtos personalizados cresceram muito em 2025](https://mercadoeconsumo.com.br/27/06/2025/noticias-varejo/capivaras-invadem-o-e-commerce-e-vendas-crescem-mais-de-2-000-em-2025/amp/) (não é dado sobre crianças).
- Proporções: personagens para menores costumam ter [cabeça e olhos maiores](https://studios.disneyresearch.com/2016/06/21/designing-animated-characters-for-children-of-different-ages/), mas o mesmo estudo não achou diferença consistente de preferência por idade. A Cacá já é assim e ocupa cerca de um terço da altura nas brincadeiras principais, o que está bom. Se re-renderizar os bichos: olhos um pouco maiores e acabamento fosco como o dela (baixa prioridade).

## 5. Saúde e limites [E]
- [OMS](https://www.paho.org/pt/noticias/25-4-2019-para-crescerem-saudaveis-criancas-precisam-passar-menos-tempo-sentadas-e-mais): aos 2 anos, no máximo 1 h de tela por dia; menos é melhor.
- [SBP](https://www.sbp.com.br/imprensa/detalhe/news/nova-lei-sobre-protecao-digital-reforca-recomendacoes-da-sbp-para-a-primeira-infancia/): evitar telas antes dos 2 anos; o texto que consultei fala em até 1 h dos 3 aos 6.
- [AAP (2026)](https://www.healthychildren.org/English/family-life/Media/Pages/helping-kids-thrive-in-a-digital-world-AAP-Policy-Explained.aspx): usar junto; evitar reprodução automática, anúncios e recompensas que prendem.
- Sem truques: nada de sequência diária, moedas, baú ou notificação. [Recompensa esperada reduziu o interesse de pré-escolares](https://bingschool.stanford.edu/news/mark-lepper-intrinsic-motivation-extrinsic-motivation-and-process-learning) num estudo clássico de desenho.

## 6. Se for lançar ao público
O uso até agora é pessoal. Antes de publicar:
- **Voz:** gravações da família saem. Virar "grave a sua voz", salva só no aparelho, ou narrador próprio. Conferir em que plano as falas atuais foram geradas: no [plano grátis da ElevenLabs não há uso comercial](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform).
- **Arte:** conferir a licença do gerador da Cacá e do fundo. Proteção autoral de arte de IA é incerta.
- **Lei:** [ECA Digital](https://www.opovo.com.br/noticias/brasil/2026/03/17/o-que-muda-com-a-nova-lei-de-protecao-a-criancas-na-internet.html) (em vigor desde março de 2026): sem desenho que induza uso compulsivo, sem perfilamento para anúncio. Portugal e UE: RGPD. Manter zero coleta de dados, com política de privacidade.
- **Lojas:** [categoria Kids da Apple](https://developer.apple.com/app-store/review/guidelines/): em regra sem anúncio nem análise de terceiros; links e compras só atrás de trava de adulto. Contas custam dinheiro (Apple US$ 99 por ano, Google US$ 25 uma vez, segundo o parecer anterior do projeto). Sem gastar: publicar como página web.
- **Nome:** pesquisar no INPI e EUIPO.
- **Posição possível [J]:** calmo, sem anúncio, sem coleta, sabe terminar, com a voz de quem a criança ama. Num levantamento de 133 apps para 3 a 5 anos, [só 20% não tinham desenho manipulativo](https://pmc.ncbi.nlm.nih.gov/articles/PMC9206186/).
- Testar com mais famílias antes. Não copiar personagens, músicas com dono nem marcas.

## 7. Calmo, educativo, sem vício (31/12, tarde)

O norte da família: algo calmo, bonito e inteligente, que ensine de verdade, prenda pais e filhos pela qualidade e não vicie.

### 7.1 Os pais querem isso? Em parte, com prova

**[E] Pesquisas de opinião (o que os pais declaram, não o que baixam)**
- EUA, 2025: [três quartos se preocupam com telas e 75% se animam com o filho aprender por elas](https://about.commonsensemedia.org/press-room/press-releases/digital-childhood-starts-at-age-two-landmark-study-shows-evolution-of-young-childrens-media-use) (Common Sense).
- EUA, 2025, 859 pais: [60% sentem culpa e 54% já acharam o filho viciado](https://www.luriechildrens.org/en/blog/screen-time-2025/).
- EUA, 2026, 1.000 pais, pesquisa de uma empresa de apps infantis (interessada): [seguro 87,7%, divertido 67,3%, educativo 64,8%](https://lingokids.com/research/kids-interactive-entertainment-report-2026). Educativo sozinho não basta.
- Brasil, 2026, 1.367 adultos (não só pais): [82% são contra celular até 3 anos](https://istoe.com.br/pesquisa-82-por-cento-rejeitam-celular-criancas-3-anos). Parte do público não quer app nenhum nessa idade.

**A queixa sobre o mercado tem base [E]:** em 133 apps de 3 a 5 anos, [64,7% tinham truques para alongar o uso](https://pmc.ncbi.nlm.nih.gov/articles/PMC9206186/); numa análise de 124 apps, [a maioria pontuou baixo em qualidade educativa](https://www.psu.edu/news/research/story/top-educational-apps-children-might-not-be-beneficial-promised) (2021).

**Sem prova [M]:** não achei pesquisa que meça pais pedindo "calmo". Há [reportagem sobre uma tendência](https://abcnews.com/family/story/slow-tv-movement/?id=118533593). Também não sei se pagariam. E já há app que aposta em calma (Pok Pok): sozinho não diferencia.

### 7.2 O que ensina aos 2 anos [E]
- **Adulto participando.** Com cerca de 30 meses, num estudo de 88 crianças, [só aprenderam a palavra nova as que viram o pai ou a mãe imitar a tela junto](https://pmc.ncbi.nlm.nih.gov/articles/PMC5777334/) (Strouse, 2018; vídeo, não jogo).
- **Tela não passa sozinha para o mundo real.** Aos 2,5 e 3 anos, [o aprendido no touch saía pior com o objeto de verdade](https://elp.georgetown.edu/wp-content/uploads/2016/12/JECPMoser-et-al-2015.pdf) (Moser, 2015). A continuação fora da tela faz parte da lição.
- **Simples ajuda, enfeite atrapalha.** [Um toque que dirige a atenção ajuda; pontos extras e pop-ups atrapalham](https://pmc.ncbi.nlm.nih.gov/articles/PMC10783145).
- **Cor:** dizer o nome depois da coisa, ["o balão é vermelho"](https://www.scientificamerican.com/article/why-johnny-cant-name-his-colors/), ajudou crianças de 2 anos (estudo em inglês).
- **Limite:** a prova de que apps ensinam ainda é [inicial, sobretudo em matemática](https://digitalcommons.fiu.edu/psychology_fac/36). Não dá para prometer que o jogo "ensina" sem observar a criança.

### 7.3 Princípios para aprovar qualquer mudança [J]
1. Cada brincadeira ensina uma coisa, que cabe numa frase.
2. Continua fora da tela, com objeto de verdade e seguro.
3. É feita para dois: criança e adulto.
4. Uma coisa acontece por vez.
5. Tem fim. Nada puxa de volta: sem sequência diária, moedas, notificação.
6. Errar não custa nada, e não há nota.
7. Só se promete o que dá para observar.

### 7.4 Quatro mudanças (sem gastar, sem voz nova)

**A. Um objetivo por brincadeira, mostrado e nomeado.** Em cada acerto, uma vez, o item cresce no centro por 1,5 s, o resto esmaece, sem confete junto, e toca só o nome (`is_...`) ou o som. O elogio genérico fica para o fim. *Pedagoga: aprova.*

| Brincadeira | O que pratica | Uma ação em casa (opcional) |
|---|---|---|
| Bichos | ouvir o nome e apontar | "Cadê o pato?" num livro, fazendo o som |
| Dar fruta | maçã e banana; faz de conta | dar comida de mentira ao boneco |
| Contar | ouvir "um, dois" | contar dois sapatos |
| Duas cestas | separar por tipo | guardar meias num monte e blocos grandes noutro |
| Banho | ordem da rotina | no banho, com adulto ao alcance: "agora o chuveiro" |
| Balões | ouvir nomes de cor | "esse copo é vermelho" |
| Memória | lembrar onde estava | esconder um brinquedo grande sob um de dois panos |
| Sombras | reconhecer a forma | ver a sombra de um brinquedo na parede |

*Pedagoga sobre as ações da tabela: todas ok; no cartão, uma frase só, sem cobrar acerto.*

**Segurança (regra da pedagoga):** peças grandes; comida de mentira que não caiba inteira na boca; nada de balão de látex; nada pequeno ou redondo na mão (uva inteira, moedas, tampinhas); água e banho só com adulto ao alcance o tempo todo; alimento em pedaço seguro, com a criança sentada.

**Telas mudas sem gravar:** sombras toca `find_` do bicho da vez. Duas cestas diz o nome quando a criança pega a peça (não abrir só com `find_maca`, que pede uma fruta, e a tarefa é separar). Memória já dá o som ao virar a carta (`som_`), mas isso não é instrução: o adulto mostra. Banho: a ferramenta se mexe até a Cacá quando a criança para.

**B. Cartão "Agora juntos" no fim de cada brincadeira.** Figura grande, uma frase só e simples para o adulto, ação opcional sem cobrar acerto, botão da casa bem visível. Fica até tocarem na casa (um toque). Sem avançar sozinho. *Pedagoga: aprova com esse ajuste.*

**C. Cantinho do adulto.** Botão pequeno "pais" na tela inicial com o que foi jogado e a ideia de casa. Sem acertos, sem nota, sem comparação. Guardado só no aparelho (`localStorage`; testar se persiste no iPhone). *Pedagoga: aprova só o que jogou; **vetou** contar "achados de primeira" (vira nota e pode ser sorte).*

**D. Calma que se confere.** Sem música contínua; confete só no fim (hoje há rajada a cada acerto); um movimento de destaque por vez; fundo calmo (mudança 4); fim claro (mudança 8). *Pedagoga: aprova.*

**Como saber se ajudou:** antes de jogar, pedir com objeto real e grande "me dá o pato"; repetir uma semana depois, sem treinar na hora. Com uma criança, isso é um sinal, não prova de que foi o jogo.

## 8. Banho: o que os outros fazem e por que o nosso parece amador (31/12, 17h)

Fontes: páginas de loja e análises. **Não joguei os apps nem vi as capturas ou vídeos deles** (a loja da Apple está bloqueada na rede daqui). O nosso eu capturei e olhei (versão das 16h43).

### 8.1 Passo a passo dos outros [E: o que a fonte descreve]
| App | O que acontece | Reações e som | Fim |
|---|---|---|---|
| [Pepi Bath](https://www.148apps.com/news/pepi-bath-review) | lava pés e cabelo, põe xampu, arrasta o chuveirinho | água quente deixa o personagem vermelho, fria faz bater os dentes; música calma e animada | passos na ordem: o ícone da casa pula e há palmas |
| [Pepi Bath 2](https://148apps.com/reviews/pepi-bath-2-review) | xampu e enxágue, esfrega os pés, pinta a água; depois toalha, secador, pijama (área separada) | agradece; sons | comemoração com confete. A crítica achou que quebra o momento e que secar deveria emendar no banho |
| [Tee and Mo](https://apps.apple.com/gb/app/tee-and-mo-bath-time/id1045596671) | entra na água, sabonete, esponja, xampu que vira penteado, chuveiro; limpa o vapor com o dedo | não descritas | depois vem a toalha, creme e pijama |
| [Sago Mini Babies](https://sagomini.com/article/babies-letter-to-parents/) | banho é uma de 8 atividades | o bebê ri, chora e reage a tudo | brincadeira aberta, sem fim fixo |
| [Banho de bichinho (Edujoy)](https://play.google.com/store/apps/details?id=com.edujoy.bath) | tira bichinhos, ensaboa, põe patinho e barco, penteia, seca com toalha | não descritas | secar |

Nenhuma fonte deu a duração. O ritmo, portanto, é julgamento meu.

### 8.2 Por que o nosso parece "porco" [J, olhando as telas]
1. A Cacá não sente o banho: fica parada enquanto é esfregada e troca de pose de repente.
2. Lama, bolhas e espuma são adesivos por cima, tapando os olhos. Não parecem pelo sujo nem sabão.
3. Ela está colada sobre a bacia, sem água nem borda na frente.
4. O chuveiro solta bolinhas; o pelo não fica molhado.
5. Não há toalha: o ritual acaba na escova, dentro da bacia.
6. O fim é um texto ("Banho tomado!") que a criança não lê e uma estrela gigante por cima da bacia.
7. É piquenique, não hora do banho; metade de baixo vazia; bolinhas de etapa são símbolo.

### 8.3 Proposta: um banho com corpo (sem voz nova, sem gasto)
- Ordem: sujinha, ensaboar, enxaguar, **toalha**, limpa e cheirosa. Dentes viram outra brincadeira ou saem.
- Reação em até 0,1 s a cada esfregada: ela fecha os olhos, inclina para o lado do dedo, a orelha mexe; a cada poucos segundos, um risinho em som sintetizado.
- Sujeira recortada pela silhueta (`source-atop`) e que some aos poucos onde o dedo passa; espuma nasce do dedo, pequena, fora dos olhos.
- Água translúcida e borda da bacia desenhadas **na frente** dela; no enxágue, filetes de água e a espuma escorre.
- Fim sem texto: a toalha a envolve, ela se sacode espirrando gotas, brilha limpa e fica 3 s parada sorrindo.
- Ritmo: avança pelo que foi limpo, não por tempo; alvo de 60 a 90 s no banho todo, a testar.
- **Limite:** piscar, inclinar e torcer o corpo de verdade pede novas poses. Com as três imagens atuais só dá para fingir com escala e rotação. Poses novas precisam ser desenhadas ou renderizadas de graça, e o estilo pode não casar.

### 8.4 Onde discordo
- **"Devagarzinho":** sim a saborear, não a alongar. Lento sem reação vira tédio. O que dá calma é cada gesto ter resposta.
- **Aviso de "tomou banho":** concordo, mas pela cena, não por texto.
- **Copiar os grandes:** não. O confete deles é criticado, e não precisamos de 8 atividades.
- **Equipe:** acrescentar fases e efeitos antes de um banho ficar bom é o caminho errado. Fazer **um** banho excelente, mostrar à família, e só então repetir o método.

### 8.5 Ideia de base diferente
**"O dia da Cacá"** em vez de sete minijogos num mapa: acordar, comer, brincar na lama, banho, dormir, numa só cena que continua e tem fim natural, igual à rotina da criança. Custo: zero em dinheiro; reorganiza o código e exige cenários e poses. Limite: não testada; começar só com lama, banho e toalha e ver se ele pede de novo.

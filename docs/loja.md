# Lojinha da Cacá: proposta (31/12/2026)
**Resumo:** só estrelas, nunca dinheiro real. 50 fases = 50 estrelas; 20 itens = 39. Tudo cabe no bolso antes do fim, e vender devolve o preço inteiro.
Marcas: [E] fonte lida, [J] julgamento meu. Nada disto foi testado com criança.

## 1. O que vender (preço em estrelas)
| Prateleira | Itens | Soma |
|---|---|---|
| Cabeça da Cacá | laço 1, boné 1, chapéu de palha 2, coroa de flores 3 | 7 |
| Corpo da Cacá | lenço 1, óculos 2, cachecol 2, capa 3 | 8 |
| Carro | azul 1, amarelo 2, balões presos 2, bandeirinha 2 | 7 |
| Piquenique (mapa) | bola 1, toalha azul 2, pipa 3, barraca 3 | 9 |
| Amigos | flor da vaca 2, chapéu do pato 2, gravata do sapo 2, lenço do porco 2 | 8 |

- **Começar por 5, com a arte que já existe:** carro azul, carro amarelo e toalha azul (recolorir `carro` e `toalha`), balões no carro (`balao_*`), flor da vaca (recortar do fundo). Os outros 15 pedem desenho novo em massinha; não improvisar com formas chapadas.
- Preço máximo 3: a criança conta junto "um, dois, três" (já há `count_1` a `count_3`). [J]

## 2. Regras das estrelas
- Cada fase dá 1 estrela, só na primeira vez. Repetir é livre, mas não rende (senão vira trabalho repetido).
- Saldo = fases feitas menos o preço do que ela tem. Gastar **não apaga** a estrela da placa no mapa nem fecha fase.
- Vender devolve 100%. Trocar de ideia nunca custa nada, então toque errado não faz mal.
- Sobram 11 estrelas de propósito: nunca "falta só uma" para completar.
- Salvar no aparelho (`localStorage`, com try/catch): `{fases, itens, usando}`. Hoje o jogo não salva nada, e a casinha da tela final faz `stars={}`: isso não pode apagar compras.

## 3. Como funciona para quem não lê
1. **Entrada:** barraquinha parada num canto do mapa. Só abre por toque; nunca sozinha, nunca depois de uma fase.
2. **Tela:** Cacá grande em cima, servindo de espelho; embaixo, 4 itens da prateleira em 2x2, cada um com 300 px ou mais (tela de 1080). Duas setas grandes trocam a prateleira. Casinha sai a qualquer hora.
3. **Preço:** 1 a 3 estrelinhas desenhadas sob o item, sem algarismo. Saldo: pote que enche; número pequeno, para o adulto.
4. **Comprar:** tocar no item. As estrelas voam do pote uma a uma, a voz conta, e o item vai para a Cacá (carro, mapa ou amigo).
5. **Usar e tirar:** tocar no que já é dela põe ou tira. Um item por lugar (cabeça, pescoço, rosto, costas). Fica igual em todas as fases e no carro.
6. **Vender:** arrastar o item dela até o pote; as estrelas voltam, contadas. Sem pergunta escrita, porque dá para desfazer.
7. **Não dá ainda:** o item balança de leve e as estrelas que faltam aparecem vazias. Sem X, buzina, cadeado ou cara triste.
- Falas novas (pedem gravação, combinar antes): "Esse custa duas estrelas.", "Ainda não dá. Vamos ver outro?", "A Cacá pôs o chapéu!". Sem elas, usar só a contagem.

## 4. Para o desenvolvedor
- `CacaViva`: óculos e lenço podem ir no canvas `c.pele` (acompanham a cabeça), mas ele é recortado na silhueta e o banho o usa: redesenhar depois. Chapéu, laço e capa saem da silhueta: desenhar à parte, girando com `m.gira`, `m.cx`, `m.cy` em torno de (246,372). Olhos perto de (122,168) e (358,136).
- **Aceite:** tocar em cada um dos 20 e conferir que entra exatamente aquele (foi relatado pato escolhido e sapo no lugar); fechar e reabrir mantém tudo; vender tudo devolve o saldo exato; saldo nunca negativo; nada tapa os olhos.

## 5. O que evitar para não viciar
- Dinheiro real, anúncio, caixa surpresa, sorteio, item raro, oferta com prazo, prêmio diário, sequência, notificação, "volte amanhã".
- Personagem pedindo compra ou triste sem ela; loja que pisca; item que gasta, estraga ou precisa ser comprado de novo.
- Anunciar a estrela antes da fase ("faça para ganhar"). Ela aparece no fim, em silêncio; o elogio fala do que ele fez.
- **Por quê:** [E] em [133 apps usados por crianças de 3 a 5 anos](https://pmc.ncbi.nlm.nih.gov/articles/PMC9206186/), 45% tinham iscas para jogar mais (categoria que inclui prêmios e fichas) e 25%, pressão vinda de personagem.
- **Referências:** [E, páginas de loja; não joguei] [Toca Boca Jr Classics](https://apps.apple.com/app/toca-boca-jr-classics/id6741918757) (4 a 10 anos) tem fantasias e criação de personagem, sem compra interna nem limite de tempo. [Sago Mini World](https://apps.apple.com/us/app/id874425722) (2 a 6) tem criador de personagem, mas cobra assinatura. Nas duas descrições não achei loja com moeda: ela é escolha do pai.
- **Ressalva:** `estrategia.md` (seção 5) desaconselhava moedas. As regras acima reduzem o risco, não o zeram. Sinal de alerta: ele pedir a estrela e perder a graça na brincadeira; aí, liberar tudo de graça.

## Atualização (01/01/2027)
- Tocar num item que ainda não é dela só experimenta. A compra pede o toque no visto verde (ativo 1 s depois, contra toque duplo). A seta laranja volta sem gastar.
- Nova prateleira de bonecos (coelho e gato 2 estrelas, urso e panda 3). O boneco escolhido passeia no lugar da Cacá; no banho continua a Cacá.
- Setas de navegação têm desenho próprio e não parecem o botão de jogar.

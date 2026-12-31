# Backlog: O passeio da Cacá

Cada PBI sai em uma ou mais branches (ver `PR_FLUXO.md`). Ordem = prioridade.

## PBI-1 Correção do toque
Problema: a criança escolhe o pato e entra o sapo.
- [ ] 1.1 Reproduzir o erro em cada brincadeira que tem bichos e anotar em qual acontece
- [ ] 1.2 Corrigir: vale sempre o item tocado, mesmo com itens próximos ou sobrepostos
- [ ] 1.3 Teste do robô: tocar em cada item (centro e bordas) e conferir que entra exatamente aquele

**Aceite:** nenhum toque escolhe outro item, em nenhuma fase.

## PBI-2 Base do projeto
- [ ] 2.1 `src/build.py` gerar o `index.html` só com arquivos deste repositório (hoje usa caminhos externos)
- [ ] 2.2 Trazer o robô de teste para `tools/`

**Aceite:** clonar, gerar e testar funciona em qualquer máquina.

## PBI-3 50 fases com desbloqueio e estrelas
- [ ] 3.1 Lista das 50 fases, com dificuldade crescente
- [ ] 3.2 Mapa com as 50 fases; terminar uma libera a seguinte
- [ ] 3.3 Uma estrela por fase, só na primeira vez; repetir é livre
- [ ] 3.4 Salvar o progresso no aparelho
- [ ] 3.5 Robô joga as 50 fases do início ao fim

**Aceite:** as 50 abrem em ordem e o progresso continua ao fechar e reabrir.

## PBI-4 Jogos novos
- [ ] 4.1 Escolher as brincadeiras novas, com desafio maior que o das 7 atuais
- [ ] 4.2 Protótipo de cada uma, em branch própria
- [ ] 4.3 Arte e voz
- [ ] 4.4 Encaixar nas 50 fases

**Aceite:** dá para entender e jogar sem saber ler.

## PBI-5 Loja só com estrelas
Sem dinheiro real, anúncio, sorteio ou oferta com prazo. 20 itens, 39 estrelas no total.

| Prateleira | Itens (preço em estrelas) |
|---|---|
| Cabeça | laço 1, boné 1, chapéu de palha 2, coroa de flores 3 |
| Corpo | lenço 1, óculos 2, cachecol 2, capa 3 |
| Carro | azul 1, amarelo 2, balões 2, bandeirinha 2 |
| Piquenique | bola 1, toalha azul 2, pipa 3, barraca 3 |
| Amigos | flor da vaca 2, chapéu do pato 2, gravata do sapo 2, lenço do porco 2 |

- [ ] 5.1 Saldo de estrelas e gravação dos itens no aparelho
- [ ] 5.2 Tela da loja: comprar, usar, tirar e vender (devolve o preço inteiro)
- [ ] 5.3 Primeiros 5 itens, com a arte atual: carro azul, carro amarelo, balões, toalha azul, flor da vaca
- [ ] 5.4 Arte dos outros 15 itens
- [ ] 5.5 Falas novas

**Aceite:** entra exatamente o item tocado; saldo nunca negativo; vender tudo devolve o saldo exato; comprar não fecha fase. Depende do PBI-3.

## PBI-6 Teste no iPhone
- [ ] 6.1 Safari em aparelho real: toque, arrastar, som e tela cheia
- [ ] 6.2 Conferir recorte da tela, giro do aparelho e volta do segundo plano
- [ ] 6.3 Conferir que o progresso continua ao reabrir (depois do PBI-3)

**Aceite:** uma partida completa no iPhone sem travar. Repetir a cada entrega grande.

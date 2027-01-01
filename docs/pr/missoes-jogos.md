# Fases 11 a 50: brincadeiras novas em cada mapa

**O que muda:** as fases 11 a 50 deixam de repetir as brincadeiras das 10 primeiras. São 20 brincadeiras novas, que ocupam 35 das 40 fases, cada mapa com as suas. As fases 1 a 10 ficam como estavam. Os bichos e as frutas de cada mapa não mudam.

| Mapa | Brincadeiras novas | Fases antigas que ficam |
|---|---|---|
| Fazenda (11 a 20) | fruta que cai no cesto, bichos na toca, horta (semear, regar, colher), debaixo de qual balde | 15 cada amigo quer uma fruta, 19 separar |
| Lago (21 a 30) | pescar com a rede, o sapo salta nas folhas, vidro embaçado, a pata junta os patinhos | 25 caminho, 29 quantos (até 3) |
| Praia (31 a 40) | estourar bolhas, soprar bolhas, cavar na areia, sorvete igual ao cartão, barco à vela, jogar a bola, castelo de areia | nenhuma |
| Noite (41 a 50) | lanterna, ligar as estrelas, música dos vaga-lumes, embalar na lua, apagar as luzes | 45 caminho até a casa |

Quando uma brincadeira volta no mesmo mapa, a regra muda: primeiro é só fazer, depois é preciso escolher.

- **Regras seguidas:** sem tempo limite, nada se perde, no máximo três ou quatro coisas para tocar, e o toque simples resolve tudo.
- **Sem voz nova:** a mão mostra o gesto na estreia, e o cartão só aparece quando há escolha. A contagem usa a voz que já existia.
- **Cenários:** cada mapa tem o seu (copa da árvore, água, fundo do mar, céu da noite) e o mapa das fases ganhou um caminho próprio.
- **Arte:** 30 desenhos novos, feitos com `arte-fonte/make5.py`.
- **Código:** as brincadeiras ficam em `src/brincadeiras.js`.
- **Saem das fases 11 a 50**, por serem difíceis aos 2 anos: padrões, quantidades até 5, três tamanhos e um para cada um.

**Como testar:** abrir o mapa 2 em diante; `python3 tools/novas.py` tira fotos de cada fase em `/tmp`.

**Resultado:**
@@RES@@

**Falta antes de juntar:** aprovação do design, da pedagoga e do revisor, e um teste no iPhone com uma criança.

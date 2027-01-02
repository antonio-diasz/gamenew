# Bugs de jogabilidade: lição abre na hora e todo toque responde

**O que a pessoa via e o que mudou**

- **A lição demorava a abrir.** A Cacá animada era desenhada sem parar, mesmo na trilha e no mapa, e esse trabalho todo era pago ao abrir a lição. Agora só é desenhada quando aparece. Na simulação, o tempo até a lição aparecer caiu de 4 a 7 s para 0,3 s.
- **S, V e outras letras não abriam.** As letras de cada unidade abrem por qualquer ordem. As lições de palavras continuam a pedir a anterior, agora com cadeado, a voz a dizer "Toque no botão verde." e a lição certa a saltar.
- **Os toques durante a fala pareciam perdidos.** Ficavam guardados até a voz acabar (até 7,6 s). Agora respondem na hora e cortam a voz.
- **Voz que não avisa que acabou** já não prende a lição.
- **As letras falam:** os pedaços da palavra em "ler", o modelo no cartão, as peças já postas e as pedras acesas.
- **Montar a palavra:** tocar salta a apresentação, e a peça arrastada para o lugar certo vale mesmo fora da ordem.
- **Fase 8 (banho):** um resto de espuma no lado prendia a fase no chuveiro.
- **Fases 23 e 28 (vidro):** pedem menos esfregadelas.
- **Passeio:** a fase abre mais depressa, o mapa responde logo depois da estrela nova, o bloqueio após um erro passou de até 1 s para 0,3 s, e o dedo pousado cedo demais já arrasta a peça.

**Para decidir:** abrir as letras por qualquer ordem muda a regra da trilha. Para voltar atrás, tirar `deLetra(l)||` de `licaoAberta` em `src/letras.js`.

**Testes:** `tools/mao.py` (novo) joga com toques reais, relógio real e uma voz com os defeitos da do iPhone: 43 lições e 50 fases até o fim, também com toques ao acaso. Passaram também os robôs antigos, menos "duas abas abertas" de `tools/letras.py`, que é instável e falha também na versão publicada. Não foi testado num iPhone nem no WebKit.

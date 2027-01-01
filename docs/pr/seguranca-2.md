# Segurança, segunda ronda: progresso em duas abas e página oficial

- Duas abas abertas já não apagam as estrelas e compras uma da outra.
- Janela sem tamanho durante um toque já não faz as peças sumirem.
- Na página oficial (`github.io`): o jogo não abre dentro do site de outra pessoa, e nenhum script novo corre depois de o jogo carregar. O artefato não muda.
- `tools/fuzz.js`: partidas simuladas que conferem se a fase pode ser acabada e se o progresso está certo. Corre com `tools/seguranca.py`.

**Testes**

- `tools/seguranca.py`: tudo passou, incluindo 1000 partidas de fuzz e mais 200 depois do último ajuste. Na versão publicada falhavam o fuzz, as duas abas e a página oficial.
- `tools/teste.py`: tudo certo, sem erros.
- Início, mapa, loja e uma fase abertos sem erros de consola.

**Aprovações pendentes** (regra do dono): especialista em jogos, design e revisor.

**Falta conferir:** abrir num iPhone e no artefato antes de publicar.

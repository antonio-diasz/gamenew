# Segurança: teste de ataques e correções

- Um erro num quadro já não trava o jogo: volta ao mapa com as estrelas guardadas; se insistir, mostra um aviso para recomeçar.
- Save adulterado: só entram itens que existem na loja.
- Content-Security-Policy no index.html: sem rede, scripts externos, `eval` ou formulários.
- Aparelho sem suporte a áudio: o jogo segue mudo, sem erro.
- `tools/seguranca.py` repete os testes de ataque na cópia local.
- Papel novo em `agentes/seguranca.md`; achados e o que falta fazer no GitHub em `docs/seguranca.md`.

**Testes**

- `tools/seguranca.py`: tudo passou. Na versão anterior, 6 verificações falhavam.
- `tools/teste.py`: sem erros de página. O teste da loja acusa 2 compras trocadas (bola e toalha), iguais na versão anterior; não vem desta mudança e fica por investigar.
- Início, mapa, loja e uma fase abertos sem erros de consola.

**Falta conferir:** abrir esta versão no artefato e num iPhone antes de publicar.

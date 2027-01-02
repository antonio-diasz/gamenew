# Segurança do jogo

Revisão de 1 de janeiro de 2027, feita só na cópia local, com leitura das definições do GitHub. Para repetir: `python3 tools/seguranca.py`.

## Achados

| Gravidade | Achado | Estado |
|---|---|---|
| Alta | `main` e `gh-pages` sem proteção: quem tiver acesso de escrita pode apagar ou reescrever o jogo | Por conta do dono |
| Média | Um erro num único quadro parava o jogo de vez e mostrava texto técnico à criança | Corrigido |
| Baixa | Sem Content-Security-Policy: se entrasse código estranho na página, poderia usar a rede | Corrigido |
| Baixa | Save adulterado com nomes internos do JavaScript (`constructor`) apagava itens válidos; item dentro de lista gastava estrelas sem dar o item | Corrigido |
| Baixa | Aparelho sem suporte a áudio dava erro a cada toque | Corrigido |
| Informativo | Versões antigas de `src/build.py` no histórico mostram caminhos de pastas da máquina de trabalho. Não há senha nem nome de pessoa neles | Aceito |

Sem problema: injeção de HTML pelo save, pedidos à rede, `eval` no código do jogo, erros nas 50 fases com toques ao acaso, e senhas ou chaves no código e no histórico. Os e-mails dos commits são os endereços privados do GitHub.

## O que mudou

- **Erro num quadro:** o jogo volta ao mapa com as estrelas guardadas. Se o erro insistir, aparece "O jogo parou. Toque aqui para recomeçar."
- **Save:** só entram itens que existem na loja.
- **CSP:** bloqueia rede, scripts externos, `eval` e formulários. Scripts escritos dentro da página continuam permitidos, porque o jogo é um arquivo único.
- **Áudio:** sem suporte, o jogo segue mudo.

## Segunda ronda

Milhares de partidas simuladas, com três dedos ao mesmo tempo, aparelho girando, minimizar, sair a meio e saves estragados. Depois de cada uma, a fase tem de poder ser acabada e as estrelas têm de estar certas.

| Gravidade | Achado | Estado |
|---|---|---|
| Média | Jogo aberto em duas abas: a mais antiga apagava as estrelas e as compras da outra | Corrigido: cada aba traz o que a outra gravou, e o número de estrelas nunca diminui |
| Baixa | Janela sem tamanho durante um toque fazia as peças sumirem, e a fase não acabava | Corrigido: o jogo espera a janela voltar |
| Baixa | Outro site podia mostrar o jogo dentro de uma moldura, com anúncios à volta | Corrigido na página oficial: aparece um aviso que leva ao jogo |
| Baixa | Script injetado depois de o jogo carregar poderia correr | Corrigido na página oficial: nenhum script novo corre |

Sem problema: recarregar logo depois de ganhar ou de comprar, perder a placa de vídeo, girar o aparelho e tocar com vários dedos.

A proteção contra molduras e contra scripts novos só liga em endereços `github.io`, para não mexer no artefato. Se o jogo mudar de endereço, é preciso atualizar `OFICIAL` em `src/game.js`.

## Aba das letras

- Guarda só os códigos das lições feitas, em `passeio-caca-letras-1`; código que não existe é ignorado.
- A CSP não mudou e o jogo continua sem pedidos à rede. A voz é a do aparelho: o jogo escolhe primeiro as vozes em português do Brasil instaladas nele. Se só houver uma voz em linha (caso de alguns Chrome de computador), o navegador envia ao fornecedor dela a frase da lição, que não tem dados da criança. Com as falas gravadas em MP3 isso deixa de acontecer.

## O que o dono deve fazer no GitHub

1. **Settings → Rules → Rulesets:** criar uma regra para `main` e `gh-pages` com "Restrict deletions" e "Block force pushes". Em `main`, também "Require a pull request before merging".
2. **Settings → Collaborators:** remover quem não precisa de acesso.
3. **Settings → Deploy keys, Webhooks e GitHub Apps:** apagar o que não reconhecer.
4. **Settings → Actions → General:** deixar o token só com leitura, se não houver automação própria.
5. **Conta:** ligar a verificação em duas etapas e guardar os códigos de recuperação.
6. **Cópia de segurança:** guardar uma cópia do repositório fora do GitHub.

Os itens 2, 3 e 4 não puderam ser lidos nesta revisão. A busca de senhas do GitHub e o bloqueio de envio de senhas já estão ligados.

## O que não dá para garantir

O jogo roda inteiro no aparelho de quem joga. Qualquer pessoa pode copiar o arquivo, alterar a própria cópia ou dar estrelas a si mesma. Quem copiar o arquivo também pode tirar as proteções da cópia. Com as duas abas abertas, se as duas comprarem no mesmo instante, vale a última compra; as estrelas ficam. Isso não muda o jogo publicado: só quem tem acesso de escrita ao repositório consegue isso.

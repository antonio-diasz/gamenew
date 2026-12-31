# Fluxo de branches e PRs

`main` é o que se publica. Nada entra nela sem pull request.

## Branches
Uma por alteração, saindo da `main` atualizada:
- `feat/pbi-3-mapa-50-fases`: novidade
- `fix/pbi-1-toque`: correção
- `chore/backlog`: organização, sem mudar o jogo

## Texto do PR
Fica em `docs/pr/<branch, com "-" no lugar de "/">.md`, na própria branch. A primeira linha é o título:

```
# PBI-1: toque escolhe o item certo

**O que muda:** o que a criança vai notar.
**Tasks:** 1.1, 1.2
**Como testar:** passos curtos.
**Resultado:** build, robô e quem jogou, em qual aparelho.
```

O repositório é público: nada de dados pessoais, conversas ou senhas em arquivos, commits e PRs.

## Critérios para merge
- [ ] Build gera o `index.html` sem erro, e ele está atualizado na branch
- [ ] Robô termina as fases sem erro
- [ ] Alguém da equipe, que não fez a mudança, jogou e aprovou
- [ ] Tasks marcadas no `BACKLOG.md`

PR só de documentos: basta a revisão do texto. O merge é da equipe, depois do teste. Se algo falhar, volta para a branch.

## Enviar
`tools/publicar.sh` envia a `main` e as branches e abre os PRs que faltam. Não força envio e não faz merge.

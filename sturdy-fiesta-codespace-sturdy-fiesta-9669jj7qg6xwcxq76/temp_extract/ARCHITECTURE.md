# Arquitetura

## Modulos

- API: recebe necessidade e dispara geracao.
- Agent: seleciona template e monta pacote da automacao.
- Templates: biblioteca por segmento para acelerar entrega.
- Tools: catalogo de integracoes disponiveis.
- Memory: conhecimento acumulado de projetos.
- Deploy: stack padrao de execucao.

## Regras

- Uma responsabilidade por modulo.
- Nenhum componente de chatbot generico.
- Reutilizacao antes de criacao do zero.
- Todo projeto gerado deve ter workflow, compose, env e docs.

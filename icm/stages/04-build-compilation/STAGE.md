# Estágio 04 — compilação determinística

Entradas: contexto L1 verificado, direção do mesmo escopo, recibo humano vigente e conteúdo contratado. Para variante, também G9 vigente, plano assinado e hipótese explícita.

- Recuperação da base usa o caminho `buildRecoveryBase` e a proposta-base vinculada à revisão; não exige G9 circularmente.
- Variante usa os serviços G9 e operadores aprovados. Remover o plano, trocar renderer ou invocar o compositor sem contexto de autorização bloqueia.
- Consumir cada regra por binding declarado; preservar wrappers, ordem, fontes, mídia, tempo, scroll e estados conforme contrato. Consumidor não implementado é lacuna, não fallback.
- Produzir manifesto e pacote imutável. QA e preview usam esses bytes; não reparar somente o preview.

Saída: artefato e manifesto de consumo; estado inicial `not-evaluated`. Sintaxe, tamanho do HTML, idempotência ou build rápido não provam fidelidade.

`ContextRouter` oferece projeção `mechanismContext` com identidades verificadas; não substitui G9. A projeção antiga de skeleton/tokens permanece apenas por compatibilidade de leitura. Geração legada sem consumidor contratado segue bloqueada.

[Base](../../../docs/workflow/INCREMENTO-5-USO.md) · [G9](../../../docs/workflow/INCREMENTO-6-USO.md) · [Variantes](../../../docs/workflow/INCREMENTO-7-USO.md).

# Frozen Side-Quest: GenUI & Hub Runtime

> **Status:** CONGELADO / FROZEN  
> **Data:** 2026-11-20  
> **Motivo:** Foco absoluto no núcleo de engenharia web determinística, pipeline de DNA IR v3, Anti-Slop v3 e Workbench.

## Escopo Congelado
Os seguintes módulos e artefatos permanecem preservados no repositório apenas para garantir compatibilidade com os testes de baseline existentes, mas estão formalmente congelados contra novas mutações ativas:

1. `src/hub/` — Todo o subsistema de registry, catálogo e hub de componentes sintetizados.
2. `src/runtime/hub-agent-runtime.js` — Runtime experimental de orquestração de hub.
3. `design-vault/components/synthesized/` — Componentes sintetizados pela exploração de GenUI.

## Diretrizes
- **Não deletar**: Mantidos para preservar a integridade da suíte de testes de regressão (390+ asserções verdes).
- **Não expandir**: Nenhuma nova funcionalidade de GenUI deve ser adicionada a esta pasta. Todo novo trabalho de design engineering e synthesis deve seguir o fluxo canônico de 3 camadas no `design-vault/` e o `DNA IR v3`.

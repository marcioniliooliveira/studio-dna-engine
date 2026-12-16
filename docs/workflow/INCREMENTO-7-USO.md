# Incremento 7 — variações por mecanismo

Estado: experimental. O domínio implementado é HTML/CSS 2D, com consumidores nativos de estilo, animação temporal, scroll, estados e ordem entre irmãos. Nenhuma referência real é necessária para o gate local.

## Autoridade e compatibilidade

`brief.variationPolicy` faz parte da revisão da direção artística. Adicionar ou alterar operadores, hipóteses, critérios ou quadros exige uma nova revisão humana e uma base novamente avaliada. O DNA-IR, os schemas de proposta/recibo existentes e a leitura de direções anteriores são preservados. Direções antigas não recebem uma política inventada; o acesso novo por operadores exige política aprovada. O caminho explícito de P1 do incremento 6 permanece compatível para direções sem política.

Para uma direção com política, retirar `variationPlanId`, alterar a proposta ou chamar o compositor diretamente bloqueia a geração. G9 é revalidado no planejamento, geração, leitura do artefato, avaliação e seleção. Uma mudança na fonte, no compilador, na base, na evidência ou na aprovação invalida a cadeia.

## Política aprovada

O schema está em `icm/_core/mechanism-variation.js`. O [fixture completo](../../test/fixtures/mechanism-variation.js) contém dois exemplos de hipóteses e o briefing que as sustenta.

| Campo | Contrato |
| --- | --- |
| `operators` | ID, espécie de operação e regra `mechanismId/ruleId`. Apenas P1 com consumidor suportado. |
| `constraints` | Relações numéricas entre regras de mesma unidade; nesta versão, razão com faixa explícita. |
| `reviewFrames` | Quadros de viewport em cenários/passos existentes; cobrem todos os cenários contratados. |
| `hypotheses` | Intenção, ganho esperado, risco, operadores permitidos, critérios objetivos e perguntas perceptuais com quadros obrigatórios. |

Operações disponíveis:

- `style-value`: valor explícito dentro de P1.
- `style-scale`: fator explícito aplicado ao valor da base, seguido da validação de P1.
- `behavior-profile`: índice de um perfil cinético previamente aprovado, consumido por `time`, `scroll` ou `states`.
- `structure-profile`: índice de uma ordem aprovada; o consumidor `order` exige uma permutação exata dos filhos do mesmo pai. Não remove, duplica nem transfere conteúdo entre pais.

O solver admite ou rejeita escolhas. Não sorteia parâmetros, não prescreve curvas estéticas e não promete encontrar a melhor composição. Dependências transitivas precisam ser alteradas por um operador da hipótese ou explicitamente preservadas com justificativa. Todos os contratos continuam sendo medidos no candidato, inclusive os que não mudaram. Um ciclo de dependências bloqueia a política.

Critérios objetivos usam observações existentes da base e do candidato, nos passos declarados. `increase`/`decrease` exigem um ganho mínimo; `target` exige atingir o valor esperado e uma diferença efetiva em relação à base. A métrica precisa pertencer a uma regra alterada. Um ganho numérico não equivale a superioridade artística.

## Fluxo CLI

1. Criar/revisar a direção com a política, obter aprovação humana pelo fluxo existente, compilar a base e medir G4–G8. Emitir G9 com `npm run g9 -- issue ...`.
2. `npm run variation -- plan intent.json --data-dir <store>`: request com `clientScope`, `readinessId`, `id`, `hypothesisId`, `operations` e `dependencies`. Recebe plano assinado, incluindo origem, hipótese, patches, dependências e hashes.
3. `npm run variation -- generate plan-ref.json --data-dir <store>`: request apenas com escopo, G9 e `planId`. O pacote imutável inclui `variation-plan.json` e seu vínculo em `index.html.inputs.json`.
4. `npm run variation -- evaluate plan-ref.json --data-dir <store>`: mede o pacote em Chromium headless; revalida a base; produz G10, comparações e pares PNG por estado/breakpoint. Retorna `comparisonPath` para revisão.
5. `npm run variation -- status evaluation-ref.json --data-dir <store>`: request com escopo, G9 e `evaluationId`; confere evidência e status atuais.
6. `npm run variation -- review evaluation-ref.json --data-dir <store>`: terminal interativo. A pessoa inspeciona os pares, confirma os quadros de cada pergunta, aceita/rejeita com justificativa e confirma o ID exato. Não há aprovação perceptual por booleano, HTTP ou MCP.
7. `npm run g9 -- select selection.json --data-dir <store>`: decisão humana separada. Request inclui escopo, G9, proposta exata, `variationPlanId`, `evaluationId` e `confirmedArtifactDigest`. O relatório do candidato é resolvido pelo G10. Selecionar não promove produção.

Cada candidato deve ter seu próprio `id`. Um plano diferente que tente reutilizar o mesmo endereço de proposta com bytes diferentes é rejeitado pelo armazenamento imutável. A revisão perceptual é imutável por avaliação; uma nova avaliação exige nova revisão. A chave local de autoridade, o código e o armazenamento são confiáveis, conforme o limite de confiança do G9 existente; este fluxo não autentica a identidade civil de quem usa o terminal.

## MCP e bancada

| Operação | MCP | API da bancada |
| --- | --- | --- |
| Planejar | `plan_mechanism_variation` | `POST /api/v4/mechanisms/variation-plans` |
| Gerar | `generate_planned_variation` | `POST /api/v4/mechanisms/planned-variants` |
| Avaliar | `evaluate_mechanism_variation` | `POST /api/v4/mechanisms/variation-evaluations` |
| Ler avaliação | `get_variation_evaluation` | `GET /api/v4/mechanisms/variation-evaluation` |

Mutações usam a autorização do servidor existente. Requests remotos levam identidades, sem escolher armazenamento, relatório, renderer ou aprovação. O preview existente serve os mesmos bytes do manifesto e revalida G9. O relatório Markdown local apresenta perguntas, ganhos e pares de quadros; não foi criada uma nova interface visual da bancada.

## G10 e evidência

`technicalStatus: pass` exige G4–G8 do candidato, ambiente compatível, critérios de ganho, preservação das regras não variadas e os quadros aprovados. O status permanece `pending-human`. A revisão perceptual aceita habilita a seleção humana; rejeição bloqueia. Uma reavaliação substitui o apontador atual e invalida o recibo anterior, mesmo sem recompilar o HTML.

Os PNGs são capturados durante a mesma execução, depois das ações e medições do passo. Seus hashes e tamanhos integram as observações e o relatório técnico. Alterações em imagens, relatórios, planos ou pacotes bloqueiam uso posterior. A avaliação G10 e sua revisão têm assinatura local; comparação JSON/Markdown é conferida contra a avaliação assinada.

`npm run gate:variation` escreve um relatório por cenário em `qa-reports/mechanism-variation/run-*/variation-fixture-*/variation-report.json`, além dos relatórios G4–G8/G10 e dos quadros. As aprovações humanas do teste são simuladas e identificadas; a fixture termina revogando a autorização. Os artefatos são evidência histórica do teste, não candidatos aprovados de clientes.

Limites: amostras discretas e quadros de viewport não certificam todo o domínio contínuo. A prova local não cobre websites arbitrários, WebGL, shadow DOM, iframes ou acesso restrito. Não há otimização estética automática nem execução na OP-XY. Generalização em referências heterogêneas e alinhamento completo de ICM/skills permanecem no incremento 8.

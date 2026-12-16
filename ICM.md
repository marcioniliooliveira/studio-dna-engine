# ICM — Interpretable Context Methodology

Versão operacional 3.0, 11/12/2026. ICM roteia contexto; não é o nome do motor de transformação. O snapshot permanece experimental. [Estado e evidência](PROJECT_STATUS.md) e [roadmap](plano-correcao-workflow.md) prevalecem sobre marcos históricos.

## Escopo e autoridade

- Nomear cliente e referências antes de ler seus arquivos. Ausência de escopo bloqueia leitura de clientes/espécimes; não carregar coleções inteiras.
- `copias/` é evidência imutável. Gerar derivados em diretório próprio, conservando URL/revisão, ambiente, orçamento e lacunas. Tokens e patches de clientes nunca viram defaults globais.
- L0 é índice compacto, não substituto do L1. Usar o digest e a revisão exatos; `mechanismCapture` e contratos devem sobreviver sem perda até o contexto do compilador.
- Leitura legada continua disponível. Um arquivo `DNA.md`, score do Vault, recibo histórico ou relatório de captura não autoriza geração. Serviços G9 revalidam a autoridade vigente.
- A direção por mecanismo vincula destino, conteúdo, P0/P1, evidência e hipóteses. Mudanças criativas produzem nova revisão pendente; aprovação humana é vinculada ao conteúdo exato.

## Cinco estágios preservados

| Estágio | Entradas restritas | Saída / condição |
| --- | --- | --- |
| [01 — referência](icm/stages/01-reference-selection/STAGE.md) | Briefing e catálogo; depois somente referências selecionadas e seus planos | Fonte observada, L1 versionado, lacunas e capacidades. Captura parcial não certifica referência. |
| [02 — direção](icm/stages/02-brand-spec/STAGE.md) | L1, briefing e DNA/marca apenas do cliente ativo | Destinação por mecanismo, P0/P1 e revisão humana exata. |
| [03 — conteúdo](icm/stages/03-slot-composition/STAGE.md) | Direção e mapa de conteúdo do mesmo escopo | Papéis, cardinalidade, assets e disponibilidade; medir implicações tipográficas e cinéticas. |
| [04 — compilação](icm/stages/04-build-compilation/STAGE.md) | Contexto L1 verificado, direção/recibo; para variantes, G9 e plano de hipótese | Mesmo pacote imutável para QA e preview; consumidor ausente bloqueia. |
| [05 — avaliação](icm/stages/05-quality-gate/STAGE.md) | Pacote, plano, evidência e autoridade atual | G4–G8 da base, G9 para variar, G10 técnico/perceptual e seleção humana separada. |

`ContextRouter.resolveStageInputs` preserva a projeção legada. Com `mechanismContext: {rootDir, l1Ref, directionRef}`, carrega e confere L1/direção e devolve identidades compactas. `purpose: variant` exige IDs G9/plano; `candidate-review` exige também avaliação. Essa projeção **não** concede autorização: o serviço responsável revalida assinaturas, arquivos e aprovação em cada operação.

## Procedimentos atuais

- Captura/transferência: `npm run verify:references -- --plan plano.json` ou perfil explicitamente selecionado. [Uso e limites](docs/workflow/INCREMENTO-8-USO.md).
- Base e G4–G8: [incremento 5](docs/workflow/INCREMENTO-5-USO.md). G9: [incremento 6](docs/workflow/INCREMENTO-6-USO.md).
- Operadores, G10 e revisão humana: [incremento 7](docs/workflow/INCREMENTO-7-USO.md).
- Comandos legados de transmutação/geração sem consumidor contratado permanecem bloqueados. Não contornar o bloqueio reescrevendo HTML.

Restrições de comprimento, diferenças estruturais, contraste e performance precisam de origem e escopo. Limites históricos como ±15%, score 85% ou build <500 ms não substituem os contratos atuais nem provam qualidade artística. APCA nativo permanece o motor normativo de contraste do projeto.

Relatórios devem separar `observed`, `inferred`, `documented` e `unverified`. Captura, retenção, replay, compilação, avaliação perceptual e promoção são afirmações diferentes.

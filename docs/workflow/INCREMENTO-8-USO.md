# Incremento 8 — validação entre referências e contexto operacional

O executor acompanha referência → descoberta/interceptor → DNA-IR → L1 → contexto → direção pendente → L0. A matriz compara as observações independentes do navegador com campos capturados e exige retenção exata no contexto recarregado. O resultado técnico desta campanha não concede G9, G10 ou aprovação artística.

## Gate local

```powershell
npm run gate:generalization
```

Usa duas famílias de fixtures locais (fluxo editorial e grid), em desktop/mobile, com estrutura, tipografia, deslocamento, animação CSS e mudança de estado. Não acessa o Vault remoto. Grava relatório por campanha, cenário positivo e cenário negativo em `qa-reports/reference-generalization-fixtures/run-*/`.

Os casos negativos cobrem alvo ausente, matriz incompleta, amostra perdida, adulteração da evidência, escopo ICM ausente/incorreto e geração sem autoridade. Regressões GSAP cobrem trigger global sem elemento e referências a animações sem expansão recursiva do grafo da biblioteca. L0 de observação não recebe receitas automáticas de variação.

## Campanha real explícita

```powershell
npm run verify:references -- --profile elyse-khanh
npm run verify:references -- --plan caminho/plano.json --output qa-reports/minha-campanha
npm run verify:references -- --read qa-reports/minha-campanha/run-ID/reference-report.json
```

O perfil Elyse/Khanh está em `scripts/reference-validation-plans.js`; os seletores pertencem ao perfil de validação, nunca aos compiladores ou a defaults artísticos. URLs, famílias e cenários são explícitos. Usa Chromium headless, executa um cenário por vez e não inclui OP-XY.

O contrato `ReferenceValidationPlanSchema` limita referências, cenários, alvos, ações, tempo e volume de descoberta. O modo de transferência exige pelo menos duas referências e duas famílias declaradas. Para estudo local de uma única referência, `mode: "single-reference-observation"` permite exatamente uma; seus probes podem passar, mas todas as regras de transferência continuam `unverified`. Cada referência precisa de touch e pointer; o perfil real também mede reduced-motion. Cada cenário declara os checkpoints e probes de estrutura, tipografia, dinâmica e interação. Um campo `change` exige alteração efetiva entre duas amostras. Famílias são declaradas pelo curador; o sistema não infere independência estilística por nome.

`tolerance` é um limite em pixels para valores `px` ou translação de matrizes CSS. O perfil real usa 1 px nos trilhos, pois captura e probe são leituras consecutivas; escala/rotação/perspectiva e demais valores continuam exatos. O orçamento temporal do cenário cobre o navegador; serialização e verificação do pacote também aparecem em `durationMs`.

Probes `kind: "style"` também podem declarar `facet: "surface"` para propriedades capturadas em `node.surface`, como `backdrop-filter` e `background-color`. A matriz inclui essa faceta somente quando o plano a solicita, preservando a leitura de campanhas anteriores. Comparações de blur, cores e demais strings CSS permanecem exatas. Captura/L1 de uma superfície não prova composição perceptual nem sua trajetória contínua. O fixture `test/e2e/reference-surface.test.js` mede blur e fundo em estado inicial, aberto e fechado nas duas viewports.

Requisições de escrita, navegação para outra origem e mídia pesada são bloqueadas no perfil leve. Isso é uma limitação registrada, não prova de equivalência do vídeo nem da aplicação completa. Navegação, ação ou probe com falha produzem resultado negativo; indisponibilidade real não é substituída por fixture positivo.

## Artefatos e leitura

- `validation-plan.json`: plano imutável, parâmetros e limites da campanha.
- `<referência>/<cenário>/capture.json`: descoberta, telemetria, proveniência e erros.
- `probe-observations.json`: observação independente, valor capturado, resultado por alvo/checkpoint.
- `l1/dna-ir.v*.json`: DNA-IR versionado, relido pelo mesmo carregador do compilador.
- `directions/`: revisão pendente, lacunas e decisões ainda necessárias; nenhum recibo humano é criado.
- `INGESTION_BRIEF.md`: L0 de até 2.048 bytes com ponteiros para L1 e direção.
- `reference-report.json` e `REFERENCE_BRIEF.md`: matriz/capacidades e índice dos L0; digest e inventário de evidências verificáveis por `--read`.

O digest da resposta HTML identifica apenas essa resposta; bundles/fontes/ativos remotos não ficam integralmente congelados. As capturas retidas documentam o que foi observado naquela execução. Uma reexecução da URL pode produzir outra revisão.

## Significado e limites

`pass` significa que todos os probes declarados bateram, mudanças exigidas ocorreram e não houve perda entre captura e contexto L1. Não significa cobertura integral da página, trajetória contínua reconstruída, fonte realmente resolvida ou fidelidade perceptual. O relatório declara replay contínuo, consumidor sem contrato qualificado e revisão perceptual como não verificados/pendentes.

O relatório também expõe `matrix.coverage`, uma projeção dos probes já declarados no plano (não um segundo manifesto). Cada cenário lista probe/checkpoint, facet, kind, adaptador de captura, resultado de captura/L1, vínculo com contrato de mecanismo, proveniência da evidência, consumidor, qualificação, replay e lacunas. Um probe pode declarar `mechanismId` e `checkId` opcionais, e a referência pode fornecer `mechanismContracts`; o schema exige mecanismo de referência, facet, cenário, alvo e check correspondentes. Durante a sessão, a evidência contratual também precisa corresponder à URL final e ao digest dos bytes da resposta. Sem vínculo, `contractLink` é `unlinked`; evidência de outra revisão resulta em `MECHANISM_SOURCE_EVIDENCE_MISMATCH` e falha o probe. Quando presente, `mechanismContracts` é copiado ao DNA-IR/L1 e sua retenção é comparada separadamente com `mechanismCapture`. Mesmo com vínculo e proveniência válidos, consumidor, qualificação da medição e replay ficam `not-evaluated` até passarem verificações próprias. Uma amostra de origem retida no L1 não prova que existe consumidor qualificado nem que o replay reproduz a dinâmica. O resumo agrega as contagens por estágio. O leitor rederiva a matriz do plano e das observações assinadas pelo digest, portanto edições nos dados não são aceitas como evidência.

Uma regra de retenção só recebe `observed-in-two-or-more-families` se todas as amostras previstas daquela faceta estiverem presentes e passarem em todas as referências. Esse estado é evidência limitada de transferência, não promoção automática de regra global. Mídia pode permanecer não avaliada em uma família; não há preenchimento por similaridade.

Para avançar até variantes: qualificar contratos dos mecanismos, definir destino/conteúdo, obter aprovação humana da revisão atual, recuperar/verificar a base em G4–G8, revalidar G9 e usar um plano de operadores. Esses passos preservam os serviços dos incrementos 5–7.

## ICM e diretivas

`ContextRouter.resolveStageInputs(stage, { clientSlug, refSlug, mechanismContext: { rootDir, l1Ref, directionRef }, purpose })` resolve o contexto moderno. `purpose` aceita `review`, `base-recovery`, `variant` e `candidate-review`. Variante exige IDs de prontidão/plano; revisão de candidato também exige avaliação. Os IDs na projeção não concedem autoridade: o serviço de geração revalida G9.

Ausência de escopo, travessia, junções que escapam e acesso a outro cliente/referência bloqueiam. O Windows considera diferenças de caixa. Leitura legada permanece disponível; não vira caminho alternativo de geração.

ICM, cinco estágios, AGENTS, memória, regras, workflow de entrega e skills locais passam a exigir evidência por mecanismo. Foram removidas receitas globais de câmera/cor, geração obrigatória em dois renderers, reconstrução indiscriminada de hidratação/scroll e proibição geral de transições de width. A direção aprovada define os limites; uma observação nova não reaproveita automaticamente a aprovação de outra revisão.

L0 com `mechanismCapture` ou `mechanismContracts` também usa padrões ligados a contratos, preservando o comportamento de leitura do L0 legado. O L0 da campanha tem objetivo explícito de observação e informa que G9 está bloqueado.

Resultados desta execução: [plano e evidência](../../mechanism-generalization-plan.md).

# Incremento 7 — operadores e avaliação de candidatos

Objetivo: derivar variantes por mecanismos qualificados, com hipóteses falsificáveis, escolhas P1 explícitas, preservação de P0 e aprovação humana atual. Apenas fixtures locais Chromium headless; nenhuma referência real/OP-XY.

Risco principal: escolhas P1 individualmente válidas quebrarem dependências, ou metadados de hipótese substituírem evidência de ganho. A comparação técnica e o julgamento perceptual permanecem distintos.

- [x] RED observado: política sem tipo aceita, consumidor de ordem ausente e geração sem plano aceita. Regressões negativas adicionais cobrem dependência omitida, P0/limite violado e seleção sem revisão G10.
- [x] Política tipada dentro do briefing aprovado: operadores por regra/consumidor, hipóteses, critérios, relações numéricas e quadros para revisão. Schemas/propostas/recibos existentes preservados.
- [x] Solver determinístico de escolhas explícitas e planos imutáveis vinculados a G9; patches limitados a regras P1, dependências justificadas, nenhum preset estético ou valor sorteado.
- [x] Consumidor estrutural de ordem entre irmãos, preservando nós/conteúdo; estilos e perfis cinéticos pelos consumidores existentes.
- [x] G10: medir o candidato, comparar amostras com a base, registrar quadros por estado/breakpoint e exigir revisão perceptual independente antes da seleção humana.
- [x] Biblioteca, CLI, MCP e API/preview da bancada; retirada/adulteração de plano, escopo ou avaliação bloqueia.
- [x] Gate local com duas hipóteses/candidatos, falhas adversariais e revogação; compatibilidade, documentação e roadmap registrados.

Decisão arquitetural: política em `brief.variationPolicy` participa da revisão humana; planos e G10 são sidecars assinados. O request continua escolhendo valores/fatores/perfis explicitamente. O solver admite ou rejeita essas escolhas, sem otimização estética automática. Direções antigas continuam legíveis e não recebem política implícita. Direções com política exigem plano em todos os acessos de geração e G10 na seleção. Produção continua fora deste incremento.

## Evidência conferida — 11/12/2026

**Observed**, nesta execução:

- `npm run gate:variation`: 15/15 testes, incluindo 10 cenários de integração. [Relatório do gate](qa-reports/mechanism-variation/run-kISXnr/gate-report.json) e [relatório por cenário](qa-reports/mechanism-variation/run-kISXnr/variation-fixture-ZWkq1o/variation-report.json).
- Base e candidatos: 51 obrigações, 246 amostras por artefato, em desktop, mobile e reduced-motion. Quatro pares de quadros por candidato; erros numéricos dos contratos medidos iguais a 0 nas unidades declaradas. Isso não significa igualdade de pixels entre variantes.
- Hipótese `reading`: fonte 32 → 36 px e deslocamento inicial reduzido pelo perfil aprovado; `evidence-first`: fonte 32 → 34 px e mídia antes do título, observado na ordem do DOM e na posição visual nos três cenários.
- Um candidato P1 válido com ganho de apenas 1 px passou G4–G8, mas falhou o critério mínimo de 2 px do G10. Ausência/rejeição da revisão, evidência adulterada, nova avaliação e revogação bloquearam a seleção quando aplicáveis.
- CLI, MCP e API produziram o mesmo plano/pacote. Preview serviu os bytes do artefato medido. MCP/API não registram aprovação perceptual; CLI sem terminal humano bloqueia essa operação.
- Compatibilidade G4–G9: `node --test --test-concurrency=1 test/mechanism-fidelity.test.js test/e2e/mechanism-fidelity.test.js test/mechanism-readiness.test.js test/e2e/mechanism-readiness.test.js`: 65/65.
- Contratos/DNA-IR/contexto/direção: `node --test --test-concurrency=1 test/mechanism-contracts.test.js test/mechanism-context.test.js test/mechanism-direction.test.js test/e2e/mechanism-context.test.js test/e2e/mechanism-direction.test.js`: 42/42.
- `npm run test:mcp`: 18/18. `npm run lint`: 542/542 arquivos com sintaxe aceita. `git diff --check`: sem erros de whitespace.

**Limites observados/documentados:** a fixture usa valores analíticos e `sourceCaptureStatus: legacy`; não certifica descoberta de referência real. Os recibos humanos do teste são explicitamente simulados; o teste encerra revogando a autorização. Nenhum cliente recebeu nova aprovação e nenhuma execução ocorreu na OP-XY. Captura contínua, novos consumidores e transferência para outras famílias de referência permanecem **unverified** neste incremento.

O [guia de uso](docs/workflow/INCREMENTO-7-USO.md) descreve política, comandos, artefatos e fronteiras de confiança. O estágio ICM 04 ainda documenta o caminho histórico de skeleton/tokens; seu alinhamento com os contratos e gates atuais é uma pendência explícita do incremento 8. Esse texto histórico não autoriza contornar G9.

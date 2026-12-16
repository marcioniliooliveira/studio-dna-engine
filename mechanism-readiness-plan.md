# Incremento 6 — autoridade G9

Escopo: variantes e promoção por biblioteca, pipeline, CLI, MCP e bancada. Sem OP-XY ou referências reais. Os schemas DNA-IR/direção/recibo humano permanecem compatíveis; autorização de geração legada muda intencionalmente para fail-closed.

Risco dominante: uma flag de base, um relatório com `pass` fabricado, um recibo histórico ou uma chamada direta contornar a autoridade.

- [x] Regressões RED de bypass nos operadores e acessos públicos, sem escrita ou executor acionado.
- [x] Autoridade central: estado atual de aprovação, base singular por revisão, recibo G9 vinculado a entradas, ambiente, compilador e avaliação confiável.
- [x] Separar recuperação da base de variantes; capacidades internas não serializáveis; revalidar antes de construir e publicar.
- [x] Ligar biblioteca/pipeline, CLI, MCP e bancada ao mesmo serviço. Caminhos sem consumidor contratado bloqueiam com motivo; inspeção/captura permanecem disponíveis.
- [x] Seleção exige G9 vigente, avaliação do próprio candidato e decisão humana; promoção legada bloqueia e os gates posteriores de produção permanecem pendentes.
- [x] Provar positivos e revogação, revisão nova, pacote/relatório adulterado, troca de escopo, booleanos, remoção de metadados e bases disfarçadas em fixtures Chromium headless.
- [x] Documentar migração, executar suites focadas, `test:mcp`, gate local e lint; preservar o trabalho anterior e os artefatos dos clientes.

Decisão: IDs públicos resolvem registros em armazenamento configurado pelo servidor. HTTP/MCP não aceitam caminhos, receipts ou diretórios de confiança vindos do body. Não haverá flag `skipG9`, autorização herdada de L0 ou fallback por ausência de metadados. O renderer inicial autorizado é o compilador de mecanismos 2D; renderers antigos não ganham autorização por apresentarem apenas um recibo novo.

## Execução observada — 10/12/2026

- RED inicial: 2 bypasses de presets/fan-out; depois 13 falhas na matriz dos acessos legados.
- Gate G9 final: 30/30 testes, 8 cenários ponta a ponta, Chromium headless 149.0.7827.55. CLI/MCP/API da bancada geram o mesmo pacote. Base e candidato medidos separadamente: 48 obrigações e 240 amostras cada, G4–G8 passando, erro máximo medido de 0 px.
- [Relatório do gate](qa-reports/mechanism-readiness/run-8m5Iec/gate-report.json) e [relatório por cenário](qa-reports/mechanism-readiness/run-8m5Iec/g9-fixture-JZoOQg/g9-report.json). O fixture revoga/substitui sua aprovação ao terminar; esses registros não autorizam um cliente real.
- Compatibilidade direcionada: 42/42 em contratos, contexto/L1/L0 e direção (incluindo os dois fixtures de navegador).
- G4–G8: suíte de 34/34 nesta rodada, seguida de 2/2 verificações focadas após o endurecimento final: base positiva e revogação/reaprovação durante a medição. A matriz completa agora contém também essa nova regressão.
- Fechamento adicional: preset H02 reproduzido em RED e bloqueado; matriz de acessos reexecutada, 21/21.
- MCP: 18/18, workspace sintético isolado. Lint: 533/533 arquivos. 
- Sem captura real, OP-XY, alterações de clientes, commit ou push. Bateria histórica ampla não executada.

## Limites e continuidade

[Uso e migração](docs/workflow/INCREMENTO-6-USO.md). Dados legados continuam legíveis; geração sem G9 muda intencionalmente. Renderers, fan-out, DAGs de geração e promoção antigos sem consumidor contratado ficam indisponíveis com motivo explícito. O painel visual legado não foi redesenhado; o positivo cobre CLI, MCP e API/preview da bancada. G9 não é G10 nem revisão perceptual.

A seguir: operadores do incremento 7 vinculados a mecanismos e hipóteses, migração dos renderers que possam comprovar consumo e avaliação, interface para propostas explícitas e revisão independente dos candidatos. G1–G3 se apoiam nos contratos e lacunas declarados; esta prova sintética não certifica cobertura universal da referência.

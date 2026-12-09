# Incremento 3 — preservação e contexto

Escopo: conservar as capturas por origem no DNA-IR, publicar um L1 imutável e carregar essa mesma revisão na entrada do compilador. A aplicação visual dos mecanismos e os gates de direção artística pertencem aos próximos incrementos.

- [x] Reproduzir a perda no compilador, no L0 e na passagem ao consumidor com regressões locais.
- [x] Adicionar uma extensão versionada opcional, preservando os campos JSON, as lacunas e os leitores legados.
- [x] Gravar L1 por hash, verificar integridade no carregamento e manter a referência obrigatória no L0 de até 2 KB.
- [x] Integrar pipeline, sincronização do Vault, MASTER_SPEC e entrada do compositor com manifesto de recebimento.
- [x] Executar fixture leve em Chromium headless, regressões direcionadas e lint, sem acessar a OP-XY.

Decisões: o L1 será o DNA-IR completo em JSON, com versão e SHA-256 no nome. O arquivo canônico dna-ir.json permanece disponível. O digest fica fora do próprio documento para evitar uma referência circular. Capturas de UI/UX e cinética ficam em namespaces distintos. O manifesto comprova o recebimento do insumo; sua aplicação visual continuará explicitamente não avaliada.

Compatibilidade: documentos antigos continuam legíveis e sem qualificação nova implícita. Revisões L1 antigas permanecem disponíveis para rollback e novas gravações são idempotentes. Arquivos L1 divergentes do hash são rejeitados.

Consumo: `createPipelineRunner(...).run(...)` entrega `compilerContext` carregado do L1 verificado. O compositor aceita `composeAndWriteFromDnaIr({ compilerContext, brandSpec, contentSlots }, outputPath)` e grava `outputPath.inputs.json` com origem, digest, hash do HTML e status de recebimento. O campo `renderingStatus` permanece `not-evaluated`.

Regressão isolada: `npm run test:context`. Nenhuma referência real é necessária para esses testes.

Evidência observada nesta execução: 57/57 testes na bateria direcionada; 11/11 na suíte isolada após o ajuste das observações GSAP de UI/UX. O fixture headless conservou duas origens, um checkpoint de UI/UX e nove cinéticos, com L0 de 1.885 bytes. A remoção de um checkpoint do L1 foi rejeitada pelo digest. O gate cinético passou nos oito cenários locais e 26 checagens. O lint verificou 508 arquivos com `failed: 0`; o último ajuste no fixture também passou em `node --check`.

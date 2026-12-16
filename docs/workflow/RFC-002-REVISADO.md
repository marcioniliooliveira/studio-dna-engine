# RFC-002 revisado — evolução do workflow por mecanismos

Data: 10/12/2026. Estado: proposta documental integrada ao roadmap; funcionalidades futuras não implementadas por esta revisão. Origem: proposta enviada como “Studio DNA Engine v2 — Especificação Funcional e Guia de Implementação Universal”. Esta revisão substitui suas decisões de execução, sem renumerar o produto ou o DNA-IR existente.

Leitura operacional: [roadmap ativo](../../plano-correcao-workflow.md) → [plano detalhado do incremento 5](../../mechanism-fidelity-plan.md). A [especificação global](ESPECIFICACAO_GLOBAL_WORKFLOW.md) conserva os gates G1–G10. O snapshot permanece `experimental`.

## 1. Objetivo e limite da promessa

Transformar referências em experiências próprias com estruturas, tipografia, conteúdo e dinâmica rastreáveis. A unidade de suporte é o mecanismo em seus cenários declarados. Um framework reconhecido, um schema válido ou uma captura de tela não certifica todos os comportamentos de um website.

Risco dominante: um compilador pode gerar um artefato consistente com seus próprios defaults e aprová-lo usando um verificador que repete as mesmas simplificações. O esperado deve vir da fonte e da direção versionadas; o observado, do artefato renderizado por um verificador independente do emissor.

Universalidade significa contratos extensíveis e limites declarados. Suporte comprovado será descrito por adaptador, propriedade, driver, cenário, comparador e erro observado. Shadow fechado, conteúdo inacessível ou renderização opaca podem permanecer `unsupported` ou `unknown`; não viram equivalência por fallback.

## 2. Contratos que permanecem normativos

| Responsabilidade | Implementação existente a preservar | Evolução permitida |
| --- | --- | --- |
| Mecanismos, evidência e derivação | [mechanism-contracts.js](../../icm/_core/mechanism-contracts.js) | Extensões versionadas e compatíveis; manter alvos, raízes, pseudo-elementos, drivers, unidades, bases relativas, estados, relações, checks e qualificação. |
| Captura e DNA-IR | [mechanism-capture.js](../../icm/_core/mechanism-capture.js), [dna-ir-compiler.js](../../src/extractors/dna-ir-compiler.js) | Preservar `mechanismCapture`, `mechanismContracts` e as trilhas/estados existentes; nenhuma projeção de cápsula substitui a evidência completa. |
| L1 imutável e contexto | [compiler-context.js](../../src/pipeline/compiler-context.js) | Consumir os mesmos bytes verificados por digest; L0 permanece um índice para L1, sem autorização por resumo. |
| Direção, conteúdo e revisão humana | [art-direction-contract.js](../../icm/_core/art-direction-contract.js), [mechanism-art-direction.js](../../src/design/mechanism-art-direction.js) | Manter P0, P1 numérico/discreto, destinações, exclusões, escopo e recibo separado; novas políticas devem apontar para a mesma revisão. |
| Compilação e manifesto | [dna-composer.js](../../src/pipeline/dna-composer.js) | Acrescentar prova de consumo e conformidade externa ao insumo; `received` e `renderingStatus: not-evaluated` não são promovidos a pass. |
| Marca e persistência | [design-md-adapter.js](../../src/extractors/design-md-adapter.js), [sqlite-engine.js](../../src/persistence/sqlite-engine.js), [execution-ledger.js](../../src/orchestration/execution-ledger.js) | Reutilizar adaptadores e armazenamento antes de criar pacotes, bancos ou autoridades concorrentes. |

Leitores legados continuam aceitos nos caminhos de inspeção/reprodução existentes. Ausência de evidência moderna não autoriza certificação por mecanismo. Schemas estritos não receberão campos novos sem versão, validação, testes de round trip e plano de migração. Os novos relatórios propostos ficam em artefatos separados.

## 3. Fluxo de referência, decisão e prova

1. Registrar briefing e identidade do projeto; admitir a referência com evidência íntegra, mesmo quando parcial.
2. Descobrir e observar mecanismos nos cenários necessários, preservando a captura original.
3. Compilar DNA-IR/L1 e conferir integridade e qualificação para o uso pretendido — G1/G2.
4. Definir destino, conteúdo, P0/P1 e destinações; obter a aprovação humana exata — G3.
5. Compilar uma base com valores P1 explícitos e executar consumo/conformidade — G4–G8, incremento 5.
6. Exigir prontidão atual antes dos operadores de variantes — G9, integração de autoridade no incremento 6.
7. Propor variantes com hipótese de valor; verificar cada candidato e submetê-lo à avaliação perceptual/humana aplicável — G10, incremento 7.

A admissão atômica valida integridade, versão e arquivos requeridos pelo perfil de captura, não um número universal de cinco arquivos. Um pacote parcial íntegro pode ser armazenado como evidência; seu uso dependente continua bloqueado. Uma ingestão falha gera diagnóstico separado, sem promover diretório incompleto a referência qualificada.

## 4. Marca como contrato executável

Adotar projeções verificáveis de `DESIGN.md`, tokens e política de marca, derivadas da direção e dos artefatos do cliente. Evitar duplicidade de autoridade com `DNA.md`, `brand-spec.json` e o contrato por mecanismo; divergências são bloqueios, não precedências silenciosas.

- Cada política informa origem, escopo, revisão, papéis aplicáveis e consumidor. Cores, raios, medidas, contraste e fontes são decisões do projeto.
- Razões de escala, contraste de peso, orçamento de acento e área de superfície podem ser P0/P1 aprovados. Os números de exemplo do RFC original não se tornam defaults globais.
- O gate considera valores resolvidos e usos autorizados, incluindo cálculos responsivos, composições de cor e estados. Um literal de código não é automaticamente drift; um token válido aplicado ao papel errado também pode violar a marca.
- Temas e preferências são cenários quando aplicáveis. A ausência de um tema que o projeto não oferece não exige fabricar uma direção adicional.
- Dimensões DTCG são objetos com `value` e `unit`; CSS é uma saída compilada. Validar aliases, ciclos e resolução conforme o formato adotado. Referência: [DTCG 2025.10, dimension](https://www.designtokens.org/tr/2025.10/format/#dimension).
- Licença de fonte deve ter origem e situação explícitas. Não pertencer a um catálogo aberto não autoriza troca automática. Substituição, recomposição de linhas e alteração de conteúdo exigem decisão compatível com a revisão humana.

A CLI de marca é uma integração do incremento 6. O incremento 5 verifica os papéis já definidos; não depende de introduzir toda essa interface primeiro.

## 5. Ingestão em observações complementares

Os quatro passes originais tornam-se observações que podem retornar à descoberta. Eles não formam uma sequência destrutiva.

| Observação | Decisão corrigida |
| --- | --- |
| Estrutura e estados | Inventariar elementos ocultos, máscaras, wrappers e conteúdos condicionais. Simplificar apenas uma projeção derivada, preservando IDs de origem e demonstrando equivalência de relações, recorte, camada, acesso e eventos. |
| Estilos, tipografia e superfícies | Coletar por papel e estado; manter cores originais além da conversão. Clusterizar como hipótese com erro declarado, sem fundir cores funcionais automaticamente. Registrar faces usadas por nó, métricas, eixos variáveis, idioma e linhas. |
| Dinâmica | Identificar os drivers e suas coordenadas. Combinar eventos e sondas adaptativas nos inícios/fins, pausas, retomadas, saltos, reversões e fronteiras responsivas. Preservar amostras originais e erro residual, mesmo quando há uma curva candidata. |
| Mídia e renderização opaca | Registrar identidade, disponibilidade, enquadramento, camadas, carga e estados. Usar hooks observacionais sem criar um contexto gráfico concorrente. A falta de acesso vira lacuna; um template alternativo é uma substituição proposta, nunca uma captura equivalente. |

Não detectar movimento em uma sessão qualifica apenas aquele cenário. `static` exige evidência do domínio aplicável. Checkpoints uniformes podem iniciar a sondagem; quantidade fixa não prova cobertura.

Breakpoints, altura, hover, toque, teclado e preferências vêm do contrato e das condições descobertas. Usar vizinhanças das fronteiras relevantes, inclusive b−1/b/b+1 quando aplicável, em vez de declarar suporte com apenas dois tamanhos.

Um pool com uma instância de browser e páginas limitadas pode reduzir custo; Chromium mantém subprocessos próprios. Contextos de clientes e sessões autenticadas permanecem isolados. Falha, timeout e reciclagem são observáveis. Regras de bloqueio de rede são registradas e não podem remover mecanismos relevantes sem declarar a diferença. Login ou desafio que exige pessoa usa intervenção humana; CDP não significa bypass automático.

## 6. Cápsulas e coordenação de drivers

Uma cápsula é uma projeção compilável ligada ao L1, à direção e à capacidade de um emissor. Mantém mapa de origem e lista de propriedades suportadas/pendentes. Não se reduz a duas bounding boxes, número de colunas e pares `from/to`.

O coordenador de runtime organiza canais por `driverId`, alvo de origem, eixo, unidade, intervalo e cenário. Scroll raiz, scroll interno, tempo, ponteiro, teclado, gesto, estado e dados podem coexistir. Progresso normalizado é uma coordenada derivada, não a identidade do driver. A política de resize, interrupção e retomada pertence ao mecanismo.

CSS, WAAPI, GSAP/Lenis e outros emissores só substituem uns aos outros quando os mesmos comparadores demonstram equivalência. Não há migração obrigatória para scroll-driven CSS, Web Components, Astro e React simultaneamente. Começar pelo caminho HTML existente e por capacidades delimitadas.

Para canvas/WebGL, preservar observáveis acessíveis, configurações e proveniência permitidas. Não prometer decompilação geral de shaders. Trocar a cena por um arquétipo exige `replace`/`adapt`, justificativa, aprovação e avaliação do destino; uma cena visualmente simples não pode receber a qualificação da original.

## 7. Conteúdo, compatibilidade e variantes

O contrato de conteúdo existente governa papéis, cardinalidade, disponibilidade, escopo e reutilização. Orçamentos de caracteres são sinais auxiliares; a verificação observa texto real, idioma, linhas, layout e relações semânticas. Ellipsis, redução de fonte e reflow precisam ser permitidos para o papel. Não ocultar conteúdo obrigatório para obter um pass geométrico.

O solver separa restrições obrigatórias de rankings de oportunidade. P0 não pode ser compensado por pontos em outro eixo. Pesos, categorias de densidade e limiares de score precisam de calibração; não são provas de qualidade.

Adaptações de grid, easing, mídia, densidade ou fallback de performance produzem propostas com mecanismo afetado, hipótese, risco, dependências e checks. Não ajustar silenciosamente todos os capítulos à mesma curva ou densidade. Taxonomia de domínio ajuda a busca; não proíbe uma composição híbrida justificada.

Variantes são uma lista explícita de propostas do contrato atual. A/B/C podem ser nomes de apresentação, sem obrigar três receitas ou a troca arbitrária de duas seções. Novos mecanismos requerem novos contratos/adaptadores; o catálogo fechado protege referências e campos conhecidos, mas deve expor uma rota de extensão com revisão.

Saída estruturada restringe sintaxe e referências; escolhas semanticamente ruins continuam possíveis. Toda proposta passa pela autorização, pelo solver e pela verificação do artefato.

## 8. Verificação e aprovação humana

As três camadas de custo do RFC não substituem os gates G1–G10:

| Camada de execução | Responsabilidades | Limite |
| --- | --- | --- |
| Estática/contratual | Integridade, revisão humana, referências, políticas e consumo declarado; pré-condições de G1–G4. | Não demonstra renderização, fonte usada, trajetória ou experiência. |
| Navegador | Observadores independentes para G5–G8, conteúdo real e casos adversariais. | Certifica somente os mecanismos/cenários medidos; presença de seletor não basta. |
| Perceptual/humana | Julgamento exigido pelo contrato e avaliação de valor de G10. | Nota do modelo não substitui restrição determinística nem aprovação humana. |

Permanece o recibo existente por `clientScope`, `revision`, `l1Digest`, `briefHash` e `contentHash`. O documento de direção continua `pending`; o recibo é separado. Alterar evidência, conteúdo, exclusão ou regra cria outra revisão. Escolher um valor P1 já autorizado não exige nova aprovação por si só, mas exige nova avaliação do artefato e dependências. Hash não autentica uma pessoa contra escritores com acesso ao armazenamento local confiável.

Um check manual/perceptual obrigatório sem avaliação mantém a passagem bloqueada. Uma exclusão revisada delimita o escopo; não converte o mecanismo excluído em conformidade. Corrigir P0 ou alargar tolerância depois de uma falha exige nova revisão, sem reaproveitar o pass anterior.

O crítico recebe renderizações comparáveis e intenção sanitizada, sem código nem justificativa do builder. O planejador emite patch sobre campos autorizados, com revisão-base, limites por operação e pré-condições. Mudanças de conteúdo/direção seguem o ciclo de aprovação. Patches geram novo artefato; o relatório anterior não é editado para parecer atual.

Rollback conserva blobs anteriores e manifesto, valida conflitos e recupera falhas de escrita. Hashes identificam os bytes; não garantem sozinhos transação multi-arquivo. Um ponteiro de publicação pode ser trocado atomicamente após verificar a nova versão. Oscilação pequena de nota perceptual não dispara rollback automático; P0, regressões medidas e critérios editoriais definidos governam a decisão.

## 9. Evidência, contexto e aprendizado

Reutilizar SQLite e ledger existentes. Um CAS de insumos/artefatos será aditivo, com política de retenção, integridade, escopo e coleta de lixo; não é requisito para iniciar G4–G8. O stage 05 mantém screenshots efêmeros. Persistência de evidência visual exigiria revisão específica dessa política, sem usar outro formato de imagem para contorná-la.

Arquivos brutos e referências em `copias/` permanecem imutáveis. Preservar os assets necessários à reprodução conforme disponibilidade e permissões; não eliminar mídia da evidência por uma proibição global de extensões. Distribuir uma referência e armazená-la como evidência são decisões distintas.

L0 e retornos MCP apontam para relatórios versionados completos, com paginação/consulta por mecanismo. Um teto de tokens não pode apagar um bloqueio ou truncar silenciosamente a evidência. O ledger registra estado de execução; não substitui ICM, políticas de agentes, invariantes de cliente ou documentos de decisão.

`learn-failure` passa a propor caso mínimo, classificação de causa, escopo e regra candidata. Exigir exemplos positivos e negativos, teste de transferência, revisão e capacidade de reverter a regra. Uma preferência de cliente não vira proibição universal. Após falhas repetidas, preservar rastros e solicitar diagnóstico dirigido; reinício de contexto não apaga evidência nem decisões.

## 10. Integração incremental e decisões adiadas

| Entrega | Quando | Critério de entrada/saída |
| --- | --- | --- |
| Contratos, descoberta, L1 e direção | Incrementos 1–4 existentes | Preservar compatibilidade e testes; estado observado não implica conformidade visual. |
| Consumo, base e comparadores; primeiros casos adversariais | Incremento 5 | [Plano executável de implementação](../../mechanism-fidelity-plan.md); positivos e mutações negativas no artefato real. |
| Autoridade única, CLI/MCP e projeções de marca | Incremento 6 | G9 confere recibos/digests em todos os acessos; nenhum caller pode declarar aprovação por booleano. |
| Solver de propostas, patches e comparação de valor | Incremento 7 | Variações dentro de P0/P1, dependências explícitas, G10 e escolha humana quando requerida. |
| Generalização e revisão das diretivas | Incremento 8 | Matriz heterogênea de mecanismos, um caso real delimitado e outra família; capacidades e limites publicados. |
| Pool, CAS e índices FTS/espaciais adicionais | Conforme gargalo medido | Benchmark contra implementação existente; isolamento, rollback e custo de manutenção justificados. |
| Monorepo `packages/*`, múltiplas stacks e novo ledger global | Adiados | Só após demonstrar uma necessidade que a evolução local não atende. |

Metas de latência, RAM, precisão e custo são benchmarks a medir com hardware, carga, ambiente, amostras e percentis registrados. Não são garantias de 500 ms, 3–8 s, 1,2 GB ou suporte universal.

## 11. Critérios de aceite desta direção de evolução

- Evidência → L1 → direção → consumidor → alvo → comparador é rastreável, com erro localizado e cobertura declarada.
- Fonte, contrato de destino e implementação são distintos; diferenças deliberadas têm decisão revisada e critérios próprios.
- Aprovação humana e verificação técnica são autoridades complementares, sem concessão automática entre elas.
- Nenhuma propriedade obrigatória perdida pode virar pass por presença de token, seletor ou screenshot final.
- Critérios e operadores permanecem globais; valores, conteúdo e identidade artística permanecem por projeto.
- A implementação avança pelos incrementos atuais, com testes negativos antes de mudanças de comportamento e sem promover o snapshot além do que as evidências sustentam.

## 12. Correções em relação ao RFC recebido

| Proposta original | Revisão |
| --- | --- |
| DNA-IR v2 como substituto simplificado | Contratos existentes preservados; cápsula é projeção rastreável. |
| Prune/collapse antes da observação | Inventário integral e simplificação derivada com prova. |
| 21 amostras e ausência de variação = estático | Amostragem por driver, estados e erro; ausência qualificada por cenário. |
| Progresso único e arquétipo GPU automático | Coordenação multicanal e substituição explícita aprovada. |
| Fonte aproximada por string, microtipografia/clamp automáticos | Decisões de papéis/conteúdo com medição e aprovação. |
| Solver uniformiza densidade/easing, receitas A/B/C | Conflitos, propostas justificadas e quantidade explícita de variantes. |
| AST/APCA/PBT garantem anti-mediana | G4–G8 verificam mecanismos; G10 avalia valor e direção. |
| Hashes garantem rollback | Conteúdos anteriores, pré-condições e recuperação transacional. |
| `.agents/STATE.json` substitui políticas e ICM | Ledger de execução com projeções; governança preservada. |
| Toda falha estética vira regra global | Regra candidata escopada, testada e revisável. |
| Seis waves reiniciando schemas e módulos | Incorporação nos incrementos 5–8, reutilizando 1–4. |

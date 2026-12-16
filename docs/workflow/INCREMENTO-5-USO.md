# Incremento 5 — compilação e verificação da base

Estado: experimental. O caminho HTML/CSS 2D entrega um pacote compilado, observações em Chromium headless e resultados G4–G8. A avaliação vale para o artefato, os requisitos e os pontos medidos identificados no relatório. Não promove um cliente nem autoriza uma rodada de variantes.

## Executar sem referência externa

```powershell
npm run test:fidelity
npm run gate:fidelity
```

`test:fidelity` executa contratos/proveniência, positivos pelo compositor e a matriz F01–F12. `gate:fidelity` cria um fixture isolado em `qa-reports/mechanism-fidelity/run-*`, compila a base e grava o relatório por cenário. Não acessa Vault, OP-XY, Elyse nem serviços externos. Usa uma fonte local Arial ou DejaVu Sans, copiada para o contexto isolado e identificada por digest; nenhuma fonte proprietária é distribuída pelo repositório. Se não encontrar uma fonte suportada, interrompe com a lacuna explícita.

O fixture simula uma aprovação humana apenas para seu próprio escopo e armazenamento temporário. O request reproduzível fica em `verification-request.json`. Para verificar novamente os mesmos bytes em outro processo:

```powershell
npm run verify:base -- --request "qa-reports/mechanism-fidelity/run-<id>/verification-request.json"
```

Sem `--build`, a CLI não recompila nem corrige o artefato. Qualquer falha obrigatória resulta em código de saída não zero. Os relatórios são históricos e imutáveis; uma nova avaliação cria outro registro quando suas observações ou medidas de execução diferem.

## Usar uma direção real já revisada

A direção continua usando `MechanismArtDirectionSchema` e o recibo existente do armazenamento confiável. A implementação adiciona dois descritores dentro do briefing, que já participa do hash da revisão:

- `brief.baseProgram`: árvore de nós com pai/ordem, tags suportadas, estilos, pseudos, regras responsivas, slots, recursos locais e bindings por regra. Consumidores: `structure`, `style`, `attribute`, `time`, `scroll`, `states`.
- `brief.baseVerification`: cenários, passos/ações e probes. Cada amostra aponta para um valor da regra aprovada por JSON Pointer. IDs de cenário vêm do L1; nenhum esperado é calculado a partir do destino renderizado.

Os formatos são estritos e versionados em [mechanism-fidelity.js](../../icm/_core/mechanism-fidelity.js). O [fixture completo](../../test/fixtures/mechanism-fidelity.js) demonstra os formatos, conteúdo próprio, três estados, texto com acentos, valor P1 explícito e ações de ida/volta. É um exemplo de mecanismos, sem valores estéticos globais para clientes.

**Adicionar ou alterar esses descritores muda o briefing e exige uma nova revisão humana.** Um recibo de uma revisão anterior não é reaproveitado. Após G9, escolher outro valor P1 dentro de uma faixa já aprovada conserva o recibo, mas gera outra proposta/pacote que exige avaliação própria. A recuperação pré-G9 fixa uma única proposta de base por revisão. Não há campo `approved: true` que substitua o recibo.

Request de uma base real:

```json
{
  "contextRoot": "C:/workspace/contexto-isolado",
  "l1Ref": { "...": "referência exata retornada por writeDnaIrL1" },
  "directionPath": "C:/workspace/contexto-isolado/directions/revisao.json",
  "dataDir": "C:/workspace/armazenamento-confiavel-de-aprovacoes",
  "proposal": { "id": "base", "hypothesis": "Recuperar a direção aprovada", "values": {} },
  "artifactDir": "C:/workspace/base-revisao-nova",
  "reportDir": "C:/workspace/avaliacoes"
}
```

O exemplo é um molde: `l1Ref` deve ser o objeto completo real e `values` deve conter cada P1 com valor e unidade. A CLI nunca cria aprovação para esse request.

```powershell
npm run verify:base -- --request request.json --build
```

`--build` usa `buildRecoveryBase`, que concede contexto interno ao compositor a partir do L1 e da aprovação vigente. Recursos devem estar dentro do contexto isolado, disponíveis e com digest aprovado. Escrever conteúdo diferente em um pacote existente é bloqueado; use uma nova pasta para outra realização. Chamadas diretas ao compositor e renderers legados sem consumidor contratado agora bloqueiam; veja a [migração G9](INCREMENTO-6-USO.md).

## O que os gates verificam

| Gate | Evidência e bloqueio |
| --- | --- |
| G4 | L1, revisão, escopo, recibo, proposta e pacote; regra → consumidor → alvo; identidade do host/pseudo e consumidor ausente/ambíguo. `received` permanece recebimento. |
| G5 | Contenção, ordem, máscaras, sobreposição/camadas em interseções observáveis, cardinalidade, texto completo, identidade/duplicação de assets e slots sem alias. |
| G6 | Face efetivamente usada via CDP, fonte local versionada, tamanho, leading, tracking e métricas/linhas contratadas. `fonts.ready` sozinho não aprova a tipografia. |
| G7 | Fases de texto, componente e mídia; stagger; width com base percentual; keyframes e quantidade de trilhas host/`::before`/`::after`; trilho interno/raiz com pausas, retomadas, ida/volta, isolamento e resize; conteúdo e atributos em cada clique. |
| G8 | Ambiente, foco/teclado, movimento reduzido sem reparo pelo observador, cleanup de animações, recursos, console/rede e contraste APCA em superfícies opacas suportadas. |

O relógio de animação é congelado por CDP antes da navegação. Nos cenários normais, o observador posiciona `Animation.currentTime` nos marcos aprovados; no cenário de movimento reduzido, não força o resultado final. Scroll, clique, teclado e resize ocorrem no DOM real. Não há injeção de HTML/CSS corretivo nem leitura de valores do runtime do builder como prova.

Unidades de observação ficam separadas das unidades do contrato composto: contagem, keyframes, booleano, texto, px, %, linhas e Lc não são misturados. Tolerâncias numéricas vêm dos checks do L1; o limite de 1 px pertence aos trilhos do fixture, não a todos os websites. O percentual conserva a base de dimensão, incluindo conteúdo versus bordas/padding. O relatório mostra erro por ponto, primeiro desvio e máximo por unidade.

## Artefatos e invalidação

O pacote contém `index.html`, `base.css`, `base.js`, recursos, `index.html.inputs.json`, `verification-plan.json`, `mechanism-consumption.json` e `artifact-manifest.json`. O manifesto identifica arquivos e compilador. O servidor de avaliação entrega apenas os bytes desse pacote; dependências externas não versionadas bloqueiam a execução.

Cada avaliação grava `mechanism-observations.json`, `mechanism-fidelity.json`, `mechanism-fidelity.md`, plano selado e `verification-brief.md`. A CLI também usa o compilador L0 existente para gerar `ingestion-brief.md`, conservando L1 e ponteiro/digest da avaliação dentro do orçamento de contexto. Se o orçamento não comportar os vínculos obrigatórios, interrompe; não os trunca.

`coverage.mechanisms` decompõe cada mecanismo em qualificação do contrato, consumo do compilador, aplicação do alvo no DOM e amostras reproduzidas, com cenários, contagens e IDs de falha. Esses estados são derivados dos resultados G4–G8 do mesmo artefato e da mesma direção. `sampledReplay: pass` significa somente que as amostras declaradas passaram; `continuousReplay` permanece `not-evaluated` até uma qualificação específica da trajetória contínua. Um consumidor registrado não substitui a prova de aplicação nem a comparação de amostras.

`readCurrentFidelity` revalida a avaliação antes de incluí-la no L0: relatório/observações, pacote, L1, proposta, direção, recibo e identidade do avaliador. Alterar HTML, CSS, JS, fonte, asset ou entrada invalida o resultado. O verificador repete a checagem de integridade após o navegador para detectar alterações concorrentes. Um pacote cuja identidade não pôde ser comprovada é reportado com digest nulo.

## Limites e próximo incremento

- Este incremento não classifica automaticamente capturas em um programa completo. A árvore e os bindings devem representar as decisões derivadas do L1 e entrar na revisão humana. Não existe fallback para um template genérico nesse caminho.
- O consumidor inicial aceita HTML/CSS 2D, tracks temporais nativos de um ciclo finito, interpolação de trilhos e estados declarativos de botão. Campos temporais ainda não implementados, como repetições, não são descartados: interrompem a compilação. Shadow roots, frames, canvas/WebGL, áudio, vídeo dinâmico e verificadores subjetivos obrigatórios ficam sem suporte ou bloqueados, conforme o contrato. Isso não equivale a ausência desses mecanismos na referência.
- Fontes de plataforma não versionadas e contraste com composição translúcida/imagens sem observador adequado geram evidência insuficiente. Camadas sem interseção visível ou hit test observável também não recebem aprovação inferida.
- O teste gerado usa seed reproduzível para conteúdo/estados e checkpoint do trilho; a redução encontra o menor deslocamento inteiro que ainda viola o limite no caso adversarial. Não é uma exploração exaustiva do domínio.
- Duração e RSS amostrado do processo Node são registrados. Memória agregada do Chromium não foi medida; não se afirma um teto universal de custo.
- A separação builder/observer é de módulos e fontes de evidência. Não substitui revisão humana ou perceptual independente de um release.
- G9 comum, CLI, MCP e API da bancada estão no [incremento 6](INCREMENTO-6-USO.md). Operadores mais amplos, painel visual novo e gates posteriores continuam no roadmap. Nenhuma referência real foi recapturada para esta implementação.

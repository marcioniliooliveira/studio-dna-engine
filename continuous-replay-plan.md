# Refinamento — replay contínuo qualificado da Elyse

Escopo autorizado: engine e fixtures leves em Chromium headless; Elyse publicada como única referência real. Preservar `copias/`, contratos legados, gates e aprovações. Sem OP-XY, variantes ou aprovação automática.

Falha decisiva: endpoints corretos podem esconder easing errado, callback sem efeito, amostras ausentes ou estado irreversível. Curvas observadas não equivalem à recuperação universal de closures.

## Plano anterior à implementação

1. Regressões RED: perda de amostra, duplicata de trilha, easing linear substituído, efeito de callback omitido, curva não determinística e dados adulterados.
2. Contrato aditivo para trajetórias qualificadas: origem/ambiente, driver, identidade do produtor/callback, saídas declaradas, unidades/tolerâncias, knots, holdouts, curvas de easing e lacunas. Guardar em `mechanismCapture.runtimeObservations`, sem mudar o schema legado ou emitir autoridade.
3. Adaptador GSAP limitado à fonte: medir produtores vivos, efeitos em DOM/CSS e curvas reais. Replay nunca executa fontes de funções. Callbacks permanecem qualificados apenas para as saídas e o domínio medidos; outros efeitos/closures continuam desconhecidos.
4. Compilar um artefato de prova a partir de projeção determinística dos alvos capturados, com CSP sem scripts da referência. Reproduzir valores intermediários e relógio/scroll com interpolação declarativa; falhar se unidades/templates/driver não forem suportados.
5. Verificador independente compara observações da fonte não usadas como knots com DOM do replay na ida, volta e pausa. Persistir DNA-IR/L1, artefato, relatório por mecanismo, digests e L0 com limitações. Isso não substitui a base G4–G8, G9 ou aprovação humana de destino.
6. Validar na Elyse o hero, máscara por callback e revelação tipográfica por easing, conforme descoberta atual; publicar falhas reais e cobertura restante. Rodar gates locais pertinentes e lint.

## Critérios

- Tolerâncias explícitas por saída: translação até 1 px; escala/opacidade e paradas de máscara com limites próprios, sem aplicar 1 px a componentes de rotação/escala.
- Knots e holdouts distintos; curvas com mudanças dentro do intervalo devem ser comparadas, não apenas endpoints.
- Fonte ausente, ligação ambígua, saída estática quando deveria variar, cardinalidade incorreta, não determinismo, amostra removida e trilha duplicada falham.
- Aprovações reais permanecem intocadas; evidência nova é observação para revisão futura.

## Implementação e evidência — 11/12/2026

- O modelo controla `ScrollTrigger.onUpdate`, timelines GSAP e timelines criadas por `ScrollTrigger.onEnter`; o callback original é executado apenas na sessão descartável de captura. O replay roda apenas a representação declarativa amostrada.
- A captura usa 129 knots iniciais, 128 holdouts por direção e três amostras de pausa. Holdouts divergentes entram como knots adaptativos, até quatro rodadas e 1.025 pontos.
- Easing é invocada no runtime de origem e qualificada em 129 pontos mais 128 posições fracionárias repetidas. A fonte e a closure não são usadas para executar o replay.
- `alpha-gradient` converte gradientes lineares suportados em um perfil de alfa com 257 amostras. Stops CSS duplicados/decrescentes são normalizados segundo a regra do navegador para posições não decrescentes.
- O gate salva cada evidência em `mechanismCapture.runtimeObservations.continuousReplay`, grava L1 endereçado por digest e inclui os caminhos L1 no brief L0. A execução não cria G9/G10, direção nova, aprovação ou variantes.

### Resultado observado

O perfil da Elyse publicada passou em Chromium headless 149.0.7827.55 no viewport 1200×800, com quatro mecanismos: callback de scroll da hero, reveal de título iniciado por `onEnter` (três linhas do título e cinco da descrição) e os dois callbacks de máscara. Cada mecanismo reteve DNA-IR/L1 e passou 259 holdouts (128 ida, 128 volta, três pausas). Erros máximos: hero 0,001; texto 0,4713 px; máscaras 0 na métrica de alfa normalizada. Hero, reveal e máscara adicionaram knots adaptativos; o reveal terminou com 132 knots e as máscaras com 242.

Artefato: [relatório da rodada Elyse](C:/Users/wd/Documents/playwright-scraper/qa-reports/continuous-replay/elyse/run-6BlWQu/continuous-replay-report.json). L0 e quatro L1 estão junto dele. O relatório delimita o escopo a esses mecanismos e a um único breakpoint desktop; callbacks/closures fora das saídas medidas, scroll nativo, outros estados/breakpoints, cores RGB e gradientes radiais/cônicos continuam sem verificação.

### Descoberta genérica de superfícies

A captura compartilhada agora registra, por nó e pseudo-elemento, fundos, `backdrop-filter` (incluindo o alias WebKit), bordas, raio, sombra, blend mode e isolamento. Superfícies candidatas recebem sinais observados para blur, transparência, imagem de fundo, cantos, sombra e blend; checkpoints comparam esses campos em `surface.*`. O formato é aditivo e independente de nomes de classes ou de padrões da Elyse. A regressão Chromium cobre valores padrão/prefixados, pseudo-elemento, fundo translúcido e alteração de blur entre estados; execução observada: `test/e2e/mechanism-discovery.test.js` junto dos contratos DNA-IR.

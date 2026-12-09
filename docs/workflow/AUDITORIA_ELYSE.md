# Auditoria forense da Elyse e da Casa da Encosta

> Documento histórico da auditoria de 08/12/2026. Os anexos de execução citados permanecem no workspace de origem e não acompanham este snapshot. Código e números de linha podem ter evoluído. O estado atual e a sequência de implementação estão no [roadmap ativo](../../plano-correcao-workflow.md).

Data da auditoria · 8 de dezembro de 2026. Referência publicada · https://elyse-residence-dev.webflow.io/. Artefato de destino · revisão 3118c93049622d3f da Casa da Encosta.

## Parecer

**Observed.** A recuperação anterior preservou controles funcionais e adicionou versões simplificadas de alguns mecanismos. As principais relações entre tipografia, mídia, palco, progresso e tempo continuam sem equivalente nos HTMLs. A declaração anterior de cobertura dos 25 fatores superestimou a recuperação ao usar presença de seletores como prova.

**Observed.** O caminho de composição usa receitas próprias. A evidência numérica do hero foi reduzida a três campos. Para os outros mecanismos, a revisão anexou notas e seletores, e o renderer construiu comportamentos autorais. A causa combina perda na extração, contexto insuficiente, substituições de composição e critérios de QA que medem um contrato mais estreito.

**Inferred.** A fuga para composições comuns decorre da redução progressiva dos graus de liberdade e dos papéis de informação. A auditoria demonstra essa redução neste par de páginas. A classificação de uma mediana estética de mercado exigiria outra base comparativa.

## Escopo e força da evidência

- Os scripts inline consultados agora têm o mesmo SHA-256 da captura publicada anterior. As URLs de CSS também coincidem. A última resposta HTTP teve status 200. Verificação de atualidade (anexo histórico local: `fonte-atualidade.json`; não versionado)
- Chromium 149.0.7827.55. Inventário da Elyse em 1440 × 900, 1024 × 800, 768 × 900, 390 × 680 e 320 × 640. Houve amostra adicional com movimento reduzido em 390 × 680. Os dois destinos têm medições desktop/mobile e movimento reduzido em 320 × 640. Inventário (anexo histórico local: `parametros-chromium.json`; não versionado)
- Os mecanismos foram revisitados em novas páginas com assets reais, amostras de entrada, scroll na ida/volta, gradientes computados nos contêineres, três entidades do modal e hover do FAQ. Uma tentativa inicial do modal desktop encontrou o cabeçalho fora da viewport. A repetição começou pelo topo e abriu as três entidades. Probes detalhados (anexo histórico local: `mecanismos-detalhados.json`; não versionado) · Modal e FAQ repetidos (anexo histórico local: `modal-desktop-e-faq.json`; não versionado)
- O inventário contém 40 contratos agrupados manualmente por mecanismo. São 24 ausentes, 12 substituídos, 3 parciais e 1 equivalente funcional. Essa contagem tem outra granularidade que a matriz anterior de 25 fatores. Uma ausência informa a diferença observada. O valor de preservá-la depende do briefing.
- A execução é de auditoria. Os arquivos do projeto, contratos aprovados e HTMLs foram lidos. Os relatórios desta auditoria foram gravados nesta pasta externa ao repositório.

## Referência parametrizada

### Tipografia e estrutura

| Papel | Elyse desktop | Elyse mobile | Casa atual |
| --- | --- | --- | --- |
| Título principal | Fragment Serif, 324/324 px, peso 300 | 124,8/147,264 px | Bricolage, 70,38 ou 53,55 px no desktop, 39,95 px no mobile, peso 690 |
| Título de projetos | Fragment Serif, 90/106,2 px, tracking -2,7 px | Fragment Glare itálica, 33,28/40,9344 px | Bricolage, sem troca de família ou estilo |
| Título editorial de abertura | Fragment Glare itálica, 57/67,26 px | 33,28/40,9344 px | Uma hierarquia de h2 com a mesma família do corpo |
| Amenidades | Fragment Serif, 57/67,26 px | Fragment Glare itálica, 29,12/35,8176 px | Três títulos estáticos no fluxo |

A referência possui oito seções principais, cinco contadores, três entidades de projeto, seis vistas por entidade, quatro perguntas e dois planos de mídia simultâneos nos capítulos. O inventário também traz geometria, enquadramentos, controles e papéis de texto de cada viewport. A identidade tipográfica pode ser original da Casa e ainda preservar contrastes entre papéis, proporções, curvas e mudanças de estilo. Atlas (anexo histórico local: `ATLAS_PARAMETRICO.json`; não versionado)

### Abertura e revelações

- Hero · cinco caracteres com máscara individual. A translação vai de 100% a 0%. Cada letra dura 2 s, o passo é 0,1 s e a entrada começa em 0,8 s. As palavras auxiliares começam em 1,6 s, a descrição em 2 s, navegação/indicador em 2,8 s e a linha em 4 s. O renderer atual possui uma revelação única do título inteiro por recorte. Declaração numerada (anexo histórico local: `scripts-publicados-anotados.txt`; não versionado)
- Hero no scroll · p=clamp(scrollY/alturaDoHero,0,1). Mídia yPercent=30p e scale=1+0,1p. Título yPercent=-50p e alpha=1-p. Conteúdo yPercent=-30p e alpha=1-1,5p. No checkpoint 0,85, o título desktop da fonte moveu -137,7 px com alpha 0,15. O destino moveu -34 px e manteve alpha 1.
- IX3 · oito definições publicadas de interação e oito timelines. Foram extraídos targets, relações, início/fim, breakpoints e propriedades. A entrada elementar usa y=6rem e alpha=0 em 1 s. O reveal de título usa linhas e máscaras com stagger de 0,1 s. O grupo usa yPercent=50 e stagger de 0,2 s. As cortinas mudam height de 101% a 0% em 2 s. Configuração IX3 extraída por AST (anexo histórico local: `webflow-ix3.json`; não versionado)
- Parallax editorial · onze instâncias foram observadas, incluindo clones do carrossel. Aplicam yPercent=15 e scale=1,05 entre top 45% e bottom top, scrub=1. Instâncias de biblioteca e contratos semânticos têm granularidades diferentes. A contagem de drivers, isoladamente, não mede fidelidade.

### Galerias, palco sticky e estados

- Projetos · loop, foco central, perPage=1, speed=1000 ms, gap=14rem. Até 480 px, gap=1,5rem e arraste habilitado. Títulos entram por linhas em 0,8 s e texto em 0,6 s. A saída dura 0,4 s. A versão atual muda o atributo hidden de painéis sem movimento do trilho.
- Amenidades · anim-track tem 350vh e o palco é sticky. O topo é 0 no desktop e -5rem nas menores larguras. Há três imagens grandes, três menores e três capítulos sobrepostos. Na Casa, há três linhas de texto e imagem em fluxo normal.
- Máscara grande · 30 faixas horizontais de 100/30%. Cada faixa abre em 0,5 s, com início i×0,015 s. A timeline dura 0,935 s, dirigida por scroll com scrub=1. O gradiente é aplicado ao contêiner por --mask-gradient. O sampler anterior procurava a propriedade nos elementos img e também descartava arrays de progresso que não eram Element.
- A máscara foi observada nos estados 0, 0,5 e 1 na ida/volta. No desktop, as duas faixas de transição de scroll foram 5841–6291 e 6741–7191 px. No mobile, 6849–7189 e 7529–7869 px. As imagens menores passaram de inset(100% 0% 0%) para inset(0%). Esses limites são amostras de layout dessas sessões. Probes e gradientes computados (anexo histórico local: `mecanismos-detalhados.json`; não versionado)
- Texto de amenidades · linhas anteriores saem para -100%, o painel é escondido, o próximo painel é exposto e suas linhas entram de 100%. Títulos e textos usam stagger e durações distintos. A barra de progresso muda de height para width conforme o breakpoint e usa scrub=0,8.
- O cabeçalho tem estado ao sair do topo, se recolhe no palco de amenidades e retorna na ida/volta. O menu até 479 px bloqueia a página ao abrir. Esses ciclos foram reduzidos a uma barra estática nos HTMLs.

### Modal, FAQ, formulário e rodapé

- Modal · as três entidades publicadas foram abertas. Cada uma tem seis vistas e metadados próprios. O desktop organiza camadas que entram lateralmente. O mobile entra pelo topo. O título usa linhas com yPercent=110, duração 0,9 s e delay de 1 s. Descrição, botão e metadados seguem uma sequência própria. Estados das três entidades (anexo histórico local: `modal-desktop-e-faq.json`; não versionado)
- Imagem do modal · o fundo desktop troca com máscara de 30 faixas, duração por faixa de 0,8 s e defasagem de 0,01 s. A duração total é 1,09 s. O fundo principal é display:none no mobile. Nesse recorte, a galeria de miniaturas vira a imagem principal, com arraste e dimensões maiores.
- FAQ · hover desktop confirmado em 0→1→0 de opacidade e 24→0→24 px na translação lateral. No mobile, o primeiro item inicia expandido e o clique/teclado muda a altura. O details nativo da Casa fornece uma interação funcional com outra composição e outra transição.
- Formulário · nome/e-mail obrigatórios, telefone opcional e limpeza individual de campo. A Casa usa um planejador local de percurso. Essa substituição foi feita durante a recuperação.
- Rodapé · passos de texto usam stagger e movimento vertical. Uma linha cresce depois de 0,5 s. O rodapé atual é estático. As nove famílias de keyframes CSS publicadas estão no arquivo de parâmetros. Keyframes e regras responsivas (anexo histórico local: `animacoes-css.json`; não versionado)

## Matriz de mecanismos

| Domínio | Mecanismo | Estado na Casa | Contrato observado na referência | Situação do destino |
| --- | --- | --- | --- | --- |
| tipografia | Contraste entre papéis tipográficos | Substituído | Fragment Serif, Fragment Glare itálica e Inter, com pesos 300/400. | Bricolage para todos os papéis e títulos com peso 690. |
| tipografia | Escala e ocupação do título principal | Substituído | Título de 324 px no desktop e 124,8 px no mobile. | 70,38 / 53,55 px no desktop e 39,95 px no mobile. |
| tipografia | Mudança de família e estilo por breakpoint | Ausente | Projetos, visão e FAQ passam da serifada normal à Glare itálica em até 479 px. | A família e o estilo permanecem iguais entre breakpoints. |
| tipografia | Entrelinha, tracking e peso por papel | Parcial | Projetos usam 90/106,2 px, tracking -2,7 px, peso 300 no desktop. | Grade estreita de tamanhos com line-height 1,02 e pesos 690. |
| tipografia | Revelação por caracteres com máscaras | Substituído | Cinco caracteres sob máscaras independentes, yPercent 100 para 0, duração 2 s, stagger 0,1 s. | Corte de 13% no título inteiro por cerca de 350 ms. |
| tipografia | Revelação por linhas nos títulos editoriais | Ausente | Webflow IX3 divide linhas com máscara, duração 1 s, entrada em 0,2 s e stagger 0,1 s. | Os títulos editoriais ficam estáticos. |
| hero | Sequência temporal da abertura | Ausente | Caracteres em 0,8 s, palavras em 1,6 s, descrição em 2 s, indicador e navegação em 2,8 s e linha em 4 s. | Uma animação do título inteiro. A relação temporal entre os elementos foi removida. |
| hero | Entrada de palavras, rotação e descrição | Ausente | Palavras partem de y 30 px, alpha 0 e rotationX -45 graus. Descrição parte de y 40 px. | Descrição estática, sem divisão em palavras. |
| hero | Mídia ocupando a abertura | Substituído | Vídeo cobre o palco de 1440 × 900 ou 390 × 680. | Vídeo derivado de uma fotografia ocupa uma célula da grade. |
| hero | Título desloca e desaparece no scroll | Parcial | yPercent=-50p e alpha=1-p. Em p=0,85 mede -137,7 px e alpha 0,15 no desktop. | Move -34 px com alpha 1. A unidade proporcional ao elemento foi trocada por limite de viewport. |
| hero | Parallax e escala do plano de mídia | Parcial | yPercent=30p e scale=1+0,1p. | Deslocamento limitado a 24 px por progresso inteiro no desktop e scale=1+0,13p. |
| hero | Saída sincronizada do conteúdo lateral | Ausente | yPercent=-30p e alpha=1-1,5p, com desaparecimento antecipado. | O conteúdo permanece estático e opaco. |
| editorial | Composição editorial e mudança de escala | Substituído | Oito seções, alternância de panoramas, texto, dados, valores e palco sobreposto. | Seis seções. Visão e valores se perderam na redução ao arco de quatro momentos. |
| editorial | Cinco contadores de prova | Ausente | Cinco data-number sob um trigger, animação inteira de 2 s, power2.out. | Sem contadores nem slot de prova quantitativa. |
| editorial | Entrada dos elementos de leitura | Ausente | IX3 usa opacity 0 e y 6rem, duração 1 s, top 95%, reversão ao sair para trás. | Sem orquestração equivalente de captions, parágrafos e formulário. |
| editorial | Cortinas de imagem | Ausente | Quatro img-overlay retraem altura de 101% para 0% em 2 s. | Sem cortinas sobre essas mídias. |
| editorial | Parallax das imagens editoriais | Ausente | Onze instâncias com yPercent 15 e escala 1,05, incluindo slides clonados. | O movimento contínuo da mídia ficou concentrado no hero. |
| galerias | Trilho centrado com loop e vizinhos visíveis | Substituído | Splide loop, foco central, gap 14rem, duração 1000 ms. | Alternância imediata de painéis por hidden. |
| galerias | Arraste e gap por breakpoint | Ausente | Em até 480 px, drag=true e gap=1,5rem. No desktop drag=false. | A galeria não possui arraste nem deslocamento de trilho. |
| galerias | Revelação e saída do texto do slide | Ausente | Títulos e textos por linha. Entrada 0,8/0,6 s, saída 0,4 s e stagger distinto. | Textos de painéis são trocados sem sequência de entrada e saída. |
| galerias | Entidades e acervos dos projetos | Substituído | Três entidades com seis vistas próprias e metadados cada. | Três vistas de uma casa usam dois arquivos de imagem. |
| amenidades | Palco sticky e trilha de 350vh | Ausente | Palco sobreposto dentro de anim-track de 350vh. Top 0 desktop e -5rem em até 479 px. | Três linhas de conteúdo em fluxo normal. |
| amenidades | Primeira entrada temporal única | Substituído | Imagem maior x=100 e alpha=0 para repouso em 1,2 s. Imagem menor entra em 0,8 s após 0,2 s. | Recorte de 18% da imagem dirigido pelo scroll em todas as linhas. |
| amenidades | Máscara em trinta faixas | Ausente | Gradiente de 30 faixas aplicado ao contêiner. Cada faixa dura 0,5 s e começa a cada 0,015 s. | Corte retangular simples de 18%, com outra propriedade e outra trajetória. |
| amenidades | Revelação da imagem secundária | Ausente | Imagem menor recortada de inset(100% 0% 0% 0%) para inset(0). | Uma imagem por capítulo, com corte de 18% de baixo. |
| amenidades | Troca encadeada de títulos e descrições | Ausente | Linhas anteriores saem por -100%, painel some e linhas seguintes entram de 100%. Durações 0,3/0,1/0,4/0,3 s. | Textos dos três capítulos ficam expostos simultaneamente no fluxo. |
| amenidades | Progresso vertical e horizontal responsivo | Ausente | IX3 anima altura 0→100% em larguras maiores e largura 0→100% em tiny, scrub=0,8. | Sem barra de progresso de capítulos. |
| amenidades | Cabeçalho reage ao palco na ida e volta | Ausente | Ao entrar, yPercent=-100 e pointerEvents=none. Ao sair, retorna em 0,3 s. | Barra superior permanece no fluxo e não participa dos capítulos. |
| navegacao | Menu móvel e bloqueio do fundo | Ausente | Até 479 px, menu sobreposto com body overflow hidden e classe menu-open. | Links em linha, com um destino oculto nas menores larguras. |
| navegacao | Âncora de visita com pausa e cancelamento | Ausente | O handler desabilita triggers das amenidades durante o deslocamento e permite cancelamento por wheel, touch e teclado. | Âncoras simples e abertura de roteiro. A coordenação com o palco está ausente. |
| navegacao | Estado do cabeçalho ao sair do topo | Ausente | Classe is-scrolled ao ultrapassar 1 px muda overlay e linha. | Sem estado reativo equivalente. |
| modal | Abertura e fechamento em camadas | Substituído | Desktop entra lateralmente com camadas de 1/1,2 s. Mobile entra por cima em 0,8 s. | Dialog central com reveal de opacity 0,86 e translateY 8px em cerca de 350 ms. |
| modal | Título, descrição e controles em sequência | Ausente | Título por linha yPercent 110/alpha 0 para repouso em 0,9 s, delay 1 s, stagger 0,06. Outras peças em 0,7 s. | Texto já aparece no dialog, sem divisão por linha. |
| modal | Transição mascarada da imagem principal | Ausente | No desktop, cada nova imagem abre por máscara de 30 faixas em 0,8 s com passo de 0,01 s. | Painel de imagem muda por hidden, sem transição. |
| modal | Topologia e movimento das miniaturas | Substituído | 6,25rem quadradas no desktop. Em até 479 px, 21 × 18,25rem, drag=true e speed=600 ms. | Dois botões de texto e duas imagens, sem trilho. |
| modal | Metadados e contador por vista | Ausente | Rótulo e área mudam com fade 0,2/0,3 s e interpolação numérica de 0,5 s. | Roteiro textual sem entidades de vista e metadados sincronizados. |
| controles | FAQ por hover/foco ou toque | Substituído | Desktop usa alpha 0→1 e x 24→0 px em hover/foco. Mobile usa expansão e slideFromRight. | Details nativo abre e fecha sem essa mudança de interação por modalidade. |
| controles | Formulário de visita e limpeza local | Substituído | Nome e e-mail obrigatórios, telefone opcional e botões de limpar. | Select obrigatório que ordena um percurso local. |
| controles | Scroll interno e devolução de foco | Equivalente funcional | Modal com rolagem interna e retorno de foco ao fechar. | Os checkpoints internos e o foco passaram no gate focal anterior. |
| rodape | Entrada encadeada do rodapé | Ausente | Três passos com stagger de 0,1 s, yPercent 100 e linha que cresce a partir de 0 após 0,5 s. | Rodapé de uma linha sem sequência de entrada. |

## Auditoria do workflow

### W01 · A decomposição FIW não virou contrato completo do build

**observed · desvio de execução.** O piloto gerou dois templates a partir de um cenário focal do modal. A revelação por caracteres, o IX3, o palco sticky e os modelos de dados completos ficaram fora dos inputs do renderer.

O workflow prevê extrair equações e eventos antes de alterar a interação. Formular matriz source/target e critérios do mecanismo.

[.agents/skills/forensic-invariant-workflow/SKILL.md](../../.agents/skills/forensic-invariant-workflow/SKILL.md) · [scripts/build-elyse-compositions.js](../../scripts/build-elyse-compositions.js) · [src/compiler/editorial-composition.js](../../src/compiler/editorial-composition.js)

### W02 · O caminho do piloto deixou de usar a composição canônica

**observed · desvio de execução.** O builder escreve o HTML de receitas próprias. No diretório ativo faltam reference-selection.json, brand-spec.json, DNA.md e content-slots.json. O contrato artístico e o briefing cobrem parte da função, mas a equivalência desse caminho com os estágios ICM não é verificada.

O workflow prevê o estágio 04 injeta slots e tokens no skeleton homologado, com artefatos de seleção, marca e conteúdo.

[icm/stages/04-build-compilation/STAGE.md](../../icm/stages/04-build-compilation/STAGE.md) · [scripts/build-elyse-compositions.js](../../scripts/build-elyse-compositions.js) · [src/compiler/editorial-composition.js](../../src/compiler/editorial-composition.js)

### W03 · A presença de SplitText nunca atualiza o sinal de detecção

**observed · defeito de identificação.** typography.splitTextDetected é inicializado com false e não recebe atualização no extrator. O artefato publicado trouxe false, enquanto o runtime confirmou máscaras e divisão no hero e em outras seções.

O workflow prevê distinguir revelações por caracteres, palavras e linhas e registrar os alvos.

[src/core/ui-ux-extractor.js](../../src/core/ui-ux-extractor.js) · Inventário runtime (anexo histórico local: `parametros-chromium.json`; não versionado)

### W04 · O resumo GSAP remove alvos e propriedades decisivas

**observed · defeito de parametrização.** O extrator corta os filhos em 15 entradas e só serializa opacity, y, x e scale. O contrato semântico usa cinco easings/durações e tokens sintéticos de DOM. yPercent, clipPath, custom properties, máscaras, timings relativos e contexto de seção se perdem.

O workflow prevê preservar começo/fim, unidade, alvo, stagger, relações e callbacks.

[src/core/ui-ux-extractor.js](../../src/core/ui-ux-extractor.js) · [src/core/ui-ux-extractor.js](../../src/core/ui-ux-extractor.js)

### W05 · Uma taxonomia padrão cobre uma página de múltiplos mecanismos

**observed · defeito de classificação.** O motionContract publicado classificou a página como tactile-trigger, pointer-proximity, com confiança 0,25 e indicators vazio. É o caminho padrão do classificador. O DNA-IR registra motion ativo com confiança 0,97 sem exigir cobertura dos mecanismos recuperáveis.

O workflow prevê classificar cada seção/componente e expor incerteza que afete as decisões.

[src/motion/archetype-classifier.js](../../src/motion/archetype-classifier.js) · [src/extractors/dna-ir-compiler.js](../../src/extractors/dna-ir-compiler.js) · Resumo da captura anterior (anexo histórico local: `../elyse-coverage/coverage-report.json`; não versionado)

### W06 · Evidência de recuperação ficou em provenance com consumo muito limitado

**observed · desvio de passagem de contexto.** O DNA-IR de recuperação contém medições, mas createEditorialRecovery consome apenas titleTravelPct, mediaTravelPct e viewportRange do hero para comportamento numérico. Os demais fatores viram notas e seletores. contextL1 é null no caminho de geração dessas specs.

O workflow prevê ligar cada mecanismo observado a um contrato de destino, com referências às amostras.

[src/compiler/editorial-recovery.js](../../src/compiler/editorial-recovery.js) · [src/design/variant-operators.js](../../src/design/variant-operators.js) · [scripts/build-elyse-compositions.js](../../scripts/build-elyse-compositions.js)

### W07 · As faixas P1 contêm uma nova direção com pouca ligação à evidência

**observed · defeito de contrato.** A razão do hero da Elyse é 24 no desktop. A faixa aprovada é 2,7–4,5. O renderer ancora toda a hierarquia em um corpo de 17 px e uma família. A normalização dos tamanhos já está embutida antes da variação. A aprovação humana existente é válida para esse contrato, mas o contrato não demonstra preservação dos contrastes tipográficos da referência.

O workflow prevê vincular escala e ritmo às relações observadas e registrar as mudanças pretendidas.

[design-vault/elyse-residence-dev-webflow-io/art-direction.json](../../design-vault/elyse-residence-dev-webflow-io/art-direction.json) · [src/compiler/editorial-composition.css](../../src/compiler/editorial-composition.css) · Medições por papel (anexo histórico local: `ATLAS_PARAMETRICO.json`; não versionado)

### W08 · Cobertura foi atribuída por existência de seletor

**observed · defeito de verificação.** assertEditorialCoverage usa Cheerio para verificar presença. O rótulo adapted é escolhido pela existência de uma nota no mapa estático. Assim, um h1 cobre text reveal, um script cobre timing e uma linha de conteúdo cobre um palco.

O workflow prevê demonstrar a propriedade, o estado e a trajetória atribuídos a cada fator.

[src/compiler/editorial-recovery.js](../../src/compiler/editorial-recovery.js) · [src/compiler/editorial-recovery.js](../../src/compiler/editorial-recovery.js)

### W09 · As regressões aceitam um comportamento mínimo da implementação

**observed · defeito de verificação.** O gate aceita movimento do título menor que -10 px, alguma mudança de clip reversível e índices 0,1,0. Nenhum desses critérios exige as relações medidas na fonte. A troca imediata de painéis e um recorte de 18% passam.

O workflow prevê comparar curvas, alcance, unidade, direção, duração e estados com o contrato observado.

[scripts/verify-elyse-compositions.js](../../scripts/verify-elyse-compositions.js) · [test/elyse-html-recovery.test.js](../../test/elyse-html-recovery.test.js)

### W10 · A comparação perceptual obrigatória ficou fora da aprovação atual

**observed · desvio de execução.** Há uma revisão isolada histórica do build 642d2ddfda9ca092, e ela registrou perdas. Para a revisão 3118c93049622d3f, os relatórios consultados trazem gate unificado e Box Diff. O Box marcou structuralDistance evaluated=false, baseline-not-provided e snapshots vazios. O builder e o verificador focal não chamam o BlindVisualCritic.

O workflow prevê o estágio 05 exige os dois eixos, com crítico visual cego e estados de inflexão.

[icm/stages/05-quality-gate/STAGE.md](../../icm/stages/05-quality-gate/STAGE.md) · Box da composição editorial (anexo histórico local: `../elyse-html-recovery/final/editorial-reading-box.json`; não versionado) · Revisão isolada anterior (anexo histórico local: `../elyse-workbench/revisao-isolada/revisao.md`; não versionado)

### W11 · O workflow tem pouco critério positivo de qualidade derivada

**inferred · lacuna metodológica.** A especificação cobre ausência de defeitos, originalidade e distância estrutural. A relação entre conteúdo, composição, atenção, temporalidade e significado não tem contrato obrigatório por mecanismo. Uma proposta muito simplificada consegue atender esses portões.

O workflow prevê demonstrar o que se conserva e qual ganho sustenta cada transformação.

[icm/stages/05-quality-gate/STAGE.md](../../icm/stages/05-quality-gate/STAGE.md) · [src/qa/unified-quality-gate.js](../../src/qa/unified-quality-gate.js) · [src/design/variant-operators.js](../../src/design/variant-operators.js)

### W12 · As próprias skills contêm pressões para normalização

**inferred · lacuna metodológica.** O craft floor sugere display máximo de 6rem e um momento de motion, enquanto a referência distribui uma sequência de interações por vários blocos. A skill de motion restringe propriedades a transform/opacity, mas a referência usa máscaras e height/width. As diretrizes também dizem que a direção aprovada prevalece. A arquitetura não possui verificação que resolva esses conflitos antes do build.

O workflow prevê a direção documentada deve governar os parâmetros do projeto.

[Craft floor](C:/Users/wd/.codex/skills/impeccable/reference/craft-floor.md) · [.agents/skills/awwwards-motion-engine/SKILL.md](../../.agents/skills/awwwards-motion-engine/SKILL.md)

## Por que os testes e gates passaram

Os relatórios técnicos são coerentes com os critérios implementados. Eles demonstram runtime, assets, contraste, overflow, ciclo de foco e transições mínimas do destino. A ligação entre esses critérios e o comportamento da referência ficou incompleta. Por exemplo, movimento menor que -10 px atende o teste mesmo com a opacidade e a unidade erradas. Uma mudança reversível de 18% atende chapter-reveal mesmo com a máscara de trinta faixas ausente.

O Box Diff consultado registrou distância estrutural sem avaliação e snapshots vazios. O gate unificado retorna status verified para seus próprios checks, sem chamar o crítico cego e sem exigir cobertura dos contratos da referência. A revisão isolada histórica identificou perdas, mas sua constatação não virou bloqueio executável no fluxo de recuperação.

## Lacunas do método que permitem repetir o resultado

1. O inventário mistura presença, mecanismo e intenção em um mesmo fator. Um mecanismo precisa de alvo, unidade, domínio de progresso, estados, propriedades e amostras com tolerância.
2. O contrato de direção permite aprovar um arco abstrato enquanto hierarquia, palcos e temporalidade ficam abertos. A aprovação deveria expor as relações conservadas, as substituições propostas e a evidência que cada uma usa.
3. O L0 de 2 KB serve de índice. O contexto L1 precisa carregar os contratos por seção e ser consumido pelo compilador. Uma referência por hash não transmite os parâmetros ao renderer.
4. O modelo de conteúdo precisa representar entidades, vistas, mídias, capítulos, controles e dependências. Os dois campos de imagem e três detalhes do briefing atual limitam previamente a expressão possível.
5. A variação deve operar sobre os contratos implementados. Trocar a ordem de texto/foto e interpolar sete eixos em duas receitas não explora alternativas de percurso, palco, relação entre mídias ou composição tipográfica.
6. A verificação precisa comparar estados correspondentes por viewport, altura, capacidade de hover, teclado/toque e movimento reduzido. Screenshots finais e contagens agregadas deixam passar a perda de coreografia.
7. O critério de originalidade precisa conviver com critérios positivos do que dá valor à referência. A distância estrutural, isolada, aceita uma remoção extensa de complexidade.
8. As instruções de skills precisam resolver conflitos por evidência do projeto. Orientações genéricas de tamanho e propriedades de motion podem orientar decisões, mas a referência escolhida exige contratos locais que possam justificar outras soluções.

## Base proposta antes de derivar outras variantes

Cada mecanismo selecionado precisa ter uma ficha revisável com a função no percurso, o alvo semântico, driver e domínio de progresso, unidades, estados inicial/intermediário/final, tempos/defasagens, política de reversão/interrupção, breakpoints e entradas, dependências de conteúdo e mídia, evidências, equivalência pretendida e tolerância do gate.

A primeira decisão passa a ser quais relações e experiências têm valor para a Casa. Só depois cabe decidir qual parâmetro pode variar, o ganho esperado e como comparar. Reduzir um mecanismo pode ser uma decisão válida quando o efeito sobre o percurso e o conteúdo é demonstrado. A redução atual não foi sustentada por essa demonstração.

## Defeito observado na própria referência

Após o clique nativo de visita, o desktop estabilizou em scrollY=9394 px, enquanto o alvo ficou em 9474,578 px. O header mediu 81 px. Oito triggers das amenidades continuaram desabilitados nas amostras de 1,5 s, 5 s e 7 s. O handler espera distância de até 2 px antes de retomar esses triggers. A incompatibilidade entre offset de navegação e critério de término é uma hipótese de causa. O estado desabilitado persistente foi observado. A intervenção por wheel reabilitou os triggers em outra sonda, mas o deslocamento continuou. Âncora estabilizada (anexo histórico local: `ancora-estabilizada.json`; não versionado) · Cancelamento e formulário (anexo histórico local: `ancora-cancelamento-formulario.json`; não versionado)

## Limites e exceções

- O pin do FAQ está comentado. O position sticky observado tem top auto e não comprova pinning.
- O construtor de amenities-slider não encontra elemento nos dois recortes medidos.
- simpleFadeIn e staggerFadeIn existem no código, mas seus seletores data-fadeIn e data-stagger-fd-wrap encontram zero elementos. Os efeitos reais incluem data-anim do IX3.
- A referência medida não instanciou Lenis nem canvas. A quantidade de bibliotecas não mede equivalência.
- Movimento reduzido na Casa tem tratamento próprio. Preservar acesso e feedback é um requisito do projeto.
- Identidade, textos e ativos proprietários ficam fora da meta de recuperação. A análise trata os papéis, relações e parâmetros.
- O easing numérico 9 do IX3 foi extraído como identificador original. A curva matemática correspondente ainda precisa ser correlacionada ao runtime da biblioteca.
- A tentativa inicial de âncora mobile não encontrou o link visível enquanto o menu estava fechado. A repetição abriu o menu antes do clique. O comportamento de cancelamento foi medido e suas limitações estão no complemento de âncora.
- Não houve envio remoto do formulário. Os estados locais de obrigatoriedade, limpeza e formato do e-mail foram sondados.
- Este recorte executa Chromium. Compatibilidade e diferenças de rasterização em Safari/Firefox continuam sem medição.

## Arquivos de evidência

- Atlas paramétrico estruturado (anexo histórico local: `ATLAS_PARAMETRICO.json`; não versionado)
- Achados de workflow em JSON (anexo histórico local: `AUDITORIA_WORKFLOW.json`; não versionado)
- Inventário de tipos, geometria e drivers por viewport (anexo histórico local: `parametros-chromium.json`; não versionado)
- Probes detalhados, máscaras e estados (anexo histórico local: `mecanismos-detalhados.json`; não versionado)
- Modal desktop e FAQ (anexo histórico local: `modal-desktop-e-faq.json`; não versionado)
- Âncora, cancelamento e formulário (anexo histórico local: `ancora-cancelamento-formulario.json`; não versionado)
- Configuração Webflow IX3 (anexo histórico local: `webflow-ix3.json`; não versionado)
- Parâmetros CSS e keyframes (anexo histórico local: `animacoes-css.json`; não versionado)
- Declarações de código identificadas por AST (anexo histórico local: `contratos-declarados.json`; não versionado)
- Integridade da auditoria (anexo histórico local: `INTEGRIDADE.json`; não versionado)

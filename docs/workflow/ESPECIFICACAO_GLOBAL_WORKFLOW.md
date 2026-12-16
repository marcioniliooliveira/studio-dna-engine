# Contratos por mecanismo e gates globais do workflow

> Documento histórico da auditoria de 08/12/2026. Os anexos de execução citados permanecem no workspace de origem e não acompanham este snapshot. Código e números de linha podem ter evoluído. O estado atual e a sequência de implementação estão no [roadmap ativo](../../plano-correcao-workflow.md).

Proposta de 8 de dezembro de 2026. Este documento especifica comportamento e critérios de implementação futuros.

## Revisão de planejamento — 10/12/2026

Esta especificação conserva a numeração G1–G10 e a separação entre referência, destino e derivação. O [RFC-002 revisado](RFC-002-REVISADO.md) incorpora as propostas de marca, infraestrutura, teste e composição ao [roadmap ativo](../../plano-correcao-workflow.md), preservando os contratos implementados. O [incremento 5](../../mechanism-fidelity-plan.md) possui caminho experimental de compilação HTML/CSS 2D e avaliação G4–G8; [uso e limites](INCREMENTO-5-USO.md). O [incremento 6](INCREMENTO-6-USO.md) implementa G9 comum para geração 2D e bloqueia os acessos sem consumidor contratado. O [incremento 7](INCREMENTO-7-USO.md) implementa operadores por mecanismo, hipóteses aprovadas e G10 com comparação objetiva e canal local de revisão perceptual humana. O [incremento 8](INCREMENTO-8-USO.md) mede transferência da observação/retenção na Elyse e Khanh Nguyen e alinha ICM/diretivas/skills; suas lacunas explícitas não equivalem a fidelidade integral ou ampliação de consumidores. Recibos reais de clientes não são modificados pelos fixtures ou pela campanha de referência.

## Resultado pretendido

O workflow deve demonstrar como uma referência foi observada, representada e transformada antes de liberar novas variantes. A demonstração precisa alcançar os mecanismos que dão forma e significado à experiência, incluindo estrutura, tipografia, mídia, temporalidade e interação.

A auditoria da Elyse encontrou perda em todas essas passagens. O build consumiu três valores do hero, enquanto outros mecanismos foram substituídos por receitas próprias. A presença de seletores sustentou uma declaração de cobertura que excedia a verificação realizada. O extrator também produziu sinais incorretos de tipografia e uma classificação cinética de baixa confiança. Esses achados fundamentam as correções propostas. [Auditoria](AUDITORIA_ELYSE.md) · Achados de workflow (anexo histórico local: `AUDITORIA_WORKFLOW.json`; não versionado)

O risco mais importante é o sistema continuar aprovando uma descrição plausível de um mecanismo sem verificar seu comportamento. O contrato de destino, o manifesto de consumo e a medição do artefato devem formar uma cadeia conferível.

## Aplicação a diferentes websites

A unidade de análise será o mecanismo observável, identificado por função, alvos, entradas, estados e relações. Uma página poderá conter vários mecanismos sobrepostos. A biblioteca ou framework poderá fornecer evidência adicional sobre eles.

O núcleo deverá aceitar mecanismos produzidos por fluxo HTML, CSS, WAAPI, bibliotecas de animação, componentes, SVG, canvas e WebGL. Cada adaptador declarará o que consegue descobrir, medir, serializar e reproduzir. A extensão para uma nova tecnologia exigirá evidência de equivalência na interface comum.

Uma região renderizada sem acesso suficiente aos seus parâmetros poderá ser descrita por estados e trajetórias medidos na saída. A qualificação deverá indicar esse limite. Uma área cujo comportamento relevante continue desconhecido bloqueará o uso que dependa desse comportamento, até haver captura adicional, adaptador adequado ou revisão explícita da derivação pretendida.

Um website estático poderá ter zero mecanismos de movimento aplicáveis. Um catálogo virtualizado precisará descrever cardinalidade lógica e atualização do conteúdo. Um produto com canvas precisará declarar o que pode ser medido na cena e na imagem. O protocolo será comum e a capacidade automática será específica dos adaptadores disponíveis.

## Três contratos relacionados

| Contrato | O que contém | Como muda |
| --- | --- | --- |
| Referência observada | Fatos de uma revisão da fonte, cenários, amostras, unidades, estados e incertezas. | Uma captura nova produz outra revisão. A evidência original permanece identificável. |
| Destino pretendido | Experiência escolhida para o cliente, conteúdo próprio, P0, faixas P1, mecanismos necessários e critérios de equivalência. | A direção artística e as decisões de conteúdo definem uma nova revisão. |
| Decisões de derivação | Relação entre os dois contratos, incluindo preservações, substituições, remoções, correções e ganhos esperados. | Mudanças relevantes atualizam o pacote revisável e invalidam os recibos dependentes. |

O contrato observado poderá registrar uma falha da própria referência. A decisão de derivação deverá declarar a correção pretendida e os critérios que provarão a recuperação. A direção do cliente poderá adotar outras fontes, textos, mídias e estruturas, mantendo relações escolhidas da referência ou justificando sua transformação.

Uma aprovação humana será vinculada à revisão do pacote criativo já usado pelo projeto. A aprovação do pacote cobre as decisões declaradas e os eixos permitidos. Verificações repetíveis de implementação continuarão automatizadas. Uma aprovação antiga continuará documentando a revisão originalmente aprovada.

## Contrato mínimo de cada mecanismo

Os nomes de campos abaixo são uma proposta de interface. A implementação deverá integrá-los aos schemas e manifestos existentes, com versão explícita.

| Grupo | Campos e regras necessários |
| --- | --- |
| Identidade | `id`, versão, papel no percurso, região/rota, mecanismo pai, participantes e dependências. Identidade semântica estável por revisão. |
| Evidência | Revisão da fonte, digest dos insumos, instante da captura, ambiente, cenário, método e referências às amostras. |
| Alvos | Localizadores e papéis, raízes de frame/shadow quando aplicáveis, pseudo-elemento, contêiner, mídia, cena ou uniform. Clones e entidades originais são distinguidos. |
| Ativação | Condição de aplicação, breakpoint, altura, capacidade de hover/toque, preferência de movimento e estado inicial necessário. |
| Entradas | Scroll raiz/interno, tempo, ponteiro, teclado, gesto, estado de componente, dados ou combinações. |
| Progresso | Origem, intervalo, eixo, coordenadas, direção, normalização e regra de recalcular limites. |
| Propriedades | Tipo, unidade, referência da porcentagem, espaço de coordenadas, valor inicial, função/curva ou amostras e estado final. |
| Temporalidade | Duração, delay, stagger, offsets relativos, curvas, sobreposição, espera de mídia e dependências entre participantes. |
| Estados | Estados semânticos e visuais, entradas válidas, transições, reversão, interrupção, repetição, limpeza e retomada. |
| Estrutura | Relações de contenção, sobreposição, ordem de leitura, conectividade entre controles/conteúdo e cardinalidade lógica. |
| Tipografia e mídia | Papéis, métricas e dependências dos módulos descritos adiante. |
| Qualificação | `observed`, `inferred`, `unknown`, `unsupported` ou `not-applicable`, com fundamento por propriedade. Truncamento e ambiguidade são explícitos. |
| Intenção do destino | `preserve`, `adapt`, `replace`, `omit` ou `repair`, com função pretendida, decisão e consequências verificáveis. |
| Criticidade | Requisito P0, faixa P1 ou comportamento opcional, segundo o contrato do cliente. |
| Verificação | Cenários, estados obrigatórios, comparador, unidade de erro, tolerância, limites de validade e papel revisor. |

Uma classificação poderá conter mais de uma família, por exemplo sequência temporal, máscara, texto por linha e estado de galeria. Um arquétipo padrão de site inteiro deixará de ser evidência suficiente para definir essas propriedades.

Uma propriedade poderá ser representada por fórmula ou por amostragem. Na segunda opção, a captura precisará documentar o erro residual e o domínio observado. Um easing cujo identificador interno seja desconhecido poderá ser representado por uma trajetória medida, quando a precisão exigida for demonstrada.

### Três fichas de mecanismo aplicáveis a diferentes projetos

| Campo | Revelação tipográfica | Galeria com scroll interno | Componente controlado por estado |
| --- | --- | --- | --- |
| Papel | Introduzir um conteúdo mantendo sua hierarquia de leitura. | Permitir explorar vistas dentro de uma região. | Expor conteúdo correspondente à seleção do visitante. |
| Participantes | Texto, grupos de caracteres/palavras/linhas, máscaras e elementos sincronizados. | Entidades, itens lógicos, trilho, contêiner de scroll e controles. | Acionadores, estado de seleção, painel, conteúdo e alvos de foco. |
| Driver | Tempo ou entrada na região, conforme observado e escolhido. | Scroll do contêiner identificado ou gesto que o controla. | Eventos de ativação observados e estado semântico. |
| Propriedades | Segmentação, transformações relativas, recorte, opacidade, curva e offsets. | Coordenadas locais, limites, posição/seleção e assentamento. | Atributos semânticos, visibilidade, geometria e eventual transição. |
| Estados obrigatórios | Inicial, entrada intermediária, revelado e retorno quando aplicável. | Início, intermediários, fim, ida/volta e interrupção suportada. | Inicial, seleção alternativa e retorno. Estados assíncronos entram quando aplicáveis. |
| Dependências | Fonte carregada, texto, quebra de linha, resize e conteúdo reduzido em movimento. | Dimensões, cardinalidade lógica, montagem de itens e scroll do fundo. | Disponibilidade de conteúdo, teclado, toque e foco. |
| Critério de bloqueio | Substituição por fade do bloco inteiro elimina segmentação ou fase requerida. | Movimento responde ao scroll errado ou perde um trecho da trajetória. | Índice muda, mas o conteúdo, foco ou estado visual correspondente diverge. |

As fichas recebem valores da referência e do contrato do destino. Os números da Elyse serão usados em regressões daquele caso. A descoberta decidirá quais campos e estados se aplicam a cada novo website.

## Módulos de estrutura tipografia e dinâmica

### Estrutura e conteúdo

O contrato estrutural deve representar regiões, componentes, entidades, vistas, slots, mídias e conexões. Também precisa registrar se uma camada permanece no viewport, se controles atuam em outro contêiner e se elementos saem do fluxo normal.

O grafo deverá incluir ordem de leitura e de foco, hierarquia de informação, relação texto/mídia, topologia por estado e breakpoint, regiões de rolagem e dependências entre camadas. A descoberta deverá funcionar com divs, componentes ou cenas que desempenhem os mesmos papéis de uma section HTML.

As quantidades da referência serão fatos observados. As quantidades exigidas no destino virão do briefing e das decisões de derivação. Transformar três projetos em um único projeto poderá ser legítimo, desde que a decisão trate o papel de seleção, a variedade de provas, as vistas necessárias e a mudança no percurso.

Conteúdo e assets terão disponibilidade, autoria e papéis identificados. Falta de vistas ou entidades exigidas será uma lacuna do destino. O plano de composição deverá tornar essa lacuna visível antes da geração. Mídias repetidas por necessidade deverão ter essa restrição exposta na revisão artística.

### Tipografia

O módulo tipográfico deverá registrar família disponível, classe e função visual, peso, estilo, tamanho, entrelinha, tracking, largura de leitura, número de linhas e ocupação relativa da região. Mudanças desses papéis entre breakpoints farão parte do contrato.

Para revelação de texto, o registro também precisará da segmentação em caracteres, palavras ou linhas, das máscaras, ordem, stagger e tratamento de recomposição após carregamento da fonte, mudança de texto ou resize.

As regras de preservação deverão operar sobre o papel e as relações escolhidas para o cliente. Trocar a família poderá conservar contraste de peso, proporção, estilo e ocupação. A utilização de uma única família poderá ser aprovada quando os papéis exigidos continuarem demonstráveis. O número de famílias, isoladamente, não será um critério de qualidade.

Faixas tipográficas P1 deverão ter justificativa no briefing, nas medições e na direção pretendida. Tamanhos máximos, razões e medidas de texto deixarão de ser inseridos automaticamente como assinatura visual universal. Um texto longo precisará de uma composição demonstrada, inclusive nos estados de reveal.

### Dinâmica e mídia

O módulo deverá cobrir trajetórias, máscaras, recortes, transformações, opacidade, propriedades de layout, efeitos e estado de mídia. Propriedades customizadas e arrays numéricos usados por callbacks deverão manter sua ligação com a saída visual.

Cada valor percentual deverá declarar sua base. Por exemplo, `yPercent` relativo ao elemento deverá manter essa semântica ao passar para outra representação. Uma conversão para pixels exigirá a dimensão de referência e a política de atualização após resize.

Scroll interno e scroll da página terão drivers identificados. O contrato incluirá entrada/saída de sticky ou pin, pausas, retomadas, sentido inverso, saltos de navegação, cancelamento e isolamento do fundo. A existência de um listener será apenas uma evidência de ativação.

Mídia deverá registrar proporção, enquadramento, sequência, disponibilidade de frames e estados de carga. Uma aproximação a partir de fotografia e um vídeo com acontecimentos próprios terão papéis distintos na decisão de derivação.

Movimento reduzido será um cenário próprio com estado final legível, controles acessíveis e feedback útil. O contrato do destino poderá corrigir a resposta insuficiente da referência a essa preferência.

## Descoberta e captura com cobertura declarada

O ciclo de descoberta deverá combinar DOM e estilos computados, geometria, árvore semântica, estados dos controles, fontes, mídia e hooks de bibliotecas quando disponíveis. A leitura de configurações externas, como IX3, será implementada como um adaptador de evidência.

O inventário inicial deverá identificar mecanismos candidatos e cenários necessários. A captura acrescentará observações durante entradas, mudanças de estado e scroll. Novos elementos, diferenças visuais relevantes ou dependências encontradas durante a execução voltarão ao inventário para classificação.

A amostragem adaptativa deverá priorizar mudanças de velocidade, pausas, descontinuidades, cruzamentos de estado, início/fim e atraso de resposta. A densidade será controlada por erro residual e orçamento explícitos. O limite de nós, ações ou amostras produzirá um estado parcial, com o que faltou capturar.

Breakpoints e condições deverão vir das regras descobertas e da observação. As sondas alcançarão fronteiras relevantes e suas vizinhanças. Altura, capacidade de hover, toque e movimento reduzido poderão alterar o resultado de forma independente da largura.

O plano de cenários deverá limitar combinações por classes de comportamento e risco. Um componente estático simples exigirá menos sondas que um palco com scroll interno, dados assíncronos e gestos. A qualificação mostrará o espaço observado e os estados desconhecidos relevantes.

Componentes com conteúdo dinâmico ou virtualizado deverão distinguir itens lógicos de nós montados, clones e reciclagem. Fronteiras de shadow DOM, iframes e acesso deverão estar no inventário. Uma falha de acesso será registrada no mecanismo afetado.

## Preservação no DNA-IR e passagem ao compilador

O DNA-IR deverá ganhar uma representação tipada dos contratos e do grafo de relações, reutilizando `motionTracks`, `scrollTracks`, `interactionStates`, seções, parâmetros e bindings existentes. As medições que governam o build deverão ter uma interface de consumo verificável.

O compilador produzirá um manifesto ligando cada campo obrigatório do contrato ao consumidor, ao alvo no artefato e ao teste de conformidade. A referência a um digest prova a origem do insumo. O manifesto de consumo e a medição do artefato provarão a utilização dos parâmetros.

Os sinais de identificação deverão distinguir presença observada, inferência e ausência de medição. Valores padrão de confiança e arquétipos de fallback deixarão de promover um mecanismo a observado. A divergência entre configuração declarada e saída de runtime deverá produzir um achado localizado.

Campos obrigatórios desconhecidos, unidades ambíguas ou bindings sem correspondência impedirão a qualificação do mecanismo. Uma adaptação terá de declarar quais comparadores deixam de usar o parâmetro original e quais critérios o substituem no destino.

O L0 permanecerá como índice curto, com prioridades, restrições e avisos de cobertura. O L1 deverá carregar os contratos e amostras necessários, particionados por mecanismo. Um resumo poderá omitir detalhes em sua apresentação, enquanto o conjunto tipado continuará disponível para compilação e verificação.

O round trip de referência capturada para IR, contexto de compilação e manifesto deverá preservar identificação, valores, unidades, condições, curvas, relações e evidências requeridas. O resultado será auditável por campo e mecanismo.

## Gates e autoridade de passagem

Os gates abaixo são propostos. Cada resultado deverá identificar revisão dos contratos, cenário, ambiente, artefato, comparador, observações, erro medido, tolerância e evidências. Os estados serão `pass`, `fail`, `insufficient-evidence`, `unsupported` e `not-applicable` fundamentado.

| Gate | Quando roda | Condição que bloqueia | Saída exigida |
| --- | --- | --- | --- |
| G1 Qualificação da referência | Antes de formar o contrato de derivação. | Mecanismo relevante sem observação suficiente, descoberta truncada que afete o uso, cenário obrigatório ausente ou revisão inconsistente. | Inventário e contratos da fonte com cobertura declarada. |
| G2 Integridade do DNA-IR | Antes de liberar contexto ao planejamento de variantes. | Campo obrigatório perdido, unidade alterada, alvo ambíguo, condição omitida ou evidência sem ligação. | Relatório do round trip e manifesto de evidência. |
| G3 Derivação e conteúdo | Antes de compilar a base pretendida. | Mecanismo sem destinação, P0/P1 sem fundamento, asset necessário ausente ou mudança criativa relevante fora da revisão aprovada. | Contrato do destino, decisões e modelo de conteúdo válidos. |
| G4 Consumo pelo compilador | Ao compilar o artefato-base e cada candidato. | Adaptador sem capacidade para o contrato escolhido, campo obrigatório ignorado ou substituição automática sem decisão. | Manifesto campo → consumidor → alvo → comparador. |
| G5 Conformidade estrutural | No artefato-base e nos candidatos. | Relação P0 de contenção, sobreposição, navegação, ordem ou cardinalidade exigida diverge. | Grafo observado por estado e diferenças contra o destino pretendido. |
| G6 Conformidade tipográfica | No artefato-base e nos candidatos. | Papel, contraste, proporção, estilo, ocupação ou segmentação obrigatória diverge além da tolerância. | Métricas por papel, breakpoint e estado de texto. |
| G7 Conformidade dinâmica | No artefato-base e nos candidatos. | Trajetória, unidade, máscara, fase, timing, reversão, controle ou estado final diverge. | Curvas e estados correspondentes, com erros e limites de observação. |
| G8 Integração e acesso | No artefato-base e nos candidatos. | Foco, scroll aninhado, carregamento, resize, interrupção, retomada ou movimento reduzido quebra o contrato. | Cenários de interação e limpeza executados sobre o artefato integrado. |
| G9 Prontidão para variantes | Antes de chamar os operadores de novas variantes. | Qualquer gate G1–G8 necessário está sem aprovação atual, ou há dependência obrigatória sem avaliação. | Recibo de prontidão vinculado a base, contratos, decisões e ambiente suportado. |
| G10 Avaliação do candidato | Antes de disponibilizar como candidato qualificado ou promover. | Quebra dos contratos do destino, falha nos gates técnicos existentes ou defeito perceptual relevante. | Avaliação técnica, revisão perceptual independente e comparação de valor declarado. |

O planejamento de recuperação, a inspeção de artefatos antigos e a implementação da base poderão continuar antes de G9. A geração de novas propostas de variante por operadores exigirá esse recibo. Uma base recompilada com outro hash exigirá os gates afetados novamente.

Um gate obrigatório sem avaliação impedirá a passagem. A qualidade de outro mecanismo não compensará a falha de um P0. Um mecanismo opcional ou fora do escopo precisará de uma destinação que seja consistente com o uso pretendido e a decisão artística.

Resultados legados com `evaluated=false`, snapshots requeridos ausentes ou captura incompleta deverão ser tratados como evidência insuficiente para o uso dependente. O estado `not-applicable` exigirá uma condição de aplicação comprovadamente falsa ou uma destinação de escopo previamente validada. Alterar essa destinação após uma reprovação produzirá nova revisão e avaliação das dependências.

O recibo de G9 deverá conferir os hashes de evidência, contratos, decisões, conteúdo, assets relevantes, compilador e artefato-base. Sua validação será um requisito nos pontos públicos de geração. Um cenário fora do escopo certificado exigirá qualificação adicional antes de autorizar uma variante que dependa dele.

Os relatórios distinguirão conformidade técnica, cobertura da referência, conformidade com o contrato do destino, revisão perceptual e aprovação humana. O rótulo de um desses eixos não será promovido automaticamente aos demais.

## Comparadores e tolerâncias

| Dimensão | Comparação proposta | Como escolher a tolerância |
| --- | --- | --- |
| Estados discretos | Estado inicial, transições, reversão, fim, conectividade de controles e foco. | Igualdade dos estados semânticos exigidos. Mudanças de vocabulário terão mapeamento explícito. |
| Topologia | Grafo de papéis, dependências e relações obrigatórias por cenário. | Correspondência das relações P0. Cardinalidade e ordem variáveis virão dos eixos aprovados. |
| Geometria e scroll | Checkpoints em coordenadas declaradas, alcance, estabilidade do fundo e limites do contêiner. | Limite por contrato e domínio. Os fixtures 2D já usados com erro de até 1 CSS px continuam como regressão desse escopo. |
| Tipografia | Métricas por papel, contrastes relativos, ocupação, linhas e recortes. | Faixas derivadas da intenção e da variabilidade medida com fontes carregadas. Família substituta usa o contrato do destino aprovado. |
| Tempo e curvas | Fase de entrada/saída, trajetória, velocidades, espera de mídia e assentamento. | Precisão do relógio e variação do ambiente medidas antes de fixar um limite. As tolerâncias serão versionadas antes de avaliar candidatos. |
| Máscaras e composição visual | Alvo, família da operação, distribuição de cobertura, camadas e evolução por progresso. | Erro sobre amostras/contornos declarados. Uma contagem de faixas só será exata quando essa estrutura for um requisito escolhido. |
| Renderização opaca | Trajetória aparente, marcos visuais e telemetria que o adaptador alcançar. | Precisão declarada e revisão perceptual dentro do escopo observado. Ausência de observáveis necessários impede aprovação automática. |
| Performance e acesso | Orçamento por cenário, dispositivo-alvo, controles e conteúdo acessíveis. | Perfil e P0 do projeto. A avaliação manterá as regras de contraste e acessibilidade aplicáveis do repositório. |

O comparador terá dois operandos independentes. O esperado virá do contrato versionado e o observado virá do artefato. O builder não poderá recalcular o esperado a partir do próprio resultado para satisfazer a avaliação.

O relatório deverá mostrar o mecanismo, a propriedade, o cenário e o primeiro ponto divergente, além do maior erro relevante e da diferença acumulada quando aplicável. Um pass exigirá que os critérios completos do mecanismo estejam atendidos. A presença de um h1, uma imagem ou um script poderá validar apenas o binding correspondente.

Uma diferença intencional usará o contrato de destino e a decisão correspondente. Isso permitirá variar composição e conteúdo sem exigir igualdade indiscriminada de pixels com a referência. Critérios perceptuais serão usados onde a equivalência numérica isolada perder a relação editorial.

O ruído da fonte ou do ambiente poderá exigir novas observações. O relatório deverá manter a distinção entre efeito instável, erro de medição e divergência do artefato. Alterar uma tolerância depois de uma reprovação produzirá revisão justificada e invalidação das avaliações dependentes.

## Direção artística e valor de uma variante

O contrato da direção deverá identificar os efeitos escolhidos como essenciais para a experiência, seus papéis no conteúdo, relações entre regiões e critérios de julgamento. A escolha poderá ser uma preservação, uma transformação ou uma remoção justificada pelo projeto destinatário.

Um eixo P1 deverá declarar o benefício esperado, a faixa, os mecanismos afetados, dependências, critérios de aceitação e riscos de descaracterização. A faixa poderá vir de evidência da referência ou de uma hipótese de projeto. A origem será explícita.

Uma proposta de variante deverá informar qual hipótese explora e o que a comparação verificará. Exemplos de valor incluem compreensão da informação, facilidade de acesso a um estado, clareza da hierarquia, qualidade do enquadramento e coerência do ritmo. Métricas automáticas poderão demonstrar parte desses resultados. A direção artística e a adequação editorial exigirão julgamento humano ou perceptual com escopo declarado.

A revisão perceptual independente deverá receber renderizações ou sequências de estados correspondentes, o resumo sanitizado da intenção e as transformações aprovadas. O histórico de raciocínio do builder e seu código ficarão fora desse contexto, conforme o isolamento já previsto no estágio 05. Um revisor humano poderá resolver julgamentos artísticos e lacunas que o crítico automático identifique.

Os operadores deverão respeitar dependências entre eixos. Por exemplo, alterar a largura tipográfica pode mudar a divisão em linhas e a duração da revelação. A proposta deverá atualizar essas dependências e sua verificação. Sortear parâmetros independentes em faixas gerais não será suficiente para caracterizar uma hipótese de valor.

Um compilador oferecerá as composições que consegue executar e comprovar. O planejamento poderá propor outras, mas a geração ficará condicionada ao suporte ou à implementação do mecanismo necessário. O contrato do site não deverá ser comprimido automaticamente para caber em duas receitas disponíveis.

## Integração com a arquitetura existente

| Área existente | Alteração planejada | Comportamento que deve ser preservado |
| --- | --- | --- |
| `src/core/ui-ux-extractor.js` | Descoberta por mecanismo e sinais tipográficos reais. Limites de resumo deixam de eliminar o contexto tipado. | Diagnósticos legíveis e extração parcial identificada. |
| `src/cdp/kinetic-timeline-interceptor.js` | Evidência de callbacks, relações, unidades e propriedades indiretas. | Captura existente de animações e recursos, com encerramento previsível. |
| `src/capture/` | Estender observação, amostragem e replay conforme a capacidade dos adaptadores. | Regressões de trilho, scroll interno, pseudo-elementos, width e estados já suportados. |
| `icm/_core/contracts.js` e schema DNA-IR | Tipar mecanismos, cobertura, dependências e decisões. | Leitura dos artefatos legados e diagnóstico de sua qualificação. |
| `src/extractors/dna-ir-compiler.js` e `ingestion-brief.js` | Integridade dos contratos e L0 com acesso ao L1 consumível. | Compilação reproduzível, limite do L0 e origem dos dados. |
| `src/design/reference-art-direction.js`, `art-direction-ir.js` e `variant-operators.js` | Generalizar escopo, regras, eixos e recibos por contrato. | Aprovações e revisões históricas continuam vinculadas aos seus conteúdos originais. |
| `src/pipeline/transmuter.js` e `src/compiler/` | Manifesto de consumo e capacidades por mecanismo. | Artefatos imutáveis, reutilização de renderers e conteúdo isolado por cliente. |
| `src/qa/`, `src/gates/` e mecanismos de promoção existentes | Acrescentar conformidade estrutural, tipográfica e dinâmica ao processo de qualificação. | Gates técnicos, contraste, independência de revisão e verificações de origem existentes. |
| CLI, MCP, pipeline e bancada | Exigir a mesma autoridade de prontidão e promoção nos pontos públicos de geração. | Inspeção e reprodução de resultados históricos com seu escopo de verificação. |

O núcleo global conterá os contratos e critérios de verificação. Seletores, números, mídia e decisões da Elyse permanecerão como dados da referência e casos de regressão. Uma regra baseada no nome de um cliente ou hostname será substituída pelo contrato que explica o comportamento necessário.

O ICM continuará governando roteamento de contexto e isolamento. A compilação poderá usar AST, componentes ou outro renderer certificado para o contrato escolhido. A equivalência dos caminhos alternativos precisará passar pelos mesmos portões.

## Ordem de entrega e provas de cada incremento

1. **Schemas e decisões.** Tipar o contrato comum, qualificação e relatório de gate. Criar regressões que rejeitem unidade ambígua, campo obrigatório sem evidência e falha obrigatória escondida por nota agregada. Uma revisão de schema deverá demonstrar leitura dos artefatos antigos.
2. **Descoberta e captura.** Corrigir o sinal de SplitText e a perda de targets/propriedades. Acrescentar registros de contêineres e capacidades por adaptador. Um fixture independente de biblioteca deverá encontrar a mesma relação observável que um fixture de biblioteca conhecida.
3. **DNA-IR e contexto.** Provar round trip de máscara customizada, sequência por linha, unidade relativa e scroll interno. O contexto entregue ao compilador deverá conter os contratos requeridos. A ausência de L1 em um uso dependente deverá reprovar.
4. **Derivação e conteúdo.** Exigir destinação de mecanismos e declarar os fundamentos de P0/P1. Uma substituição de mídia ou estrutura deverá ser rastreada até a decisão do projeto. O schema de conteúdo deverá comportar entidades, vistas e relações necessárias.
5. **Gates e base.** Implementar os comparadores antes de aceitar a reprodução dos mecanismos. Usar regressões que removam um efeito, mudem sua unidade ou substituam sua estrutura. A base deverá passar também com conteúdo real, resize e estados integrados.
6. **Autoridade comum.** Fazer os pontos públicos de geração validarem G9. Requisições por CLI, MCP e bancada deverão concordar quando o recibo estiver ausente, vencido por dependência ou baseado em gate incompleto.
7. **Operadores e comparação.** Gerar specs somente a partir de contratos qualificados. Exigir hipótese de valor e eixos sustentados. Candidatos serão comparados por estado/breakpoint e submetidos aos gates finais e à revisão perceptual independente.
8. **Generalização e diretivas.** Executar a matriz de aceitação, avaliar a Elyse pelos dados existentes e qualificar outra referência de família distinta. Atualizar ICM, regras dos agentes e skills para expressarem os contratos e suas exceções verificáveis.

Cada alteração de comportamento terá uma regressão que demonstra a perda antes da correção. Os testes devem usar resultados esperados independentes da implementação. A etapa final incluirá lint, testes direcionados e testes MCP quando seus pontos de entrada forem alterados, conforme o contrato do repositório.

## Rastreabilidade dos achados da Elyse

| Achado da auditoria | Correção global | Gates responsáveis |
| --- | --- | --- |
| W01 Decomposição incompleta no build | Contrato por mecanismo e artefato-base que comprova as relações escolhidas. | G1–G8 |
| W02 Caminho paralelo de composição | Capacidades e autoridade comuns para todos os renderers e pontos públicos. | G3, G4, G9 |
| W03 Sinal incorreto de SplitText | Detecção apoiada em segmentação, máscaras e estados observados. | G1 |
| W04 Resumo destrutivo de parâmetros | Evidência íntegra e round trip de propriedades, unidades e relações. | G1, G2 |
| W05 Taxonomia padrão de baixa confiança | Classificação por mecanismo com incerteza explícita. | G1, G2 |
| W06 Evidência com pouco consumo | L1 consumível e manifesto campo → consumidor → alvo → comparador. | G2, G4 |
| W07 Faixas P1 que normalizam a direção | Contrato do destino, origem dos eixos e verificação dos papéis tipográficos. | G3, G6 |
| W08 Cobertura por seletor | Relações e propriedades medidas no artefato. | G5, G6, G7 |
| W09 Regressões que aceitam substituições fracas | Esperados independentes e casos de perda deliberada. | G5–G8 |
| W10 Revisão perceptual fora da passagem | Prontidão da base e avaliação independente dos candidatos. | G9, G10 |
| W11 Poucos critérios positivos de valor | Hipótese de derivação, critérios de comparação e julgamento artístico. | G3, G10 |
| W12 Pressões genéricas das diretivas | Regras locais justificadas e conflitos resolvidos na direção do projeto. | G3, G9 |
| W13 Defeitos da própria referência | Decisões de reparo e regressões de interrupção/retomada. | G3, G8 |

## Matriz de regressões e aceitação global

| Caso | Evidência de aceite | Mutação que precisa reprovar |
| --- | --- | --- |
| Site editorial estático | Regiões, papéis tipográficos e conteúdo correspondem ao destino. | Apagar um papel obrigatório ou declarar movimento existente sem evidência. |
| Revelação por caracteres/palavras/linhas | Segmentação, máscaras, sequência e fim da entrada são observados. | Aplicar um fade único ao bloco inteiro. |
| Máscara gerida por callback | A ligação entre estado numérico, contêiner e cobertura aparece no IR e no artefato. | Medir apenas o img filho e perder o gradiente. |
| Sticky e scroll aninhado | Coordenadas, pausas, retomadas e isolamento correspondem ao contrato. | Usar scroll da página para mover uma trilha cujo driver é interno. |
| Progresso responsivo | As condições e o eixo correto são observados nos lados da fronteira. | Preservar height onde o contrato mobile pede width. |
| Tipografia com conteúdo próprio | Papéis e proporções aprovados sobrevivem a texto real e fonte carregada. | Aplicar uma escala geral que elimina o contraste P0 entre papéis. |
| Galeria ou componente com estado | Transições, direção, seleção, foco e trajetória exigida correspondem. | Passar por 0,1,0 usando painéis estáticos quando o movimento de trilho é obrigatório. |
| Conteúdo dinâmico/virtualizado | Entidades lógicas, estados de carga e relações sobrevivem à montagem dos nós. | Confundir nós reciclados ou clones com novas entidades. |
| SVG/canvas/WebGL | O adaptador demonstra os observáveis exigidos ou registra o limite. | Declarar suporte suficiente apenas pela presença de canvas. |
| Mudança de modalidade | Hover, toque, teclado e movimento reduzido seguem seus contratos aplicáveis. | Usar apenas a largura como proxy de todas as modalidades. |
| Referência defeituosa | A decisão de reparo e seu estado final são verificados. | Tratar triggers permanentemente desabilitados como resultado aprovado. |
| Artefato ou decisão alterados | Os recibos dependentes deixam de autorizar geração até nova avaliação. | Reutilizar um pass de outra revisão ou de outro escopo. |

Os primeiros testes poderão usar fixtures locais pequenos. A Elyse será um caso de integração do conjunto encontrado na auditoria. Uma segunda referência e a matriz heterogênea deverão comprovar que os mecanismos e gates independem dos seletores da Elyse. A sequência inicial respeitará a restrição vigente de execução da OP-XY.

## Decisões arquiteturais e trade-offs

| Decisão proposta | Alternativa considerada | Consequência e condição de revisão |
| --- | --- | --- |
| Núcleo por mecanismo, com adaptadores de evidência e execução. | Um template e uma taxonomia para cada site. | Aumenta o trabalho de descrever capacidades. Permite reuso por comportamento. Reavaliar os limites dos adaptadores quando surgir um mecanismo sem observáveis suficientes. |
| Contratos da referência, do destino e da derivação relacionados. | Um único DNA sobrescrito ao adaptar. | Mantém mais revisões e evita perder a distinção entre fato e decisão. Revisitar o particionamento conforme o custo de contexto e armazenamento. |
| DNA-IR tipado como interface de consumo. | Notas em provenance com checks de seletor. | Exige migração dos consumidores. Produz erros localizados e evita que metadados sejam confundidos com implementação. |
| Base conforme antes da liberação de variantes. | Explorar variantes com fidelidade desconhecida. | Antecipa custo de prova e reduz retrabalho. Permite planejamento de recuperação durante a construção da base. |
| Uma autoridade de prontidão nos pontos públicos de geração. | Validações particulares por script ou cliente. | Exige integração dos pontos de entrada existentes. Mantém inspeção histórica e limita os recibos ao escopo certificado. |
| Comparadores objetivos mais revisão perceptual independente. | Aprovação por screenshot final ou por uma pontuação única. | Aumenta a necessidade de evidências e de revisão em decisões editoriais. Permite localizar as partes automatizadas e as partes que exigem julgamento. |

## Migração e manutenção

Os artefatos atuais continuarão disponíveis para inspeção e reprodução de sua versão. A leitura legada deverá indicar quais qualificações possui. Um artefato antigo sem os novos contratos poderá ser auditado e migrado, produzindo outra revisão com a proveniência preservada.

A aprovação de uma revisão histórica não será reutilizada como aprovação automática de fatos ou decisões novos. O plano deverá integrar os mecanismos existentes de revisão e promoção, mantendo os registros originais e verificando o escopo exato dos recibos.

Mudanças em evidência, contrato, conteúdo, assets, compilador ou ambiente suportado invalidarão apenas as provas dependentes, conforme o grafo do manifesto. O cache de resultados usará esse conjunto de dependências. Recompilação, avaliação e rollback deverão apontar para artefatos imutáveis.

Novas evidências poderão reabrir um contrato antes tratado como estável. O inventário deverá registrar mecanismos recém-descobertos, impactos nos P0/P1 e avaliações afetadas. Um limite de captura aumentado não poderá transformar silenciosamente uma aprovação parcial em aprovação integral.

As diretivas globais deverão exigir esses vínculos e deixar as escolhas artísticas no contrato do projeto. Limites genéricos de tamanho, movimento e propriedades de animação serão orientações contextualizadas. Decisões que preservem um efeito mais complexo precisarão demonstrar legibilidade, acesso e orçamento de execução no seu ambiente.

## Critério para liberar o próximo ciclo

O próximo ciclo de variantes poderá começar quando cada mecanismo exigido pelo destino tiver evidência suficiente, representação íntegra, decisão de derivação, suporte declarado, consumo comprovado e conformidade na base. Os P0 deverão passar em todos os cenários que lhes forem aplicáveis.

A decisão de qual variante agrega mais valor continuará humana. O relatório de comparação deverá expor o ganho pretendido, a evidência obtida e as perdas permitidas pela decisão artística. A infraestrutura impedirá que uma lacuna técnica seja apresentada como uma escolha de design já comprovada.

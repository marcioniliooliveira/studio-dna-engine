(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.DnaWorkbenchStore = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const WORKBENCH_MODES = Object.freeze([
    { id: 'briefing', index: 1, label: '1. Briefing & Fatos' },
    { id: 'references', index: 2, label: '2. Referências (70/30)' },
    { id: 'map-direction', index: 3, label: '3. Mapa & Direção' },
    { id: 'section-studio', index: 4, label: '4. Estúdio de Seção' },
    { id: 'preview-qa', index: 5, label: '5. Preview & QA' }
  ]);

  const DISCLOSURE_LEVELS = Object.freeze({
    1: { id: 1, key: 'guided', label: 'Nível 1: Guiado', leftWidthPx: 0, rightWidthPx: 0 },
    2: { id: 2, key: 'art-director', label: 'Nível 2: Diretor de Arte', leftWidthPx: 0, rightWidthPx: 300 },
    3: { id: 3, key: 'pro-engineer', label: 'Nível 3: Modo Pro', leftWidthPx: 260, rightWidthPx: 300 }
  });

  const SECTION_ROWS = Object.freeze([
    'Hero', 'Cards', 'Projects', 'Reviews', 'Tabs', 'Footer', 'About', 'Animation'
  ]);

  const ATOM_ROWS = Object.freeze([
    'Typography', 'Layouts', 'Images', 'Graphic'
  ]);

  const ATTRACTION_CHIPS = Object.freeze([
    { id: 'layout', label: 'Disposição / Layout' },
    { id: 'typography', label: 'Tamanho e Estilo das Letras' },
    { id: 'motion', label: 'Animação / Movimento' },
    { id: 'color', label: 'Cores e Contraste' }
  ]);

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createInitialState(seed = {}) {
    return {
      mode: 'briefing',
      disclosureLevel: 1,
      project: {
        clientScope: seed.clientScope || 'novo-projeto',
        brandName: seed.brandName || '',
        overviewProse: seed.overviewProse || '',
        audience: seed.audience || '',
        tone: seed.tone || '',
        archetype: seed.archetype || 'landing-page',
        clientUrl: seed.clientUrl || '',
        factsP0: Array.isArray(seed.factsP0) ? seed.factsP0 : [],
        clientMediaAssets: Array.isArray(seed.clientMediaAssets) ? seed.clientMediaAssets : []
      },
      referenceBoard: {
        globalBaseHost: null,       // Máximo 1 (Autoridade 70-80%)
        scopedDonations: [],        // Máximo 5 (Mecânicas 20-30%)
        cards: []                   // { id, drawer, role: 'base'|'donation', sourceUrl, mediaType, previewUrl, chips, note, forensicPayload }
      },
      pageMap: {
        sections: [
          { sectionId: 'hero', label: 'Hero', polarity: 'dark', requiredMediaSlots: 2, minItems: 1, clientItemsCount: 1, fallbackStrategy: 'reflow-grid' },
          { sectionId: 'about', label: 'Manifesto / Sobre', polarity: 'light', requiredMediaSlots: 2, minItems: 1, clientItemsCount: 1, fallbackStrategy: 'reflow-grid' },
          { sectionId: 'projects', label: 'Projetos / Obras', polarity: 'sand', requiredMediaSlots: 4, minItems: 8, clientItemsCount: 4, fallbackStrategy: 'duplicate-ring' },
          { sectionId: 'footer', label: 'Contato & Rodapé', polarity: 'dark', requiredMediaSlots: 0, minItems: 1, clientItemsCount: 1, fallbackStrategy: 'reflow-grid' }
        ],
        conflictResolutions: {}
      },
      direction: {
        proposalsH02: [],
        selectedDirectionId: null,
        spectrums: {
          visualTemperament: 6,
          informationDensity: 4,
          typeScaleContrast: 7,
          geometricRigidity: 6,
          kineticEnergy: 7,
          commercialPosture: 5
        }
      },
      sectionStudio: {
        activeSectionId: 'hero',
        variantsBySection: {},      // { [sectionId]: [ { variantId, operator, html, css, previewUrl } ] }
        selectedVariantBySection: {},
        lockedSections: {}          // { [sectionId]: { variantId, artifactHash, lockedAt } }
      },
      qaReport: null
    };
  }

  /**
   * Calcula conflitos pré-geração (Conflict Gate Visual):
   * - Falta de fotos únicas do cliente frente aos slots exigidos pela página
   * - Cardinalidade insuficiente de itens do cliente frente a componentes matemáticos (ex.: 14 -> 8)
   */
  function evaluateConflictGate(state) {
    const conflicts = [];
    const totalMediaNeeded = state.pageMap.sections.reduce(
      (acc, s) => acc + (Number(s.requiredMediaSlots) || 0),
      0
    );
    const availableMedia = (state.project.clientMediaAssets || []).length;

    if (totalMediaNeeded > availableMedia) {
      const id = 'conflict-media-shortage';
      conflicts.push({
        id,
        type: 'MEDIA_SLOT_SHORTAGE',
        severity: 'warning',
        message: `O layout atual exige ${totalMediaNeeded} mídias únicas, mas o projeto possui ${availableMedia}.`,
        recommendedActions: ['upload-more-media', 'reduce-media-slots-in-variant'],
        resolvedBy: state.pageMap.conflictResolutions[id] || null
      });
    }

    for (const sec of state.pageMap.sections) {
      if ((sec.clientItemsCount || 0) < (sec.minItems || 1)) {
        const id = `conflict-cardinality-${sec.sectionId}`;
        conflicts.push({
          id,
          type: 'CARDINALITY_SHORTAGE',
          sectionId: sec.sectionId,
          severity: 'warning',
          message: `A seção "${sec.label}" requer mínimo de ${sec.minItems} itens para continuidade visual, mas há ${sec.clientItemsCount}.`,
          recommendedActions: [sec.fallbackStrategy || 'reflow-grid', 'duplicate-ring', 'disable-pin'],
          resolvedBy: state.pageMap.conflictResolutions[id] || null
        });
      }
    }

    return {
      totalConflicts: conflicts.length,
      unresolvedCount: conflicts.filter((c) => !c.resolvedBy).length,
      conflicts
    };
  }

  function createWorkbenchStore(initialSeed = {}) {
    let state = createInitialState(initialSeed);
    const undoStack = [];
    const redoStack = [];
    const listeners = new Set();

    function notify() {
      const snap = getState();
      listeners.forEach((fn) => fn(snap));
    }

    function commit(mutatorFn, label = 'mutation') {
      undoStack.push({ label, snapshot: deepClone(state) });
      if (undoStack.length > 50) undoStack.shift();
      redoStack.length = 0;
      mutatorFn(state);
      notify();
    }

    function getState() {
      return {
        ...deepClone(state),
        computed: {
          disclosureConfig: DISCLOSURE_LEVELS[state.disclosureLevel] || DISCLOSURE_LEVELS[1],
          conflictGate: evaluateConflictGate(state),
          canUndo: undoStack.length > 0,
          canRedo: redoStack.length > 0
        }
      };
    }

    return {
      WORKBENCH_MODES,
      DISCLOSURE_LEVELS,
      SECTION_ROWS,
      ATOM_ROWS,
      ATTRACTION_CHIPS,

      getState,

      subscribe(fn) {
        listeners.add(fn);
        return () => listeners.delete(fn);
      },

      setMode(modeId) {
        if (!WORKBENCH_MODES.some((m) => m.id === modeId)) {
          throw new Error(`INVALID_WORKBENCH_MODE:${modeId}`);
        }
        commit((s) => {
          s.mode = modeId;
        }, `mode:${modeId}`);
      },

      setDisclosureLevel(level) {
        const numeric = Number(level);
        if (!DISCLOSURE_LEVELS[numeric]) {
          throw new Error(`INVALID_DISCLOSURE_LEVEL:${level}`);
        }
        commit((s) => {
          s.disclosureLevel = numeric;
        }, `disclosure:${numeric}`);
      },

      updateProject(patch) {
        commit((s) => {
          s.project = { ...s.project, ...patch };
        }, 'update-project');
      },

      /**
       * Adiciona referência ao Board Taxonômico aplicando a regra anti-Frankenstein 70/30:
       * - Apenas 1 `globalBaseHost` pode ser Base Principal (70-80%);
       * - Ao promover nova Base, a anterior é rebaixada automaticamente para doação ou substituída;
       * - Máximo de 5 doações pontuais de mecânica (20-30%).
       */
      addReferenceCard(cardInput) {
        const drawer = cardInput.drawer;
        if (!SECTION_ROWS.includes(drawer) && !ATOM_ROWS.includes(drawer)) {
          throw new Error(`INVALID_TAXONOMY_DRAWER:${drawer}`);
        }

        const role = cardInput.role === 'base' ? 'base' : 'donation';
        const id = cardInput.id || `ref-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

        commit((s) => {
          if (role === 'base') {
            // Rebaixa base anterior para manter unicidade estrita de globalBaseHost
            s.referenceBoard.cards.forEach((c) => {
              if (c.role === 'base') c.role = 'donation';
            });
            s.referenceBoard.globalBaseHost = {
              sourceUrl: cardInput.sourceUrl || 'local-upload',
              cardId: id,
              authorityShare: 0.75
            };
          } else {
            const uniqueDonors = new Set(s.referenceBoard.scopedDonations.map((d) => d.sourceUrl));
            if (uniqueDonors.size >= 5 && !uniqueDonors.has(cardInput.sourceUrl)) {
              throw new Error('MAX_SCOPED_DONATIONS_REACHED_5');
            }
            s.referenceBoard.scopedDonations.push({
              cardId: id,
              drawer,
              sourceUrl: cardInput.sourceUrl || 'local-upload',
              chips: cardInput.chips || []
            });
          }

          s.referenceBoard.cards.push({
            id,
            drawer,
            role,
            sourceUrl: cardInput.sourceUrl || 'local-upload',
            mediaType: cardInput.mediaType || 'live-capture', // live-capture | video | gif | lottie
            previewUrl: cardInput.previewUrl || null,
            chips: Array.isArray(cardInput.chips) ? cardInput.chips : [],
            note: String(cardInput.note || ''),
            forensicPayload: cardInput.forensicPayload || null
          });
        }, `add-ref:${drawer}`);

        return id;
      },

      resolveConflict(conflictId, strategy) {
        commit((s) => {
          s.pageMap.conflictResolutions[conflictId] = {
            strategy,
            resolvedAt: new Date().toISOString()
          };
        }, `resolve-conflict:${conflictId}`);
      },

      setDirectionProposals(proposalsH02) {
        commit((s) => {
          s.direction.proposalsH02 = proposalsH02;
          if (!s.direction.selectedDirectionId && proposalsH02.length > 0) {
            s.direction.selectedDirectionId = proposalsH02[0].directionId;
          }
        }, 'set-h02-proposals');
      },

      selectDirection(directionId) {
        commit((s) => {
          s.direction.selectedDirectionId = directionId;
        }, `select-direction:${directionId}`);
      },

      updateSpectrum(key, value) {
        const clamped = Math.max(0, Math.min(10, Number(value) || 0));
        commit((s) => {
          s.direction.spectrums[key] = clamped;
        }, `spectrum:${key}`);
      },

      setActiveSection(sectionId) {
        commit((s) => {
          s.sectionStudio.activeSectionId = sectionId;
        }, `active-section:${sectionId}`);
      },

      setSectionVariants(sectionId, variants) {
        if (state.sectionStudio.lockedSections[sectionId]) {
          throw new Error(`SECTION_LOCKED_IMMUTABLE:${sectionId}`);
        }
        commit((s) => {
          s.sectionStudio.variantsBySection[sectionId] = variants;
          if (variants.length > 0) {
            s.sectionStudio.selectedVariantBySection[sectionId] = variants[0].variantId;
          }
        }, `set-variants:${sectionId}`);
      },

      selectVariant(sectionId, variantId) {
        if (state.sectionStudio.lockedSections[sectionId]) {
          throw new Error(`SECTION_LOCKED_IMMUTABLE:${sectionId}`);
        }
        commit((s) => {
          s.sectionStudio.selectedVariantBySection[sectionId] = variantId;
        }, `select-variant:${sectionId}`);
      },

      lockSection(sectionId, lockProof) {
        if (!lockProof || !lockProof.artifactHash) {
          throw new Error('CAPSULE_LOCK_REQUIRES_ARTIFACT_HASH');
        }
        commit((s) => {
          s.sectionStudio.lockedSections[sectionId] = {
            variantId: lockProof.variantId || s.sectionStudio.selectedVariantBySection[sectionId] || 'selected',
            artifactHash: lockProof.artifactHash,
            lockedAt: lockProof.lockedAt || new Date().toISOString()
          };
        }, `lock-section:${sectionId}`);
      },

      unlockSection(sectionId) {
        commit((s) => {
          delete s.sectionStudio.lockedSections[sectionId];
        }, `unlock-section:${sectionId}`);
      },

      undo() {
        if (undoStack.length === 0) return false;
        const prev = undoStack.pop();
        redoStack.push({ label: prev.label, snapshot: deepClone(state) });
        state = prev.snapshot;
        notify();
        return true;
      },

      redo() {
        if (redoStack.length === 0) return false;
        const next = redoStack.pop();
        undoStack.push({ label: next.label, snapshot: deepClone(state) });
        state = next.snapshot;
        notify();
        return true;
      }
    };
  }

  return {
    WORKBENCH_MODES,
    DISCLOSURE_LEVELS,
    SECTION_ROWS,
    ATOM_ROWS,
    ATTRACTION_CHIPS,
    evaluateConflictGate,
    createWorkbenchStore
  };
});

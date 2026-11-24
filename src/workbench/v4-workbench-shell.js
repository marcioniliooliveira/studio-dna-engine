(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.DnaWorkbenchShell = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Sincroniza as variáveis de geometria do Framer "Fresco" UI (:root)
   * conforme o nível de Progressive Disclosure selecionado (1, 2 ou 3).
   */
  function applyDisclosureLayoutTokens(doc, disclosureConfig) {
    if (!doc || !doc.documentElement) return;
    const rootStyle = doc.documentElement.style;
    rootStyle.setProperty('--framerInternalUI-tabContentWidth', `${disclosureConfig.leftWidthPx}px`);
    rootStyle.setProperty('--framerInternalUI-rightPanelWidth', `${disclosureConfig.rightWidthPx}px`);
    doc.documentElement.setAttribute('data-dna-disclosure', disclosureConfig.key);
  }

  function renderModeBody(state) {
    if (state.mode === 'briefing') {
      const p = state.project;
      return `
        <section class="dna-v4-panel" data-mode-view="briefing">
          <h2 style="font-size:20px;font-weight:550;margin:0 0 6px;">Visão Geral do Projeto</h2>
          <p style="color:#888;margin:0 0 18px;">Comece em branco: descreva a intenção real e informe a URL do cliente (se existir) para travar os fatos verificáveis.</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px;">
            <label class="dna-field"><span>Nome da Marca</span><input data-bind="brandName" value="${escapeHtml(p.brandName)}" placeholder="Ex.: Jean Pacheco Engenharia"></label>
            <label class="dna-field"><span>Slug do Workspace</span><input data-bind="clientScope" value="${escapeHtml(p.clientScope)}" placeholder="jean-pacheco"></label>
          </div>
          <label class="dna-field" style="margin-bottom:12px;">
            <span>O que vamos construir? (Prosa de Intenção)</span>
            <textarea data-bind="overviewProse" rows="3" placeholder="Ex.: Site institucional editorial de alto padrão para engenharia civil residencial...">${escapeHtml(p.overviewProse)}</textarea>
          </label>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px;">
            <label class="dna-field"><span>URL Atual do Cliente (Extração Factual P0)</span><input data-bind="clientUrl" value="${escapeHtml(p.clientUrl)}" placeholder="https://..."></label>
            <label class="dna-field"><span>Público & Tom de Voz</span><input data-bind="tone" value="${escapeHtml(p.tone)}" placeholder="Sóbrio, técnico, zero clichê"></label>
          </div>
          <button type="button" class="dna-btn-primary" data-action="go-mode" data-target="references">Avançar para Board de Referências (70/30) →</button>
        </section>
      `;
    }

    if (state.mode === 'references') {
      const base = state.referenceBoard.globalBaseHost;
      const cards = state.referenceBoard.cards;
      const renderRow = (drawer) => {
        const rowCards = cards.filter((c) => c.drawer === drawer);
        return `
          <div class="dna-tax-row" data-drawer="${drawer}">
            <div class="dna-tax-row-header">
              <strong>${drawer}</strong>
              <span style="color:#777;font-size:11px;">${rowCards.length} item(ns)</span>
            </div>
            <div class="dna-tax-cards">
              ${
                rowCards.length === 0
                  ? `<div class="dna-ghost-slot">Slot vazio — clique em "Capturar de Site Real" ou arraste vídeo/GIF</div>`
                  : rowCards
                      .map(
                        (c) => `
                  <article class="dna-ref-card" data-role="${c.role}">
                    <div class="dna-ref-badge">${c.role === 'base' ? '★ Base Principal (70%)' : 'Doação de Mecânica (30%)'}</div>
                    ${c.note ? `<p class="dna-ref-note">"${escapeHtml(c.note)}"</p>` : ''}
                    <div class="dna-ref-meta">${escapeHtml(c.sourceUrl)}</div>
                    <div class="dna-ref-chips">${(c.chips || []).map((ch) => `<span>${escapeHtml(ch)}</span>`).join('')}</div>
                  </article>`
                      )
                      .join('')
              }
            </div>
          </div>
        `;
      };

      const sectionRows = ['Hero', 'Cards', 'Projects', 'Reviews', 'Tabs', 'Footer', 'About', 'Animation'];
      const atomRows = ['Typography', 'Layouts', 'Images', 'Graphic'];

      return `
        <section class="dna-v4-board" data-mode-view="references">
          <div class="dna-board-toolbar">
            <div>
              <strong>Board Taxonômico de Referências</strong>
              <span style="margin-left:10px;color:${base ? '#4ade80' : '#f59e0b'};font-size:12px;">
                ${base ? `Base Principal (70%): ${escapeHtml(base.sourceUrl)}` : 'Nenhuma Base Principal (70%) definida ainda'}
              </span>
            </div>
            <div style="display:flex;gap:8px;">
              <input data-ref-url-input placeholder="https://referencia.com" style="width:260px;height:30px;background:#171717;border:1px solid #2b2b2b;border-radius:8px;color:#fff;padding:0 10px;">
              <button type="button" class="dna-btn-primary" data-action="open-inspector">Capturar de Site Real</button>
              <button type="button" class="dna-btn-secondary" data-action="go-mode" data-target="map-direction">Mapa & Direção →</button>
            </div>
          </div>
          <div data-inspector-host style="display:none;margin-bottom:14px;border:1px solid #0099ff;border-radius:12px;overflow:hidden;height:420px;">
            <iframe data-inspector-iframe style="width:100%;height:100%;border:none;background:#fff;"></iframe>
          </div>
          <div style="display:grid;grid-template-columns:1.4fr 1fr;gap:16px;">
            <div><h3 class="dna-col-title">Seções do Site (Jornada Vertical)</h3>${sectionRows.map(renderRow).join('')}</div>
            <div><h3 class="dna-col-title">Ingredientes Globais (Átomos)</h3>${atomRows.map(renderRow).join('')}</div>
          </div>
        </section>
      `;
    }

    if (state.mode === 'map-direction') {
      const cg = state.computed.conflictGate;
      const proposals = state.direction.proposalsH02 || [];
      return `
        <section class="dna-v4-panel" data-mode-view="map-direction">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <h2 style="font-size:18px;margin:0;">Mapa da Página, Conflict Gate & 3 Direções Visuais (H02)</h2>
            <button type="button" class="dna-btn-primary" data-action="propose-h02">Gerar 3 Direções (H02)</button>
          </div>
          <div class="dna-conflict-box" data-conflict-count="${cg.unresolvedCount}" style="margin-bottom:16px;">
            <strong>Conflict Gate Pré-Geração:</strong> ${cg.unresolvedCount} pendência(s)
            ${cg.conflicts
              .map(
                (c) => `
              <div class="dna-conflict-item" data-resolved="${Boolean(c.resolvedBy)}">
                <span>${escapeHtml(c.message)}</span>
                ${
                  c.resolvedBy
                    ? `<em style="color:#4ade80;">Resolvido: ${escapeHtml(c.resolvedBy.strategy)}</em>`
                    : `<div style="display:flex;gap:6px;">${c.recommendedActions
                        .map(
                          (act) =>
                            `<button type="button" class="dna-btn-mini" data-action="resolve-conflict" data-conflict-id="${c.id}" data-strategy="${act}">${act}</button>`
                        )
                        .join('')}</div>`
                }
              </div>`
              )
              .join('')}
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:16px;">
            ${
              proposals.length === 0
                ? `<div class="dna-ghost-slot" style="grid-column:span 3;">Clique em "Gerar 3 Direções (H02)" para comparar 3 paletas Paint/Job antes de compilar seções.</div>`
                : proposals
                    .map((d) => {
                      const active = d.directionId === state.direction.selectedDirectionId;
                      return `
                <article class="dna-dir-card" data-selected="${active}" data-action="select-direction" data-direction-id="${d.directionId}">
                  <strong>${escapeHtml(d.label)}</strong>
                  <div style="display:flex;gap:4px;margin:8px 0;">
                    ${Object.values(d.tokens.paint || {})
                      .map((hex) => `<span style="width:20px;height:20px;border-radius:4px;background:${hex};border:1px solid #333;"></span>`)
                      .join('')}
                  </div>
                  <small style="color:#888;">Ritmo: ${(d.artDirectionIR?.aestheticSignature?.surfaceCadence || []).join(' → ')}</small>
                </article>`;
                    })
                    .join('')
            }
          </div>
          <button type="button" class="dna-btn-primary" data-action="go-mode" data-target="section-studio">Abrir Estúdio de Seção (3 Variantes) →</button>
        </section>
      `;
    }

    if (state.mode === 'section-studio') {
      const secId = state.sectionStudio.activeSectionId;
      const variants = state.sectionStudio.variantsBySection[secId] || [];
      const selectedVar = state.sectionStudio.selectedVariantBySection[secId];
      const lockInfo = state.sectionStudio.lockedSections[secId];
      return `
        <section class="dna-v4-board" data-mode-view="section-studio">
          <div class="dna-board-toolbar">
            <div>
              <strong>Estúdio de Seção: <code>${escapeHtml(secId)}</code></strong>
              ${lockInfo ? `<span style="margin-left:10px;color:#4ade80;">🔒 Travada (${lockInfo.artifactHash.slice(0, 10)})</span>` : ''}
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="dna-btn-secondary" data-action="generate-variants" ${lockInfo ? 'disabled' : ''}>Gerar 3 Variantes Ortogonais</button>
              <button type="button" class="dna-btn-primary" data-action="lock-section" ${lockInfo ? 'disabled' : ''}>Aprovar e Travar Seção (Capsule Lock)</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;">
            ${
              variants.length === 0
                ? `<div class="dna-ghost-slot" style="grid-column:span 3;">Clique em "Gerar 3 Variantes Ortogonais" para comparar A (Fiel), B (Editorial) e C (Mídia/Espacial) lado a lado.</div>`
                : variants
                    .map((v) => {
                      const active = v.variantId === selectedVar;
                      return `
                <article class="dna-variant-card" data-selected="${active}" data-action="select-variant" data-variant-id="${v.variantId}">
                  <div style="font-weight:600;margin-bottom:6px;">${escapeHtml(v.operator?.label || v.variantId)}</div>
                  <p style="font-size:12px;color:#999;margin:0 0 8px;">${escapeHtml(v.operator?.structuralDelta || '')}</p>
                  <code style="font-size:10px;color:#60a5fa;">${escapeHtml(v.evaluationContract?.fidelityLevel || 'art-direction-faithful')}</code>
                </article>`;
                    })
                    .join('')
            }
          </div>
        </section>
      `;
    }

    // Modo 5: Preview & QA
    const lockedCount = Object.keys(state.sectionStudio.lockedSections).length;
    return `
      <section class="dna-v4-panel" data-mode-view="preview-qa">
        <h2 style="font-size:18px;margin:0 0 8px;">Montagem, QA Determinístico (N0/N1/N2) & Entrega</h2>
        <p style="color:#888;margin:0 0 14px;">Seções travadas com SHA-256 (Capsule Lock): <strong>${lockedCount}</strong></p>
        <pre style="background:#0e0e0e;border:1px solid #222;border-radius:10px;padding:12px;font-size:11px;overflow:auto;">${escapeHtml(
          JSON.stringify(state.sectionStudio.lockedSections, null, 2)
        )}</pre>
      </section>
    `;
  }

  function mountWorkbenchShell({ doc, mountNode, store, apiBaseUrl = '' }) {
    if (!doc || !mountNode || !store) {
      throw new Error('WORKBENCH_SHELL_MISSING_ARGS');
    }

    const styleEl = doc.createElement('style');
    styleEl.textContent = `
      .dna-v4-topbar { display:flex; align-items:center; justify-content:space-between; height:44px; padding:0 14px; background:#111; border-bottom:1px solid #212121; font-family:Inter,system-ui,sans-serif; font-size:12px; color:#eee; }
      .dna-v4-tabs, .dna-v4-levels { display:flex; gap:4px; }
      .dna-tab-btn { height:28px; padding:0 10px; border-radius:8px; border:1px solid transparent; background:transparent; color:#999; cursor:pointer; font-size:12px; }
      .dna-tab-btn[data-active="true"] { background:#1f1f1f; border-color:#333; color:#fff; }
      .dna-v4-stage { padding:20px; color:#eee; font-family:Inter,system-ui,sans-serif; max-width:1280px; margin:0 auto; }
      .dna-v4-panel { background:#141414; border:1px solid #222; border-radius:14px; padding:20px; }
      .dna-field { display:flex; flex-direction:column; gap:4px; font-size:12px; color:#aaa; }
      .dna-field input, .dna-field textarea { background:#1b1b1b; border:1px solid #2d2d2d; border-radius:8px; color:#fff; padding:7px 10px; font-family:inherit; }
      .dna-btn-primary { height:30px; padding:0 12px; border-radius:8px; border:none; background:#0099ff; color:#fff; font-weight:550; cursor:pointer; }
      .dna-btn-secondary { height:30px; padding:0 12px; border-radius:8px; border:1px solid #333; background:#1c1c1c; color:#eee; cursor:pointer; }
      .dna-btn-mini { height:24px; padding:0 8px; border-radius:6px; border:1px solid #333; background:#222; color:#ddd; cursor:pointer; font-size:11px; }
      .dna-board-toolbar { display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; }
      .dna-col-title { font-size:12px; text-transform:uppercase; letter-spacing:0.06em; color:#777; margin:0 0 8px; }
      .dna-tax-row { background:#141414; border:1px solid #212121; border-radius:10px; padding:10px; margin-bottom:8px; }
      .dna-tax-row-header { display:flex; justify-content:space-between; margin-bottom:6px; font-size:12px; }
      .dna-ghost-slot { border:1px dashed #2e2e2e; border-radius:8px; padding:10px; color:#666; font-size:11px; }
      .dna-ref-card { background:#1b1b1b; border:1px solid #2e2e2e; border-radius:8px; padding:8px; margin-bottom:6px; }
      .dna-ref-card[data-role="base"] { border-color:#0099ff; }
      .dna-ref-badge { font-size:10px; font-weight:600; color:#60a5fa; margin-bottom:4px; }
      .dna-ref-note { margin:0 0 4px; font-size:12px; color:#eee; }
      .dna-ref-meta { font-size:10px; color:#777; }
      .dna-ref-chips { display:flex; gap:4px; margin-top:4px; }
      .dna-ref-chips span { background:#262626; padding:2px 6px; border-radius:4px; font-size:10px; color:#ccc; }
      .dna-conflict-box { background:#191510; border:1px solid #3d2e17; border-radius:10px; padding:12px; font-size:12px; }
      .dna-conflict-item { display:flex; justify-content:space-between; align-items:center; margin-top:8px; padding-top:8px; border-top:1px solid #2a2113; }
      .dna-dir-card, .dna-variant-card { background:#181818; border:1px solid #2b2b2b; border-radius:10px; padding:12px; cursor:pointer; }
      .dna-dir-card[data-selected="true"], .dna-variant-card[data-selected="true"] { border-color:#0099ff; background:#14212e; }
    `;
    doc.head.appendChild(styleEl);

    function render(state) {
      applyDisclosureLayoutTokens(doc, state.computed.disclosureConfig);
      mountNode.innerHTML = `
        <div class="dna-v4-topbar" data-dna-v4-topbar>
          <div class="dna-v4-tabs">
            ${store.WORKBENCH_MODES.map(
              (m) =>
                `<button type="button" class="dna-tab-btn" data-action="go-mode" data-target="${m.id}" data-active="${state.mode === m.id}">${m.label}</button>`
            ).join('')}
          </div>
          <div class="dna-v4-levels">
            ${[1, 2, 3]
              .map(
                (lvl) =>
                  `<button type="button" class="dna-tab-btn" data-action="set-level" data-level="${lvl}" data-active="${state.disclosureLevel === lvl}">${store.DISCLOSURE_LEVELS[lvl].label}</button>`
              )
              .join('')}
          </div>
        </div>
        <div class="dna-v4-stage">${renderModeBody(state)}</div>
      `;
    }

    // Escuta capturas enviadas pela Highlight Box dentro do iframe proxied
    if (typeof window !== 'undefined') {
      window.addEventListener('message', (ev) => {
        if (ev.data && ev.data.type === 'DNA_REFERENCE_CAPTURED' && ev.data.payload) {
          store.addReferenceCard(ev.data.payload);
        }
      });
    }

    mountNode.addEventListener('input', (e) => {
      const key = e.target.getAttribute('data-bind');
      if (key) store.updateProject({ [key]: e.target.value });
    });

    mountNode.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      const state = store.getState();

      if (action === 'go-mode') {
        store.setMode(btn.getAttribute('data-target'));
      } else if (action === 'set-level') {
        store.setDisclosureLevel(Number(btn.getAttribute('data-level')));
      } else if (action === 'open-inspector') {
        const input = mountNode.querySelector('[data-ref-url-input]');
        const host = mountNode.querySelector('[data-inspector-host]');
        const iframe = mountNode.querySelector('[data-inspector-iframe]');
        if (input && input.value.trim() && host && iframe) {
          host.style.display = 'block';
          iframe.src = `${apiBaseUrl}/api/v4/reference-proxy?url=${encodeURIComponent(input.value.trim())}`;
        }
      } else if (action === 'resolve-conflict') {
        store.resolveConflict(btn.getAttribute('data-conflict-id'), btn.getAttribute('data-strategy'));
      } else if (action === 'propose-h02') {
        const res = await fetch(`${apiBaseUrl}/api/v4/direction/propose`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            clientScope: state.project.clientScope || 'novo-projeto',
            brandName: state.project.brandName || 'Novo Projeto',
            referenceSlug: 'reference-base'
          })
        });
        if (res.ok) {
          const data = await res.json();
          store.setDirectionProposals(data.directions || []);
        }
      } else if (action === 'select-direction') {
        store.selectDirection(btn.getAttribute('data-direction-id'));
      } else if (action === 'generate-variants') {
        const secId = state.sectionStudio.activeSectionId;
        const res = await fetch(`${apiBaseUrl}/api/v4/section/variants`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            clientScope: state.project.clientScope || 'novo-projeto',
            sectionId: secId
          })
        });
        if (res.ok) {
          const data = await res.json();
          store.setSectionVariants(secId, data.specs || []);
        }
      } else if (action === 'select-variant') {
        store.selectVariant(state.sectionStudio.activeSectionId, btn.getAttribute('data-variant-id'));
      } else if (action === 'lock-section') {
        const secId = state.sectionStudio.activeSectionId;
        const varId = state.sectionStudio.selectedVariantBySection[secId] || `${secId}--variant-a-faithful`;
        const res = await fetch(`${apiBaseUrl}/api/v4/section/lock`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            clientScope: state.project.clientScope || 'novo-projeto',
            sectionId: secId,
            variantId: varId,
            html: `<section data-section="${secId}"><h1>${escapeHtml(state.project.brandName || 'Seção Aprovada')}</h1></section>`,
            css: `@layer base, shell, capsules, overrides; @layer capsules { @scope ([data-dna-capsule="${secId}"]) { :scope { color: inherit; } } }`
          })
        });
        if (res.ok) {
          const lockJson = await res.json();
          store.lockSection(secId, lockJson);
        }
      }
    });

    const unsubscribe = store.subscribe(render);
    render(store.getState());
    return { unsubscribe };
  }

  return {
    applyDisclosureLayoutTokens,
    renderModeBody,
    mountWorkbenchShell
  };
});

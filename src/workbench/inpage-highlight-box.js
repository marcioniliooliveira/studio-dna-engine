(() => {
  'use strict';

  if (typeof window === 'undefined' || window.__DNA_HIGHLIGHT_BOX_ACTIVE__) return;
  window.__DNA_HIGHLIGHT_BOX_ACTIVE__ = true;

  const DRAWERS = [
    'Hero', 'Cards', 'Projects', 'Reviews', 'Tabs', 'Footer', 'About', 'Animation',
    'Typography', 'Layouts', 'Images', 'Graphic'
  ];

  const CHIPS = [
    { id: 'layout', label: 'Disposição / Layout' },
    { id: 'typography', label: 'Letras / Tipografia' },
    { id: 'motion', label: 'Animação / Movimento' },
    { id: 'color', label: 'Cores e Contraste' }
  ];

  let pinnedElement = null;

  const box = document.createElement('div');
  box.setAttribute('data-dna-ui', 'highlight-box');
  Object.assign(box.style, {
    position: 'fixed',
    pointerEvents: 'none',
    zIndex: '2147483645',
    border: '2px solid #0099ff',
    background: 'rgba(0, 153, 255, 0.08)',
    borderRadius: '4px',
    transition: 'all 60ms ease',
    display: 'none'
  });

  const badge = document.createElement('div');
  Object.assign(badge.style, {
    position: 'absolute',
    top: '-22px',
    left: '-2px',
    background: '#0099ff',
    color: '#ffffff',
    fontFamily: 'Inter, system-ui, sans-serif',
    fontSize: '11px',
    fontWeight: '600',
    padding: '2px 7px',
    borderRadius: '4px 4px 0 0',
    whiteSpace: 'nowrap'
  });
  box.appendChild(badge);

  const popover = document.createElement('div');
  popover.setAttribute('data-dna-ui', 'capture-popover');
  Object.assign(popover.style, {
    position: 'fixed',
    zIndex: '2147483646',
    width: '310px',
    background: '#141414',
    color: '#f5f5f5',
    border: '1px solid #2b2b2b',
    borderRadius: '14px',
    padding: '14px',
    boxShadow: '0 16px 40px rgba(0,0,0,0.45)',
    fontFamily: 'Inter, system-ui, sans-serif',
    fontSize: '12px',
    display: 'none'
  });

  popover.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
      <strong style="font-size:13px;">Salvar Referência no Board</strong>
      <button type="button" data-dna-close style="background:transparent;border:none;color:#999;cursor:pointer;font-size:16px;">×</button>
    </div>
    <label style="display:block;color:#a3a3a3;margin-bottom:4px;">Gaveta Taxonômica</label>
    <select data-dna-drawer style="width:100%;height:30px;background:#1f1f1f;color:#fff;border:1px solid #333;border-radius:8px;padding:0 8px;margin-bottom:10px;">
      ${DRAWERS.map((d) => `<option value="${d}">${d}</option>`).join('')}
    </select>
    <label style="display:block;color:#a3a3a3;margin-bottom:4px;">Papel no Projeto (Regra 70/30)</label>
    <div style="display:flex;gap:6px;margin-bottom:10px;">
      <button type="button" data-dna-role="base" style="flex:1;height:30px;border-radius:8px;border:1px solid #333;background:#1f1f1f;color:#ddd;cursor:pointer;">Base Principal (70%)</button>
      <button type="button" data-dna-role="donation" data-active="true" style="flex:1;height:30px;border-radius:8px;border:1px solid #0099ff;background:rgba(0,153,255,0.18);color:#fff;cursor:pointer;">Inspiração (30%)</button>
    </div>
    <label style="display:block;color:#a3a3a3;margin-bottom:4px;">O que te atrai aqui?</label>
    <div data-dna-chips style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
      ${CHIPS.map((c) => `<button type="button" data-chip="${c.id}" style="height:26px;padding:0 9px;border-radius:8px;border:1px solid #333;background:#1f1f1f;color:#ddd;cursor:pointer;font-size:11px;">${c.label}</button>`).join('')}
    </div>
    <label style="display:block;color:#a3a3a3;margin-bottom:4px;">Nota pessoal para a IA (opcional)</label>
    <textarea data-dna-note rows="2" placeholder="Ex.: Gosto do título gigante alinhado à esquerda e fotos com cantos retos..." style="width:100%;box-sizing:border-box;background:#1f1f1f;color:#fff;border:1px solid #333;border-radius:8px;padding:6px 8px;margin-bottom:10px;resize:vertical;"></textarea>
    <button type="button" data-dna-save style="width:100%;height:32px;border-radius:8px;border:none;background:#0099ff;color:#fff;font-weight:600;cursor:pointer;">Adicionar ao Board</button>
  `;

  function mountUi() {
    if (!document.body) return;
    document.body.appendChild(box);
    document.body.appendChild(popover);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountUi);
  } else {
    mountUi();
  }

  let selectedRole = 'donation';
  const selectedChips = new Set(['layout']);

  function refreshChipStyles() {
    popover.querySelectorAll('[data-chip]').forEach((btn) => {
      const active = selectedChips.has(btn.getAttribute('data-chip'));
      btn.style.borderColor = active ? '#0099ff' : '#333';
      btn.style.background = active ? 'rgba(0,153,255,0.2)' : '#1f1f1f';
      btn.style.color = active ? '#fff' : '#ddd';
    });
    popover.querySelectorAll('[data-dna-role]').forEach((btn) => {
      const active = btn.getAttribute('data-dna-role') === selectedRole;
      btn.style.borderColor = active ? '#0099ff' : '#333';
      btn.style.background = active ? 'rgba(0,153,255,0.2)' : '#1f1f1f';
      btn.style.color = active ? '#fff' : '#ddd';
    });
  }
  refreshChipStyles();

  popover.addEventListener('click', (e) => {
    const chipBtn = e.target.closest('[data-chip]');
    if (chipBtn) {
      const id = chipBtn.getAttribute('data-chip');
      if (selectedChips.has(id)) selectedChips.delete(id);
      else selectedChips.add(id);
      refreshChipStyles();
      return;
    }
    const roleBtn = e.target.closest('[data-dna-role]');
    if (roleBtn) {
      selectedRole = roleBtn.getAttribute('data-dna-role');
      refreshChipStyles();
      return;
    }
    if (e.target.closest('[data-dna-close]')) {
      pinnedElement = null;
      popover.style.display = 'none';
      return;
    }
    if (e.target.closest('[data-dna-save]') && pinnedElement) {
      const rect = pinnedElement.getBoundingClientRect();
      const cs = window.getComputedStyle(pinnedElement);
      const payload = {
        drawer: popover.querySelector('[data-dna-drawer]').value,
        role: selectedRole,
        chips: Array.from(selectedChips),
        note: popover.querySelector('[data-dna-note]').value.trim(),
        sourceUrl: window.location.href,
        forensicPayload: {
          tagName: pinnedElement.tagName.toLowerCase(),
          id: pinnedElement.id || null,
          className: typeof pinnedElement.className === 'string' ? pinnedElement.className : '',
          boundingBox: {
            x: Math.round(rect.x),
            y: Math.round(rect.y),
            width: Math.round(rect.width),
            height: Math.round(rect.height)
          },
          computedStyles: {
            fontFamily: cs.fontFamily,
            fontSize: cs.fontSize,
            fontWeight: cs.fontWeight,
            color: cs.color,
            backgroundColor: cs.backgroundColor,
            display: cs.display,
            borderRadius: cs.borderRadius
          },
          outerHtmlPreview: String(pinnedElement.outerHTML || '').slice(0, 4000)
        }
      };

      // 1. Notifica o DNA Canvas Workbench (janela pai)
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'DNA_REFERENCE_CAPTURED', payload }, '*');
      }

      // 2. Persiste no barramento forense existente do preview-server.js
      fetch('/__dna_live_select', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).catch(() => {});

      pinnedElement = null;
      popover.style.display = 'none';
    }
  });

  function positionBox(el) {
    const r = el.getBoundingClientRect();
    box.style.display = 'block';
    box.style.left = `${r.left}px`;
    box.style.top = `${r.top}px`;
    box.style.width = `${r.width}px`;
    box.style.height = `${r.height}px`;
    badge.textContent = `${el.tagName.toLowerCase()} · ${Math.round(r.width)}×${Math.round(r.height)}`;
  }

  document.addEventListener('mousemove', (e) => {
    if (pinnedElement) return;
    if (e.target.closest('[data-dna-ui]')) return;
    positionBox(e.target);
  }, true);

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-dna-ui]')) return;
    e.preventDefault();
    e.stopPropagation();
    pinnedElement = e.target;
    positionBox(pinnedElement);
    popover.style.display = 'block';
    popover.style.left = `${Math.min(window.innerWidth - 330, Math.max(12, e.clientX + 12))}px`;
    popover.style.top = `${Math.min(window.innerHeight - 360, Math.max(12, e.clientY + 12))}px`;
  }, true);
})();

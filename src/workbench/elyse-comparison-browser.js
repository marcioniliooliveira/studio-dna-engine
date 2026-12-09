'use strict';

const base = '/workbench/elyse';
const byId = id => document.getElementById(id);
const panels = Array.from(document.querySelectorAll('.pair article'));
const pair = document.querySelector('.pair');
const names = { 'editorial-reading': 'Leitura editorial', 'architectural-frame': 'Enquadramento arquitetônico' };
const errors = {
  COMPARISON_BUSY: 'Outro ajuste está em andamento.',
  COMPARISON_STALE: 'A revisão mudou em outra janela. A bancada foi atualizada.',
  COMPARISON_P1_OUT_OF_RANGE: 'A margem precisa estar dentro da faixa P1.',
  COMPARISON_VALUE_UNCHANGED: 'Escolha uma margem diferente da atual.',
  COMPARISON_INPUTS_CHANGED: 'O briefing ou a direção artística do build entrou em outra revisão.',
  COMPARISON_UNEXPECTED_ARTIFACT_CHANGE: 'A recompilação alterou arquivos além do ajuste esperado.',
  ART_DIRECTION_APPROVAL_REQUIRED: 'A direção artística precisa de aprovação para esta revisão.'
};
let state;
let busy = true;
let run = 0;
let queue = Promise.resolve();

function notice(text, error = false) {
  const target = byId('message');
  target.textContent = text;
  target.toggleAttribute('data-error', error);
}

async function api(action, payload) {
  const response = await fetch(`${base}/${action}`, payload === undefined ? {} : {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

function displayControls() {
  const active = state.revisions[state.activeRevision];
  const historic = Number(byId('revision').value) !== state.activeRevision;
  const variant = state.activeBuild.variants.find(v => v.id === byId('target-variant').value);
  const gutter = byId('gutter');
  gutter.min = state.adjustment.min;
  gutter.max = state.adjustment.max;
  gutter.value = variant.variation.mobileGutterPx;
  byId('adjustment-note').textContent = `Faixa P1 de ${gutter.min} a ${gutter.max} px. Margem atual de ${gutter.value} px.`;
  for (const item of document.querySelectorAll('#change-form :is(input,button,select), #choose-form :is(input,button,select)')) {
    item.disabled = busy || historic;
  }
  byId('rollback').disabled = busy || active.parent === null || historic;
}

function displayState(updated) {
  state = updated;
  const revisions = byId('revision');
  revisions.replaceChildren(...state.revisions.map(item => {
    const id = item.buildId.slice(0, 12);
    const text = item.id === 0 ? `Base · ${id}` : `${names[item.edit.variantId]} · ${item.edit.from} → ${item.edit.to} px · ${id}`;
    return new Option(item.id === state.activeRevision ? `${text} (ativa)` : text, item.id);
  }));
  revisions.value = state.activeRevision;
  const decision = byId('selection-status');
  decision.textContent = state.selection ? `Aprovada · ${names[state.selection.variantId]} · ${state.selection.reviewer}` : 'Escolha humana pendente';
  byId('choice').value = state.selection?.variantId ?? '';
  byId('reviewer').value = '';
  const event = state.lastAction;
  byId('history').textContent = event?.type === 'rollback' ?
    `Rollback de ${event.from.slice(0, 12)} para ${event.to.slice(0, 12)}. Os dois builds estão disponíveis.` :
    `Build ativo ${state.activeBuild.buildId.slice(0, 12)} · Briefing ${state.activeBuild.briefHash.slice(0, 12)}`;
  displayControls();
}

function scaleFrame(panel, width, height) {
  const tray = panel.querySelector('.tray');
  const screen = tray.querySelector('.screen');
  const iframe = screen.querySelector('iframe');
  const scale = Math.min(1, tray.clientWidth / width);
  iframe.style.width = `${width}px`;
  iframe.style.height = `${height}px`;
  iframe.style.transform = `scale(${scale})`;
  screen.style.width = `${width * scale}px`;
  screen.style.height = `${height * scale}px`;
}

function navigate(iframe, url) {
  if (iframe.getAttribute('src') === url && iframe.contentDocument?.querySelector('#principal')) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const loaded = () => {
      clearTimeout(timer);
      if (iframe.contentDocument?.querySelector('#principal')) resolve();
      else reject(new Error('A página da variante não foi encontrada.'));
    };
    const timer = setTimeout(() => {
      iframe.removeEventListener('load', loaded);
      reject(new Error('O preview excedeu o tempo de carregamento.'));
    }, 8000);
    iframe.addEventListener('load', loaded, { once: true });
    iframe.src = url;
  });
}

function painted(view) {
  return new Promise(resolve => {
    const fallback = setTimeout(resolve, 140);
    view.requestAnimationFrame(() => view.requestAnimationFrame(() => {
      clearTimeout(fallback);
      resolve();
    }));
  });
}

async function closePanel(modal, button, view) {
  await new Promise((resolve, reject) => {
    const closed = () => { clearTimeout(timer); resolve(); };
    const timer = setTimeout(() => {
      modal.removeEventListener('close', closed);
      reject(new Error('O fechamento da variante não disparou o evento esperado.'));
    }, 1200);
    modal.addEventListener('close', closed, { once: true });
    button.click();
  });
  await painted(view);
}

async function setScene(iframe, scene) {
  const view = iframe.contentWindow;
  const doc = iframe.contentDocument;
  const modal = doc.querySelector('#project-details');
  const scroller = modal.querySelector('.dialog-scroll');
  const close = modal.querySelector('[data-close-details]');
  const trigger = doc.querySelector('#projeto [data-open-details]');
  await doc.fonts.ready;
  if (modal.open) await closePanel(modal, close, view);
  const projectY = doc.querySelector('#projeto').getBoundingClientRect().top + view.scrollY;
  view.scrollTo(0, scene === 'home' ? 0 : projectY);
  await painted(view);
  const pageBefore = view.scrollY;
  if (scene.startsWith('modal-')) {
    trigger.focus({ preventScroll: true });
    trigger.click();
    if (!modal.open) throw new Error('O botão da variante não abriu o painel.');
    await Promise.all(modal.getAnimations().map(animation => animation.finished));
    if (scene !== 'modal-start') scroller.scrollTop = scroller.scrollHeight;
    if (scene === 'modal-return') {
      modal.querySelector('[data-details-start]').click();
      await painted(view);
      await closePanel(modal, close, view);
    }
    await painted(view);
  }
  return { width: view.innerWidth, height: view.innerHeight, dialogOpen: modal.open,
    scrollTop: scroller.scrollTop, maxScroll: Math.max(0, scroller.scrollHeight - scroller.clientHeight),
    pageY: view.scrollY, pageBefore, focusRestored: doc.activeElement === trigger,
    gutter: parseFloat(view.getComputedStyle(doc.documentElement).getPropertyValue('--gutter-mobile')) };
}

function resize() {
  const [width, height] = byId('viewport').value.split(',').map(Number);
  for (const panel of panels) scaleFrame(panel, width, height);
}

function compare() {
  if (!state) return;
  const revision = state.revisions[Number(byId('revision').value)];
  const build = state.builds[revision.buildId];
  const scene = byId('scene').value;
  const currentRun = ++run;
  resize();
  pair.setAttribute('aria-busy', 'true');
  queue = queue.then(async () => {
    if (currentRun !== run) return;
    const loaded = await Promise.all(panels.map(async panel => {
      const variant = build.variants.find(item => item.id === panel.dataset.variant);
      const url = `${base}/artifact/${build.buildId}/${variant.entry}`;
      const frame = panel.querySelector('iframe');
      panel.querySelector('.open-preview').href = url;
      await navigate(frame, url);
      return { panel, frame };
    }));
    // Each native dialog needs its own turn to hold focus in the browser.
    for (const { panel, frame } of loaded) {
      const result = await setScene(frame, scene);
      if (currentRun !== run) return;
      panel.dataset.snapshot = JSON.stringify(result);
      const status = result.dialogOpen ? `painel ${Math.round(result.scrollTop)} / ${result.maxScroll} px` :
        scene === 'modal-return' ? (result.focusRestored ? 'foco devolvido ao botão' : 'foco ainda fora do botão') :
          `página em ${Math.round(result.pageY)} px`;
      panel.querySelector('.metrics').textContent = `${result.width} × ${result.height} · ${status} · margem mobile ${result.gutter} px`;
    }
    if (currentRun === run) pair.setAttribute('aria-busy', 'false');
  }).catch(error => {
    if (currentRun !== run) return;
    pair.setAttribute('aria-busy', 'false');
    notice(error.message, true);
  });
}

async function mutate(action, payload) {
  if (!state || busy) return;
  busy = true;
  displayControls();
  const labels = { recompile: 'Recompilando o ajuste…', rollback: 'Restaurando a revisão anterior…', choose: 'Registrando aprovação…' };
  notice(labels[action]);
  try {
    displayState(await api(action, { version: state.version, ...payload }));
    notice(action === 'choose' ? 'Aprovação registrada para o build ativo.' : 'Previews atualizados.');
    if (action !== 'choose') compare();
  } catch (error) {
    if (error.message === 'COMPARISON_STALE') {
      try { displayState(await api('state')); compare(); } catch { /* preserve original message */ }
    }
    notice(errors[error.message] || 'A operação falhou.', true);
  } finally {
    busy = false;
    displayControls();
  }
}

byId('viewport').addEventListener('change', compare);
byId('scene').addEventListener('change', compare);
byId('revision').addEventListener('change', () => { displayControls(); compare(); });
byId('target-variant').addEventListener('change', displayControls);
byId('change-form').addEventListener('submit', event => {
  event.preventDefault();
  mutate('recompile', { variantId: byId('target-variant').value, value: byId('gutter').valueAsNumber });
});
byId('rollback').addEventListener('click', () => mutate('rollback'));
byId('choose-form').addEventListener('submit', event => {
  event.preventDefault();
  mutate('choose', { variantId: byId('choice').value, reviewer: byId('reviewer').value });
});
window.addEventListener('resize', resize);

api('state').then(updated => {
  busy = false;
  displayState(updated);
  compare();
}).catch(error => {
  pair.setAttribute('aria-busy', 'false');
  notice(errors[error.message] || 'Não foi possível carregar a comparação.', true);
});

const PROJECTS_FEED = [
  { idx: 0, slug: "01", title: "Plataforma Fintech", sub: "Design System · Web App", img: "./assets/_astro/evo-money-thumbnail-16-9.B00Lym5-_qy4LO.webp" },
  { idx: 1, slug: "02", title: "Botânica & Motion", sub: "Física Tátil · GSAP", img: "./assets/_astro/plant-tag-thumbnail-16-9.CEaBMfaz_Z64N3z.webp" },
  { idx: 2, slug: "03", title: "Arquitetura Suíça", sub: "Astro SSG · Grid Fluido", img: "./assets/_astro/swisshaus-thumbnail-16-9.Dl-P9oLP_Z1jbLrY.webp" },
  { idx: 3, slug: "04", title: "Automação & Motores", sub: "Ferramentas Determinísticas", img: "./assets/_astro/betahaus-thumbnail-16-9.ZH-WOOsP_GLeLu.webp" },
  { idx: 4, slug: "05", title: "Web Design Limpo", sub: "Hierarquia & Tipografia", img: "./assets/_astro/product-design.DfgsIgHZ_2ep3iR.webp" },
  { idx: 5, slug: "06", title: "Creative Dev", sub: "WebGL · Shaders · 60 FPS", img: "./assets/_astro/digital-experiences.DDLaUBVQ_Z19kMkW.webp" },
  { idx: 6, slug: "07", title: "Frontend Modular", sub: "Performance & Semântica", img: "./assets/_astro/art-direction.DvxnZOBk_UzEGf.webp" },
  { idx: 7, slug: "08", title: "Pipelines & QA", sub: "Node · Playwright Gates", img: "./assets/_astro/development.DAJZlvuy_ZLxwRa.webp" }
];

const PALETTES = {
  editorial: { lightBg: "#FAF9F6", darkBg: "#1F1D1B", frameColorLight: "#EDEAE6", frameColorDark: "#262220" },
  reference: { lightBg: "#EDEBE6", darkBg: "#060607", frameColorLight: "#E5E2DC", frameColorDark: "#141416" }
};

const ATMOSPHERES = {
  calm: { rayAmt: 0.0, ringAmt: 0.0, haloAmt: 0.18, coreAmt: 0.08, vigAmt: 0.55, grainAmt: 0.25 },
  halo: { rayAmt: 0.0, ringAmt: 0.0, haloAmt: 0.48, coreAmt: 0.22, vigAmt: 0.65, grainAmt: 0.30 },
  matte: { rayAmt: 0.0, ringAmt: 0.0, haloAmt: 0.0, coreAmt: 0.0, vigAmt: 0.45, grainAmt: 0.20 },
  reference: { rayAmt: 1.0, ringAmt: 1.0, haloAmt: 1.0, coreAmt: 1.0, vigAmt: 1.0, grainAmt: 1.0 }
};

const CERTIFIED_VARIANTS = {
  v1: {
    key: "v1",
    title: "V1 · Vortex Cinético Restaurado",
    impact: "Restaura elasticidade no scroll (GPU), glint especular no hover e raios centrais em 0.25× res sem voltar ao custo antigo de CPU.",
    provenance: "portfolio-vortex · khanhnguyen",
    config: {
      paletteId: "editorial", theme: "light", ...PALETTES.editorial, mediaMode: "video-full",
      stageGeometry: "spiral", lowResAtmo: true, idleSleep: true, forceSinglePass: true,
      restBend: 0.42, sheetDepth: 0.0, scrollWarpAmt: 0.85, twistAmt: 0.0, rearAmt: 0.0,
      hoverPush: 1.0, dentAmt: 0.0, glintAmt: 0.20, specAmt: 0.08, gloss: 32.0,
      fresAmt: 0.22, edgeAmt: 0.30, radius: 0.085, caseTiltAmt: 0.0,
      floorAmt: 0.0, reflAmt: 0.0, cursorWakeAmt: 0.0, wipeGlintAmt: 0.0,
      rayAmt: 0.45, ringAmt: 0.35, haloAmt: 0.26, coreAmt: 0.14, vigAmt: 0.65, grainAmt: 0.25,
      dprMax: 1.35, videoSpeed: 1.0, atmosphereId: "custom"
    }
  },
  v2: {
    key: "v2",
    title: "V2 · Fita S-Wave & Piso Úmido",
    impact: "Fita horizontal Jesper com onda-S em Z, material gloss=48, afundamento dent no hover e piso com grade anti-serrilhada + reflexo 0.1×.",
    provenance: "jesperlandberg-com · fwidth floor",
    config: {
      paletteId: "editorial", theme: "dark", ...PALETTES.editorial, mediaMode: "video-full",
      stageGeometry: "ribbon", lowResAtmo: true, idleSleep: true, forceSinglePass: true,
      restBend: 0.08, sheetDepth: 0.20, scrollWarpAmt: 0.90, twistAmt: 1.35, rearAmt: 0.85,
      hoverPush: 1.0, dentAmt: 0.10, glintAmt: 0.0, specAmt: 0.35, gloss: 48.0,
      fresAmt: 0.10, edgeAmt: 0.16, radius: 0.045, caseTiltAmt: 0.0,
      floorAmt: 0.90, reflAmt: 0.50, cursorWakeAmt: 0.0, wipeGlintAmt: 0.35,
      rayAmt: 0.0, ringAmt: 0.0, haloAmt: 0.12, coreAmt: 0.0, vigAmt: 0.45, grainAmt: 0.15,
      dprMax: 1.50, videoSpeed: 1.0, atmosphereId: "custom"
    }
  },
  v3: {
    key: "v3",
    title: "V3 · Monolito Especular Híbrido",
    impact: "Espiral Vortex preservada com iluminação analítica Jesper (spec 0.35), torção lateral sutil, piso suave e domo parabólico dent.",
    provenance: "vortex + jesper hybrid",
    config: {
      paletteId: "editorial", theme: "light", ...PALETTES.editorial, mediaMode: "video-full",
      stageGeometry: "hybrid", lowResAtmo: true, idleSleep: true, forceSinglePass: true,
      restBend: 0.34, sheetDepth: 0.12, scrollWarpAmt: 0.70, twistAmt: 0.75, rearAmt: 0.35,
      hoverPush: 1.0, dentAmt: 0.09, glintAmt: 0.10, specAmt: 0.35, gloss: 48.0,
      fresAmt: 0.18, edgeAmt: 0.26, radius: 0.07, caseTiltAmt: 0.0,
      floorAmt: 0.35, reflAmt: 0.25, cursorWakeAmt: 0.0, wipeGlintAmt: 0.0,
      rayAmt: 0.0, ringAmt: 0.0, haloAmt: 0.22, coreAmt: 0.08, vigAmt: 0.52, grainAmt: 0.20,
      dprMax: 1.35, videoSpeed: 1.0, atmosphereId: "custom"
    }
  },
  v4: {
    key: "v4",
    title: "V4 · Lençol Tátil & Cursor Wake",
    impact: "Moldura editorial com campo de altura ping-pong 64×36 (\"bola sob o lençol\") e anel cromático rápido na abertura do estudo.",
    provenance: "jesper shader_2+3+4 · P0",
    config: {
      paletteId: "editorial", theme: "light", ...PALETTES.editorial, mediaMode: "video-framed",
      stageGeometry: "spiral", lowResAtmo: true, idleSleep: true, forceSinglePass: true,
      restBend: 0.26, sheetDepth: 0.06, scrollWarpAmt: 0.60, twistAmt: 0.45, rearAmt: 0.15,
      hoverPush: 1.0, dentAmt: 0.08, glintAmt: 0.12, specAmt: 0.28, gloss: 40.0,
      fresAmt: 0.20, edgeAmt: 0.24, radius: 0.075, caseTiltAmt: 0.0,
      floorAmt: 0.0, reflAmt: 0.0, cursorWakeAmt: 1.0, wipeGlintAmt: 0.75,
      rayAmt: 0.0, ringAmt: 0.0, haloAmt: 0.20, coreAmt: 0.08, vigAmt: 0.48, grainAmt: 0.20,
      dprMax: 1.35, videoSpeed: 1.0, atmosphereId: "custom"
    }
  },
  v5: {
    key: "v5",
    title: "V5 · Minimalista 60 FPS Strict",
    impact: "Piso máximo de leveza e autonomia: zero passes extras de piso/post, DPR máx 1.25 e Idle Sleep rigoroso.",
    provenance: "khanhnguyen · 60fps floor",
    config: {
      paletteId: "editorial", theme: "light", ...PALETTES.editorial, mediaMode: "video-full",
      stageGeometry: "spiral", lowResAtmo: true, idleSleep: true, forceSinglePass: true,
      restBend: 0.18, sheetDepth: 0.0, scrollWarpAmt: 0.25, twistAmt: 0.0, rearAmt: 0.0,
      hoverPush: 0.85, dentAmt: 0.0, glintAmt: 0.0, specAmt: 0.0, gloss: 24.0,
      fresAmt: 0.08, edgeAmt: 0.18, radius: 0.04, caseTiltAmt: 0.0,
      floorAmt: 0.0, reflAmt: 0.0, cursorWakeAmt: 0.0, wipeGlintAmt: 0.0,
      rayAmt: 0.0, ringAmt: 0.0, haloAmt: 0.10, coreAmt: 0.0, vigAmt: 0.35, grainAmt: 0.0,
      dprMax: 1.25, videoSpeed: 1.0, atmosphereId: "custom"
    }
  }
};

function initVortexLab() {
  const hud = document.querySelector("[data-vx-lab-hud]");
  if (!hud) return;

  const sliderKeys = [
    "scrollWarpAmt", "sheetDepth", "twistAmt", "rearAmt", "hoverPush", "caseTiltAmt",
    "specAmt", "gloss", "dentAmt", "glintAmt", "floorAmt", "reflAmt", "cursorWakeAmt", "wipeGlintAmt",
    "rayAmt", "ringAmt", "haloAmt", "coreAmt", "vigAmt", "grainAmt",
    "fresAmt", "edgeAmt", "restBend", "radius", "dprMax", "videoSpeed"
  ];
  const toggleKeys = ["idleSleep", "lowResAtmo", "forceSinglePass"];

  const qVariant = new URLSearchParams(window.location.search).get("variant");
  const initialVariant = qVariant && CERTIFIED_VARIANTS[qVariant] ? CERTIFIED_VARIANTS[qVariant] : null;

  const currentState = {
    activeVariantKey: initialVariant ? initialVariant.key : null,
    paletteId: "editorial",
    theme: "light",
    atmosphereId: "calm",
    mediaMode: "video-full",
    stageGeometry: "spiral",
    ...PALETTES.editorial,
    ...ATMOSPHERES.calm,
    fresAmt: 0.22,
    edgeAmt: 0.30,
    restBend: 0.42,
    radius: 0.085,
    mediaPad: 0.048,
    scrollWarpAmt: 0.0,
    sheetDepth: 0.0,
    twistAmt: 0.0,
    rearAmt: 0.0,
    hoverPush: 1.0,
    dentAmt: 0.0,
    glintAmt: 0.0,
    specAmt: 0.0,
    gloss: 32.0,
    caseTiltAmt: 0.0,
    floorAmt: 0.0,
    reflAmt: 0.0,
    cursorWakeAmt: 0.0,
    wipeGlintAmt: 0.0,
    lowResAtmo: true,
    idleSleep: true,
    forceSinglePass: true,
    dprMax: 1.35,
    videoSpeed: 1.0,
    ...(initialVariant ? initialVariant.config : {})
  };

  const customVideoUrls = new Map();
  let labApi = null;
  let activeSlotTarget = 0;

  const syncUiFromState = () => {
    hud.setAttribute("data-theme", currentState.theme);

    hud.querySelectorAll("[data-lab-variant]").forEach((btn) => {
      btn.setAttribute("data-active", String(btn.getAttribute("data-lab-variant") === currentState.activeVariantKey));
    });

    const vMeta = currentState.activeVariantKey && CERTIFIED_VARIANTS[currentState.activeVariantKey];
    const titleEl = hud.querySelector("[data-lab-variant-title]");
    const impactEl = hud.querySelector("[data-lab-variant-impact]");
    const provEl = hud.querySelector("[data-lab-variant-prov]");
    const linkEl = hud.querySelector("[data-lab-variant-link]");
    if (titleEl) titleEl.textContent = vMeta ? vMeta.title : "Base Calma / Personalizado (Etapa 2)";
    if (impactEl) impactEl.textContent = vMeta ? vMeta.impact : "Ajuste livre dentro dos bounds ingeridos; selecione V1–V5 para comparar presets certificados.";
    if (provEl) provEl.textContent = vMeta ? vMeta.provenance : "marcionilio-portfolio · P0";
    if (linkEl) {
      const targetKey = vMeta ? vMeta.key : "v1";
      linkEl.setAttribute("href", `/variants/${targetKey}/site/index.html`);
      linkEl.textContent = `Abrir ${targetKey.toUpperCase()} isolado →`;
    }

    hud.querySelectorAll("[data-lab-palette]").forEach((btn) => {
      const pMatch = btn.getAttribute("data-lab-palette") === currentState.paletteId;
      const tMatch = btn.getAttribute("data-lab-theme") === currentState.theme;
      btn.setAttribute("data-active", String(pMatch && tMatch));
    });

    hud.querySelectorAll("[data-lab-geom]").forEach((btn) => {
      btn.setAttribute("data-active", String(btn.getAttribute("data-lab-geom") === currentState.stageGeometry));
    });

    hud.querySelectorAll("[data-lab-atmo]").forEach((btn) => {
      btn.setAttribute("data-active", String(btn.getAttribute("data-lab-atmo") === currentState.atmosphereId));
    });

    hud.querySelectorAll("[data-lab-media]").forEach((btn) => {
      btn.setAttribute("data-active", String(btn.getAttribute("data-lab-media") === currentState.mediaMode));
    });

    toggleKeys.forEach((k) => {
      const btn = hud.querySelector(`[data-lab-toggle="${k}"]`);
      if (!btn) return;
      const on = Boolean(currentState[k]);
      btn.setAttribute("data-active", String(on));
      const pill = btn.querySelector(".vx-lab-toggle-pill");
      if (pill) pill.textContent = on ? "ON" : "OFF";
    });

    sliderKeys.forEach((k) => {
      const inp = hud.querySelector(`[data-lab-slider="${k}"]`);
      const out = hud.querySelector(`[data-lab-val="${k}"]`);
      if (inp) inp.value = String(currentState[k]);
      if (out) {
        out.textContent = k === "videoSpeed"
          ? `${Number(currentState[k]).toFixed(2)}×`
          : k === "radius"
            ? Number(currentState[k]).toFixed(3)
            : Number(currentState[k]).toFixed(2);
      }
    });

    hud.querySelectorAll("[data-lab-slot]").forEach((btn) => {
      const idx = Number(btn.getAttribute("data-lab-slot"));
      btn.setAttribute("data-has-file", String(customVideoUrls.has(idx)));
    });
  };

  const pushToEngine = (partial, keepVariantKey = false) => {
    Object.assign(currentState, partial);
    if (!keepVariantKey && !("activeVariantKey" in partial)) {
      currentState.activeVariantKey = null;
    }
    labApi?.setVisualConfig(currentState);
    syncUiFromState();
  };

  const wireApi = (api) => {
    labApi = api;
    PROJECTS_FEED.forEach((p, idx) => {
      api.setSlotMedia(idx, { imageUrl: p.img, motion: true, aspect: 16 / 10 });
    });
    api.setVisualConfig(currentState);
    syncUiFromState();
  };

  if (window.__VORTEX_LAB_API__) wireApi(window.__VORTEX_LAB_API__);
  else window.__ON_VORTEX_LAB_READY__ = wireApi;

  // Sync external theme button inside .vx
  const obs = new MutationObserver(() => {
    const vxEl = document.querySelector(".vx");
    const domTheme = vxEl?.getAttribute("data-theme");
    if (domTheme && domTheme !== currentState.theme) {
      currentState.theme = domTheme;
      syncUiFromState();
    }
  });
  const waitVx = setInterval(() => {
    const vxEl = document.querySelector(".vx");
    if (vxEl) {
      obs.observe(vxEl, { attributes: true, attributeFilter: ["data-theme"] });
      clearInterval(waitVx);
    }
  }, 60);

  // Live telemetry readout (500ms)
  const telemEl = hud.querySelector("[data-lab-telemetry]");
  setInterval(() => {
    if (!telemEl) return;
    const st = window.__VORTEX_STAGE__?.stats;
    if (!st) {
      telemEl.textContent = "Palco WebGL carregando…";
      return;
    }
    const modeLabel = st.idleSleep && st.skipped > 0 ? "Dormindo (Idle)" : "Ativo";
    const flags = [
      st.lowAtmo ? "Atmo 0.25×" : null,
      st.floor ? "Piso ON" : null,
      st.post ? "Post ON" : null
    ].filter(Boolean).join(" · ") || "Pass Base";
    telemEl.textContent = `${modeLabel} · ${st.rendered}f render / ${st.skipped}f skip · ${flags}`;
  }, 500);

  // Variant selector (V1..V5)
  hud.querySelectorAll("[data-lab-variant]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const vKey = btn.getAttribute("data-lab-variant");
      const preset = CERTIFIED_VARIANTS[vKey];
      if (!preset) return;
      pushToEngine({ activeVariantKey: vKey, ...preset.config }, true);
    });
  });

  // Palette buttons
  hud.querySelectorAll("[data-lab-palette]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pid = btn.getAttribute("data-lab-palette");
      const theme = btn.getAttribute("data-lab-theme");
      const pal = PALETTES[pid] || PALETTES.editorial;
      pushToEngine({ paletteId: pid, theme, ...pal });
    });
  });

  // Stage geometry selector
  hud.querySelectorAll("[data-lab-geom]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const geom = btn.getAttribute("data-lab-geom");
      pushToEngine({ stageGeometry: geom });
    });
  });

  // Atmosphere presets
  hud.querySelectorAll("[data-lab-atmo]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const aid = btn.getAttribute("data-lab-atmo");
      const preset = ATMOSPHERES[aid];
      if (preset) pushToEngine({ atmosphereId: aid, ...preset });
    });
  });

  // Card media modes
  hud.querySelectorAll("[data-lab-media]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.getAttribute("data-lab-media");
      pushToEngine({ mediaMode: mode });
    });
  });

  // Energy / efficiency toggles
  toggleKeys.forEach((k) => {
    const btn = hud.querySelector(`[data-lab-toggle="${k}"]`);
    if (!btn) return;
    btn.addEventListener("click", () => {
      pushToEngine({ [k]: !currentState[k] });
    });
  });

  // Fine sliders
  sliderKeys.forEach((k) => {
    const inp = hud.querySelector(`[data-lab-slider="${k}"]`);
    if (!inp) return;
    inp.addEventListener("input", () => {
      const val = parseFloat(inp.value);
      const isAtmo = ["rayAmt", "ringAmt", "haloAmt", "coreAmt", "vigAmt", "grainAmt"].includes(k);
      pushToEngine({ [k]: val, ...(isAtmo ? { atmosphereId: "custom" } : {}) });
    });
  });

  // Multi-file video uploader (.mp4 / .webm)
  const fileInput = hud.querySelector("[data-vx-video-upload]");
  const bindFilesToSlots = (files, startIdx = 0) => {
    [...files].slice(0, 8).forEach((file, offset) => {
      const idx = (startIdx + offset) % 8;
      if (customVideoUrls.has(idx)) URL.revokeObjectURL(customVideoUrls.get(idx));
      const blobUrl = URL.createObjectURL(file);
      customVideoUrls.set(idx, blobUrl);
      labApi?.setSlotMedia(idx, { videoUrl: blobUrl });
    });
    if (currentState.mediaMode === "typographic") {
      pushToEngine({ mediaMode: "video-full" });
    } else {
      syncUiFromState();
    }
  };

  fileInput?.addEventListener("change", (ev) => {
    if (ev.target.files?.length) bindFilesToSlots(ev.target.files, activeSlotTarget);
    ev.target.value = "";
  });

  hud.querySelectorAll("[data-lab-slot]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeSlotTarget = Number(btn.getAttribute("data-lab-slot")) || 0;
      labApi?.scrollTo(activeSlotTarget);
      fileInput?.click();
    });
  });

  // Quick actions
  hud.querySelector('[data-lab-action="sample-mp4"]')?.addEventListener("click", () => {
    labApi?.setSlotMedia(0, { videoUrl: "./assets/_astro/thework-desktop.BOEUPLXP.mp4" });
    customVideoUrls.set(0, "./assets/_astro/thework-desktop.BOEUPLXP.mp4");
    labApi?.scrollTo(0);
    if (currentState.mediaMode === "typographic") pushToEngine({ mediaMode: "video-full" });
    else syncUiFromState();
  });

  hud.querySelector('[data-lab-action="open-case"]')?.addEventListener("click", () => {
    const active = window.__VORTEX_STAGE__?.openCaseIndex;
    if (active !== null && active !== undefined) labApi?.closeCase();
    else labApi?.openCase(window.__VORTEX_STAGE__?.activeIndex || 0);
  });

  hud.querySelector('[data-lab-action="toggle-hud"]')?.addEventListener("click", (ev) => {
    const collapsed = hud.getAttribute("data-collapsed") === "true";
    hud.setAttribute("data-collapsed", String(!collapsed));
    ev.currentTarget.textContent = collapsed ? "Ocultar" : "Mostrar Lab";
  });

  hud.querySelector('[data-lab-action="copy-preset"]')?.addEventListener("click", async (ev) => {
    const btn = ev.currentTarget;
    const payloadObj = { ...currentState };
    delete payloadObj.atmosphereId;
    const payload = JSON.stringify(payloadObj, null, 2);
    try { await navigator.clipboard.writeText(payload); } catch {}
    const prev = btn.textContent;
    btn.textContent = "Copiado!";
    setTimeout(() => { btn.textContent = prev; }, 1600);
  });

  syncUiFromState();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initVortexLab);
} else {
  initVortexLab();
}

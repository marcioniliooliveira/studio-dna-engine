'use strict';

const GOALS = {
  message: [
    /\b(?:find|locate|look up|understand|explain|identify)\b.{0,65}\b(?:records?|documents?|catalog(?:ue)?|services?|offer(?:ing)?s?|how to|where to|what (?:we|you) (?:do|offer))\b/,
    /\b(?:localiz\w*|encontr\w*|busca|consult\w*|entend\w*|explic\w*|esclarec\w*)\b.{0,65}\b(?:registros?|documentos?|catalogos?|servicos?|ofertas?|como|onde|o que)\b/
  ],
  proof: [
    /\b(?:build|earn|establish|demonstrate|prove|verify|substantiate)\b.{0,65}\b(?:trust|credibility|credentials|track record|verified (?:facts|figures)|documented (?:facts|results))\b/,
    /\b(?:ger(?:e|ar|em)|constru\w*|estabelec\w*|demonstr\w*|comprov\w*|verific\w*)\b.{0,65}\b(?:confianca|credibilidade|credenciais|historico de resultados|dados verificaveis|resultados comprovados)\b/
  ],
  media: [
    /\b(?:see|look at|show|view|recognize|inspect)\b.{0,65}\b(?:maps?|photos?|photographs?|images?|artworks?|visual details|product in use)\b/,
    /\b(?:ver|vejam|visualiz\w*|mostr\w*|exib\w*|reconhec\w*|observ\w*)\b.{0,65}\b(?:mapas?|fotos?|fotografias?|imagens?|obras?|detalhes visuais|produto em uso)\b/
  ]
};
const NEGATED_OR_BORROWED = /\b(?:not|never|avoid|without|don['’]t|shouldn['’]t|nao|nunca|evit\w*|sem|the reference|a referencia|example copy|texto de exemplo)\b/;
const UNCERTAIN = /\b(?:maybe|perhaps|might|may|undecided|unsure|whether|either|equally|not decided|haven['’]t decided|not sure|talvez|possivelmente|indecis\w*|nao decidimos|nao sabemos|qualquer um|mesmo peso|ou)\b/;
const MARKUP_OR_URL = /<[^>]+>|https?:\/\/\S+/gi;

function confirmation(reason) {
  return { status: 'confirmation-required', reason };
}

function resolveProseIntent(input, untrustedSnippets) {
  const ignored = new Set(untrustedSnippets);
  const evidence = new Map();
  let uncertain = false;
  for (const line of input.objective.split(/\r?\n/)) {
    if (ignored.has(line.trim())) continue;
    for (const sentence of line.split(/(?<=[.!?;])\s+/)) {
      const text = sentence.replace(MARKUP_OR_URL, ' ').normalize('NFKD')
        .replace(/\p{M}/gu, '').toLowerCase();
      const hedged = UNCERTAIN.test(text) || text.trimEnd().endsWith('?');
      uncertain ||= hedged;
      if (NEGATED_OR_BORROWED.test(text) || hedged) continue;
      for (const [lead, rules] of Object.entries(GOALS)) {
        if (!evidence.has(lead) && rules.some(rule => rule.test(text))) evidence.set(lead, sentence.trim());
      }
    }
  }

  if (evidence.size > 1) return confirmation('conflicting-signals');
  if (evidence.size === 0 || uncertain) return confirmation('insufficient-signal');
  const [[lead, excerpt]] = evidence;
  if (lead === 'media' && !input.media.length) return confirmation('media-unavailable');
  return { status: 'inferred', lead, evidence: excerpt };
}

module.exports = { resolveProseIntent };

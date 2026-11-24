const fs = require('node:fs');
const path = require('node:path');
const { createGeminiApiAdapter } = require('./gemini-api-adapter');
const { createGeminiIdeAdapter } = require('./gemini-ide-adapter');
const {
  DEFAULT_MODEL_BINDINGS,
  routeTaskExecution,
  buildCacheablePromptEnvelope
} = require('./tier-latency-router');

function loadV4TierBindings(ratesPath = path.resolve(__dirname, '../../config/model-rates.json')) {
  try {
    if (fs.existsSync(ratesPath)) {
      const parsed = JSON.parse(fs.readFileSync(ratesPath, 'utf8'));
      if (parsed && parsed.v4TierBindings && typeof parsed.v4TierBindings === 'object') {
        return { ...DEFAULT_MODEL_BINDINGS, ...parsed.v4TierBindings };
      }
    }
  } catch (_) {}
  return { ...DEFAULT_MODEL_BINDINGS };
}

function selectService(node) {
  if (!node || node.kind === 'fix' || node.kind === 'render' || (Array.isArray(node.dependencies) && node.dependencies.length > 0)) {
    return 'standard';
  }
  if ((node.kind !== 'extract' && node.kind !== 'verify') || node.needsInput === true
    || node.nonInteractive !== true || node.humanApprovalEdge === true) {
    return 'standard';
  }
  return node.service === 'batch' || node.service === 'flex' ? node.service : 'standard';
}

function createExecutionAdapters({
  environment = process.env, toolCatalog, exchangeDir, Gemini, createGeminiApiAdapter: apiFactory = createGeminiApiAdapter,
  createGeminiIdeAdapter: ideFactory = createGeminiIdeAdapter
} = {}) {
  const apiKey = environment.GEMINI_API_KEY;
  if (typeof apiKey !== 'string' || apiKey.length === 0) {
    return Object.freeze({ default: ideFactory({ exchangeDir }) });
  }
  const GoogleGenAI = Gemini || require('@google/genai').GoogleGenAI;
  const client = new GoogleGenAI({ apiKey });
  const tierBindings = loadV4TierBindings();
  function forNode(node) {
    const cacheKey = node && typeof node.cacheKey === 'string' ? node.cacheKey : undefined;
    return apiFactory({ client, toolCatalog, service: selectService(node), cacheKey, tierBindings });
  }
  return Object.freeze({ default: forNode(null), forNode });
}

module.exports = {
  selectService,
  createExecutionAdapters,
  loadV4TierBindings,
  routeTaskExecution,
  buildCacheablePromptEnvelope
};

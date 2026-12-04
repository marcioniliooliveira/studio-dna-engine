const fs = require('node:fs');
const path = require('node:path');

const DEFAULT_ROOT_DIR = path.resolve(__dirname, '../..');

function readArchetypes({
  rootDir = DEFAULT_ROOT_DIR,
  vaultDir = path.join(rootDir, 'design-vault')
} = {}) {
  const archetypesDir = path.join(vaultDir, 'components', 'archetypes');
  if (!fs.existsSync(archetypesDir)) return [];

  const files = fs.readdirSync(archetypesDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.archetype.json'))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));

  const ids = new Set();
  return files.map((fileName) => {
    const filePath = path.join(archetypesDir, fileName);
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const archetypeId = raw.archetypeId;
    const purpose = raw.purpose || raw.description;
    const states = raw.stateContract?.states || raw.canonicalStates || [];
    const rawSlots = raw.canonicalAnatomy?.slots || raw.mandatorySlots || [];
    const slots = rawSlots.map((slot) =>
      typeof slot === 'string' ? slot : slot && (slot.name || slot.role)
    );

    if (typeof archetypeId !== 'string' || !archetypeId.trim()) {
      throw new Error(`Invalid archetype id in ${fileName}`);
    }
    if (ids.has(archetypeId)) throw new Error(`Duplicate archetype id: ${archetypeId}`);
    if (typeof purpose !== 'string' || !purpose.trim()) {
      throw new Error(`Invalid archetype purpose in ${fileName}`);
    }
    if (!Array.isArray(states) || states.some((state) => typeof state !== 'string' || !state.trim())) {
      throw new Error(`Invalid archetype states in ${fileName}`);
    }
    if (!Array.isArray(rawSlots) || slots.some((slot) => typeof slot !== 'string' || !slot.trim())) {
      throw new Error(`Invalid archetype slots in ${fileName}`);
    }

    ids.add(archetypeId);
    return { archetypeId, purpose, states, slots, filePath, raw };
  });
}

function listArchetypeMetadata(options = {}) {
  return readArchetypes(options).map(({ archetypeId, purpose, states, slots }) => ({
    archetypeId,
    purpose,
    states,
    slots
  }));
}

module.exports = { listArchetypeMetadata, readArchetypes };

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { handleV2Vault } = require('../src/server/routes/v2-vault');

function responseRecorder() {
  return {
    statusCode: null,
    headers: null,
    body: null,
    writeHead(statusCode, headers) {
      this.statusCode = statusCode;
      this.headers = headers;
    },
    end(body) {
      this.body = body;
    },
    get json() {
      return this.body ? JSON.parse(this.body) : null;
    }
  };
}

function makeRoot() {
  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vault-component-catalog-'));
  fs.mkdirSync(path.join(rootDir, 'design-vault', 'components', 'archetypes'), { recursive: true });
  return rootDir;
}

function writeArchetype(rootDir, fileName, data) {
  const filePath = path.join(rootDir, 'design-vault', 'components', 'archetypes', fileName);
  fs.writeFileSync(filePath, JSON.stringify(data), 'utf8');
}

test('GET /api/v2/vault/component-archetypes returns allowlisted generic metadata', async () => {
  const rootDir = makeRoot();
  try {
    writeArchetype(rootDir, 'ToolPanel.archetype.json', {
      archetypeId: 'ToolPanel',
      purpose: 'Present a tool and its current state.',
      stateContract: { states: ['idle', 'expanded'] },
      canonicalAnatomy: { slots: [{ name: 'header' }, { name: 'body' }] },
      knownImplementations: [{ provider: 'example', dnaRef: 'private-fixture' }]
    });

    const res = responseRecorder();
    const handled = await handleV2Vault(
      { method: 'GET' },
      res,
      '/api/v2/vault/component-archetypes',
      { rootDir }
    );

    assert.equal(handled, true);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.json, {
      success: true,
      catalogVersion: 1,
      count: 1,
      archetypes: [{
        archetypeId: 'ToolPanel',
        purpose: 'Present a tool and its current state.',
        states: ['idle', 'expanded'],
        slots: ['header', 'body']
      }]
    });
    assert.equal(JSON.stringify(res.json).includes(rootDir), false);
    assert.equal(JSON.stringify(res.json).includes('private-fixture'), false);
  } finally {
    fs.rmSync(rootDir, { recursive: true, force: true });
  }
});

test('GET /api/v2/vault/component-archetypes returns an empty catalog when no archetypes exist', async () => {
  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vault-component-catalog-empty-'));
  try {
    const res = responseRecorder();
    const handled = await handleV2Vault(
      { method: 'GET' },
      res,
      '/api/v2/vault/component-archetypes',
      { rootDir }
    );

    assert.equal(handled, true);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.json, {
      success: true,
      catalogVersion: 1,
      count: 0,
      archetypes: []
    });
  } finally {
    fs.rmSync(rootDir, { recursive: true, force: true });
  }
});

test('GET /api/v2/vault/component-archetypes fails closed on malformed archetype JSON', async () => {
  const rootDir = makeRoot();
  try {
    fs.writeFileSync(
      path.join(rootDir, 'design-vault', 'components', 'archetypes', 'broken.archetype.json'),
      '{not-json',
      'utf8'
    );

    const res = responseRecorder();
    const handled = await handleV2Vault(
      { method: 'GET' },
      res,
      '/api/v2/vault/component-archetypes',
      { rootDir }
    );

    assert.equal(handled, true);
    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.json, { success: false, error: 'COMPONENT_CATALOG_INVALID' });
  } finally {
    fs.rmSync(rootDir, { recursive: true, force: true });
  }
});

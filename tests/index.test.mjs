import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { MarketIndexError, marketInstallTarget, parseMarketIndex } from '@deepseek-ai/dsh-plugin-market-index'
import semver from 'semver'

const INDEX_URL = 'https://example.github.io/dsh-plugin-index/index.json'

async function readJson(path) {
  return JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'))
}

test('the published index.json satisfies the DSH 0.3.0-rc.3 format-1 validator', async () => {
  const index = parseMarketIndex(await readJson('../index.json'), INDEX_URL)
  assert.equal(index.format, 1)
  assert.ok(index.title.en.length > 0)
  assert.ok(Array.isArray(index.plugins))
  assert.equal(new Set(index.plugins.map(plugin => plugin.name)).size, index.plugins.length)
  for (const plugin of index.plugins) {
    assert.ok(plugin.versions.length > 0)
    for (const version of plugin.versions) {
      assert.match(version.version, /^\d+\.\d+\.\d+/)
      assert.ok(Number.isInteger(version.publishTimestamp))
      assert.ok(['npm', 'git'].includes(version.source.type))
      if (version.source.type === 'git') {
        assert.match(version.source.commit, /^[0-9a-f]{40}$/)
        assert.ok(version.source.url.startsWith('https://'))
      }
    }
  }
})

test('fixtures cover npm and pinned Git monorepo sources', async () => {
  const fixture = await readJson('./fixtures/format1-examples.json')
  const index = parseMarketIndex(fixture, INDEX_URL)
  assert.equal(index.plugins.length, 2)

  const npmPlugin = index.plugins.find(plugin => plugin.name === 'dsh-example-npm-plugin')
  assert.ok(npmPlugin)
  assert.equal(npmPlugin.icon, 'https://example.github.io/dsh-plugin-index/icons/example-npm.svg')
  assert.deepEqual(marketInstallTarget(npmPlugin.name, npmPlugin.versions[0]), {
    spec: 'dsh-example-npm-plugin@0.1.0',
  })

  const gitPlugin = index.plugins.find(plugin => plugin.name === 'dsh-example-git-plugin')
  assert.ok(gitPlugin)
  assert.deepEqual(marketInstallTarget(gitPlugin.name, gitPlugin.versions[0]), {
    spec: 'git+https://github.com/example/dsh-plugin-monorepo.git#0123456789abcdef0123456789abcdef01234567&path:/packages/dsh-example-git-plugin',
  })
})

test('unsafe or incomplete entries are rejected', () => {
  const base = {
    format: 1,
    title: { en: 'Validation' },
    plugins: [{
      name: 'dsh-example',
      versions: [{ version: '1.0.0', publishTimestamp: 1798243200, source: { type: 'npm' }, engines: {} }],
    }],
  }
  assert.doesNotThrow(() => parseMarketIndex(base, INDEX_URL))

  const missingTimestamp = structuredClone(base)
  delete missingTimestamp.plugins[0].versions[0].publishTimestamp
  assert.throws(() => parseMarketIndex(missingTimestamp, INDEX_URL), error => {
    assert.ok(error instanceof MarketIndexError)
    assert.match(error.path, /publishTimestamp$/)
    return true
  })

  const wrongPrefix = structuredClone(base)
  wrongPrefix.plugins[0].versions[0].source = {
    type: 'git',
    url: 'git+https://github.com/example/monorepo',
    commit: '0123456789abcdef0123456789abcdef01234567',
  }
  assert.throws(() => parseMarketIndex(wrongPrefix, INDEX_URL), MarketIndexError)

  const shortCommit = structuredClone(base)
  shortCommit.plugins[0].versions[0].source = {
    type: 'git',
    url: 'https://github.com/example/monorepo',
    commit: 'abc123',
  }
  assert.throws(() => parseMarketIndex(shortCommit, INDEX_URL), MarketIndexError)
})

test('declared example ranges match the target DSH prerelease correctly', () => {
  const runtime = '0.3.0-rc.3'
  // DSH checks engines.dsh with semver includePrerelease: true. The lower bound still matters.
  assert.equal(semver.satisfies(runtime, '>=0.3.0 <0.4.0', { includePrerelease: true }), false)
  assert.equal(semver.satisfies(runtime, '>=0.3.0-rc.3 <0.4.0', { includePrerelease: true }), true)
})

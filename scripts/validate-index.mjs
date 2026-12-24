#!/usr/bin/env node
/**
 * Validate a format-1 DSH plugin market index with the exact validator shipped
 * for DSH 0.3.0-rc.3, and report the install specs the market would build.
 *
 * Usage: node scripts/validate-index.mjs [path/to/index.json] [index-url]
 */
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import process from 'node:process'
import { MarketIndexError, marketInstallTarget, parseMarketIndex } from '@deepseek-ai/dsh-plugin-market-index'

const file = resolve(process.argv[2] ?? 'index.json')
const indexUrl = process.argv[3] ?? process.env.INDEX_URL ?? 'https://moxuan2025.github.io/dsh-plugin-index/index.json'

let raw
try {
  raw = JSON.parse(await readFile(file, 'utf8'))
} catch (error) {
  console.error(`Cannot read or parse ${file}: ${error instanceof Error ? error.message : String(error)}`)
  process.exit(1)
}

try {
  const index = parseMarketIndex(raw, indexUrl)
  const versionCount = index.plugins.reduce((total, plugin) => total + plugin.versions.length, 0)
  console.log(`OK format-${index.format}: "${index.title.en}"`)
  console.log(`Index URL: ${indexUrl}`)
  console.log(`Plugins: ${index.plugins.length}; versions: ${versionCount}`)
  for (const plugin of index.plugins) {
    for (const version of plugin.versions) {
      console.log(`- ${plugin.name}@${version.version} -> ${marketInstallTarget(plugin.name, version).spec}`)
    }
  }
  if (index.plugins.length === 0) {
    console.log('The index is valid and currently empty. Add a real plugin entry before installing from it.')
  }
} catch (error) {
  if (error instanceof MarketIndexError) {
    console.error(`INVALID ${error.path}: ${error.reason}`)
  } else {
    console.error(error)
  }
  process.exit(1)
}

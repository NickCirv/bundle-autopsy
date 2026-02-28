import { readFileSync, existsSync } from 'fs';
import { join, dirname, basename } from 'path';
import { getAllAlternativePackages } from './alternatives.js';

const KNOWN_PACKAGES = getAllAlternativePackages();

// Common package patterns found in bundled output
const BUNDLE_PATTERNS = [
  // webpack module IDs: /***/ "./node_modules/moment/moment.js"
  /["']\.\/node_modules\/((?:@[^/]+\/)?[^/'"]+)/g,
  // webpack/rollup comments: // CONCATENATED MODULE: ./node_modules/lodash/lodash.js
  /CONCATENATED MODULE.*?node_modules\/((?:@[^/]+\/)?[^/\s"']+)/g,
  // webpack require comment patterns
  /["']node_modules\/((?:@[^/]+\/)?[^/"']+)/g,
  // vite/rollup from imports
  /from ["']((?:@[^/]+\/)?[a-z][-a-z0-9_]*)["']/g,
  // esbuild: // node_modules/moment/moment.js
  /\/\/ node_modules\/((?:@[^/]+\/)?[^/\s]+)/g,
  // Generic node_modules reference
  /node_modules\/((?:@[^/]+\/)?[^/\s"'`,]+)/g,
];

function parseSourceMap(mapPath, bundleSize) {
  try {
    const raw = readFileSync(mapPath, 'utf8');
    const map = JSON.parse(raw);
    const sources = map.sources || [];
    const moduleSizes = new Map();

    // sourcesContent gives us actual source sizes per module
    if (map.sourcesContent && map.sourcesContent.length === sources.length) {
      for (let i = 0; i < sources.length; i++) {
        const src = sources[i];
        const content = map.sourcesContent[i] || '';
        const match = src.match(/node_modules\/((?:@[^/]+\/)?[^/]+)/);
        if (match) {
          const pkg = match[1];
          const current = moduleSizes.get(pkg) || 0;
          moduleSizes.set(pkg, current + Buffer.byteLength(content, 'utf8'));
        }
      }
    } else {
      // No sourcesContent: estimate from source count distribution
      const pkgSources = new Map();
      for (const src of sources) {
        const match = src.match(/node_modules\/((?:@[^/]+\/)?[^/]+)/);
        if (match) {
          const pkg = match[1];
          pkgSources.set(pkg, (pkgSources.get(pkg) || 0) + 1);
        }
      }
      const totalSources = [...pkgSources.values()].reduce((a, b) => a + b, 0) || 1;
      for (const [pkg, count] of pkgSources) {
        moduleSizes.set(pkg, Math.round((count / totalSources) * bundleSize * 0.7));
      }
    }

    return moduleSizes;
  } catch {
    return null;
  }
}

function heuristicAnalysis(content, bundleSize) {
  const found = new Map();

  for (const pattern of BUNDLE_PATTERNS) {
    pattern.lastIndex = 0;
    let match;
    while ((match = pattern.exec(content)) !== null) {
      const pkg = match[1].replace(/['"`,;]$/, '').trim();
      if (pkg && pkg.length > 0 && !pkg.includes('..') && !pkg.startsWith('.')) {
        found.set(pkg, (found.get(pkg) || 0) + 1);
      }
    }
  }

  // Scan for bare package names from known list
  for (const pkg of KNOWN_PACKAGES) {
    const safeEscape = pkg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try {
      const re = new RegExp(`(?:^|[\\s"'/,({])${safeEscape}(?:[/"'\\s,)}]|$)`, 'gm');
      const matches = content.match(re);
      if (matches && matches.length > 0 && !found.has(pkg)) {
        found.set(pkg, matches.length);
      }
    } catch {
      // Skip if pattern fails
    }
  }

  if (found.size === 0) return new Map();

  // Distribute bundle size proportionally by mention frequency
  const total = [...found.values()].reduce((a, b) => a + b, 0) || 1;
  const result = new Map();
  for (const [pkg, count] of found) {
    const share = Math.min(count / total, 0.3);
    result.set(pkg, Math.round(share * bundleSize * 0.65));
  }

  return result;
}

export function detectModules(files, useSourceMap) {
  const aggregated = new Map();
  let totalSize = 0;

  for (const file of files) {
    const content = readFileSync(file, 'utf8');
    const fileSize = Buffer.byteLength(content, 'utf8');
    totalSize += fileSize;

    let moduleSizes = null;

    if (useSourceMap) {
      const mapPath = `${file}.map`;
      const altMapPath = join(dirname(file), `${basename(file)}.map`);
      const resolvedMap = existsSync(mapPath) ? mapPath : existsSync(altMapPath) ? altMapPath : null;

      if (resolvedMap) {
        moduleSizes = parseSourceMap(resolvedMap, fileSize);
      }
    }

    if (!moduleSizes) {
      moduleSizes = heuristicAnalysis(content, fileSize);
    }

    for (const [pkg, size] of moduleSizes) {
      aggregated.set(pkg, (aggregated.get(pkg) || 0) + size);
    }
  }

  return { modules: aggregated, totalSize };
}

export function rankModules(modules, limit) {
  return [...modules.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name, size]) => ({ name, size }));
}

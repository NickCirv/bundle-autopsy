import { readdirSync, statSync, existsSync } from 'fs';
import { resolve, join, extname } from 'path';
import { detectModules, rankModules } from './detective.js';
import { getAlternative } from './alternatives.js';
import { analyzeTreeShaking } from './treeshake.js';

function collectJsFiles(target) {
  const stat = statSync(target);

  if (stat.isFile()) {
    if (extname(target) === '.js' || extname(target) === '.mjs' || extname(target) === '.cjs') {
      return [resolve(target)];
    }
    throw new Error(`File must be a .js, .mjs, or .cjs file. Got: ${target}`);
  }

  if (!stat.isDirectory()) {
    throw new Error(`Target must be a file or directory: ${target}`);
  }

  const files = [];
  try {
    const entries = readdirSync(target);
    for (const entry of entries) {
      const full = join(target, entry);
      try {
        const s = statSync(full);
        if (s.isFile()) {
          const ext = extname(entry);
          // Include JS files, exclude .map files and minified sourcemap-only files
          if ((ext === '.js' || ext === '.mjs' || ext === '.cjs') && !entry.endsWith('.map')) {
            files.push(resolve(full));
          }
        }
      } catch {
        // Skip inaccessible files
      }
    }
  } catch (err) {
    throw new Error(`Cannot read directory ${target}: ${err.message}`);
  }

  if (files.length === 0) {
    throw new Error(`No JavaScript files found in ${target}`);
  }

  return files;
}

export async function analyze(target, options = {}) {
  const { useSourceMap = false, topN = 10 } = options;

  if (!existsSync(target)) {
    throw new Error(`Target not found: ${target}`);
  }

  const files = collectJsFiles(target);

  // Module detection
  const { modules, totalSize } = detectModules(files, useSourceMap);

  // Rank top offenders
  const ranked = rankModules(modules, topN);

  // Match alternatives
  const offenders = ranked.map(({ name, size }) => {
    const alt = getAlternative(name);
    return {
      name,
      size,
      percentage: totalSize > 0 ? size / totalSize : 0,
      alternative: alt,
    };
  });

  // Tree-shake analysis (on source files if we only have a bundle, skip gracefully)
  let treeShakeResult = { opportunities: [], stats: { defaultImports: 0, namedImports: 0, treeShakeRatio: 1 } };
  try {
    treeShakeResult = analyzeTreeShaking(files);
  } catch {
    // Tree-shake analysis is best-effort
  }

  // Calculate potential savings — cap at known library sizes, not detected mention size
  const totalSavings = offenders.reduce((sum, o) => {
    if (o.alternative) {
      // Use the known full library size as ceiling — the real savings
      // is replacing the full library, not just the bytes we detected
      const knownSize = o.alternative.sizeBytes || o.alternative.savingsBytes;
      // But don't claim savings larger than the actual bundle
      const cappedSavings = Math.min(o.alternative.savingsBytes, knownSize);
      return sum + cappedSavings;
    }
    return sum;
  }, 0);

  // Never claim we can save more than the total bundle
  const clampedSavings = Math.min(totalSavings, totalSize);
  const optimisticSize = Math.max(0, totalSize - clampedSavings);

  return {
    files,
    totalSize,
    offenders,
    treeShake: treeShakeResult,
    summary: {
      totalSavings: clampedSavings,
      optimisticSize,
      savingsPercent: totalSize > 0 ? clampedSavings / totalSize : 0,
      fileCount: files.length,
      moduleCount: modules.size,
    },
  };
}

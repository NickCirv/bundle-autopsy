import { readFileSync } from 'fs';

const SIDE_EFFECT_HEAVY = new Set([
  'lodash', 'lodash-fp', 'underscore', 'ramda', 'rxjs',
  'highlight.js', 'core-js', 'jquery', 'jquery-ui', 'immutable', 'date-fns', 'fp-ts',
]);

const TREESHAKEABLE_ALTS = {
  'lodash': 'lodash-es',
  'lodash-fp': 'lodash-es',
  'ramda': 'ramda/es',
  'date-fns': 'date-fns (already tree-shakeable, import named)',
};

function getLineNumber(content, index) {
  return content.slice(0, index).split('\n').length;
}

function extractImports(content) {
  const defaultImports = [];
  const namedImports = [];
  const wildcardImports = [];
  const barrelImports = [];

  const defaultPattern = /import\s+(\w+)\s+from\s+["']((?:@[^/]+\/)?[^"'/][^"']*?)["']/g;
  let match;
  while ((match = defaultPattern.exec(content)) !== null) {
    const [, binding, pkg] = match;
    const basePkg = pkg.split('/')[0].replace(/^@[^/]+\//, '');
    if (SIDE_EFFECT_HEAVY.has(basePkg) || SIDE_EFFECT_HEAVY.has(pkg)) {
      defaultImports.push({ binding, pkg, line: getLineNumber(content, match.index) });
    }
  }

  const namedPattern = /import\s+\{([^}]+)\}\s+from\s+["']([^"']+)["']/g;
  while ((match = namedPattern.exec(content)) !== null) {
    const [, names, pkg] = match;
    namedImports.push({
      names: names.split(',').map(n => n.trim()).filter(Boolean),
      pkg,
      line: getLineNumber(content, match.index),
    });
  }

  const wildcardPat = /import\s+\*\s+as\s+(\w+)\s+from\s+["']([^"']+)["']/g;
  while ((match = wildcardPat.exec(content)) !== null) {
    wildcardImports.push({ binding: match[1], pkg: match[2], line: getLineNumber(content, match.index) });
  }

  const barrelPat = /export\s+\*\s+from\s+["']([^"']+)["']/g;
  while ((match = barrelPat.exec(content)) !== null) {
    barrelImports.push({ pkg: match[1], line: getLineNumber(content, match.index) });
  }

  return { defaultImports, namedImports, wildcardImports, barrelImports };
}

function buildOpportunities(defaultImports, wildcardImports, barrelImports) {
  const opportunities = [];

  for (const { binding, pkg } of defaultImports) {
    const basePkg = pkg.replace(/^@[^/]+\//, '').split('/')[0];
    const alt = TREESHAKEABLE_ALTS[basePkg] || TREESHAKEABLE_ALTS[pkg];
    if (alt) {
      opportunities.push({
        type: 'default-import',
        message: `import ${binding} from '${pkg}' -> import { ... } from '${alt}'`,
        severity: 'high',
        pkg,
      });
    } else {
      opportunities.push({
        type: 'default-import',
        message: `import ${binding} from '${pkg}' pulls entire library -- use named imports`,
        severity: 'medium',
        pkg,
      });
    }
  }

  for (const { binding, pkg } of wildcardImports) {
    if (pkg.startsWith('.') || pkg.startsWith('@types/')) continue;
    opportunities.push({
      type: 'wildcard-import',
      message: `import * as ${binding} from '${pkg}' -- import only what you need`,
      severity: 'high',
      pkg,
    });
  }

  for (const { pkg } of barrelImports) {
    if (pkg.startsWith('.')) {
      opportunities.push({
        type: 'barrel-export',
        message: `export * from '${pkg}' barrel file blocks tree-shaking -- use explicit re-exports`,
        severity: 'medium',
        pkg,
      });
    }
  }

  return opportunities;
}

export function analyzeTreeShaking(files) {
  const allOpportunities = [];
  let totalDefaultImports = 0;
  let totalNamedImports = 0;

  for (const file of files) {
    try {
      const content = readFileSync(file, 'utf8');
      const { defaultImports, namedImports, wildcardImports, barrelImports } = extractImports(content);

      totalDefaultImports += defaultImports.length;
      totalNamedImports += namedImports.length;

      const ops = buildOpportunities(defaultImports, wildcardImports, barrelImports);
      allOpportunities.push(...ops);
    } catch {
      // Skip unreadable files
    }
  }

  const seen = new Set();
  const unique = allOpportunities.filter(op => {
    if (seen.has(op.message)) return false;
    seen.add(op.message);
    return true;
  });

  return {
    opportunities: unique,
    stats: {
      defaultImports: totalDefaultImports,
      namedImports: totalNamedImports,
      treeShakeRatio: totalNamedImports / Math.max(totalDefaultImports + totalNamedImports, 1),
    },
  };
}

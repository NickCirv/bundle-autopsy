import {
  formatBytes,
  formatPercent,
  bar,
  header,
  dim,
  accent,
  warn,
  success,
  danger,
  muted,
  bold,
  sectionLine,
  badge,
} from './formatter.js';

function renderOffenders(offenders, totalSize) {
  const lines = [];

  offenders.forEach((o, i) => {
    const rank = String(i + 1).padStart(2, ' ');
    const name = o.name.padEnd(32, ' ').slice(0, 32);
    const sizeStr = formatBytes(o.size).padStart(8, ' ');
    const pct = formatPercent(o.percentage).padStart(6, ' ');
    const barStr = bar(Math.min(o.percentage, 1));

    lines.push(`  ${dim('#' + rank)}  ${warn(name)}  ${accent(sizeStr)}  ${muted('(' + pct + ')')}  ${barStr}`);
  });

  return lines.join('\n');
}

function renderAlternatives(offenders) {
  const withAlts = offenders.filter(o => o.alternative);
  if (withAlts.length === 0) return null;

  const lines = withAlts.map(o => {
    const a = o.alternative;
    const from = `${o.name} (${a.size})`;
    const to = a.alt;
    const saving = success(`save ${a.savings}`);
    const arrow = dim('->');
    return `  ${warn(from.padEnd(36, ' '))} ${arrow} ${accent(to.padEnd(28, ' '))} ${saving}`;
  });

  return lines.join('\n');
}

function renderTreeShake(opportunities) {
  if (opportunities.length === 0) return null;

  return opportunities
    .slice(0, 5)
    .map(op => `  ${accent('>')} ${op.message}`)
    .join('\n');
}

function renderSummary(result) {
  const { totalSize, summary } = result;
  const { totalSavings, optimisticSize, savingsPercent } = summary;

  const lines = [];

  if (totalSavings > 0) {
    lines.push(
      `  ${muted('Current:')}  ${danger(formatBytes(totalSize))}`,
      `  ${muted('After swaps:')}  ${success(formatBytes(optimisticSize))}`,
      `  ${muted('Potential savings:')}  ${success(formatBytes(totalSavings))} ${muted('(' + formatPercent(savingsPercent) + ' of bundle)')}`,
    );
  } else {
    lines.push(`  ${success('No obvious heavy dependencies detected.')}`);
  }

  return lines.join('\n');
}

function renderBudgetResult(totalSize, budgetBytes) {
  if (!budgetBytes) return null;

  const passed = totalSize <= budgetBytes;
  const diff = Math.abs(totalSize - budgetBytes);

  if (passed) {
    return `\n  ${badge('BUDGET OK', 'green')} Bundle is ${success(formatBytes(diff))} under the ${formatBytes(budgetBytes)} budget`;
  } else {
    return `\n  ${badge('BUDGET EXCEEDED', 'red')} Bundle exceeds limit by ${danger(formatBytes(diff))} (limit: ${formatBytes(budgetBytes)})`;
  }
}

export function renderReport(result, options = {}) {
  const { budget } = options;
  const { files, totalSize, offenders, treeShake, summary } = result;

  const lines = [];

  // Header
  lines.push('');
  lines.push(`  ${badge('BUNDLE-AUTOPSY', 'cyan')} ${muted('v1.0.0')}`);
  lines.push('');
  lines.push(`  ${muted('Analyzing')} ${accent(files.length + ' file' + (files.length !== 1 ? 's' : ''))}`);
  lines.push(`  ${muted('Total bundle:')} ${bold(formatBytes(totalSize))}  ${muted('(' + summary.fileCount + ' files, ~' + summary.moduleCount + ' modules detected)')}`);

  // Budget check inline
  if (budget) {
    const budgetBytes = budget * 1024;
    lines.push(renderBudgetResult(totalSize, budgetBytes));
  }

  // Top offenders
  if (offenders.length > 0) {
    lines.push(sectionLine('Top Offenders'));
    lines.push('');
    lines.push(renderOffenders(offenders, totalSize));
  } else {
    lines.push('');
    lines.push(`  ${muted('No node_modules detected in bundle.')}`);
    lines.push(`  ${dim('Tip: use --sourcemap for precise module analysis')}`);
  }

  // Lighter alternatives
  const altsSection = renderAlternatives(offenders);
  if (altsSection) {
    lines.push(sectionLine('Lighter Alternatives'));
    lines.push('');
    lines.push(altsSection);
  }

  // Potential savings
  lines.push(sectionLine('Potential Savings'));
  lines.push('');
  lines.push(renderSummary(result));

  // Tree-shaking
  const treeSection = renderTreeShake(treeShake.opportunities);
  if (treeSection) {
    lines.push(sectionLine('Tree-Shake Opportunities'));
    lines.push('');
    lines.push(treeSection);
  }

  lines.push('');

  return lines.join('\n');
}

export function renderJson(result, options = {}) {
  const { budget } = options;
  const output = {
    totalSize: result.totalSize,
    totalSizeHuman: formatBytes(result.totalSize),
    fileCount: result.summary.fileCount,
    moduleCount: result.summary.moduleCount,
    offenders: result.offenders.map(o => ({
      name: o.name,
      size: o.size,
      sizeHuman: formatBytes(o.size),
      percentage: parseFloat(formatPercent(o.percentage)),
      alternative: o.alternative ? {
        name: o.alternative.alt,
        size: o.alternative.altSize,
        savings: o.alternative.savings,
        savingsBytes: o.alternative.savingsBytes,
        why: o.alternative.why,
      } : null,
    })),
    treeShakeOpportunities: result.treeShake.opportunities,
    summary: {
      totalSavings: result.summary.totalSavings,
      totalSavingsHuman: formatBytes(result.summary.totalSavings),
      optimisticSize: result.summary.optimisticSize,
      optimisticSizeHuman: formatBytes(result.summary.optimisticSize),
      savingsPercent: parseFloat(formatPercent(result.summary.savingsPercent)),
    },
  };

  if (budget) {
    const budgetBytes = budget * 1024;
    output.budget = {
      limitKb: budget,
      limitBytes: budgetBytes,
      passed: result.totalSize <= budgetBytes,
      overBy: Math.max(0, result.totalSize - budgetBytes),
      underBy: Math.max(0, budgetBytes - result.totalSize),
    };
  }

  return JSON.stringify(output, null, 2);
}

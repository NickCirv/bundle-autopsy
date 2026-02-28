#!/usr/bin/env node

import { program } from 'commander';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const pkg = require('../package.json');

program
  .name('bundle-autopsy')
  .description('Dissect your JS bundle — top offenders, lighter alternatives, potential savings')
  .version(pkg.version)
  .argument('<target>', 'Directory or JS file to analyze (e.g. dist/ or bundle.js)')
  .option('--sourcemap', 'Use source maps for precise module-level analysis', false)
  .option('--budget <kb>', 'Size budget in KB — exit 1 if exceeded', parseFloat)
  .option('--json', 'Output results as JSON', false)
  .option('--top <n>', 'Number of top offenders to show (default: 10)', parseInt, 10)
  .addHelpText('after', `
Examples:
  bundle-autopsy dist/            Analyze all JS files in dist/
  bundle-autopsy bundle.js        Analyze a specific file
  bundle-autopsy . --sourcemap    Use source maps for precise analysis
  bundle-autopsy . --budget 200   Fail if bundle exceeds 200 KB
  bundle-autopsy . --json         JSON output for CI pipelines
  bundle-autopsy . --top 20       Show top 20 offenders
  `)
  .action(async (target, opts) => {
    try {
      // Lazy import to keep startup fast
      const { analyze } = await import('../src/analyzer.js');
      const { renderReport, renderJson } = await import('../src/reporter.js');

      const result = await analyze(target, {
        useSourceMap: opts.sourcemap,
        topN: opts.top || 10,
      });

      if (opts.json) {
        process.stdout.write(renderJson(result, { budget: opts.budget }) + '\n');
      } else {
        process.stdout.write(renderReport(result, { budget: opts.budget }) + '\n');
      }

      // Budget exit code
      if (opts.budget) {
        const budgetBytes = opts.budget * 1024;
        if (result.totalSize > budgetBytes) {
          process.exit(1);
        }
      }
    } catch (err) {
      const { danger } = await import('../src/formatter.js');
      process.stderr.write('\n  ' + danger('Error: ') + err.message + '\n\n');
      process.exit(1);
    }
  });

program.parse();

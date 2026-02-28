import chalk from 'chalk';

export function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

export function formatPercent(ratio) {
  return `${(ratio * 100).toFixed(1)}%`;
}

export function bar(ratio, width = 16) {
  const filled = Math.round(ratio * width);
  const empty = width - filled;
  return chalk.red('█'.repeat(filled)) + chalk.dim('░'.repeat(empty));
}

export function header(text) {
  return chalk.bold.white(text);
}

export function dim(text) {
  return chalk.dim(text);
}

export function accent(text) {
  return chalk.cyan(text);
}

export function warn(text) {
  return chalk.yellow(text);
}

export function success(text) {
  return chalk.green(text);
}

export function danger(text) {
  return chalk.red(text);
}

export function muted(text) {
  return chalk.gray(text);
}

export function bold(text) {
  return chalk.bold(text);
}

export function sectionLine(title) {
  return `\n  ${chalk.dim('──')} ${chalk.bold(title)} ${chalk.dim('─'.repeat(Math.max(0, 44 - title.length)))}`;
}

export function badge(text, color = 'cyan') {
  const colors = { cyan: chalk.bgCyan.black, red: chalk.bgRed.white, green: chalk.bgGreen.black, yellow: chalk.bgYellow.black };
  const fn = colors[color] || chalk.bgCyan.black;
  return fn(` ${text} `);
}

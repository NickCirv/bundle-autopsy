export const ALTERNATIVES = {
  'moment': {
    size: '67KB',
    sizeBytes: 68608,
    alt: 'date-fns',
    altSize: '13KB',
    savings: '54KB',
    savingsBytes: 55296,
    why: 'Modular, tree-shakeable, same API surface'
  },
  'moment-timezone': {
    size: '187KB',
    sizeBytes: 191488,
    alt: 'Intl.DateTimeFormat',
    altSize: '0KB',
    savings: '187KB',
    savingsBytes: 191488,
    why: 'Native browser API, zero bundle cost'
  },
  'lodash': {
    size: '72KB',
    sizeBytes: 73728,
    alt: 'lodash-es (tree-shake)',
    altSize: '~5KB used',
    savings: '67KB',
    savingsBytes: 68608,
    why: 'ES module version is fully tree-shakeable'
  },
  'lodash-fp': {
    size: '77KB',
    sizeBytes: 78848,
    alt: 'lodash-es (tree-shake)',
    altSize: '~5KB used',
    savings: '72KB',
    savingsBytes: 73728,
    why: 'ES module version is fully tree-shakeable'
  },
  'underscore': {
    size: '28KB',
    sizeBytes: 28672,
    alt: 'native ES6+',
    altSize: '0KB',
    savings: '28KB',
    savingsBytes: 28672,
    why: 'Array/Object methods cover 90% of use cases'
  },
  'axios': {
    size: '13KB',
    sizeBytes: 13312,
    alt: 'native fetch',
    altSize: '0KB',
    savings: '13KB',
    savingsBytes: 13312,
    why: 'fetch() is baseline in all modern browsers and Node 18+'
  },
  'request': {
    size: '49KB',
    sizeBytes: 50176,
    alt: 'native fetch/undici',
    altSize: '0KB',
    savings: '49KB',
    savingsBytes: 50176,
    why: 'request is deprecated — fetch/undici are the modern standard'
  },
  'node-fetch': {
    size: '8KB',
    sizeBytes: 8192,
    alt: 'native fetch (Node 18+)',
    altSize: '0KB',
    savings: '8KB',
    savingsBytes: 8192,
    why: 'Node 18+ ships fetch natively'
  },
  'got': {
    size: '44KB',
    sizeBytes: 45056,
    alt: 'native fetch/undici',
    altSize: '0KB',
    savings: '44KB',
    savingsBytes: 45056,
    why: 'fetch() handles most got use cases natively'
  },
  'superagent': {
    size: '30KB',
    sizeBytes: 30720,
    alt: 'native fetch',
    altSize: '0KB',
    savings: '30KB',
    savingsBytes: 30720,
    why: 'fetch() with async/await is cleaner and zero-cost'
  },
  'uuid': {
    size: '12KB',
    sizeBytes: 12288,
    alt: 'crypto.randomUUID()',
    altSize: '0KB',
    savings: '12KB',
    savingsBytes: 12288,
    why: 'Native in all modern browsers and Node 14.17+'
  },
  'nanoid': {
    size: '1.2KB',
    sizeBytes: 1229,
    alt: 'crypto.randomUUID()',
    altSize: '0KB',
    savings: '1.2KB',
    savingsBytes: 1229,
    why: 'crypto.randomUUID() is native and collision-resistant'
  },
  'classnames': {
    size: '1.5KB',
    sizeBytes: 1536,
    alt: 'clsx',
    altSize: '0.5KB',
    savings: '1KB',
    savingsBytes: 1024,
    why: 'clsx is a drop-in replacement at 1/3 the size'
  },
  'bluebird': {
    size: '30KB',
    sizeBytes: 30720,
    alt: 'native Promise',
    altSize: '0KB',
    savings: '30KB',
    savingsBytes: 30720,
    why: 'Native Promise + async/await handles all modern use cases'
  },
  'q': {
    size: '18KB',
    sizeBytes: 18432,
    alt: 'native Promise',
    altSize: '0KB',
    savings: '18KB',
    savingsBytes: 18432,
    why: 'Legacy promise library, fully replaced by native Promise'
  },
  'chalk': {
    size: '12KB',
    sizeBytes: 12288,
    alt: 'picocolors',
    altSize: '1KB',
    savings: '11KB',
    savingsBytes: 11264,
    why: 'picocolors has 14x smaller footprint with same API'
  },
  'colors': {
    size: '9KB',
    sizeBytes: 9216,
    alt: 'picocolors',
    altSize: '1KB',
    savings: '8KB',
    savingsBytes: 8192,
    why: 'picocolors is faster, smaller, and more maintained'
  },
  'left-pad': {
    size: '0.5KB',
    sizeBytes: 512,
    alt: 'String.padStart()',
    altSize: '0KB',
    savings: '0.5KB',
    savingsBytes: 512,
    why: 'Native string method since ES2017'
  },
  'is-odd': {
    size: '0.3KB',
    sizeBytes: 307,
    alt: 'n % 2 !== 0',
    altSize: '0KB',
    savings: '0.3KB',
    savingsBytes: 307,
    why: 'One-liner, no dependency needed'
  },
  'is-number': {
    size: '0.5KB',
    sizeBytes: 512,
    alt: 'typeof n === "number"',
    altSize: '0KB',
    savings: '0.5KB',
    savingsBytes: 512,
    why: 'Native typeof check'
  },
  'is-string': {
    size: '0.3KB',
    sizeBytes: 307,
    alt: 'typeof s === "string"',
    altSize: '0KB',
    savings: '0.3KB',
    savingsBytes: 307,
    why: 'Native typeof check'
  },
  'validator': {
    size: '60KB',
    sizeBytes: 61440,
    alt: 'zod + native',
    altSize: '~10KB',
    savings: '50KB',
    savingsBytes: 51200,
    why: 'zod is schema-first, tree-shakeable, and TypeScript-native'
  },
  'joi': {
    size: '142KB',
    sizeBytes: 145408,
    alt: 'zod',
    altSize: '~10KB',
    savings: '132KB',
    savingsBytes: 135168,
    why: 'zod is TypeScript-first with a 14x smaller footprint'
  },
  'yup': {
    size: '40KB',
    sizeBytes: 40960,
    alt: 'zod',
    altSize: '~10KB',
    savings: '30KB',
    savingsBytes: 30720,
    why: 'zod has better TypeScript inference and is smaller'
  },
  'numeral': {
    size: '17KB',
    sizeBytes: 17408,
    alt: 'Intl.NumberFormat',
    altSize: '0KB',
    savings: '17KB',
    savingsBytes: 17408,
    why: 'Native Intl.NumberFormat handles currency, locale, decimals'
  },
  'accounting': {
    size: '10KB',
    sizeBytes: 10240,
    alt: 'Intl.NumberFormat',
    altSize: '0KB',
    savings: '10KB',
    savingsBytes: 10240,
    why: 'Intl.NumberFormat covers currency formatting natively'
  },
  'sprintf-js': {
    size: '7KB',
    sizeBytes: 7168,
    alt: 'template literals',
    altSize: '0KB',
    savings: '7KB',
    savingsBytes: 7168,
    why: 'ES6 template literals handle string interpolation natively'
  },
  'jquery': {
    size: '87KB',
    sizeBytes: 89088,
    alt: 'native DOM APIs',
    altSize: '0KB',
    savings: '87KB',
    savingsBytes: 89088,
    why: 'querySelector, fetch, classList cover 95% of jQuery usage'
  },
  'jquery-ui': {
    size: '238KB',
    sizeBytes: 243712,
    alt: 'native CSS + lightweight libs',
    altSize: '~5KB',
    savings: '233KB',
    savingsBytes: 238592,
    why: 'Massive library — replace specific components only'
  },
  'rxjs': {
    size: '45KB',
    sizeBytes: 46080,
    alt: 'rxjs (tree-shake operators)',
    altSize: '~5KB used',
    savings: '40KB',
    savingsBytes: 40960,
    why: 'Import only the operators you use from rxjs/operators'
  },
  'ramda': {
    size: '47KB',
    sizeBytes: 48128,
    alt: 'native ES6+ or remeda',
    altSize: '~3KB used',
    savings: '44KB',
    savingsBytes: 45056,
    why: 'remeda is TypeScript-first and tree-shakeable'
  },
  'immutable': {
    size: '57KB',
    sizeBytes: 58368,
    alt: 'immer',
    altSize: '~13KB',
    savings: '44KB',
    savingsBytes: 45056,
    why: 'immer uses proxy-based immutability at 4x smaller size'
  },
  'crypto-js': {
    size: '51KB',
    sizeBytes: 52224,
    alt: 'native Web Crypto API',
    altSize: '0KB',
    savings: '51KB',
    savingsBytes: 52224,
    why: 'SubtleCrypto is baseline in all modern browsers'
  },
  'jsonwebtoken': {
    size: '21KB',
    sizeBytes: 21504,
    alt: 'jose',
    altSize: '~4KB',
    savings: '17KB',
    savingsBytes: 17408,
    why: 'jose is Web Crypto-based, smaller, and browser-compatible'
  },
  'marked': {
    size: '23KB',
    sizeBytes: 23552,
    alt: 'micromark',
    altSize: '~8KB',
    savings: '15KB',
    savingsBytes: 15360,
    why: 'micromark is spec-compliant and tree-shakeable'
  },
  'highlight.js': {
    size: '1100KB',
    sizeBytes: 1126400,
    alt: 'highlight.js (selective languages)',
    altSize: '~20KB',
    savings: '1080KB',
    savingsBytes: 1105920,
    why: 'Import only the languages you need — massive savings'
  },
  'prismjs': {
    size: '180KB',
    sizeBytes: 184320,
    alt: 'prismjs (selective languages)',
    altSize: '~15KB',
    savings: '165KB',
    savingsBytes: 168960,
    why: 'Import individual language components, not the full bundle'
  },
  'core-js': {
    size: '500KB',
    sizeBytes: 512000,
    alt: 'targeted polyfills via @babel/preset-env',
    altSize: '~20KB',
    savings: '480KB',
    savingsBytes: 491520,
    why: 'Ship only the polyfills your browser targets actually need'
  },
  'tslib': {
    size: '18KB',
    sizeBytes: 18432,
    alt: 'tslib (importHelpers: true)',
    altSize: '~2KB used',
    savings: '16KB',
    savingsBytes: 16384,
    why: 'Enable importHelpers in tsconfig to share helpers across files'
  },
};

export function getAlternative(packageName) {
  const normalized = packageName.toLowerCase().replace(/^@[^/]+\//, '');
  return ALTERNATIVES[normalized] || ALTERNATIVES[packageName] || null;
}

export function getAllAlternativePackages() {
  return Object.keys(ALTERNATIVES);
}

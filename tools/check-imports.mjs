// Kaynak denetimi: kullanılmayan import adları ve çözülemeyen göreli yollar.
// Çalıştır: node tools/check-imports.mjs   (npm run lint)
// Bilinçli olarak küçük: derleyici zaten sözdizimini denetler; bu, yeniden
// düzenlemelerden artan ölü import'ları ve yanlış yolları yakalar.

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('src');
const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.js')) files.push(p);
  }
})(ROOT);

let problems = 0;
const report = (file, msg) => { problems++; console.log(`  ✗ ${path.relative('.', file)}: ${msg}`); };

for (const file of files) {
  const src = fs.readFileSync(file, 'utf8');
  const body = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  const re = /import\s+(?:(\*\s+as\s+\w+)|(\w+)\s*,?\s*)?(?:\{([^}]*)\})?\s*from\s*['"]([^'"]+)['"]/g;
  const stripped = body.replace(re, '');
  let m;
  while ((m = re.exec(body))) {
    const [, star, def, named, from] = m;
    if (from.startsWith('.')) {
      const target = path.resolve(path.dirname(file), from);
      if (!fs.existsSync(target)) report(file, `yol bulunamadı: ${from}`);
    }
    const names = [];
    if (star) names.push(star.replace(/\*\s+as\s+/, ''));
    if (def) names.push(def);
    if (named) for (const part of named.split(',')) {
      const n = part.trim().split(/\s+as\s+/).pop();
      if (n) names.push(n);
    }
    for (const n of names) {
      // yeniden dışa verilen adlar (export { a, b }) kullanım sayılır
      const name = n.replace(/\$/g, '\\$&');
      if (!new RegExp(`(?<![\\w$.])${name}(?![\\w$])`).test(stripped)) report(file, `kullanılmayan import: ${n}`);
    }
  }
}

console.log(problems ? `\n❌ ${problems} sorun` : `✅ ${files.length} dosya: import'lar temiz`);
process.exit(problems ? 1 : 0);

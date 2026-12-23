// Testleri çalıştırır, siteyi GitHub Pages için derler ve dist/ klasörünü gh-pages dalına yayınlar.
// Site /<paket adı>/ altında yayında olduğundan derleme bu yolu taban (base) olarak kullanır.
// Kullanım: npm run deploy
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const dist = join(root, 'dist');
const { name } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const git = (args, cwd = root) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
const shell = process.platform === 'win32';

const remote = git(['remote', 'get-url', 'origin']);
const commit = git(['rev-parse', '--short', 'HEAD']);
// Global git kimliği yok: yayın commit'i son commit'in yazarıyla atılır.
const identity = ['-c', `user.name=${git(['log', '-1', '--format=%an'])}`, '-c', `user.email=${git(['log', '-1', '--format=%ae'])}`];

// npm test ile aynı iki denetim; doğrudan node ile (npm'in betik kabuğu PowerShell olabilir, orada && çalışmaz).
execFileSync('node', ['tools/check-imports.mjs'], { cwd: root, stdio: 'inherit' });
execFileSync('node', ['verify-piano.mjs'], { cwd: root, stdio: 'inherit' });
execFileSync('npx', ['vite', 'build', `--base=/${name}/`], { cwd: root, stdio: 'inherit', shell });
writeFileSync(join(dist, '.nojekyll'), '');

rmSync(join(dist, '.git'), { recursive: true, force: true });
git(['init', '-q', '-b', 'gh-pages'], dist);
git(['add', '-A'], dist);
git([...identity, 'commit', '-q', '-m', `Yayın ${commit}`], dist);
execFileSync('git', ['push', '-q', '-f', remote, 'gh-pages'], { cwd: dist, stdio: 'inherit' });
rmSync(join(dist, '.git'), { recursive: true, force: true });

console.log(`${commit} yayınlandı: https://${remote.split('/').at(-2).toLowerCase()}.github.io/${name}/`);

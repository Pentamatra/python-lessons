/**
 * Bağımlılık kurulum scripti — npm olmadan Node ile çalışır
 */
import { createWriteStream, mkdirSync, existsSync } from 'fs';
import { get } from 'https';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const PACKAGES = {
  three: '0.172.0',
  gsap: '3.12.7',
  lenis: '1.1.18'
};

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    get(url, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => resolve(JSON.parse(data)));
      res.on('error', reject);
    }).on('error', reject);
  });
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    mkdirSync(dirname(dest), { recursive: true });
    const file = createWriteStream(dest);
    const go = (u) => {
      get(u, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          go(res.headers.location);
          return;
        }
        if (res.statusCode !== 200) {
          reject(new Error(`HTTP ${res.statusCode} for ${u}`));
          return;
        }
        res.pipe(file);
        file.on('finish', () => { file.close(); resolve(); });
      }).on('error', reject);
    };
    go(url);
  });
}

async function installPackage(name, version) {
  const dest = join(root, 'node_modules', name);
  if (existsSync(join(dest, 'package.json'))) {
    console.log(`  ✓ ${name} zaten kurulu`);
    return;
  }

  console.log(`  ↓ ${name}@${version} indiriliyor...`);
  const meta = await fetchJson(`https://registry.npmjs.org/${name}/${version}`);
  const tgzPath = join(root, '.cache', `${name}-${version}.tgz`);
  mkdirSync(join(root, '.cache'), { recursive: true });

  await downloadFile(meta.dist.tarball, tgzPath);

  mkdirSync(dest, { recursive: true });
  execSync(`tar -xzf "${tgzPath}" -C "${dest}" --strip-components=1`, {
    stdio: 'pipe',
    cwd: root
  });
  console.log(`  ✓ ${name} kuruldu`);
}

async function main() {
  console.log('\n🌌 PyEvren — Kütüphane Kurulumu\n');

  for (const [name, version] of Object.entries(PACKAGES)) {
    await installPackage(name, version);
  }

  console.log('\n✅ Tüm kütüphaneler kuruldu!');
  console.log('   Başlatmak için: baslat.ps1 veya npm run dev\n');
}

main().catch((err) => {
  console.error('Kurulum hatası:', err.message);
  process.exit(1);
});

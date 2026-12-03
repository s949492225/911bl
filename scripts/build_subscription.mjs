import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const site = resolve(root, '_site');
const baseUrl = (process.env.SUBSCRIPTION_BASE_URL
  || 'https://s949492225.github.io/911bl').replace(/\/$/, '');
const bundlePath = resolve(root, '911bl.idjplugin');
const bundle = JSON.parse(readFileSync(bundlePath, 'utf8'));
const manifest = bundle.manifest;
const entry = manifest.entry || 'main.js';

if (!bundle.files || typeof bundle.files[entry] !== 'string') {
  throw new Error(`插件包缺少入口文件：${entry}`);
}

manifest.update = {
  ...(manifest.update || {}),
  url: `${baseUrl}/packages/911bl.idjplugin`,
};

const subscription = {
  name: '911爆料独立订阅',
  plugins: [{
    id: manifest.id,
    name: manifest.name,
    version: manifest.version,
    type: manifest.type || 'video',
    adult: manifest.adult === true,
    description: manifest.description || '',
    manifest: 'packages/911bl.idjplugin',
  }],
};

mkdirSync(resolve(site, 'packages'), { recursive: true });
writeFileSync(
  resolve(site, 'packages/911bl.idjplugin'),
  JSON.stringify({ manifest, files: bundle.files }, null, 2) + '\n',
);
writeFileSync(resolve(site, 'subscription.json'), JSON.stringify(subscription, null, 2) + '\n');
copyFileSync(resolve(root, 'index.html'), resolve(site, 'index.html'));
writeFileSync(resolve(site, '.nojekyll'), '');

console.log(`Built 911 subscription ${manifest.version} -> ${site}`);

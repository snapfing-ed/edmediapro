import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const outDir = path.join(rootDir, 'public');

fs.mkdirSync(outDir, { recursive: true });

// Copy all root HTML pages (index, services, work, about, contact, admin, verification files)
for (const entry of fs.readdirSync(rootDir)) {
  if (entry.endsWith('.html')) {
    fs.copyFileSync(path.join(rootDir, entry), path.join(outDir, entry));
  }
}

// Copy src/ and vercel.json so ES modules, styles, and assets resolve from public/
fs.cpSync(path.join(rootDir, 'src'), path.join(outDir, 'src'), { recursive: true, force: true });
if (fs.existsSync(path.join(rootDir, 'vercel.json'))) {
  fs.copyFileSync(path.join(rootDir, 'vercel.json'), path.join(outDir, 'vercel.json'));
}

console.log('Static site output prepared in public/ (including all multi-page HTML routes)');
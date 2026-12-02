import fs from 'node:fs';
import path from 'node:path';

const HTML_FILES = [
  'index.html',
  '404.html',
  'admin/index.html',
  'pages/mentions-legales.html',
  'pages/cgv.html',
  'pages/confidentialite.html',
  'pages/livraison-retours.html'
];

const FORBIDDEN_RE = /\b(jeux|tour3d|aichi|film\.html|three\.js)\b/i;
let errors = 0;

for (const file of HTML_FILES) {
  const html = fs.readFileSync(file, 'utf8');
  const dir = path.dirname(file);

  if (file !== 'admin/index.html' && /href=["'][^"']*admin/i.test(html)) {
    console.error(`[LINK] Lien admin détecté dans fichier public : ${file}`);
    errors++;
  }

  const refs = [...html.matchAll(/(?:href|src)=["']([^"'#?]+)(?:[#?][^"']*)?["']/g)];
  for (const m of refs) {
    const ref = m[1];
    if (/^(https?:|mailto:|tel:|data:|blob:)/i.test(ref)) continue;
    if (ref === './' || ref === '/') continue;
    const target = path.resolve(dir, ref);
    if (!fs.existsSync(target)) {
      console.error(`[404] ${file} -> ${ref} introuvable (${target})`);
      errors++;
    }
  }
}

function scanText(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['.git', 'node_modules', 'dist', 'docs'].includes(ent.name)) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) scanText(p);
    else if (/\.(html|css|js|xml|webmanifest)$/i.test(ent.name) && !p.includes('vendor')) {
      const txt = fs.readFileSync(p, 'utf8');
      if (FORBIDDEN_RE.test(txt)) {
        console.error(`[FORBIDDEN] Terme interdit trouvé dans ${p}`);
        errors++;
      }
    }
  }
}
scanText('.');

if (errors > 0) {
  console.error(`Échec check-links : ${errors} erreur(s).`);
  process.exit(1);
}
console.log('check-links : 0 lien mort, 0 référence admin publique, 0 terme interdit.');

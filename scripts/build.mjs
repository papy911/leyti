import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import esbuild from 'esbuild';

const DIST = 'dist';

function cleanDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const ent of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, ent.name);
    const d = path.join(dest, ent.name);
    if (ent.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function hashFile(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex').slice(0, 8);
}

async function run() {
  cleanDir(DIST);
  fs.mkdirSync(path.join(DIST, 'css'), { recursive: true });
  fs.mkdirSync(path.join(DIST, 'js'), { recursive: true });
  fs.mkdirSync(path.join(DIST, 'admin'), { recursive: true });

  // Build CSS & JS avec esbuild
  await esbuild.build({
    entryPoints: {
      'css/main': 'css/main.css',
      'css/admin': 'css/admin.css',
      'js/main': 'js/main.js',
      'js/admin': 'js/admin/main.js'
    },
    outdir: DIST,
    bundle: true,
    minify: true,
    format: 'esm',
    target: ['es2020'],
    external: ['../assets/*', '../img/*', '../fonts/*', './assets/*']
  });

  // Cache-busting par hash du contenu
  const hashed = {};
  for (const [key, rel] of Object.entries({
    mainCss: 'css/main.css',
    adminCss: 'css/admin.css',
    mainJs: 'js/main.js',
    adminJs: 'js/admin.js'
  })) {
    const full = path.join(DIST, rel);
    const h = hashFile(full);
    const ext = path.extname(rel);
    const outRel = rel.replace(ext, `.${h}${ext}`);
    fs.renameSync(full, path.join(DIST, outRel));
    hashed[key] = outRel;
  }

  // Copier assets, vendor, pages, SEO
  copyDir('assets', path.join(DIST, 'assets'));
  copyDir('js/vendor', path.join(DIST, 'js/vendor'));
  copyDir('pages', path.join(DIST, 'pages'));
  for (const file of ['404.html', 'robots.txt', 'sitemap.xml', 'site.webmanifest']) {
    if (fs.existsSync(file)) fs.copyFileSync(file, path.join(DIST, file));
  }

  // Réécrire les références CSS/JS dans les HTML de dist/
  let idx = fs.readFileSync('index.html', 'utf8');
  idx = idx
    .replace('href="css/main.css"', `href="${hashed.mainCss}"`)
    .replace('src="js/main.js"', `src="${hashed.mainJs}"`);
  fs.writeFileSync(path.join(DIST, 'index.html'), idx, 'utf8');

  let adm = fs.readFileSync('admin/index.html', 'utf8');
  adm = adm
    .replace('href="../css/admin.css"', `href="../${hashed.adminCss}"`)
    .replace('src="../js/admin/main.js"', `src="../${hashed.adminJs}"`);
  fs.writeFileSync(path.join(DIST, 'admin/index.html'), adm, 'utf8');

  for (const p of fs.readdirSync(path.join(DIST, 'pages'))) {
    const fp = path.join(DIST, 'pages', p);
    const html = fs.readFileSync(fp, 'utf8').replace('href="../css/main.css"', `href="../${hashed.mainCss}"`);
    fs.writeFileSync(fp, html, 'utf8');
  }

  const errPath = path.join(DIST, '404.html');
  if (fs.existsSync(errPath)) {
    const errHtml = fs.readFileSync(errPath, 'utf8').replace('href="css/main.css"', `href="${hashed.mainCss}"`);
    fs.writeFileSync(errPath, errHtml, 'utf8');
  }

  console.log('Build dist/ terminé :', hashed);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

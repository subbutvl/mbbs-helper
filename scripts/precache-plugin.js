import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { createHash } from 'node:crypto';

/**
 * After `vite build`, inject the list of every emitted file (hashed JS/CSS,
 * icons, manifest, index.html) into dist/sw.js so the service worker can
 * precache the whole app on install. Also stamps a content hash as the
 * cache version so a new deploy replaces the old cache.
 */
export function precacheManifest() {
  let outDir = 'dist';
  return {
    name: 'mbbs-precache-manifest',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    closeBundle() {
      const swPath = join(outDir, 'sw.js');
      const files = walk(outDir)
        .map((f) => relative(outDir, f).split(sep).join('/'))
        .filter((f) => f !== 'sw.js' && !f.endsWith('.map'));

      const template = readFileSync(swPath, 'utf8');
      const hash = createHash('sha256').update(template);
      for (const f of files.sort()) hash.update(f).update(readFileSync(join(outDir, f)));
      const version = hash.digest('hex').slice(0, 12);

      const urls = ['./', ...files.map((f) => `./${f}`)];
      const sw = template
        .replace("'__CACHE_VERSION__'", JSON.stringify(version))
        .replace('[] /* __PRECACHE_MANIFEST__ */', JSON.stringify(urls, null, 2));
      writeFileSync(swPath, sw);
      console.log(`[precache] ${urls.length} files, cache version ${version}`);
    },
  };
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

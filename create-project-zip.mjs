import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';

const ROOT = process.cwd();
const OUT_PATH = path.join(ROOT, 'public', 'sm-construction-project.zip');

const IGNORE_DIRS = new Set(['node_modules', 'dist', '.git', '.aistudio', 'scripts']);
const IGNORE_FILES = new Set(['.env', 'sm-construction-project.zip']);

function walk(dir, zipFolder) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (IGNORE_DIRS.has(entry.name)) continue;
      const sub = zipFolder.folder(entry.name);
      walk(path.join(dir, entry.name), sub);
    } else {
      if (IGNORE_FILES.has(entry.name)) continue;
      const fullPath = path.join(dir, entry.name);
      zipFolder.file(entry.name, fs.readFileSync(fullPath));
    }
  }
}

async function run() {
  const zip = new JSZip();
  walk(ROOT, zip);
  const buf = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });
  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, buf);
  console.log(`Created ${OUT_PATH} (${Math.round(buf.length / 1024)} KB)`);
}

run();

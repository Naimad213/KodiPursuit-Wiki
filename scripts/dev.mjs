// npm run dev: builds the site, serves it at http://localhost:4174, and rebuilds when you save a page or a source file.
import { spawn } from 'node:child_process';
import { watch } from 'node:fs';

let building = false, again = false;
function rebuild() {
  if (building) { again = true; return; }
  building = true;
  const run = spawn(process.execPath, ['scripts/build.mjs'], { stdio: 'inherit' });
  run.on('close', (code) => {
    console.log(code === 0 ? 'Ready. Waiting for changes.' : 'The build failed. Fix the problem above and save again.');
    building = false;
    if (again) { again = false; rebuild(); }
  });
}

let timer;
for (const path of ['content', 'src', 'public', 'site.config.mjs', 'scripts/build.mjs', 'scripts/content.mjs']) {
  watch(path, { recursive: true }, () => { clearTimeout(timer); timer = setTimeout(rebuild, 250); });
}
rebuild();
spawn(process.execPath, ['scripts/preview.mjs'], { stdio: 'inherit' });

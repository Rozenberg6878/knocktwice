// Usage: node svc.mjs <templateDir> <outDir> [photoDir]
// photoDir may hold cameras.jpg, doorbell.jpg, alarm.jpg, bundle.jpg (any of them); missing ones use the drawn scene.
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [dir, out, photos] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
const p = await b.newPage({ viewport: { width: 1200, height: 1200 } });
await p.goto('file://' + dir + '/svc.html');
await p.evaluate(() => window.ready);
for (const k of ['cameras', 'doorbell', 'alarm', 'bundle']) {
  let url = null;
  for (const ext of ['jpg', 'jpeg', 'png', 'webp']) { const f = photos && `${photos}/${k}.${ext}`; if (f && fs.existsSync(f)) { url = 'file://' + f; break; } }
  await p.evaluate(([k, u]) => window.draw(k, u), [k, url]);
  await (await p.$('#c')).screenshot({ path: `${out}/knock-twice-service-${k}.jpg`, type: 'jpeg', quality: 93 });
  console.log(k, url ? 'photo' : 'drawn');
}
await b.close();

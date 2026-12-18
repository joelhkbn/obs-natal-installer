import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const raw=fs.readFileSync(path.join(repo,'template/scenes.json'),'utf8');
const j=JSON.parse(raw);
assert.equal(j.name,'Natal OBS V3');
assert.equal(j.scene_order.length,4);
assert.equal(j.groups.length,2);
assert.deepEqual(j.saved_projectors,[]);
assert.equal(j.modules,undefined);
assert.ok(!/([A-Z]:[\\/]|https?:\/\/|rtmps?:|stream.?key|obs64.exe\.simulasi|jojoiskal)/i.test(raw));
const refs=j.sources.map(x=>x.settings.local_file).filter(Boolean);
assert.equal(refs.length,6);
assert.ok(refs.includes('countdown.html'));
for (const f of refs) {
  assert.equal(f,path.basename(f));
  assert.ok(fs.existsSync(path.join(repo,'media',f)));
}
assert.ok(j.sources.filter(s=>s.id==='dshow_input').every(s=>!s.settings.active&&!s.settings.video_device_id&&!s.settings.last_video_device_id));
assert.ok(!j.sources.some(s=>s.id==='ffmpeg_source'));
const overlays=j.sources.filter(s=>s.id==='text_gdiplus');
assert.equal(overlays.length,4);
assert.ok(overlays.every(s=>s.settings.text===''));
console.log('OK: four scenes, two lower thirds, local sources and camera privacy');

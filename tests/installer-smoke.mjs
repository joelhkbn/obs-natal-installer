import assert from 'node:assert/strict';
import {copyFileSync,cpSync,existsSync,mkdirSync,mkdtempSync,readdirSync,readFileSync,rmSync,unlinkSync,writeFileSync} from 'node:fs';
import {basename,join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const latest=()=>join('out',readdirSync('out').filter(x=>x.startsWith('build-')).sort().at(-1),'package');
const ref=resolve(process.argv[2]||latest());
const packageDir=mkdtempSync(join(tmpdir(),'obs-natal-public-'));
const exe=join(packageDir,'Pasang Natal OBS.exe'), root=join(packageDir,'Uji Natal OBS');
const scenes=join(root,'Roaming','obs-studio','basic','scenes'), dest=join(scenes,'Natal_OBS_V3.json');
const local=join(root,'Local','Natal OBS V3'), original=join(scenes,'Untitled.json');
const digest=f=>createHash('sha256').update(readFileSync(f)).digest('hex');
const run=code=>{
  const r=spawnSync(exe,['--uji'],{windowsHide:true,timeout:15000});
  assert.equal(r.status,code,String(r.error||'')+(existsSync(join(root,'hasil.txt'))?readFileSync(join(root,'hasil.txt'),'utf8'):''));
};
try{
  copyFileSync(join(ref,'Pasang Natal OBS.exe'),exe);
  cpSync(join(ref,'Data'),join(packageDir,'Data'),{recursive:true});
  mkdirSync(scenes,{recursive:true});
  writeFileSync(original,'{"name":"Untitled"}');run(3);
  writeFileSync(join(root,'obs64.exe.simulasi'),'');
  writeFileSync(join(root,'terbuka'),'1');run(4);unlinkSync(join(root,'terbuka'));
  writeFileSync(join(scenes,'other.json'),'{"name":"natal obs v3"}');run(6);unlinkSync(join(scenes,'other.json'));
  const target=join(packageDir,'Data','countdown.html'), before=readFileSync(target);
  writeFileSync(target,'corrupt');run(5);writeFileSync(target,before);
  assert.ok(!existsSync(dest)&&!existsSync(local));assert.deepEqual(readdirSync(scenes),['Untitled.json']);
  run(0);
  const j=JSON.parse(readFileSync(dest,'utf8'));
  assert.equal(j.name,'Natal OBS V3');assert.equal(j.scene_order.length,4);
  const refs=j.sources.map(s=>s.settings.local_file).filter(Boolean);assert.equal(refs.length,7);
  for (const s of refs) assert.equal(resolve(s),join(local,basename(s)));
  assert.equal(digest(join(local,'countdown.html')),digest(target));
  assert.equal(digest(join(local,'Countdown-Natal-5-Menit.mp4')),digest(join(packageDir,'Data','Countdown-Natal-5-Menit.mp4')));
  const hash=digest(dest);run(6);assert.equal(digest(dest),hash);
  assert.equal(readFileSync(original,'utf8'),'{"name":"Untitled"}');
  console.log('OK: dependency, running OBS, collisions, damaged payload, relocation, install and repeat without overwrites.');
}finally{rmSync(packageDir,{recursive:true,force:true});}

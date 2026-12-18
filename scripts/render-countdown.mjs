import {spawnSync} from 'node:child_process';
import {existsSync,mkdirSync,renameSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const work='out/video';mkdirSync(work,{recursive:true});
const ass=join(work,'countdown.ass');
const out=join(work,'Countdown-Natal-5-Menit.mp4');
const stamp=s=>'0:'+Math.floor(s/60).toString().padStart(2,'0')+':'+(s%60).toFixed(2).padStart(5,'0');
const pad=n=>String(n).padStart(2,'0');
const head=`[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
ScaledBorderAndShadow: yes
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Timer,Arial,126,&H00BFDFFF,&H00BFDFFF,&H00291919,&H00291919,-1,0,0,0,100,100,3,0,1,1,1,5,0,0,0,1
Style: Caption,Arial,28,&H0094BCE6,&H0094BCE6,&H00291919,&H00291919,-1,0,0,0,100,100,5,0,1,0,0,5,0,0,0,1
Style: Spark,Arial,20,&H30B1DFFF,&H30B1DFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,5,0,0,0,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;
const row=(layer,a,b,style,text)=>`Dialogue: ${layer},${stamp(a)},${stamp(b)},${style},,0,0,0,,${text}`;
const rows=[];
const attr=(s)=>'{'+String.fromCharCode(92)+s+'}';
rows.push(row(1,0,300,'Caption',attr('pos(451,801)')+'IBADAH SEGERA DIMULAI'));
for(let i=0;i<300;i++) {
 const n=300-i;
 rows.push(row(2,i,i===299?299.5:i+1,'Timer',attr('pos(451,697)')+pad(Math.floor(n/60))+':'+pad(n%60)));
}
rows.push(row(2,299.5,300,'Timer',attr('pos(451,697)')+'00:00'));
for(let i=0;i<150;i++){
 const start=i*2, end=Math.min(300,start+11), x=115+(i*199)%870, y=920-(i*571)%150, y2=y-100;
 rows.push(row(0,start,end,'Spark',attr('move('+x+','+y+','+(x+18)+','+y2+')'+String.fromCharCode(92)+'fad(1200,1600)')+'•'));
}
writeFileSync(ass,head+rows.join('\n'),'utf8');
function valid(path){const p=spawnSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',path],{encoding:'utf8'});return p.status===0&&Math.abs(Number(p.stdout.trim())-300)<0.05;}
if(existsSync(out)&&!process.env.FORCE_NATAL_VIDEO&&valid(out)){console.log(out);process.exit(0);}
const temp=join(work,"render-${process.pid}.mp4");
const r=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-loop','1','-framerate','30','-i','media/assets/stock/malam-natal-composite.jpg','-t','300','-vf','ass=out/video/countdown.ass,format=yuv420p','-an','-c:v','libx264','-threads','4','-preset','ultrafast','-crf','20','-movflags','+faststart',temp],{stdio:'inherit'});
if(r.status!==0||!valid(temp))process.exit(1);
renameSync(temp,out);
console.log(out);


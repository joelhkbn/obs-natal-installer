const mode=document.body.dataset.mode
function add(id,html='',parent=document.body,tag='div'){
 const node=document.createElement(tag);node.id=id;node.innerHTML=html;parent.append(node);return node
}
function crest(parent,id){const img=add(id,'',parent,'img');img.src='assets/mark.svg'}
function landscape(){
 const sky=add('sky'),cv=add('dust','',sky,'canvas')
 cv.width=1920;cv.height=1080
 const c=cv.getContext('2d')
 let seed=31
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const stars=Array.from({length:205},()=>[rand()*1920,rand()*1080,rand()*6.28,.5+rand()*2.1])
 function draw(ms){
  const t=ms*.001;c.clearRect(0,0,1920,1080);c.fillStyle='#ffe6a5'
  for(let [x,y,p,s] of stars){
   const u=x+12*Math.sin(t*.27+p),v=(y+1080-t*s*3%1080)%1080
   c.globalAlpha=.38+.32*Math.cos(p+1.6*t)
   c.beginPath();c.arc(u,v,s,0,7);c.fill()
   if(s>2.39){c.fillRect(u-.7,v-11,1.4,22);c.fillRect(u-7,v-.6,14,1.2)}
  }
  c.globalAlpha=.58;c.strokeStyle='#ffda88';c.lineWidth=1.6
  for(let i=0;i<2;i++){
   c.beginPath()
   for(let x=0;x<=1920;x+=4)c.lineTo(x,952+37*i+Math.sin(x/158+t*.15+i)*28+Math.cos(x/72+i)*11)
   c.stroke()
  }
  c.globalAlpha=.34
  for(let k=0;k<2;k++){
   c.save();c.translate(k?1920:0,0);if(k)c.scale(-1,1)
   for(let i=0;i<4;i++){
    const x=128+i*76,h=[790,705,825,856][i]
    c.beginPath();c.moveTo(x-31,937);c.arc(x,h,31,Math.PI,2*Math.PI);c.lineTo(x+31,935);c.stroke()
    c.fillRect(x-3,h+15,6,25)
   }c.restore()
  }
  requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw);add('frame','',sky)
}
if(mode==='logo'){
 landscape()
 const wrap=add('greetings')
 crest(wrap,'crest')
 add('christmas','<div class="gold">Selamat Natal</div><span>25 Desember 2026</span>',wrap)
 add('join','───　 dan 　───',wrap)
 add('year','<div class="gold">Selamat Tahun Baru</div><span>1 Januari 2027</span>',wrap)
 add('identity','IBADAH NATAL',wrap)
}
if(mode==='background'){
 landscape()
 add('left','<i>✦</i>Terang di tengah Kegelapan')
 add('right','<i>✦</i>IBADAH NATAL')
}
if(mode==='bug')crest(document.body,'corner')
if(mode==='title'){
 add('headers','<span>FIRMAN TUHAN</span><span>IBADAH NATAL</span>')
 add('frames','<section></section><section></section>')
 add('brand','<div>IBADAH NATAL<br><b>PEMBACAAN FIRMAN</b></div>')
 crest(document.body,'seal')
 add('verseTheme','Terang di tengah<br>Kegelapan')
}

import {animate,createTimeline,onScroll,stagger,svg} from 'animejs';
import {Pena,kamera,proyeksi} from './pena.js';
import {gedung,gambarBerita} from './model.js';
import {ATUR} from './atur.js';
import {pengumuman} from './data.js';
import {terdekat,papan} from './tampilan.js';

const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const diam=matchMedia('(prefers-reduced-motion:reduce)').matches,hp=()=>innerWidth<800,EASE='cubicBezier(.22,1,.36,1)';
// halaman dibuat lebih dulu, jadi tanggal dihitung ulang memakai hari ini
if($('.terdekat'))$('.terdekat').innerHTML=terdekat(pengumuman);if($('.papan'))$('.papan').innerHTML=papan(pengumuman);
// titik di gedung yang ditunjuk tiap label: [x,y,z,lapis], urutannya sama dengan label di alat/bangun.mjs
const TITIK=[[-2,.5,5.7,1],[-8.6,2.9,2.3,1],[8.2,2.9,2.3,1],[2.2,-.2,8.2,0]];
if($('#penunjuk'))$('#penunjuk').innerHTML=TITIK.map(()=>'<path/><circle r="4"/>').join('');

// ---------- gedung di layar pertama ----------
const S={gores:diam?1:0,warna:diam?1:0,buka:0,az:0},kursor={x:0};let lukisGedung=()=>{},modelGedung=$('#gedung,[data-g=denah],[data-g=depan]')&&gedung();
if($('#gedung')){
try{
  const k=$('#gedung'),pena=new Pena(k),data=pena.muat(modelGedung),jalur=$$('#penunjuk path'),titik=$$('#penunjuk circle'),label=$$('.ruang a');let W=0,H=0,dpr=1,minta=0;
  const c=(a,b)=>a+(b-a)*S.buka;
  const lukis=()=>{minta=0;const m=hp(),aspek=W/H,muat=m?c(.98,.98):c(.6,.56),jarak=Math.max(20/muat/(2*Math.tan(Math.PI/18)*aspek),m?0:c(46,58));
    const geser=m?[0,c(.05,.12)]:[c(.2,0),c(.05,-.16)],mat=kamera({az:(m?-.72:-.6)+S.buka*(m?.2:.16)+kursor.x*.07,el:c(.2,.66),jarak,ke:[0,c(2,1.6),c(1,1.6)],aspek}),angkat=[0,0,S.buka*3.6,S.buka*6.8];
    pena.gambar(data,{m:mat,geser,angkat,gores:S.gores,warna:S.warna,dpr,tebal:m?1:1.25});
    if(S.buka>.4&&!m)TITIK.forEach((p,i)=>{const [x,y]=proyeksi(mat,p,geser),X=(x+1)/2*W,Y=(1-y)/2*H,r=label[i].getBoundingClientRect(),q=k.getBoundingClientRect(),kiri=r.left-q.left,atas=r.top-q.top;
      const [ax,ay]=kiri+r.width/2<W/2?[kiri+r.width+12,atas+14]:[kiri-12,atas+14];jalur[i].setAttribute('d',`M${ax} ${ay}H${ax+(X-ax)*.35}L${X} ${Y}`);titik[i].setAttribute('cx',X);titik[i].setAttribute('cy',Y)});
    const t=S.buka>.6;$('.ruang').inert=!t;$('.terdekat').inert=S.buka>.3};
  lukisGedung=()=>{minta||=requestAnimationFrame(lukis)};
  new ResizeObserver(()=>{dpr=Math.min(devicePixelRatio,2);W=k.clientWidth;H=k.clientHeight;k.width=W*dpr;k.height=H*dpr;lukis()}).observe(k);
  if(!diam&&matchMedia('(hover:hover)').matches)$('.layar').addEventListener('pointermove',e=>animate(kursor,{x:e.clientX/innerWidth*2-1,duration:700,ease:'out(3)',onUpdate:lukisGedung}));
}catch(e){document.body.classList.add('tanpa-gambar');console.warn('Gambar gedung tidak tampil:',e.message)}

if(!diam){
  createTimeline({onUpdate:lukisGedung}).add(S,{gores:1,duration:2200,ease:'inOut(2)'},0).add(S,{warna:1,duration:1500,ease:'inOut(2)'},1250);
}
createTimeline({defaults:{ease:'linear'},onUpdate:lukisGedung,autoplay:onScroll({target:'.panggung',enter:'top top',leave:'bottom bottom',sync:diam?true:.7})})
  .add('.pembuka, .terdekat',{opacity:[1,0],duration:180},20)
  .add(S,{buka:[0,1],duration:620,ease:'inOut(2)'},60)
  .add(svg.createDrawable('#penunjuk path'),{draw:['0 0','0 1'],duration:180,delay:stagger(30)},620)
  .add('#penunjuk circle',{opacity:[0,1],duration:60,delay:stagger(30)},620)
  .add('.ruang a',{opacity:[0,1],duration:140,delay:stagger(30)},680)
  .add({duration:80},920);
}

// dari halaman lain di situs ini, gambar berita langsung utuh supaya bisa berpindah mulus
const dariDalam=document.referrer.startsWith(location.origin+'/')&&'onpagereveal' in window;
// ---------- gambar kecil: satu WebGL dipakai bersama, hasilnya disalin ----------
try{
  const bantu=document.createElement('canvas'),pena=new Pena(bantu);
  $$('canvas[data-g]').forEach(k=>{const n=k.dataset.g,a=ATUR[n],model=gambarBerita[n]?.()??modelGedung;if(!model)return k.remove();const data=pena.muat(model),jadi=diam||(k.matches('.besar')&&dariDalam),s={gores:jadi?1:0,warna:jadi?1:0},x=k.getContext('2d');
    const lukis=()=>{const w=k.clientWidth,h=k.clientHeight,d=Math.min(devicePixelRatio,2);if(!w)return;if(k.width!==Math.round(w*d)||k.height!==Math.round(h*d)){k.width=Math.round(w*d);k.height=Math.round(h*d)}bantu.width=k.width;bantu.height=k.height;
      pena.gambar(data,{m:kamera({...a,aspek:w/h,jarak:a.lebar/(2*Math.tan(Math.PI/18)*Math.min(w/h,1.75))}),angkat:a.buka?[0,0,60,60]:[0,0,0,0],...s,dpr:d,tebal:1.2});x.drawImage(bantu,0,0)};
    lukis();new ResizeObserver(lukis).observe(k);
    if(!jadi)createTimeline({onUpdate:lukis,autoplay:onScroll({target:k,enter:'bottom-=12% top'})}).add(s,{gores:1,duration:1300,ease:'inOut(2)'},0).add(s,{warna:1,duration:900,ease:'inOut(2)'},700)})
}catch{$$('canvas[data-g]').forEach(k=>k.remove())}

// ---------- lingkaran pulpen di kalender ----------
$$('.kalender .ada path').forEach((p,i)=>{const [g]=svg.createDrawable(p);if(diam)return;animate(g,{draw:['0 0','0 1'],duration:650,delay:i*220,ease:EASE})});
$$('.papan li').forEach(li=>{const t=$(`.kalender [data-t="${li.dataset.t}"]`);if(!t)return;const p=$('path',t);li.addEventListener('pointerenter',()=>{t.classList.add('sorot');if(!diam)animate(svg.createDrawable(p),{draw:['0 0','0 1'],duration:450,ease:EASE})});li.addEventListener('pointerleave',()=>t.classList.remove('sorot'))});


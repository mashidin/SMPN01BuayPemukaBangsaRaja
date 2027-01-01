import {animate,createTimeline,onScroll,stagger,svg} from 'animejs';
import {Pena,kamera,rgb} from './pena.js';
import {gedung,gambarBerita} from './model.js';
import {ATUR,LATAR} from './atur.js';
import {suasana,jamSekolah,tulisJam,tulisan,css,campur} from './waktu.js';
import {pengumuman} from './data.js';
import {terdekat,papan,sisa} from './tampilan.js';

const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const diam=matchMedia('(prefers-reduced-motion:reduce)').matches,hp=()=>innerWidth<800,EASE='cubicBezier(.22,1,.36,1)';
// halaman dibuat lebih dulu, jadi tanggal dihitung ulang memakai hari ini
if($('.terdekat'))$('.terdekat').innerHTML=terdekat(pengumuman);if($('.papan'))$('.papan').innerHTML=papan(pengumuman);
$$('[data-sisa]').forEach(e=>e.textContent=sisa(e.dataset.sisa));
// menu di HP
{const t=$('#menu'),h=$('header'),atur=b=>{h.classList.toggle('buka',b);t.setAttribute('aria-expanded',b);t.textContent=b?'Tutup':'Menu'};t.onclick=()=>atur(!h.classList.contains('buka'));addEventListener('keydown',e=>{if(e.key==='Escape'&&h.classList.contains('buka')){atur(false);t.focus()}});document.addEventListener('click',e=>{if(!h.contains(e.target))atur(false)});addEventListener('pagehide',()=>atur(false))}
// dari halaman lain di situs ini, gambar langsung utuh supaya bisa berpindah mulus
const dariDalam=document.referrer.startsWith(location.origin+'/')&&'onpagereveal' in window;

// ---------- beranda: sekolah menurut jam, atap terbuka, lalu masuk ke papan tulis ----------
const modelGedung=$('[data-g=denah],[data-g=depan]')&&gedung();
if($('#gedung')){
const akar=document.documentElement.style,surya=$('#surya'),tanya=+new URLSearchParams(location.search).get('jam'),sekarang=()=>tanya||jamSekolah();
const langsung=diam||dariDalam,S={gores:langsung?1:0,warna:langsung?1:0,buka:0,selam:0},kursor={x:0},J={jam:sekarang()};let lukis=()=>{},digeser=false,putar=null;
const cat=()=>{const w=suasana(J.jam);akar.setProperty('--langit',css(w.langit));akar.setProperty('--tanah',css(w.tanah));akar.setProperty('--di-langit',tulisan(w.langit));akar.setProperty('--di-tanah',tulisan(w.tanah));
  $('#jam').textContent=`, pukul ${tulisJam(J.jam)}`;surya.setAttribute('aria-valuenow',Math.round(((J.jam%24)+24)%24*60));surya.setAttribute('aria-valuetext',`Pukul ${tulisJam(J.jam)}`);return w};
cat();
try{
  const k=$('#gedung'),pena=new Pena(k),data=pena.muat(gedung(true)),T10=Math.tan(Math.PI/18);let W=0,H=0,dpr=1,minta=0;
  const gambar=()=>{minta=0;const m=hp(),aspek=W/H,w=cat(),b=S.buka,u=S.selam,c=(x,y)=>x+(y-x)*b;
    // bidikan: dekat tanah -> dari atas -> tegak lurus papan tulis
    const j1=Math.max(20/(m?c(1.02,.98):c(.66,.6))/(2*T10*aspek),c(34,48)),j2=Math.min(.95,1.9/aspek)/(2*T10)*.94,jarak=Math.exp(Math.log(j1)+(Math.log(j2)-Math.log(j1))*u),p=(jarak-j2)/(j1-j2),pusat=[3.6,1.55,-2],awal=[0,c(2.2,1.6),c(1,1.6)];
    const el=c(.055,.68)*(1-u**7),az=((m?-.66:-.56)+b*.16+kursor.x*.06)*(1-u**3),geser=[(m?0:c(.17,0))*(1-u),(m?c(-.1,.02):c(-.17,-.1))*(1-u)];
    const mat=kamera({az,el,jarak,ke:pusat.map((v,i)=>v+(awal[i]-v)*p),aspek}),garis=Math.tan(el)/T10+geser[1];
    // matahari terbit di kiri dan terbenam di kanan; malam harinya bulan memakai jalur yang sama
    const t=(((J.jam-6)%12)+12)%12/12,malamkah=((J.jam%24)+24)%24<6||((J.jam%24)+24)%24>=18,jari=m?24:38,hy=(garis+1)/2*H,sx=(m?.6+.3*t:.44+.49*t)*W,puncak=H-(m?230:144),sy=hy+(puncak-hy)*Math.sin(Math.PI*t)**.7;
    surya.style.transform=`translate(${sx}px,${H-Math.max(sy,hy+jari*.4)}px)`;
    const terangi=campur(w.cahaya,[1,1,1],Math.min(1,u*1.6));
    pena.gambar(data,{m:mat,geser,angkat:[0,0,b*3.6+u*30,b*7.2+u*52],gores:S.gores,warna:S.warna,dpr,tebal:m?1:1.3,tinta:w.tinta,cahaya:terangi,lampu:w.lampu,kertas:w.tanah,
      latar:{langit:w.langit,tanah:w.tanah,benda:w.benda,awan:w.awan,malam:w.malam,garisTanah:(garis+1)/2,surya:[sx,sy],jari,sabit:malamkah?1:0,gerak:kursor.x+b*6}})};
  lukis=()=>{minta||=requestAnimationFrame(gambar)};
  new ResizeObserver(()=>{dpr=Math.min(devicePixelRatio,2);W=k.clientWidth;H=k.clientHeight;k.width=W*dpr;k.height=H*dpr;cancelAnimationFrame(minta);gambar()}).observe(k);
  if(!diam&&matchMedia('(hover:hover)').matches)$('.layar').addEventListener('pointermove',e=>{if(!digeser)animate(kursor,{x:e.clientX/innerWidth*2-1,duration:700,ease:'out(3)',onUpdate:lukis})});
  // geser matahari untuk mengubah jam, lepas untuk kembali ke jam sekarang
  const ke=(jam,lama)=>{putar?.pause();if(diam){J.jam=jam;return lukis()}putar=animate(J,{jam,duration:lama,ease:'inOut(3)',onUpdate:lukis})};
  const pulang=()=>{digeser=false;const n=sekarang();ke(n+Math.round((J.jam-n)/24)*24,1400)};let x0=0,j0=0,tunda=0;
  surya.addEventListener('pointerdown',e=>{surya.setPointerCapture(e.pointerId);putar?.pause();clearTimeout(tunda);digeser=true;x0=e.clientX;j0=J.jam});
  surya.addEventListener('pointermove',e=>{if(!digeser)return;J.jam=j0+(e.clientX-x0)/(W*(hp()?.3:.49))*12;lukis()});
  const lepas=()=>{if(digeser){digeser=false;tunda=setTimeout(pulang,2500)}};surya.addEventListener('pointerup',lepas);surya.addEventListener('pointercancel',lepas);
  surya.addEventListener('keydown',e=>{const n={ArrowRight:.5,ArrowUp:.5,ArrowLeft:-.5,ArrowDown:-.5}[e.key];if(n){e.preventDefault();putar?.pause();clearTimeout(tunda);J.jam+=n;lukis();tunda=setTimeout(pulang,6000)}});
  setInterval(()=>{if(!digeser&&Math.abs(J.jam-sekarang())<.1){J.jam=sekarang();lukis()}},30000);
  if(!langsung){const n=J.jam,mulai=n<5.2?n+24:n;J.jam=5.2;createTimeline({onUpdate:lukis}).add(S,{gores:1,duration:1900,ease:'inOut(2)'},0).add(S,{warna:1,duration:1300,ease:'inOut(2)'},900);ke(mulai,1400+(mulai-5.2)*130)}
}catch(e){document.body.classList.add('tanpa-gambar');console.warn('Gambar gedung tidak tampil:',e.message)}

const pasang=()=>{const y=scrollY,a=$('.kelas').offsetTop,kabar=$('.kabar')?.offsetTop??1e9,t=36;document.body.dataset.latar=y+t>=kabar?'kertas':S.selam>.75||y+t>=a?'papan':S.buka>.12?'tanah':'langit';
  const sembunyi=S.buka>.25;surya.inert=sembunyi;$('.terdekat').inert=sembunyi};
addEventListener('scroll',pasang,{passive:true});pasang();
if(!diam)createTimeline({defaults:{ease:'linear'},onUpdate:()=>{lukis();pasang()},autoplay:onScroll({target:'.panggung',enter:'top top',leave:'bottom bottom',sync:.7})})
  .add('.pembuka, .terdekat',{opacity:[1,0],duration:110},10)
  .add(S,{buka:[0,1],duration:300,ease:'inOut(2)'},30)
  .add(S,{selam:[0,1],duration:345,ease:'inOut(1.6)'},335)
  .add({duration:330},670);
}

// ---------- gambar kecil: satu WebGL dipakai bersama, hasilnya disalin ----------
try{
  const bantu=document.createElement('canvas'),pena=new Pena(bantu);
  $$('canvas[data-g]').forEach(k=>{const n=k.dataset.g,a=ATUR[n],model=gambarBerita[n]?.()??modelGedung;if(!model)return k.remove();const data=pena.muat(model),jadi=diam||(k.matches('.besar')&&dariDalam),s={gores:jadi?1:0,warna:jadi?1:0},x=k.getContext('2d');
    const lukis=()=>{const w=k.clientWidth,h=k.clientHeight,d=Math.min(devicePixelRatio,2);if(!w)return;if(k.width!==Math.round(w*d)||k.height!==Math.round(h*d)){k.width=Math.round(w*d);k.height=Math.round(h*d)}bantu.width=k.width;bantu.height=k.height;
      pena.gambar(data,{m:kamera({...a,aspek:w/h,jarak:a.lebar/(2*Math.tan(Math.PI/18)*Math.min(w/h,1.75))}),angkat:a.buka?[0,0,60,60]:[0,0,0,0],...s,dpr:d,tebal:1.2,...(LATAR[n]&&{kertas:rgb(LATAR[n])})});x.drawImage(bantu,0,0)};
    lukis();new ResizeObserver(lukis).observe(k);
    if(!jadi)createTimeline({onUpdate:lukis,autoplay:onScroll({target:k,enter:'bottom-=12% top'})}).add(s,{gores:1,duration:1300,ease:'inOut(2)'},0).add(s,{warna:1,duration:900,ease:'inOut(2)'},700)})
}catch{$$('canvas[data-g]').forEach(k=>k.remove())}

// ---------- lingkaran pulpen di kalender ----------
$$('.kalender .ada path').forEach((p,i)=>{const [g]=svg.createDrawable(p);if(diam)return;animate(g,{draw:['0 0','0 1'],duration:650,delay:i*220,ease:EASE})});
$$('.papan li').forEach(li=>{const t=$(`.kalender [data-t="${li.dataset.t}"]`);if(!t)return;const p=$('path',t);li.addEventListener('pointerenter',()=>{t.classList.add('sorot');if(!diam)animate(svg.createDrawable(p),{draw:['0 0','0 1'],duration:450,ease:EASE})});li.addEventListener('pointerleave',()=>t.classList.remove('sorot'))});


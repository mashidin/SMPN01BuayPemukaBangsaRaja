import {animate,createTimeline,onScroll,stagger,svg} from 'animejs';
import {Pena,kamera,proyeksi} from './pena.js';
import {gedung,gambarBerita} from './model.js';
import {sekolah,kepala,guru,pengumuman,berita} from './data.js';

const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],aman=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const diam=matchMedia('(prefers-reduced-motion:reduce)').matches,hp=()=>innerWidth<800,EASE='cubicBezier(.22,1,.36,1)';
const tgl=s=>new Date(s+'T00:00'),fmt=(s,o)=>tgl(s).toLocaleDateString('id-ID',o),panjang=s=>fmt(s,{weekday:'long',day:'numeric',month:'long'}),lengkap=s=>fmt(s,{day:'numeric',month:'long',year:'numeric'});
const hari=new Date();hari.setHours(0,0,0,0);const sisa=s=>{const n=Math.round((tgl(s)-hari)/864e5);return n<0?'Sudah lewat':n===0?'Hari ini':n===1?'Besok':`${n} hari lagi`};
const urut=[...pengumuman].sort((a,b)=>a.tanggal.localeCompare(b.tanggal)),datang=urut.filter(p=>tgl(p.tanggal)>=hari),jadwal=datang.length?datang:urut.slice(-3);

// ---------- isi halaman ----------
const ada={berita:berita.length,pengumuman:jadwal.length,guru:guru.length};
const menu=[['berita','Berita',ada.berita],['pengumuman','Pengumuman',ada.pengumuman],['guru','Guru',ada.guru],['profil','Profil',1],['kontak','Kontak',1]].filter(m=>m[2]);
$('nav').innerHTML=menu.map(([i,n])=>`<a href="#${i}">${n}</a>`).join('');
$('.terdekat').innerHTML=jadwal.slice(0,3).map(p=>`<a href="#pengumuman"><time datetime="${p.tanggal}">${panjang(p.tanggal)}</time><b>${aman(p.judul)}</b><span>${sisa(p.tanggal)}</span></a>`).join('');
// titik di gedung yang ditunjuk tiap label: [x,y,z,lapis]
const RUANG=[['pengumuman','Pengumuman',`${jadwal.length} jadwal terdekat`,[-2,.5,5.7,1]],['berita','Berita',`${berita.length} cerita terbaru`,[-8.6,2.9,2.3,1]],['profil','Profil',`Sekolah ${sekolah.status.toLowerCase()}, NPSN ${sekolah.npsn}`,[8.2,2.9,2.3,1]],['kontak','Kontak','Alamat dan peta lokasi',[2.2,-.2,8.2,0]]];
$('.ruang').innerHTML=RUANG.map(([i,n,k])=>`<a href="#${i}" data-r="${i}"><b>${n}</b><span>${k}</span></a>`).join('');
$('#penunjuk').innerHTML=RUANG.map(()=>'<path/><circle r="4"/>').join('');

const kartu=b=>`<a class="cerita" href="#berita-${b.id}"><canvas data-g="${b.gambar}" aria-hidden="true"></canvas><div><time datetime="${b.tanggal}">${lengkap(b.tanggal)}</time><h3>${aman(b.judul)}</h3><p>${aman(b.isi[0])}</p></div></a>`;
const kalender=()=>{const d=tgl(jadwal[0].tanggal),th=d.getFullYear(),bl=d.getMonth(),mulai=(new Date(th,bl,1).getDay()+6)%7,n=new Date(th,bl+1,0).getDate();let s='';
  for(let i=1;i<=n;i++){const iso=`${th}-${String(bl+1).padStart(2,'0')}-${String(i).padStart(2,'0')}`,a=jadwal.some(p=>p.tanggal===iso),lalu=new Date(th,bl,i)<hari,ini=+new Date(th,bl,i)===+hari;s+=`<span class="${a?'ada':''} ${lalu?'lalu':''} ${ini?'ini':''}" ${a?`data-t="${iso}"`:''} ${i===1?`style="grid-column:${mulai+1}"`:''}>${a?'<svg viewBox="0 0 60 60"><path d="M37 6C20 2 6 14 7 32c1 15 14 23 28 21 14-2 21-14 18-28C50 12 39 5 24 9"/></svg>':''}${i}</span>`}
  return`<div class="kalender" aria-hidden="true"><p>${d.toLocaleDateString('id-ID',{month:'long',year:'numeric'})}</p><div class="petak">${['Sen','Sel','Rab','Kam','Jum','Sab','Min'].map(h=>`<i>${h}</i>`).join('')}${s}</div></div>`};
const ics=p=>{const t=p.tanggal.replaceAll('-',''),e=new Date(tgl(p.tanggal).getTime()+36*36e5),b=`${e.getFullYear()}${String(e.getMonth()+1).padStart(2,'0')}${String(e.getDate()).padStart(2,'0')}`,bersih=s=>s.replace(/([,;\\])/g,'\\$1');return'data:text/calendar;charset=utf-8,'+encodeURIComponent(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SMPN 01 BPBR//ID','BEGIN:VEVENT',`UID:${t}-smpn01bpbr`,`DTSTAMP:${t}T000000Z`,`DTSTART;VALUE=DATE:${t}`,`DTEND;VALUE=DATE:${b}`,`SUMMARY:${bersih(p.judul)}`,`DESCRIPTION:${bersih(p.ket)}`,'END:VEVENT','END:VCALENDAR'].join('\r\n'))};
const fakta=[['Nama resmi',sekolah.nama],['Status',sekolah.status],['NPSN',sekolah.npsn],['Akreditasi',sekolah.akreditasi],['Kepala sekolah',kepala.nama]].filter(f=>f[1]);
const hubung=[['Telepon',sekolah.telepon,'tel:'],['Email',sekolah.email,'mailto:']].filter(h=>h[1]);
$('#isi').innerHTML=[
  ada.berita&&`<section id="berita" class="lebar"><h2>Berita</h2><div class="daftar">${berita.map(kartu).join('')}</div></section>`,
  ada.pengumuman&&`<section id="pengumuman"><div class="lebar"><h2>Pengumuman</h2><div class="papan">${kalender()}<ol>${jadwal.map(p=>`<li data-t="${p.tanggal}"><time datetime="${p.tanggal}">${panjang(p.tanggal)}</time><h3>${aman(p.judul)}</h3><p>${aman(p.ket)}</p><a download="jadwal-${p.tanggal}.ics" href="${ics(p)}">Simpan ke kalender HP</a></li>`).join('')}</ol></div></div></section>`,
  ada.guru&&`<section id="guru" class="lebar"><h2>Guru dan staf</h2><ul class="guru">${guru.map(g=>`<li><b>${aman(g.nama)}</b><span>${aman(g.mapel)}</span></li>`).join('')}</ul></section>`,
  `<section id="profil" class="lebar"><canvas data-g="denah" role="img" aria-label="Gambar ruang kelas dilihat dari atas"></canvas><div><h2>Profil sekolah</h2><dl>${fakta.map(([a,b])=>`<div><dt>${a}</dt><dd>${aman(b)}</dd></div>`).join('')}</dl>${kepala.sambutan?`<p>${aman(kepala.sambutan)}</p>`:''}</div></section>`,
  `<section id="kontak" class="lebar"><h2>Kontak</h2><div><address>${aman(sekolah.alamat)}</address>${hubung.map(([n,v,k])=>`<p>${n} <a href="${k}${aman(v)}">${aman(v)}</a></p>`).join('')}<a class="tombol" href="${sekolah.peta}" target="_blank" rel="noopener">Buka di Google Maps</a></div></section>`
].filter(Boolean).join('');

// ---------- gedung di layar pertama ----------
const S={gores:diam?1:0,warna:diam?1:0,buka:0,az:0},kursor={x:0};let lukisGedung=()=>{},modelGedung=gedung();
try{
  const k=$('#gedung'),pena=new Pena(k),data=pena.muat(modelGedung),jalur=$$('#penunjuk path'),titik=$$('#penunjuk circle'),label=$$('.ruang a');let W=0,H=0,dpr=1,minta=0;
  const c=(a,b)=>a+(b-a)*S.buka;
  const lukis=()=>{minta=0;const m=hp(),aspek=W/H,muat=m?c(.98,.98):c(.6,.56),jarak=Math.max(20/muat/(2*Math.tan(Math.PI/18)*aspek),m?0:c(46,58));
    const geser=m?[0,c(.05,.12)]:[c(.2,0),c(.05,-.16)],mat=kamera({az:(m?-.72:-.6)+S.buka*(m?.2:.16)+kursor.x*.07,el:c(.2,.66),jarak,ke:[0,c(2,1.6),c(1,1.6)],aspek}),angkat=[0,0,S.buka*3.6,S.buka*6.8];
    pena.gambar(data,{m:mat,geser,angkat,gores:S.gores,warna:S.warna,dpr,tebal:m?1:1.25});
    if(S.buka>.4&&!m)RUANG.forEach(([, , ,p],i)=>{const [x,y]=proyeksi(mat,p,geser),X=(x+1)/2*W,Y=(1-y)/2*H,r=label[i].getBoundingClientRect(),q=k.getBoundingClientRect(),kiri=r.left-q.left,atas=r.top-q.top;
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

// ---------- gambar kecil: satu WebGL dipakai bersama, hasilnya disalin ----------
try{
  const bantu=document.createElement('canvas'),pena=new Pena(bantu),ATUR={kelas:{az:-.5,el:.32,lebar:8.2,ke:[1.2,1.35,0]},tenda:{az:-.62,el:.26,lebar:9.6,ke:[0,1.1,.4]},mimbar:{az:-.55,el:.24,lebar:7.6,ke:[0,1.85,0]},denah:{az:-.35,el:.95,lebar:25.5,ke:[0,.2,2.6],buka:1}};
  $$('canvas[data-g]').forEach(k=>{const n=k.dataset.g,a=ATUR[n],model=n==='denah'?modelGedung:gambarBerita[n]?.();if(!model)return k.remove();const data=pena.muat(model),s={gores:diam?1:0,warna:diam?1:0},x=k.getContext('2d');
    const lukis=()=>{const w=k.clientWidth,h=k.clientHeight,d=Math.min(devicePixelRatio,2);if(!w)return;if(k.width!==Math.round(w*d)||k.height!==Math.round(h*d)){k.width=Math.round(w*d);k.height=Math.round(h*d)}bantu.width=k.width;bantu.height=k.height;
      pena.gambar(data,{m:kamera({...a,aspek:w/h,jarak:a.lebar/(2*Math.tan(Math.PI/18)*Math.min(w/h,1.75))}),angkat:a.buka?[0,0,60,60]:[0,0,0,0],...s,dpr:d,tebal:1.2});x.drawImage(bantu,0,0)};
    k.lukis=lukis;new ResizeObserver(lukis).observe(k);
    if(!diam)createTimeline({onUpdate:lukis,autoplay:onScroll({target:k,enter:'bottom-=12% top'})}).add(s,{gores:1,duration:1300,ease:'inOut(2)'},0).add(s,{warna:1,duration:900,ease:'inOut(2)'},700)})
}catch{$$('canvas[data-g]').forEach(k=>k.remove())}

// ---------- lingkaran pulpen di kalender ----------
$$('.kalender .ada path').forEach((p,i)=>{const [g]=svg.createDrawable(p);if(diam)return;animate(g,{draw:['0 0','0 1'],duration:650,delay:i*220,ease:EASE,autoplay:onScroll({target:'.kalender',enter:'bottom-=25% top'})})});
$$('.papan li').forEach(li=>{const t=$(`.kalender [data-t="${li.dataset.t}"]`);if(!t)return;const p=$('path',t);li.addEventListener('pointerenter',()=>{t.classList.add('sorot');if(!diam)animate(svg.createDrawable(p),{draw:['0 0','0 1'],duration:450,ease:EASE})});li.addEventListener('pointerleave',()=>t.classList.remove('sorot'))});

// ---------- membaca berita ----------
const dialog=$('#baca');let dariDalam=false;
const ganti=f=>document.startViewTransition&&!diam?document.startViewTransition(f):f();
function rute(){const id=+(location.hash.match(/^#berita-(\d+)$/)?.[1]??0),b=berita.find(x=>x.id===id);
  if(!b){if(dialog.open){const a=$('.cerita.aktif');ganti(()=>{dialog.close();a?.classList.remove('aktif');a?.focus({preventScroll:true})})}return}
  const a=$(`.cerita[href="#berita-${id}"]`);$$('.cerita.aktif').forEach(x=>x.classList.remove('aktif'));a.classList.add('aktif');
  ganti(()=>{dialog.innerHTML=`<article><button type="button" class="tutup">Tutup</button><canvas aria-hidden="true"></canvas><time datetime="${b.tanggal}">${lengkap(b.tanggal)}</time><h2 id="judul-baca">${aman(b.judul)}</h2>${b.isi.map(p=>`<p>${aman(p)}</p>`).join('')}</article>`;if(!dialog.open)dialog.showModal();
    const s=$('canvas',a),t=$('canvas',dialog);if(s?.width){t.width=s.width;t.height=s.height;t.getContext('2d').drawImage(s,0,0)}else t.remove()})}
const tutup=()=>{if(dariDalam){dariDalam=false;history.back()}else{history.replaceState(null,'','#berita');rute()}};
document.addEventListener('click',e=>{if(e.target.closest('.cerita'))dariDalam=true;if(e.target.closest('.tutup')||e.target===dialog)tutup()});
dialog.addEventListener('cancel',e=>{e.preventDefault();tutup()});addEventListener('hashchange',rute);
if(location.hash){rute();if(!dialog.open)document.getElementById(location.hash.slice(1))?.scrollIntoView()}
// menu menandai bagian yang sedang dibaca
const lihat=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$$('nav a').forEach(a=>a.toggleAttribute('aria-current',a.hash==='#'+e.target.id))}),{rootMargin:'-40% 0px -55%'});$$('main section').forEach(s=>lihat.observe(s));
addEventListener('scroll',()=>{if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)$$('nav a').forEach(a=>a.toggleAttribute('aria-current',a.hash==='#kontak'))},{passive:true});

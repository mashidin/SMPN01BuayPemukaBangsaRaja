// Potongan HTML yang dipakai saat membangun halaman dan saat halaman dibuka (supaya "3 hari lagi" selalu benar).
export const aman=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const tgl=s=>new Date(s+'T00:00'),fmt=(s,o)=>tgl(s).toLocaleDateString('id-ID',o),iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const panjang=s=>fmt(s,{weekday:'long',day:'numeric',month:'long'}),lengkap=s=>fmt(s,{day:'numeric',month:'long',year:'numeric'});
const kini=()=>iso(new Date());
export const sisa=s=>{const n=Math.round((tgl(s)-tgl(kini()))/864e5);return n<0?'Sudah lewat':n===0?'Hari ini':n===1?'Besok':`${n} hari lagi`};
export const slug=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const alamatBerita=b=>`/berita/${slug(b.judul)}/`,alamatPengumuman=p=>`/pengumuman/${p.tanggal}-${slug(p.judul)}/`;
const bagi=semua=>{const u=[...semua].sort((a,b)=>a.tanggal.localeCompare(b.tanggal));return[u.filter(p=>p.tanggal>=kini()),u.filter(p=>p.tanggal<kini()).reverse()]};

export const terdekat=semua=>{const [datang,lewat]=bagi(semua);return(datang.length?datang:lewat).slice(0,3).map(p=>`<a href="${alamatPengumuman(p)}"><time datetime="${p.tanggal}">${panjang(p.tanggal)}</time><b>${aman(p.judul)}</b><span>${sisa(p.tanggal)}</span></a>`).join('')};
export const ics=p=>{const t=p.tanggal.replaceAll('-',''),b=tgl(p.tanggal);b.setDate(b.getDate()+1);const x=s=>s.replace(/([,;\\])/g,'\\$1');return'data:text/calendar;charset=utf-8,'+encodeURIComponent(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SMPN 01 BPBR//ID','BEGIN:VEVENT',`UID:${t}-${slug(p.judul)}@smpn01`,`DTSTAMP:${t}T000000Z`,`DTSTART;VALUE=DATE:${t}`,`DTEND;VALUE=DATE:${iso(b).replaceAll('-','')}`,`SUMMARY:${x(p.judul)}`,`DESCRIPTION:${x(p.ket)}`,'END:VEVENT','END:VCALENDAR'].join('\r\n'))};
const kalender=(semua,acuan)=>{const d=tgl(acuan),th=d.getFullYear(),bl=d.getMonth(),mulai=(new Date(th,bl,1).getDay()+6)%7,n=new Date(th,bl+1,0).getDate();let s='';
  for(let i=1;i<=n;i++){const t=iso(new Date(th,bl,i)),a=semua.find(p=>p.tanggal===t),e=a?'a':'span';s+=`<${e} class="${[a&&'ada',t<kini()&&'lalu',t===kini()&&'ini'].filter(Boolean).join(' ')}"${a?` data-t="${t}" tabindex="-1" href="${alamatPengumuman(a)}"`:''}${i===1?` style="grid-column:${mulai+1}"`:''}>${a?'<svg viewBox="0 0 60 60"><path d="M37 6C20 2 6 14 7 32c1 15 14 23 28 21 14-2 21-14 18-28C50 12 39 5 24 9"/></svg>':''}${i}</${e}>`}
  return`<div class="kalender" aria-hidden="true"><p>${d.toLocaleDateString('id-ID',{month:'long',year:'numeric'})}</p><div class="petak">${['Sen','Sel','Rab','Kam','Jum','Sab','Min'].map(h=>`<i>${h}</i>`).join('')}${s}</div></div>`};
export const papan=semua=>{if(!semua.length)return'<p>Belum ada pengumuman.</p>';const [datang,lewat]=bagi(semua),baris=p=>`<li data-t="${p.tanggal}"><time datetime="${p.tanggal}">${panjang(p.tanggal)}</time><h2><a href="${alamatPengumuman(p)}">${aman(p.judul)}</a></h2><p>${aman(p.ket)}</p><span class="baca">Baca selengkapnya</span></li>`;
  return kalender(semua,(datang[0]??lewat[0]).tanggal)+`<div>${datang.length?`<ol>${datang.map(p=>baris(p)).join('')}</ol>`:''}${lewat.length?`<h2 class="lewat">Sudah lewat</h2><ol>${lewat.map(p=>baris(p)).join('')}</ol>`:''}</div>`};

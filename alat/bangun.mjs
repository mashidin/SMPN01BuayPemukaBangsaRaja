// Membuat semua halaman dari src/data.js. Jalankan: npm run build
import {mkdirSync,writeFileSync,rmSync,statSync,existsSync} from 'node:fs';
import {sekolah,kepala,guru,pengumuman,berita,unduhan} from '../src/data.js';
import {aman,lengkap,slug,alamatBerita,alamatPengumuman,terdekat,papan,panjang,sisa,ics} from '../src/tampilan.js';
const DOMAIN='https://smpn01buaypemukabangsaraja.my.id',urut=[...berita].sort((a,b)=>b.tanggal.localeCompare(a.tanggal));
if(new Set(urut.map(b=>slug(b.judul))).size!==urut.length)throw Error('Ada dua berita dengan judul yang sama');
const MENU=[['/','Beranda'],['/berita/','Berita'],['/pengumuman/','Pengumuman'],['/download/','Download'],['/profil/','Profil'],['/kontak/','Kontak']];
const gambar=(b,sifat='')=>`<canvas data-g="${b.gambar}" ${sifat} style="view-transition-name:g-${slug(b.judul)}" aria-hidden="true"></canvas>`;
const kartu=(b,h='h3')=>`<a class="cerita" href="${alamatBerita(b)}">${gambar(b)}<div><time datetime="${b.tanggal}">${lengkap(b.tanggal)}</time><${h}>${aman(b.judul)}</${h}><p>${aman(b.isi[0])}</p></div></a>`;

function halaman(jalur,{judul,ket,isi,kelas='',og='sekolah',jenis='website',indeks=true}){
  const penuh=jalur==='/'?sekolah.nama:`${judul} - SMPN 01 Buay Pemuka Bangsa Raja`,aktif=MENU.find(([h])=>h==='/'?jalur==='/':jalur.startsWith(h))?.[0];
  const html=`<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${aman(penuh)}</title>
<meta name="description" content="${aman(ket)}">
${indeks?`<link rel="canonical" href="${DOMAIN}${jalur}">`:'<meta name="robots" content="noindex">'}
<meta property="og:type" content="${jenis}"><meta property="og:locale" content="id_ID"><meta property="og:site_name" content="SMPN 01 Buay Pemuka Bangsa Raja">
<meta property="og:title" content="${aman(judul)}"><meta property="og:description" content="${aman(ket)}"><meta property="og:url" content="${DOMAIN}${jalur}">
<meta property="og:image" content="${DOMAIN}/og/${og}.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#edf1f2">
<link rel="preload" href="/font/overpass.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/gaya.css">
<script src="/app.js" defer blocking="render"></script>
</head>
<body class="${kelas}">
<a class="lompat" href="#isi">Langsung ke isi</a>
<header><a class="merek" href="/">SMPN 01</a><button id="menu" aria-expanded="false" aria-controls="tautan">Menu</button><nav id="tautan" aria-label="Menu utama">${MENU.map(([h,n])=>`<a href="${h}"${h===aktif?` aria-current="${h===jalur?'page':'true'}"`:''}>${n}</a>`).join('')}</nav></header>
<main id="isi">
${isi}
</main>
<footer><div class="lebar"><b>${aman(sekolah.nama)}</b><address>${aman(sekolah.alamat)}</address><p>Pratinjau desain. Berita dan tanggal masih contoh.</p></div></footer>
</body>
</html>
`;
  const f=jalur.endsWith('/')?`.${jalur}index.html`:`.${jalur}`;mkdirSync(f.replace(/[^/]+$/,''),{recursive:true});writeFileSync(f,html)}

for(const d of ['berita','pengumuman','download','profil','kontak'])rmSync(d,{recursive:true,force:true});
halaman('/',{judul:sekolah.nama,ket:'Pengumuman, berita, dan kontak SMP Negeri 01 Buay Pemuka Bangsa Raja, Ogan Komering Ulu Timur, Sumatera Selatan.',kelas:'beranda',isi:`<section class="panggung"><div class="layar">
<canvas id="gedung" role="img" aria-label="Gambar gedung sekolah dengan dinding kuning, garis biru, dan atap genteng cokelat"></canvas>
<div id="surya" role="slider" tabindex="0" aria-label="Jam di gambar, geser untuk melihat pagi sampai malam" aria-valuemin="0" aria-valuemax="1440" aria-valuenow="720"></div>
<div class="pembuka"><h1><span>SMP Negeri 01</span> <span>Buay Pemuka Bangsa Raja</span></h1><p>Desa Anyar<span id="jam"></span></p></div>
<div class="terdekat">${terdekat(pengumuman)}</div>
</div></section>
${pengumuman.length?`<section class="kelas"><div class="lebar"><div class="kepala"><h2>Pengumuman</h2><a href="/pengumuman/">Semua pengumuman</a></div><div class="papan">${papan(pengumuman)}</div></div></section>`:'<section class="kelas"></section>'}
${urut.length?`<section class="lebar kabar"><div class="kepala"><h2>Berita terbaru</h2><a href="/berita/">Semua berita</a></div><div class="daftar">${urut.slice(0,3).map(b=>kartu(b)).join('')}</div></section>`:''}`});
halaman('/berita/',{judul:'Berita',ket:'Kabar kegiatan siswa dan guru SMP Negeri 01 Buay Pemuka Bangsa Raja.',isi:`<div class="lebar hal"><h1>Berita</h1><div class="arsip">${urut.map(b=>kartu(b,'h2')).join('')||'<p>Belum ada berita.</p>'}</div></div>`});
for(const b of urut){const j=alamatBerita(b),lain=urut.filter(x=>x!==b).slice(0,2);halaman(j,{judul:b.judul,ket:b.isi[0],og:slug(b.judul),jenis:'article',isi:`<article class="hal">${gambar(b,'class="besar"')}<time datetime="${b.tanggal}">${lengkap(b.tanggal)}</time><h1>${aman(b.judul)}</h1>${b.isi.map(p=>`<p>${aman(p)}</p>`).join('')}<a class="bagikan" href="https://wa.me/?text=${encodeURIComponent(`${b.judul}\n${DOMAIN}${j}`)}" target="_blank" rel="noopener">Bagikan ke WhatsApp</a></article>${lain.length?`<section class="lebar lainnya"><h2>Berita lain</h2><div>${lain.map(x=>kartu(x)).join('')}</div></section>`:''}`})}
halaman('/pengumuman/',{judul:'Pengumuman',ket:'Jadwal kegiatan, rapat, dan hari penting SMP Negeri 01 Buay Pemuka Bangsa Raja.',kelas:'gelap',isi:`<div class="lebar hal"><h1>Pengumuman</h1><div class="papan">${papan(pengumuman)}</div></div>`});
for(const p of pengumuman){const j=alamatPengumuman(p),lain=pengumuman.filter(x=>x!==p).slice(0,3);halaman(j,{judul:p.judul,ket:`${panjang(p.tanggal)}. ${p.ket}`,jenis:'article',kelas:'gelap',isi:`<article class="hal surat"><p class="kapan"><time datetime="${p.tanggal}">${panjang(p.tanggal)}</time><span data-sisa="${p.tanggal}">${sisa(p.tanggal)}</span></p><h1>${aman(p.judul)}</h1><p class="inti">${aman(p.ket)}</p>${(p.isi??[]).map(x=>`<p>${aman(x)}</p>`).join('')}<div class="aksi"><a class="tombol" download="jadwal-${p.tanggal}.ics" href="${ics(p)}">Simpan ke kalender HP</a><a class="tombol" href="https://wa.me/?text=${encodeURIComponent(`${p.judul}\n${panjang(p.tanggal)}. ${p.ket}\n${DOMAIN}${j}`)}" target="_blank" rel="noopener">Bagikan ke WhatsApp</a></div>${lain.length?`<h2>Pengumuman lain</h2><ul>${lain.map(x=>`<li><a href="${alamatPengumuman(x)}"><b>${aman(x.judul)}</b><span>${panjang(x.tanggal)}</span></a></li>`).join('')}</ul>`:''}</article>`})}
const ukuran=f=>{const n=statSync(`berkas/${f}`).size/1024;return`${f.split('.').pop().toUpperCase()}, ${n<1000?Math.ceil(n)+' KB':(n/1024).toFixed(1).replace('.',',')+' MB'}`};
halaman('/download/',{judul:'Download',ket:'Formulir, kalender, dan berkas lain dari SMP Negeri 01 Buay Pemuka Bangsa Raja.',isi:`<div class="lebar hal"><h1>Download</h1>${unduhan.length?`<ul class="unduh">${unduhan.map(u=>`<li><div><h2>${aman(u.judul)}</h2><p>${aman(u.ket)}</p><p>${ukuran(u.berkas)}</p></div><a class="tombol" href="/berkas/${u.berkas}" download aria-label="Download ${aman(u.judul)}">Download</a></li>`).join('')}</ul>`:'<p>Belum ada berkas.</p>'}</div>`});
const fakta=[['Nama resmi',sekolah.nama],['Status',sekolah.status],['NPSN',sekolah.npsn],['Akreditasi',sekolah.akreditasi],['Kepala sekolah',kepala.nama]].filter(f=>f[1]);
halaman('/profil/',{judul:'Profil sekolah',ket:`${sekolah.nama}, sekolah ${sekolah.status.toLowerCase()} dengan NPSN ${sekolah.npsn}.`,isi:`<div class="lebar hal dua"><canvas data-g="denah" role="img" aria-label="Gambar ruang kelas dilihat dari atas"></canvas><div><h1>Profil sekolah</h1><dl>${fakta.map(([a,b])=>`<div><dt>${a}</dt><dd>${aman(b)}</dd></div>`).join('')}</dl>${kepala.sambutan?`<p>${aman(kepala.sambutan)}</p>`:''}</div></div>${guru.length?`<section class="lebar"><h2>Guru dan staf</h2><ul class="guru">${guru.map(g=>`<li><b>${aman(g.nama)}</b><span>${aman(g.mapel)}</span></li>`).join('')}</ul></section>`:''}`});
const hubung=[['Telepon',sekolah.telepon,'tel:'],['Email',sekolah.email,'mailto:']].filter(h=>h[1]);
halaman('/kontak/',{judul:'Kontak',ket:`Alamat dan peta lokasi: ${sekolah.alamat}`,isi:`<div class="lebar hal dua"><div><h1>Kontak</h1><address>${aman(sekolah.alamat)}</address>${hubung.map(([n,v,k])=>`<p>${n} <a href="${k}${aman(v)}">${aman(v)}</a></p>`).join('')}<a class="tombol" href="${sekolah.peta}" target="_blank" rel="noopener">Buka di Google Maps</a></div><canvas data-g="depan" role="img" aria-label="Gambar gedung sekolah dilihat dari depan"></canvas></div>`});
halaman('/404.html',{judul:'Halaman tidak ditemukan',ket:'Halaman tidak ditemukan',indeks:false,isi:`<div class="lebar hal"><h1>Halaman tidak ditemukan</h1><p>Alamatnya mungkin salah ketik, atau beritanya sudah dihapus.</p><a class="tombol" href="/">Ke beranda</a></div>`});
writeFileSync('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...MENU.map(m=>m[0]),...urut.map(alamatBerita),...pengumuman.map(alamatPengumuman)].map(j=>`<url><loc>${DOMAIN}${j}</loc></url>`).join('')}</urlset>\n`);
for(const n of ['sekolah',...urut.map(b=>slug(b.judul))])if(!existsSync(`og/${n}.png`))console.warn(`Gambar og/${n}.png belum ada, jalankan: npm run og`);

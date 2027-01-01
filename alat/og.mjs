// Memotret gambar pratinjau WhatsApp. Butuh chromium. Jalankan: npm run og
import {execFileSync} from 'node:child_process';import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join,resolve} from 'node:path';
import {buildSync} from 'esbuild';import {berita} from '../src/data.js';import {slug} from '../src/tampilan.js';
const t=mkdtempSync(join(tmpdir(),'og-'));mkdirSync('og',{recursive:true});buildSync({entryPoints:['src/og.js'],bundle:true,outfile:join(t,'og.js')});
writeFileSync(join(t,'og.html'),'<!DOCTYPE html><style>*{margin:0}canvas{display:block}</style><canvas width=1200 height=630></canvas><script src=og.js></script>');
for(const [n,g] of [['sekolah','depan'],...berita.map(b=>[slug(b.judul),b.gambar])])execFileSync('chromium',['--headless=new','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=gl-egl','--hide-scrollbars',`--user-data-dir=${t}/p`,'--window-size=1200,630',`--screenshot=${resolve('og',n+'.png')}`,`file://${t}/og.html?g=${g}`],{stdio:'ignore',timeout:20000});
rmSync(t,{recursive:true});

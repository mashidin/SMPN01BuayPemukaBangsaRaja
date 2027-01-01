// Gambar pratinjau WhatsApp (1200x630), dipotret oleh alat/og.mjs
import {Pena,kamera,rgb} from './pena.js';import {gedung,gambarBerita} from './model.js';import {ATUR,LATAR} from './atur.js';
const n=new URLSearchParams(location.search).get('g'),k=document.querySelector('canvas'),p=new Pena(k),a=ATUR[n];
p.gambar(p.muat(gambarBerita[n]?.()??gedung()),{m:kamera({...a,aspek:1200/630,jarak:a.lebar*1.12/(2*Math.tan(Math.PI/18)*1.7)}),dpr:1,tebal:1.8,...(LATAR[n]&&{kertas:rgb(LATAR[n])})});

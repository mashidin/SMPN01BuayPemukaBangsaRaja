// Suasana menurut jam: warna langit, tanah, garis, dan cahaya. Ubah warnanya di sini.
import {rgb} from './pena.js';
const M={langit:'#14245f',tanah:'#1c3a5c',tinta:'#a9baf5',cahaya:'#8583ad',benda:'#f6f1dc',awan:'#14245f',lampu:1,malam:1};
const S={langit:'#8fd0ee',tanah:'#a3cf84',tinta:'#1f3a9e',cahaya:'#ffffff',benda:'#ffd95a',awan:'#f4fafc',lampu:0,malam:0};
const JAM=[[0,M],[4.6,M],[5.8,{langit:'#f3b9a0',tanah:'#8dab7e',tinta:'#1f3a9e',cahaya:'#e6c9cf',benda:'#ffe08a',awan:'#fbdccb',lampu:.7,malam:0}],[6.5,{...S,langit:'#f8dcae',tanah:'#a9c98a',cahaya:'#fff0dc',benda:'#ffc94f',awan:'#fdf1da',lampu:.2}],[7.1,{...S,langit:'#bfe4e6',tanah:'#aed492'}],[10,S],[15,S],[17.2,{langit:'#f8ab62',tanah:'#adbf6e',tinta:'#1f3a9e',cahaya:'#ffdfb8',benda:'#fff0b8',awan:'#fcd0a0',lampu:.1,malam:0}],[18.3,{langit:'#d9705a',tanah:'#6d7561',tinta:'#1b2f80',cahaya:'#c99aa0',benda:'#ffd27a',awan:'#e99a80',lampu:.9,malam:0}],[19.4,M],[24,M]]
  .map(([j,w])=>[j,Object.fromEntries(Object.entries(w).map(([n,v])=>[n,typeof v==='string'?rgb(v):v]))]);
export const campur=(a,b,t)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*t):a+(b-a)*t;
export function suasana(jam){jam=((jam%24)+24)%24;const i=JAM.findIndex(([j])=>j>jam),[a,A]=JAM[i-1],[b,B]=JAM[i],t=(jam-a)/(b-a);return Object.fromEntries(Object.keys(A).map(n=>[n,campur(A[n],B[n],t)]))}
// waktu sekolah (WIB), di mana pun webnya dibuka
export const jamSekolah=()=>{const d=new Date();return((d.getUTCHours()+7)%24)+d.getUTCMinutes()/60};
export const tulisJam=j=>{const m=Math.floor((((j%24)+24)%24)*60+.01);return`${String(Math.floor(m/60)).padStart(2,'0')}.${String(m%60).padStart(2,'0')}`};
export const css=c=>`rgb(${c.map(v=>Math.round(v*255)).join(' ')})`;
const terang=c=>{const [r,g,b]=c.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
export const tulisan=c=>{const l=terang(c);return 1.05/(l+.05)>(l+.05)/.068?'#fff':'#14245f'};

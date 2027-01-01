import {Model} from './pena.js';
// Warna mengikuti gedung aslinya: dinding kuning, bawah putih, garis biru, genteng cokelat, lis hijau
const KUNING='#f4c94f',PUTIH='#fbfcfd',BIRU='#3d86c6',GENTENG=['#b4664a','#a95c42'],HIJAU='#2f7a5f',KRIM='#fff0c4',KACA='#8fb8d8',KAYU='#d9a067',COKLAT='#6d4130',LANTAI='#dfe4e6',PAPAN='#1f5a48';

export function gedung(luar=false){
  const m=new Model(),L=18,D=4.4;
  m.kotak(L+1.4,.3,D+2.6,LANTAI,{z:.6});m.kotak(5,.24,2.6,LANTAI,{y:-.02,z:D/2+3});for(let i=0;i<3;i++)m.kotak(5.6,.1,.4,LANTAI,{y:-.06-i*.05,z:D/2+4.5+i*.4});
  // isi kelas: papan tulis, meja, bangku
  for(const x of [-7.2,-3.6,3.6,7.2]){m.kotak(2.02,1.07,.05,KAYU,{x,y:1.55,z:-D/2+.15});m.kotak(1.9,.95,.06,PAPAN,{x,y:1.55,z:-D/2+.18});
    for(const c of [-.75,.75])for(let r=0;r<3;r++){const z=-.75+r*.98,X=x+c;m.kotak(1.02,.06,.42,KAYU,{x:X,y:.72,z});for(const e of [-.46,.46])m.kotak(.05,.55,.36,KAYU,{x:X+e,y:.42,z});m.kotak(.8,.05,.28,KAYU,{x:X,y:.46,z:z+.42});m.kotak(.8,.34,.04,KAYU,{x:X,y:.72,z:z+.56})}}
  // dinding
  const w=1;for(const z of [-D/2,D/2]){for(const x of [-5.4,5.4]){const l=7.2,y0=x-l/2+.17,s=(l-.34)/4;m.kotak(l,1,.18,PUTIH,{x,y:.65,z,l:w});m.kotak(l,.16,.24,BIRU,{x,y:1.21,z,l:w});m.kotak(l,.42,.18,KUNING,{x,y:3.05,z,l:w});
      for(let i=0;i<=4;i++)m.kotak(.34,1.58,.18,KUNING,{x:y0+i*s,y:2.06,z,l:w});
      for(let i=0;i<4;i++){const c=y0+(i+.5)*s;for(let n=0;n<4;n++)m.kotak(1.36,.07,.12,COKLAT,{x:c,y:2.48+n*.1,z,l:w});m.kotak(1.37,1.12,.03,KACA,{x:c,y:1.84,z,l:w});for(const e of [-.46,0,.46])m.kotak(.05,1.12,.09,PUTIH,{x:c+e,y:1.84,z,l:w})}}
    for(const e of [-1.25,1.25])m.kotak(1.1,3.1,.18,KUNING,{x:e,y:1.7,z,l:w});m.kotak(1.4,.7,.16,KUNING,{x:0,y:2.9,z,l:w})}
  for(const x of [-9,-5.4,-1.8,1.8,5.4,9])m.kotak(.18,3.1,D-.2,KUNING,{x,y:1.7,l:w});
  for(const x of [-8.8,-6.6,-4.4,4.4,6.6,8.8])m.kotak(.16,3.1,.16,PUTIH,{x,y:1.7,z:D/2+1.4,l:w});
  for(const x of [-2,2]){m.kotak(.46,2.3,.46,KUNING,{x,y:2.1,z:D/2+3.2,l:w});m.kotak(.54,.85,.54,PUTIH,{x,y:.52,z:D/2+3.2,l:w})}
  // rangka dan atap
  const T=2.3,ay=3.3,dz=D/2+1.7,sud=Math.atan2(T,dz),pj=Math.hypot(T,dz);
  for(let i=0;i<=8;i++){const x=-9+i*2.25;for(const e of [1,-1])m.kotak(.12,.14,pj,KAYU,{x,y:ay+T/2,z:e*dz/2,rx:e*sud,l:2});m.kotak(.12,.12,dz*2,KAYU,{x,y:ay,l:2});m.kotak(.1,T,.1,KAYU,{x,y:ay+T/2,l:2})}
  for(let n=0;n<=4;n++)for(const e of n?[1,-1]:[1])m.kotak(L+.8,.08,.08,KAYU,{y:ay+T*(1-n/4)+.1,z:e*dz*n/4,l:2});
  for(const e of [1,-1]){for(let n=0;n<11;n++)m.kotak(L+1.3,.09,pj/11+.04,GENTENG[n%2],{y:ay+.2+T*(1-(n+.5)/11),z:e*dz*(n+.5)/11,rx:e*sud,l:3});m.kotak(L+1.35,.24,.1,HIJAU,{y:ay+.06,z:e*(dz+.06),l:3})}
  m.kotak(L+1.4,.18,.3,GENTENG[1],{y:ay+T+.28,l:3});
  m.prisma([[-2.7,0],[2.7,0],[0,1.6]],.16,KRIM,{y:ay,z:D/2+3.58,l:3});const sp=Math.atan2(1.6,2.7),lp=Math.hypot(1.6,2.7)+.35;
  for(const e of [1,-1]){for(let n=0;n<7;n++)m.kotak(lp/7+.03,.08,3.7,GENTENG[n%2],{x:e*2.95*(n+.5)/7,y:ay+.16+1.75*(1-(n+.5)/7),z:D/2+2.05,rz:-e*sp,l:3});m.kotak(lp,.2,.08,HIJAU,{x:e*1.47,y:ay+.98,z:D/2+3.94,rz:-e*sp,l:3})}
  // paving segi enam di halaman
  const q=.62,t=q*Math.sqrt(3)/2;for(let a=-9;a<=9;a++)for(let b=0;b<6;b++){const x=a*q*1.5,z=D/2+5.4+b*t*2+(a&1?t:0),tepi=Math.abs(x)*.42+Math.abs(b-1)*.9;if(tepi>4.2+(a*7%3)*.3)continue;if(luar)m.padat([...Array(6)].map((_,n)=>[x+Math.cos(-n*Math.PI/3)*q,-.21,z+Math.sin(-n*Math.PI/3)*q]),[[0,1,2,3,4,5]],(a+b)%3?'#d9d6cb':'#cbc8bd');for(let n=0;n<6;n++){if(n>2&&b)continue;const s=n*Math.PI/3,r=s+Math.PI/3;m.ruas([x+Math.cos(s)*q,-.2,z+Math.sin(s)*q],[x+Math.cos(r)*q,-.2,z+Math.sin(r)*q],0,'#8d9cc9')}}
  if(luar){ // pohon kelapa di belakang dan rumput di halaman
    for(const [X,Z,t,c] of [[3.2,-12,8.8,-.8],[6.4,-10,10.8,.6]]){const B=v=>[X+c*v*v*1.3,-.2+v*t,Z];for(let i=0;i<9;i++){const a=B(i/9),b=B((i+1)/9),s=.2-.009*i;m.padat([[a[0]-s,a[1],Z],[a[0]+s,a[1],Z],[b[0]+s*.86,b[1],Z],[b[0]-s*.86,b[1],Z]],[[0,1,2,3]],'#b58a63')}
      const U=B(1);for(let n=0;n<11;n++){const s=n*Math.PI*2/11+X,P=v=>[U[0]+Math.cos(s)*v*3,U[1]+Math.sin(v*2.5)*1.15-v*v*1.1,U[2]+Math.sin(s)*v*3],kx=-Math.sin(s),kz=Math.cos(s);
        for(let i=0;i<8;i++){const a=P(i/8),b=P((i+1)/8),l=.62*Math.sin(Math.PI*(.15+.8*i/8)),r=.62*Math.sin(Math.PI*(.15+.8*(i+1)/8));for(const e of [1,-1])m.padat([a,b,[b[0]+kx*r*e,b[1]-r*.75,b[2]+kz*r*e],[a[0]+kx*l*e,a[1]-l*.75,a[2]+kz*l*e]],[e>0?[0,1,2,3]:[3,2,1,0]],n%2?'#3f9468':HIJAU)}}}
    for(let i=0;i<90;i++){const r=v=>((Math.sin(i*v)*43758.5)%1+1)%1,x=-22+r(12.9)*44,z=5+r(78.2)*3.4;if(Math.abs(x)*.42+Math.abs((z-7.6)/1.07-1)*.9<5.4||z<6&&Math.abs(x)<11)continue;for(let n=0;n<4;n++)m.ruas([x+n*.09,-.2,z],[x+n*.17-.13,.12+n%2*.13,z],0,HIJAU)}}
  // pakis haji di kiri kanan teras
  for(const X of [-4.1,4.1]){const Z=D/2+3.3;m.kotak(.34,.8,.34,COKLAT,{x:X,y:.2,z:Z});for(let n=0;n<11;n++){const s=n*Math.PI*2/11+.2,P=v=>[X+Math.cos(s)*v*1.5,.6+Math.sin(v*2.25)*.95,Z+Math.sin(s)*v*1.5];for(let i=0;i<9;i++){const a=P(i/9),b=P((i+1)/9),k=.26*(1.1-i/9);m.ruas(a,b,0,HIJAU);for(const e of [1,-1])m.ruas(a,[a[0]-Math.sin(s)*k*e+Math.cos(s)*.1,a[1]-.05,a[2]+Math.cos(s)*k*e+Math.sin(s)*.1],0,HIJAU)}}}
  return m}

export const gambarBerita={
  kelas(){const m=new Model();for(const [x,z] of [[-1.5,0],[1.1,-.5]]){m.kotak(2,.1,1,KAYU,{x,y:1.5,z});for(const a of [-.9,.9])for(const b of [-.4,.4])m.kotak(.1,1.5,.1,KAYU,{x:x+a,y:.72,z:z+b});m.kotak(1.8,.4,.8,KAYU,{x,y:1.24,z:z-.03})}
    m.kotak(.09,3.5,.09,KAYU,{x:2.85,y:2,z:.5,rz:.2});m.kotak(.9,.2,.24,BIRU,{x:3.2,y:.42,z:.5,rz:.2});for(let i=0;i<8;i++)m.ruas([2.82+i*.115,.24+i*.022,.6],[2.81+i*.125,.02+i*.01,.64],0,'#2f7a5f');
    const n=8,f=(r,y)=>[...Array(n)].map((_,i)=>[4.3+Math.cos(i*Math.PI/4)*r,y,.9+Math.sin(i*Math.PI/4)*r]);m.padat([...f(.4,0),...f(.56,.9)],[[...Array(n)].map((_,i)=>n-1-i).reverse(),...[...Array(n)].map((_,i)=>[i,i+n,(i+1)%n+n,(i+1)%n]),[...Array(n)].map((_,i)=>2*n-1-i)],KUNING);return m},
  tenda(){const m=new Model();const H=2.5,W=2,Z=2.6;m.padat([[-W,0,Z],[W,0,Z],[0,H,Z],[-W,0,-Z],[W,0,-Z],[0,H,-Z]],[[4,3,5],[1,4,5,2],[3,0,2,5]],KUNING);m.padat([[-W,0,Z],[-.75,0,Z+.02],[0,H,Z]],[[0,1,2]],KRIM);m.padat([[.75,0,Z+.02],[W,0,Z],[0,H,Z]],[[0,1,2]],KRIM);
    m.kotak(.1,2.7,.1,KAYU,{y:1.35,z:Z+.1});for(const e of [1,-1]){for(const z of [-Z,0,Z]){m.ruas([e*W*.5,H*.5,z],[e*(W+1.1),0,z]);m.kotak(.08,.35,.08,COKLAT,{x:e*(W+1.1),y:.1,z})}}m.ruas([0,H,Z],[0,0,Z+2]);m.kotak(.08,.35,.08,COKLAT,{y:.1,z:Z+2});
    for(const [x,z] of [[3.6,3.2],[-3.4,3.4],[4,-1]])for(let i=0;i<5;i++)m.ruas([x+i*.1,0,z],[x+i*.2-.2,.42+i%2*.14,z],0,HIJAU);return m},
  mimbar(){const m=new Model();m.kotak(3.4,.25,2.4,LANTAI,{y:.12});m.prisma([[-.8,.25],[.8,.25],[.95,2.4],[-.95,2.4]],1,KAYU,{z:0});m.kotak(1.25,1.2,.06,KUNING,{y:1.4,z:.54});m.kotak(2.2,.12,1.4,COKLAT,{y:2.6,z:-.05,rx:.28});m.kotak(.8,.04,.55,PUTIH,{x:-.2,y:2.71,z:.02,rx:.28});
    m.kotak(.06,1.1,.06,'#5b6b8c',{x:.62,y:3.1,z:-.3,rx:.2});m.kotak(.2,.42,.2,'#5b6b8c',{x:.62,y:3.75,z:-.1,rx:.5});return m}
};

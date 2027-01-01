// Penggambar garis kecil di atas WebGL2: bidang berwarna + garis tinta yang bisa "digambar" pelan-pelan.
export const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const BIDANG_V=`#version 300 es
in vec3 p;in vec3 n;in vec3 c;in float l;uniform mat4 m;uniform vec2 geser;uniform float angkat[4];out vec3 vn,vc,vp;
void main(){vn=n;vc=c;vp=p;gl_Position=m*vec4(p+vec3(0,angkat[int(l)],0),1);gl_Position.xy+=geser*gl_Position.w;}`;
const BIDANG_F=`#version 300 es
precision highp float;in vec3 vn,vc,vp;uniform vec3 kertas,tinta,cahaya;uniform float warna,dpr,lampu;out vec4 o;
void main(){float d=dot(normalize(vn),normalize(vec3(-.45,.75,.6)));float w=smoothstep(0.,.02,warna*44.-17.-vp.x-vp.y*.5);
vec3 k=vc*(d>.55?1.:d>.1?.95:.84)*cahaya;if(distance(vc,vec3(.561,.722,.847))<.02)k=mix(k,vec3(1.,.83,.42),lampu);k=mix(kertas,k,w);
float a=fract((gl_FragCoord.x+gl_FragCoord.y)/(6.*dpr));if(d<.1)k=mix(k,tinta,.3*w*smoothstep(.2,.12,abs(a-.5)));o=vec4(k,1);}`;
const GARIS_V=`#version 300 es
in vec2 s;in vec3 a;in vec3 b;in vec3 c;in vec2 lu;uniform mat4 m;uniform vec2 geser,layar;uniform float angkat[4],gores,tebal;out vec3 vc;
void main(){float t=clamp((gores*1.35-lu.y)/.35,0.,1.);vec3 y=vec3(0,angkat[int(lu.x)],0);
vec4 A=m*vec4(a+y,1),B=m*vec4(mix(a,b,t)+y,1);vec2 h=(B.xy/B.w-A.xy/A.w)*layar;float pj=length(h);vec2 u=pj>.001?h/pj:vec2(1,0);
vec4 P=s.x<.5?A:B;vec2 off=vec2(-u.y,u.x)*s.y*tebal+u*(s.x-.5)*tebal;P.xy+=off/layar*P.w+geser*P.w;P.z-=.0009*P.w;vc=c;gl_Position=t<=0.?vec4(2,2,2,1):P;}`;
const GARIS_F=`#version 300 es
precision highp float;in vec3 vc;uniform vec3 tinta,cahaya;out vec4 o;void main(){o=vec4(distance(vc,vec3(.122,.227,.62))<.02?tinta:vc*cahaya,1);}`;
// langit, matahari atau bulan, bukit, dan tanah: semuanya warna datar
const LATAR_V=`#version 300 es
in vec2 s;void main(){gl_Position=vec4(s.x*2.-1.,s.y*2.,0,1);}`;
const LATAR_F=`#version 300 es
precision highp float;uniform vec3 langit,tanah,benda,awan;uniform vec2 layar,surya;uniform float garisTanah,jari,dpr,malam,sabit,gerak;out vec4 o;
float acak(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4371.5);}
float bulat(vec2 p,vec2 c,float r){return smoothstep(.7,-.7,length(p-c)-r);}
float gumpal(vec2 p,vec2 c,float r){vec2 q=p-c;if(q.y<0.)return 0.;return max(max(bulat(q,vec2(0),r),bulat(q,vec2(r*1.25,0),r*.72)),max(bulat(q,vec2(-r*1.2,0),r*.6),bulat(q,vec2(r*2.1,0),r*.4)));}
void main(){vec2 p=gl_FragCoord.xy/dpr,L=layar/dpr;float h=garisTanah*L.y;vec3 k=langit;
vec2 g=floor(p/46.),t=(g+.15+.7*vec2(acak(g),acak(g+7.)))*46.;if(acak(g+3.)>.62&&(L.x<800.?p.y<L.y-200.:p.x>400.))k=mix(k,benda,malam*bulat(p,t,.7+acak(g+5.)*.9));
float b=bulat(p,surya,jari);b*=1.-sabit*bulat(p,surya+vec2(jari*.42,jari*.3),jari*.86);k=mix(k,benda,b);
float u=min(L.x,1400.)/1400.*.55+.45;float a=max(gumpal(p,vec2(L.x*.47+gerak*14.,L.y*(L.x<800.?2.:.8)),30.*u),gumpal(p,vec2(L.x*.9+gerak*22.,L.y*.67),38.*u));k=mix(k,awan,a*(1.-malam));
float x=p.x+gerak*6.,j=h+u*(34.+22.*sin(x*.0047+.6)+9.*sin(x*.013));k=mix(k,mix(langit,tanah,.45),smoothstep(-.7,.7,j-p.y));
float y=h+u*(9.+5.*abs(sin(x*.031))+4.*abs(sin(x*.071+1.))+3.*abs(sin(x*.017)));k=mix(k,tanah*.84,smoothstep(-.7,.7,y-p.y));
k=mix(k,tanah,smoothstep(-.7,.7,h-p.y));o=vec4(k,1);}`;

export class Pena{
  constructor(kanvas,kertas='#edf1f2',tinta='#1f3a9e'){
    const g=this.g=kanvas.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:true});if(!g)throw Error('webgl2');
    this.k=kanvas;this.kertas=rgb(kertas);this.tinta=rgb(tinta);
    const buat=(v,f)=>{const p=g.createProgram();for(const [t,s] of [[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));g.attachShader(p,x)}g.linkProgram(p);return p};
    this.L=buat(LATAR_V,LATAR_F);this.B=buat(BIDANG_V,BIDANG_F);this.G=buat(GARIS_V,GARIS_F);this.kotak=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.kotak);g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,-.5,1,-.5,0,.5,1,.5]),g.STATIC_DRAW);
    this.vl=g.createVertexArray();g.bindVertexArray(this.vl);const s=g.getAttribLocation(this.L,'s');g.enableVertexAttribArray(s);g.vertexAttribPointer(s,2,g.FLOAT,false,0,0);
    g.enable(g.DEPTH_TEST);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(1,1);
  }
  muat(model){const g=this.g,isi=(p,data,atr,langkah,inst)=>{g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(data),g.STATIC_DRAW);let o=0;for(const [n,u] of atr){const l=g.getAttribLocation(p,n);if(l>=0){g.enableVertexAttribArray(l);g.vertexAttribPointer(l,u,g.FLOAT,false,langkah*4,o*4);g.vertexAttribDivisor(l,inst)}o+=u}};
    const vb=g.createVertexArray();g.bindVertexArray(vb);isi(this.B,model.bidang,[['p',3],['n',3],['c',3],['l',1]],10,0);
    const vg=g.createVertexArray();g.bindVertexArray(vg);g.bindBuffer(g.ARRAY_BUFFER,this.kotak);const s=g.getAttribLocation(this.G,'s');g.enableVertexAttribArray(s);g.vertexAttribPointer(s,2,g.FLOAT,false,0,0);isi(this.G,model.garis,[['a',3],['b',3],['c',3],['lu',2]],11,1);
    return{vb,vg,nb:model.bidang.length/10,ng:model.garis.length/11}}
  gambar(d,{m,geser=[0,0],angkat=[0,0,0,0],gores=1,warna=1,tebal=1.3,dpr=1,tinta=this.tinta,kertas=this.kertas,cahaya=[1,1,1],lampu=0,latar=null}){const g=this.g,w=this.k.width,h=this.k.height;g.viewport(0,0,w,h);g.clearColor(...kertas,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
    if(latar){g.disable(g.DEPTH_TEST);g.useProgram(this.L);const u=n=>g.getUniformLocation(this.L,n);g.uniform2f(u('layar'),w,h);g.uniform1f(u('dpr'),dpr);for(const [n,v] of Object.entries(latar))v.length?g[`uniform${v.length}fv`](u(n),v):g.uniform1f(u(n),v);g.bindVertexArray(this.vl);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.enable(g.DEPTH_TEST)}
    for(const p of [this.B,this.G]){g.useProgram(p);const u=n=>g.getUniformLocation(p,n);g.uniformMatrix4fv(u('m'),false,m);g.uniform2fv(u('geser'),geser);g.uniform1fv(u('angkat'),angkat);g.uniform3fv(u('tinta'),tinta);g.uniform3fv(u('cahaya'),cahaya);
      if(p===this.B){g.uniform3fv(u('kertas'),kertas);g.uniform1f(u('lampu'),lampu);g.uniform1f(u('warna'),warna);g.uniform1f(u('dpr'),dpr);g.bindVertexArray(d.vb);g.drawArrays(g.TRIANGLES,0,d.nb)}
      else{g.uniform2f(u('layar'),w/2,h/2);g.uniform1f(u('gores'),gores);g.uniform1f(u('tebal'),tebal*dpr);g.bindVertexArray(d.vg);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,d.ng)}}}
}

const kurang=(a,b)=>a.map((v,i)=>v-b[i]),silang=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],titik=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],satu=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
export function kamera({az,el,jarak,ke,aspek,fov=20}){const e=[ke[0]+Math.sin(az)*Math.cos(el)*jarak,ke[1]+Math.sin(el)*jarak,ke[2]+Math.cos(az)*Math.cos(el)*jarak],z=satu(kurang(e,ke)),x=satu(silang([0,1,0],z)),y=silang(z,x),f=1/Math.tan(fov*Math.PI/360),n=jarak*.55,j=jarak+48;
  const p=[f/aspek,f],a=(j+n)/(n-j),b=2*j*n/(n-j),tx=-titik(x,e),ty=-titik(y,e),tz=-titik(z,e);
  return[p[0]*x[0],p[1]*y[0],a*z[0],-z[0],p[0]*x[1],p[1]*y[1],a*z[1],-z[1],p[0]*x[2],p[1]*y[2],a*z[2],-z[2],p[0]*tx,p[1]*ty,a*tz+b,-tz]}

// Penyusun model: kotak, prisma, dan garis lepas
export class Model{
  constructor(tinta='#1f3a9e'){this.bidang=[];this.garis=[];this.t=rgb(tinta);this.asal=[0,0,0]}
  padat(titik3,muka,warna,{x=0,y=0,z=0,rx=0,ry=0,rz=0,l=0}={}){const [ox,oy,oz]=this.asal,c=rgb(warna),v=titik3.map(([a,b,d])=>{[a,b]=[a*Math.cos(rz)-b*Math.sin(rz),a*Math.sin(rz)+b*Math.cos(rz)];[b,d]=[b*Math.cos(rx)-d*Math.sin(rx),b*Math.sin(rx)+d*Math.cos(rx)];[a,d]=[a*Math.cos(ry)+d*Math.sin(ry),-a*Math.sin(ry)+d*Math.cos(ry)];return[a+x+ox,b+y+oy,d+z+oz]}),sisi=new Set();
    for(const f of muka){const n=satu(silang(kurang(v[f[1]],v[f[0]]),kurang(v[f[2]],v[f[0]])));for(let i=1;i<f.length-1;i++)for(const q of [f[0],f[i],f[i+1]])this.bidang.push(...v[q],...n,...c,l);
      f.forEach((a,i)=>{const b=f[(i+1)%f.length],k=a<b?a+'_'+b:b+'_'+a;if(!sisi.has(k)){sisi.add(k);this.ruas(v[a],v[b],l,null,true)}})}return this}
  ruas(a,b,l=0,warna=null,mutlak=false){const o=mutlak?[0,0,0]:this.asal,A=a.map((v,i)=>v+o[i]),B=b.map((v,i)=>v+o[i]);const u=Math.min(1,Math.max(0,l*.2+(A[0]+10)/20*.35+((A[1]*7.3+A[2]*3.1)%1+1)%1*.08));this.garis.push(...A,...B,...(warna?rgb(warna):this.t),l,u);return this}
  kotak(w,h,d,warna,o){const a=w/2,b=h/2,c=d/2;return this.padat([[-a,-b,c],[a,-b,c],[a,b,c],[-a,b,c],[-a,-b,-c],[a,-b,-c],[a,b,-c],[-a,b,-c]],[[0,1,2,3],[5,4,7,6],[1,5,6,2],[4,0,3,7],[3,2,6,7],[4,5,1,0]],warna,o)}
  prisma(poli,d,warna,o){const n=poli.length,c=d/2;return this.padat([...poli.map(([x,y])=>[x,y,c]),...poli.map(([x,y])=>[x,y,-c])],[poli.map((_,i)=>i),poli.map((_,i)=>2*n-1-i),...poli.map((_,i)=>[i,i+n,(i+1)%n+n,(i+1)%n])],warna,o)}
}

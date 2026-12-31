// Penggambar garis kecil di atas WebGL2: bidang berwarna + garis tinta yang bisa "digambar" pelan-pelan.
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const BIDANG_V=`#version 300 es
in vec3 p;in vec3 n;in vec3 c;in float l;uniform mat4 m;uniform vec2 geser;uniform float angkat[4];out vec3 vn,vc,vp;
void main(){vn=n;vc=c;vp=p;gl_Position=m*vec4(p+vec3(0,angkat[int(l)],0),1);gl_Position.xy+=geser*gl_Position.w;}`;
const BIDANG_F=`#version 300 es
precision highp float;in vec3 vn,vc,vp;uniform vec3 kertas,tinta;uniform float warna,dpr;out vec4 o;
void main(){float d=dot(normalize(vn),normalize(vec3(-.45,.75,.6)));float w=smoothstep(0.,.02,warna*34.-17.-vp.x-vp.y*.5);
vec3 k=mix(kertas,vc*(d>.55?1.:d>.1?.95:.84),w);
float a=fract((gl_FragCoord.x+gl_FragCoord.y)/(6.*dpr));if(d<.1)k=mix(k,tinta,.3*w*smoothstep(.2,.12,abs(a-.5)));o=vec4(k,1);}`;
const GARIS_V=`#version 300 es
in vec2 s;in vec3 a;in vec3 b;in vec3 c;in vec2 lu;uniform mat4 m;uniform vec2 geser,layar;uniform float angkat[4],gores,tebal;out vec3 vc;
void main(){float t=clamp((gores*1.35-lu.y)/.35,0.,1.);vec3 y=vec3(0,angkat[int(lu.x)],0);
vec4 A=m*vec4(a+y,1),B=m*vec4(mix(a,b,t)+y,1);vec2 h=(B.xy/B.w-A.xy/A.w)*layar;float pj=length(h);vec2 u=pj>.001?h/pj:vec2(1,0);
vec4 P=s.x<.5?A:B;vec2 off=vec2(-u.y,u.x)*s.y*tebal+u*(s.x-.5)*tebal;P.xy+=off/layar*P.w+geser*P.w;P.z-=.0009*P.w;vc=c;gl_Position=t<=0.?vec4(2,2,2,1):P;}`;
const GARIS_F=`#version 300 es
precision mediump float;in vec3 vc;out vec4 o;void main(){o=vec4(vc,1);}`;

export class Pena{
  constructor(kanvas,kertas='#edf1f2',tinta='#1f3a9e'){
    const g=this.g=kanvas.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:true});if(!g)throw Error('webgl2');
    this.k=kanvas;this.kertas=rgb(kertas);this.tinta=rgb(tinta);
    const buat=(v,f)=>{const p=g.createProgram();for(const [t,s] of [[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));g.attachShader(p,x)}g.linkProgram(p);return p};
    this.B=buat(BIDANG_V,BIDANG_F);this.G=buat(GARIS_V,GARIS_F);this.kotak=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.kotak);g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,-.5,1,-.5,0,.5,1,.5]),g.STATIC_DRAW);
    g.enable(g.DEPTH_TEST);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(1,1);
  }
  muat(model){const g=this.g,isi=(p,data,atr,langkah,inst)=>{g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(data),g.STATIC_DRAW);let o=0;for(const [n,u] of atr){const l=g.getAttribLocation(p,n);if(l>=0){g.enableVertexAttribArray(l);g.vertexAttribPointer(l,u,g.FLOAT,false,langkah*4,o*4);g.vertexAttribDivisor(l,inst)}o+=u}};
    const vb=g.createVertexArray();g.bindVertexArray(vb);isi(this.B,model.bidang,[['p',3],['n',3],['c',3],['l',1]],10,0);
    const vg=g.createVertexArray();g.bindVertexArray(vg);g.bindBuffer(g.ARRAY_BUFFER,this.kotak);const s=g.getAttribLocation(this.G,'s');g.enableVertexAttribArray(s);g.vertexAttribPointer(s,2,g.FLOAT,false,0,0);isi(this.G,model.garis,[['a',3],['b',3],['c',3],['lu',2]],11,1);
    return{vb,vg,nb:model.bidang.length/10,ng:model.garis.length/11}}
  gambar(d,{m,geser=[0,0],angkat=[0,0,0,0],gores=1,warna=1,tebal=1.3,dpr=1}){const g=this.g,w=this.k.width,h=this.k.height;g.viewport(0,0,w,h);g.clearColor(...this.kertas,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
    for(const p of [this.B,this.G]){g.useProgram(p);const u=n=>g.getUniformLocation(p,n);g.uniformMatrix4fv(u('m'),false,m);g.uniform2fv(u('geser'),geser);g.uniform1fv(u('angkat'),angkat);
      if(p===this.B){g.uniform3fv(u('kertas'),this.kertas);g.uniform3fv(u('tinta'),this.tinta);g.uniform1f(u('warna'),warna);g.uniform1f(u('dpr'),dpr);g.bindVertexArray(d.vb);g.drawArrays(g.TRIANGLES,0,d.nb)}
      else{g.uniform2f(u('layar'),w/2,h/2);g.uniform1f(u('gores'),gores);g.uniform1f(u('tebal'),tebal*dpr);g.bindVertexArray(d.vg);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,d.ng)}}}
}

const kurang=(a,b)=>a.map((v,i)=>v-b[i]),silang=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],titik=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],satu=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
export function kamera({az,el,jarak,ke,aspek,fov=20}){const e=[ke[0]+Math.sin(az)*Math.cos(el)*jarak,ke[1]+Math.sin(el)*jarak,ke[2]+Math.cos(az)*Math.cos(el)*jarak],z=satu(kurang(e,ke)),x=satu(silang([0,1,0],z)),y=silang(z,x),f=1/Math.tan(fov*Math.PI/360),n=Math.max(1,jarak-32),j=jarak+42;
  const p=[f/aspek,f],a=(j+n)/(n-j),b=2*j*n/(n-j),tx=-titik(x,e),ty=-titik(y,e),tz=-titik(z,e);
  return[p[0]*x[0],p[1]*y[0],a*z[0],-z[0],p[0]*x[1],p[1]*y[1],a*z[1],-z[1],p[0]*x[2],p[1]*y[2],a*z[2],-z[2],p[0]*tx,p[1]*ty,a*tz+b,-tz]}
export const proyeksi=(m,p,geser)=>{const w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w+geser[0],(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w+geser[1]]};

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

/* TBM walkthrough. Units: metres. Tunnel runs along -Z; "s" is chainage from the shaft wall,
   "u" is distance from the cutterhead face (negative = behind it). y = 0 is the tunnel axis. */
{
const T=THREE,$=i=>document.getElementById(i),PI=Math.PI,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,
 sm=(t,a=0,b=1)=>{t=cl((t-a)/(b-a));return t*t*(3-2*t)};
let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
const GY=20,RI=2.85,RO=3.15,W=1.4,N0=65,NMAX=62,SG=-2.1,WK=-1.2,LEAD=5.2;

const ren=new T.WebGLRenderer({canvas:$('v'),antialias:true,powerPreference:'high-performance'});
ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.05;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.localClippingEnabled=true;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(68,1,.05,600);cam.rotation.order='YXZ';
scene.fog=new T.Fog(0xb9c6cc,60,420);

/* ---------- textures ---------- */
function grime(g,w,h,a,sizes=[23,61,170],mode='overlay'){
 for(const n of sizes){const c=document.createElement('canvas');c.width=n;c.height=Math.max(2,Math.round(n*h/w));const k=c.getContext('2d'),d=k.createImageData(c.width,c.height);
  for(let i=0;i<d.data.length;i+=4){const v=R()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}k.putImageData(d,0,0);
  g.globalCompositeOperation=mode;g.globalAlpha=a;g.imageSmoothingEnabled=true;g.drawImage(c,0,0,w,h)}
 g.globalAlpha=1;g.globalCompositeOperation='source-over'}
function tex(w,h,draw,rx=1,ry=1,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);
 t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t}
const plain=(col,a,sizes)=>(g,w,h)=>{g.fillStyle=col;g.fillRect(0,0,w,h);grime(g,w,h,a,sizes)};
const segDraw=bump=>(g,w,h)=>{g.fillStyle=bump?'#999':'#a9aaa4';g.fillRect(0,0,w,h);if(!bump){grime(g,w,h,.2);
  for(let i=0;i<26;i++){g.fillStyle=`rgba(${i%3?'70,66,58':'225,224,214'},${.04+R()*.09})`;g.fillRect(R()*w,0,2+R()*16,h*(.3+R()*.7))}}else grime(g,w,h,.12,[90,200]);
 const p=(x,y,a,b)=>{g.fillStyle=bump?'#111':'#4c4b46';g.beginPath();g.roundRect(x-a/2,y-b/2,a,b,10);g.fill();if(!bump){g.fillStyle='#2f2e2b';g.fillRect(x-a/2+5,y-b/2+4,a-10,b*.4);g.fillStyle='#8b8172';g.beginPath();g.arc(x,y+2,8,0,7);g.fill()}};
 for(const x of [.12,.31,.5,.69,.88]){p(x*w,.1*h,62,48);p(x*w,.9*h,62,48)}
 for(const y of [.32,.68]){p(.035*w,y*h,36,64);p(.965*w,y*h,36,64)}
 g.strokeStyle=bump?'#333':'#55534c';g.lineWidth=7;g.beginPath();g.arc(w/2,h/2,18,0,7);g.stroke();g.fillStyle=bump?'#222':'#3a3935';g.beginPath();g.arc(w/2,h/2,11,0,7);g.fill()};
const clayDraw=c=>(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);grime(g,w,h,.13,[31,90,260]);for(let i=0;i<150;i++){g.fillStyle=`rgba(${R()<.5?'40,32,22':'196,170,120'},${R()*.13})`;g.beginPath();g.ellipse(R()*w,R()*h,4+R()*46,1.5+R()*5,R()*.5,0,7);g.fill()}};
const checkDraw=(g,w,h)=>{g.fillStyle='#74797a';g.fillRect(0,0,w,h);grime(g,w,h,.22);g.lineWidth=5;for(let i=0;i<8;i++)for(let j=0;j<8;j++){const x=(i+.5)*w/8,y=(j+.5)*h/8,d=(i+j)%2?9:-9;g.strokeStyle='#a4a9a8';g.beginPath();g.moveTo(x-9,y-d);g.lineTo(x+9,y+d);g.stroke()}};
const grateDraw=(g,w,h)=>{g.fillStyle='#8e9493';g.fillRect(0,0,w,h);g.fillStyle='#24282a';for(let i=0;i<16;i++)for(let j=0;j<8;j++)g.fillRect(i*w/16+2,j*h/8+4,w/16-5,h/8-8)};
const wallDraw=(g,w,h)=>{plain('#a2a19a',.12)(g,w,h);for(let i=0;i<70;i++){g.fillStyle=`rgba(55,50,42,${R()*.12})`;g.fillRect(R()*w,R()*h*.6,3+R()*22,h*R())}g.fillStyle='#4e4b45';g.fillRect(0,0,5,h);g.fillRect(w-5,0,5,h)};
const hazDraw=(g,w,h)=>{g.fillStyle='#f0b400';g.fillRect(0,0,w,h);g.fillStyle='#17181a';for(let i=-1;i<4;i++){g.beginPath();g.moveTo(i*w/2,h);g.lineTo(i*w/2+w/4,h);g.lineTo(i*w/2+w/4+h,0);g.lineTo(i*w/2+h,0);g.fill()}};

/* ---------- materials ---------- */
const clip=new T.Plane(new T.Vector3(-1,0,0),1000),CP=[clip];
const M=(color,rough=.7,metal=0,o={})=>new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,...o});
const m={
 seg:M(0xffffff,.9,0,{map:tex(1024,512,segDraw(0)),bumpMap:tex(1024,512,segDraw(1),1,1,false),bumpScale:4,clippingPlanes:CP}),
 segCarry:M(0xffffff,.9,0,{map:tex(1024,512,segDraw(0))}),
 joint:M(0x1c1c1a,1,0,{side:T.DoubleSide,clippingPlanes:CP}),
 skin:M(0xaeb4b2,.62,.45,{side:T.DoubleSide,clippingPlanes:CP,map:tex(512,512,plain('#d5d8d4',.2),4,3)}),
 wall:M(0xffffff,.92,0,{map:tex(512,1024,wallDraw,.4,.1),clippingPlanes:CP}),
 conc:M(0xffffff,.92,0,{map:tex(512,512,plain('#a5a49c',.12),.25,.25),clippingPlanes:CP}),
 conc2:M(0xffffff,.92,0,{map:tex(512,512,plain('#a5a49c',.12),.4,.4)}),
 clay:M(0xffffff,1,0,{map:tex(1024,1024,clayDraw('#84745b'),.12,.12),side:T.DoubleSide}),
 soft:M(0xffffff,1,0,{map:tex(1024,1024,clayDraw('#62665f'),.09,.09),side:T.DoubleSide}),
 sand:M(0xffffff,1,0,{map:tex(1024,1024,clayDraw('#b7a27a'),.09,.09),side:T.DoubleSide}),
 crust:M(0xffffff,1,0,{map:tex(512,512,clayDraw('#8b6f4d'),.2,.2),side:T.DoubleSide}),
 muck:M(0xffffff,.55,0,{map:tex(512,512,clayDraw('#6f5f48'),.8,.8)}),
 groutm:M(0xd9d6cc,.9,0,{side:T.DoubleSide}),
 check:M(0xffffff,.55,.45,{map:tex(512,512,checkDraw,1,1)}),
 grate:M(0xffffff,.6,.4,{map:tex(512,512,grateDraw,1,1)}),
 steel:M(0x8d9392,.42,.75),dark:M(0x34393b,.6,.5),rail:M(0x9a8f82,.35,.85),
 white:M(0xffffff,.55,.1,{map:tex(512,512,plain('#d9dbd6',.16),.5,.5)}),
 blue:M(0x1f5b94,.5,.15),green:M(0x4f7d63,.55,.1),grey:M(0xb4bab8,.55,.15),yellow:M(0xe9ae0c,.55,.05),red:M(0xb5301c,.5,.05),orange:M(0xd8591a,.55,.05),
 rubber:M(0x17191a,.85),belt:M(0x26282a,.9),wood:M(0x9a7748,.9),chrome:M(0xe6e9ea,.16,1),cut:M(0xc9ccc8,.5,.35),carb:M(0x5a5f61,.3,.9),
 haz:M(0xffffff,.6,0,{map:tex(256,64,hazDraw,1.4,3)}),duct:M(0xc4a21c,.8,0,{clippingPlanes:CP}),
 glass:new T.MeshStandardMaterial({color:0xbfd4d6,roughness:.08,metalness:0,transparent:true,opacity:.16,depthWrite:false}),
 lamp:new T.MeshBasicMaterial({color:0xfff6e2}),lampR:new T.MeshBasicMaterial({color:0xff4a28}),lampG:new T.MeshBasicMaterial({color:0x51e08a}),
 blueC:M(0x1f5b94,.5,.15,{side:T.DoubleSide,clippingPlanes:CP}),whiteC:M(0xd9dbd6,.55,.1,{side:T.DoubleSide,clippingPlanes:CP}),
 vest:M(0xff5a12,.8),vestY:M(0xd6e81a,.8),navy:M(0x25344a,.9),skinh:M(0xa9714c,.8),helm:M(0xf4f4ef,.35),helmY:M(0xf0c000,.35),refl:M(0xf0f2ee,.3,.2,{emissive:0x777777}),
 site:M(0xffffff,.95,0,{map:tex(1024,1024,plain('#969184',.12),.05,.05),clippingPlanes:CP}),bld:M(0xffffff,.9,0,{map:tex(128,256,(g,w,h)=>{g.fillStyle='#aab3b6';g.fillRect(0,0,w,h);for(let i=0;i<5;i++)for(let j=0;j<12;j++){g.fillStyle=R()<.5?'#6f8089':'#87979d';g.fillRect(6+i*25,6+j*21,17,12)}},.05,.028)}),
};
for(const k of ['refl'])m[k].emissiveIntensity=.35;

/* ---------- mesh builder: many parts, few draw calls ---------- */
const up=new T.Vector3(0,1,0),Q=new T.Quaternion(),V=(x,y,u)=>new T.Vector3(x,y,-u),E0=new T.Euler(),one=new T.Vector3(1,1,1);
class B{constructor(){this.p=new Map()}
 add(mat,g,x=0,y=0,u=0,rx=0,ry=0,rz=0){g=g.index?g.toNonIndexed():g;g.applyMatrix4(new T.Matrix4().compose(V(x,y,u),Q.setFromEuler(E0.set(rx,ry,rz)),one));(this.p.get(mat)||this.p.set(mat,[]).get(mat)).push(g);return this}
 box(mat,x,y,u,w,h,l,rx,ry,rz){const g=new T.BoxGeometry(w,h,l),a=g.attributes.uv,d=[[l,h],[l,h],[w,l],[w,l],[w,h],[w,h]];for(let i=0;i<24;i++){const q=d[i>>2];a.setXY(i,a.getX(i)*q[0],a.getY(i)*q[1])}return this.add(mat,g,x,y,u,rx,ry,rz)}
 cyl(mat,x,y,u,r,l,ax='u',n=18,r2=r){return this.add(mat,new T.CylinderGeometry(r2,r,l,n),x,y,u,ax=='u'?-PI/2:0,0,ax=='x'?-PI/2:0)}
 bar(mat,a,b,r=.025,n=8){const p=V(...a),q=V(...b),d=q.clone().sub(p),g=new T.CylinderGeometry(r,r,d.length(),n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.clone().normalize()));p.add(q).multiplyScalar(.5);return this.add(mat,g,p.x,p.y,-p.z)}
 hose(mat,pts,r=.03,n=24){return this.add(mat,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,7))}
 ring(mat,r0,r1,u,l,n=64){const s=new T.Shape();s.absarc(0,0,r1,0,2*PI);const h=new T.Path();h.absarc(0,0,r0,0,2*PI,true);s.holes.push(h);return this.add(mat,new T.ExtrudeGeometry(s,{depth:l,bevelEnabled:false,curveSegments:n}),0,0,u+l/2)}
 rail(mat,pts,h=1.05){for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];for(const k of [h,h*.55])this.bar(mat,[a[0],a[1]+k,a[2]],[b[0],b[1]+k,b[2]],.022);const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[2]-a[2])/1.5));for(let j=0;j<=n;j++){const t=j/n,x=mix(a[0],b[0],t),y=mix(a[1],b[1],t),u=mix(a[2],b[2],t);this.bar(mat,[x,y,u],[x,y+h,u],.022)}}return this}
 geos(){return [...this.p].map(([mat,gs])=>{let n=0;for(const g of gs)n+=g.attributes.position.count;const o=new T.BufferGeometry();for(const [k,s] of [['position',3],['normal',3],['uv',2]]){const a=new Float32Array(n*s);let i=0;for(const g of gs){a.set(g.attributes[k].array,i);i+=g.attributes[k].array.length}o.setAttribute(k,new T.BufferAttribute(a,s))}return [mat,o]})}
 to(par,cast=true){const G=new T.Group();for(const [mat,g] of this.geos()){const x=new T.Mesh(g,mat);x.castShadow=cast&&!mat.transparent&&!mat.isMeshBasicMaterial;x.receiveShadow=true;G.add(x)}par.add(G);return G}
 inst(par,n,cast=true){return this.geos().map(([mat,g])=>{const x=new T.InstancedMesh(g,mat,n);x.castShadow=cast&&!mat.isMeshBasicMaterial;x.receiveShadow=true;x.frustumCulled=false;par.add(x);return x})}}
const sign=(par,txt,x,y,u,w,h,ry=0,bg='#1b5fae',fg='#fff')=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,c.height);g.strokeStyle=fg;g.lineWidth=6;g.strokeRect(9,9,494,c.height-18);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';const L=txt.split('\n');let f=c.height/(L.length+.7);g.font=`700 ${f}px "Arial Narrow",Arial,sans-serif`;const wd=Math.max(...L.map(t=>g.measureText(t).width));if(wd>455){f*=455/wd;g.font=`700 ${f}px "Arial Narrow",Arial,sans-serif`}L.forEach((t,i)=>g.fillText(t,256,c.height/2+(i-(L.length-1)/2)*f*1.12));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const q=new T.Mesh(new T.PlaneGeometry(w,h),M(0xffffff,.6,0,{map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.12}));q.position.copy(V(x,y,u));q.rotation.y=ry;par.add(q);return q};

/* ---------- people: Microsoft Rocketbox avatars and captured motion, data in crew.js ---------- */
const crew=[];let CR=null;
function person(par,x,y,u,face=0,o={}){const G=new T.Group();G.o={who:'m107',clip:'idle',...o};G.position.copy(V(x,y,u));G.rotation.y=face;par.add(G);crew.push(G);if(CR)dress(G);return G}
const b64=(t,s)=>{const b=atob(t),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return new t_[s](a.buffer)},t_={f:Float32Array,b:Int8Array,B:Uint8Array,H:Uint16Array,h:Int16Array};
window.initCrew=()=>{const D=window.CREW;CR={a:{},c:{}};const tx=(n,srgb)=>{const im=new Image(),t=new T.Texture(im);im.onload=()=>t.needsUpdate=true;im.src='data:image/jpeg;base64,'+D.tex[n];if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
 for(const k in D.avatars){const a=D.avatars[k],g=new T.BufferGeometry(),A=(n,v,z,q)=>g.setAttribute(n,new T.BufferAttribute(v,z,q));A('position',b64(a.pos,'f'),3);A('normal',b64(a.nor,'b'),3,true);A('uv',b64(a.uv,'f'),2);A('skinIndex',b64(a.si,'B'),4);A('skinWeight',b64(a.sw,'B'),4,true);g.setIndex(new T.BufferAttribute(b64(a.idx,'H'),1));
  a.groups.forEach((q,i)=>g.addGroup(q[0],q[1],i));const mats=a.groups.map(q=>{const n=q[2],h=n.includes('head'),hm=n.includes('helmet');return new T.MeshStandardMaterial({map:tx(n+'_color',true),normalMap:tx(n+'_normal'),normalScale:new T.Vector2(1,1),roughness:hm?.35:h?.62:.86,metalness:0,envMapIntensity:hm?1:.7})});CR.a[k]={g,mats,b:a.bones,hip:a.bones[0][2][1]}}
 for(const k in D.clips){const c=D.clips[k],q=b64(c.q,'h'),t=b64(c.t,'f'),N=c.bones.length,tm=Float32Array.from({length:c.n},(_,i)=>i/c.fps),tr=c.bones.map((n,j)=>{const v=new Float32Array(c.n*4);for(let i=0;i<c.n;i++)for(let e=0;e<4;e++)v[i*4+e]=q[(i*N+j)*4+e]/32767;return new T.QuaternionKeyframeTrack(n.replace(/ /g,'_')+'.quaternion',tm,v)});tr.push(new T.VectorKeyframeTrack('Bip01_Pelvis.position',tm,t));CR.c[k]=new T.AnimationClip(k,-1,tr)}
 crew.forEach(dress);window.CREW=null};
function dress(G){const A=CR.a[G.o.who],bs=A.b.map(([n,p,l,q])=>{const b=new T.Bone();b.name=n.replace(/ /g,'_');b.position.fromArray(l);b.quaternion.fromArray(q);return b});A.b.forEach((b,i)=>{if(b[1]>=0)bs[b[1]].add(bs[i])});
 const x=new T.SkinnedMesh(A.g,A.mats);x.add(bs[0]);x.updateMatrixWorld(true);x.bind(new T.Skeleton(bs),new T.Matrix4());x.castShadow=x.receiveShadow=true;x.boundingSphere=new T.Sphere(new T.Vector3(0,.95,0),1.25);x.rotation.y=PI;G.add(x);G.x=x;G.head=bs.find(b=>b.name=='Bip01_Head');G.mx=new T.AnimationMixer(x);G.act={};play(G,G.o.clip,0);G.mx.update(R()*8)}
function play(G,n,f=.35){if(G.cur==n||!G.mx)return;const a=G.act[n]||(G.act[n]=G.mx.clipAction(CR.c[n])),p=G.act[G.cur];a.reset().play();if(p&&f)a.crossFadeFrom(p,f,false);else p?.stop();G.cur=n}
const hv=new T.Vector3(),hq=new T.Quaternion(),hr=new T.Quaternion();
function animP(p,dt){if(!p.mx)return;p.getWorldPosition(hv);const d=hv.distanceTo(cam.position);if(d>70)return;p.mx.update(dt);
 // glance at a visitor who comes close
 const near=!cut&&d<5.5&&p.o.clip!='sit';let a=near?angd(Math.atan2(-(cam.position.x-hv.x),-(cam.position.z-hv.z)),p.rotation.y):0;if(Math.abs(a)>1.9)a=0;a=cl(a,-.95,.95);if(p==guide&&p.cur=='walk')a=0;p.gl=mix(p.gl||0,a,Math.min(1,dt*3));
 if(Math.abs(p.gl)>.01){p.x.updateMatrixWorld(true);p.head.parent.getWorldQuaternion(hq);hr.setFromAxisAngle(up,p.gl*.8);p.head.quaternion.premultiply(hr.premultiply(hq.clone().invert()).multiply(hq))}}

/* ---------- segments ---------- */
const D=PI/180,A1=67.5*D,A2=22.5*D;
function segGeo(ang){const pos=[],uv=[],idx=[],a0=-ang/2+.0025,a1=ang/2-.0025,w0=.006,w1=W-.006,c=.03,ca=c/RI,n=Math.max(4,Math.round(ang/D/5)),f=ang/A1;
 const P=(r,a,z)=>[r*Math.cos(a),r*Math.sin(a),-z];
 const grid=(fa,fb,cnt,uvf,nd)=>{const i0=idx.length;const b=pos.length/3;for(let i=0;i<=cnt;i++)for(const [k,F] of [[0,fa],[1,fb]]){pos.push(...F(i/cnt));uv.push(...uvf(i/cnt,k))}for(let i=0;i<cnt;i++){const q=b+i*2;idx.push(q,q+1,q+2,q+1,q+3,q+2)}
  for(let i=i0;i<idx.length;i+=3){const [a,b,c]=[0,1,2].map(k=>new T.Vector3().fromArray(pos,idx[i+k]*3)),g=a.clone().add(b).add(c),n=b.sub(a).cross(c.sub(a));if(n.dot(nd(g))<0)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]]}};
 const inw=g=>new T.Vector3(-g.x,-g.y,0),out=g=>new T.Vector3(g.x,g.y,0),bk=()=>new T.Vector3(0,0,1),fw=()=>new T.Vector3(0,0,-1),tan=k=>g=>new T.Vector3(-g.y*k,g.x*k,0);
 const an=(t,e=0)=>mix(a0+e,a1-e,t),U=(t,k)=>[.5+(t-.5)*f,k],dull=(t,k)=>[.2+t*.05,.45+k*.04];
 grid(t=>P(RI,an(t,ca),w0+c),t=>P(RI,an(t,ca),w1-c),n,U,inw);
 grid(t=>P(RI+c,an(t),w0),t=>P(RI,an(t,ca),w0+c),n,dull,bk);grid(t=>P(RI,an(t,ca),w1-c),t=>P(RI+c,an(t),w1),n,dull,fw);
 grid(t=>P(RO,an(t),w0),t=>P(RI+c,an(t),w0),n,dull,bk);grid(t=>P(RI+c,an(t),w1),t=>P(RO,an(t),w1),n,dull,fw);
 grid(t=>P(RO,an(t),w1),t=>P(RO,an(t),w0),n,U,out);
 const Z=t=>mix(w0,w1,t),Zc=t=>mix(w0+c,w1-c,t);
 grid(t=>P(RI,a0+ca,Zc(t)),t=>P(RI+c,a0,Z(t)),1,dull,tan(-1));grid(t=>P(RI+c,a1,Z(t)),t=>P(RI,a1-ca,Zc(t)),1,dull,tan(1));
 grid(t=>P(RI+c,a0,Z(t)),t=>P(RO,a0,Z(t)),1,dull,tan(-1));grid(t=>P(RO,a1,Z(t)),t=>P(RI+c,a1,Z(t)),1,dull,tan(1));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);const h=g.toNonIndexed();h.computeVertexNormals();
 // smooth radial normals on the curved intrados / extrados
 const p=h.attributes.position,q=h.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),r=Math.hypot(x,y),nr=(q.getX(i)*x+q.getY(i)*y)/r;if(Math.abs(nr)>.98)q.setXYZ(i,Math.sign(nr)*x/r,Math.sign(nr)*y/r,0)}return h}
const gStd=segGeo(A1),gKey=segGeo(A2);
/* build order for a ring whose key sits at angle k: opposite the key first, key last */
const order=k=>[k+PI,k+112.5*D,k-112.5*D,k+45*D,k-45*D,k],keyAng=i=>(i%2?90+33.75:90-33.75)*D;
const iStd=new T.InstancedMesh(gStd,m.seg,(N0+NMAX+2)*5),iKey=new T.InstancedMesh(gKey,m.seg,N0+NMAX+2);
{const M4=new T.Matrix4(),c=new T.Color();for(let i=0;i<N0+NMAX+2;i++){const o=order(keyAng(i));for(let j=0;j<6;j++){M4.makeRotationZ(o[j]).setPosition(0,0,-i*W);const I=j<5?iStd:iKey,q=j<5?i*5+j:i;I.setMatrixAt(q,M4);const v=.86+R()*.17;I.setColorAt(q,c.setRGB(v,v,v*.985))}}
 for(const I of [iStd,iKey]){I.frustumCulled=false;I.receiveShadow=true;scene.add(I)}}
const gasket=new T.Mesh(new T.CylinderGeometry(RO-.02,RO-.02,1,64,1,true),m.joint);gasket.rotation.x=PI/2;scene.add(gasket);

/* ---------- shaft and site ---------- */
const site=new T.Group();scene.add(site);const X=7.5,S0=-18;
{const b=new B();
 b.box(m.wall,-X-.4,GY/2-1.1,S0/2,.8,GY+2.2,-S0+1.6).box(m.wall,X+.4,GY/2-1.1,S0/2,.8,GY+2.2,-S0+1.6).box(m.wall,0,GY/2-1.1,S0-.4,2*X,GY+2.2,.8);
 const s=new T.Shape([[-X,-3.2],[X,-3.2],[X,GY],[-X,GY]].map(p=>new T.Vector2(...p))),h=new T.Path();h.absarc(0,0,3.28,0,2*PI,true);s.holes.push(h);b.add(m.wall,new T.ExtrudeGeometry(s,{depth:.8,bevelEnabled:false,curveSegments:48}),0,0,.8);
 b.box(m.conc,0,SG-.6,S0/2,2*X,1.2,-S0);
 for(const y of [13.6,7.2]){b.box(m.conc,-X+.35,y,S0/2,.7,1,-S0).box(m.conc,X-.35,y,S0/2,.7,1,-S0).box(m.conc,0,y,S0+.35,2*X-1.4,1,.7).box(m.conc,0,y,-.35,2*X-1.4,1,.7);b.box(m.steel,5.2,y,-2.1,.5,.5,5.6,0,PI/4).box(m.steel,5.2,y,S0+2.1,.5,.5,5.6,0,-PI/4)}
 b.ring(m.blue,3.2,3.62,-.12,.24);for(let i=0;i<24;i++){const a=i*15*D;b.cyl(m.dark,3.47*Math.cos(a),3.47*Math.sin(a),-.27,.05,.08,'u',8)}
 // ground surface
 const g=new T.Shape([[-160,-190],[160,-190],[160,190],[-160,190]].map(p=>new T.Vector2(...p))),q=new T.Path([[-X,0],[-X,S0],[X,S0],[X,0]].map(p=>new T.Vector2(...p)));g.holes.push(q);b.add(m.site,new T.ExtrudeGeometry(g,{depth:.5,bevelEnabled:false}),0,GY-.5,0,-PI/2);
 // parapet and rails, open at the stair entrance
 b.box(m.haz,1.85,GY+.15,S0-.1,11.3,.3,.2).box(m.haz,0,GY+.15,.1,15.4,.3,.2).box(m.haz,-X-.1,GY+.15,S0/2,.2,.3,18.2).box(m.haz,X+.1,GY+.15,S0/2,.2,.3,18.2);
 b.rail(m.yellow,[[-3.75,GY,S0-.1],[X+.1,GY,S0-.1],[X+.1,GY,.1],[-X-.1,GY,.1],[-X-.1,GY,S0-.1],[-6.25,GY,S0-.1]]);
 // stairs: 8 flights
 const dy=(GY-SG)/8;b.box(m.check,-5,GY-.04,-16.6,2.4,.08,2.9);b.rail(m.yellow,[[-6.2,GY,S0],[-6.2,GY,-15.15]]).rail(m.yellow,[[-3.8,GY,S0],[-3.8,GY,-15.15],[-5,GY,-15.15]]);
 for(let i=0;i<8;i++){const x=i%2?-4.4:-5.6,a=i%2?-11:-15,z=i%2?-15:-11,y0=GY-i*dy,y1=y0-dy;for(let j=0;j<15;j++){const t=(j+.5)/15;b.box(m.check,x,y0-dy*(j+1)/15-.02,mix(a,z,t),1,.04,.28)}
  for(const e of [-.53,.53]){const L=Math.hypot(dy,4);b.box(m.yellow,x+e,(y0+y1)/2-.12,-13,.05,.22,L,(i%2?-1:1)*-Math.atan2(dy,4));b.rail(m.yellow,[[x+e,y0,a],[x+e,y1,z]])}
  if(i<7){const lu=i%2?-15.55:-10.45,eu=i%2?-16.1:-9.9;b.box(m.check,-5,y1-.04,lu,2.4,.08,1.15);b.rail(m.yellow,[[-6.2,y1,z],[-6.2,y1,eu],[-3.8,y1,eu],[-3.8,y1,z]])}}
 for(const x of [-6.25,-3.75])for(const u of [-16.15,-9.85])b.box(m.grey,x,(GY+SG)/2+.4,u,.12,GY-SG+.8,.12);
 // steps up to the tunnel walkway
 for(let i=0;i<5;i++)b.box(m.check,-1.95,SG+.18*(i+1)-.02,-3+.44*i,.9,.04,.42);b.box(m.grate,-1.95,WK-.03,-.45,.9,.06,1).rail(m.yellow,[[-1.45,SG,-3.1],[-1.45,WK,-1],[-1.45,WK,0]]).rail(m.yellow,[[-2.42,SG,-3.1],[-2.42,WK,-1],[-2.42,WK,-.2]]);
 // shaft-bottom equipment
 b.box(m.white,5.4,-.8,-15.2,2.4,2.4,2.4).box(m.green,5.6,-1.2,-11.6,1.8,1.8,2.4).cyl(m.blue,6.1,-1.35,-3,.42,1.4,'y').cyl(m.blue,6.1,-1.35,-4.1,.42,1.4,'y');
 b.bar(m.blue,[6.9,-1.6,-4],[6.9,GY+.5,-4],.09).bar(m.red,[6.9,-1.6,-4.4],[6.9,GY+.5,-4.4],.07).bar(m.rubber,[6.9,-1.6,-4.8],[6.9,GY+.5,-4.8],.06);
 b.cyl(m.duct,0,9.6,-1.5,.46,16,'y',24).hose(m.duct,[[0,2.4,3],[0,2.3,.6],[0,2.35,-1],[0,2.9,-1.5],[0,4,-1.5]],.46);
 for(const y of [3.9,10.4,16.8])for(const u of [-4,-9,-14])b.box(m.lamp,X-.72,y,u,.08,.14,1.2).box(m.lamp,-X+.72,y,u,.08,.14,1.2);
 // surface plant
 for(let i=0;i<3;i++)b.cyl(m.white,16+i*3.6,GY+6.2,6,1.4,8,'y',24).cyl(m.white,16+i*3.6,GY+1.5,6,.2,1.6,'y',24,1.4).cyl(m.grey,16+i*3.6,GY+10.4,6,1.4,.5,'y',24,.4);
 for(let i=0;i<4;i++)for(const y of [0,2.6])b.box([m.white,m.blue,m.grey,m.white][(i+(y?1:0))%4],-20-2.6*i,GY+1.3+y,8,2.44,2.55,12);
 b.box(m.conc2,15,GY+.8,-12,.3,1.6,14).box(m.conc2,24,GY+.8,-12,.3,1.6,14).box(m.conc2,19.5,GY+.8,-5,9,1.6,.3);const hp=new T.SphereGeometry(4.3,24,10,0,2*PI,0,PI/2);hp.scale(1,.42,1.4);b.add(m.muck,hp,19.5,GY,-12);
 for(const [x,u,l,ax] of [[-34,-10,96,0],[34,-10,96,0],[0,38,68,1]])ax?b.box(m.white,x,GY+1.6,u,l,3.2,.1):b.box(m.white,x,GY+1.6,u,.1,3.2,l);
 for(let i=0;i<70;i++){const a=R()*2*PI,r=85+R()*75,hh=8+R()*R()*52;b.box(m.bld,r*Math.cos(a),GY+hh/2,r*Math.sin(a)-10,10+R()*12,hh,10+R()*12)}
 for(const x of [-10.5,10.5])b.box(m.rail,x,GY+.08,-12,.16,.16,60);
 b.to(site);
 const st=new B();for(let k=0;k<3;k++)for(let j=0;j<3;j++){const g=gStd.clone();g.rotateZ(-PI/2);g.translate(0,RO,0);st.add(m.segCarry,g,4.1,SG+.12+.42*j,-9.6+2.1*k-1.6);st.box(m.wood,4.1,SG+.08+.42*j,-9.6+2.1*k-.9,1.4,.1,.12)}
 for(let k=0;k<5;k++)for(let j=0;j<4;j++){const g=gStd.clone();g.rotateZ(-PI/2);g.translate(0,RO,0);st.add(m.segCarry,g,-15,GY+.1+.42*j,-22+2.4*k)}st.to(site);
 sign(site,'TBM LAUNCH SHAFT\nSign in. Helmet, vest and boots',-1.2,GY+1.1,S0-.24,3.4,1);sign(site,'DRIVE 1',-3.4,4.4,-.75,2.6,.7);sign(site,'WALKWAY',-3.3,.9,-.14,.9,.3,0,'#16794a');
 person(site,2.3,GY,-20.2,2.6);person(site,.9,SG,-5.6,2.6,{who:'f101',clip:'idlef'});person(site,2.6,SG,-7.6,-PI/2,{clip:'work'});person(site,8.6,GY,-10,PI/2,{who:'m108',clip:'wave'})}
/* gantry crane that lowers segments */
const crane=new T.Group(),trolley=new T.Group(),load=new T.Group();site.add(crane);{const b=new B();for(const x of [-10.5,10.5]){b.box(m.yellow,x,GY+.5,0,.5,.6,8);for(const u of [-3,3])b.box(m.yellow,x,GY+5.6,u*.75,.5,9.8,.55,u*.07);}for(const u of [-1.6,1.6])b.box(m.yellow,0,GY+11,u,26,1.2,.6);b.box(m.white,8.6,GY+9.3,2.8,1.6,1.8,1.6);b.to(crane);crane.position.z=9.6;sign(crane,'SWL 32 t',0,GY+11,-1.92,3,.8,0,'#e9ae0c','#111');
 new B().box(m.dark,0,GY+11.9,0,2.2,.8,3).to(trolley);crane.add(trolley);
 const l=new B();for(let j=0;j<2;j++){const g=gStd.clone();g.rotateZ(-PI/2);g.translate(0,RO,W/2);l.add(m.segCarry,g,0,-1.9+.42*j,0)}l.box(m.yellow,0,.25,0,2.6,.18,.25);for(const x of [-1.25,1.25])l.bar(m.dark,[x,.2,0],[x,-1.7,0],.03);l.cyl(m.red,0,.55,0,.18,.45,'y');l.to(load);trolley.add(load)}
const rope=new T.Mesh(new T.BoxGeometry(.07,1,.07),m.dark);trolley.add(rope);

/* ---------- tunnel services: one 1.4 m module, repeated ---------- */
let serv,rails;
{const b=new B();b.box(m.grate,-1.95,WK-.03,W/2,.86,.05,W-.01).bar(m.yellow,[-1.5,WK,.7],[-1.5,WK+1.05,.7],.02).bar(m.yellow,[-1.5,WK+1.05,0],[-1.5,WK+1.05,W],.022).bar(m.yellow,[-1.5,WK+.55,0],[-1.5,WK+.55,W],.018).box(m.dark,-1.95,WK-.1,.7,1.1,.08,.08).bar(m.dark,[-1.55,WK-.1,.7],[-1.75,-2.15,.7],.03);
 for(const [mt,y,r] of [[m.blue,-.55,.085],[m.red,-.25,.085],[m.green,.05,.085],[m.grey,.32,.06]]){const x=Math.sqrt((RI-.13)**2-y*y);b.bar(mt,[x,y,0],[x,y,W],r,12).cyl(m.dark,x,y,.02,r+.035,.07)}
 for(const y of [.75,.88,1.01]){const x=-Math.sqrt((RI-.07)**2-y*y);b.bar(m.rubber,[x,y,0],[x,y,W],.045)}b.box(m.dark,2.62,-.1,.7,.05,1.1,.05);
 b.cyl(m.duct,0,2.28,W/2,.45,W,'u',28);b.cyl(m.dark,0,2.28,.03,.458,.03,'u',28);
 serv=b.inst(scene,N0+NMAX);
 const r=new B();r.box(m.dark,0,-2.14,.35,2.9,.14,.16).box(m.dark,0,-2.14,1.05,2.9,.14,.16);for(const x of [-.45,.45])r.box(m.rail,x,-2.02,W/2,.07,.12,W);rails=r.inst(scene,N0+NMAX+14);
 const M4=new T.Matrix4();for(const I of serv)for(let i=0;i<I.count;i++)I.setMatrixAt(i,M4.makeTranslation(0,0,-i*W));for(const I of rails)for(let i=0;i<I.count;i++)I.setMatrixAt(i,M4.makeTranslation(0,0,-(i-12)*W))}
const lampW=[],lampT=[];let lampI;{const n=Math.floor((N0+NMAX)/4),I=lampI=new B().box(m.lamp,0,0,0,.09,.07,1.25).inst(scene,n)[0],M4=new T.Matrix4();for(let i=0;i<n;i++){const s=2.1+i*5.6;I.setMatrixAt(i,M4.makeRotationZ(-.75).setPosition(-1.62,2.18,-s));lampW.push([-1.5,1.95,s])}scene.add(I)}
const rn=[];for(let i=0;i<N0+NMAX;i+=5)rn.push(sign(scene,'R '+String(i+1).padStart(3,'0'),2.36,1.25,i*W+.7,.5,.2,-PI/2+.0,'#f4f4ee','#15181a'));

/* ---------- the machine ---------- */
const tbm=new T.Group();scene.add(tbm);
{const b=new B();
 // shield skin, frames, bulkhead, drive
 for(const r of [3.2,3.25])b.add(m.skin,new T.CylinderGeometry(r,r,8.25,96,1,true),0,0,-4.875,PI/2);b.ring(m.skin,3.2,3.25,-9,.02);
 b.ring(m.white,2.68,3.2,-2.95,.2).ring(m.white,2.72,3.2,-4.85,.3);b.cyl(m.whiteC,0,0,-1.8,3.19,.2,'u',64);for(let i=0;i<12;i++){const a=(i*30+15)*D;if(i==8||i==9)continue;b.box(m.whiteC,.95*Math.cos(a),.95*Math.sin(a),-1.95,.8,.05,.16,0,0,a)}b.cyl(m.dark,0,0,-2.15,.3,.6,'u',28).cyl(m.orange,0,0,-2.5,.2,.2,'u',28);for(let i=0;i<5;i++){const a=(100+i*26)*D;b.hose(i%2?m.rubber:m.blue,[[.2*Math.cos(a),.2*Math.sin(a),-2.58],[.5*Math.cos(a),.5*Math.sin(a),-2.85],[1.15*Math.cos(a),1.15*Math.sin(a),-2.7],[2.45*Math.cos(a),2.45*Math.sin(a),-2.75],[2.6*Math.cos(a),2.6*Math.sin(a),-4.2]],.028,30)}
 for(let i=0;i<20;i++){const a=(i+.5)*18*D;b.cyl(m.blue,2.96*Math.cos(a),2.96*Math.sin(a),-3.85,.125,1.85,'u',16);b.box(m.white,3.08*Math.cos(a+.157),3.08*Math.sin(a+.157),-3.9,.2,.05,1.8,0,0,a+.157)}
 b.ring(m.blue,1.35,2.05,-2.25,.7);for(let i=0;i<9;i++){const a=(-20+i*27.5)*D;if(i>0&&i<4)continue;const x=1.72*Math.cos(a),y=1.72*Math.sin(a);b.cyl(m.orange,x,y,-2.85,.21,.5).cyl(m.grey,x,y,-3.35,.17,.55).cyl(m.dark,x,y,-3.65,.1,.08)}
 // man lock with door wheel
 b.cyl(m.white,.98,.72,-2.75,.66,1.7,'u',32).cyl(m.grey,.98,.72,-3.63,.6,.08,'u',32).cyl(m.dark,.98,.72,-3.69,.44,.04,'u',24);b.add(m.red,new T.TorusGeometry(.2,.025,8,20),.98,.72,-3.8).bar(m.red,[.78,.72,-3.8],[1.18,.72,-3.8],.018).bar(m.red,[.98,.52,-3.8],[.98,.92,-3.8],.018).cyl(m.glass,.98,1.2,-3.66,.08,.06);
 // pressure cells and valves on the bulkhead
 for(const [x,y] of [[-1.9,1.2],[-2.2,0],[-1.05,-.35],[-.5,1.5]])b.cyl(m.chrome,x,y,-1.98,.09,.16).cyl(m.red,x,y,-2.09,.05,.08);b.box(m.grey,-2.1,.65,-2.05,.45,.6,.25).box(m.lampG,-2.2,.8,-2.18,.05,.05,.02).box(m.lampR,-2.05,.8,-2.18,.05,.05,.02);
 // screw conveyor casing
 const a0=[0,-1.9,-1.5],a1=[0,1.78,-12.1];{const c=new B();c.bar(m.blueC,a0,a1,.38,28);c.to(tbm)};for(const t of [.12,.3,.5,.7,.93]){const p=a0.map((v,i)=>mix(v,a1[i],t)),q=a0.map((v,i)=>mix(v,a1[i],t+.012));b.bar(m.dark,p,q,.47,28)}b.bar(m.orange,a1,[0,2.02,-12.75],.27,20).box(m.dark,0,1.32,-11.75,.62,.42,.62).box(m.orange,.52,1.42,-11.75,.5,.18,.2);
 // erector fixed frame
 b.ring(m.dark,2.17,2.4,-4.62,.18);
 // decks: shield, bridge
 b.box(m.check,-.93,WK-.03,-10.1,.9,.06,12.4).box(m.check,-1.15,WK-.03,-4.2,1.1,.06,.9).box(m.check,-1.7,WK-.03,-15.8,1.3,.06,1.2);
 for(const x of [-1.32,1.32])b.box(m.white,x,1.55,-11.3,.16,.3,9);for(const u of [-15.6,-12.9,-7.2])b.box(m.white,0,1.98,u,2.8,.14,.16);
 b.rail(m.yellow,[[-1.36,WK,-15.1],[-1.36,WK,-7]]).rail(m.yellow,[[-.48,WK,-15.2],[-.48,WK,-12.6]]);b.box(m.yellow,0,-1.42,-13.5,.14,.18,14);
 // hoses along the right
 for(let i=0;i<9;i++){const y=-.7+i*.13,o=i*.02;b.hose(i%4==1?m.red:i%4==3?m.blue:m.rubber,[[2.05,y+.5,-17],[1.75+o,y+.1,-14.4],[1.7+o,y-.12-o*2,-11.8],[1.62+o*.4,y,-9.2],[1.52+o*.4,y,-7],[1.5+o*.4,y,-4.5],[2.3,y+.1,-3.6]],.03+(i%3)*.007,48)}
 // backup gantries
 const G=[-20,-29,-38,-47,-56];G.forEach((c,i)=>{const L=8.2;for(const x of [-1.38,1.38]){b.box(m.white,x,WK-.14,c,.18,.2,L).box(m.white,x,1.78,c,.18,.24,L);for(const u of [-3.9,0,3.9])if(!(i==0&&u==0&&x<0))b.box(m.white,x,.3,c+u,.16,2.85,.16)}
  for(const u of [-3.9,0,3.9])b.box(m.white,0,1.8,c+u,2.9,.2,.16);for(const u of [-3.3,3.3])for(const x of [-1.85,1.85])b.cyl(m.dark,x,-1.72,c+u,.2,.14,'x',20).box(m.dark,x*.93,-1.5,c+u,.4,.24,.36);
  b.box(m.grate,-1.95,WK-.03,c,.95,.06,9).box(m.grate,1.95,WK-.03,c,.95,.06,9);for(const u of [-3,1])b.box(m.lamp,-1.75,1.55,c+u,.08,.06,1.3),b.box(m.lamp,1.75,1.55,c+u,.08,.06,1.3);
  if(i)b.rail(m.yellow,[[-1.5,WK,c-4],[-1.5,WK,c+4]]);b.box(m.haz,-1.38,.3,c-3.985,.17,2.8,.02);
  for(const y of [-.2,.02,.24])b.bar(m.rubber,[-2.62,y,c-4.5],[-2.62,y,c+4.5],.04);sign(tbm,'GANTRY '+(i+1),0,1.8,c-4.0,1.1,.2,0,'#fbfbf8','#15181a')});
 for(const u of [-3,1])for(const c of G)lampT.push([-1.55,1.35,c+u]);lampT.push([-1.2,1.75,-13.4],[-1,1.7,-10],[-1.6,1.3,-7.4],[-1.2,1.4,-4.4],[-.9,1,-2.9],[1.5,1.2,-5.4]);
 for(const [x,y,u] of [[-1.2,1.88,-13.4],[-1.2,1.88,-10],[-1.75,1.6,-7.6]])b.box(m.lamp,x,y,u,.09,.06,1.1);b.box(m.lamp,-1.5,1.75,-4.5,.5,.06,.09);b.box(m.lamp,-.8,1.2,-2.1,.5,.06,.09);
 // G1 cross deck and cabin
 b.box(m.check,-.3,WK-.03,-20,2.4,.06,7.6);b.rail(m.yellow,[[.8,WK,-23.8],[.8,WK,-21.2]]);
 b.box(m.white,1.62,-1.14,-19,1.56,.1,4).box(m.white,1.62,1.0,-19,1.56,.08,4).box(m.white,2.38,-.1,-19,.06,2.1,4).box(m.white,1.62,-.1,-21,1.56,2.1,.06).box(m.white,1.62,-.1,-17,1.56,2.1,.06);for(const u of [-21,-19.85,-18.1,-17])b.box(m.white,.86,-.1,u,.07,2.2,.07);b.box(m.white,.86,-.85,-17.55,.05,.6,1.05).box(m.glass,.86,.2,-17.55,.03,1.5,1.05).box(m.lamp,1.6,.93,-19,.5,.04,1.4);
 b.box(m.grey,2.08,-.4,-19,.56,.05,3.4).box(m.dark,2.25,-.78,-19,.12,.7,3.2);b.box(m.dark,1.46,-.69,-19,.46,.08,.48).box(m.dark,1.2,-.36,-19,.07,.6,.42).cyl(m.dark,1.46,-.92,-19,.04,.4,'y');for(let i=0;i<14;i++)b.box([m.lampG,m.lampR,m.grey,m.yellow][i%4],2.12+(i%2)*.07,-.37,-18.2-.12*i,.03,.02,.04);
 // equipment on the right-hand side
 b.box(m.blue,1.92,-.55,-26.8,.86,1.2,2.6).cyl(m.grey,1.92,.28,-26.2,.24,.9,'u').cyl(m.grey,1.92,.28,-27.5,.24,.9,'u').box(m.blue,1.92,-.55,-30.6,.86,1.2,2.8).cyl(m.orange,1.92,.3,-30,.22,1).cyl(m.orange,1.92,.3,-31.4,.22,1).cyl(m.chrome,1.62,-.1,-28.6,.09,1.5,'y');
 for(const [u,mt] of [[-35.4,m.green],[-37.1,m.grey]])b.cyl(mt,1.92,-.35,u,.45,1.5,'y',28).cyl(m.dark,1.92,.44,u,.47,.08,'y',28).cyl(m.steel,1.92,.62,u,.13,.3,'y');b.box(m.grey,1.92,-.8,-39.2,.8,.7,1.6).cyl(m.red,1.92,-.2,-39.2,.16,1.2,'u').box(m.white,1.92,-.25,-41,.8,1.8,1);
 for(let i=0;i<5;i++)b.box(m.grey,1.95,-.2,-43.7-1.02*i,.8,1.95,.98).box(m.dark,1.54,.35,-43.7-1.02*i,.02,.4,.6).box(m.lampG,1.53,.68,-43.95-1.02*i,.02,.04,.04).box(m.lampR,1.53,.68,-43.8-1.02*i,.02,.04,.04);b.box(m.green,1.92,-.35,-50,.84,1.6,1.9);for(let i=0;i<9;i++)b.box(m.dark,1.48,-.35,-49.2-.2*i,.06,1.3,.04);
 b.add(m.rubber,new T.TorusGeometry(.56,.2,12,28),1.98,-.3,-54,0,PI/2).add(m.red,new T.TorusGeometry(.56,.14,12,28),1.98,-.3,-55.6,0,PI/2).add(m.blue,new T.TorusGeometry(.56,.14,12,28),1.98,-.3,-57,0,PI/2).box(m.wood,1.9,-.8,-58.8,.8,.7,1.2);
 b.cyl(m.duct,0,2.32,-33.5,.28,33,'u',20).cyl(m.dark,0,2.3,-52.5,.47,5,'u',28);
 // belt frame
 const belt=[[-12.3,.98],[-20,1.38],[-50,1.38]];for(let i=1;i<3;i++){const [u0,y0]=belt[i-1],[u1,y1]=belt[i];for(const x of [-.46,.46])b.bar(m.yellow,[x,y0,u0],[x,y1,u1],.045,6);const n=Math.round((u0-u1)/1.3);for(let k=0;k<=n;k++){const t=k/n;b.cyl(m.dark,0,mix(y0,y1,t)-.07,mix(u0,u1,t),.05,.86,'x',10)}}b.cyl(m.dark,0,1.28,-50,.12,.8,'x',16).cyl(m.dark,0,.9,-12.3,.1,.8,'x',16);
 b.to(tbm);
 sign(tbm,'MAN LOCK\nCompressed air entry only',.98,1.52,-3.62,.9,.24,0,'#c9281c');sign(tbm,'CONTROL CABIN',.8,.98,-19.4,1.1,.2,-PI/2);sign(tbm,'HYDRAULIC POWER',1.47,.0,-26.8,1.1,.2,-PI/2);sign(tbm,'GROUT  A',1.45,-.3,-35.4,.6,.22,-PI/2,'#16794a');sign(tbm,'GROUT  B',1.45,-.3,-37.1,.6,.22,-PI/2,'#16794a');sign(tbm,'FOAM',1.5,-.6,-39.2,.6,.22,-PI/2);sign(tbm,'HIGH VOLTAGE',1.46,.25,-50,.9,.24,-PI/2,'#f0b400','#111');
 person(tbm,1.44,WK+.11,-19,-PI/2,{who:'m102',clip:'sit'});person(tbm,1.75,WK,-34.3,.25,{who:'f101',clip:'idlef'});person(tbm,1.75,WK,-42.1,.7,{clip:'idle2'});person(tbm,.42,WK,-22.7,-2.2,{who:'m108',clip:'listen'})}
const erW=person(tbm,-1.4,WK,-4.25,-2.6,{clip:'work'});
// belts
const beltT=tex(128,256,(g,w,h)=>{plain('#2a2c2e',.25)(g,w,h);g.fillStyle='#6b583f';for(let i=0;i<60;i++){g.globalAlpha=.5;g.beginPath();g.ellipse(w*(.25+R()*.5),R()*h,6+R()*12,5+R()*9,R(),0,7);g.fill()}},1,10);beltT.wrapT=T.RepeatWrapping;
const beltM=M(0xffffff,.8,0,{map:beltT,side:T.DoubleSide});for(const [u0,y0,u1,y1] of [[-12.3,1,-20,1.4],[-20,1.4,-50,1.4]]){const L=Math.hypot(u1-u0,y1-y0),g=new T.PlaneGeometry(.78,L);const q=g.attributes.uv;for(let i=0;i<4;i++)q.setY(i,q.getY(i)*L/16);g.rotateX(-PI/2);const x=new T.Mesh(g,beltM);x.position.set(0,(y0+y1)/2,-(u0+u1)/2);x.rotation.x=-Math.atan2(y1-y0,u0-u1);tbm.add(x)}
const LN=150,lump=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),m.muck,LN),lumpD=[...Array(LN)].map((_,i)=>({t:i/LN,x:(R()-.5)*.42,r:.05+R()*.075,a:R()*6}));lump.castShadow=true;lump.frustumCulled=false;tbm.add(lump);
const FN=46,fall=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),m.muck,FN*2);fall.frustumCulled=false;tbm.add(fall);
// cutterhead
const ch=new T.Group();tbm.add(ch);{const b=new B();b.ring(m.cut,2.98,3.24,-.32,.6,80).cyl(m.cut,0,0,-.25,.62,.6,'u',32).cyl(m.carb,0,0,.2,.5,.42,'u',4,.03);
 const arc=(r0,r1,a0,a1,u,l,mt)=>{const s=new T.Shape();s.absarc(0,0,r1,a0,a1);s.absarc(0,0,r0,a1,a0,true);b.add(mt,new T.ExtrudeGeometry(s,{depth:l,bevelEnabled:false,curveSegments:14}),0,0,u)};
 for(let i=0;i<6;i++){const a=i*60*D,c=Math.cos(a),s=Math.sin(a);b.box(m.cut,1.75*c,1.75*s,-.27,2.6,.46,.46,0,0,a);
  for(let k=0;k<9;k++){const r=.72+k*.275;for(const e of [-1,1]){const px=r*c-e*.27*s,py=r*s+e*.27*c;b.box(k%3?m.carb:m.orange,px,py,.03,.2,.13,.24,0,e*.25,a)}if(k%2)b.box(m.carb,r*c,r*s,.06,.09,.3,.26,0,0,a)}
  arc(1.95,2.99,a+.2,a+.66,-.14,.16,m.cut);arc(.95,1.6,a+.52,a+.86,-.14,.14,m.cut);for(let k=0;k<4;k++){const q=a+.09*k-.1,r=3.13;b.box(m.carb,r*Math.cos(q),r*Math.sin(q),.03,.16,.2,.2,0,0,q)}
  for(const r of [1.1,2.3])b.cyl(m.chrome,r*c,r*s,-.02,.05,.06,'u',10);b.bar(m.dark,[1.7*c,1.7*s,-.45],[1.55*c,1.55*s,-1.75],.12)}
 b.cyl(m.muck,0,0,-.62,2.98,.1,'u',48);b.to(ch)}
{const g=new T.CylinderGeometry(3.12,3.12,1,48,1,true,PI,PI),q=g.attributes.uv;for(let i=0;i<q.count;i++)q.setX(i,q.getX(i)*9.8);const x=new T.Mesh(g,m.muck);x.rotation.x=PI/2;x.position.z=1.2;m.muck.side=T.DoubleSide;tbm.add(x)}
// screw flight, seen in cutaway through a window at the outlet
const flight=new T.Group();{const a=V(0,-1.9,-1.45),b=V(0,1.78,-12.05),L=a.distanceTo(b),n=420,p=[],ix=[];for(let i=0;i<=n;i++){const t=i/n,w=t*L/.62*2*PI;for(const q of [.08,.33])p.push(q*Math.cos(w),t*L,q*Math.sin(w));if(i<n){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const o=new T.Group();o.position.copy(a);o.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize());o.add(flight);flight.add(new T.Mesh(g,M(0xb9bdbb,.4,.6,{side:T.DoubleSide})));const sh=new T.Mesh(new T.CylinderGeometry(.09,.09,L,14),m.steel);sh.position.y=L/2;flight.add(sh);tbm.add(o)}
const cutT=new T.Group();cutT.visible=false;tbm.add(cutT);{const g=new T.PlaneGeometry(1.02,6.3),q=g.attributes.uv;for(let i=0;i<4;i++)q.setXY(i,q.getX(i),q.getY(i)*6.3);g.rotateY(PI/2);g.translate(.01,0,1.19);cutT.add(new T.Mesh(g,m.muck))}
// jacks
const rods=new T.InstancedMesh(new T.CylinderGeometry(.075,.075,1,14).rotateX(PI/2).translate(0,0,.5),m.chrome,20),shoes=new T.InstancedMesh(new T.BoxGeometry(.24,.62,.14),m.dark,20);for(const x of [rods,shoes]){x.frustumCulled=false;x.castShadow=true;tbm.add(x)}
// erector
const er=new T.Group();tbm.add(er);{const b=new B();b.ring(m.yellow,1.86,2.16,-4.68,.34);for(let i=0;i<30;i++){const a=i*12*D;b.box(m.dark,2.01*Math.cos(a),2.01*Math.sin(a),-4.87,.07,.07,.04,0,0,a)}
 for(const e of [-1,1])b.box(m.yellow,2.0,e*.52,-5.75,.22,.16,2);b.box(m.yellow,2.0,0,-6.6,.2,1.2,.16);b.box(m.haz,1.88,0,-6.69,.3,1.0,.02);b.to(er)}
const head=new T.Group();er.add(head);new B().box(m.orange,0,0,-5.9,.16,.86,.7).cyl(m.chrome,.08,.3,-5.9,.045,.5,'x').cyl(m.chrome,.08,-.3,-5.9,.045,.5,'x').box(m.dark,.1,0,-5.9,.1,.5,.4).to(head);
const cS=new T.Mesh(gStd,m.segCarry),cK=new T.Mesh(gKey,m.segCarry);for(const x of [cS,cK]){x.castShadow=x.receiveShadow=true;tbm.add(x)}
const feed=[];for(let i=0;i<4;i++){const x=new T.Mesh(gStd,m.segCarry);x.rotation.z=-PI/2;x.castShadow=x.receiveShadow=true;tbm.add(x);feed.push(x)}
// train
const train=new T.Group();tbm.add(train);const fills=[];{const b=new B();for(let i=0;i<3;i++){const c=-39-6.5*i;for(const x of [-.78,.78])b.box(m.orange,x,-1.05,c,.07,1.25,6);for(const u of [-3,3])b.box(m.orange,0,-1.05,c+u,1.6,1.25,.07);b.box(m.orange,0,-1.62,c,1.6,.1,6).box(m.dark,0,-1.75,c,1,.14,5.6);for(let k=0;k<5;k++)for(const x of [-.83,.83])b.box(m.orange,x,-1.05,c-2.6+1.3*k,.05,1.2,.1);for(const u of [-2.1,2.1])for(const x of [-.45,.45])b.cyl(m.dark,x,-1.8,c+u,.17,.1,'x',18);b.box(m.dark,0,-1.7,c-3.25,.12,.1,.5);
  const g=new T.PlaneGeometry(1.5,5.9,8,24);g.rotateX(-PI/2);const p=g.attributes.position;for(let q=0;q<p.count;q++)p.setY(q,(1-Math.abs(p.getX(q))/.8)*.28+R()*.09);g.computeVertexNormals();const f=new T.Mesh(g,m.muck);f.position.set(0,-1.5,-c);f.receiveShadow=true;train.add(f);fills.push(f)}
 b.box(m.yellow,0,-1.35,-57.9,1.4,.7,4.2).box(m.yellow,0,-.65,-59,1.3,.85,1.6).box(m.glass,0,-.55,-58.17,1.1,.5,.04).box(m.yellow,0,-.86,-56.9,1.1,.3,2).box(m.haz,0,-1.35,-60.02,1.4,.5,.04).box(m.haz,0,-1.35,-55.78,1.4,.5,.04).box(m.lamp,-.45,-.95,-60.03,.16,.12,.04).box(m.lamp,.45,-.95,-60.03,.16,.12,.04).box(m.lampR,0,-.17,-59,.12,.1,.12);for(const u of [-56.6,-59.2])for(const x of [-.45,.45])b.cyl(m.dark,x,-1.8,u,.2,.1,'x',18);b.to(train)}
// cabin screens
const sc=document.createElement('canvas');sc.width=1024;sc.height=320;const sg=sc.getContext('2d'),sT=new T.CanvasTexture(sc);sT.colorSpace=T.SRGBColorSpace;{const x=new T.Mesh(new T.PlaneGeometry(2.9,.9),new T.MeshBasicMaterial({map:sT}));x.position.copy(V(2.33,.1,-19));x.rotation.y=-PI/2;tbm.add(x)}

/* ---------- ground: cut faces for the cutaway, clay face for the view from the ground ---------- */
const soil=new T.Group();soil.visible=false;scene.add(soil);
const face=(mt,s0,s1,y0,y1)=>{const L=s1-s0,H=y1-y0,g=new T.PlaneGeometry(L,H),q=g.attributes.uv;for(let i=0;i<4;i++)q.setXY(i,(s0+q.getX(i)*L),y0+q.getY(i)*H);g.rotateY(PI/2);g.translate(-.02,(y0+y1)/2,-(s0+s1)/2);const x=new T.Mesh(g,mt);soil.add(x);return x};
for(const [a,z] of [[-190,S0-.8],[.8,190]]){face(m.crust,a,z,18,GY-.02);face(m.soft,a,z,6,18);face(m.clay,a,z,3.27,6);face(m.clay,a,z,-7,-3.27);face(m.sand,a,z,-40,-7)}
face(m.clay,-190,S0-.8,-3.27,3.27);face(m.clay,S0-.8,.8,-7,-3.3);face(m.sand,S0-.8,.8,-40,-7);
const ahead=face(m.clay,0,190,-3.27,3.27);const gr=[face(m.groutm,0,1,3.15,3.27),face(m.groutm,0,1,-3.27,-3.15)];
const cave=new T.Group();cave.visible=false;tbm.add(cave);{const g=new T.CylinderGeometry(7,8.5,17,40,16,true);const p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1+(Math.sin(i*12.9)*.03);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals();const q=g.attributes.uv;for(let i=0;i<q.count;i++)q.setXY(i,q.getX(i)*60,q.getY(i)*17);const w=new T.Mesh(g,m.clay);w.rotation.x=PI/2;w.position.z=-8.3;cave.add(w);const r=new T.RingGeometry(3.27,8.8,64,6),u=r.attributes.uv,rp=r.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,rp.getX(i),rp.getY(i));const f=new T.Mesh(r,m.clay);f.rotation.y=PI;f.position.z=-.02;cave.add(f)}
const CN=90,crumb=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),m.muck,CN),cr=[...Array(CN)].map(()=>({a:R()*6.3,r:Math.sqrt(R())*3.2,t:R(),s:.03+R()*.07,z:R()}));crumb.frustumCulled=false;cave.add(crumb);

/* ---------- light ---------- */
const sky=tex(16,512,(g,w,h)=>{const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'#4f86b4');a.addColorStop(.36,'#9fc0d3');a.addColorStop(.5,'#dfe5e2');a.addColorStop(.52,'#a9aea7');a.addColorStop(1,'#77776f');g.fillStyle=a;g.fillRect(0,0,w,h)});sky.mapping=T.EquirectangularReflectionMapping;scene.background=sky;
{const p=new T.PMREMGenerator(ren),e=new T.Scene(),bx=(c,x,y,z,w,h,d)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));q.position.set(x,y,z);e.add(q)};bx(0x4c5051,0,0,0,12,8,30);for(let i=-3;i<4;i++)bx(new T.Color(9,8.6,7.6),0,3.8,i*4,1.1,.1,2.2);bx(new T.Color(2,2.2,2.5),0,0,-14.8,5,5,.1);scene.environment=p.fromScene(e,.03).texture}
const hemi=new T.HemisphereLight(0xdfeaf0,0x7b7466,1);scene.add(hemi);
const sun=new T.DirectionalLight(0xfff1da,3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;scene.add(sun,sun.target);
const PL=[...Array(6)].map(()=>{const l=new T.PointLight(0xfff0d6,0,15,1.6);scene.add(l);return l});

/* ---------- machine cycle ---------- */
const S={n:N0,phase:'adv',t:.28,want:null,run:true},DUR={adv:35,build:34};let sf=0,stroke=0,dig=0,ang=0,acc=0,lastSf=0;
const stdQ=new T.Quaternion(),mm=new T.Matrix4(),vv=new T.Vector3(),ss=new T.Vector3(),zAx=new T.Vector3(0,0,1),angd=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
let erA=-PI/2;
function machine(dt,t){
 const sp=S.want&&S.want!=S.phase?7:1;S.sp=sp;S.t+=dt*sp/DUR[S.phase];if(S.t>=1){S.t=0;if(S.phase=='adv')S.phase='build';else{S.phase='adv';S.n++;if(S.n>=N0+NMAX-1)S.n=N0}}
 const adv=S.phase=='adv',p=S.t;stroke=adv?p*W:W;sf=S.n*W+LEAD+stroke;tbm.position.z=-sf;dig+=((adv?1:0)-dig)*Math.min(1,dt*1.5);ang+=dt*dig*1.5*2*PI/60;ch.rotation.z=-ang;flight.rotation.y=ang*6;
 // ring erection
 const o=order(keyAng(S.n)),f=adv?0:p*6,k=Math.floor(f),q=f-k;iStd.count=S.n*5+Math.min(5,k);iKey.count=S.n;const lead=S.n*W;gasket.scale.y=lead;gasket.position.z=-lead/2;
 cS.visible=!adv&&k<5;cK.visible=!adv&&k==5;let rad=0,ha=erA;
 if(!adv){const c=k<5?cS:cK,tgt=o[k],d=angd(tgt,-PI/2),go=sm(q,.24,.66),inn=mix(mix(.22,.62,sm(q,.12,.24)),0,sm(q,.66,.84)),sl=(1-sm(q,.0,.1))*-1.5;
  const a=-PI/2+d*go,kz=k==5?mix(.42,0,sm(q,.8,.93)):0;c.rotation.z=a;c.position.set(-Math.cos(a)*inn,-Math.sin(a)*inn,-(lead+sl+kz-sf));ha=q<.88?(q<.1?mix(S.from??-PI/2,-PI/2,sm(q,0,.1)):a):a;if(q>=.88)S.from=a;rad=(q>.1&&q<.9)?.33-inn:-.25;erA=ha}
 else{erA+=angd(PI/2,erA)*Math.min(1,dt);S.from=erA;rad=-.25}
 er.rotation.z=erA;head.position.x+=((2.42+rad)-head.position.x)*Math.min(1,dt*8);
 // segment feeder
 for(let i=0;i<4;i++){const s=adv?0:sm(q,.1,.8);feed[i].position.set(0,.2,-(lead-1.5-1.75*(i+(k<5||adv?1:1)-s)-sf)-0);feed[i].visible=adv?i<4:i+k<6||i<3;if(adv)feed[i].position.z=-(lead-3.25-1.75*i-sf)}
 // jacks: retract only where the next segment goes in
 for(let j=0;j<20;j++){const a=(j+.5)*18*D;let L=stroke;if(!adv){let h=0;for(let i=0;i<6;i++)if(Math.abs(angd(a,o[i]))<=(i<5?A1:A2)/2+.01){h=i;break}
   L=f<h-.35?W:f<h?mix(W,.02,sm(f,h-.35,h)):0.02;if(f>=h&&f<h+.86)L=-.12;else if(f>=h+.86)L=mix(-.12,0,sm(f,h+.86,h+1))}
  L+=.32;const x=2.98*Math.cos(a),y=2.98*Math.sin(a);mm.compose(vv.set(x,y,4.75),stdQ.identity(),ss.set(1,1,L+.05));rods.setMatrixAt(j,mm);mm.compose(vv.set(x,y,4.75+L+.06),stdQ.setFromAxisAngle(zAx,a),ss.set(1,1,1));shoes.setMatrixAt(j,mm)}
 rods.instanceMatrix.needsUpdate=shoes.instanceMatrix.needsUpdate=true;
 // train: shunts under the belt while digging, then hauls to the shaft and back
 let off=0;const far=-(sf-60.3+16.4);if(adv){off=-6.5*(sm(p,.31,.36)+sm(p,.64,.69));fills.forEach((x,i)=>{const h=cl(p*3-(2-i));x.position.y=mix(-1.56,-.72,h);x.visible=h>0})}
 else{off=p<.5?mix(-13,far,sm(p,.02,.42)):mix(far,0,sm(p,.56,.97));fills.forEach(x=>{x.visible=p<.5;x.position.y=-.72})}
 train.position.z=-off;S.trainV=Math.abs(off-(S.off??off))/Math.max(dt,.001);S.off=off;
 // muck on belt and falling
 if(S.run){acc+=dt*dig*1.5;beltT.offset.y=(beltT.offset.y+dt*dig*1.5/16*10)%10}
 const bl=37.7;for(let i=0;i<LN;i++){const d=lumpD[i],s=(d.t*bl+acc)%bl,u=-12.4-s,y=u>-20?mix(1,1.4,(-12.3-u)/7.7):1.4;const sz=d.r*(dig>.05||s>3?1:0);mm.compose(vv.set(d.x,y+d.r*.5,-u),stdQ.setFromAxisAngle(up,d.a),ss.set(sz*1.2,sz,sz*1.3));lump.setMatrixAt(i,mm)}lump.instanceMatrix.needsUpdate=true;
 for(let i=0;i<FN*2;i++){const a=i<FN,tt=(t*(a?1.5:2.4)*(1+(i*.137%1)*.25)+i*.7548%1)%1,h=(i*.5698)%1,z=dig>.2?.02+(i*.291%1)*.075:0;mm.compose(a?vv.set((h-.5)*.5,1.35-2.1*tt*tt,50.1+tt*.35+h*.12):vv.set((h-.5)*.36,1.2-.2*tt,11.75+h*.4),stdQ.setFromAxisAngle(up,i),ss.set(z,z,z));fall.setMatrixAt(i,mm)}fall.instanceMatrix.needsUpdate=true;
 // site crane
 const c=(t%46)/46,low=sm(c,.12,.4)-sm(c,.55,.82),tx=mix(-15+0,2.2,sm(c,0,.12))+0;trolley.position.x=2.2;const ly=mix(GY+8,SG+4.2,low);load.position.y=ly;rope.scale.y=GY+11.5-ly-.7;rope.position.y=(GY+11.5+ly+.7)/2;
 // tunnel lengths
 const back=Math.floor((sf-60.2)/W);for(const I of serv)I.count=back;for(const I of rails)I.count=Math.floor((sf-24)/W)+12;lampI.count=Math.floor((sf-62)/5.6);rn.forEach((x,i)=>x.visible=i*5+1<back);
 ahead.position.z=-sf;gr.forEach(x=>{x.scale.z=sf-9;x.position.z=0;x.visible=true});
 if(cave.visible){for(let i=0;i<CN;i++){const c=cr[i],tt=(c.t+t*.35)%1,x=c.r*Math.cos(c.a),y=c.r*Math.sin(c.a)-tt*tt*3,z=dig>.1&&y>-3.4?c.s:0;mm.compose(vv.set(x,y,-.25-tt*.5*c.z),stdQ.setFromAxisAngle(up,c.a+t),ss.set(z,z,z));crumb.setMatrixAt(i,mm)}crumb.instanceMatrix.needsUpdate=true}
}

/* ---------- route, stops ---------- */
const wp=(x,y,s,a='w',o={})=>({x,y,s,a,...o}),Pth=[wp(-4.6,GY,-33,'w',{stop:0}),wp(-5,GY,-19.6)];
{const dy=(GY-SG)/8;Pth.push(wp(-5.6,GY,-16.2));for(let i=0;i<8;i++){const y0=GY-i*dy,y1=y0-dy,od=i%2,x=od?-4.4:-5.6,x2=od?-5.6:-4.4,a=od?-11:-15,z=od?-15:-11,l=od?-15.5:-10.5;Pth.push(wp(x,y0,a),wp(x,y1,z));if(i<7)Pth.push(wp(x,y1,l,'w',i==2?{stop:1}:{}),wp(x2,y1,l))}}
Pth.push(wp(-4.2,SG,-15.8),wp(-2.6,SG,-14.4),wp(-2.3,SG,-9,'w',{stop:2}),wp(-1.95,SG,-3.2),wp(-1.95,WK,-1),wp(-1.95,WK,1.5),wp(-1.95,WK,14,'w',{stop:3}),wp(-1.95,WK,22),
 wp(-1.95,WK,-59,'t'),wp(-1.95,WK,-53.5,'t',{stop:4}),wp(-1.95,WK,-36.9,'t',{stop:5}),wp(-1.95,WK,-24.6,'t'),wp(-1.5,WK,-23,'t'),wp(-.2,WK,-20.8,'t'),wp(-.15,WK,-19.2,'t',{stop:6}),wp(-1.1,WK,-16.6,'t'),wp(-.95,WK,-15,'t'),wp(-1.0,WK,-8.7,'t',{stop:7}),wp(-.85,WK,-7.3,'t',{stop:8}),wp(-.85,WK,-5.1,'t',{stop:9}));
const wS=p=>p.a=='t'?p.s+sf:p.s;sf=N0*W+LEAD;const cum=[0];for(let i=1;i<Pth.length;i++){const a=Pth[i-1],b=Pth[i];cum.push(cum[i-1]+Math.hypot(a.x-b.x,a.y-b.y,wS(a)-wS(b)))}
const at=(d,o)=>{d=cl(d,0,cum.at(-1)-.001);let i=1;while(cum[i]<=d)i++;const f=(d-cum[i-1])/(cum[i]-cum[i-1]||1),a=Pth[i-1],b=Pth[i];return o.set(mix(a.x,b.x,f),mix(a.y,b.y,f),-mix(wS(a),wS(b),f))};
const stops=[
 {t:'Site and shaft',l:[1,GY+2.5,0],p:'The shaft is 15 m wide and 18 m long. A gantry crane lowers lining segments and lifts out muck. The tunnel axis is 20 m below you.'},
 {t:'Down the stairs',l:[2.6,-2,-5],p:'Diaphragm walls hold back soft Bangkok clay, and two ring beams brace them. The round opening below is the tunnel eye, where the machine was launched.'},
 {t:'The tunnel eye',l:[.1,.1,1],p:'A sealed steel ring closes the gap around the lining. Muck trains come out on the rails, and people use the raised walkway on the left.'},
 {t:'Finished lining',l:[.25,.25,26],p:'Each ring is 1.4 m long, 5.7 m inside, with five segments and a key. The key swaps sides from ring to ring, so the joints are staggered.'},
 {t:'Muck train',a:'t',l:[.1,.1,-47.5],p:'The belt overhead drops clay into the cars. A full ring gives about 47 m³ in the ground, more after bulking, which is why trains set the pace on many drives.'},
 {t:'Grout and foam',a:'t',l:[1.95,-.25,-36.1],p:'Two-part grout goes through the shield tail to fill the gap around each ring, about 3.4 m³ per ring. If it arrives late, the ground above settles. Foam softens the clay at the face.'},
 {t:'Control cabin',a:'t',l:[2.3,-.02,-19],p:'The operator balances two things: how fast the jacks push and how fast the screw removes soil. Together they hold the face pressure steady.'},
 {t:'Segment erector',a:'t',l:[-.35,-.1,-5.4],w:'build',p:'The yellow ring turns to carry each segment from the bottom to its place. The segment opposite the key goes first and the key locks the ring.'},
 {t:'Thrust jacks',a:'t',l:[-2.7,.5,-5.3],w:'adv',p:'Twenty jacks push against the last ring and drive the shield forward 1.4 m. The lining is the only thing the machine pushes on.'},
 {t:'Bulkhead',a:'t',l:[.5,-.12,-1.9],w:'adv',p:'Behind this wall the chamber is full of pressurised clay. The blue screw takes it out from the bottom. The round lock lets crew enter under compressed air for tool changes.'},
 {t:'At the face',cam:[2.1,-.7,6.6],a:'t',l:[1.0,-.5,0],w:'adv',p:'Nobody can stand here: this is solid clay, opened up for the view. Six spokes with scrapers and rippers cut the face at 1.5 turns a minute, and the soil passes through the openings.'},
 {t:'Whole machine',cut:1,w:'adv',p:'The near half of the ground, lining and shield is removed. Drag to turn the view and scroll or pinch to zoom. Shield and backup together are about 60 m long.'}];
for(const [i,p] of Pth.entries())if(p.stop!=null)stops[p.stop].d=cum[i];

/* ---------- player ---------- */
const eye=new T.Vector3(),tgt=new T.Vector3(),foot=new T.Vector3(),look=new T.Vector3();let mode='intro',cut=false,dist=0,cur=0,dwell=0,hold=false,yaw=0,pit=0,oy=0,op=0,lastDrag=-9,walk=0,bob=0,now=0;
const orb={a:.42,e:.13,r:innerWidth<innerHeight?30:36,s:innerWidth<innerHeight?-6:-19,x:0};const free={x:-4.6,y:GY,s:-33,t:false},keys={};
const guide=person(scene,0,0,0,0,{who:'m108',clip:'talk'});
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const dyS=(GY-SG)/8,Z=[[-32,32,-56,-18.2,()=>GY],[-6.1,-3.9,-18.3,-15,()=>GY],[-7,7,-17.2,-.3,()=>SG],[-2.35,-1.55,-3.2,-1,s=>mix(SG,WK,cl((s+3.2)/2.2))],[-2.35,-1.58,-1.05,'b',()=>WK],
 [-2.35,-1.58,-61.5,-15.5,()=>WK,1],[-2.3,.7,-23.7,-16.3,()=>WK,1],[-2.2,-.58,-16.5,-15.3,()=>WK,1],[-1.3,-.58,-16,-3.9,()=>WK,1],[-1.6,-.6,-4.6,-3.8,()=>WK,1]];
for(let i=0;i<8;i++){const x=i%2?-4.4:-5.6,y0=GY-i*dyS;Z.push([x-.45,x+.45,-15.05,-10.95,s=>y0-dyS*(i%2?(-11-s)/4:(s+15)/4)]);if(i<7)Z.push(i%2?[-6.1,-3.9,-16,-15,()=>y0-dyS]:[-6.1,-3.9,-11,-10,()=>y0-dyS])}
function floor(x,s,y){let b=null;for(const z of Z){const o=z[5]?sf:0,s1=z[3]=='b'?sf-61:z[3]+o;if(x<z[0]||x>z[1]||s<z[2]+o||s>s1)continue;const h=z[4](s);if(Math.abs(h-y)<.55&&(!b||h>b.y))b={y:h,t:!!z[5]}}return b}
function tryMove(dx,ds){for(const [a,b] of [[dx,ds],[dx,0],[0,ds]]){const f=floor(free.x+a,free.s+b,free.y);if(f&&(a||b)){free.x+=a;free.s+=b;free.y=f.y;free.t=f.t;return true}}return false}

function goStop(i,jump){i=cl(i,0,stops.length-1);const st=stops[i];const prev=stops[cur];const doIt=()=>{cur=i;S.want=st.w||null;setCut(!!st.cut);if(st.d!=null){dist=st.d;at(dist,foot);eye.set(foot.x,foot.y+1.65,foot.z)}dwell=0;walk=0;aim(true);cap()};
 if(!jump&&!still&&st.d!=null&&prev.d!=null&&i==cur+1){walk=1;setCut(false);S.want=st.w||null;cur=i;cap();return}fade(doIt)}
function fade(f){$('fade').style.opacity=1;setTimeout(()=>{f();$('fade').style.opacity=0},290)}
function setCut(v){cut=v;clip.constant=v?0:1000;soil.visible=cutT.visible=v;$('lab').hidden=!v;$('bCut').setAttribute('aria-pressed',v);cam.near=v?.5:.05}
function setMode(v){mode=v;hold=false;$('hold').setAttribute('aria-pressed',false);$('hold').textContent='Pause';$('bTour').setAttribute('aria-pressed',v=='tour');$('bFree').setAttribute('aria-pressed',v=='free');$('cap').hidden=v!='tour';$('pad').hidden=v!='free'}
function cap(){const s=stops[cur];$('ct').textContent=s.t;$('cp').textContent=s.p;$('prev').disabled=cur==0;$('next').textContent=cur==stops.length-1?'Start again':'Next stop';document.querySelectorAll('#map button').forEach((b,i)=>b.setAttribute('aria-current',mode=='tour'&&i==cur))}
let ty=0,tp=0;function dir(v){tgt.copy(v).sub(eye);ty=Math.atan2(-tgt.x,-tgt.z);tp=Math.atan2(tgt.y,Math.hypot(tgt.x,tgt.z))}
function aim(snap){const s=stops[cur],k=s.cam;if(k){eye.set(k[0],k[1],-(k[2]+sf))}
 if(s.l&&(k||!walk||s.d-dist<1.6))look.set(s.l[0],s.l[1],-(s.l[2]+(s.a?sf:0)));else{at(dist+2.6,look);look.y+=1.5}dir(look);if(snap){yaw=ty;pit=tp;oy=op=0}}

/* ---------- section map ---------- */
const map=$('map'),mx=s=>{const w=innerWidth;return 24+(w-48)*(s+24)/((N0+NMAX>0?sf:0)+24+6)};
function drawMap(){const w=innerWidth,y=62,x0=mx(S0),x1=mx(0),tail=mx(sf-60),sh=mx(sf-9),f=mx(sf);
 map.innerHTML=`<svg aria-hidden="true"><rect x="0" y="20" width="${w}" height="76" fill="#e3ddd0"/><rect x="0" y="54" width="${w}" height="42" fill="#c9b998"/><rect x="${x0}" y="20" width="${x1-x0}" height="56" fill="#fbfbf8" stroke="#15181a" stroke-width="2"/><rect x="${x1-1}" y="36" width="${f-x1}" height="24" fill="#fbfbf8" stroke="#8b8d88" stroke-width="2"/><rect x="${tail}" y="49" width="${sh-tail}" height="7" fill="#8fa3b4"/><rect x="${sh}" y="33" width="${f-sh}" height="30" fill="#1f5b94"/><rect x="${f}" y="33" width="5" height="30" fill="#15181a"/><path d="M0 20H${x0}M${x1} 20H${w}" stroke="#15181a" stroke-width="2"/><circle id="me" cx="0" cy="${y}" r="0"/><path id="pin" d="M0 0l-6-11h12z" fill="#d63a0a"/></svg>`;
 const X_=stops.map((s,i)=>{const p=s.cam?{s:sf+3}:s.cut?{s:sf-30}:Pth.find(p=>p.stop==i);return cl(mx(p.a=='t'?p.s+sf:p.s)+(i==1?-9:i==2?6:0),14,w-14)});for(let i=9;i>2;i--)X_[i]=Math.min(X_[i],X_[i+1]-19);
 stops.forEach((s,i)=>{const b=document.createElement('button');b.title=s.t;b.setAttribute('aria-label',s.t);b.style.left=X_[i]+'px';b.style.top=(s.cut?52:i==0?-2:i==1?14:26)+'px';b.onclick=()=>{setMode('tour');goStop(i,true)};map.append(b)});cap()}

/* ---------- labels in the cutaway ---------- */
const LB=[['Cutterhead',.2,3.4,0,30],['Pressurised chamber',0,2.2,-1.3,66],['Bulkhead and drive',0,1.5,-2.6,30],['Screw conveyor',.4,-.2,-6.8,-1],['Erector',.4,2.2,-5,84],['Shield tail and grout',0,3.2,-9,40],['Control cabin',2.3,1.1,-19,50],['Belt conveyor',.4,1.5,-29,40],['Grout tanks',2.3,.9,-36,60],['Muck train',.8,-.4,-46,90],['Segment lining',0,3.1,-62,40]];
LB.forEach(l=>{const e=document.createElement('span');e.textContent=l[0];l.e=e;$('lab').append(e)});
function labels(){const used=[],RR=$('read').getBoundingClientRect();for(const l of LB){vv.set(l[1],l[2],-(l[3]+sf)).project(cam);const x=(vv.x+1)/2*innerWidth,y=(1-vv.y)/2*innerHeight;let h=Math.max(20,Math.abs(l[4]));const w=l.e.offsetWidth;for(let k=0;k<8;k++){const Y=y-h-26;if(used.some(q=>Math.abs(q[0]-x)<(q[2]+w)/2+6&&Math.abs(q[1]-Y)<28))h+=30;else break}
 const Y=y-h-26,rr=RR,ok=!(x+w/2>rr.left-8&&x-w/2<rr.right+8&&Y<rr.bottom+6)&&vv.z<1&&x>w/2&&x<innerWidth-w/2&&Y>62&&y<innerHeight-100;l.e.style.visibility=ok?'':'hidden';if(ok){used.push([x,Y,w]);l.e.style.left=x-w/2+'px';l.e.style.top=Y+'px';l.e.style.setProperty('--h',h+'px')}}}

/* ---------- read-out ---------- */
const DL=[['Ring',()=>'No. '+(S.n+1)],['Advance',()=>Math.round(stroke*1000)+' / 1400 mm'],['Face pressure',()=>Math.round(num.p)+' kPa'],['Thrust',()=>num.f.toFixed(1)+' MN'],['Cutter torque',()=>num.t.toFixed(1)+' MNm'],['Screw',()=>num.s.toFixed(1)+' rpm']],num={p:200,f:13.7,t:3.3,s:9};
$('dl').innerHTML=DL.map(d=>`<dt>${d[0]}</dt><dd></dd>`).join('');const dd=[...$('dl').querySelectorAll('dd')];
function readout(t){const w=Math.sin(t*.9)*.6+Math.sin(t*2.3)*.4,a=dig;num.p=200+w*5*a-8*(1-a);num.f=mix(5,num.p*33.6/1000+5.5+1.5,a);num.t=3.3*a*(1+w*.05);num.s=9*a*(1+w*.06);
 $('mode').textContent=S.phase=='adv'?'Excavating':'Building the ring';$('sub').textContent=S.sp>1?'Moving on to the next step':S.phase=='adv'?'Jacks push, screw and belt run':`Segment ${Math.min(6,Math.floor(S.t*6)+1)} of 6, digging stopped`;$('bar').firstChild.style.width=S.t*100+'%';DL.forEach((d,i)=>dd[i].textContent=d[1]());
 const g=sg;g.fillStyle='#0d1417';g.fillRect(0,0,1024,320);g.textAlign='left';const box=(x,w,h)=>{g.fillStyle='#17252b';g.fillRect(x+6,6,w-12,308);g.fillStyle='#d8e4e4';g.font='600 24px Arial';g.fillText(h,x+22,40)};
 box(0,330,'FACE PRESSURE kPa');for(let i=0;i<5;i++){const v=num.p+(i-2)*19+Math.sin(t+i)*2;g.fillStyle='#2f4750';g.fillRect(24,64+i*48,210,28);g.fillStyle='#4fc38a';g.fillRect(24,64+i*48,210*v/300,28);g.fillStyle='#fff';g.fillText(Math.round(v),250,87+i*48)}
 box(330,350,S.phase=='adv'?'ADVANCE mm':'RING BUILD');g.lineWidth=20;const o=order(keyAng(S.n)),f=S.phase=='adv'?0:S.t*6;for(let i=0;i<6;i++){const h=(i<5?A1:A2)/2-.03;g.strokeStyle=S.phase=='adv'?'#5f9fd4':i<Math.floor(f)?'#4fc38a':i==Math.floor(f)?'#f0b400':'#2f4750';g.beginPath();g.arc(505,180,100,-o[i]-h,-o[i]+h);g.stroke()}g.fillStyle='#fff';g.textAlign='center';g.font='700 46px Arial';g.fillText(Math.round(stroke*1000),505,196);g.textAlign='left';
 box(680,344,'DRIVE');g.font='600 24px Arial';[['Thrust',num.f/40,num.f.toFixed(1)+' MN'],['Torque',num.t/6,num.t.toFixed(1)+' MNm'],['Screw',num.s/20,num.s.toFixed(1)+' rpm']].forEach((r,i)=>{g.fillStyle='#d8e4e4';g.fillText(r[0]+'   '+r[2],702,82+i*82);g.fillStyle='#2f4750';g.fillRect(702,94+i*82,300,24);g.fillStyle='#f0b400';g.fillRect(702,94+i*82,300*cl(r[1]),24)});sT.needsUpdate=true}

/* ---------- sound (synthesised) ---------- */
let AC,aD,aV,aT,aB,mute=false;function audio(){if(AC)return;try{AC=new(window.AudioContext||webkitAudioContext)();const nb=AC.createBuffer(1,AC.sampleRate*3,AC.sampleRate),d=nb.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.97+(Math.random()*2-1)*.03;d[i]=l*9}
 const noise=(fr,q,ty)=>{const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nb;s.loop=true;f.type=ty;f.frequency.value=fr;f.Q.value=q;g.gain.value=0;s.connect(f).connect(g).connect(AC.destination);s.start();return g.gain};aD=noise(95,1.2,'lowpass');aV=noise(620,.6,'bandpass');aT=noise(210,1.5,'bandpass');
 const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=1180;o.type='triangle';g.gain.value=0;o.connect(g).connect(AC.destination);o.start();aB=g.gain}catch(e){AC=null}}
function mixA(t){if(!AC)return;const s=-cam.position.z,u=s-sf,inT=cl(s/10),z=mute?0:1,q=(p,v)=>p.setTargetAtTime(v*z,AC.currentTime,.25);q(aD,dig*.75*Math.exp(-Math.abs(u+1)/16)*inT);q(aV,.03+.1*inT);const tr=Math.abs(u-(-48+(S.off||0)));q(aT,cl(S.trainV/6)*.5*Math.exp(-tr/14));aB.setTargetAtTime(z&&S.phase=='build'&&t%1<.18?.022*Math.exp(-Math.abs(u+6)/9):0,AC.currentTime,.01)}

/* ---------- frame ---------- */
let dpr=Math.min(devicePixelRatio||1,1.6),slow=0;const size=()=>{ren.setPixelRatio(dpr);ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;drawMap()};
const c1=new T.Color(0xb9c6cc),c2=new T.Color(0x77746a),lp=[];
function step(dt){now+=dt;const t=now;lastSf=sf;machine(dt,t);const ds=sf-lastSf;
 const back=t-lastDrag>2.6&&mode=='tour';if(back){oy*=Math.exp(-dt*1.6);op*=Math.exp(-dt*1.6)}
 let moving=0;
 if(mode=='tour'&&!cut){const s=stops[cur];if(!hold&&walk&&s.d!=null){const rem=s.d-dist,y0=foot.y,sp=2.1*sm(rem,-.3,2.2)*mix(.35,1,sm(dist-(stops[cur-1]?.d??0),0,2));dist=Math.min(s.d,dist+Math.max(.25,sp)*dt);moving=sp;if(rem<.03){walk=0;dwell=0}}
  else if(!hold&&!still){dwell+=dt;if(dwell>(s.w=='build'?24:11)&&cur<stops.length-1)goStop(cur+1)}
  if(s.d!=null){at(dist,foot);const k=Math.min(1,dt*5);if(Math.abs(ds)<1){eye.x=mix(eye.x,foot.x,k);eye.y=mix(eye.y,foot.y+1.65,k);eye.z=mix(eye.z,foot.z,k)}else eye.set(foot.x,foot.y+1.65,foot.z)}aim();const r=Math.min(1,dt*2.4);yaw+=angd(ty,yaw)*r;pit+=(tp-pit)*r}
 else if(mode=='free'&&!cut){if(free.t)free.s+=ds;const v=(keys.shift?4.4:2)*dt,f=(keys.w?1:0)-(keys.s?1:0),r=(keys.d?1:0)-(keys.a?1:0),n=Math.hypot(f,r)||1,sy=Math.sin(yaw),cy=Math.cos(yaw);if(f||r){tryMove((-sy*f+cy*r)*v/n,(cy*f+sy*r)*v/n);moving=2}foot.set(free.x,free.y,-free.s);eye.x=free.x;eye.z=-free.s;eye.y=mix(eye.y,free.y+1.65,Math.min(1,dt*10))}
 else if(mode=='intro'){const a=.35+Math.sin(t*.06)*.18;eye.set(-13+Math.sin(t*.05)*2,GY+9,24);look.set(1,GY-7,5);dir(look);yaw=ty;pit=tp}
 // guide walks ahead during the tour
 guide.visible=mode=='tour'&&!cut&&cur<9&&!stops[cur].cam&&!(cur>=5);if(guide.visible){const gd=Math.min(dist+4.2,cum.at(-1)),a=at(gd,vv).clone(),b=at(gd+.5,vv);guide.position.copy(a);const w=walk&&!hold;let gy=Math.atan2(-(b.x-a.x),-(b.z-a.z));if(!w)gy=Math.atan2(-(eye.x-a.x),-(eye.z-a.z));guide.rotation.y+=angd(gy,guide.rotation.y)*Math.min(1,dt*5);const gs=guide.lp?Math.hypot(a.x-guide.lp.x,a.z-guide.lp.z)/dt:0;guide.lp=a;guide.gs=mix(guide.gs||0,Math.min(gs,3),Math.min(1,dt*6));const go=w&&guide.gs>.25;if(guide.mx){play(guide,go?'walk':'talk');if(go)guide.act.walk.timeScale=cl(guide.gs/1.01,.6,1.75)}}
 if(cut){cam.fov=innerWidth<innerHeight?62:40;const c=vv.set(0,.5,-(sf+orb.s)).clone(),r=orb.r;cam.position.set(c.x+r*Math.cos(orb.e)*Math.cos(orb.a-.5),c.y+r*Math.sin(orb.e),c.z-r*Math.cos(orb.e)*Math.sin(orb.a-.5));cam.lookAt(c)}
 else{cam.fov=innerWidth<innerHeight?84:68;bob+=dt*moving*3.6;cam.position.copy(eye);if(!still)cam.position.y+=Math.sin(bob)*.018*cl(moving);cam.rotation.set(cl(pit+op,-1.4,1.4),yaw+oy,0)}
 cam.updateProjectionMatrix();cam.updateMatrixWorld();
 // light follows the visitor: daylight in the shaft, luminaires underground
 const s=-cam.position.z,inn=cut?0:cl((s-1)/11)*(cam.position.y<5?1:0),day=1-inn,atF=stops[cur].cam&&mode=='tour';cave.visible=!!atF&&!cut;
 hemi.intensity=cut?1.7:mix(.42,1.15,day);sun.intensity=cut?1.6:mix(.75,3.2,day);sun.color.setHex(0xfff1da);const wd=day>.5||cut;const cx=wd?0:0,cs=cut?sf-25:wd?-9:Math.round(s/2)*2+3;sun.target.position.set(cx,wd?4:-1,-cs);sun.position.set(cx+(cut?26:wd?17:.35),wd?48:14,-cs+(cut?18:wd?14:.5));const h=cut?46:wd?26:13;const c=sun.shadow.camera;if(c.right!=h){c.left=c.bottom=-h;c.right=c.top=h;c.near=1;c.far=110;c.updateProjectionMatrix()}
 scene.fog.color.copy(c1).lerp(c2,inn);scene.fog.near=mix(8,90,day);scene.fog.far=mix(120,460,day);ren.toneMappingExposure=mix(1.12,.92,day);
 const px=cut?0:cam.position.x,py=cut?0:cam.position.y,pz=cut?-(sf-7):cam.position.z;lp.length=0;for(const l of lampW)if(l[2]<sf-62)lp.push([l[0],l[1],-l[2]]);for(const l of lampT)lp.push([l[0],l[1],-(l[2]+sf)]);const fz=-Math.sin(yaw+oy+PI/2)*2;for(const q of lp)q[3]=Math.hypot(q[0]-px,q[1]-py,q[2]-(pz+(cut?0:fz)));lp.sort((a,b)=>a[3]-b[3]);const lim=lp[6][3];PL.forEach((l,i)=>{if(atF&&!cut){const a=i*PI/3;l.position.set(3.6*Math.cos(a),3.6*Math.sin(a),-(sf+4.5));l.intensity=16;return}const q=lp[i];l.position.set(q[0],q[1],q[2]);l.intensity=7.8*sm(lim-q[3],0,2.5)});
 for(const p of crew)if(p.visible)animP(p,dt);if(cut)labels();mixA(t)}
let last=0,rt=0,fc=0;function loop(ms){requestAnimationFrame(loop);const raw=(ms-last)/1000;last=ms;const dt=Math.min(.05,Math.max(.001,raw));if(window.__hold)return;step(dt);ren.render(scene,cam);if((rt+=dt)>.25){rt=0;readout(now);pin()}
 if(raw<.5&&++fc>40){slow=raw>.036?slow+1:Math.max(0,slow-1);if(slow>45&&dpr>.75){dpr=Math.max(.75,dpr*.82);slow=0;fc=0;ren.setPixelRatio(dpr);ren.setSize(innerWidth,innerHeight,false)}}}
function pin(){const p=$('pin');if(p)p.setAttribute('transform',`translate(${cl(mx(cut?sf-9:-cam.position.z),8,innerWidth-8)},${cam.position.y>GY-2?18:cam.position.y>4?mix(60,20,(cam.position.y)/22):36})`)}

/* ---------- input ---------- */
const cv=$('v');let dr=null,pin2=0;const pts=new Map();cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);cv.focus({preventScroll:true})});
cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size==2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin2&&cut)orb.r=cl(orb.r*pin2/d,9,110);pin2=d;return}
 if(cut){orb.a=cl(orb.a+dx*.004,-.75,1.75);orb.e=cl(orb.e+dy*.004,-.25,1.2)}else if(mode=='free'){yaw+=dx*.0042;pit=cl(pit+dy*.0042,-1.4,1.4)}else if(mode=='tour'){oy+=dx*.0042;op=cl(op+dy*.0042,-1.3,1.3);lastDrag=now}});
for(const n of ['pointerup','pointercancel'])cv.addEventListener(n,e=>{pts.delete(e.pointerId);pin2=0});
cv.addEventListener('wheel',e=>{e.preventDefault();if(cut){if(e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))orb.s=cl(orb.s-(e.deltaX||e.deltaY)*.03,-80,6);else orb.r=cl(orb.r*Math.exp(e.deltaY*.0012),9,110)}},{passive:false});
const KM={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'};addEventListener('keydown',e=>{if(mode=='intro'||e.metaKey||e.ctrlKey||e.altKey)return;const k=KM[e.key.toLowerCase()]||e.key.toLowerCase();if(cut&&(k=='a'||k=='d')){orb.s=cl(orb.s+(k=='a'?-3:3),-80,6);return}if(mode=='tour'&&(e.key=='ArrowRight'||e.key=='ArrowLeft')){e.preventDefault();e.key=='ArrowRight'?nxt():goStop(cur-1,true);return}if('wasd'.includes(k)&&mode=='free'){e.preventDefault();keys[k]=1}if(k=='shift')keys.shift=1});
addEventListener('keyup',e=>{const k=KM[e.key.toLowerCase()]||e.key.toLowerCase();keys[k]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
document.querySelectorAll('#pad button').forEach(b=>{const k=b.dataset.k;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[k]=1};b.onpointerup=b.onpointercancel=()=>keys[k]=0;b.oncontextmenu=e=>e.preventDefault()});
const nxt=()=>{if(cur==stops.length-1)return goStop(0,true);if(walk){goStop(cur,true);return}goStop(cur+1)};
$('next').onclick=nxt;$('prev').onclick=()=>goStop(cur-1,true);$('hold').onclick=()=>{hold=!hold;$('hold').setAttribute('aria-pressed',hold);$('hold').textContent=hold?'Resume':'Pause'};
const toFree=()=>{const f=mode=='tour'&&stops[cur].d!=null;setCut(false);if(f){free.x=foot.x;free.y=foot.y;free.s=-foot.z;yaw+=oy;pit+=op;oy=op=0;const k=floor(free.x,free.s,free.y);free.t=!!k?.t;if(!k)Object.assign(free,{x:-4.6,y:GY,s:-33,t:false})}else if(mode=='tour'){Object.assign(free,{x:-.93,y:WK,s:sf-9.6,t:true});yaw=0;pit=0;eye.y=WK+1.65}S.want=null;setMode('free')};
$('bFree').onclick=()=>mode!='free'&&toFree();$('bTour').onclick=()=>{if(mode=='tour')return;let b=0,bd=1e9;stops.forEach((s,i)=>{if(s.d==null)return;at(s.d,vv);const d=vv.distanceTo(foot);if(d<bd){bd=d;b=i}});setMode('tour');goStop(b,true)};
$('bCut').onclick=()=>{const v=!cut;fade(()=>{if(mode=='tour'&&!v&&stops[cur].cut)goStop(cur-1,true);else{setCut(v);if(v)hold=mode=='tour'||hold;else hold=false}$('hold').setAttribute('aria-pressed',hold);$('hold').textContent=hold?'Resume':'Pause'})};
$('bSnd').onclick=()=>{mute=!mute;$('bSnd').setAttribute('aria-pressed',!mute)};
const start=v=>{audio();$('intro').hidden=true;$('hud').hidden=false;drawMap();if(v=='tour'){setMode('tour');goStop(0,true)}else fade(()=>{setMode('free');eye.set(free.x,GY+1.65,-free.s);yaw=0;pit=-.05})};
$('s1').onclick=()=>start('tour');$('s2').onclick=()=>start('free');
addEventListener('resize',size);machine(0,0);size();requestAnimationFrame(loop);
window.__t={S,step,free,floor,orb,stops,keys,render:()=>{ren.render(scene,cam);readout(now);pin()},go:goStop,info:()=>({calls:ren.info.render.calls,tri:ren.info.render.triangles,dpr,dist,cur,mode,sf,phase:S.phase,t:S.t,eye:eye.toArray()})};
}

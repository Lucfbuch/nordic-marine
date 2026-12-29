// Shared: renderer, light, materials, and the pass that turns the model into a technical drawing.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export {T};
export const NAVY=0x0B1F3F, RED=0xAD121E;
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t;
export const ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)};

const M={};
export function mat(n){
  if(M[n])return M[n];
  const s=(c,r,m,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
  const d={
    paint:()=>s(0x6f8396,.42,.25), paintd:()=>s(0x4b5d70,.5,.25), steel:()=>s(0xcfd3d8,.27,1), forged:()=>s(0xb4b9c0,.46,.82),
    dark:()=>s(0x3a4048,.5,.9), brass:()=>s(0xc79a52,.32,1), soot:()=>s(0x2a2523,.85,.3), lag:()=>s(0xb9bdc2,.38,.85),
    crack:()=>s(0xd9d6d0,.95,.35,{flatShading:true}), red:()=>s(RED,.5,.1), skaar:()=>s(0x57402c,.8,.5), white:()=>s(0xe9ecef,.5,.05), hull:()=>s(0xffffff,.45,.1,{vertexColors:true,side:T.DoubleSide}),
    deck:()=>s(0x8a4a3c,.7,.05), glass:()=>s(0x16283f,.12,.6), conc:()=>s(0xa9adb0,.92,0), concd:()=>s(0x878d92,.95,0), yellow:()=>s(0xd9a21b,.5,.1),
    wood:()=>s(0x8d7355,.9,0), grass:()=>s(0x8b9a72,1,0), box1:()=>s(0x2f5d8a,.55,.1), box2:()=>s(0xb9483a,.55,.1), box3:()=>s(0xd8d5cb,.6,.05),
  }[n];
  return M[n]=d();
}
let ID=0;
export function mesh(geo,m,parent,o={}){
  const x=new T.Mesh(geo,typeof m==='string'?mat(m):m);
  x.userData.id=o.id??(++ID*.61803)%1; x.userData.red=!!o.red;
  x.castShadow=o.cast!==false; x.receiveShadow=true;
  if(o.p)x.position.set(...o.p); if(o.r)x.rotation.set(...o.r); if(o.s)x.scale.set(...o.s);
  if(o.layer)x.layers.set(o.layer);         // 1 = only in the real view, 2 = only in the drawing
  parent?.add(x); return x;
}
export const grp=(parent,p,r)=>{const g=new T.Group();if(p)g.position.set(...p);if(r)g.rotation.set(...r);parent?.add(g);return g};
const Q=matchMedia('(max-width:760px)').matches?.7:1, seg=n=>Math.max(8,Math.round(n*Q));
export const box=(w,h,d,r=.03)=>r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.01,h/2.01,d/2.01)):new T.BoxGeometry(w,h,d);
export function cyl(r,h,ax='y',n=40,r2=r){const g=new T.CylinderGeometry(r2,r,h,seg(n));if(ax==='x')g.rotateZ(-Math.PI/2);if(ax==='z')g.rotateX(Math.PI/2);return g}
export function lathe(pts,ax='y',n=56,a0=0,a=Math.PI*2){ // sharp corners: every segment gets its own normals
  const g=new T.LatheGeometry(pts.flatMap((p,i)=>i&&i<pts.length-1?[p,p]:[p]).map(p=>new T.Vector2(Math.max(p[0],1e-4),p[1])),seg(n),a0,a);
  const f=g.toNonIndexed();f.computeVertexNormals();
  // smooth around the axis, sharp along the profile
  const P=f.attributes.position,N=f.attributes.normal;
  for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),r=Math.hypot(x,z);if(r<2e-4)continue;const nx=N.getX(i),nz=N.getZ(i),h=Math.hypot(nx,nz),s=Math.sign(nx*x+nz*z)||1;N.setX(i,s*h*x/r);N.setZ(i,s*h*z/r)}
  if(ax==='x')f.rotateZ(-Math.PI/2);if(ax==='z')f.rotateX(Math.PI/2);return f}
export function ext(sh,d,b=.02,cs=20){const g=new T.ExtrudeGeometry(sh,{depth:d-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:2,curveSegments:seg(cs)});g.translate(0,0,-(d-2*b)/2);return g}
export function poly(p,holes=[]){const s=new T.Shape(p.map(q=>new T.Vector2(q[0],q[1])));holes.forEach(h=>s.holes.push(h));return s}
export function rrect(x,y,w,h,r,P=T.Path){const s=new P();s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5);return s}
export const hole=(x,y,r)=>{const p=new T.Path();p.absarc(x,y,r,0,Math.PI*2,true);return p};
export function many(geo,m,parent,list,o={}){ // instanced: bolts, bollards
  const x=new T.InstancedMesh(geo,mat(m),list.length),d=new T.Object3D();
  list.forEach((l,i)=>{d.position.set(l[0],l[1],l[2]);d.rotation.set(l[3]||0,l[4]||0,l[5]||0);d.scale.setScalar(l[6]||1);d.updateMatrix();x.setMatrixAt(i,d.matrix)});
  x.userData.id=(++ID*.61803)%1;x.castShadow=o.cast===true;x.receiveShadow=true;x.frustumCulled=false;if(o.layer)x.layers.set(o.layer);parent?.add(x);return x}
export const tube=(pts,r,n=40)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),seg(n),r,seg(12));

const gVert=`varying vec3 vN;varying float vD;
void main(){vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
vN=normalMatrix*n;vec4 v=modelViewMatrix*p;vD=-v.z;gl_Position=projectionMatrix*v;}`;
const gFrag=`uniform float uId;varying vec3 vN;varying float vD;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;gl_FragColor=vec4(n.xy,uId,vD);}`;
const qVert=`varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
const qFrag=`precision highp float;uniform sampler2D tG;uniform vec2 uPx;uniform vec4 uW;uniform float uWd,uAsp,uA,uPlain;uniform vec3 uPaper;varying vec2 vU;
vec4 g(vec2 o){return texture2D(tG,vU+o*uPx*uWd);}
void main(){
  float d=(vU.x-uW.x)*uW.z*uAsp+(vU.y-uW.y)*uW.w;           // distance to the wipe line, in canvas heights
  if(d<0.)discard;
  vec4 c=g(vec2(0)),a=g(vec2(1,0)),b=g(vec2(-1,0)),e=g(vec2(0,1)),f=g(vec2(0,-1));
  vec4 a2=g(vec2(.7,.7)),b2=g(vec2(-.7,-.7)),e2=g(vec2(-.7,.7)),f2=g(vec2(.7,-.7));
  float id=max(max(abs(a.z-b.z),abs(e.z-f.z)),max(abs(a2.z-b2.z),abs(e2.z-f2.z)));
  float n=max(max(distance(a.xy,b.xy),distance(e.xy,f.xy)),max(distance(a2.xy,b2.xy),distance(e2.xy,f2.xy)));
  float z=max(abs(a.w+b.w-2.*c.w),abs(e.w+f.w-2.*c.w))/max(c.w,.1);
  float ink=max(max(smoothstep(.015,.07,id),smoothstep(.45,.95,n)*.72),smoothstep(.012,.03,z)*.9);
  float mz=max(max(max(a.z,b.z),max(e.z,f.z)),c.z),red=smoothstep(1.6,2.,mz);
  vec3 nv=vec3(.043,.122,.247),rd=vec3(.68,.07,.118);
  float on=smoothstep(.005,.02,c.z);
  vec3 fill=mix(uPaper,mix(vec3(1.),vec3(.985,.93,.93),smoothstep(1.6,2.,c.z)),on);
  fill-=on*(1.-clamp(c.y*.5+.55-c.x*.25,0.,1.))*.075*(1.-uPlain);
  vec3 o=mix(fill,mix(nv,rd,red),ink*mix(.92,1.,red));
  float ln=(1.-smoothstep(.0014,.0026,abs(d)))*step(.0001,uW.z*uW.z+uW.w*uW.w);
  gl_FragColor=vec4(mix(o,rd,ln),1.)*uA;
}`;

export function world(canvas,{fov=28,dpr=2,fog=true,env=1,sun=[5,9,7],shadow=9}={}){
  const R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  R.debug.checkShaderErrors=false;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.setClearColor(0,0);R.autoClear=false;
  const S=new T.Scene(),C=new T.PerspectiveCamera(fov,1,.5,400);C.layers.enable(1);
  // studio: long soft lights in a dark room, so steel gets clean highlights
  const E=new T.Scene();E.background=new T.Color(0x0a1424);
  const lamp=(w,h,p,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(...p);m.lookAt(0,0,0);E.add(m)};
  lamp(9,3,[0,9,2],0xfff6ea,9);lamp(2,9,[-9,2,4],0xdfeaff,6);lamp(1.2,9,[9,3,3],0xfff1df,8);lamp(12,1.2,[0,1,-9],0x9fc0ff,4);lamp(14,8,[0,-9,0],0x22344f,1);lamp(3,3,[4,4,9],0xffffff,2.2);
  const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(E,.02).texture;S.environmentIntensity=env;pm.dispose();
  const L=new T.DirectionalLight(0xfff3e2,2.6);L.position.set(...sun);L.castShadow=true;L.shadow.mapSize.setScalar(Q<1?1024:2048);
  Object.assign(L.shadow.camera,{left:-shadow,right:shadow,top:shadow,bottom:-shadow,near:.5,far:60});L.shadow.bias=-.0006;L.shadow.normalBias=.03;S.add(L,L.target);
  if(fog)S.fog=new T.Fog(0x081730,60,120);
  let W=0,H=0,rt=null,px=1;
  const gm=new Map(),gmat=o=>{const k=o.userData.id+(o.userData.red?2:0)+.03;let m=gm.get(k);if(!m){m=new T.ShaderMaterial({vertexShader:gVert,fragmentShader:gFrag,uniforms:{uId:{value:k}},side:T.DoubleSide});gm.set(k,m)}return m};
  const q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:qVert,fragmentShader:qFrag,depthTest:false,depthWrite:false,transparent:true,uniforms:{tG:{value:null},uPx:{value:new T.Vector2()},uW:{value:new T.Vector4()},uWd:{value:1},uAsp:{value:1},uA:{value:1},uPlain:{value:0},uPaper:{value:new T.Color(1,1,1)}}}));
  q.frustumCulled=false;const QS=new T.Scene();QS.add(q);const QC=new T.Camera();q.material.toneMapped=false;
  const api={R,S,C,L,q,
    dpr(v){if(v){dpr=v;W=0;api.size()}return Math.min(devicePixelRatio||1,dpr)},
    size(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return false;px=Math.min(devicePixelRatio||1,dpr);if(w===W&&h===H)return false;W=w;H=h;R.setPixelRatio(px);R.setSize(w,h,false);C.aspect=w/h;
      rt?.dispose();rt=null;return true},
    get w(){return W},get h(){return H},
    // k: target, azimuth, elevation, width and height that must be seen, field of view. safe: [x0,y0,x1,y1] free area on the screen, 0..1
    cam(k,safe=[0,0,1,1]){const sw=safe[2]-safe[0],sh=safe[3]-safe[1],t=Math.tan(k.fov*Math.PI/360),a=W/H;
      const d=Math.max(k.h/2/t/sh,k.w/2/(t*a)/sw);C.fov=k.fov;
      const ce=Math.cos(k.el);C.position.set(k.t[0]+Math.sin(k.az)*ce*d,k.t[1]+Math.sin(k.el)*d,k.t[2]+Math.cos(k.az)*ce*d);C.lookAt(...k.t);
      const dy=Math.max(40,k.w*1.2);C.near=Math.max(.3,d-dy);C.far=d+dy*2.2;const cx=(safe[0]+safe[2])/2-.5,cy=(safe[1]+safe[3])/2-.5;
      C.setViewOffset(W,H,-cx*W,-cy*H,W,H);C.updateProjectionMatrix();return d},
    // wipe: {x,y,nx,ny} the drawing lies on the side the normal points to. full: only the drawing
    draw({wipe=null,full=false,plain=0}={}){R.clear();
      if(!full)R.render(S,C);
      if(wipe||full){
        if(!rt){rt=new T.WebGLRenderTarget(W*px,H*px,{type:T.HalfFloatType,samples:4});rt.texture.generateMipmaps=false;R.setRenderTarget(rt);R.clear();const g=R.getContext();if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE){rt.dispose();rt=new T.WebGLRenderTarget(W*px,H*px,{type:T.HalfFloatType})}R.setRenderTarget(null)}
        const sw=[];S.traverse(o=>{if(o.isMesh&&!o.userData.nog){sw.push([o,o.material]);o.material=gmat(o)}else if(o.isMesh&&o.visible){sw.push([o,null]);o.visible=false}});
        const e=S.environment,f=S.fog,sh=R.shadowMap.enabled;S.environment=null;S.fog=null;R.shadowMap.autoUpdate=false;C.layers.disable(1);C.layers.enable(2);
        R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(S,C);R.setRenderTarget(null);
        C.layers.enable(1);C.layers.disable(2);S.environment=e;S.fog=f;R.shadowMap.autoUpdate=true;sw.forEach(([o,m])=>m?o.material=m:o.visible=true);
        const u=q.material.uniforms;u.tG.value=rt.texture;u.uPx.value.set(1/(W*px),1/(H*px));u.uWd.value=Math.max(.5,px*.36);u.uAsp.value=W/H;u.uPlain.value=plain;
        full?u.uW.value.set(-1,0,0,0):u.uW.value.set(wipe.x,wipe.y,wipe.nx,wipe.ny);
        R.render(QS,QC)}
    }};
  return api}
export const camMix=(a,b,t)=>{const m=(x,y)=>mix(x,y,t);return{t:a.t.map((v,i)=>m(v,b.t[i])),az:m(a.az,b.az),el:m(a.el,b.el),w:m(a.w,b.w),h:m(a.h,b.h),fov:1/m(1/a.fov,1/b.fov)}};

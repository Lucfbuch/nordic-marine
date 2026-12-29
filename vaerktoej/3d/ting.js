// The things around the engine that tell the story: smoke, the phone, the torch and the hoist.
import {T,mesh,grp,box,cyl,lathe,ext,rrect,many,tube,cl} from './kit.js';
const nog=g=>{g.traverse(o=>{if(o.isMesh){o.userData.nog=true;o.castShadow=o.receiveShadow=false;o.frustumCulled=false}});return g};

// Smoke: soft puffs that rise, grow and turn. Everything is computed in the vertex shader.
export function roeg(S,n){
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;
  for(let i=0;i<46;i++){const a=r()*6.283,d=Math.sqrt(r())*36,R=12+r()*18,X=64+Math.cos(a)*d,Y=64+Math.sin(a)*d,g=x.createRadialGradient(X,Y,0,X,Y,R),v=150+r()*105|0;g.addColorStop(0,`rgba(${v},${v},${v},.2)`);g.addColorStop(1,`rgba(${v},${v},${v},0)`);x.fillStyle=g;x.fillRect(0,0,128,128)}
  const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1)),a=new Float32Array(n*4);for(let i=0;i<n*4;i++)a[i]=r();g.setAttribute('s',new T.InstancedBufferAttribute(a,4));g.instanceCount=n;
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,premultipliedAlpha:true,uniforms:{t:{value:0},k:{value:0},m:{value:new T.CanvasTexture(c)}},
    vertexShader:`uniform float t,k;attribute vec4 s;varying vec2 u;varying float a,h;
void main(){float g=fract(t*(.13+.05*s.y)+s.x);h=g;bool dor=s.w<.45;
  vec3 p=dor?vec3(.8+(s.z-.5)*.9,1.1+s.y*.35,1.75):vec3(.8+(s.z-.5)*1.1,4.9,.2+(s.y-.5)*1.2);
  float up=dor?6.6:5.2;p.y+=up*(g*.75+g*g*.25);
  p.x+=sin(g*4.+s.y*6.3+t*.35)*(.12+.75*g)-g*g*1.5;p.z+=(dor?.55*sin(g*2.2):0.)+cos(g*3.4+s.z*6.3+t*.3)*.4*g;
  float r=mix(.5,3.1,pow(g,.8))*(.7+.6*s.z),q=(s.y-.5)*5.+t*(s.z-.5)*.7;
  u=uv;a=smoothstep(0.,.08,g)*(1.-smoothstep(.35,1.,g))*k*(.55+.45*s.y);
  vec4 v=viewMatrix*vec4(p,1.);v.xy+=mat2(cos(q),sin(q),-sin(q),cos(q))*position.xy*r;v.z+=.9;gl_Position=projectionMatrix*v;}`,
    fragmentShader:`uniform sampler2D m;varying vec2 u;varying float a,h;void main(){vec4 c=texture2D(m,u);float o=min(1.,c.a*1.25)*a;gl_FragColor=vec4(mix(vec3(.30,.32,.36),vec3(.86,.88,.92),smoothstep(.55,.95,c.r))*mix(.8,1.,h)*o,o);}`});
  const o=new T.Mesh(g,m);o.renderOrder=5;S.add(nog(o));return{pose(t,k){m.uniforms.t.value=t;m.uniforms.k.value=k;o.visible=k>.004}}}

// An object that is held in place on the screen, in front of the camera. x, y and h are parts of the canvas.
export function hold(C,o,x,y,h,D){const P=C.projectionMatrix.elements;o.position.set((2*x-1+P[8])*D/P[0],(1-2*y+P[9])*D/P[5],-D);o.scale.setScalar(h*2*D/P[5])}

// The phone. Its height is 1. The screen is a canvas that is drawn when something on it changes.
export function telefon(C,ord,foto,ask){
  const g=grp(C),i=grp(g),W=512,H=1072,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  mesh(ext(rrect(-.245,-.5,.49,1,.066,T.Shape),.05,.012,24),'dark',i);mesh(ext(rrect(-.236,-.491,.472,.982,.058,T.Shape),.053,.004,24),'glass',i);
  for(const [a,b] of[[.13,.39],[.13,.29]]){mesh(cyl(.04,.02,'z',28),'dark',i,{p:[a,b,-.03]});mesh(cyl(.026,.024,'z',24),'glass',i,{p:[a,b,-.032]})}
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
  const sk=new T.Mesh(new T.PlaneGeometry(.462,.967),new T.MeshBasicMaterial({map:tx,transparent:true,toneMapped:false,fog:false}));sk.position.z=.0275;i.add(sk);
  // sound from the phone while it rings
  const buer=[];for(const s of[0,Math.PI])for(let k=0;k<3;k++){const m=new T.Mesh(new T.TorusGeometry(.33+k*.075,.0055,8,40,.9),new T.MeshBasicMaterial({color:0xffffff,transparent:true,toneMapped:false,fog:false,depthWrite:false}));m.rotation.z=s-.45;m.userData.k=k;g.add(m);buer.push(m)}
  nog(g);g.traverse(o=>{if(o.isMesh&&o.material.fog){o.material=o.material.clone();o.material.fog=false}});g.renderOrder=9;
  let key='',f1=0;const F=(w,s,f='Franklin')=>x.font=`${w} ${s}px ${f},${f==='Caslon'?'Georgia,serif':'Arial,sans-serif'}`;
  document.fonts&&Promise.all(['400 40px Franklin','600 40px Franklin','400 40px Caslon'].map(q=>document.fonts.load(q))).then(()=>{f1=1;key='';ask()},()=>{});
  const wrap=(s,X,Y,w,l,n=1e9)=>{let r='';for(const o of s.slice(0,n).split(/(?<= )/)){if(r&&x.measureText(r+o.trimEnd()).width>w){x.fillText(r,X,Y);r='';Y+=l}r+=o}x.fillText(r,X,Y);return[X+x.measureText(r).width,Y]};
  const rr=(X,Y,w,h,r,f)=>{x.beginPath();x.roundRect(X,Y,w,h,r);x.fillStyle=f;x.fill()};
  const NAVY='#0B1F3F',RED='#AD121E',GR='#5b6880';
  const top=(t,b)=>{x.fillStyle=NAVY;x.fillRect(0,0,W,206);x.fillStyle='#fff';F(400,46,'Caslon');x.fillText('Nordic Marine',36,122);F(400,32);x.fillStyle='#c8d3e4';x.fillText(b,36,172)};
  const flue=(X,Y,s)=>{x.strokeStyle='#fff';x.lineWidth=s;x.lineCap='round';x.beginPath();x.moveTo(X-s*1.15,Y-s*.9);x.lineTo(X+s*.05,Y+s*.55);x.lineTo(X+s*1.7,Y-s*1.7);x.lineJoin='round';x.stroke()};
  const S={
    ring(){const q=x.createLinearGradient(0,0,0,H);q.addColorStop(0,'#1d3f70');q.addColorStop(1,'#081730');x.fillStyle=q;x.fillRect(0,0,W,H);x.textAlign='center';x.fillStyle='#c8d3e4';F(400,36);x.fillText(ord.ringer,W/2,200);
      x.fillStyle='#fff';F(400,74,'Caslon');x.fillText('Nordic Marine',W/2,300,W-40);F(400,40);x.fillText(ord.linje,W/2,376);F(600,46);x.fillText('+45 20 27 70 63',W/2,446);
      const roer=(X,Y,g,a,f)=>{x.save();x.translate(X,Y);x.rotate(a);x.scale(g,g);x.strokeStyle=f;x.lineCap='round';x.lineWidth=17;x.beginPath();x.arc(0,22,42,Math.PI*1.18,Math.PI*1.82);x.stroke();x.lineWidth=25;for(const s of[-1,1]){x.beginPath();x.moveTo(s*34,-1);x.lineTo(s*36,8);x.stroke()}x.restore()};
      rr(W/2-94,548,188,188,94,'rgba(255,255,255,.12)');roer(W/2-10,646,1.35,-2.2,'#fff');rr(W/2-62,850,124,124,62,'#d3212d');roer(W/2,922,1,0,'#fff');x.textAlign='left'},
    mail(n,send,car){x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle=NAVY;F(600,42);x.fillText(ord.ny,36,130);const t=send?ord.sendt:ord.send;F(600,34);const w=x.measureText(t).width+(send?100:56);rr(W-36-w,84,w,66,33,send?'#1f7a4d':RED);x.fillStyle='#fff';x.fillText(t,W-36-w+28,129);if(send)flue(W-74,118,9);
      const e=ord.emne,L=(a,b,Y)=>{F(400,33);x.fillStyle=GR;x.fillText(a,36,Y);x.fillStyle=NAVY;x.fillText(b,36+x.measureText(a+'  ').width,Y,W-60-x.measureText(a+'  ').width);x.fillStyle='#d9dfe8';x.fillRect(36,Y+24,W-72,2)};
      L(ord.til,'info@nordic-marine.dk',222);L(ord.emneT,e.slice(0,n),304);x.fillStyle=NAVY;F(400,40);const m=n-e.length;const p=m>0?wrap(ord.brev,36,382,W-72,54,m):[36,382];
      if(car&&!send){x.fillStyle=RED;m>0?x.fillRect(p[0]+3,p[1]-36,4,46):0}
      x.fillStyle='#dfe4ec';x.fillRect(0,712,W,360);const ch=(e+ord.brev)[n-1]?.toLowerCase();['qwertyuiop','asdfghjkl','zxcvbnm'].forEach((r,j)=>[...r].forEach((l,k)=>{const X=(W-r.length*49)/2+k*49,Y=734+j*82,on=l===ch&&!send;rr(X+3,Y,43,68,9,on?NAVY:'#fff');x.fillStyle=on?'#fff':NAVY;F(400,30);x.textAlign='center';x.fillText(l,X+24.5,Y+44);x.textAlign='left'}));rr(130,980,252,56,9,ch===' '&&!send?NAVY:'#fff')},
    rapport(){x.fillStyle='#fff';x.fillRect(0,0,W,H);top('',ord.forel);if(foto[0])x.drawImage(foto[0],36,240,W-72,(W-72)*.75);x.fillStyle=NAVY;F(600,40);const p=wrap(ord.fund,36,636,W-72,50);for(let k=0;k<5;k++)rr(36,p[1]+44+k*42,(W-72)*[1,.94,.98,.9,.55][k],13,6,'#d5dce7')},
    nyt(n){x.fillStyle='#eef1f6';x.fillRect(0,0,W,H);top('',ord.opf);ord.skridt.forEach((s,j)=>{const Y=240+j*200;x.globalAlpha=j<n?1:.38;rr(28,Y,W-56,172,20,'#fff');x.beginPath();x.arc(84,Y+86,31,0,7);x.fillStyle=j<n?'#1f7a4d':'#c3ccd9';x.fill();if(j<n)flue(80,Y+90,8);x.fillStyle=NAVY;F(600,37);const w=x.measureText(s).width>W-220;wrap(s,138,Y+(w?76:98),W-196,46);x.globalAlpha=1})}};
  function vis(n,...a){const k=n+a;if(k===key)return;key=k;x.save();x.clearRect(0,0,W,H);x.beginPath();x.roundRect(0,0,W,H,58);x.clip();S[n](...a);rr(W/2-62,26,124,32,16,'#05080f');x.restore();tx.needsUpdate=true}
  return{g,i,vis,W,H,
    ring(k,t){buer.forEach(b=>{const q=(t*1.6-b.userData.k*.16)%1;b.material.opacity=k*cl(Math.sin(cl(q)*Math.PI))*.9;b.visible=k>.01});},
    n:ord.emne.length+ord.brev.length}}

// A torch in the surveyor's hand. The light falls on the part that is looked at.
export function lygte(S){
  const g=grp(S);mesh(lathe([[0,-1.5],[.13,-1.5],[.15,-1.45],[.15,-.1],[.17,0],[.25,.22],[.25,.42],[.22,.42],[.2,.3],[0,.3]],'z',40),'dark',g);
  for(let k=0;k<7;k++)mesh(cyl(.157,.035,'z',32),'paintd',g,{p:[0,0,-1.3+k*.11]});mesh(cyl(.152,.05,'z',32),'red',g,{p:[0,0,-.32]});
  const gl=new T.Mesh(new T.CircleGeometry(.205,32),new T.MeshBasicMaterial({color:0xfff3d6,toneMapped:false,fog:false}));gl.position.z=.36;g.add(gl);
  const kg=new T.CylinderGeometry(1,.0,1,40,1,true);kg.translate(0,.5,0);kg.rotateX(Math.PI/2);
  const km=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,premultipliedAlpha:true,uniforms:{k:{value:0}},vertexShader:`varying float z;varying vec3 n,v;void main(){z=position.z;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`uniform float k;varying float z;varying vec3 n,v;void main(){float f=abs(dot(normalize(n),normalize(v)));float o=k*pow(f,1.6)*(1.-smoothstep(.2,1.,z))*.5;gl_FragColor=vec4(vec3(1.,.95,.82)*o,o);}`});
  const kegle=new T.Mesh(kg,km);kegle.renderOrder=6;S.add(kegle);nog(g);nog(kegle);
  g.traverse(o=>{if(o.isMesh&&o.material.fog){o.material=o.material.clone();o.material.fog=false}});
  const L=new T.SpotLight(0xffefcf,0,0,.1,.55,0);S.add(L,L.target);
  const a=new T.Vector3();return{g,pose(k,maal,v=.085){g.visible=kegle.visible=k>.01;L.intensity=k*17;if(k<=.01)return;g.lookAt(maal);a.copy(g.position);L.position.copy(a);L.target.position.copy(maal);L.angle=v;const d=a.distanceTo(maal);kegle.position.copy(a);kegle.lookAt(maal);kegle.scale.set(d*Math.tan(v),d*Math.tan(v),d);km.uniforms.k.value=k}}}

// Chain hoist with a sling, for the new rod
export function talje(S){
  const g=grp(S);mesh(tube([[0,-.02,-.05],[0,.45,-.13],[0,.95,-.03],[0,.98,.03],[0,.45,.13],[0,-.02,.05]],.035,60),'yellow',g);
  const k=grp(g,[0,1.35,0]);mesh(new T.TorusGeometry(.2,.058,14,36,4.6),'steel',k,{p:[0,-.2,0],r:[0,Math.PI/2,0]}).rotation.set(0,Math.PI/2,0);k.children[0].geometry.rotateZ(-2.6);
  mesh(cyl(.07,.3,'y',20),'steel',k,{p:[0,.1,0]});mesh(box(.5,.6,.36,.07),'yellow',k,{p:[0,.5,0]});mesh(cyl(.17,.4,'z',28),'dark',k,{p:[0,.5,0]});
  many(new T.TorusGeometry(.085,.026,8,18).scale(.8,1.35,1),'steel',k,Array.from({length:70},(_,i)=>[0,.9+i*.172,0,0,i%2*Math.PI/2,0]));
  return nog(g)}

// A four-cylinder medium speed engine, built from its parts so it can be opened.
import {T,mesh,grp,box,cyl,lathe,ext,poly,rrect,hole,many,tube,mix,ss,cl} from './kit.js';
export const CX=[-2.4,-.8,.8,2.4], THROW=[0,Math.PI,Math.PI,0], R=.6, L=2.4, BAD=2;
const w=y=>mix(.31,.21,(y-.4)/1.8);
const JAG=[[-1,1.36],[-.86,1.345],[-.7,1.3],[-.52,1.29],[-.3,1.235],[-.14,1.24],[.08,1.18],[.3,1.165],[.5,1.12],[.72,1.115],[.86,1.075],[1,1.07]];
const jag=(a,b,dy=0)=>{const o=[];const at=u=>{for(let i=1;i<JAG.length;i++)if(u<=JAG[i][0]){const p=JAG[i-1],q=JAG[i];return mix(p[1],q[1],(u-p[0])/(q[0]-p[0]))}return JAG.at(-1)[1]};
  const us=[a,...JAG.map(j=>j[0]).filter(u=>u>Math.min(a,b)&&u<Math.max(a,b)).sort((x,y)=>a<b?x-y:y-x),b];us.forEach(u=>{const y=at(u)+dy;o.push([u*w(y),y])});return o};
function ends(g,o,which){const lj=o.red?'skaar':'brass';
  if(which!=='top'){ // big end, split with cap and bolts
    const s=new T.Shape();s.absarc(0,0,.52,0,Math.PI*2);s.holes.push(hole(0,0,.345));mesh(ext(s,.42,.03,40),'forged',g,o);
    mesh(box(.98,.34,.4,.04),'forged',g,{...o,p:[0,.2,0],id:.11});
    // hole through the block above is hidden by the pin
    mesh(lathe([[.33,-.215],[.36,-.215],[.36,.215],[.33,.215],[.33,-.215]],'z'),lj,g);
    for(const x of[-.42,.42]){mesh(cyl(.075,.92,'y',20),'steel',g,{p:[x,-.02,0]});mesh(cyl(.105,.1,'y',6),'dark',g,{p:[x,-.44,0]});mesh(cyl(.105,.1,'y',6),'dark',g,{p:[x,.4,0]})}
    mesh(box(1.02,.02,.43,0),'dark',g,{p:[0,.0,0],cast:false})}
  if(which!=='bot'){const s=new T.Shape();s.absarc(0,L,.33,0,Math.PI*2);s.holes.push(hole(0,L,.2));mesh(ext(s,.4,.03,36),'forged',g,o);
    mesh(lathe([[.17,-.205],[.21,-.205],[.21,.205],[.17,.205],[.17,-.205]],'z'),'brass',g,{p:[0,L,0]})}}
export function rod(parent,broken){
  const g=grp(parent),yb=.3,yt=2.2,o={red:broken},I=.66;
  const arcT=n=>Array.from({length:n+1},(_,i)=>{const a=Math.PI*i/n;return[Math.cos(a)*w(1.98)*I,1.86+Math.sin(a)*.14]}),arcB=n=>Array.from({length:n+1},(_,i)=>{const a=Math.PI+Math.PI*i/n;return[Math.cos(a)*w(.62)*I,.74+Math.sin(a)*.16]});
  if(!broken){
    const h=new T.Path([...arcB(10),...arcT(10)].map(p=>new T.Vector2(...p)));
    mesh(ext(poly([[-.4,yb],[.4,yb],[w(.62),.62],[w(yt),yt],[-w(yt),yt],[-w(.62),.62]],[h]),.32,.03),'forged',g,{id:.31});
    mesh(ext(poly([[-w(.6)*.8,.6],[w(.6)*.8,.6],[w(2)*.8,2],[-w(2)*.8,2]]),.1,.01),'forged',g,{id:.35});ends(g,{},'');return {g}}
  // broken across the shank: two pieces with a torn edge
  const a=grp(g),b=grp(g);
  mesh(ext(poly([[-.4,yb],[.4,yb],[w(.62),.62],...jag(1,I),...arcB(10).reverse(),...jag(-I,-1),[-w(.62),.62]]),.32,.012),'forged',a,{...o,id:.31});
  mesh(ext(poly([[-w(.6)*.8,.6],[w(.6)*.8,.6],...jag(.8,-.8)]),.1,.006),'forged',a,{...o,id:.35});
  mesh(ext(poly([...jag(-1,-I),...arcT(10).reverse(),...jag(I,1),[w(yt),yt],[-w(yt),yt]]),.32,.012),'forged',b,{...o,id:.41});
  mesh(ext(poly([...jag(-.8,.8),[w(2)*.8,2],[-w(2)*.8,2]]),.1,.006),'forged',b,{...o,id:.45});
  // bright, coarse fracture faces
  for(const [p,dy,ang] of[[a,.004,0],[b,-.004,0]])for(const [u,v] of[[-1,-I],[I,1]]){const j=jag(u,v),n=14,m=8,V=[],X=[];
    for(let i=0;i<=n;i++)for(let k=0;k<=m;k++){const t=i/n*(j.length-1),q=Math.min(j.length-2,Math.floor(t)),f=t-q;const e=(i>0&&i<n&&k>0&&k<m)?1:0;V.push(mix(j[q][0],j[q+1][0],f)*.985,mix(j[q][1],j[q+1][1],f)+dy+e*(Math.sin(i*12.9+k*78.2)*43758.5%1)*.035*(dy>0?1:-1),(k/m-.5)*.3)}
    for(let i=0;i<n;i++)for(let k=0;k<m;k++){const q=i*(m+1)+k;X.push(q,q+1,q+m+1,q+1,q+m+2,q+m+1)}
    const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(V,3));G.setIndex(X);G.computeVertexNormals();
    const fm=mesh(G,'crack',p,{id:p===a?.31:.41,red:true});fm.material=fm.material;fm.material.side=T.DoubleSide}
  ends(a,{...o,id:.21},'bot');ends(b,{...o,id:.51},'top');
  // a rod that breaks while the engine runs is also bent
  for(const [p,f] of[[a,y=>y>.45?-.13*((y-.45)/.8)**2:0],[b,y=>y<2.1?.2*(2.1-y)**2:0]])p.children.forEach(m=>{if(m.position.lengthSq()>1e-6)return;const q=m.geometry.attributes.position;for(let i=0;i<q.count;i++)q.setX(i,q.getX(i)+f(q.getY(i)));q.needsUpdate=true;m.geometry.computeBoundingSphere()});
  return{g,a,b}}
function piston(parent){const g=grp(parent),r=.545,p=[[0,.36],[.2,.36],[.34,.44],[.43,.55],[.5,.55],[r,.52]];
  for(const y of[.4,.28,.16])p.push([r,y+.035],[r-.05,y+.035],[r-.05,y-.03],[r,y-.03]);
  p.push([r,.04],[r+.004,0],[r+.004,-.6],[r-.03,-.66],[r-.1,-.66],[r-.1,.0],[0,.05]);
  mesh(lathe(p,'y',64),'steel',g);mesh(cyl(.49,.012,'y',48),'soot',g,{p:[0,.548,0],cast:false,layer:1});
  for(const y of[.4,.28,.16])mesh(lathe([[r-.05,y-.024],[r+.006,y-.024],[r+.006,y+.028],[r-.05,y+.028]],'y',64),'dark',g);
  mesh(cyl(.17,1.02,'z',28),'steel',g);for(const z of[-1,1]){mesh(cyl(.23,.04,'z',32),'dark',g,{p:[0,0,z*.525]});mesh(cyl(.165,.05,'z',28),'steel',g,{p:[0,0,z*.53]})}
  return g}
function liner(parent){const g=grp(parent),P=[[.555,-1.15],[.62,-1.15],[.64,-1.05],[.64,-.4],[.68,-.4],[.68,-.3],[.64,-.3],[.64,.75],[.7,.75],[.7,.9],[.78,.9],[.78,1.1],[.555,1.1],[.555,-1.15]];
  mesh(lathe(P,'y',64),'forged',g,{layer:1});for(const y of[-.62,-.72,-.82])mesh(lathe([[.63,y-.02],[.655,y-.02],[.655,y+.02],[.63,y+.02]],'y',48),'dark',g,{layer:1});
  mesh(lathe(P,'y',64,Math.PI/2,Math.PI),'forged',g,{layer:2}).rotation.y=0;return g}
function linerSkadet(parent){const g=grp(parent),P=[[.555,-.62],[.64,-.62],[.64,-.4],[.68,-.4],[.68,-.3],[.64,-.3],[.64,.75],[.7,.75],[.7,.9],[.78,.9],[.78,1.1],[.555,1.1],[.555,-.62]],a0=.72,a=Math.PI*2-1.5,U=y=>[[.555,y],[.62,y],[.64,y+.08],[.64,-.6],[.555,-.6],[.555,y]];
  mesh(lathe(P,'y',64),'forged',g);mesh(lathe(U(-1.15),'y',64,a0,a),'forged',g);
  // the torn edge: narrow pieces of the wall with different lengths
  [-1.06,-1.09,-.97,-.99,-.88,-.79,-.82,-.7,-.72,-.69,-.76,-.74,-.86,-.83,-.96,-1.08].forEach((y,i)=>{const d=1.5/16;for(const [k,m] of[[U(y),'forged'],[[[.556,y-.004],[.619,y-.004],[.619,y],[.556,y],[.556,y-.004]],'crack']])mesh(lathe(k,'y',64,a0+a+i*d,d*1.02),m,g)})
  return g}
function head(parent,i){const g=grp(parent);
  mesh(box(1.44,.8,1.7,.08),'paint',g,{p:[0,.4,0]});mesh(cyl(.6,.08,'y',40),'steel',g,{p:[0,-.03,0]});
  mesh(box(1.2,.5,1.36,.14),'white',g,{p:[0,1.08,0],id:.77});mesh(box(1.3,.08,1.46,.03),'dark',g,{p:[0,.84,0]});
  many(cyl(.085,.26,'y',6),'steel',g,[[-.6,.92,.72],[.6,.92,.72],[-.6,.92,-.72],[.6,.92,-.72]]);
  many(cyl(.05,.09,'y',6),'steel',g,[[-.45,1.36,0],[.45,1.36,0]]);
  mesh(cyl(.13,.3,'y',20),'brass',g,{p:[0,1.4,.25]});mesh(cyl(.08,.2,'y',16),'steel',g,{p:[0,1.6,.25]});
  mesh(tube([[0,1.6,.25],[0,1.72,.6],[.0,1.2,1.0],[.0,.4,1.12],[0,-.1,1.2],[0,-.36,1.22]],.035),'steel',g);
  mesh(cyl(.24,.3,'z',28),'dark',g,{p:[0,.45,.95-1.95]});mesh(cyl(.33,.07,'z',28),'steel',g,{p:[0,.45,-.92]});
  mesh(cyl(.2,.06,'z',28),'dark',g,{p:[.35,.4,.87]});many(cyl(.03,.06,'z',6),'steel',g,[0,1,2,3,4,5].map(k=>[.35+Math.cos(k*1.047)*.15,.4+Math.sin(k*1.047)*.15,.91]));
  return g}
const lag0=e=>ss(0,.52,e);
// pust: a short pause, so the page can answer while the engine is built
export async function motor(scene,pust=()=>{}){
  const G=grp(scene),o={G};
  // bed and back of the block stay, the front comes off
  const back=grp(G),ed=[[-1.35,-1.15],[1.35,-1.15],[1.35,1.75],[1.02,2.05],[1.02,3.62],[-1.02,3.62],[-1.02,2.05],[-1.35,1.75]];
  mesh(box(7.3,.34,3.3,.06),'paintd',back,{p:[0,-1.32,0]});
  many(cyl(.1,.2,'y',6),'steel',back,CX.flatMap(x=>[[x-.8,-1.1,1.5],[x,-1.1,1.5],[x-.8,-1.1,-1.5]]));
  mesh(box(6.6,2.9,.16,.04),'paint',back,{p:[0,.3,-1.27]});mesh(box(6.6,1.6,.16,.04),'paint',back,{p:[0,2.8,-.95]});mesh(box(6.6,.16,.5,.04),'paint',back,{p:[0,1.92,-1.12]});
  for(const x of[-3.32,3.32]){const e=ext(poly(ed,[hole(0,0,.5)]),.2,.03);e.rotateY(Math.PI/2);mesh(e,'paint',back,{p:[x,0,0]})}
  const deck=ext(poly([[-3.4,-1.02],[3.4,-1.02],[3.4,1.02],[-3.4,1.02]],CX.map(x=>hole(x,0,.71))),.16,.02,40);deck.rotateX(-Math.PI/2);mesh(deck,'paint',back,{p:[0,3.55,0],layer:1});
  { const h=ext(poly([[-3.4,0],[3.4,0],[3.4,1.02],[-3.4,1.02]].map(p=>p),[]),.16,.02);h.rotateX(-Math.PI/2);mesh(h,'paint',back,{p:[0,3.55,0],layer:2}) }
  // main bearing walls
  for(const x of[-1.6,0,1.6]){const e=ext(poly([[-1.15,-1.15],[1.0,-1.15],[1.0,-.42],[.6,.55],[-1.15,1.75]],[hole(0,0,.41)]),.14,.02);e.rotateY(-Math.PI/2);mesh(e,'paintd',back,{p:[x,0,0]})}
  many(cyl(.07,.16,'y',6),'steel',back,CX.flatMap(x=>[[x-.62,3.7,.72],[x+.62,3.7,.72],[x-.62,3.7,-.72],[x+.62,3.7,-.72]]),{layer:1});
  await pust();
  // front
  const front=grp(G);o.front=front;
  const fr=mesh(ext(poly([[-3.4,-1.15],[3.4,-1.15],[3.4,1.8],[-3.4,1.8]],CX.map(x=>rrect(x-.58,-.55,1.16,1.95,.22))),.16,.03),'paint',front,{p:[0,0,1.33],layer:1});
  mesh(box(6.8,.16,.5,.05),'paint',front,{p:[0,1.88,1.18],layer:1});mesh(box(6.8,1.66,.16,.05),'paint',front,{p:[0,2.72,1.0],layer:1});
  for(const x of[-1.6,0,1.6])mesh(box(.12,1.5,.1,.03),'paint',front,{p:[x,2.72,1.1],layer:1});
  mesh(tube([[-3.2,2.35,1.22],[0,2.35,1.22],[3.2,2.35,1.22]],.07),'steel',front,{layer:1});
  mesh(box(6.66,.12,.26,.03),'paintd',back,{p:[0,2.46,1.2],layer:1});
  for(const x of CX){mesh(box(.34,.5,.3,.06),'paintd',back,{p:[x,2.75,1.2],layer:1});mesh(cyl(.09,.3,'y',20),'brass',back,{p:[x,3.12,1.22],layer:1});mesh(cyl(.13,.1,'y',6),'steel',back,{p:[x,3.0,1.22],layer:1})}
  const kn=grp(back,[0,2.12,.84]);o.knast=kn;mesh(cyl(.085,6.7,'x',24),'steel',kn,{layer:1});
  const lob=new T.Shape();lob.absarc(0,0,.12,Math.PI*.12,Math.PI*.88,true);lob.absarc(0,.13,.045,Math.PI*.88,Math.PI*.12,true);const FAS=[0,Math.PI/2,Math.PI*1.5,Math.PI];
  CX.forEach((x,i)=>{for(const [dx,v] of[[-.24,0],[0,2.2],[.24,1.1]]){const g=ext(lob,.13,.012,20);g.rotateY(Math.PI/2);mesh(g,'steel',kn,{p:[x+dx,0,0],r:[FAS[i]+v,0,0],layer:1})}});
  o.stoed=CX.map(x=>{const g=grp(G,[x,0,0]);for(const dx of[-.24,.24]){mesh(cyl(.03,1.3,'y',12),'steel',g,{p:[dx,2.98,.84],layer:1});mesh(cyl(.06,.13,'y',14),'dark',g,{p:[dx,2.33,.84],layer:1})}return g});
  await pust();
  o.doors=CX.map(x=>{const d=grp(G,[x,.42,1.45]);mesh(ext(rrect(-.68,-1.07,1.36,2.14,.28,T.Shape),.1,.03),'paint',d,{layer:1});mesh(ext(rrect(-.46,-.84,.92,1.68,.18,T.Shape),.06,.025),'paint',d,{p:[0,0,.06],layer:1});
    mesh(cyl(.2,.1,'z',32),'dark',d,{p:[0,.35,.12],layer:1});mesh(cyl(.15,.12,'z',32),'steel',d,{p:[0,.35,.13],layer:1});
    many(cyl(.055,.1,'z',6),'steel',d,[[-.58,-.9],[0,-.97],[.58,-.9],[-.58,-.3],[.58,-.3],[-.58,.3],[.58,.3],[-.58,.9],[0,.97],[.58,.9]].map(p=>[...p,.08]),{layer:1});return d});
  await pust();
  // crankshaft
  const cr=grp(G);o.crank=cr;
  for(const x of[-3.2,-1.6,0,1.6,3.2])mesh(cyl(.38,x%3.2?.46:.7,'x',44),'steel',cr,{p:[x,0,0]});
  const web=new T.Shape();web.moveTo(.4,.3);web.lineTo(.36,.72);web.absarc(0,.62,.4,.35,Math.PI-.35);web.lineTo(-.4,.3);web.lineTo(-.72,-.3);web.absarc(0,-.1,.86,Math.PI+.28,-.28);web.lineTo(.4,.3);
  CX.forEach((x,i)=>{const c=grp(cr,[x,0,0],[THROW[i],0,0]);for(const s of[-1,1]){const g=ext(web,.24,.035,28);g.rotateY(Math.PI/2);mesh(g,'forged',c,{p:[s*.45,0,0]})}mesh(cyl(.33,.72,'x',40),'steel',c,{p:[0,R,0]})});
  const fw=grp(cr,[3.78,0,0]);mesh(lathe([[.3,-.2],[.62,-.2],[.62,-.1],[1.1,-.1],[1.1,-.2],[1.42,-.2],[1.42,.2],[1.1,.2],[1.1,.1],[.62,.1],[.62,.24],[.3,.24],[0,.24]],'x',72),'forged',fw);
  many(box(.2,.1,.05,0),'dark',fw,Array.from({length:72},(_,i)=>{const a=i/72*Math.PI*2;return[0,Math.cos(a)*1.45,Math.sin(a)*1.45,a]}));
  many(cyl(.06,.12,'x',6),'steel',fw,Array.from({length:8},(_,i)=>{const a=i/8*Math.PI*2;return[.28,Math.cos(a)*.46,Math.sin(a)*.46]}));
  await pust();
  // running gear
  o.cyl=[];for(let i=0;i<4;i++){const x=CX[i],q={};await pust();q.rod=rod(grp(G),false);q.rod.g.parent.position.x=x;q.rod.g.rotation.y=Math.PI/2;
    q.piston=piston(G);q.piston.rotation.y=Math.PI/2;q.piston.position.x=x;q.liner=liner(G);q.liner.position.x=x;if(i===BAD){q.skadet=linerSkadet(G);q.skadet.position.x=x}q.liner.children.forEach(m=>{});q.head=head(G,i);q.head.position.x=x;o.cyl.push(q)};
  await pust();
  // the damaged rod: in the drawing it is always shown broken
  const H=grp(G,[CX[BAD],0,0]);o.badH=H;o.bad=rod(H,true);o.bad.g.rotation.y=Math.PI/2;
  await pust();
  // exhaust and turbocharger
  const ex=grp(G);o.ex=ex;mesh(cyl(.3,6.3,'x',32),'lag',ex,{p:[0,.45,-1.5]});for(const x of[-1.6,0,1.6])mesh(cyl(.35,.12,'x',32),'steel',ex,{p:[x,.45,-1.5]});
  mesh(tube([[-3.1,.45,-1.5],[-3.6,.5,-1.45],[-3.85,.8,-1.0],[-3.85,.95,-.6]],.27),'lag',ex);
  const tb=grp(ex,[-3.85,1,0]);mesh(new T.TorusGeometry(.5,.24,20,44),'lag',tb,{p:[0,0,-.35]});mesh(cyl(.46,.5,'z',40),'dark',tb,{p:[0,0,-.3]});mesh(cyl(.3,.5,'z',32),'paintd',tb,{p:[0,0,.1]});mesh(new T.TorusGeometry(.46,.2,20,44),'paint',tb,{p:[0,0,.45]});
  mesh(lathe([[.2,0],[.44,0],[.36,.25],[.42,.42],[.38,.42],[.3,.25],[.2,.1]],'z'),'steel',tb,{p:[0,0,.6]});mesh(box(.9,.5,.9,.06),'paintd',tb,{p:[.05,-.72,0]});
  const tmp=new T.Vector3();
  // e: how far the parts are lifted, d: doors, f: front, a: crank angle, k: 0 as found (broken), 1 new rod, out: the damaged rod brought forward
  o.pose=({e=0,d=0,f=0,a=.6,k=0,out=0,sp=1,yaw=0,gap=0,drop=0,neu=0,br=0})=>{
    cr.rotation.x=a;o.knast.rotation.x=-a/2;
    o.doors.forEach((q,i)=>{const t=ss(i*.12,.64+i*.12,d);q.position.set(CX[i],.42-t*t*7,1.45+t*3.4);q.rotation.x=-t*.7;q.visible=t<.995;
      const z=i===BAD?br*(1-t):0;q.position.x+=z*.07;q.position.y-=z*.09;q.position.z+=z*.2;q.rotation.x-=z*.16;q.rotation.y=-z*.2;q.rotation.z=-z*.13}); // br: the door of the damaged cylinder is knocked loose
    front.position.set(0,-f*8.5,f*4.2);front.visible=f<.995;
    CX.forEach((x,i)=>{const th=THROW[i]+a,q=o.cyl[i],py=Math.cos(th)*R,pz=Math.sin(th)*R,yy=py+Math.sqrt(L*L-pz*pz),
      lag=j=>ss(j*.12,.52+j*.16,e)*sp;
      const bad=i===BAD,s=q.rod.g,set=(h,g)=>{h.position.set(x,mix(py,7.3,lag(.9)),mix(pz,0,ss(0,.35,lag(.9))));g.rotation.set(0,Math.PI/2,0);h.rotation.set(mix(-Math.asin(pz/L),0,ss(0,.35,lag(.9))),0,0)};
      set(s.parent,s);if(bad){set(H,o.bad.g)}
      q.piston.position.y=mix(py,7.3,lag(.9))+mix(yy-py,L,ss(0,.35,lag(.9)))+.75*ss(.82,1,e)*sp;q.liner.position.y=2.55+lag(3)*2.75;q.head.position.y=3.72+lag(0)*8.9;o.stoed[i].position.y=lag(0)*9.75;
      if(q.skadet){q.skadet.position.y=q.liner.position.y;q.skadet.visible=k<=.5;q.liner.visible=k>.5}});
    ex.position.y=3.72+lag0(e)*sp*8.9;
    const s=o.cyl[BAD].rod.g.parent;s.visible=neu>0;o.ny=s;
    s.position.y+=(1-ss(0,.62,neu))*9;s.position.z+=(1-ss(.66,1,neu))*3.4; // the new rod comes down on the hoist in front of the engine, and goes in
    // real view: broken rod until it is replaced; drawing: broken
    const vis=(ob,l)=>ob.traverse(m=>{if(m.isMesh)m.layers.set(l)});
    vis(H,k>.5?2:0);vis(s,k>.5?1:3);
    if(k>.5)gap=.1;else if(out>0){H.position.lerp(tmp.set(CX[BAD],4.6,5.2),out);H.rotation.x*=1-out;o.bad.g.rotation.y=Math.PI/2+out*(-Math.PI/2+yaw)}
    if(k<=.5)H.position.y-=drop*9;const g=.03+gap;o.bad.b.position.set(-.02-gap*.18,g,0);o.bad.b.rotation.z=.05+gap*.35;o.bad.a.rotation.z=-.03;
  };
  return o}

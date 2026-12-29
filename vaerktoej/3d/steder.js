// The same engine in a ship, a tractor and a crane. Drawn with thin lines, so the engine is seen inside.
// The engine stands along x, with its flywheel at +x. Its bed is at y = -1.5.
import {T,mix,cl,grp} from './kit.js';
import {LineSegments2} from 'three/examples/jsm/lines/LineSegments2.js';
import {LineSegmentsGeometry} from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import {LineMaterial} from 'three/examples/jsm/lines/LineMaterial.js';
function tegner(){const P=[];const a={P,
  l:(...p)=>{for(let i=1;i<p.length;i++)P.push(...p[i-1],...p[i]);return a},
  ring:(...p)=>a.l(...p,p[0]),
  box:(x0,y0,z0,x1,y1,z1)=>{const q=y=>[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]];a.ring(...q(y0)).ring(...q(y1));q(y0).forEach((p,i)=>a.l(p,q(y1)[i]));return a},
  // the same outline at two depths, tied together at the corners
  pr:(p,z0,z1,bind=true)=>{a.ring(...p.map(q=>[...q,z0])).ring(...p.map(q=>[...q,z1]));if(bind)p.forEach(q=>a.l([...q,z0],[...q,z1]));return a},
  c:(x,y,z,r,ax='z',n=48,a0=0,a1=Math.PI*2)=>{const p=[];for(let i=0;i<=n;i++){const t=mix(a0,a1,i/n),c=Math.cos(t)*r,s=Math.sin(t)*r;p.push(ax==='z'?[x+c,y+s,z]:ax==='y'?[x+c,y,z+s]:[x,y+c,z+s])}return a.l(...p)}};return a}
function skib(){const a=tegner(),X0=-23,X1=9.6;
  // hull: half breadth and height along the length, the bow is at -x
  const half=(x,v)=>{const t=(x-X0)/(X1-X0),b=cl(Math.pow(cl(t/.36),.62))*mix(1,.86,cl((t-.8)/.2)),bund=cl(Math.pow(cl((t-.05)/.42),.9))*cl((1.04-t)/.24);return 5.1*mix(b*Math.pow(v,.32)*mix(.35,1,bund),b,Math.pow(v,2.2))},
    dk=x=>{const t=(x-X0)/(X1-X0);return 5.6+2.3*Math.pow(1-t,2.4)+.4*t*t},kol=x=>{const t=(x-X0)/(X1-X0);return -2.6+(t>.8?Math.pow((t-.8)/.2,1.7)*3.4:0)+(t<.1?Math.pow((.1-t)/.1,2)*3.2:0)};
  const st=v=>{const p=[];for(let i=0;i<=44;i++){const x=mix(X0,X1,i/44);p.push([x-(1-i/44)**3*mix(0,1.6,v),mix(kol(x),dk(x),v),half(x,v)])}return p};
  for(const v of[1,.93,.52,.16])for(const s of[-1,1])a.l(...st(v).map(p=>[p[0],p[1],p[2]*s]));
  a.l(...st(0).map(p=>[p[0],p[1],0]));
  for(const i of[0,5,10,15,20,25,30,35,40,44])for(const s of[-1,1]){const p=[];for(let k=0;k<=12;k++){const v=k/12,x=mix(X0,X1,i/44);p.push([x-(1-i/44)**3*mix(0,1.6,v),mix(kol(x),dk(x),v),half(x,v)*s])}a.l(...p)}
  a.l([X1,dk(X1),half(X1,1)],[X1,dk(X1),-half(X1,1)]);
  // hatches, wheelhouse, funnel, mast
  a.box(-17.5,6.3,-3.2,-11.4,7.3,3.2).box(-10.6,6.1,-3.2,-4.6,7.1,3.2);
  a.box(-2.6,5.9,-3.7,6.6,8.5,3.7).box(-2.2,8.5,-3.3,5,10.9,3.3).pr([[-2.2,10.9],[-2.55,13.1],[2.6,13.1],[2.6,10.9]],-3.1,3.1).box(-2.9,13.1,-3.5,2.9,13.35,3.5);
  for(const z of[-2.1,-1,.1,1.2,2.2])a.ring([-2.28,11.5,z-.42],[-2.28,11.5,z+.42],[-2.46,12.6,z+.42],[-2.46,12.6,z-.42]);
  for(const x of[-1.2,.2,1.6])a.pr([[x-.5,11.5],[x+.5,11.5],[x+.5,12.6],[x-.5,12.6]],3.12,3.12,false);
  for(const x of[-1.4,.6,2.6,4.4])a.c(x,9.8,3.32,.36,'z',20);
  a.pr([[4,10.9],[4.3,13.9],[6,13.9],[6.2,8.5],[5,8.5],[5,10.9]],-1,1);a.l([.6,13.35,0],[.6,17.4,0]).l([-.7,15.8,-1.2],[-.7+1.3,15.8,1.2]).l([-.9,16.6,0],[2,16.6,0]);a.l([-21.4,8,0],[-21.4,12.4,0],[-2.4,13.3,0]);
  // shaft, propeller and rudder
  a.box(4.35,-1.45,-1.05,6.5,1.15,1.05).c(6.5,0,0,.55,'x',22); // reduction gear
  a.l([4.2,.12,.12],[10.6,.12,.12]).l([4.2,-.12,-.12],[10.6,-.12,-.12]).c(10.6,0,0,.4,'x',20);for(let k=0;k<4;k++){const t=k*Math.PI/2+.4,p=[];for(let i=0;i<=16;i++){const q=i/16*Math.PI*2,r=1.25+Math.cos(q)*.9,w=t+Math.sin(q)*.34;p.push([10.6+Math.sin(q)*.22,Math.cos(w)*r,Math.sin(w)*r])}a.l(...p)}
  a.pr([[11.7,3],[13.3,2.8],[13.2,-2.3],[11.9,-2.3]],-.14,.14);a.l([12.3,3,0],[12.3,6,0]);
  return a}
function hjul(a,x,y,z,r,b,n){for(const s of[-1,1]){a.c(x,y,z+s*b,r,'z',56).c(x,y,z+s*b,r*.6,'z',40).c(x,y,z+s*b*.7,r*.22,'z',24);for(let k=0;k<6;k++){const t=k*1.0472;a.l([x+Math.cos(t)*r*.22,y+Math.sin(t)*r*.22,z+s*b*.7],[x+Math.cos(t)*r*.6,y+Math.sin(t)*r*.6,z+s*b])}}
  for(let k=0;k<n;k++){const t=k/n*Math.PI*2,u=t+.16;a.l([x+Math.cos(t)*r,y+Math.sin(t)*r,z-b],[x+Math.cos(u)*r*1.05,y+Math.sin(u)*r*1.05,z],[x+Math.cos(t)*r,y+Math.sin(t)*r,z+b])}}
function traktor(){const a=tegner();
  // bonnet around the engine, with the grille at -x
  a.pr([[-5.2,-1.9],[-5.5,4.6],[-4.7,6.2],[4.8,6.9],[4.8,-1.9]],-2.1,2.1);for(let k=0;k<7;k++)a.l([-5.24-k*.045,-1+k*.8,-1.6],[-5.24-k*.045,-1+k*.8,1.6]);
  for(let k=0;k<6;k++)for(const s of[-2.12,2.12])a.l([-3.4+k*.62,4.9,s],[-3.1+k*.62,3.6,s]);
  a.c(-5.45,4.2,1.35,.38,'x',20).c(-5.45,4.2,-1.35,.38,'x',20);
  // frame, front axle, gearbox
  a.box(-6.4,-2.9,-1.1,5,-1.9,1.1).box(-7.4,-3,-1.5,-6.4,-1.2,1.5).pr([[4.8,-2.6],[4.8,2.2],[12.6,1.6],[12.6,-2.2]],-1.3,1.3);a.box(-3.9,-3.6,-3.2,-3.1,-2.9,3.2);
  for(const s of[-1,1]){hjul(a,-3.5,-3.3,s*3.6,2.75,.75,22);hjul(a,10.2,-1.2,s*4,4.85,1.1,28);
    const p=[];for(let i=0;i<=16;i++){const t=mix(2.75,.35,i/16);p.push([10.2+Math.cos(t)*5.4,-1.2+Math.sin(t)*5.4])}a.l(...p.map(q=>[...q,s*2.9])).l(...p.map(q=>[...q,s*5.2])).l([...p[0],s*2.9],[...p[0],s*5.2]).l([...p[16],s*2.9],[...p[16],s*5.2])}
  // cab, seat, steering wheel, exhaust
  a.pr([[5.2,1.8],[5,6.9],[6,12],[12.2,12],[13,5.2],[12.4,3.4],[7,1.8]],-2.8,2.8);a.pr([[5.6,12],[5.8,12.7],[12.5,12.7],[12.8,12]],-3,3);a.l([8.6,2.2,2.82],[8.8,11.9,2.82]);a.l([8.6,2.2,-2.82],[8.8,11.9,-2.82]);
  a.pr([[9.4,4.6],[11.4,4.5],[12.1,7.8],[11.5,7.9],[10.9,5.3],[9.4,5.4]],-.95,.95);a.l([6.1,3.6,0],[7.2,6.9,0]);{const p=[];for(let i=0;i<=28;i++){const t=i/28*Math.PI*2;p.push([7.25-Math.sin(t)*.42,6.95+Math.sin(t)*.72,Math.cos(t)*.95])}a.l(...p)}
  for(const s of[-.17,.17])a.l([3.7+s,6.8,1.5],[3.7+s,11.4,1.5],[3.5+s*1.4,11.9,1.5]);a.c(3.7,8,1.5,.36,'y',18).c(3.7,10,1.5,.36,'y',18).l([3.34,8,1.5],[3.34,10,1.5]).l([4.06,8,1.5],[4.06,10,1.5]);
  return a}
function kran(){const a=tegner();
  // tracks
  for(const s of[-1,1]){const p=[],R=1.5,Y=-5.4;for(let i=0;i<=14;i++){const t=Math.PI/2+i/14*Math.PI;p.push([-9+Math.cos(t)*R,Y+Math.sin(t)*R])}for(let i=0;i<=14;i++){const t=-Math.PI/2+i/14*Math.PI;p.push([6+Math.cos(t)*R,Y+Math.sin(t)*R])}
    a.pr(p,s*3.2,s*5.2,false);for(let k=0;k<=24;k++)for(const y of[Y-R,Y+R])a.l([-9+k*.625,y,s*3.2],[-9+k*.625,y,s*5.2]);for(let k=0;k<7;k++)a.c(-9+k*2.5,Y,s*5.2,k%6?.85:1.15,'z',26)}
  a.box(-6,-5.6,-3.2,3,-4.2,3.2).c(-1.5,-4.2,0,3,'y',44).c(-1.5,-3.4,0,3,'y',44);
  // machine house around the engine, counterweight, cab
  a.box(-11.6,-3.4,-3.4,6.2,-2.2,3.4).box(-4.9,-2.2,-3.2,5.6,6.6,3.2);for(let k=0;k<5;k++)a.l([-2.6+k*1.5,5.9,3.22],[-1.6+k*1.5,4.9,3.22]);a.box(6.2,-3.2,-3.6,9.2,3.8,3.6).l([6.2,.2,3.6],[9.2,.2,3.6],[9.2,.2,-3.6]);
  a.pr([[-11.4,-2.2],[-11.9,1.2],[-10.8,4.4],[-7.6,4.4],[-7.6,-2.2]],1.1,3.5);a.l([-9.7,-2.2,3.52],[-9.7,4.4,3.52]);
  // lattice boom, pulled up by ropes from an A-frame
  const A=[-7.4,-1.6],B=[-22.5,24.5],n=13,L=Math.hypot(B[0]-A[0],B[1]-A[1]),d=[(B[0]-A[0])/L,(B[1]-A[1])/L],N=[-d[1],d[0]],pt=(t,s,z)=>{const h=1.05*Math.min(1,t/.1,(1-t)/.08+.12);return[A[0]+d[0]*L*t+N[0]*h*s,A[1]+d[1]*L*t+N[1]*h*s,z*Math.max(h,.35)]};
  const H=[[1,1],[1,-1],[-1,-1],[-1,1]];for(let i=0;i<n;i++){const t=i/n,u=(i+1)/n;H.forEach(([s,z],k)=>{const [s2,z2]=H[(k+1)%4];a.l(pt(t,s,z),pt(u,s,z));i%2?a.l(pt(t,s,z),pt(u,s2,z2)):a.l(pt(t,s2,z2),pt(u,s,z));a.l(pt(u,s,z),pt(u,s2,z2))})}
  for(const z of[-1.6,1.6]){a.l([-3.5,6.6,z],[3.8,12.6,z*.7],[5.2,6.6,z]).l([3.8,12.6,z*.7],[B[0],B[1],z*.3])}a.l([3.8,12.6,-1.12],[3.8,12.6,1.12]);
  a.c(B[0],B[1],.3,.75,'z',26).c(B[0],B[1],-.3,.75,'z',26).l([B[0]-.75,B[1],0],[B[0]-.75,9,0]).box(B[0]-1.3,7.6,-.4,B[0]-.2,9,.4);a.c(B[0]-.75,6.8,0,.55,'z',22,1.7,6.6);
  return a}
export function steder(S){
  return[skib,traktor,kran].map((f,i)=>{const a=f(),g=new LineSegmentsGeometry();g.setPositions(a.P);
    let x0=1e9,x1=-1e9;for(let k=0;k<a.P.length;k+=3){x0=Math.min(x0,a.P[k]);x1=Math.max(x1,a.P[k])}
    const p0=new T.Plane(new T.Vector3(1,0,0),0),p1=new T.Plane(new T.Vector3(-1,0,0),0);
    const m=new LineMaterial({color:0xdfe9f8,linewidth:1.25,transparent:true,opacity:.75,fog:true,toneMapped:false,clippingPlanes:[p0,p1],depthWrite:false});
    const o=new LineSegments2(g,m);o.userData.nog=true;o.frustumCulled=false;S.add(o);
    // ind: how much is drawn, ud: how much is wiped away again, both from +x to -x (the engine first)
    return{o,m,x0,x1,pose(ind,ud,al=1){o.visible=ind>.001&&ud<.999&&al>.01;m.opacity=.75*al;p0.constant=-mix(x1,x0-.1,ind);p1.constant=mix(x1+.1,x0,ud)}}})}

// The same engine in a ship, a combined heat and power plant and a crane. Drawn with thin lines, so the engine is seen inside.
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
function vaerk(){const a=tegner(),X0=-8,X1=11.5,Z=6.4;
  // the hall: a steel frame with a pitched roof, gates and windows
  a.box(X0,-2.3,-Z,X1,-1.5,Z);for(let k=0;k<=4;k++){const x=X0+(X1-X0)*k/4;a.l([x,-1.5,Z],[x,8.4,Z],[x,11,0],[x,8.4,-Z],[x,-1.5,-Z])}
  for(const z of[-Z,Z])a.l([X0,8.4,z],[X1,8.4,z]);a.l([X0,11,0],[X1,11,0]);a.l([X0,9.7,3.2],[X1,9.7,3.2]).l([X0,9.7,-3.2],[X1,9.7,-3.2]);
  a.ring([X1,-1.5,-2.6],[X1,-1.5,2.6],[X1,5,2.6],[X1,5,-2.6]);for(let k=1;k<6;k++)a.l([X1,-1.5+k*1.08,-2.6],[X1,-1.5+k*1.08,2.6]);
  for(let k=0;k<4;k++){const x=X0+(X1-X0)*(k+.2)/4;a.ring([x,6,-Z],[x+2.9,6,-Z],[x+2.9,7.7,-Z],[x,7.7,-Z]).l([x+1.45,6,-Z],[x+1.45,7.7,-Z])}
  // generator on the same bed, behind the flywheel
  a.box(-3.9,-2.1,-2,10,-1.5,2);a.c(5.3,0,0,.5,'x',24).c(4.1,0,0,.5,'x',24);for(const x of[5.3,5.8,9.2,9.7])a.c(x,.15,0,x>5.5&&x<9.5?1.75:1.5,'x',44);for(let k=0;k<16;k++){const t=k/16*Math.PI*2;a.l([5.8,.15+Math.cos(t)*1.75,Math.sin(t)*1.75],[9.2,.15+Math.cos(t)*1.75,Math.sin(t)*1.75])}
  a.box(6.4,1.8,-.8,8.6,2.8,.8).box(6,-1.5,-1.5,9,-1.3,1.5);
  // switchboard
  a.box(3.4,-1.5,-6,9.4,2.6,-5);for(let k=1;k<5;k++)a.l([3.4+k*1.2,-1.5,-5],[3.4+k*1.2,2.6,-5]);
  // exhaust: from the turbocharger through the boiler to the chimney
  const ror=(p,r)=>{for(const [y,z] of[[r,0],[-r,0],[0,r],[0,-r]])a.l(...p.map((q,i)=>{const n=p[i+1]||p[i-1],v=Math.abs(n[1]-q[1])>Math.abs(n[0]-q[0])+Math.abs(n[2]-q[2]);return v?[q[0]+y,q[1],q[2]+z]:[q[0],q[1]+y,q[2]+z]}))};
  ror([[-3.85,5.6,-.3],[-3.85,7.4,-.3]],.34);ror([[-3.85,7.4,-.3],[-3.85,7.4,-3.2]],.34);
  for(const x of[-7,-6.4,-1.6,-1])a.c(x,6.6,-4.3,x<-6.5||x>-1.5?.8:1.25,'x',32);for(let k=0;k<10;k++){const t=k/10*Math.PI*2;a.l([-6.4,6.6+Math.cos(t)*1.25,-4.3+Math.sin(t)*1.25],[-1.6,6.6+Math.cos(t)*1.25,-4.3+Math.sin(t)*1.25])}
  ror([[-7,6.6,-4.3],[-10.6,6.6,-4.3]],.45);
  for(const [y,r] of[[-2.3,1.25],[3,1.15],[8.5,1.05],[14,.98],[19.5,.9],[20.3,1.02],[20.6,1.02]])a.c(-10.8,y,-4.3,r,'y',36);for(let k=0;k<10;k++){const t=k/10*Math.PI*2;a.l([-10.8+Math.cos(t)*1.25,-2.3,-4.3+Math.sin(t)*1.25],[-10.8+Math.cos(t)*.9,19.5,-4.3+Math.sin(t)*.9])}
  a.box(-11.9,-2.7,-5.4,-9.7,-2.3,-3.2);
  // hot water tank and district heating pipes
  const TX=17.6,TZ=-2,TR=4.3;for(const y of[-2.3,1.4,5.1,8.8,12.5])a.c(TX,y,TZ,TR,'y',60);for(let k=0;k<16;k++){const t=k/16*Math.PI*2;a.l([TX+Math.cos(t)*TR,-2.3,TZ+Math.sin(t)*TR],[TX+Math.cos(t)*TR,12.5,TZ+Math.sin(t)*TR],[TX,13.9,TZ])}
  for(const y of[-.6,.4])ror([[X1,y,4.4],[TX,y,4.4]],.22),ror([[TX,y,4.4],[TX,y,2.3]],.22);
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
// Everything at once: a harbour seen from above with the crane in the middle. Ship and plant are the same drawings as before
const M_=[]; // where something is damaged
function havn(){const a=tegner(),G=-6.9,V=-10.5,
    ind=(b,dx,dy,dz,k=1,ry=0)=>{const c=Math.cos(ry),s=Math.sin(ry);for(let i=0;i<b.P.length;i+=3){const x=b.P[i]*k,y=b.P[i+1]*k,z=b.P[i+2]*k;a.P.push(x*c+z*s+dx,y+dy,-x*s+z*c+dz)}},
    paa=(dx,dy,dz,k,ry,q)=>{const c=Math.cos(ry),s=Math.sin(ry),[x,y,z]=q.map(e=>e*k);M_.push([x*c+z*s+dx,y+dy,-x*s+z*c+dz])};
  // quay with bollards and fenders
  a.box(-42,V,-46,36,G,13);for(let k=0;k<12;k++){const x=-39+k*6.5;a.c(x,G+.9,11.8,.5,'y',12).l([x,G,11.8],[x,G+.9,11.8]).l([x,G,13],[x,V,13])}
  // ship and plant, each with an engine inside
  const mo=()=>{const b=tegner();b.box(-3.9,-1.5,-1.25,3.7,4.4,1.25);for(let k=1;k<4;k++)b.l([-3.9+k*1.9,-1.5,1.25],[-3.9+k*1.9,4.4,1.25]);b.c(4,0,0,1.3,'x',24);return b};
  const S=[3,-12,29.5,1.12,0],K=[9,-4.6,-28,1,0];ind(skib(),...S);ind(mo(),...S);ind(vaerk(),...K);ind(mo(),...K);
  paa(...S,[-19.5,2.6,3.4]);paa(...S,[10.6,0,0]);paa(...K,[7.5,1.2,0]);
  // wind turbines
  const vm=(x,z,h,r,v)=>{for(const [y,q] of[[0,1.5],[.33,1.3],[.66,1.1],[1,.85]])a.c(x,G+h*y,z,q,'y',24);for(let k=0;k<8;k++){const t=k/8*Math.PI*2;a.l([x+Math.cos(t)*1.5,G,z+Math.sin(t)*1.5],[x+Math.cos(t)*.85,G+h,z+Math.sin(t)*.85])}
    a.box(x-1.3,G+h,z-3.4,x+1.3,G+h+2.4,z+2.6);const Y=G+h+1.2,Z=z+3.6;a.c(x,Y,Z,1.1,'z',24).c(x,Y,Z-1,1.1,'z',24);
    for(let k=0;k<3;k++){const t=v+k*Math.PI*2/3,c=Math.cos(t),s=Math.sin(t),q=(d,w)=>[x+c*d-s*w,Y+s*d+c*w,Z+Math.abs(w)*.3];a.ring(q(1,.5),q(r*.2,1.5),q(r*.6,.85),q(r,.12),q(r,-.1),q(r*.2,-.55),q(1,-.5)).l(q(1,0),q(r,0));for(let i=2;i<8;i++)a.l(q(r*i/9,mix(1.45,.4,i/9)),q(r*i/9,-.45))}
    return q=>[x+Math.cos(v)*r*q,Y+Math.sin(v)*r*q,Z]};
  M_.push(vm(-33,-33,29,14.5,2.25)(.62));vm(-12,-41,29,14.5,.5);
  // excavator
  {const b=tegner();for(const s of[-1,1]){const q=[];for(let i=0;i<=10;i++){const t=Math.PI/2+i/10*Math.PI;q.push([-2.6+Math.cos(t)*.8,.8+Math.sin(t)*.8])}for(let i=0;i<=10;i++){const t=-Math.PI/2+i/10*Math.PI;q.push([2.6+Math.cos(t)*.8,.8+Math.sin(t)*.8])}b.pr(q,s*1.2,s*2.2,false);for(let k=0;k<5;k++)b.c(-2.6+k*1.3,.8,s*2.2,.5,'z',14)}
    b.c(0,1.7,0,1.3,'y',24).box(-3.6,2,-1.9,2,3,1.9).box(-3.6,3,-1.9,-.6,4.4,1.9).pr([[-.4,3],[-.2,5.2],[1.5,5.2],[2,3]],.3,1.9);
    b.pr([[1.6,2.6],[4.6,6.9],[7.4,7.2],[7.3,6.5],[5,6.1],[2.4,2.4]],-1,-.3).pr([[6.7,7.7],[7.5,7.4],[9,2.9],[8.4,2.8]],-.95,-.35).pr([[8.2,3],[9.2,3.1],[9.4,1.4],[8,.5],[7,1.1],[7.4,2.2]],-1.6,.3);b.l([2.6,3.2,-.65],[4.4,6,-.65]).l([4.8,7.2,-.65],[6.8,7.7,-.65]);
    const E=[23,G,1,1.25,-.25];ind(b,...E);paa(...E,[8.4,5,-.6])}
  // cargo on the quay: containers, one out of place
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)a.box(-37+i*3,G+j*2.7,-14,-34.4+i*3,G+j*2.7+2.6,-2);{const b=tegner();b.box(-1.3,0,-6,1.3,2.6,6);for(let k=-5;k<6;k++)b.l([1.3,0,k],[1.3,2.6,k]);ind(b,-24.5,G,-5,1,.35);M_.push([-23,G+2.6,-3])}
  // sailing yacht
  {const b=tegner(),L=t=>mix(-7,6,t),B=t=>2*Math.pow(Math.sin(Math.PI*cl(.12+t*.86)),.7);for(const [v,y] of[[1,1.5],[.86,.6],[.45,-.3]])for(const s of[-1,1])b.l(...Array.from({length:21},(_,i)=>[L(i/20)*(.9+.1*v),y+(1-i/20)*.4*v,B(i/20)*v*s]));
    b.l(...Array.from({length:21},(_,i)=>[L(i/20)*.84,-.75+Math.pow(Math.abs(i/10-1),3)*.9,0]));b.pr([[-1.4,-.8],[1.6,-.8],[1.2,-3.4],[-.6,-3.4]],-.15,.15).pr([[-3,1.8],[-2.2,2.6],[2.2,2.6],[2.8,1.6]],-1.1,1.1);b.l([-1,2.6,0],[-1,17,0]).l([-1,3.6,0],[4.6,3.5,0]).l([-1,17,0],[-6.9,1.9,0]).l([-1,17,0],[6,1.5,0]).l([-1,16.6,0],[4.5,3.7,0]).l([-1.9,11,0],[-1,11,0]);for(const z of[-1.8,1.8])b.l([-1,16,0],[-.8,1.7,z]);
    const Y=[32,V+.5,24,1.1,.5];ind(b,...Y);paa(...Y,[.3,-2.4,0])}
  // fish farm
  for(const [x,z] of[[-30,38],[-17,47]]){a.c(x,V+.5,z,5.6,'y',48).c(x,V+.5,z,5,'y',48).c(x,V+1.7,z,5.2,'y',48).c(x,V-4,z,4.4,'y',36);for(let k=0;k<20;k++){const t=k/20*Math.PI*2,c=Math.cos(t),s=Math.sin(t);a.l([x+c*4.4,V-4,z+s*4.4],[x+c*5,V+.5,z+s*5],[x+c*5.2,V+1.7,z+s*5.2])}}
  M_.push([-17+3.6,V+1,47+3.6]);
  return a}
// red rings on the damage, always the same size on the screen
function maerker(S){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.strokeStyle='#ff4a55';x.lineWidth=6;x.beginPath();x.arc(32,32,25,0,7);x.stroke();x.fillStyle='#ff4a55';x.beginPath();x.arc(32,32,9,0,7);x.fill();
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const g=new T.Group();S.add(g);
  const q=M_.map(p=>{const s=new T.Sprite(new T.SpriteMaterial({map:t,sizeAttenuation:false,depthTest:false,transparent:true,fog:false,toneMapped:false}));s.position.set(...p);s.renderOrder=8;g.add(s);return s});
  return{pose(k,al,C,h){g.visible=k>0&&al>.01;if(g.visible)q.forEach((s,i)=>{const e=cl(k*(q.length+2)-i,0,1.6),z=e<=0?0:e<1?mix(0,1.35,e):mix(1.35,1,cl((e-1)/.6));s.scale.setScalar(Math.max(1e-4,z*(C.aspect<1?16:22)/h*2*Math.tan(C.fov*Math.PI/360)));s.material.opacity=al})}}}
export function steder(S){
  const L=[skib,vaerk,kran,havn].map((f,i)=>{const a=f(),g=new LineSegmentsGeometry();g.setPositions(a.P);
    let x0=1e9,x1=-1e9;const op=i===3?1:0;for(let k=op;k<a.P.length;k+=3){x0=Math.min(x0,a.P[k]);x1=Math.max(x1,a.P[k])}
    const p0=new T.Plane(new T.Vector3(op?0:1,0,0),0),p1=new T.Plane(new T.Vector3(op?0:-1,op?-1:0,0),0);if(op)p0.constant=1;
    const m=new LineMaterial({color:0xdfe9f8,linewidth:op?.95:1.25,transparent:true,opacity:.75,fog:true,toneMapped:false,clippingPlanes:[p0,p1],depthWrite:false});
    const o=new LineSegments2(g,m);o.userData.nog=true;o.frustumCulled=false;S.add(o);
    // ind: how much is drawn, ud: how much is wiped away again, both from +x to -x (the engine first)
    return{o,m,x0,x1,pose(ind,ud,al=1){o.visible=ind>.001&&ud<.999&&al>.01;m.opacity=.75*al;if(op){p1.constant=mix(x0-.1,x1+.1,ind);return}p0.constant=-mix(x1,x0-.1,ind);p1.constant=mix(x1+.1,x0,ud)}}});L.mk=maerker(S);return L}

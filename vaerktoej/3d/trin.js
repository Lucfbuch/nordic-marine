// "How a survey runs": the page scrolls, the engine is opened, the damage is found, and the engine ends as a drawing in the report.
import {world,ss,mix,cl,camMix,T} from './kit.js';
import {motor} from './motor.js';
// The model is drawn when the section is on the screen, and only when something moves.
const root=document.querySelector('.tre');if(root)start(root);
function start(root){
  const cv=root.querySelector('canvas'),li=[...root.querySelectorAll('ol>li')],tk=[...root.querySelectorAll('.tre-t button')],ln=root.querySelector('.tre-l'),fr=root.querySelector('.tre-f');
  const w=world(cv,{dpr:2});w.size();const m=motor(w.S);
  const K=[{t:[-.1,1.75,0],az:.62,el:.2,w:8.6,h:8,fov:26},{t:[0,6.3,0],az:.6,el:.1,w:8,h:16.2,fov:26},{t:[.8,5.95,5.2],az:.12,el:.04,w:2.2,h:3.9,fov:26},{t:[-.1,1.75,0],az:.42,el:.13,w:8.6,h:8,fov:26},{t:[-.1,1.75,0],az:0,el:0,w:9.6,h:7.6,fov:4}];
  let u=0,uT=0,spin=0,last=0,drag=0,dragT=0,raf=0,seen=false,cur=-2,slow=0;
  const tlf=()=>w.w<1001;
  const safe=()=>{const a=tlf()?[.03,.17,.97,.68]:[.4,.12,.97,.95],o=cv.offsetTop,F=o+w.h;return[a[0],(a[1]*F-o)/(F-o),a[2],(a[3]*F-o)/(F-o)]};
  const v=new T.Vector3();
  function frame(){
    const i=Math.min(3,Math.floor(u)),f=u-i,c=ss(.16,.92,f);
    const P={a:.6},s=safe();let cam=camMix(K[i],K[i+1],c),dr={},fog=0;
    if(!tlf()&&i<2){const b={...K[1],h:17.4};cam=i?camMix(b,K[2],c):camMix(K[0],b,c)}
    if(i===0){P.d=cl((f-.1)/.4);P.f=ss(.28,.72,f);P.e=cl((f-.42)/.5)}
    if(i===1){P.d=P.f=P.e=1;P.out=ss(.1,.8,f);P.gap=.34*ss(.45,.95,f);P.yaw=mix(-1.1,.42,ss(.15,1,f));fog=ss(.3,.9,f)}
    if(i===2){P.d=P.f=1;P.out=1;P.gap=.34;P.yaw=.42;P.drop=ss(.04,.42,f);P.neu=ss(.2,.52,f);P.e=1-cl((f-.42)/.5);fog=1-ss(.08,.45,f);P.k=f>.44?1:0;cam=camMix(camMix(K[2],K[1],ss(.05,.5,f)),K[3],ss(.45,1,f))}
    if(i===3){P.d=P.f=P.k=P.neu=1;cam=camMix(K[3],K[4],ss(.05,.6,f));const q=ss(.42,.97,f);if(q>=1)dr={full:true};else if(q>0){const x=mix(1.32,-.32,q),n=Math.hypot(1,.28);dr={wipe:{x,y:.5,nx:1/n,ny:.28/n}}}}
    // the engine turns over once it is back together
    const on=i===2?ss(.9,1,f):i===3?1-ss(.0,.35,f):0;if(on===0)spin=0;P.a=.6+(on>0?mix(Math.round(spin/6.2832)*6.2832,spin,on):0);
    cam.az+=drag*(1-ss(3.05,3.4,u));m.pose(P);const d=w.cam(cam,s);
    w.S.fog.near=mix(d+30,d+.9,fog);w.S.fog.far=mix(d+80,d+8.5,fog);
    w.draw(dr);
    // step text
    const n=Math.round(u),q5=i===3?ss(.42,.97,f):0,k=u>3.4&&q5<.8?-1:n;fr.classList.toggle('lys',q5>.58);
    if(k!==cur){cur=k;li.forEach((e,j)=>e.classList.toggle('paa',j===k));tk.forEach((e,j)=>e.toggleAttribute('aria-current',j===Math.max(0,n)));}
    fr.style.setProperty('--slor',u<3.05?1:0);
    // the heading changes color where the line passes (WebKit paints it all white if both stops are below 0)
    {const q=i===3?ss(.42,.97,f):0,h=root.querySelector('h2'),y=1-(h.offsetTop+h.offsetHeight/2-cv.offsetTop)/w.h;h.style.setProperty('--hx',q>0?Math.max(0,(mix(1.32,-.32,q)-(y-.5)*.28*w.h/w.w)*w.w-h.offsetLeft)+'px':'300vw')}
    // red line from the text to the fracture
    const a=ss(.72,.95,i===1?f:0)+(i===2?1-ss(.02,.1,f):0);ln.style.opacity=a;
    if(a>0){m.bad.a.updateWorldMatrix(true,false);v.set(0,1.38,.16).applyMatrix4(m.bad.a.matrixWorld).project(w.C);const X=(v.x+1)/2*w.w,Y=(1-v.y)/2*w.h+cv.offsetTop,F=fr.getBoundingClientRect(),q=li[2].getBoundingClientRect();
      const x0=q.left-F.left,y0=q.top-F.top;ln.setAttribute('viewBox',`0 0 ${w.w} ${w.h+cv.offsetTop}`);const L=ln.children[0];
      L.setAttribute('d',tlf()?`M${x0+1} ${y0-10}V${Y}H${X}`:`M${x0} ${y0+22}m${q.width*.42} 0H${X}V${Y}`.replace(/M([\d.]+) ([\d.]+)m([\d.]+) 0/,(_,a,b,c)=>`M${+a+ +c} ${b}`));L.style.strokeDasharray=1;L.style.strokeDashoffset=1-cl(a);ln.children[1].setAttribute('cx',X);ln.children[1].setAttribute('cy',Y)}
    return on>0}
  function read(){const r=root.getBoundingClientRect(),h=root.offsetHeight-fr.offsetHeight;return cl(-(r.top-fr.offsetTop*0)/h)*4}
  // every step rests for a while, so there is time to read
  const rest=x=>{const i=Math.min(3,Math.floor(x));return i+cl((x-i-.14)/.72)};
  function tick(t){raf=0;const dt=Math.min(.05,(t-last)/1000||.016);const gap=t-last;last=t;w.size();uT=rest(read());const e=1-Math.exp(-dt*9);u+=(uT-u)*e;if(Math.abs(uT-u)<.0006)u=uT;drag+=(dragT-drag)*e;if(!held)dragT*=Math.exp(-dt*1.6);
    spin+=dt*1.5;const live=frame();
    if(gap<200){slow=gap>30?slow+1:Math.max(0,slow-1);if(slow>24&&w.dpr()>1.05){w.dpr(Math.max(1,w.dpr()-.35));slow=0}}
    if(seen&&(live||u!==uT||Math.abs(drag-dragT)>.001||Math.abs(dragT)>.002))ask()}
  const ask=()=>{if(!raf)raf=requestAnimationFrame(tick)};
  let held=false,x0=0,d0=0;cv.addEventListener('pointerdown',e=>{held=true;x0=e.clientX;d0=dragT;cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(held){dragT=cl(d0-(e.clientX-x0)/w.w*3,-1.6,1.6);ask()}});for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>{held=false;ask()});
  tk.forEach((b,j)=>b.addEventListener('click',()=>{const h=root.offsetHeight-fr.offsetHeight;scrollTo({top:scrollY+root.getBoundingClientRect().top+h*j/4,behavior:'smooth'})}));
  cv.addEventListener('webglcontextlost',()=>root.classList.remove('lev'));
  if(STILL){window.still=x=>{w.size();u=x;frame()}}
  else{new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen){last=performance.now();ask()}}).observe(root);addEventListener('scroll',()=>seen&&ask(),{passive:true});addEventListener('resize',()=>seen&&ask());
    w.cam(K[0],safe());m.pose({d:1,f:1,e:1,out:1,k:1,neu:1});w.draw({wipe:{x:.5,y:.5,nx:1,ny:0}}); // prepares all shaders before the first scroll
    u=uT=rest(read());frame();root.classList.add('klar')}
}

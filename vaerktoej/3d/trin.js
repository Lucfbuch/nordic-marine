// "How a survey runs": the same engine sits in a ship, a power plant and a crane, and then it fails. Someone calls, the engine is opened,
// the damage is found, the report arrives, the new rod is fitted, and the engine ends as a drawing in the report.
import {world,ss,mix,cl,camMix,T} from './kit.js';
import {motor,CX,BAD} from './motor.js';
import {roeg,hold,telefon,lygte,talje} from './ting.js';
import {steder} from './steder.js';
// The model is drawn when the section is on the screen, and only when something moves.
const root=document.querySelector('.tre');if(root)start(root).catch(e=>{root.classList.remove('lev');console.error(e)}); // the pictures instead
function pust(){return new Promise(r=>setTimeout(r))} // lets the page breathe between the heavy parts of the start
async function start(root){
  const $=s=>[...root.querySelectorAll(s)],cv=root.querySelector('canvas'),li=$('ol>li'),hv=$('.tre-h>li'),tk=$('.tre-t button'),ln=root.querySelector('.tre-l'),fr=root.querySelector('.tre-f'),h2=root.querySelector('h2');
  const I=hv.length; // how many lines come before the first step: three places, and one line with the engine alone
  const w=world(cv,{dpr:2});w.R.localClippingEnabled=true;w.size();await pust();const m=await motor(w.S,pust),tlf=()=>w.w<1001&&(w.h>=500||w.h>w.w);
  const O=$('.tre-o>li').map(e=>e.textContent),ord={linje:O[0],ringer:O[1],ny:O[2],til:O[3],emneT:O[4],emne:O[5],brev:O[6],send:O[7],sendt:O[8],forel:O[9],fund:O[10],opf:O[11],skridt:O.slice(12,15)};
  const K0={t:[.1,2.3,0],az:.62,el:.17,w:8.8,h:9.6,fov:26},K1={t:[0,6.3,0],az:.6,el:.1,w:8,h:16.2,fov:26},K2={t:[.8,5.95,5.2],az:.12,el:.04,w:2.2,h:3.9,fov:26},K3={t:[-.1,1.75,0],az:.42,el:.13,w:8.6,h:8,fov:26},K4={t:[-.1,1.75,0],az:0,el:0,w:9.6,h:7.6,fov:4},K=[K0,K1,K2,K3,K4];
  const KS=[{t:[-5.2,5.6,0],az:.5,el:.16,w:35,h:23,fov:26},{t:[5.1,8.4,0],az:.5,el:.16,w:35.5,h:26,fov:26},{t:[-6,8.6,0],az:.5,el:.12,w:29,h:35,fov:26},{t:[-1,3.5,-3],az:.5,el:.36,w:97,h:78,fov:26}].slice(0,I);
  const V=7,TB=1.8; // running speed, and how long the engine takes to stop
  let klar=STILL,u=-I,s1=0,X=0,XT=0,spin=0,last=0,drag=0,dragT=0,raf=0,seen=false,cur=-9,slow=0,ur=0,t0=-1,t1=-1,fl=0,flA=false;
  // the part of the canvas that is free: [x0,y0,x1,y1] of the whole picture. p: room is kept for the phone or the photos
  const safe=(p,q=0)=>{if(STILL&&window.midt)return[.04,.06,mix(.96,.72,p),.95];const a=tlf()?[.03,.17,mix(mix(.97,.76,p),.97,q),mix(innerHeight<601?.635:.68,innerHeight<601?.45:.5,q)]:[.4,innerHeight<561?.22:.12,mix(.97,.8,p),.95],o=cv.offsetTop,F=o+w.h;return[a[0],(a[1]*F-o)/(F-o),a[2],(a[3]*F-o)/(F-o)]};
  const v=new T.Vector3(),v2=new T.Vector3(),ask=()=>{if(klar&&!raf)raf=requestAnimationFrame(tick)};
  const env0=w.S.environmentIntensity,sol=w.L.intensity;

  // the photos of the damage are taken here, of the model itself
  const foto=[];await pust();
  {m.pose({d:1,f:1,e:1,out:1,gap:.34,yaw:.42});w.S.fog.near=18;w.S.fog.far=32;w.cam(K0);await w.R.compileAsync(w.S,w.C);await pust();
    // the parts are sent to the graphics card in small portions
    const del=[];m.G.traverse(q=>{if(q.isMesh&&q.visible)del.push(q)});del.forEach(q=>q.visible=false);for(let i=0;i<del.length;i+=60){const d=del.slice(i,i+60);d.forEach(q=>q.visible=true);w.draw();d.forEach(q=>q.visible=false);await pust()}del.forEach(q=>q.visible=true);
    for(const [t,az,el,h] of[[[.8,5.95,5.2],.2,.06,4.4],[[.78,6.02,5.2],.55,.3,1.9]]){w.cam({t,az,el,w:h*4/3,h,fov:26});w.draw();const W=Math.min(w.w,w.h*4/3),H=W*.75,s=cv.width/w.w,c=document.createElement('canvas');c.width=640;c.height=480;const x=c.getContext('2d');x.fillStyle='#16335c';x.fillRect(0,0,640,480);
      x.drawImage(cv,(w.w-W)/2*s,(w.h-H)/2*s,W*s,H*s,0,0,640,480);foto.push(c);await pust()}}
  w.S.add(w.C);await pust();const ro=roeg(w.S,matchMedia('(max-width:760px)').matches?34:54),tf=telefon(w.C,ord,foto,ask),ly=lygte(w.S),ta=talje(w.S),st=I?steder(w.S):[];
  const bil=document.createElement('div');bil.className='tre-b';bil.setAttribute('aria-hidden','true');bil.append(...foto);fr.append(bil);await pust();await w.R.compileAsync(w.S,w.C);await pust();

  function phone(k){ // k: 0 below the picture, 1 in place
    tf.g.visible=k>.002;if(k<=.002)return;const s=tlf(),D=w.d*.6;w.C.updateMatrixWorld();
    const lav=s&&innerHeight<601,h=lav?.37:s?.42:.62,hw=h*.49*w.h/w.w;hold(w.C,tf.g,s?1-hw/2-.045:.975-hw/2-.01,mix(1.45,lav?.41:s?.44:.53,k),h,D);
    tf.g.rotation.set(-.04,s?-.16:-.26,0)}
  function frame(){
    const n0=u<0?-1:Math.min(3,Math.floor(u)),i=n0,f=u-(i<0?Math.floor(u):i),c=ss(.16,.92,f),s=tlf();
    // when the engine has failed: seconds since it began
    const P={br:ss(.2,.5,t1)};
    let hk=0,ha=0,hb=0,pl=0,q4=0,cam,dr={},fog=0,rog=0,tt=0,lk=0,sk=0,mk=0;const M=new T.Vector3();
    if(i<0){const j=Math.floor(u)+I,b=KS[j+1]||K0;cam=camMix(KS[j],b,ss(.1,.9,f));pl=j===3?ss(.5,1,f):0;
      // the crane stays when the picture opens up to the whole harbour, and all of it fades on the way down to the engine
      st.forEach((q,k)=>{const h=j===3&&k>1;q.pose(h?1:k<j?0:k===0?ss(0,1.5,t0):k===j?1:k===j+1?k===3?ss(.2,.95,f):ss(.34,.9,f):0,k===j&&k<2?ss(.08,.6,f):0,h?1-ss(.12,.6,f):1)});hk=j===2?cl((f-.62)/.38):j===3?1:0;ha=j===3?1-ss(.02,.25,f):1;hb=j===2?ss(.1,.9,f):j===3?1-ss(.3,1,f):0}
    else{st.forEach(q=>q.pose(0,0));cam=camMix(K[i],K[i+1],c);
      if(!s&&i<2){const b={...K1,h:17.4};cam=i?camMix(b,K2,c):camMix(K0,b,c)}}
    if(i===0){P.d=cl((f-.1)/.4);P.f=ss(.28,.72,f);P.e=cl((f-.42)/.5);P.gap=.16*ss(.6,1,f);pl=1-ss(.1,.6,f);rog=1-ss(.02,.4,f);tt=1-ss(.02,.2,f);
      lk=ss(.5,.72,f);M.set(mix(-2.6,CX[BAD],ss(.62,1,f)),8.45,0)}
    if(i===1){P.d=P.f=P.e=1;P.out=ss(.1,.8,f);P.gap=mix(.16,.34,ss(.45,.95,f));P.yaw=mix(-1.1,.42,ss(.15,1,f));fog=ss(.3,.9,f);pl=ss(.55,.95,f);lk=1-ss(.04,.2,f);M.set(CX[BAD],8.45,0);tt=ss(.8,1,f);sk=1;
      mk=ss(.6,.74,f)*(1-ss(.84,.92,f));const F=f>.8;if(F&&!flA)fl=1;flA=F}
    if(i===2){P.d=P.f=1;P.out=1;P.gap=.34;P.yaw=.42;P.drop=ss(.04,.42,f);P.neu=ss(.1,.68,f);P.e=1-cl((f-.5)/.45);fog=1-ss(.08,.45,f);P.k=f>.44?1:0;cam=camMix(camMix(K2,K1,ss(.05,.5,f)),K3,ss(.52,1,f));pl=1;tt=1;sk=f<.17?1:2}
    if(i===3){P.d=P.f=P.k=P.neu=1;cam=camMix(K3,K4,ss(.05,.6,f));pl=1;tt=1-ss(.02,.22,f);sk=2;q4=ss(.05,.6,f);const q=ss(.42,.97,f);if(q>=1)dr={full:true};else if(q>0){const x=mix(1.32,-.32,q),n=Math.hypot(1,.28);dr={wipe:{x,y:.5,nx:1/n,ny:.28/n}}}}
    // the engine runs until it fails, and turns over again once it is back together
    const on=i===2?ss(.92,1,f):i===3?1-ss(.0,.35,f):0;if(on===0)spin=0;
    P.a=.6+(on>0?mix(Math.round(spin/6.2832)*6.2832,spin,on):0);
    if(u<.5&&t1<TB)P.a=.6-(t1<0?V*TB/2+ur:V*TB/2*(1-t1/TB)**2);
    const r=u<.5&&t1>0&&t1<TB?Math.sin(t1/TB*Math.PI)*.035:0;m.G.position.set(Math.sin(t1*71)*r,Math.abs(Math.sin(t1*57))*r,Math.sin(t1*63)*r);
    cam.az+=drag*(1-ss(3.05,3.4,u));m.pose(P);const sf=safe(pl,q4),d=w.d=w.cam(cam,sf);
    w.S.fog.near=i<0?mix(d+1,d+30,ss(.6,1,cl(u+1))):mix(d+30,d+.9,fog);w.S.fog.far=i<0?mix(d+24,d+80,ss(.6,1,cl(u+1))):mix(d+80,d+8.5,fog);
    if(hb>0){w.S.fog.near+=45*hb;w.S.fog.far+=190*hb}
    // smoke
    ro.pose(Math.max(0,t1),u>-1&&u<1?ss(.1,1.6,t1)*(i<0?1:rog):0);
    // the phone rings, a mail is written as the page scrolls (s1), and later the report and the news come in on it
    let dr_=0;
    if(i<=0)tt*=ss(.03,.2,s1);
    phone(tt);
    if(tt>.002){if(i<=0){const a=ss(.4,.55,s1),z=Math.max(0,t1)%1.7,e=s1<.42&&z<1.05?1:0;dr_=a*Math.PI*2;tf.ring(e*tt,z);tf.i.rotation.z=e*Math.sin(z*62)*.012;tf.i.position.x=e*Math.sin(z*71)*.004;
        a<.5?tf.vis('ring'):tf.vis('mail',Math.round(cl((s1-.55)/.33)*tf.n),s1>.92,t1%1<.55)}
      else{tf.ring(0,0);tf.i.rotation.z=tf.i.position.x=0;if(sk===1&&!(i===2&&f>.12))tf.vis('rapport');else tf.vis('nyt',i===3?3:(f>.3)+(f>.93)+(on>.98&&spin>2.4));
        if(i===2)dr_=ss(.03,.21,f)*Math.PI*2}}
    tf.i.rotation.y=dr_;
    // torch: the room gets darker, and the light looks for the damage
    {const D=d*.62;w.C.updateMatrixWorld();const a=v2;hold(w.C,ly.g,s?.86:.93,mix(1.3,s?.6:.8,lk),(s?.05:.072),D);a.copy(ly.g.position);ly.g.position.copy(w.C.localToWorld(a));ly.pose(lk,M,Math.min(.12,1.75/Math.max(6,ly.g.position.distanceTo(M))))}
    w.S.environmentIntensity=env0*(1-.62*lk+fl*2.4);w.L.intensity=sol*(1-.72*lk+fl*2.2);
    // hoist: follows the new rod down, lets go and is pulled up again
    {const g=i===2?f:-1;ta.visible=g>.1&&g<.9;if(ta.visible){const up=ss(.47,.75,f);ta.position.set(CX[BAD],(1-ss(0,.62,P.neu))*9+7.3+2.4+.22+up*17,3.4)}}
    if(I)st.mk.pose(hk,ha,w.C,w.h);w.draw(dr);
    // texts
    const n=Math.round(u),q5=i===3?ss(.42,.97,f):0,k=u>3.4&&q5<.8?-99:n;fr.classList.toggle('lys',q5>.58);fr.classList.toggle('slut',u>3.1);bil.classList.toggle('paa',q5>.93);
    if(k!==cur){cur=k;li.forEach((e,j)=>e.classList.toggle('paa',j===k));hv.forEach((e,j)=>e.classList.toggle('paa',j-I===k));tk.forEach((e,j)=>e.toggleAttribute('aria-current',j===n))}
    fr.style.setProperty('--slor',u<3.05?1:0);
    // the heading changes color where the line passes (WebKit paints it all white if both stops are below 0)
    {const y=1-(h2.offsetTop+h2.offsetHeight/2-cv.offsetTop)/w.h;h2.style.setProperty('--hx',q5>0?Math.max(0,(mix(1.32,-.32,q5)-(y-.5)*.28*w.h/w.w)*w.w-h2.offsetLeft)+'px':'300vw')}
    // red line: from the text to the fracture, and in the report from the photo to the rod in the drawing. White corners: the picture that is taken
    const a=ss(.72,.95,i===1?f:0)+(i===2?1-ss(.02,.1,f):0),b=ss(.93,1,q5);ln.style.opacity=Math.max(a,b,mk);
    if(a>0||b>0||mk>0){const o=cv.offsetTop,F=fr.getBoundingClientRect(),[p1,p2]=ln.querySelectorAll('path'),cc=ln.querySelector('circle');ln.setAttribute('viewBox',`0 0 ${w.w} ${w.h+o}`);
      m.bad.a.updateWorldMatrix(true,false);v.set(0,1.38,.16);if(b>0)v.set(0,1.0,0);v.applyMatrix4(m.bad.a.matrixWorld).project(w.C);const X=(v.x+1)/2*w.w,Y=(1-v.y)/2*w.h+o;
      let D;if(b>0){const q=foto[0].getBoundingClientRect(),x=q.left-F.left,y=q.top-F.top;D=s?`M${x+q.width/2} ${y}V${y-14}H${X}V${Y}`:`M${x} ${y+q.height/2}H${X}V${Y}`}
      else{const q=li[2].getBoundingClientRect(),x=q.left-F.left,y=q.top-F.top;D=s?`M${x+1} ${y-10}V${Y}H${X}`:`M${x+q.width*.42} ${y+22}H${X}V${Y}`}
      p1.setAttribute('d',D);p1.style.strokeDasharray=1;p1.style.strokeDashoffset=1-cl(a+b);cc.setAttribute('cx',X);cc.setAttribute('cy',Y);cc.style.opacity=a+b>.9?1:0;
      const z=Math.min(w.w*.3,w.h*.27)*mix(1.25,1,mk),l=z*.22;p2.style.opacity=mk;if(mk>0)p2.setAttribute('d',[[-1,-1],[1,-1],[1,1],[-1,1]].map(([e,g])=>`M${X+e*z*1.2} ${Y+g*z*.9-g*l}v${g*l}h${-e*l}`).join(''))}
    return on>0||u<.62||fl>0}
  // Every step rests for a while, so there is time to read. X counts steps from the top of the section: the places before the first step take
  // half a step each (G), and the first step is longer (A), because the call and the mail follow the scroll
  const G=.5,A=1.15,H=I?.4:0,J=I*G+H,N=4+A+J; // H: the harbour stays longer
  let kort=root.classList.contains('foldet'); // see folde() below
  function read(){const h=root.offsetHeight-fr.offsetHeight;return kort||h<=0?N:cl(-root.getBoundingClientRect().top/h)*N}
  function saet(){X=cl(X,0,N);const l=(I-1)*G,y=I&&X>=l&&X<J;let x=y?(X-l)/(G+H)-1:X<l?X/G-I:Math.max(0,X-J-A);s1=cl((X-J)/A);const i=Math.min(3,Math.floor(x));u=i+(y?cl((x-i-.42)/.5):cl((x-i-.14)/.72))}
  function tick(t){raf=0;const gap=t-last,dt=cl(gap/1000,0,.05);last=t;w.size();XT=read();const e=1-Math.exp(-dt*9);X+=(XT-X)*e;if(Math.abs(XT-X)<.0006)X=XT;saet();drag+=(dragT-drag)*e;if(!held)dragT*=Math.exp(-dt*1.6);
    spin+=dt*1.5*(u>2.5?2:1);if(t1<0)ur=(ur-dt*V)%6.2832;fl=Math.max(0,fl-dt*3.2);
    const near=root.getBoundingClientRect().top<innerHeight*.45;if(near||t0>0)t0=Math.max(0,t0)+dt;
    if(t1>=0){t1+=dt;if(I&&u<-.7){t1=-1}}else if(I?u>-.3:near)t1=0;
    const live=frame();
    if(gap<200){slow=gap>30?slow+1:Math.max(0,slow-1);if(slow>24&&w.dpr()>1.05){w.dpr(Math.max(1,w.dpr()-.35));slow=0}}
    if(seen&&(live||X!==XT||Math.abs(drag-dragT)>.001||Math.abs(dragT)>.002))ask()}
  let held=false,x0=0,d0=0;cv.addEventListener('pointerdown',e=>{held=true;x0=e.clientX;d0=dragT;cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(held){dragT=cl(d0-(e.clientX-x0)/w.w*3,-1.6,1.6);ask()}});for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>{held=false;ask()});
  tk.forEach((b,j)=>b.addEventListener('click',()=>{folde(false);set=false;fri=performance.now()+2500;const h=root.offsetHeight-fr.offsetHeight;scrollTo({top:scrollY+root.getBoundingClientRect().top+h*(J+(j?A+j:A*.3))/N,behavior:'smooth'})}));
  // the button says that the page must be scrolled, and it also takes the reader one stop further, slowly enough to see the film
  const ned=root.querySelector('.tre-n'),stop=[];if(I){for(let j=0;j<I-1;j++)stop.push(j*G);stop.push((I-1)*G+.2*(G+H))}else stop.push(0);stop.push(J+A*.3,J+A*.97,J+A+1,J+A+2,J+A+3,N);
  let rul=0;const holdt=()=>{cancelAnimationFrame(rul);rul=0};for(const n of['wheel','touchstart','keydown'])addEventListener(n,holdt,{passive:true});
  ned.addEventListener('click',()=>{holdt();const h=(root.offsetHeight-fr.offsetHeight)/N,a=read(),q=stop.find(e=>e>a+.05)??N,top=scrollY+root.getBoundingClientRect().top,y0=scrollY,y1=top+h*q+1,ms=cl((q-a)*1900,900,2800);let t=0;
    const f=n=>{t=t||n;const k=cl((n-t)/ms),e=k<.5?2*k*k:1-(2-2*k)**2/2;scrollTo({top:mix(y0,y1,e),behavior:'instant'});rul=k<1?requestAnimationFrame(f):0};rul=requestAnimationFrame(f)});
  // Once the reader is past the film, the section is folded to one screen with the report, so the way up again is short.
  // When it is out of sight below, it is unfolded and starts over. The page is moved by the same amount, so nothing jumps
  const html=document.documentElement;let pause=0,roer=false,set=false,fri=0;
  function folde(k){if(k===kort||!root.classList.contains('lev'))return;holdt();clearTimeout(pause);const y=scrollY,h=root.offsetHeight,r=root.getBoundingClientRect(),over=r.top<innerHeight;html.style.overflowAnchor='none';kort=k;set=false;root.classList.toggle('foldet',k);
    if(over){ // back in the film already: its picture stays where it is. Otherwise what is below stays where it is
      const mod=k&&r.bottom>fr.offsetHeight?y+r.top:y+root.offsetHeight-h;let n=0;const f=()=>{if(Math.abs(scrollY-mod)>400||!n)scrollTo({top:mod,behavior:'instant'});if(n++<3)requestAnimationFrame(f)};f()}
    else{X=XT=0;saet();t0=t1=-1;spin=0;frame()}
    try{history.replaceState({...history.state,foldet:k},'')}catch(e){}setTimeout(()=>html.style.overflowAnchor='',200)}
  // forbi: the end of the film has left the bottom of the screen. set: it has been so, and the reader is on the way up
  const forbi=()=>{if(kort||performance.now()<fri)return false;const b=root.getBoundingClientRect().bottom;if(b<fr.offsetHeight*.88)return set=true;return set&&b>0&&root.getBoundingClientRect().top<innerHeight*.5};
  const hvil=()=>{clearTimeout(pause);if(forbi())pause=setTimeout(()=>{if(!roer&&forbi())folde(true)},160)};
  if(!STILL){addEventListener('scroll',()=>{if(kort){if(root.getBoundingClientRect().top>innerHeight+20)folde(false)}else hvil()},{passive:true});
    // a finger on the glass stops the momentum, so this is the moment to fold when the reader turns quickly
    addEventListener('touchstart',()=>{if(forbi())folde(true);roer=true},{passive:true});for(const n of['touchend','touchcancel'])addEventListener(n,()=>{roer=false;hvil()},{passive:true});
    addEventListener('wheel',e=>{if(e.deltaY<0&&forbi())folde(true)},{passive:true});hvil()}
  cv.addEventListener('webglcontextlost',()=>root.classList.remove('lev'));
  if(STILL)window.still=(x,a=9,q=.3)=>{s1=q;w.size();t0=9;t1=x>-.3?a:-1;spin=x>2.98?3:0;if(x>2.98)spin=6.2832;u=x;fl=0;flA=true;frame()};
  else{const alt=()=>{w.d=w.cam(K0,safe(1));m.pose({d:1,f:1,e:1,out:1,k:1,neu:1})}; // prepares everything before the first scroll, a part at a time
    w.size();alt();ro.pose(3,1);w.draw();await pust();
    tf.g.visible=ta.visible=true;w.draw();await pust();
    for(const q of st){q.pose(1,0);w.draw();q.pose(0,0);await pust()}
    w.draw({full:true});await pust();
    new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen){last=performance.now();ask()}}).observe(root);addEventListener('scroll',()=>seen&&ask(),{passive:true});addEventListener('resize',()=>seen&&ask());
    X=XT=read();saet();if(u>.3){t1=99}klar=true;frame();root.classList.add('klar')}
}

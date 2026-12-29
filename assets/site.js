(function(){
  var root=document.documentElement, $$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};

  /* The few words this script writes itself, per language */
  var TEKST={
        en:{play:'Play film',pause:'Pause film',copied:'Copied',close:'Close',menu:'Menu',prev:'Previous',next:'Next'},
        da:{play:'Afspil film',pause:'Stop film',copied:'Kopieret',close:'Luk',menu:'Menu',prev:'Forrige',next:'Næste'}
      }, ord=TEKST[root.lang]||TEKST.en,
      /* The other languages lie in their own folder, so the address of assets/ is taken from this script */
      assets=document.currentScript.src.replace(/site\.js.*$/,'');

  /* Phone: the layout in telefon.css */
  var tlf=matchMedia('(max-width: 679px)');

  /* Films. One plays at a time: the one that fills most of the screen. */
  var still=matchMedia('(prefers-reduced-motion: reduce)'),
      saver=!!(navigator.connection&&navigator.connection.saveData),
      paused=still.matches||saver, films=[], ready=false;

  $$('video[data-film]').forEach(function(v){
    var f={v:v,box:v.parentNode,panel:v.closest('.panel'),side:v.closest('.scene[data-side]'),px:0};
    v.muted=true;
    v.addEventListener('playing',function(){v.classList.add('on')});
    films.push(f);
  });
  /* Fetching and starting films is done by film.js. If it did not load, the page still works: stills and films are left out, the menu and the rest run */
  var none=function(){}, FILM=window.FILM||{still:none,play:none,pause:none,after:none};
  function picture(img){FILM.still(img.dataset.still,img)}
  var near='IntersectionObserver' in window&&new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting){near.unobserve(e.target);picture(e.target)}});
  },{rootMargin:'900px 0px'});
  /* The still behind a tab that is not shown is fetched when the tab is chosen */
  $$('img[data-still]').forEach(function(i){
    var s=i.closest('.scene');
    if(s){if(s.classList.contains('paa')||!s.dataset.side)picture(i)}
    else if(near)near.observe(i);
    else picture(i);
  });
  function setPaused(p){
    paused=p;
    root.classList.toggle('paused',p);
    $$('.pause span').forEach(function(s){s.textContent=p?ord.play:ord.pause});
  }
  function sync(){
    var best=null;
    films.forEach(function(f){
      if(f.panel&&!f.panel.classList.contains('open'))return;
      if(f.side&&!f.side.classList.contains('paa'))return;
      if(f.covered)return;
      if(f.px>60&&(!best||f.px>best.px))best=f;
    });
    films.forEach(function(f){
      if(f===best&&!paused&&!document.hidden){
        FILM.play(f.v,f.v.dataset.film,function(){if(!paused){setPaused(true);sync()}});
        /* The film behind the other tab is made ready, so that it starts at once when the tab is chosen */
        if(f.side&&!ready&&!tlf.matches){ready=true;FILM.after(f.v.dataset.film,films.filter(function(o){return o.side&&o!==f}).map(function(o){return [o.v,o.v.dataset.film,o.side.querySelector('img[data-still]')]}))}
      }else FILM.pause(f.v);
    });
  }
  if('IntersectionObserver' in window){
    var steps=[];for(var i=0;i<=20;i++)steps.push(i/20);
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){films.forEach(function(f){
        if((f.panel?f.panel.parentNode:f.box)===e.target)f.px=e.isIntersecting?e.intersectionRect.height:0;
      })});
      sync();
    },{threshold:steps,rootMargin:"-70px 0px 0px 0px"});
    films.forEach(function(f){io.observe(f.panel?f.panel.parentNode:f.box)});
  }
  $$('.pause').forEach(function(b){b.addEventListener('click',function(){setPaused(!paused);sync()})});
  if(still.addEventListener)still.addEventListener('change',function(){setPaused(still.matches);sync()});
  document.addEventListener('visibilitychange',sync);
  setPaused(paused);

  /* The opening has two sides, at sea and on land. A tab shows its list and the film behind it.
     From 681 px only the two tabs are there at first: pointing at one shows its film, a click unfolds its list above it (.valgt),
     and one more click folds it away. Phones show both lists, one after the other, and no tabs. */
  var two=document.querySelector('.tosidet');
  if(two){
    var tabs=$$('[role=tab]',two), box=two.querySelector('.hvor'), first=matchMedia('(min-width: 681px)'), turn=0;
    var chosen=function(){return !first.matches||box.classList.contains('valgt')};
    var tell=function(){tabs.forEach(function(t){t.setAttribute('aria-expanded',chosen()&&t.getAttribute('aria-selected')==='true')})};
    var choose=function(yes){box.classList.toggle('valgt',yes);tell()};
    var side=function(s,focus){
      tabs.forEach(function(t){var on=t.dataset.side===s;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;if(on&&focus)t.focus()});
      $$('[role=tabpanel]',two).forEach(function(x){x.hidden=!tlf.matches&&x.dataset.side!==s});
      tell();
      /* The film on screen stays until the first picture of the other one has come, so the opening is never empty */
      var i=two.querySelector('.scene[data-side="'+s+'"] img[data-still]'), n=++turn;
      var swap=function(){
        if(n!==turn)return;
        turn++;
        $$('.scene',two).forEach(function(x){x.classList.toggle('paa',x.dataset.side===s)});
        sync();
      };
      if(i&&!i.getAttribute('src'))picture(i);
      if(!i||i.naturalWidth||two.querySelector('.scene.paa[data-side="'+s+'"]'))swap();
      else{i.addEventListener('load',swap,{once:true});setTimeout(swap,2500)}
    };
    tabs.forEach(function(t,i){
      t.addEventListener('click',function(){
        var again=first.matches&&box.classList.contains('valgt')&&t.getAttribute('aria-selected')==='true';
        if(!again)side(t.dataset.side);
        choose(!again);
      });
      t.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'&&!chosen())side(t.dataset.side)});
      var klar=function(){var i=two.querySelector('.scene[data-side="'+t.dataset.side+'"] img[data-still]');if(i&&!i.getAttribute('src'))picture(i)};
      t.addEventListener('pointerenter',klar);t.addEventListener('focus',klar);
      t.addEventListener('keydown',function(e){
        if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();side(tabs[(i+1)%tabs.length].dataset.side,true)}
      });
    });
    box.addEventListener('keydown',function(e){
      if(e.key!=='Escape'||!first.matches||!box.classList.contains('valgt'))return;
      choose(false);tabs.forEach(function(t){if(t.tabIndex===0)t.focus()});
    });
    if(first.addEventListener)first.addEventListener('change',tell);
    /* A phone shows both lists under one film (telefon.css) */
    side(!tlf.matches&&/[?&]side=land\b/.test(location.search)?'land':'sea');
    if(tlf.addEventListener)tlf.addEventListener('change',function(){side('sea')});
    if(/[?&]side=/.test(location.search))choose(true);
    /* The first picture of the other side is fetched as soon as the film on screen plays */
    if(!tlf.matches)$$('.scene > video',two).forEach(function(v){v.addEventListener('playing',function(){
      $$('.scene > img[data-still]',two).forEach(function(i){if(!i.getAttribute('src'))picture(i)});
    },{once:true})});
    if(!tlf.matches)$$('.scene[data-side]',two).forEach(rows);
  }

  /* Each row in the two lists has a film of its own, laid over the film of its side (data-k on the row and on the layer).
     With a mouse the film follows the row that is pointed at. Without one the films follow each other, and a line runs under the row. */
  function rows(scene){
    var list=document.getElementById('p-'+scene.dataset.side), lis=$$('li[data-k]',list), layers={}, mouse=matchMedia('(hover: hover)').matches,
        main=films.filter(function(f){return f.side===scene})[0],
        base=main&&main.v.dataset.film, order=[], now=base, held=false, timer, seen=true;
    if(!base||!lis.length)return;
    $$('.lag[data-k]',scene).forEach(function(el){
      var k=el.dataset.k, l=layers[k]={k:k,el:el,img:el.querySelector('img'),v:el.querySelector('video')};
      l.film=k;
      l.v.muted=true;
      l.v.addEventListener('playing',function(){l.v.classList.add('on')});
    });
    lis.forEach(function(li){order=order.concat(li.dataset.k.split(' '))});
    function shown(){return scene.classList.contains('paa')&&seen&&!document.hidden}
    /* The starts of these films are fetched once film n has all come */
    function ready(n,ks){
      FILM.after(n,ks.filter(function(k){return layers[k]&&!layers[k].s}).map(function(k){var l=layers[k];l.s=true;return [l.v,l.film,l.img]}));
    }
    function name(k){return layers[k]?layers[k].film:k}
    function start(l){
      if(!l.s){l.s=true;FILM.still(l.film,l.img)}
      if(!paused&&shown())FILM.play(l.v,l.film,null,function(){return now===l.k});
    }
    function play(){
      Object.keys(layers).forEach(function(k){
        if(k===now&&shown()&&!paused)start(layers[k]);else FILM.pause(layers[k].v);
      });
    }
    function show(k){
      if(k!==base&&!layers[k])return;
      var l=layers[k];
      now=k;
      Object.keys(layers).forEach(function(n){layers[n].el.classList.toggle('vis',n===k)});
      if(l){
        start(l);
      }else if(main.covered){main.covered=false;sync()}
      /* The film that is covered runs on until the fade is over */
      setTimeout(function(){if(now===k){play();if(l&&!main.covered){main.covered=true;sync()}}},held?600:1500);
      if(!mouse&&!paused)lis.forEach(function(li){
        li.classList.remove('nu');
        if(li.dataset.k.split(' ').indexOf(k)>-1){li.style.setProperty('--tid',time(k)+'ms');void li.offsetWidth;li.classList.add('nu')}
      });
    }
    function time(){return 8000}
    /* On a pointed row with two films they take turns. Without a mouse all films of the side do. */
    function next(){
      var li=held&&lis.filter(function(x){return x.dataset.k.split(' ').indexOf(now)>-1})[0], r=held?(li?li.dataset.k.split(' '):[]):mouse?[]:order;
      return r.length>1?r[(r.indexOf(now)+1)%r.length]:null;
    }
    function run(){
      clearTimeout(timer);
      var n=next();
      if(!n||paused)return;
      /* The start of the next film is fetched while this one plays */
      if(!mouse&&shown())ready(name(now),[n]);
      timer=setTimeout(function(){if(shown()){if(!held)scene.classList.remove('pegt');show(n)}run()},time(now));
    }
    lis.forEach(function(li){
      var hold=function(){
        var k=li.dataset.k.split(' ');
        if(held&&k.indexOf(now)>-1)return;
        held=true;scene.classList.add('pegt');show(k[0]);run();
      };
      if(mouse)li.addEventListener('pointerenter',hold);
      li.addEventListener('focusin',function(e){if(e.target.matches(':focus-visible'))hold()});
    });
    function let_go(){if(!held)return;held=false;if(mouse)show(base);run()}
    if(mouse)list.addEventListener('pointerleave',let_go);
    list.addEventListener('focusout',function(e){if(!list.contains(e.relatedTarget))let_go()});
    var on=scene.classList.contains('paa');
    new MutationObserver(function(){
      if(scene.classList.contains('paa')===on)return;
      on=!on;
      if(on)begin();
      if(mouse&&!held&&now!==base)show(base);
      else if(on&&!mouse){show(now);run()}
      play();
    }).observe(scene,{attributes:true,attributeFilter:['class']});
    document.addEventListener('visibilitychange',play);
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){var s=es[es.length-1].intersectionRatio>.3;if(s!==seen){seen=s;play()}},{threshold:[0,.3,.6]}).observe(scene);
    /* With a mouse the first moments of every film of the side are made ready, once the film on screen has all come */
    var begun=false;
    function begin(){if(!begun&&mouse){begun=true;ready(base,Object.keys(layers))}}
    if(scene.classList.contains('paa')){begin();if(!mouse){show(base);run()}}
  }

  /* Panels. One is always open. */
  var row=document.querySelector('.panels'), panels=$$('.panel'), wait;
  function open(p){
    clearTimeout(wait);
    if(p.classList.contains('open'))return;
    row.classList.add('moved');
    panels.forEach(function(q){
      q.classList.toggle('open',q===p);
      q.querySelector('.name').setAttribute('aria-expanded',q===p);
    });
    sync();
  }
  /* A panel opens only when the mouse itself is moved and rests on it. Scrolling past changes nothing. */
  var x=null, y=null, moved=0, scrolled=0, target=null, touch=false;
  function rest(){clearTimeout(wait);target=null}
  if(row){
    addEventListener('scroll',function(){scrolled=Date.now();moved=0;row.classList.remove('aim');rest()},{passive:true});
    document.addEventListener('pointerdown',function(e){touch=e.pointerType!=='mouse'},true);
    document.addEventListener('pointermove',function(e){
      if(e.pointerType!=='mouse')return;
      if(x!==null&&Date.now()-scrolled>250)moved+=Math.abs(e.screenX-x)+Math.abs(e.screenY-y);
      x=e.screenX;y=e.screenY;
      var p=e.target.closest&&e.target.closest('.panel');
      if(!p||e.target.closest('.pause')){rest();return}
      if(moved<30)return;
      row.classList.add('aim');
      if(p!==target){rest();target=p;wait=setTimeout(function(){open(p)},120)}
    });
    row.addEventListener('pointerleave',rest);
  }
  panels.forEach(function(p){
    var b=p.querySelector('.name'), wasOpen=false;
    b.addEventListener('pointerdown',function(){wasOpen=p.classList.contains('open')});
    b.addEventListener('click',function(e){
      /* A mouse click goes to the page. A tap opens a closed panel first. */
      if(e.detail===0?p.classList.contains('open'):(!touch||wasOpen))location.href=p.querySelector('.more').href;
      else open(p);
    });
    b.addEventListener('focus',function(){if(b.matches(':focus-visible'))open(p)});
  });

  /* Empty places for client logos and cases are shown only on the address with ?draft */
  if(/[?&]draft\b/.test(location.search)){
    $$('[data-draft]').forEach(function(e){e.hidden=false});
    $$('a[href]').forEach(function(l){var h=l.getAttribute('href');if(/^(\.\.\/)?([a-z]{2}\/)?[\w-]+\.html/.test(h))l.setAttribute('href',h.replace('.html','.html?draft'))});
  }

  /* A way round the mail program: copy the address */
  $$('.kopi').forEach(function(b){
    b.addEventListener('click',function(){
      var text='info@nordic-marine.dk', ok=b.parentNode.querySelector('.kopi-ok');
      function done(){ok.textContent=ord.copied;setTimeout(function(){ok.textContent=''},4000)}
      function old(){
        var a=document.createElement('textarea');a.value=text;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();
        try{if(document.execCommand('copy'))done()}catch(e){}
        document.body.removeChild(a);
      }
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(done,old);else old();
    });
  });

  /* The email on For insurers is filled in once, when it comes into view */
  $$('.post').forEach(function(p){
    if(!('IntersectionObserver' in window)||still.matches)return;
    var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){o.disconnect();p.classList.add('ny')}},{threshold:.5});
    o.observe(p);
  });

  /* The drawings with four parts: a list of the parts, and the text and photo of the chosen one. The drawing itself does not react.
     Built from the plain list in the page, which is what is shown without JavaScript */
  $$('.tegn:not(.hele)').forEach(function(t,nr){
    var ul=t.querySelector('.tegnf'), h=t.querySelector('h2'), kn=document.createElement('div'), fe=document.createElement('div'), knapper=[];
    kn.className='knapper';kn.setAttribute('role','tablist');kn.setAttribute('aria-labelledby',h.id);fe.className='delfelt';
    function vis(d){
      t.setAttribute('data-on',d);
      $$('[data-d]',t).forEach(function(e){e.classList.toggle('on',e.getAttribute('data-d')===d)});
      knapper.forEach(function(k){var on=k.getAttribute('data-d')===d;k.setAttribute(tlf.matches?'aria-expanded':'aria-selected',on);k.tabIndex=on||tlf.matches?0:-1});
      if(!d)t.removeAttribute('data-on');
    }
    /* Computer: tabs, one part always shown. Phone: rows that open and close, all closed from the start */
    function form(){
      var f=tlf.matches;
      if(f)kn.removeAttribute('role');else kn.setAttribute('role','tablist');
      knapper.forEach(function(k){
        k.removeAttribute(f?'aria-selected':'aria-expanded');
        if(f)k.removeAttribute('role');else k.setAttribute('role','tab');
        var p=document.getElementById(k.id+'-f');if(p)p.setAttribute('role',f?'group':'tabpanel');
      });
      vis(f?'':'A');
    }
    $$('li',ul).forEach(function(li){
      var d=li.getAttribute('data-d'), k=document.createElement('button'), p=document.createElement('div'), tx=document.createElement('div'), id='del-'+nr+'-'+d;
      k.type='button';k.id=id;k.setAttribute('role','tab');k.setAttribute('aria-controls',id+'-f');k.setAttribute('data-d',d);
      k.appendChild(li.querySelector('i'));k.appendChild(li.querySelector('b'));
      p.id=id+'-f';p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',id);p.setAttribute('data-d',d);
      p.appendChild(tx);
      [].slice.call(li.children).forEach(function(e){(e.tagName==='FIGURE'?p:tx).appendChild(e)});
      k.addEventListener('click',function(){
        /* Phone: the row stays under the finger, also when an open row above it closes */
        var y=k.getBoundingClientRect().top;
        vis(tlf.matches&&t.getAttribute('data-on')===d?'':d);
        if(tlf.matches)scrollBy({top:k.getBoundingClientRect().top-y,behavior:'instant'});
      });
      kn.appendChild(k);fe.appendChild(p);knapper.push(k);
    });
    kn.addEventListener('keydown',function(e){
      var n=tlf.matches?0:/^Arrow(Right|Down)$/.test(e.key)?1:/^Arrow(Left|Up)$/.test(e.key)?-1:0, i=knapper.indexOf(document.activeElement);
      if(!n||i<0)return;
      e.preventDefault();var x=knapper[(i+n+knapper.length)%knapper.length];x.focus();x.click();
    });
    /* Phone: a tap on a red letter under the drawing does the same as a tap on its row. The rest of the drawing does not react, and it stays where it is */
    t.querySelector('.rul').addEventListener('click',function(e){
      if(!tlf.matches)return;
      var best=null, afst=26;
      $$('.mark[data-d]',t).forEach(function(m){
        var r=m.querySelector('rect').getBoundingClientRect(), x=Math.abs(e.clientX-r.left-r.width/2), y=Math.abs(e.clientY-r.top-r.height/2);
        if(x<afst&&y<26){afst=x;best=m.getAttribute('data-d')}
      });
      if(best)vis(t.getAttribute('data-on')===best?'':best);
    });
    ul.parentNode.insertBefore(kn,ul);ul.parentNode.insertBefore(fe,ul);ul.remove();
    t.classList.add('deles');form();if(tlf.addEventListener)tlf.addEventListener('change',form);
  });

  /* Phone: long rows show their heading, and a tap opens the text. On a computer the rows are plain text again */
  var foldes=$$('.tegn~.luft .rows:not(.aaben)>div,.ydl .rows>div,.svar>div:nth-child(odd)').filter(function(d){return !d.querySelector('dt a, details')});
  function folder(){
    foldes.forEach(function(d,i){
      var dt=d.querySelector('dt'), dd=d.querySelector('dd'), k=dt.querySelector('.fold');
      if(tlf.matches&&!k){
        k=document.createElement('button');k.type='button';k.className='fold';
        while(dt.firstChild)k.appendChild(dt.firstChild);
        dt.appendChild(k);dd.id=dd.id||'fold-'+i;k.setAttribute('aria-controls',dd.id);k.setAttribute('aria-expanded',false);dd.classList.add('lukket');
        k.addEventListener('click',function(){var on=dd.classList.toggle('lukket');k.setAttribute('aria-expanded',!on)});
      }else if(!tlf.matches&&k){
        while(k.firstChild)dt.appendChild(k.firstChild);
        k.remove();dd.classList.remove('lukket');
      }
    });
  }
  if(foldes.length){folder();if(tlf.addEventListener)tlf.addEventListener('change',folder)}

  /* Phone: when the headline has scrolled away, the name of the page stands beside the bow of the logo */
  (function(){
    var h=document.querySelector('main h1'), n=document.querySelector('.sidenavn');
    if(!h||!n||!('IntersectionObserver' in window))return;
    new IntersectionObserver(function(e){
      document.documentElement.classList.toggle('forbi',!e[0].isIntersecting&&e[0].boundingClientRect.top<60);
    },{rootMargin:'-56px 0px 0px'}).observe(h);
  })();

  /* Phone: arrows beside the heading for the row of photos that is swiped */
  $$('.sagr').forEach(function(ul){
    var d=document.createElement('div');d.className='pil kun-tlf';
    [['\u2190',ord.prev,-1],['\u2192',ord.next,1]].forEach(function(x){
      var b=document.createElement('button');b.type='button';b.textContent=x[0];b.setAttribute('aria-label',x[1]);
      b.addEventListener('click',function(){ul.scrollBy({left:x[2]*(ul.firstElementChild.offsetWidth+12),behavior:still.matches?'auto':'smooth'})});
      d.appendChild(b);
    });
    /* An arrow with nothing more to show is faded */
    function ende(){
      d.firstChild.setAttribute('aria-disabled',ul.scrollLeft<4);
      d.lastChild.setAttribute('aria-disabled',ul.scrollLeft>ul.scrollWidth-ul.clientWidth-4);
    }
    ul.addEventListener('scroll',ende,{passive:true});addEventListener('resize',ende);ende();
    ul.parentNode.insertBefore(d,ul);
  });

  /* The ship with twenty numbers on Services: the text under the drawing draws up its part in red, by pointer, keyboard or tap */
  /* Services on a computer: the photo follows the area you point at. The other nine are fetched when the lists are reached */
  $$('.skift').forEach(function(s){
    var f=s.querySelector('img'),l=$$('.omraader a[data-foto]'),bil={},o=s.closest('.omraader');
    bil[l[0].dataset.foto]=f;
    function hent(){
      if(!s.offsetWidth)return;
      l.forEach(function(a){
        var n=a.dataset.foto,i;if(bil[n])return;
        i=new Image();i.alt='';i.src=f.src.replace(l[0].dataset.foto+'.jpg',n+'.jpg');bil[n]=i;s.appendChild(i);
      });
    }
    function vis(e){
      var a=e.target.closest('a[data-foto]'),i;if(!a)return;
      hent();i=bil[a.dataset.foto];if(!i)return;s.dataset.nu=a.dataset.foto;
      function klar(){if(s.dataset.nu===a.dataset.foto)Object.keys(bil).forEach(function(n){bil[n].classList.toggle('on',bil[n]===i)})}
      if(i.complete||!i.decode)klar();else i.decode().then(klar,function(){});
    }
    o.addEventListener('pointerenter',hent);o.addEventListener('pointerover',vis);o.addEventListener('focusin',vis);
  });
  $$('.tegn.hele').forEach(function(t){
    var w=t.querySelector('.wrap'), dele=$$('[data-d]',t);
    /* Phone and tablet: the drawing and a field with the chosen part stay in view, and the list under them never moves */
    var smal=matchMedia('(max-width:1000px)'), fast=document.createElement('div'), felt=document.createElement('div'), rul=t.querySelector('.rul');
    fast.className='fast';felt.className='valgt-del';felt.setAttribute('aria-live','polite');
    rul.parentNode.insertBefore(fast,rul);fast.appendChild(rul);fast.appendChild(felt);
    function udfyld(d){
      felt.textContent='';
      var li=t.querySelector('li[data-d="'+d+'"]'), f=li.querySelector('figure'), tx=document.createElement('p');
      tx.appendChild(li.querySelector('b').cloneNode(true));
      felt.appendChild(li.querySelector('i').cloneNode(true));felt.appendChild(tx);
      if(f){
        var s=document.createElement('span'), im=f.querySelector('img').cloneNode();
        s.textContent=f.querySelector('figcaption').textContent;tx.appendChild(s);im.loading='eager';im.sizes='150px';felt.appendChild(im);
      }
    }
    function form(){clearTimeout(slip);y0=null;t.classList.remove('finger');if(smal.matches){vis('4');udfyld('4')}else vis('')}
    function vis(d){
      if(d)t.setAttribute('data-on',d);else t.removeAttribute('data-on');
      dele.forEach(function(e){e.classList.toggle('on',e.getAttribute('data-d')===d)});
      if(!d||smal.matches)return;
      var o=w.getBoundingClientRect(), r=t.querySelector('.mark[data-d="'+d+'"] rect').getBoundingClientRect();
      /* a photo of the part lies over the quiet side of the drawing */
      var fo=t.querySelector('li[data-d="'+d+'"] figure');
      if(fo&&matchMedia('(min-width:1001px)').matches){var sk=t.querySelector('.skib').getBoundingClientRect();fo.style.top=(sk.top-o.top)+'px';var plads=r.top-sk.top,bw=Math.round((plads-54)*1.25);fo.style.width=bw+'px';
        /* a caption on two lines must not reach down over the numbers */
        for(var k=0;k<5&&bw>120&&fo.offsetHeight>plads-12;k++){bw=Math.round(bw*.92);fo.style.width=bw+'px'}}else if(fo)fo.style.width='';
    }
    /* touch has no "away": the marking lets go by itself after a few seconds, or when the page is scrolled on */
    var finger=false, slip=0, y0=null;
    function fri(){clearTimeout(slip);y0=null;vis('')}
    function tryk(d){
      t.classList.add('finger');vis(d);clearTimeout(slip);y0=null;
      slip=setTimeout(fri,matchMedia('(min-width:1001px)').matches?6000:4000);
      setTimeout(function(){if(t.hasAttribute('data-on'))y0=scrollY},700);
    }
    addEventListener('scroll',function(){if(y0!==null&&Math.abs(scrollY-y0)>60)fri()},{passive:true});
    document.addEventListener('keydown',function(){finger=false});
    $$('li[data-d]',t).forEach(function(e){
      var d=e.getAttribute('data-d'), foto=e.querySelector('figure');
      if(foto||d!=='alt'&&smal.matches)e.tabIndex=0;
      e.addEventListener('pointerenter',function(ev){if(ev.pointerType!=='touch'&&!smal.matches){t.classList.remove('finger');vis(d)}});
      e.addEventListener('pointerleave',function(ev){if(ev.pointerType!=='touch'&&!smal.matches)vis('')});
      e.addEventListener('pointerdown',function(ev){finger=ev.pointerType==='touch'});
      e.addEventListener('focusin',function(){if(!finger&&!smal.matches){t.classList.remove('finger');vis(d)}});e.addEventListener('focusout',function(){if(!finger&&!smal.matches)vis('')});
      e.addEventListener('click',function(ev){
        if(ev.target.closest('a'))return;
        if(!smal.matches){if(finger)tryk(d);return}
        if(d==='alt')return;
        vis(d);udfyld(d);
      });
      e.addEventListener('keydown',function(ev){if(smal.matches&&(ev.key==='Enter'||ev.key===' ')&&ev.target===e){ev.preventDefault();e.click()}});
    });
    form();if(smal.addEventListener)smal.addEventListener('change',form);
  });

  /* Front page: the header is see-through over the film and turns solid when the page is scrolled */
  if(document.documentElement.hasAttribute('data-start')){
    var nede=function(){document.documentElement.classList.toggle('nede',scrollY>40)};
    nede();addEventListener('scroll',nede,{passive:true});
  }

  /* Phone menu */
  var top=document.querySelector('.top'), menu=document.querySelector('.menu');
  function show(on){top.classList.toggle('show',on);menu.setAttribute('aria-expanded',on);menu.textContent=on?ord.close:ord.menu}
  menu.addEventListener('click',function(){show(!top.classList.contains('show'))});
  $$('nav a',top).forEach(function(a){a.addEventListener('click',function(e){if(!e.defaultPrevented)show(false)})});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&top.classList.contains('show')){show(false);menu.focus()}});
  document.addEventListener('click',function(e){if(!top.contains(e.target))show(false)});

  /* Pages under a menu item: the arrow opens and closes the list */
  $$('.und',top).forEach(function(u){
    var k=u.querySelector('.und-k'), side=u.querySelector(':scope>a'), smal=matchMedia('(max-width:900px)');
    function set(on){u.classList.toggle('aaben',on);k.setAttribute('aria-expanded',on);rolle()}
    /* Phone menu: the word opens the list, the same as the arrow. The page itself is in the list, "All services" */
    function rolle(){
      if(!side)return;
      if(smal.matches){side.setAttribute('role','button');side.setAttribute('aria-expanded',u.classList.contains('aaben'));k.tabIndex=-1;k.setAttribute('aria-hidden',true)}
      else{side.removeAttribute('role');side.removeAttribute('aria-expanded');k.removeAttribute('tabindex');k.removeAttribute('aria-hidden')}
    }
    if(side){
      u.addEventListener('click',function(e){if(smal.matches&&side.contains(e.target)){e.preventDefault();k.click()}},true);
      if(smal.addEventListener)smal.addEventListener('change',rolle);
      rolle();
    }
    k.addEventListener('click',function(){
      var on=!u.classList.contains('aaben');
      $$('.und.aaben',top).forEach(function(x){x.classList.toggle('aaben',false);$$('[aria-expanded]',x).forEach(function(y){y.setAttribute('aria-expanded','false')})});
      set(on);
    });
    u.addEventListener('keydown',function(e){if(e.key==='Escape'&&u.classList.contains('aaben')){e.stopPropagation();set(false);(side&&smal.matches?side:k).focus()}});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')set(false)});
    document.addEventListener('click',function(e){if(!u.contains(e.target))set(false)});
    /* computer: a list opened by click does not stay open when the mouse or the focus leaves it, or when the page is scrolled */
    var bred=matchMedia('(min-width:901px)'), ya=0;
    k.addEventListener('click',function(){ya=scrollY});
    u.addEventListener('mouseleave',function(){if(bred.matches)set(false)});
    u.addEventListener('focusout',function(e){if(bred.matches&&e.relatedTarget&&!u.contains(e.relatedTarget))set(false)});
    addEventListener('scroll',function(){if(bred.matches&&u.classList.contains('aaben')&&Math.abs(scrollY-ya)>40)set(false)},{passive:true});
  });

  /* Language list: closes on Escape, on a click outside and when the focus leaves it */
  $$('.sprogv',top).forEach(function(d){
    document.addEventListener('click',function(e){if(!d.contains(e.target))d.open=false});
    d.addEventListener('focusout',function(e){if(e.relatedTarget&&!d.contains(e.relatedTarget))d.open=false});
    document.addEventListener('keydown',function(e){
      if(e.key!=='Escape'||!d.open)return;
      var inde=d.contains(document.activeElement);
      d.open=false;
      if(inde)d.querySelector('summary').focus();
    });
  });

  /* Low pc screens: the drawing gives way so the heading, the drawing and its texts are seen together */
  function tegnPlads(){
    var hd=document.querySelector('.top');
    $$('.tegn').forEach(function(t){
      var s=t.querySelector('.rul .skib'),h=t.querySelector('h2'),f=t.querySelector('.delfelt>.on>div')||t.querySelector('.tegnf');
      if(!s||!h||!f)return;
      s.style.maxHeight='';
      if(innerWidth<1001)return;
      var nu=s.getBoundingClientRect().height,
          rest=f.getBoundingClientRect().bottom-h.getBoundingClientRect().top-nu,
          plads=innerHeight-(hd?hd.offsetHeight:0)-rest-10;
      if(plads<nu)s.style.maxHeight=Math.max(236,Math.floor(plads))+'px';
    });
  }
  if(document.querySelector('.tegn')){
    tegnPlads();addEventListener('resize',tegnPlads);addEventListener('load',tegnPlads);
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(tegnPlads);
  }
})();

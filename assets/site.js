(function(){
  var root=document.documentElement, $$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};

  /* The few words this script writes itself, per language */
  var TEKST={
        en:{play:'Play film',pause:'Pause film',copied:'Copied',close:'Close',menu:'Menu'},
        da:{play:'Afspil film',pause:'Stop film',copied:'Kopieret',close:'Luk',menu:'Menu'}
      }, ord=TEKST[root.lang]||TEKST.en,
      /* The other languages lie in their own folder, so the address of assets/ is taken from this script */
      assets=document.currentScript.src.replace(/site\.js.*$/,'');

  /* Films. One plays at a time: the one that fills most of the screen. */
  var small=matchMedia('(max-width: 760px)').matches,
      still=matchMedia('(prefers-reduced-motion: reduce)'),
      saver=!!(navigator.connection&&navigator.connection.saveData),
      paused=still.matches||saver, films=[];

  $$('video[data-film]').forEach(function(v){
    var f={v:v,box:v.parentNode,panel:v.closest('.panel'),side:v.closest('.scene[data-side]'),px:0};
    v.muted=true;
    v.addEventListener('playing',function(){v.classList.add('on')});
    films.push(f);
  });
  /* Films and stills lie together in one file per screen size. Each part is fetched when it is needed. */
  /* If film.js did not load, the page still works: stills and films are left out, the menu and the rest run */
  var FILM=window.FILM||{pos:{large:{},small:{}},still:{}}, size=small?'small':'large', parts={};
  function part(name,type){
    if(!parts[name]){
      var p=FILM.pos[size][name];
      if(!p)return Promise.reject(new Error('no film data'));
      parts[name]=fetch(assets+'film/'+size+'.bin?v=3',{headers:{Range:'bytes='+p[0]+'-'+(p[1]-1)}}).then(function(r){
        if(!r.ok)throw new Error(r.status);
        return r.arrayBuffer().then(function(b){return r.status===206?b:b.slice(p[0],p[1])});
      }).then(function(b){return URL.createObjectURL(new Blob([b],{type:type}))});
      parts[name].catch(function(){delete parts[name]});
    }
    return parts[name];
  }
  function load(f){
    if(f.asked)return;
    f.asked=true;
    part(f.v.dataset.film,'video/mp4').then(function(u){f.v.src=u;sync()},function(){f.asked=false});
  }
  function picture(img){
    var n=img.dataset.still;
    if(FILM.still[n])img.src=FILM.still[n];
    else part('s-'+n,'image/webp').then(function(u){img.src=u},function(){});
  }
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
      if(f.px>60&&(!best||f.px>best.px))best=f;
    });
    films.forEach(function(f){
      if(f===best&&!paused&&!document.hidden){
        load(f);
        if(!f.v.getAttribute('src'))return;
        var p=f.v.play();
        if(p)p.catch(function(e){if(e.name==='NotAllowedError'&&!paused){setPaused(true);sync()}});
      }else if(!f.v.paused)f.v.pause();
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

  /* The opening has two sides, at sea and on land. A tab shows its list and the film behind it. */
  var two=document.querySelector('.tosidet');
  if(two){
    var tabs=$$('[role=tab]',two);
    var side=function(s,focus){
      tabs.forEach(function(t){var on=t.dataset.side===s;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;if(on&&focus)t.focus()});
      $$('[role=tabpanel]',two).forEach(function(x){x.hidden=x.dataset.side!==s});
      $$('.scene',two).forEach(function(x){
        var on=x.dataset.side===s, i=x.querySelector('img[data-still]');
        x.classList.toggle('paa',on);
        if(on&&i&&!i.getAttribute('src'))picture(i);
      });
      sync();
    };
    tabs.forEach(function(t,i){
      t.addEventListener('click',function(){side(t.dataset.side)});
      var klar=function(){var i=two.querySelector('.scene[data-side="'+t.dataset.side+'"] img[data-still]');if(i&&!i.getAttribute('src'))picture(i)};
      t.addEventListener('pointerenter',klar);t.addEventListener('focus',klar);
      t.addEventListener('keydown',function(e){
        if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();side(tabs[(i+1)%tabs.length].dataset.side,true)}
      });
    });
    side(/[?&]side=land\b/.test(location.search)?'land':'sea');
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

  /* The drawings: the text under a drawing draws up its part in red, by pointer, keyboard or tap. The drawing itself does not react */
  $$('.tegn').forEach(function(t){
    var w=t.querySelector('.wrap'), dele=$$('[data-d]',t), ns='http://www.w3.org/2000/svg',
        leder=document.createElementNS(ns,'svg'), streg=document.createElementNS(ns,'path');
    leder.setAttribute('class','leder');leder.setAttribute('aria-hidden','true');streg.setAttribute('pathLength','1');
    leder.appendChild(streg);w.appendChild(leder);
    function vis(d){
      if(d)t.setAttribute('data-on',d);else t.removeAttribute('data-on');
      dele.forEach(function(e){e.classList.toggle('on',e.getAttribute('data-d')===d)});
      leder.classList.remove('on');
      if(!d)return;
      /* the line runs over the text and up to the letter in the drawing */
      var o=w.getBoundingClientRect(), r=t.querySelector('.mark[data-d="'+d+'"] rect').getBoundingClientRect(),
          c=t.querySelector('li[data-d="'+d+'"]').getBoundingClientRect(), x=r.left+r.width/2-o.left, y=c.top-o.top-13;
      streg.setAttribute('d','M'+Math.min(c.left-o.left,x)+' '+y+'H'+Math.max(c.right-o.left,x)+'M'+x+' '+y+'V'+(r.bottom-o.top));
      streg.getBoundingClientRect();leder.classList.add('on');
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
      if(foto)e.tabIndex=0;
      e.addEventListener('pointerenter',function(ev){if(ev.pointerType!=='touch'){t.classList.remove('finger');vis(d)}});
      e.addEventListener('pointerleave',function(ev){if(ev.pointerType!=='touch')vis('')});
      e.addEventListener('pointerdown',function(ev){finger=ev.pointerType==='touch'});
      e.addEventListener('focusin',function(){if(!finger){t.classList.remove('finger');vis(d)}});e.addEventListener('focusout',function(){if(!finger)vis('')});
      e.addEventListener('click',function(ev){
        if(!finger||ev.target.closest('a'))return;
        if(foto)e.classList.toggle('aaben');
        /* phone: the drawing is brought back into view before the part is drawn up */
        var b=t.querySelector('.skib').getBoundingClientRect(), over=document.querySelector('.top').getBoundingClientRect().bottom+12, vent=!foto&&b.top<over;
        if(vent){fri();scrollBy({top:b.top-over,behavior:still.matches?'auto':'smooth'})}
        setTimeout(function(){tryk(d)},vent&&!still.matches?450:0);
        /* phone: the text under a wide drawing brings its part into view */
        var rul=t.querySelector('.rul'), m=t.querySelector('.mark[data-d="'+d+'"]');
        if(rul&&m){var r=rul.getBoundingClientRect(), k=m.getBoundingClientRect();
          rul.scrollTo({left:rul.scrollLeft+k.left+k.width/2-r.left-r.width/2,behavior:still.matches?'auto':'smooth'})}
      });
    });
  });

  /* A drawing wider than the phone can be reached with Tab and moved with the arrow keys. Not on a computer, where it all fits */
  var ruller=$$('.rul');
  function naa(){ruller.forEach(function(r){
    var bred=r.scrollWidth>r.clientWidth+1, h=r.closest('[aria-labelledby]');
    if(!bred){r.removeAttribute('tabindex');r.removeAttribute('role');r.removeAttribute('aria-labelledby');return}
    r.tabIndex=0;r.setAttribute('role','group');if(h)r.setAttribute('aria-labelledby',h.getAttribute('aria-labelledby'));
  })}
  naa();addEventListener('resize',naa);

  /* Front page: the header is see-through over the film and turns solid when the page is scrolled */
  if(document.documentElement.hasAttribute('data-start')){
    var nede=function(){document.documentElement.classList.toggle('nede',scrollY>40)};
    nede();addEventListener('scroll',nede,{passive:true});
  }

  /* Phone menu */
  var top=document.querySelector('.top'), menu=document.querySelector('.menu');
  function show(on){top.classList.toggle('show',on);menu.setAttribute('aria-expanded',on);menu.textContent=on?ord.close:ord.menu}
  menu.addEventListener('click',function(){show(!top.classList.contains('show'))});
  $$('nav a',top).forEach(function(a){a.addEventListener('click',function(){show(false)})});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&top.classList.contains('show')){show(false);menu.focus()}});
  document.addEventListener('click',function(e){if(!top.contains(e.target))show(false)});

  /* Pages under a menu item: the arrow opens and closes the list */
  $$('.und',top).forEach(function(u){
    var k=u.querySelector('.und-k');
    function set(on){u.classList.toggle('aaben',on);k.setAttribute('aria-expanded',on)}
    k.addEventListener('click',function(){
      var on=!u.classList.contains('aaben');
      $$('.und.aaben',top).forEach(function(x){x.classList.toggle('aaben',false);x.querySelector('.und-k').setAttribute('aria-expanded','false')});
      set(on);
    });
    u.addEventListener('keydown',function(e){if(e.key==='Escape'&&u.classList.contains('aaben')){e.stopPropagation();set(false);k.focus()}});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')set(false)});
    document.addEventListener('click',function(e){if(!u.contains(e.target))set(false)});
    /* computer: a list opened by click does not stay open when the mouse or the focus leaves it, or when the page is scrolled */
    var bred=matchMedia('(min-width:901px)'), ya=0;
    k.addEventListener('click',function(){ya=scrollY});
    u.addEventListener('mouseleave',function(){if(bred.matches)set(false)});
    u.addEventListener('focusout',function(e){if(bred.matches&&e.relatedTarget&&!u.contains(e.relatedTarget))set(false)});
    addEventListener('scroll',function(){if(bred.matches&&u.classList.contains('aaben')&&Math.abs(scrollY-ya)>40)set(false)},{passive:true});
  });

  /* Low pc screens: the drawing gives way so the heading, the drawing and its texts are seen together */
  function tegnPlads(){
    var hd=document.querySelector('.top');
    $$('.tegn').forEach(function(t){
      var s=t.querySelector('.rul .skib'),h=t.querySelector('h2'),f=t.querySelector('.tegnf');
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

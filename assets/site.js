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

  /* Two openings to choose between: 3 is the film in full screen (standard), 1 has the film to the right (?start=1) */
  var nr=root.getAttribute('data-start'), film=['dock','windsea','fjord','bow'][nr-1], scene=document.querySelector('.scene');
  if(scene){scene.querySelector('video').dataset.film=film;scene.querySelector('img').dataset.still=film}
  if(scene&&/[?&]start=/.test(location.search)){
    var bar=document.createElement('nav');bar.className='valg';bar.setAttribute('aria-label','Opening');bar.innerHTML='Opening ';
    [3,1].forEach(function(n){var l=document.createElement('a');l.textContent=n==3?'Full film':'Film to the right';l.href='?start='+n+(/[?&]draft\b/.test(location.search)?'&draft':'');if(n==nr)l.setAttribute('aria-current','true');bar.appendChild(l)});
    document.body.appendChild(bar);
  }

  $$('video[data-film]').forEach(function(v){
    var f={v:v,box:v.parentNode,panel:v.closest('.panel'),px:0};
    v.muted=true;
    v.addEventListener('playing',function(){v.classList.add('on')});
    films.push(f);
  });
  /* Films and stills lie together in one file per screen size. Each part is fetched when it is needed. */
  var size=small?'small':'large', parts={};
  function part(name,type){
    if(!parts[name]){
      var p=FILM.pos[size][name];
      parts[name]=fetch(assets+'film/'+size+'.bin?v=2',{headers:{Range:'bytes='+p[0]+'-'+(p[1]-1)}}).then(function(r){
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
  $$('img[data-still]').forEach(function(i){if(!near||i.closest('.scene'))picture(i);else near.observe(i)});
  function setPaused(p){
    paused=p;
    root.classList.toggle('paused',p);
    $$('.pause span').forEach(function(s){s.textContent=p?ord.play:ord.pause});
  }
  function sync(){
    var best=null;
    films.forEach(function(f){
      if(f.panel&&!f.panel.classList.contains('open'))return;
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
      if(p!==target){rest();target=p;wait=setTimeout(function(){open(p)},200)}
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

  /* Clients roll slowly. The list is repeated so the band never runs empty. */
  $$('.rul').forEach(function(r){
    var ul=r.querySelector('ul'), w=ul.scrollWidth;
    if(!w||still.matches)return;
    for(var n=Math.ceil(r.clientWidth/w);n>0;n--){var k=ul.cloneNode(true);k.setAttribute('aria-hidden','true');r.appendChild(k)}
    r.style.setProperty('--tid',Math.round(w/32)+'s');
    r.classList.add('kan');
  });

  /* A way round the mail program: copy the address and the checklist */
  $$('.kopi').forEach(function(b){
    b.addEventListener('click',function(){
      var l=b.closest('section').querySelector('a[href^="mailto:"][href*="body="]'), t={}, ok=b.parentNode.querySelector('.kopi-ok');
      l.getAttribute('href').split('?')[1].split('&').forEach(function(p){var i=p.indexOf('=');t[p.slice(0,i)]=decodeURIComponent(p.slice(i+1))});
      var text='info@nordic-marine.dk\n\n'+t.subject+'\n\n'+t.body.replace(/\r\n/g,'\n')+'\n';
      function done(){ok.textContent=ord.copied;setTimeout(function(){ok.textContent=''},4000)}
      function old(){
        var a=document.createElement('textarea');a.value=text;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();
        try{if(document.execCommand('copy'))done()}catch(e){}
        document.body.removeChild(a);
      }
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(done,old);else old();
    });
  });

  /* VALG: five whole headers (24-hour line and language choice), shown only on the address with ?top=1 to 5 */
  var valg=/[?&]top=([1-5])/.exec(location.search), tlf=document.querySelector('.top .tel'), spr=document.querySelector('.top nav .sprog');
  if(valg&&tlf){
    var nr5=valg[1], NUM='+45 20 27 70 63', navne=['Globe and quiet frame','EN / DA and red box','DA key and two lines','EN DA boxes, no number','Strip above'],
        her=(root.lang||'en').slice(0,2).toUpperCase(), der=spr?(spr.getAttribute('hreflang')||'da').toUpperCase():'DA', dernavn=spr?spr.textContent:'';
    root.setAttribute('data-top',nr5);
    tlf.innerHTML={
      1:'<span class="l"><small>24-hour line</small>'+NUM+'</span><span class="s">Call 24h</span>',
      2:'<span class="l"><small>Call 24/7</small>'+NUM+'</span><span class="s">Call 24/7</span>',
      3:'<span class="l"><small>Urgent damage? Call 24/7</small><b>'+NUM+'</b></span><span class="s"><small>Urgent?</small><b>Call 24/7</b></span>',
      4:'<span class="l"><i class="prik"></i><span class="a"><span class="x">Urgent damage? </span>Call 24/7</span><span class="b">'+NUM+'</span></span><span class="s"><i class="prik"></i>Urgent?</span>',
      5:''}[nr5];
    if(spr&&matchMedia('(min-width:901px)').matches){
      if(nr5=='2')spr.innerHTML='<b>'+her+'</b><i>/</i><u>'+der+'</u>';
      if(nr5=='3')spr.textContent=der;
      if(nr5=='4')spr.innerHTML='<b>'+her+'</b><u>'+der+'</u>';
    }
    if(nr5=='5'){
      var h=document.createElement('div');h.className='haste';
      h.innerHTML=(spr?'<a class="spr" href="'+spr.getAttribute('href')+'"><b>'+her+'</b><i>/</i><u>'+dernavn+'</u></a>':'<span></span>')+
        '<a href="'+tlf.getAttribute('href')+'"><span class="l">Urgent damage? Call 24/7 on <b>'+NUM+'</b></span><span class="s">Urgent? <b>Call 24/7</b></span></a>';
      document.body.insertBefore(h,document.querySelector('.top'));
    }
    var bar5=document.createElement('nav');bar5.className='valg';bar5.setAttribute('aria-label','Header');bar5.appendChild(document.createTextNode('Header '));
    navne.forEach(function(t,i){var l=document.createElement('a');l.textContent=i+1;l.title=t;l.setAttribute('aria-label',(i+1)+': '+t);l.href='?top='+(i+1);if(i+1==nr5)l.setAttribute('aria-current','true');bar5.appendChild(l)});
    document.body.appendChild(bar5);
    $$('a[href]').forEach(function(l){var u=l.getAttribute('href');if(/^(\.\.\/)?([a-z]{2}\/)?[\w-]+\.html$/.test(u))l.setAttribute('href',u+'?top='+nr5)});
  }

  /* Phone menu */
  var top=document.querySelector('.top'), menu=document.querySelector('.menu');
  function show(on){top.classList.toggle('show',on);menu.setAttribute('aria-expanded',on);menu.textContent=on?ord.close:ord.menu}
  menu.addEventListener('click',function(){show(!top.classList.contains('show'))});
  $$('nav a',top).forEach(function(a){a.addEventListener('click',function(){show(false)})});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&top.classList.contains('show')){show(false);menu.focus()}});
  document.addEventListener('click',function(e){if(!top.contains(e.target))show(false)});
})();

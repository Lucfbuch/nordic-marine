/* Drafts only: yachts in the opening of the front page. Not part of the site. */
(function(){
  var root=document.documentElement, nr=root.getAttribute('data-yacht'),
      her=document.currentScript.src.replace(/k\.js.*$/,''),
      small=matchMedia('(max-width: 760px)').matches, size=small?'small':'large',
      rolig=matchMedia('(prefers-reduced-motion: reduce)').matches||!!(navigator.connection&&navigator.connection.saveData),
      K=(window.KFILM||{})[size]||{}, F=(window.FILM&&window.FILM.pos&&window.FILM.pos[size])||{}, parts={},
      drej=nr==='1'||nr==='4', peg=nr==='2'||nr==='4',
      bred=matchMedia('(min-width: 1024px)').matches;

  /* Two films of the yacht: seen from above where the picture is wide, bow on where it is tall */
  function navn(k){return k!=='yacht'?k:nr==='3'||nr==='5'||bred?'yacht':'yachtb'}
  function tid(k){return k==='yacht'?7000:8000}

  /* The draft films lie in the draft's own file, the site's films in the site's file */
  function part(name,type){
    if(!parts[name]){
      var egen=K[name], p=egen||F[name];
      if(!p)return Promise.reject(new Error('no film data'));
      var url=egen?her+size+'.bin?v=1':her+'../../assets/film/'+size+'.bin?v=3';
      parts[name]=fetch(url,{headers:{Range:'bytes='+p[0]+'-'+(p[1]-1)}}).then(function(r){
        if(!r.ok)throw new Error(r.status);
        return r.arrayBuffer().then(function(b){return r.status===206?b:b.slice(p[0],p[1])});
      }).then(function(b){return URL.createObjectURL(new Blob([b],{type:type}))});
      parts[name].catch(function(){delete parts[name]});
    }
    return parts[name];
  }

  var lag={};
  [].forEach.call(document.querySelectorAll('.lag[data-k]'),function(el){
    var l=lag[el.dataset.k]={box:el,img:el.querySelector('img'),v:el.querySelector('video')};
    l.v.muted=true;
    l.v.addEventListener('playing',function(){l.v.classList.add('on')});
    /* The yacht films do not loop by themselves: the end fades to the first picture */
    if(el.dataset.k==='yacht')l.v.addEventListener('timeupdate',function(){
      var t=l.v.currentTime, d=l.v.duration;
      if(d&&d-t<.9)l.v.classList.remove('on');
      else if(t>.05&&t<1&&!l.v.paused)l.v.classList.add('on');
    });
  });
  function still(n){
    var l=lag[n];
    if(!l||l.s)return;
    l.s=true;
    part('s-'+navn(n),'image/webp').then(function(u){l.img.src=u},function(){l.s=false});
  }
  function film(n){
    var l=lag[n];
    if(!l||l.f||rolig)return;
    l.f=true;
    part(navn(n),'video/mp4').then(function(u){l.v.src=u;if(l.spil)l.v.play().catch(function(){})},function(){l.f=false});
  }
  function spil(n,on){
    var l=lag[n];
    if(!l)return;
    l.spil=on;
    if(on){still(n);film(n);if(l.v.getAttribute('src'))l.v.play().catch(function(){})}
    else l.v.pause();
  }

  var scene=document.querySelector('.scene[data-side="sea"]'), liste=document.getElementById('p-sea');

  /* 3 and 5: the films stand beside each other and play while they are in view */
  if(nr==='3'||nr==='5'){
    var ser='IntersectionObserver' in window&&new IntersectionObserver(function(es){
      es.forEach(function(e){spil(e.target.dataset.k,e.isIntersecting&&(nr==='5'||scene.classList.contains('paa')))});
    },{rootMargin:'200px 0px'});
    Object.keys(lag).forEach(function(k){still(k);if(ser)ser.observe(lag[k].box)});
    if(nr==='3')new MutationObserver(function(){
      Object.keys(lag).forEach(function(k){spil(k,scene.classList.contains('paa'))});
    }).observe(scene,{attributes:true,attributeFilter:['class']});
    return;
  }

  /* 1, 2 and 4: one film at a time, laid over the ship */
  var nu='bow', ur, peger=false, raekke=['bow','yacht','marina'], par={yacht:'marina',marina:'yacht'};
  function vis(n){
    if(n!=='bow'&&!lag[n])return;
    var skift=n!==nu;
    nu=n;
    Object.keys(lag).forEach(function(k){
      var on=k===n, l=lag[k];
      l.box.classList.toggle('vis',on);
      if(on){
        if(skift&&k==='yacht'&&l.v.getAttribute('src')){l.v.classList.remove('on');l.v.currentTime=0}
        spil(k,true);
      }else setTimeout(function(){if(nu!==k)spil(k,false)},1900);
    });
    if(nr==='4')[].forEach.call(liste.querySelectorAll('li'),function(li){
      var on=(li.dataset.r||'').split(' ').indexOf(n)>-1;
      if(on&&li.classList.contains('nu')&&peger)return;
      li.classList.remove('nu');
      if(on){li.style.setProperty('--tid',tid(n)+'ms');void li.offsetWidth;li.classList.add('nu')}
    });
  }
  function efter(){return raekke[(raekke.indexOf(nu)+1)%raekke.length]}
  /* While a row is pointed at, yacht and harbour take turns. Otherwise ship, yacht and harbour follow each other. */
  function start(){
    clearTimeout(ur);
    if(rolig)return;
    var n=peger?par[nu]:drej?efter():null;
    if(!n)return;
    /* The next film is fetched while this one plays */
    setTimeout(function(){still(n);film(n)},2500);
    ur=setTimeout(function(){
      if(scene.classList.contains('paa')&&!document.hidden)vis(peger?par[nu]||nu:efter());
      start();
    },tid(nu));
  }
  /* The films wait while the other tab is shown */
  new MutationObserver(function(){
    var on=scene.classList.contains('paa');
    if(lag[nu])spil(nu,on);
  }).observe(scene,{attributes:true,attributeFilter:['class']});

  if(peg){
    var klar=function(){[].forEach.call(liste.querySelectorAll('li[data-k]'),function(li){still(li.dataset.k)})};
    liste.parentNode.addEventListener('pointerenter',klar);
    var slip=function(){
      peger=false;liste.classList.remove('peger');
      if(!drej)vis('bow');else vis(nu);
      start();
    };
    [].forEach.call(liste.querySelectorAll('li[data-k]'),function(li){
      var gaa=function(){peger=true;liste.classList.add('peger');vis(li.dataset.k);start()};
      if(matchMedia('(hover:hover)').matches)li.addEventListener('pointerenter',gaa);
      li.addEventListener('focusin',gaa);
    });
    liste.addEventListener('pointerleave',slip);
    liste.addEventListener('focusout',function(e){if(!liste.contains(e.relatedTarget))slip()});
  }
  vis('bow');
  start();
})();

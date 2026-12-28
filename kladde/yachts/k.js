/* Drafts only: yachts in the opening of the front page. Not part of the site. */
(function(){
  var root=document.documentElement, nr=root.getAttribute('data-yacht'),
      her=document.currentScript.src.replace(/k\.js.*$/,''),
      small=matchMedia('(max-width: 760px)').matches, size=small?'small':'large',
      rolig=matchMedia('(prefers-reduced-motion: reduce)').matches||!!(navigator.connection&&navigator.connection.saveData),
      K=(window.KFILM||{})[size]||{}, F=(window.FILM&&window.FILM.pos&&window.FILM.pos[size])||{}, parts={},
      drej=nr==='1'||nr==='4', peg=nr==='2'||nr==='4',
      bred=matchMedia('(min-width: 1024px)').matches, mus=matchMedia('(hover: hover)').matches,
      /* 4 lets the films follow each other by themselves. So does 2 where there is no mouse to point with. */
      selv=nr==='1'||nr==='4'||(nr==='2'&&!mus), mark=nr==='4'||(nr==='2'&&!mus);
  if(mark)root.classList.add('ymark');

  /* The first film is a large ship in dock. ?skib=top shows two at the quay from above, ?skib=nu the bow film from the front page */
  var valg=(/[?&]skib=(dok|top|nu)\b/.exec(location.search)||[])[1], skib=valg==='nu'?'':valg||'dok', bov=document.querySelector('video[data-film="bow"]');
  if(skib&&bov){
    root.setAttribute('data-skib',skib);
    var ny=document.createElement('div');
    ny.className='lag glid'+(nr==='3'||nr==='5'?' vis':'');
    ny.dataset.k='skib';
    /* Each ship is moved up clear of the text on wide screens, and kept in the picture on narrow ones */
    if(nr!=='3')ny.style.setProperty('--op',{dok:'8%',top:'10%'}[skib]);
    if(!matchMedia('(min-width: 1024px)').matches)ny.style.setProperty('--shut',{dok:'52% 50%',top:'35% 50%'}[skib]);
    ny.innerHTML='<img alt="" width="1600" height="900"><video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>';
    bov.parentNode.insertBefore(ny,bov.nextSibling);
    [].forEach.call(document.querySelectorAll('#p-sea li[data-k="bow"]'),function(li){li.dataset.k='skib';if(li.dataset.r)li.dataset.r='skib'});
  }else skib='';
  /* The line of drafts gets a second row for the first film, and every link keeps the choice */
  var bar=document.querySelector('.kbar');
  if(bar){
    var r2=document.createElement('div'), her2=location.pathname.split('/').pop()||'1.html';
    r2.innerHTML='<b>F\u00f8rste film</b>'+[['dok','Dok'],['top','Oppefra'],['','Den gamle']].map(function(y){var x=y[0];
      return '<a href="'+her2+'?skib='+(x||'nu')+'"'+(x===skib?' aria-current="true"':'')+'>'+y[1]+'</a>';
    }).join('');
    bar.appendChild(r2);
    if(valg)[].forEach.call(bar.firstElementChild.querySelectorAll('a'),function(a){a.href=a.getAttribute('href')+'?skib='+valg});
  }

  /* Two films of the yacht: seen from above where the picture is wide, bow on where it is tall */
  function navn(k){return k==='skib'?'skib-'+skib:k!=='yacht'?k:nr==='3'||nr==='5'||bred?'yacht':'yachtb'}
  /* These films do not loop by themselves: the end fades to the first picture */
  function toner(k){return k==='yacht'||k==='crane'}
  function tid(k){return k==='yacht'?7000:8000}

  /* The draft films lie in the draft's own file, the site's films in the site's file */
  function part(name,type){
    if(!parts[name]){
      var egen=K[name], p=egen||F[name];
      if(!p)return Promise.reject(new Error('no film data'));
      var url=egen?her+size+'.bin?v=3':her+'../../assets/film/'+size+'.bin?v=3';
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
    if(toner(el.dataset.k))l.v.addEventListener('timeupdate',function(){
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

  var scene=document.querySelector('.scene[data-side="sea"]');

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

  /* 1, 2 and 4: one film at a time, laid over the film of the side */
  function side(navn, base, raekke, par){
    var scene=document.querySelector('.scene[data-side="'+navn+'"]'), liste=document.getElementById('p-'+navn),
        mine=[].map.call(scene.querySelectorAll('.lag[data-k]'),function(el){return el.dataset.k}),
        nu=base, ur, peger=false, glid=selv&&raekke.length>1, synlig=true;
    function vis(n){
      if(n!==base&&mine.indexOf(n)<0)return;
      var skift=n!==nu;
      nu=n;
      mine.forEach(function(k){
        var on=k===n, l=lag[k];
        l.box.classList.toggle('vis',on);
        if(on){
          if(skift&&toner(k)&&l.v.getAttribute('src')){l.v.classList.remove('on');l.v.currentTime=0}
          spil(k,scene.classList.contains('paa'));
        }else setTimeout(function(){if(nu!==k)spil(k,false)},1900);
      });
      if(mark)[].forEach.call(liste.querySelectorAll('li'),function(li){
        var on=(li.dataset.r||'').split(' ').indexOf(n)>-1&&(glid||peger);
        if(on&&li.classList.contains('nu')&&peger)return;
        li.classList.remove('nu');
        if(on){li.style.setProperty('--tid',tid(n)+'ms');void li.offsetWidth;li.classList.add('nu')}
      });
    }
    function efter(){return raekke[(raekke.indexOf(nu)+1)%raekke.length]}
    /* While a row is pointed at, yacht and harbour take turns. Otherwise the films of the side follow each other. */
    function start(){
      clearTimeout(ur);
      if(rolig)return;
      var n=peger?par[nu]:glid?efter():null;
      if(!n)return;
      /* The next film is fetched while this one plays */
      setTimeout(function(){still(n);film(n)},2500);
      ur=setTimeout(function(){
        if(scene.classList.contains('paa')&&!document.hidden&&synlig)vis(peger?par[nu]||nu:efter());
        start();
      },tid(nu));
    }
    /* The films wait while the other tab is shown */
    new MutationObserver(function(){
      if(lag[nu])spil(nu,scene.classList.contains('paa'));
    }).observe(scene,{attributes:true,attributeFilter:['class']});

    /* The films stand still when the opening is scrolled out of view */
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){synlig=es[0].intersectionRatio>.3},{threshold:[0,.3,.6]}).observe(scene);

    if(peg){
      var rk=[].slice.call(liste.querySelectorAll('li[data-k]')),
          klar=function(){rk.forEach(function(li){still(li.dataset.k)})},
          slip=function(){
            peger=false;liste.classList.remove('peger');
            vis(glid?nu:base);
            start();
          };
      liste.addEventListener('pointerenter',klar);
      rk.forEach(function(li){
        var gaa=function(){peger=true;liste.classList.add('peger');vis(li.dataset.k);start()};
        if(mus)li.addEventListener('pointerenter',gaa);
        li.addEventListener('focusin',gaa);
      });
      liste.addEventListener('pointerleave',slip);
      liste.addEventListener('focusout',function(e){if(!liste.contains(e.relatedTarget))slip()});
    }
    vis(base);
    start();
  }
  var alle=nr!=='1';
  var foerst=skib?'skib':'bow';
  side('sea',foerst,alle?[foerst,'kutter','yacht','marina','offshore-vessels','cargo']:[foerst,'yacht','marina'],{yacht:'marina',marina:'yacht'});
  if(alle)side('land','power',['power','crane','burnt-turbine','farm','digger'],{});
})();

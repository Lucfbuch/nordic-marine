/* Films that start at once. Every film lies in two files per screen size, packed by vaerktoej/filmpak.py:
   name-l1.bin holds the still and the first second and a half, name-l2.bin the rest (l for computers, m for phones).
   The first file is enough to begin; the rest streams in while the film plays. */
window.FILM=(function(){
  var V='dfc60609', base=document.currentScript.src.replace(/film\.js.*$/,''), F0=window.FILM0||{}, first=F0.n, not=F0.not,
      con=navigator.connection||{}, still=matchMedia('(prefers-reduced-motion: reduce)'),
      kind=F0.k||(matchMedia('(max-width: 760px)').matches||con.downlink<4?'m':'l'),
      MS=window.ManagedMediaSource||window.MediaSource, managed=!!window.ManagedMediaSource,
      webkit=/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|Chromium/.test(navigator.userAgent),
      items={}, queue=[], busy=false, speed=0;
  function now(){return performance.now()}
  function quiet(){return still.matches||!!con.saveData}
  function item(n){return items[n]||(items[n]={n:n,k:kind,head:null,buf:[],got:0,imgs:[],sinks:[],state:0,full:false,done:false,open:false,wait:[]})}

  /* Reads a file piece by piece where the browser can. each() returns false to stop. */
  function read(r,each){
    if(!r.ok)throw new Error(r.status);
    if(!r.body||!r.body.getReader)return r.arrayBuffer().then(function(b){each(new Uint8Array(b))});
    var rd=r.body.getReader();
    return (function next(){
      return rd.read().then(function(x){
        if(x.done)return true;
        if(each(x.value)===false){rd.cancel().catch(function(){});return false}
        return next();
      });
    })();
  }

  /* How fast the line is, in bytes per millisecond: the whole fetch so far, or the last half second if that was faster */
  function meter(t){
    var sum=0, last=0, at=t, top=0;
    return function(n){
      sum+=n;last+=n;
      var x=now();
      if(x-at>500){top=last/(x-at);last=0;at=x}
      return Math.max(sum/Math.max(1,x-t),top);
    };
  }

  /* First file: length of the header, header, still, start of the film */
  function begin(it){
    if(it.state)return;
    it.state=1;
    var t=now(), k=it.k, r, raw=new Uint8Array(0), opened=false, stopped='';
    if(F0.r&&F0.n===it.n&&F0.k===k){r=F0.r;t=F0.t;F0={}}
    else r=fetch(base+it.n+'-'+k+'1.bin?v='+V);
    var rate=meter(t);
    r.then(function(r){
      return read(r,function(c){
        speed=rate(c.length);
        if(!opened){
          var j=new Uint8Array(raw.length+c.length);j.set(raw);j.set(c,raw.length);raw=j;
          if(raw.length<4)return;
          var n=raw[0]|raw[1]<<8|raw[2]<<16|raw[3]<<24;
          if(raw.length<4+n)return;
          if(!it.head)it.head=JSON.parse(String.fromCharCode.apply(null,raw.subarray(4,4+n)));
          if(raw.length<4+n+it.head.s)return;
          it.pic=URL.createObjectURL(new Blob([raw.subarray(4+n,4+n+it.head.s)],{type:'image/webp'}));
          it.imgs.forEach(function(i){i.src=it.pic});it.imgs=[];
          c=raw.subarray(4+n+it.head.s);raw=null;opened=true;
          if(quiet()&&!it.full){stopped='quiet';return false}
        }
        /* A computer on a slow line gets the phone's version rather than a wait */
        if(k==='l'&&now()-t>700&&speed*it.head.d*1000<it.head.b*1.1){stopped='slow';return false}
        add(it,c);
      });
    }).then(function(){
      if(stopped==='slow'){
        kind=it.k='m';it.buf=[];it.got=0;it.head=null;it.state=0;it.open=false;
        it.sinks.forEach(function(s){s.i=0;if(s.ms)attach(s,it)});
        return begin(it);
      }
      if(stopped){it.state=0;it.head=null;it.buf=[];it.got=0;return}
      it.state=2;pump(it);
      if(it.full)rest(it);else ready(it);
    }).catch(function(){it.state=0;it.head=null;it.buf=[];it.got=0;ready(it)});
  }
  function rest(it){
    if(it.state!==2)return;
    it.state=3;
    var rate=meter(now()), bytes=0, had=it.buf.length, got=it.got;
    fetch(base+it.n+'-'+it.k+'2.bin?v='+V).then(function(r){
      return read(r,function(c){
        bytes+=c.length;
        var x=rate(c.length);
        if(bytes>150000)speed=x;
        add(it,c);
      });
    }).then(function(){it.done=true;pump(it);ready(it)})
      .catch(function(){
        /* The line was cut: what came is thrown away, and the rest is asked for again the next time the film is wanted */
        it.sinks.forEach(function(s){s.i=Math.min(s.i,had);if(s.i===had&&s.ms)s.redo=true});
        it.buf.length=had;it.got=got;it.state=2;ready(it);
      });
  }
  function ready(it){it.wait.splice(0).forEach(function(f){f()})}
  function add(it,c){if(c.length){it.buf.push(c);it.got+=c.length;pump(it)}}

  /* Playback is let loose when the rest will arrive before it is needed, so a film never stops halfway */
  function loose(it){
    if(it.open||it.done)return it.open=true;
    var h=it.head;
    if(!h||it.got<Math.min(h.h,h.b/h.d*.45))return false;
    return it.open=(h.b-it.got)/speed*1.25<h.d*1000;
  }
  function pump(it){it.sinks.forEach(function(s){feed(s,it)})}
  function feed(s,it){
    if(s.blob){
      if(it.done&&!s.v.getAttribute('src')){
        s.v.src=URL.createObjectURL(new Blob(it.buf,{type:'video/mp4'}));
        if(s.play)start(s);
      }
      return;
    }
    if(!s.ms||s.ms.readyState==='closed'||!loose(it))return;
    try{
      if(!s.sb){
        var type='video/mp4; codecs="'+it.head.c+'"';
        if(!MS.isTypeSupported(type)){plain(s,it);return}
        s.sb=s.ms.addSourceBuffer(type);s.ms.duration=it.head.d;
        s.sb.addEventListener('updateend',function(){feed(s,it)});
      }
      if(s.sb.updating)return;
      if(s.i<it.buf.length){
        /* Everything that has come is handed over in one go */
        var l=it.buf.slice(s.i), n=0, o=0;
        l.forEach(function(c){n+=c.length});
        var a=new Uint8Array(n);
        l.forEach(function(c){a.set(c,o);o+=c.length});
        s.i=it.buf.length;s.sb.appendBuffer(a);
      }else if(it.done&&s.ms.readyState==='open')s.ms.endOfStream();
    }catch(e){plain(s,it)}
  }
  function attach(s,it){
    s.sb=null;s.i=0;s.redo=false;
    var ms=s.ms=new MS();
    ms.addEventListener('sourceopen',function(){if(s.ms===ms)feed(s,it)});
    s.v.disableRemotePlayback=true;
    s.v.preload='auto';
    var u=URL.createObjectURL(ms);
    s.v.src=u;
    if(s.play)start(s);
  }
  /* Browsers that cannot take a film in pieces get it whole, once it has all come */
  function plain(s,it){
    if(s.blob)return;
    s.blob=true;s.ms=s.sb=null;s.v.removeAttribute('src');
    feed(s,it);
  }
  function sink(v,it){
    var s=it.sinks.filter(function(x){return x.v===v})[0];
    if(s)return s;
    s={v:v,i:0,play:false,blob:!MS};
    it.sinks.push(s);v._film=s;
    if(!s.blob)attach(s,it);
    v.addEventListener('error',function(){if(!s.blob&&s.i)plain(s,it)});
    /* Safari's engine can lose the film when it loops by itself, so there it is started over by hand */
    if(webkit){v.loop=false;v.addEventListener('ended',function(){v.currentTime=0;if(s.play)start(s)})}
    /* iPhones may throw away what has been played. Then it is handed over again. */
    if(managed)v.addEventListener('waiting',function(){
      if(it.done&&s.sb&&s.i===it.buf.length&&!s.sb.updating&&!has(v)){s.i=0;feed(s,it)}
    });
    return s;
  }
  function has(v){
    for(var i=0;i<v.buffered.length;i++)if(v.buffered.start(i)<=v.currentTime+.1&&v.buffered.end(i)>v.currentTime+.1)return true;
    return false;
  }
  function start(s){
    var p=s.v.play();
    if(p)p.catch(function(e){if(e.name==='NotAllowedError'&&s.play&&s.no)s.no()});
  }

  function picture(it,img){if(it.pic)img.src=it.pic;else it.imgs.push(img)}

  /* The start of other films is fetched one at a time, when the film on screen has all come */
  function next(){
    if(busy||!queue.length)return;
    var q=queue.shift(), it=item(q.n);
    if(q.img)picture(it,q.img);
    if(it.state)return next();
    busy=true;
    it.wait.push(function(){busy=false;next()});
    if(!quiet())sink(q.v,it);
    begin(it);
  }

  return {
    /* Shows the first picture of a film */
    still:function(n,img){
      if(n===not)return;
      var it=item(n);
      picture(it,img);
      if(!it.pic)begin(it);
    },
    /* Plays a film, and fetches what is missing. no() is called if the browser will not let films start by themselves.
       wanted() is asked a moment later, so that a film the mouse only swept past is not fetched to the end. */
    play:function(v,n,no,wanted){
      if(n===not)return;
      var it=item(n), s=sink(v,it);
      s.play=true;s.no=no;it.full=true;
      if(it.state===0)begin(it);else if(it.state===2){if(wanted)setTimeout(function(){if(wanted())rest(it)},150);else rest(it)}
      if(s.redo)attach(s,it);
      else if(v.paused&&v.getAttribute('src'))start(s);
    },
    pause:function(v){if(v._film)v._film.play=false;if(!v.paused)v.pause()},
    /* list of [video, name, image]: made ready once film n has all come */
    after:function(n,list){
      var it=item(n===not?first:n), go=function(){list.forEach(function(x){queue.push({v:x[0],n:x[1],img:x[2]})});next()};
      if(it.done||quiet())go();else it.wait.push(go);
    }
  };
})();

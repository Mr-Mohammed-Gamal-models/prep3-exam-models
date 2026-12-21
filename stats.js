/* Style E: real progress ring, star meter, and finished-model stars on the grid. */
(function(){
  var TOTAL=(typeof MODELS!=="undefined"&&MODELS.length)?MODELS.length:12;
  var STORE_DONE='p3done_';
  var STORE_SENT='p3sent_';

  function readAll(){
    var done={},best=-1,n,raw,sent,sc;
    for(n=1;n<=TOTAL;n++){
      raw=null;sent=false;
      try{raw=localStorage.getItem(STORE_DONE+n);sent=localStorage.getItem(STORE_SENT+n)==='1'}catch(e){}
      sc=(raw===null)?null:parseInt(raw,10);
      if(sc!==null&&!isNaN(sc)){done[n]=sc;if(sc>best)best=sc}
      else if(sent){done[n]='sent'}
    }
    return {done:done,best:best,count:Object.keys(done).length};
  }

  function paint(){
    var d=readAll(),ring=document.getElementById('p3ring'),txt=document.getElementById('p3ringtxt');
    if(ring){
      var pct=TOTAL?Math.round(d.count*100/TOTAL):0;
      ring.style.background='conic-gradient(#FFD166 0 '+pct+'%, rgba(255,255,255,.28) '+pct+'% 100%)';
      ring.setAttribute('aria-label',d.count+' of '+TOTAL+' models finished');
    }
    if(txt)txt.textContent=d.count+'/'+TOTAL;
    var st=document.getElementById('p3stars');
    if(st){
      var filled=d.best<0?0:Math.max(0,Math.min(5,Math.floor(d.best/30*5)));
      var h='';
      for(var i=0;i<5;i++)h+='<span class="'+(i<filled?'on':'')+'">\u2605</span>';
      st.innerHTML=h;
    }
    var bv=document.getElementById('p3best');
    if(bv)bv.textContent=d.best<0?'no models yet':(d.best+' / 30');
    decorate(d);
  }

  function decorate(d){
    var mg=document.getElementById('mg');
    if(!mg)return;
    Array.prototype.forEach.call(mg.children,function(b,i){
      if(!b.classList||b.classList.contains('mbadge'))return;
      var n=i+1,has=d.done[n]!==undefined;
      b.classList.toggle('done',has);
      var badge=b.querySelector('.mbadge');
      if(has&&!badge){
        badge=document.createElement('span');
        badge.className='mbadge';
        badge.textContent='\u2605';
        badge.setAttribute('aria-hidden','true');
        b.appendChild(badge);
        b.title='Finished'+(typeof d.done[n]==='number'?' \u2014 '+d.done[n]+' / 30':'');
      }else if(!has&&badge){
        badge.parentNode.removeChild(badge);
        b.removeAttribute('title');
      }
    });
  }

  function record(){
    var mt=document.getElementById('mt');
    var n=mt&&mt.dataset?parseInt(mt.dataset.n,10):0;
    if(!n)return;
    var sc=(typeof window.SC==='number')?window.SC:0;
    var prev=-1;
    try{var p=localStorage.getItem(STORE_DONE+n);if(p!==null)prev=parseInt(p,10)}catch(e){}
    if(isNaN(prev))prev=-1;
    if(sc>prev){try{localStorage.setItem(STORE_DONE+n,String(sc))}catch(e){}}
    paint();
  }

  /* finishing a model records the score the student actually got */
  document.addEventListener('click',function(e){
    if(e.target&&e.target.id==='fin'){setTimeout(function(){try{record()}catch(err){}},0)}
  },false);

  window.addEventListener('hashchange',function(){setTimeout(function(){try{paint()}catch(e){}},60)});
  window.addEventListener('load',function(){
    try{paint()}catch(e){}
    setTimeout(function(){try{paint()}catch(e){}},120);
  });
  try{paint()}catch(e){}
  window.p3StatsPaint=paint;
  window.p3StatsRecord=record;
})();


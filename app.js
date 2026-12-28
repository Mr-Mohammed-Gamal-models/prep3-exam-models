(function(){
 var STORE='p3v1_';
 var LOG=[], N=0, TIMER=null, TLEFT=0, TRUN=false, TICK=null, ENTERED_AT=0;

 function model(n){for(var i=0;i<MODELS.length;i++)if(MODELS[i].n===n)return MODELS[i];return null}
 function q(sel,root){return (root||document).querySelector(sel)}
 function qa(sel,root){return Array.prototype.slice.call((root||document).querySelectorAll(sel))}
 function save(){
  try{
   var st={log:LOG,name:($('nm')||{}).value||'',timer:{left:TLEFT,run:TRUN}};
   localStorage.setItem(STORE+N,JSON.stringify(st));
   var s=$('p3saved');if(s)s.textContent='Saved on this device';
   setTimeout(function(){var s2=$('p3saved');if(s2)s2.textContent=''},1800);
  }catch(e){}
 }
 function load(){try{return JSON.parse(localStorage.getItem(STORE+N)||'null')}catch(e){return null}}
 function clearStore(){try{localStorage.removeItem(STORE+N)}catch(e){}}

 function resolve(M,tag){
  var m=/^Q(\d)(?:\.([AB]))?\.?(\d+)/.exec(tag);
  if(!m)return {q:'',a:''};
  var sec=m[1],sub=m[2],i=parseInt(m[3],10)-1;
  try{
   if(sec==='1')return {q:M.q1[i].q,a:''};
   if(sec==='2')return sub==='A'?{q:M.q2.a[i].q,a:''}:{q:M.q2.b[i].q,a:M.q2.b[i].ans};
   if(sec==='3')return sub==='A'?{q:M.q3.a[i].q,a:''}:{q:M.q3.b[i].q,a:M.q3.b[i].ans};
   if(sec==='4')return {q:M.q4[i].q+' '+M.q4[i].w,a:M.q4[i].ans};
   if(sec==='5')return {q:M.q5[i].pre+' ____ '+M.q5[i].post+' ('+M.q5[i].word+')',a:M.q5[i].ans};
  }catch(e){}
  return {q:'',a:''};
 }
 function findQ(M,tag){
  if(/^Q6/.test(tag))return {q:M.q6.title,a:M.q6.ans.filter(function(x){return x}).join(' | ')};
  if(/^Q7/.test(tag))return {q:M.q7.topic,a:''};
  return resolve(M,tag);
 }

 function review(n){
  var M=model(n),box=$('p3review');
  if(!box)return;
  var h='<h3>What to review</h3>';
  if(SC>=TOT){h+='<div class="p3good">No mistakes. Every question was right.</div>'}
  else if(!WRONG.length){h+='<div class="hint" style="margin-bottom:8px;font-size:22px">You scored '+SC+' of '+TOT+'.'+((WSCORED&&WSCORED.marks<5)?' Look at the writing note below.':' Some questions were left unanswered, so there is nothing to review yet.')+'</div>'}
  else{
   h+='<div class="hint" style="margin-bottom:8px;font-size:22px">'+WRONG.length+' to look at again.</div>';
   WRONG.forEach(function(s){
    var p=s.split(' \u2192 '),tag=p[0],ans=p.slice(1).join(' \u2192 ');
    var r=findQ(M,tag);
    var show=ans||r.a;
    if(/^Q6/.test(tag))show=r.a;
    if(/^Q7/.test(tag))show='Write at least '+(M.q7.min||110)+' words on this topic.';
    h+='<div class="p3row"><div class="p3lbl">'+esc(tag.split(' ')[0])+'</div><div><div class="p3q">'+esc(r.q||tag)+'</div><div class="p3a">'+esc(show)+'</div></div></div>';
   });
  }
  if(WSCORED){
   h+='<div class="p3row"><div class="p3lbl">7</div><div><div class="p3q">Writing: '+esc(M.q7.topic)+'</div><div style="font-size:15px;line-height:1.55;font-weight:600;color:'+(WSCORED.marks>=5?'#0C8F63':'#B4552F')+'">Writing: '+WSCORED.marks+' / 5 &middot; '+WSCORED.n+' words &middot; '+WSCORED.sents+' sentences &middot; '+WSCORED.found.length+' useful word(s)</div></div></div>';
  }
  box.innerHTML=h;box.style.display='block';
 }

 function paper(n){
  var M=model(n),p=$('p3paper');
  var h='<h1>Prep 3 English \u2014 Model '+n+'</h1><div class="p3who">Mr. Mohammed Gamal</div>';
  function mcq(it){
   return '<div class="p3it">'+esc(it.q)+'<div class="p3opts"><span>a) '+esc(it.o[0])+'</span><span>b) '+esc(it.o[1])+'</span><span>c) '+esc(it.o[2])+'</span><span>d) '+esc(it.o[3])+'</span></div></div>';
  }
  function lines(k){var s='';for(var i=0;i<k;i++)s+='<div class="p3line"></div>';return s}
  h+='<h3>1) Choose the correct answer from a, b, c or d</h3>';
  M.q1.forEach(function(it){h+=mcq(it)});
  h+='<h3>2) Read the following text, then answer the questions</h3><div class="p3pass">'+esc(M.q2.text)+'</div>';
  h+='<div class="p3it"><b>A. Choose the correct answer</b></div>';
  M.q2.a.forEach(function(it){h+=mcq(it)});
  h+='<div class="p3it"><b>B. Answer the following questions</b></div>';
  M.q2.b.forEach(function(it,i){h+='<div class="p3it">'+(i+1)+'. '+esc(it.q)+'</div>'+lines(2)});
  h+='<h3>3) Story \u2014 \u201cThe School Garden Project\u201d</h3>';
  h+='<div class="p3it"><b>A. Choose the correct answer</b></div>';
  M.q3.a.forEach(function(it){h+=mcq(it)});
  h+='<div class="p3it"><b>B. Answer the following questions</b></div>';
  M.q3.b.forEach(function(it,i){h+='<div class="p3it">'+(i+1)+'. '+esc(it.q)+'</div>'+lines(2)});
  h+='<h3>4) Rewrite the following sentences using the word(s) in brackets</h3>';
  M.q4.forEach(function(it,i){h+='<div class="p3it">'+(i+1)+'. '+esc(it.q)+' <b>'+esc(it.w)+'</b></div>'+lines(1)});
  h+='<h3>5) Complete the sentences with the correct form of the word(s) in brackets</h3>';
  M.q5.forEach(function(it,i){h+='<div class="p3it">'+(i+1)+'. '+esc(it.pre)+' <span class="p3dotted"></span> '+esc(it.post)+' <b>('+esc(it.word)+')</b></div>'});
  h+='<h3>6) Complete the following dialogue</h3><div class="p3it">'+esc(M.q6.title)+'</div>';
  M.q6.lines.forEach(function(l){
   if(l.b!==undefined){h+='<div class="p3dlg"><b>'+esc(l.w)+':</b> '+(l.pre?esc(l.pre)+' ':'')+'<span class="p3dotted"></span>'+(l.post?' '+esc(l.post):'')+'</div>'}
   else{h+='<div class="p3dlg"><b>'+esc(l.w)+':</b> '+esc(l.t)+'</div>'}
  });
  h+='<h3>7) Write a '+esc(M.q7.kind)+' of '+(M.q7.min===110?'ONE HUNDRED AND TEN (110) words':'about '+M.q7.min+' words')+' on:</h3>';
  h+='<div class="p3it" style="text-align:center;font-weight:bold">\u201c'+esc(M.q7.topic)+'\u201d</div>'+lines(12);
  h+='<div class="p3foot">Mr. Mohammed Gamal</div>';
  p.innerHTML=h;
 }

 function startTimer(sec){
  stopTimer(true);
  TLEFT=sec;TRUN=true;
  var c=$('p3clock');if(c)c.style.display='inline-block';
  var bc=$('p3bclock');if(bc)bc.style.display='inline-block';
  paint();save();
  TIMER=setInterval(function(){
   TLEFT--;if(TLEFT<=0){TLEFT=0;paint();stopTimer();try{toast(false)}catch(e){};alert('Time is up! You can still finish and see your score.');save();return}
   paint();
   if(TLEFT%5===0)save();
  },1000);
  var b=$('p3timer');if(b){b.textContent='Stop timer';b.className='on'}
 }
 function paint(){
  var m=Math.floor(TLEFT/60),s=TLEFT%60;
  var txt=(m<10?'0':'')+m+':'+(s<10?'0':'')+s;
  var c=$('p3clock');if(c){c.textContent=txt;c.className=TLEFT<=300?'low':''}
  var b=$('p3bclock');if(b){b.textContent='\u23F1 '+txt;b.className=TLEFT<=300?'low':''}
 }
 function stopTimer(silent){
  if(TIMER){clearInterval(TIMER);TIMER=null}
  TRUN=false;TLEFT=0;
  var c=$('p3clock');if(c){c.style.display='none';c.textContent=''}
  var bc=$('p3bclock');if(bc)bc.style.display='none';
  var b=$('p3timer');if(b){b.textContent='Start 40-minute timer';b.className=''}
  if(!silent)save();
 }

 function toolbar(){
  if($('p3tools'))return;
  var host=document.querySelector('#exam .name');
  var d=document.createElement('div');d.className='p3tools';d.id='p3tools';
  d.innerHTML='<span id="p3clock" style="display:none"></span>'+
              '<button id="p3print" class="gray">Print / save as PDF</button>'+
              '<button id="p3share" class="gray">Share</button><span id="p3saved"></span>';
  host.parentNode.insertBefore(d,host.nextSibling);
  $('p3print').onclick=function(){ paper(N); document.body.classList.add('p3printing'); setTimeout(function(){window.print();setTimeout(function(){document.body.classList.remove('p3printing')},400)},50) };
  $('p3share').onclick=function(){
   var url=location.origin+location.pathname+'#m='+N;
   var data={title:'Prep 3 English \u2014 Model '+N+' \u2014 Mr. Mohammed Gamal',text:'Model '+N+' of the Prep 3 English exam models',url:url};
   if(navigator.share){navigator.share(data).catch(function(){})}
   else if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(function(){alert('Link copied: '+url)},function(){alert(url)})}
   else{alert(url)}
  };
  var rv=document.createElement('div');rv.id='p3review';rv.className='p3rev';rv.style.display='none';
  var res=$('result');res.parentNode.insertBefore(rv,res.nextSibling);
  if(!$('p3paper')){var pp=document.createElement('div');pp.id='p3paper';document.body.appendChild(pp)}
 }

 function replay(st){
  var mcs=qa('#exam .q'), opens=qa('#q2 .cell, #q3 .cell'), rws=qa('#q4 .cell'), fms=qa('#q5 .cell');
  (st.log||[]).forEach(function(a){
   try{
    if(a.k==='mc'){mcs[a.c].querySelectorAll('.opt')[a.o].click()}
    else if(a.k==='show'){opens[a.c].querySelector('button').click()}
    else if(a.k==='mark'){opens[a.c].querySelector(a.v==='y'?'.tick':'.cross').click()}
    else if(a.k==='rw'||a.k==='fm'){
     var card=(a.k==='rw'?rws:fms)[a.c];var inp=card.querySelector('input');inp.value=a.v;card.querySelector('button').click();
     if(a.mark){var b=card.querySelector(a.mark==='y'?'.tick':'.cross');if(b)b.click()}
    }
    else if(a.k==='dlg'){
     var ins=qa('#q6 input');a.vals.forEach(function(v,i){if(ins[i])ins[i].value=v});
     q('#q6 button').click();var sel=q('#q6 select');if(sel){sel.value=String(a.g);qa('#q6 button')[1].click()}
    }
    else if(a.k==='wr'){
     var ta=q('#q7 textarea');ta.value=a.text;ta.dispatchEvent(new Event('input'));
     q('#q7 button').click();
     var tk=qa('#q7 .tick');a.ticks.forEach(function(i){if(tk[i])tk[i].click()});
    }
   }catch(e){}
  });
 }

 var SHEET_URL='https://script.google.com/macros/s/AKfycbztlnm2QGd2GNUcYci3smIwk_mtSJOU23VjGCqEMHFNldBOGrT6_MZI-ZQl12sIBvYz/exec';
 var QUEUE='p3queue';

 function q_push(p){try{var q=JSON.parse(localStorage.getItem(QUEUE)||'[]');q.push(p);localStorage.setItem(QUEUE,JSON.stringify(q))}catch(e){}}
 function q_all(){try{return JSON.parse(localStorage.getItem(QUEUE)||'[]')}catch(e){return []}}
 function q_set(a){try{localStorage.setItem(QUEUE,JSON.stringify(a))}catch(e){}}
 /* One POST, one honest answer.
    'sent'     the sheet answered that it saved the row
    'rejected' the server answered and did not save it
    'offline'  the phone was not connected, so nothing was sent
    'unclear'  no readable answer, so we do not know */
 function post(p){
  return fetch(SHEET_URL,{method:'POST',mode:'cors',redirect:'follow',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(p)})
   .then(function(r){
     return r.text().then(function(t){
       if(!r.ok)return 'rejected';
       var j=null;try{j=JSON.parse(t)}catch(e){}
       if(j&&typeof j==='object'){
         if(j.ok===false||j.error)return 'rejected';
         return 'sent';
       }
       if(/<html|<body|script function not found/i.test(t||''))return 'rejected';
       return 'unclear';
     });
   },function(){return navigator.onLine===false?'offline':'unclear'});
 }
 function q_drop(p){try{q_set(q_all().filter(function(x){return JSON.stringify(x)!==JSON.stringify(p)}))}catch(e){}}
 function q_has(p){try{return q_all().some(function(x){return JSON.stringify(x)===JSON.stringify(p)})}catch(e){return false}}
 function flushQueue(){
  var a=q_all(); if(!a.length)return;
  a.forEach(function(p){
   try{post(p).then(function(v){
     if(v==='sent') q_drop(p);
   },function(){})}catch(e){}
  });
 }

 function resultsBox(n){
  var res=$('result'); if(!res) return;
  var old=document.getElementById('p3send'); if(old) old.parentNode.removeChild(old);
  var sent=false; try{sent=localStorage.getItem('p3sent_'+n)==='1'}catch(e){}
  var box=document.createElement('div'); box.id='p3send';
  box.style.cssText='margin:12px 0;padding:10px 14px;border:3px dashed #7c3aed;border-radius:16px;font-size:22px;text-align:left';
  var name=(($('nm')||{}).value||'').trim();
  var inner='<div style="margin-bottom:8px">Send my result to Mr Mohammed: <b>Model '+n+'</b>, <b>'+SC+' / '+TOT+'</b></div>';
  if(sent){
   inner+='<span id="p3sendnote" class="hint">Already sent. Thank you!</span>';
  } else {
   if(!name){inner+='<div style="margin-bottom:6px">Write your name so your teacher knows who sent it:</div><input id="p3name2" placeholder="Your name" style="font-size:22px;padding:8px;border:3px solid #7c3aed;border-radius:12px;font-weight:bold;color:#243056;margin-bottom:8px;width:100%;max-width:360px">'}
   inner+='<button class="btn sm" id="p3sendbtn">Send my result</button><div id="p3sendnote" class="hint" style="display:block;margin-top:8px"></div>';
  }
  box.innerHTML=inner;
  res.parentNode.insertBefore(box,res.nextSibling);
  var b=document.getElementById('p3sendbtn');
  if(b){b.onclick=function(){sendResult(n)}}
  try{ if(q_has({name:name,model:n,score:SC,total:TOT})){var nt0=document.getElementById('p3sendnote'); if(nt0)nt0.textContent='Not sent yet. Press Send my result.';} }catch(e){}
 }

 function sendResult(n){
  var b=document.getElementById('p3sendbtn'),note=document.getElementById('p3sendnote');
  if(!b||b.disabled)return;
  var nm2=document.getElementById('p3name2');
  var name=nm2?(nm2.value||'').trim():((($('nm')||{}).value||'').trim());
  if(!name){ if(note)note.textContent='Write your name first.'; if(nm2)nm2.focus(); return }
  b.disabled=true; if(note)note.textContent='Sending...';
  var payload={name:name,model:n,score:SC,total:TOT};
  try{
   post(payload).then(function(v){
    if(v==='sent'){
     try{localStorage.setItem('p3sent_'+n,'1')}catch(e){}
     q_drop(payload);
     if(note)note.textContent='Sent to Mr Mohammed. Thank you!';
     if(nm2&&nm2.parentNode)nm2.parentNode.removeChild(nm2);
    } else if(v==='rejected'){
     b.disabled=false;
     if(note)note.textContent='He did not get it. Press Send my result again.';
    } else if(v==='offline'){
     q_push(payload); b.disabled=false;
     if(note)note.textContent='No internet now. Your result is saved and will send when you are back online.';
    } else {
     q_push(payload); b.disabled=false;
     if(note)note.textContent='We could not confirm it reached him. It will try again next time you open the page.';
    }
   },function(){
    q_push(payload); b.disabled=false;
    if(note)note.textContent='We could not confirm it reached him. It will try again next time you open the page.';
   });
  }catch(e){ q_push(payload); b.disabled=false; if(note)note.textContent='We could not confirm it reached him. It will try again next time you open the page.' }
 }

 function autoSend(n){
  try{ if(localStorage.getItem('p3sent_'+n)==='1')return }catch(e){}
  var name=((($('nm')||{}).value)||'').trim();
  if(!name)return;
  var payload={name:name,model:n,score:SC,total:TOT};
  var say=function(txt){try{var nt=document.getElementById('p3sendnote'); if(nt)nt.textContent=txt}catch(e){}};
  try{
   post(payload).then(function(v){
    if(v==='sent'){
     try{localStorage.setItem('p3sent_'+n,'1')}catch(e){}
     q_drop(payload);
     say('Sent to Mr Mohammed. Thank you!');
     try{resultsBox(n)}catch(e){}
    } else if(v==='rejected'){
     say('Your result did not reach Mr Mohammed. Press Send my result.');
    } else if(v==='offline'){
     q_push(payload);
     say('No internet now. Your result is saved and will send when you are back online.');
    } else {
     q_push(payload);
     say('We could not confirm it reached him. It will try again next time you open the page.');
    }
   },function(){
    q_push(payload);
    say('We could not confirm it reached him. It will try again next time you open the page.');
   });
  }catch(e){ q_push(payload) }
 }

 function p3ModelEntered(n){
  try{
   var st=JSON.parse(localStorage.getItem(STORE+n)||'null');
   if(st&&st.timer&&st.timer.run&&st.timer.left>0){ENTERED_AT=0;return}
   ENTERED_AT=Date.now();
  }catch(e){ENTERED_AT=Date.now()}
 }
 window.p3ModelEntered=p3ModelEntered;

 var _guide17DialogueAnswers = {"0":"Medium, please / I want a medium size, please.","2":"Where is the fitting room? / Where can I try it?"};
function dialogueCandidates(raw){
 var value=String(raw==null?'':raw), parts=value.split(/\s+\/\s+/).map(function(x){return x.trim()}).filter(function(x){return x.length>0});
 if(parts.length===2 && /^[a-z]/.test(parts[1])){
  var words=parts[0].split(/\s+/);
  if(words.length>1)return [parts[0],words.slice(0,-1).join(' ')+' '+parts[1]];
 }
 return parts.length?parts:[value];
}
function dialogueComparable(raw){
 var s=String(raw==null?'':raw).toLowerCase().replace(/[\u2019\u2018`]/g,"'").replace(/[.,!?;:"\u201c\u201d()]/g,' ');
 var c={"i'm":"i am","you're":"you are","we're":"we are","they're":"they are","he's":"he is","she's":"she is","it's":"it is","that's":"that is","there's":"there is","here's":"here is","what's":"what is","who's":"who is","where's":"where is","when's":"when is","why's":"why is","how's":"how is","let's":"let us","i've":"i have","you've":"you have","we've":"we have","they've":"they have","i'll":"i will","you'll":"you will","we'll":"we will","they'll":"they will","he'll":"he will","she'll":"she will","i'd":"i would","you'd":"you would","we'd":"we would","they'd":"they would","he'd":"he would","she'd":"she would","won't":"will not","can't":"can not","shan't":"shall not"};
 s=s.replace(/\b[a-z]+(?:'[a-z]+)?\b/g,function(w){return c[w]||w});
 s=s.replace(/\b(would|had|could|should|must|did|does|do|is|are|was|were|has|have|can|will|shall|might|may|need)n'?t\b/g,'$1 not');
 return s.replace(/\s+/g,' ').trim();
}
function prepareDialogueAlternatives(){
 try{
  var guide=model(17);
  if(guide && guide.q6 && guide.q6.ans){
   Object.keys(_guide17DialogueAnswers).forEach(function(i){guide.q6.ans[parseInt(i,10)]=_guide17DialogueAnswers[i]});
  }
  MODELS.forEach(function(m){
   if(!m.q6 || !m.q6.ans)return;
   m.q6.ans.forEach(function(raw,i){
    var options=dialogueCandidates(raw);
    if(options.length<2)return;
    if(!m.q6.x)m.q6.x=[];
    var current=m.q6.x[i]||'';
    if(current.indexOf('الإجابات المقبولة:')<0){m.q6.x[i]=(current?current+' ':'')+'الإجابات المقبولة: '+options.join(' / ')}
   });
  });
 }catch(e){}
}
function migrateSavedDialogue(n){
 try{
  var key='p3lock_'+n, saved=JSON.parse(localStorage.getItem(key)||'null'), rec=saved&&saved['Q6 Dialogue'], m=model(n);
  if(!rec || !rec.v || !rec.res || !m || !m.q6 || !m.q6.ans)return;
  var changed=false;
  m.q6.ans.forEach(function(raw,i){
   if(!raw || String(raw).indexOf(' / ')<0)return;
   var student=rec.v[i], opts=dialogueCandidates(raw);
   if(opts.some(function(opt){return dialogueComparable(student)===dialogueComparable(opt)})){
    if(!rec.res[i] || !rec.res[i].ok){rec.res[i]={ok:true,exact:true,hit:[],missing:[],gmissing:[],short:false,need:0,total:0};changed=true}
   }
  });
  if(changed)localStorage.setItem(key,JSON.stringify(saved));
 }catch(e){}
}
function patchDialogue(n){
 try{
  var m=model(n), box=document.querySelector('#q6');
  if(!m || !m.q6 || !box)return;
  var confirm=Array.prototype.find.call(box.querySelectorAll('button'),function(b){return (b.textContent||'').trim()==='تأكيد الإجابة'});
  if(!confirm || confirm.dataset.dialogAlternativesPatched==='1')return;
  var original=confirm.onclick;
  if(typeof original!=='function')return;
  confirm.dataset.dialogAlternativesPatched='1';
  confirm.onclick=function(){
   var before=m.q6.ans.slice(), inputs=box.querySelectorAll('input');
   inputs.forEach(function(input,i){
    if(!before[i] || String(before[i]).indexOf(' / ')<0)return;
    var candidate=dialogueCandidates(before[i]).find(function(opt){return dialogueComparable(input.value)===dialogueComparable(opt)});
    if(candidate)m.q6.ans[i]=candidate;
   });
   try{return original.apply(this,arguments)}finally{m.q6.ans=before}
  };
 }catch(e){}
}
prepareDialogueAlternatives();

function afterBuild(n){
  N=n;LOG=[];stopTimer(true);
  try{ toolbar() }catch(e){}
  try{ var rv=$('p3review');if(rv){rv.style.display='none';rv.innerHTML=''} }catch(e){}
  try{
   var st=load();
   if(st){
    if(st.name&&$('nm')){$('nm').value=st.name;if($('nm2'))$('nm2').value=st.name}
    if(st.log&&st.log.length){LOG=st.log.slice();replay(st)}
    if(st.timer&&st.timer.run&&st.timer.left>0){startTimer(st.timer.left)}
   }
  }catch(e){}
  try{
   if(!TRUN){
    var _el=ENTERED_AT?Math.floor((Date.now()-ENTERED_AT)/1000):0;
    var _left=40*60-_el; if(_left<300)_left=300;
    startTimer(_left);
   }
  }catch(e){}
  ENTERED_AT=0;
  try{p3name();p3progress()}catch(e){}
 }

 // wrap build
 if(typeof window.build==='function'){
  var _b=window.build;
  window.build=function(n){migrateSavedDialogue(n);_b(n);afterBuild(n);patchDialogue(n)};
 }
 // record actions (after the site's own handlers)
 document.addEventListener('click',function(e){
  try{
  var t=e.target;
  var mcs=qa('#exam .q');
  var opt=t.closest?t.closest('.opt'):null;
  if(opt){
   var card=opt.closest('.q');var ci=mcs.indexOf(card);
   var oi=Array.prototype.indexOf.call(card.querySelectorAll('.opt'),opt);
   if(ci>-1){LOG.push({k:'mc',c:ci,o:oi});save()}return;
  }
  if(t.classList&&(t.classList.contains('tick')||t.classList.contains('cross'))){
   var v=t.classList.contains('tick')?'y':'n';
   var cell=t.closest('.cell');
   if(cell&&cell.closest('#q2,#q3')){var opens=qa('#q2 .cell, #q3 .cell');var i=opens.indexOf(cell);if(i>-1){LOG.push({k:'mark',c:i,v:v});save()}return}
   if(t.closest('#q7')){var tk=qa('#q7 .tick'),idx=tk.indexOf(t);var lastw=null;for(var j=LOG.length-1;j>=0;j--){if(LOG[j].k==='wr'){lastw=LOG[j];break}}if(lastw&&idx>-1){lastw.ticks.push(idx);save()}}
   return;
  }
  if(t.tagName==='BUTTON'){
   var txt=(t.textContent||'').trim();
   var cell2=t.closest('.cell');
   if(cell2&&cell2.closest('#q4')){
    var rws=qa('#q4 .cell'),i4=rws.indexOf(cell2);if(i4>-1){LOG.push({k:'rw',c:i4,v:cell2.querySelector('input').value,mark:null});save()}return;
   }
   if(cell2&&cell2.closest('#q5')){
    var fms=qa('#q5 .cell'),i5=fms.indexOf(cell2);if(i5>-1){LOG.push({k:'fm',c:i5,v:cell2.querySelector('input').value});save()}return;
   }
   if(cell2&&cell2.closest('#q2,#q3')){
    var opens2=qa('#q2 .cell, #q3 .cell'),i2=opens2.indexOf(cell2);
    if(i2>-1){LOG.push({k:'show',c:i2});save()}return;
   }
   if(t.closest('#q6')){
    if(/^Check my answers/.test(txt)){
     var vals=qa('#q6 input').map(function(x){return x.value});
     LOG.push({k:'dlg',vals:vals,g:null});save();return;
    }
    if(txt==='Go'){
     var last=null;for(var i=LOG.length-1;i>=0;i--){if(LOG[i].k==='dlg'){last=LOG[i];break}}
     if(last){last.g=parseInt(q('#q6 select').value,10)||0;save()}
     return;
    }
   }
   if(t.closest('#q7')&&/^Check my writing/.test(txt)){
    LOG.push({k:'wr',text:q('#q7 textarea').value,ticks:[]});save();return;
   }
   if(t.id==='fin'){setTimeout(function(){try{review(N)}catch(e){};try{autoSend(N)}catch(e){};try{resultsBox(N)}catch(e){}},30);return}
  }
  }catch(err){}
  // writing criteria ticks
  if(t.classList&&t.classList.contains('tick')&&t.closest('#q7')){
   var tk=qa('#q7 .tick'),idx=tk.indexOf(t);
   var lastw=null;for(var j=LOG.length-1;j>=0;j--){if(LOG[j].k==='wr'){lastw=LOG[j];break}}
   if(lastw&&idx>-1){lastw.ticks.push(idx);save()}
   return;
  }
 },false);

 // clear saved progress on "Try again" (capture runs before the button handler)
 document.addEventListener('click',function(e){
  var t=e.target;
  if(t.id==='again'){clearStore()}
 },true);

 // name field persistence
 document.addEventListener('input',function(e){
  if(e.target&&e.target.id==='nm'){save();p3name()}
 },false);

 // flush any unsent results on load
 try{flushQueue()}catch(e){}

 // first load: a model may already be open
 window.addEventListener('load',function(){
  setTimeout(function(){
   var ex=$('exam'),mt=$('mt');
   if(ex&&ex.style.display!=='none'&&mt&&mt.dataset&&mt.dataset.n){afterBuild(parseInt(mt.dataset.n,10))}
  },50);
 });
function clearInlineAlternativeNotes(){
 try{
  MODELS.forEach(function(m){
   if(!m.q6 || !m.q6.x)return;
   m.q6.x.forEach(function(x,i){
    if(typeof x!=='string')return;
    var at=x.indexOf(' الإجابات المقبولة:');
    if(at>=0)m.q6.x[i]=x.slice(0,at);
   });
  });
 }catch(e){}
}
clearInlineAlternativeNotes();
function patchDialogue(n){
 try{
  var m=model(n),box=document.querySelector('#q6');
  if(!m || !m.q6 || !box)return;
  function addAlternatives(fb){
   var answerBlocks=fb.querySelectorAll('.model');
   m.q6.ans.forEach(function(raw,i){
    var options=dialogueCandidates(raw),answerBlock=answerBlocks[i];
    if(options.length<2 || !answerBlock)return;
    var reason=answerBlock.nextElementSibling;
    if(!reason || !reason.classList || !reason.classList.contains('why')){
     reason=document.createElement('div');reason.className='why';reason.setAttribute('dir','rtl');
     answerBlock.parentNode.insertBefore(reason,answerBlock.nextSibling);
    }
    if(reason.querySelector('.dialog-alt-list'))return;
    var note=document.createElement('div');note.className='dialog-alt-list';note.setAttribute('dir','rtl');
    var label=document.createElement('b');label.style.color='#7c3aed';label.textContent='الإجابات المقبولة:';note.appendChild(label);
    options.forEach(function(option){
     var row=document.createElement('div');row.setAttribute('dir','ltr');row.style.direction='ltr';row.style.textAlign='left';row.style.marginTop='4px';row.textContent=option;note.appendChild(row);
    });
    reason.appendChild(note);
   });
  }
  function patchShow(){
   var show=Array.prototype.find.call(box.querySelectorAll('button'),function(b){return (b.textContent||'').trim()==='شوف الإجابة'});
   if(!show || typeof show.onclick!=='function' || show.dataset.dialogAltNotesPatched==='1')return;
   var oldShow=show.onclick;show.dataset.dialogAltNotesPatched='1';
   show.onclick=function(){var result=oldShow.apply(this,arguments),fb=box.querySelector('.fb');if(fb)addAlternatives(fb);return result};
  }
  var confirm=Array.prototype.find.call(box.querySelectorAll('button'),function(b){return (b.textContent||'').trim()==='تأكيد الإجابة'});
  if(confirm && confirm.dataset.dialogAlternativesPatched!=='1' && typeof confirm.onclick==='function'){
   var oldConfirm=confirm.onclick;confirm.dataset.dialogAlternativesPatched='1';
   confirm.onclick=function(){
    var before=m.q6.ans.slice(),inputs=box.querySelectorAll('input');
    inputs.forEach(function(input,i){
     if(!before[i] || String(before[i]).indexOf(' / ')<0)return;
     var candidate=dialogueCandidates(before[i]).find(function(option){return dialogueComparable(input.value)===dialogueComparable(option)});
     if(candidate)m.q6.ans[i]=candidate;
    });
    try{var result=oldConfirm.apply(this,arguments);patchShow();return result}finally{m.q6.ans=before}
   };
  }
  patchShow();
 }catch(e){}
}

})();

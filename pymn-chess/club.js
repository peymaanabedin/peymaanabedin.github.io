// developed by peymaan abedinpour peymaanabedinpour.ir
// PYMN Web 8.4 · Copyright 2026 Peymaan Abedinpour. All rights reserved.
const Club=(()=>{
 'use strict';
 const m=id=>document.getElementById(id),q=(s,p=document)=>Array.from(p.querySelectorAll(s));
 const el=(t,cls,text)=>{const a=document.createElement(t);if(cls)a.className=cls;if(text!==undefined)a.textContent=text;return a};
 const fa=n=>Number(n).toLocaleString('fa-IR',{useGrouping:false,maximumFractionDigits:1}),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fmt=s=>String(s||'').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069"[\]{}<>\\]/g,'').trim().slice(0,35);
 const svg=(d,extra='')=>'<svg class="icon '+extra+'" aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
 const cup=()=>svg('M7 3h10v6a5 5 0 0 1-10 0ZM7 5H3q0 6 5 6m9-6h4q0 6-5 6m-4 3v5m-5 2h10m-8 0 1-2h4l1 2');
 const star=()=>svg('M3 20h18M5 16V9m7 7V3m7 13v-5');
 const back=()=>svg('M4 12h16m-6-6 6 6-6 6');
 const profileName=()=>state.profile.name||'شما',idName=x=>x==='me'?profileName():seatName(x);
 const keys=()=>['me',...Object.keys(styles),'PYMN',...grandmasters];
 const makeId=()=>crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
 const colors=['#ff8334','#27bcb5','#a78efa','#ef6f92','#4e98ee','#dcae49','#83c979','#e07f5c','#7b9bea','#54bf9b'];
 const avatarNames=['رخ نارنجی','اسب دریا','شاه بنفش','سرباز صورتی','وزیر یخی','فیل طلایی','گربه','روباه','جغد','قورباغه','شیر','خرگوش','پنگوئن','پاندا','ربات','کاپیتان','یک‌شاخ','کوالا','ببر','فضانورد'];
 function avatar(i){
  i=Number.isInteger(i)&&i>=0&&i<20?i:0;
  const fill=colors[i%10],bg='#121f35',bright='#fff1dc',ink='#142039';
  const head=[
    'M12 44 9 24V13h10v7h8v-7h10v7h8v-7h10v11l-3 20Q32 61 12 44',
    'M13 48 10 30 20 18 17 7 29 14 39 11 52 23 54 39Q51 56 24 54Z',
    'M11 36Q11 18 27 20V14H21V8H27V3H37V8H43V14H37V20Q53 18 53 36V43Q32 65 11 43Z',
    'M13 42Q12 32 20 27Q11 7 32 7T44 27Q54 33 51 42Q48 55 32 55T13 42Z',
    'M12 47 6 14 21 24 32 6 43 24 58 14 52 47Q32 62 12 47',
    'M32 5Q59 27 51 45Q32 62 13 45Q5 27 32 5',
    'M10 41 9 8 25 18Q32 16 39 18L55 8 54 41Q32 64 10 41',
    'M8 13 25 19 39 19 56 13 51 40 32 56 13 40Z',
    'M9 15 23 18Q32 13 41 18L55 15V37Q53 56 32 56T9 37Z',
    'M8 42Q4 17 16 13Q24 10 28 19H36Q45 6 53 19L56 39Q54 55 32 55T8 42Z'
  ];
  const details=[
   '', 'M14 27 23 21 29 23','M18 25H46','M22 23Q32 27 42 23','M15 29H49','M39 16 31 26',
   'M10 37 19 40M54 37 45 40','M13 35 32 52 51 35','M29 39 32 44 35 39','M22 43Q32 49 42 43',
   'M17 22 25 24M47 22 39 24','M28 40 32 44 36 40','M26 40 32 46 38 40','M29 41 32 43 35 41','M17 25H47M28 47H36',
   'M9 26H55M32 13V21M28 17H36','M20 21Q26 16 33 18','M28 38V43Q32 47 36 43V38','M25 17 27 23 M32 14V22 M39 17 37 23 M12 37 17 39 M52 37 47 39','M14 45 22 50H42L50 45'
  ];
  const shapes=['<path d="M5 33 8 20 18 13 32 7 46 13 56 20 59 33 52 49 32 60 12 49Z" fill="#d35925"/>','<path d="M18 28Q8-4 21 5L30 24M34 23Q43-7 50 8L45 32" fill="'+bright+'"/>','','<path d="M21 15a8 8 0 1 0-10 12M43 15a8 8 0 1 1 10 12" fill="'+ink+'"/>','<path d="M32 7V22 M6 30V40 M58 30V40" stroke="'+bright+'" stroke-width="4"/><circle cx="32" cy="6" r="4" fill="'+fill+'"/>','<path d="M9 26V14L32 7 55 14V26" fill="'+bright+'"/>','<path d="M24 20 32 2 39 20" fill="#ffe1a5"/>','<g fill="'+fill+'"><circle cx="13" cy="24" r="12"/><circle cx="51" cy="24" r="12"/></g>','','<circle cx="32" cy="32" r="28" fill="#dae5f7"/><circle cx="32" cy="32" r="23" fill="'+bg+'"/>'];
  const frame=i<10?'<path d="'+head[i]+'" fill="'+fill+'"/>':'<rect x="11" y="15" width="42" height="39" rx="'+(i===14?10:18)+'" fill="'+([11,12,13].includes(i)?bright:fill)+'"/>';
  const mask=[8,13].includes(i)?'<g fill="'+ink+'"><circle cx="22" cy="33" r="9"/><circle cx="42" cy="33" r="9"/></g>':i===14||i===19?'<rect x="14" y="27" width="36" height="16" rx="8" fill="'+ink+'"/>':'';
  return '<svg class="pAvatar" viewBox="0 0 64 64" aria-hidden="true" style="--beat:'+((i%5)*.36)+'s"><circle cx="32" cy="32" r="32" fill="'+bg+'"/><circle cx="32" cy="32" r="30" fill="'+fill+'" opacity=".2"/><g class="bob">'+(shapes[i-10]||'')+frame+mask+'<path d="'+details[i]+'" fill="none" stroke="'+ink+'" opacity=".72" stroke-width="3" stroke-linecap="round"/><g class="wink" fill="'+(mask?bright:ink)+'"><circle cx="23" cy="34" r="3.2"/><circle cx="41" cy="34" r="3.2"/></g>'+([7,8,9,11,12,13,14,17,19].includes(i)?'':'<path d="M28 42Q32 46 36 42" stroke="'+ink+'" stroke-width="2.5" stroke-linecap="round" fill="none"/>')+'</g></svg>'
 }
 let state=null,live=null,studied=null,selected=0,displayed=null,draft=null,loadedBackup=null,change=null;
 function profileArt(id='me'){return id==='me'?avatar(state?.profile.avatar):seatIcon(id)}
 const defaultState=()=>({profile:{name:'',avatar:0},events:[],guided:false});
 const save=()=>PymnLibrary.state('club',state);
 function openBox(title,html,up=null,cls=''){
   if(cls==='tournament'){
     const view=!up?'':html.includes('id="cupName"')?'new':displayed;
     const section=view&&view!=='new'?html.match(/data-cup-tab="(\w+)" aria-pressed="true"/)?.[1]||'rank':'';
     CupPage.show(title,html,view,section);CupPage.live();return
   }
   const pane=m('clubBox');
   pane.className=cls;
   m('clubTitle').textContent=title;
   m('clubBack').hidden=!up;m('clubBack').onclick=up;
   m('clubContent').innerHTML=html;
   if(!pane.open){show('clubBox')}else m('clubTitle').focus({preventScroll:true});
   m('clubContent').scrollTop=0;
 }
 const closeBox=()=>m('clubBox').close();
 function btn(id,fn){m(id).onclick=fn}
 const button=(id,text,glyph='')=>'<button type="button" id="'+id+'">'+glyph+text+'</button>';
 const badge=(t,cls='')=>'<span class="pill '+cls+'">'+t+'</span>';
 const winSign=v=>(v>0?'+':v<0?'−':'')+fa(Math.abs(v));
 const seatLabel=x=>esc(idName(x));


 const eloBadge=k=>isGM(k)?'<bdi class="eloBadge peak" title="'+peakTip(k)+'" dir="rtl">'+peakText(k)+'</bdi>':'<bdi class="eloBadge" title="ریتینگ محلی" dir="ltr" aria-label="ریتینگ '+fa(rating(k))+'">'+fa(rating(k))+'</bdi>'; 

// Local Elo is a chronological fold of completed local games. Imported scores are ignored.
 const calibration={"Brilliant":{"rating":2535,"band":105,"n":48,"w":20,"d":11,"l":17,"pts":25.5,"sf":0.0,"nsf":2},"Artist":{"rating":2620,"band":110,"n":48,"w":27,"d":7,"l":14,"pts":30.5,"sf":0.5,"nsf":2},"Romantic":{"rating":2510,"band":105,"n":48,"w":20,"d":8,"l":20,"pts":24.0,"sf":0.5,"nsf":2},"Maestro":{"rating":2445,"band":105,"n":48,"w":15,"d":10,"l":23,"pts":20.0,"sf":0.0,"nsf":2},"Classical":{"rating":2510,"band":105,"n":48,"w":21,"d":6,"l":21,"pts":24.0,"sf":0.0,"nsf":2},"Fischer":{"rating":2510,"band":105,"n":48,"w":18,"d":12,"l":18,"pts":24.0,"sf":0.5,"nsf":2},"Kasparov":{"rating":2475,"band":105,"n":48,"w":18,"d":8,"l":22,"pts":22.0,"sf":0.0,"nsf":2},"Karpov":{"rating":2460,"band":105,"n":48,"w":15,"d":12,"l":21,"pts":21.0,"sf":0.5,"nsf":2},"Carlsen":{"rating":2600,"band":110,"n":48,"w":25,"d":9,"l":14,"pts":29.5,"sf":0.0,"nsf":2},"Alekhine":{"rating":2550,"band":105,"n":48,"w":22,"d":9,"l":17,"pts":26.5,"sf":0.0,"nsf":2},"Tal":{"rating":2510,"band":105,"n":48,"w":19,"d":10,"l":19,"pts":24.0,"sf":0.0,"nsf":2},"PYMN":{"rating":2475,"band":105,"n":48,"w":17,"d":10,"l":21,"pts":22.0,"sf":0.5,"nsf":2}};
 const seed=k=>profileRecords[k]?.LocalSeed??calibration[k]?.rating??1500;
 let scoredAt=-1,table=new Map(),entries=new Map(),assessing=null;
 const validResult=x=>['1-0','0-1','1/2-1/2'].includes(x);
 const pts=(result,side)=>result==='1/2-1/2'?.5:result===(side==='w'?'1-0':'0-1')?1:0;
 function opponents(g){
   if(!g||g.importedGame||!validResult(g.score)||g.practice)return null;
   if(g.rated)return g.rated;
   const meta=GamesPage.gameMeta(g);
   if(meta.matchup&&g.id&&!g.names&&!g.pgn.includes('[SetUp "1"]'))return meta.matchup;
   if(!g.userSide||!meta.style||g.pgn.includes('[SetUp "1"]'))return null;
   return {[g.userSide]:'me',[other(g.userSide)]:meta.style}
 }
 function ratings(){
   if(scoredAt===PymnLibrary.revision)return;
   scoredAt=PymnLibrary.revision;table.clear();entries.clear();
   for(const k of keys())table.set(k,{key:k,elo:seed(k),n:0,wins:0,draws:0,losses:0,change:0});
   const order=PymnLibrary.list().reverse();
   for(const g of order){
     const p=opponents(g);
     if(!p||!table.has(p.w)||!table.has(p.b)||p.w===p.b)continue;
     const w=table.get(p.w),b=table.get(p.b),actual=pts(g.score,'w'),expect=1/(1+10**((b.elo-w.elo)/400));
     const qual=g.quality;
     const bias=qual&&Number.isFinite(qual.w)&&Number.isFinite(qual.b)?Math.min(1,Math.max(-1,(qual.w-qual.b)/36)):0;
     const k=Math.min(w.n,b.n)<12?32:Math.min(w.n,b.n)<40?24:16;
     const raw=k*(actual-expect)*(1+Math.sign(actual-expect)*bias*.2);
     const delta=actual===.5?Math.round(raw):Math.sign(raw)*Math.max(1,Math.round(Math.abs(raw)));
     entries.set(g.id,{w:w.elo,b:b.elo,p,delta,qual});
     for(const [who,d,score] of [[w,delta,actual],[b,-delta,1-actual]]){
       who.n++;who.change=d;who.elo+=d;who[score===1?'wins':score===0?'losses':'draws']++
     }
   }
 }
 function rating(id){ratings();return table.get(id)?.elo??seed(id)}
 function deltaTag(v){return '<bdi class="gain '+(v>0?'up':v<0?'down':'')+'">'+winSign(v)+'</bdi>'}
 function tagFor(id){
   ratings();const r=entries.get(id);if(!r)return '';
   const user=r.p.w==='me'?'w':r.p.b==='me'?'b':'';
   return (user?[user]:['w','b']).map(c=>{
    const d=c==='w'?r.delta:-r.delta;
    return '<span>'+seatLabel(r.p[c])+' <bdi>'+fa(r[c]+d)+'</bdi> '+deltaTag(d)+'</span>'
   }).join('')
 }
 // developed by peymaan abedinpour peymaanabedinpour.ir
 function resultPlayer(c){
   const id=seat(c)||'me',won=outcome===(c==='w'?'1-0':'0-1'),drawn=outcome==='1/2-1/2';
   const card=m('final-'+c),name=seatLabel(id),text=drawn?'مساوی':won?'برنده':'بازنده';
   const side=c==='w'?'سفید':'سیاه';
   const trophy='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3.2 6.5 8 10l4-6.2 4 6.2 4.8-3.5-1.7 10.2H4.9zM5.5 18.2h13v2.3h-13z"/></svg>';
   card.classList.toggle('wonMatch',won);
   card.classList.toggle('shared',drawn);
   if(card.dataset.id!==id||card.dataset.outcome!==outcome||card.dataset.name!==name){
     card.dataset.id=id;card.dataset.name=name;card.dataset.outcome=outcome;
     card.setAttribute('aria-label',idName(id)+'، '+side+'، '+text);
     card.innerHTML='<div class="finalPortrait"><div class="portraitCrop">'+profileArt(id)+'</div>'+
      '<i class="playerStone '+c+'" aria-hidden="true"></i>'+
      (won||drawn?'<i class="prizeSeal">'+(won?trophy:'½')+'</i>':'')+'</div>'+
      '<strong class="finalName" dir="auto">'+name+'</strong><div class="finalElo"></div>'
   }
   const line=card.querySelector('.finalElo'),r=entries.get(gameId),change=r?(c==='w'?r.delta:-r.delta):0;
   const value=r?r[c]+change:rating(id);
   const score='<bdi>'+digitsFA(value)+'</bdi>'+(r&&change?deltaTag(change):'');
   if(line.innerHTML!==score)line.innerHTML=score;
   line.title='ریتینگ محلی '+digitsFA(value);line.setAttribute('aria-label',line.title+(change?'، تغییر '+winSign(change):''))
 }


 function resultRating(){
   ratings();m('eloResult').hidden=true;
   for(const c of ['w','b'])resultPlayer(c);
   const event=eventFor(gameId);
   m('returnCup').hidden=!event;
   const next=event&&nextMine(event);
   m('nextPersonal').hidden=!next;
   if(next){
     m('nextPersonal').innerHTML='بازی بعدی من · '+seatLabel(next.w==='me'?next.b:next.w)+icon('play');
     m('nextPersonal').onclick=()=>play(event,next)
   }
   m('again').hidden=!!event;
   if(event)m('returnCup').onclick=()=>{m('result').close();details(event)}
 }
 function players(){
   if(!state||!PymnLibrary.ready)return;
   ratings();
   const info=entries.get(gameId);
   const header=m('myAccount'),tip=profileName()+' · '+fa(rating('me'));
   if(header.title!==tip){header.title=tip;header.setAttribute('aria-label','پروفایل '+tip)}
   for(const id of ['above','below']){
     const row=m(id),c=row.dataset.color;if(!c)continue;
     const key=reviewInfo?info?.p[c]:(seat(c)||'me');
     let tag=row.querySelector('.rankElo');
     if(!tag){tag=el('bdi','rankElo');row.querySelector('strong').after(tag)}
     tag.hidden=!key;
     if(key){const value=isGM(key)?peakText(key):fa(rating(key));if(tag.textContent!==value)tag.textContent=value;tag.dir='rtl';tag.title=isGM(key)?peakTip(key):'ریتینگ محلی'}
   }
 }
 function entryMeta(){
   const p=pair?{...pair}:{[human]:'me',[other(human)]:gameStyle};
   const practice=lockedPly>0||rootFen!==init.fen();
   const info={practice,rated:validResult(outcome)&&!practice?p:null,author:profileName()};
   if(live){
    Object.assign(info,{eventId:live.event.id,round:live.match.round});
    if(outcome==='*'){
     snapshot();info.resume={...PymnLibrary.initial.game}
    }
   }
   return info
 }
 // A short stratified sample is used until a full analysis is available.
 async function assess(g,root,hist){
   if(!g?.rated||hist.length<2||g.quality||g.report?.complete||!globalThis.WebAssembly)return;
   const task=new PymnReview.Session(root,hist,'fast');
   assessing?.close();assessing=task;
   const timed=setTimeout(()=>task.close(),12000);
   try{
    await task.open();const scores={w:[],b:[]};
    const steps=Math.min(5,Math.floor(hist.length/2)),indices=new Set();
    for(let j=0;j<steps;j++){
      const pos=steps===1?0:Math.floor(j*(hist.length-2)/(steps-1));
      indices.add(pos);indices.add(pos+1)
    }
    for(const i of indices){
     if(task.cancelled||mode==='play')return;
     if(hist[i].trace?.book)continue;
     const a=await task.probe(i,1450),chosen=task.path[i];
     const pair=a.best===chosen?null:await task.probe(i,2200,a.best+' '+chosen,2);
     if(pair&&(pair.second===null||![pair.best,pair.other].includes(chosen)))continue;
     const loss=!pair||pair.best===chosen?0:Math.max(0,PymnReview.chance(pair.v)-PymnReview.chance(pair.second));
     scores[hist[i].color].push(Math.max(0,103.1668*Math.exp(-.04354*loss)-3.1669))
    }
    if(!scores.w.length||!scores.b.length)return;
    const avg=c=>scores[c].reduce((a,b)=>a+b,0)/scores[c].length;
    const cur=PymnLibrary.find(g.id);
    if(task.cancelled||!cur||cur.report?.complete||cur.pgn!==g.pgn)return;
    PymnLibrary.archive({...cur,quality:{w:avg('w'),b:avg('b'),source:'sample',size:indices.size}});
    if(gameId===g.id&&mode==='end'){players();resultRating()}
   }catch{}finally{clearTimeout(timed);task.close();if(assessing===task)assessing=null}
 }
 function afterFinish(){
   live=null;resultRating();players();
   const g=PymnLibrary.find(gameId);
   if(g)assess(g,rootFen,moves.slice())
 }
 function fullReview(r){
   if(!r?.complete||!r.stats)return;
   const current=PymnLibrary.find(r.id);
   if(!current||!opponents(current)||current.quality?.source==='review')return;
   PymnLibrary.archive({...current,quality:{source:'review',w:r.stats.w.accuracy,b:r.stats.b.accuracy}});
   if(gameId===r.id)players()
 }
 function ranking(){
   ratings();
   const rows=[...table.values()].sort((a,b)=>b.elo-a.elo||b.n-a.n);
   openBox('ریتینگ بازیکنان','<div class="clubHint">عدد «اوج» رکورد کلاسیک بازیکن واقعی است. رتبهٔ محلی از برآورد اولیه شروع می‌شود. برای آلخین تخمین تاریخی نمایش داده می‌شود. ریتینگ تو در ابتدا ۱۵۰۰ است. نتیجه، اختلاف ریتینگ و کیفیت بازی روی تغییر امتیاز اثر دارند. <a href="calibration.html" target="_blank" rel="noopener">نتایج و دامنهٔ تخمین</a></div><div class="scoreHead"><span>بازیکن</span><span>برد · مساوی · باخت</span><span>محلی</span></div>'+rows.map((s,i)=>'<div class="scoreLine '+(s.key==='me'?'self':'')+'"><div>'+profileArt(s.key)+'<div class="scoreName"><strong>'+seatLabel(s.key)+'</strong><small>'+(isGM(s.key)?peakText(s.key,true):'شروع '+fa(seed(s.key)))+'</small></div></div><bdi dir="rtl">'+[s.wins,s.draws,s.losses].map(fa).join(' · ')+'</bdi><div>'+'<bdi class="eloBadge">'+fa(s.elo)+'</bdi>'+(s.n?deltaTag(s.change):'')+'</div></div>').join('')+'<p class="clubHint">این امتیاز فقط به بازی‌های همین برنامه مربوط است. ورود فایل PGN یا مرور دوبارهٔ مسابقه امتیاز را تغییر نمی‌دهد.</p>',profile)
 }


// Annotated PGN uses standard numeric annotation glyphs and recursive variations.
 const motifs={quietMate:'حرکت آرام با تهدید مات اجباری',decoy:'انحراف مدافع و مات اجباری',prelude:'زمینه‌سازی برای یک قربانی',combination:'ترکیب چندحرکتی برای برتری مهره'};
 const words={brilliant:['درخشان','!!',3],excellent:['عالی','!',1],best:['بهترین','',0],good:['خوب','',0],inaccuracy:['کم‌دقتی','?!',6],mistake:['اشتباه','?',2],blunder:['بلاندر','??',4]};
 const comment=value=>String(value??'').replace(/[{}\r\n]/g,' ').trim();
 const evaluation=n=>Math.abs(n)>15000?'#'+(n<0?'-':'')+(20000-Math.abs(n)):(n/100).toFixed(2);
 const field=v=>String(v??'').replace(/[\r\n]/g,' ').replace(/\\/g,'\\\\').replace(/"/g,'\\"');
 function annotated(g,record){
  if(!record?.rows?.length||!g)return g?.pgn||'';
  const parsed=parseEntry(g),{tag,hist,root,score}=parsed;
  if(record.key!==root+'|'+hist.map(x=>x.uci).join(' '))return g.pgn;
  const tags={...tag,Result:score,Annotator:record.engineName||'PYMN '+(record.version||'Web'),PymnReviewVersion:record.version||'legacy',PymnAnalysis:record.rows.length+'/'+hist.length};
  if(!tags.Event)tags.Event='PYMN';
  if(root!==init.fen()){tags.SetUp='1';tags.FEN=root}
  const opening=GamesPage.describe(root,hist,parsed.g).opening;
  if(opening?.eco)tags.ECO=opening.eco;
  if(opening?.name)tags.Opening=opening.name;
  for(const c of ['w','b']){
    const s=record.stats?.[c]||PymnReview.stats(record.rows,c),title=c==='w'?'White':'Black';
    const mid=PymnReview.stats(record.rows,c,'middle');
    for(const [tag,grade] of [['Inaccuracies','inaccuracy'],['Mistakes','mistake'],['Blunders','blunder']])tags[title+tag]=String(s.counts[grade]||0);
    if(mid.moves){tags[title+'MiddleAccuracy']=String(mid.accuracy);tags[title+'MiddleACPL']=String(mid.acpl)}
    else{delete tags[title+'MiddleAccuracy'];delete tags[title+'MiddleACPL']}
    delete tags[title+"Accuracy"];delete tags[title+"ACPL"];if(s.accuracy!=null){tags[title+'Accuracy']=s.accuracy.toFixed(1);tags[title+'ACPL']=s.acpl.toFixed(1)}
  }
  const lines=Object.entries(tags).filter(([k,v])=>/^[A-Za-z0-9_]+$/.test(k)&&v!=null).map(([k,v])=>'['+k+' "'+field(v)+'"]');
  const comments=new Map(parsed.g.getComments().map(x=>[x.fen,x.comment]));
  const parts=[];
  for(let i=0;i<hist.length;i++){
    const move=hist[i],r=record.rows[i],fen=i?hist[i-1].after:root,num=fen.split(' ')[5],white=move.color==='w';
    const type=r&&!r.book&&!r.unscored&&words[r.grade];
    let text=num+(white?'. ':'... ')+move.san+(type?.[2]?' $'+type[2]:'');
    const notes=[],original=comments.get(move.after);
    if(original){
      const clean=original.includes('[%eval')?(original.match(/\[%(?:clk|emt|pymn|search)\b[^\]]*\]/gi)||[]).join(' '):original;
      if(clean)notes.push(comment(clean))
    }
    if(r){
      notes.push('[%eval '+evaluation(r.whiteAfter)+','+(r.afterDepth??r.depth)+']',r.book?'کتاب · خارج از آمار':r.unscored?'بدون ارزیابی مشترک':'[%accuracy '+r.accuracy.toFixed(1)+']',
        (type?.[0]||'')+' '+(type?.[1]||''),'ارزیابی سفید '+evaluation(r.whiteBefore)+' → '+evaluation(r.whiteAfter),
        ...(!r.book&&!r.unscored?['افت '+r.cpl+' صدم پیاده','افت شانس برد '+r.loss+'٪']:[]),'عمق '+(r.rootDepth||r.depth),
        ...(!r.book&&!r.unscored?['پیشنهاد '+comment(r.suggestion),'ادامه '+comment(r.line)]:[]));
      if(Object.hasOwn(motifs,r.idea))notes.push(motifs[r.idea]);
      if(r.offer?.line)notes.push('پذیرش قربانی '+comment(r.offer.line))
    }
    if(notes.length)text+=' {'+notes.join(' · ')+'}';
    if(r?.pv?.length&&!r.book&&!r.unscored&&r.best!==r.uci){
      const b=new Chess(fen),line=[];
      for(const u of r.pv){
        try{const prefix=b.turn()==='w'?b.moveNumber()+'. ':line.length?'':b.moveNumber()+'... ';line.push(prefix+b.move(u).san)}
        catch{break}
      }
      if(line.length)text+=' ('+line.join(' ')+')'
    }
    parts.push(text)
  }
  return lines.join('\n')+'\n\n'+parts.join('\n')+' '+score+'\n'
 }
 function exportStudy(copy=false){
   try{
     const record=Studio.record(),g=PymnLibrary.find(gameId);
     if(!g||!record?.rows.length)return toast('هنوز حرکتی تحلیل نشده است.');
     const pgn=annotated(g,record);
     if(copy)clip(pgn,m('copyNotes'));else download(pgn,'annotated-'+gameId)
   }catch{toast('ساخت فایل تحلیل انجام نشد.')}
 }
 function updateStudy(record){
   const n=record?.rows.length||0;
   for(const key of ['copyNotes','getNotes'])m(key).disabled=!n;
   m('noteCount').textContent=n===moves.length&&n?'همهٔ حرکت‌ها':fa(n)+' از '+fa(moves.length)+' نیم‌حرکت'
 }
 async function eventPgn(t,copy=false){
   const parts=[];
   try{
   for(const a of t.games){
    const mid=Air.unfinished(t,a);
    const current=a.id===gameId&&mode==='play'&&!reviewInfo&&moves.length?makePgn():'';
    const g=PymnLibrary.find(a.id),livePgn=current||mid;
    if(!livePgn&&!g){if(t.boards?.[a.id]?.moves?.length)throw Error('missing live record');continue}
    const bundle=!livePgn&&g?.report?await PymnLibrary.load(g.id):null;
    const r=bundle?.variants?.[pref.analysisEngine]||bundle;
    if(!livePgn&&g.report?.count&&!r)throw Error('missing analysis');
    const item=livePgn?{pgn:livePgn}:g;
    const parsed=parseEntry(item),tags={...parsed.tag};
    const content=livePgn||annotated(g,r);
    if(r?.rows?.length&&r.key!==parsed.root+'|'+parsed.hist.map(m=>m.uci).join(' '))throw Error('stale analysis');
    const body=content.trim().split(/\r?\n\s*\r?\n/);
    const header=body.shift().split(/\r?\n/);
    const result=livePgn?'*':g.score||parsed.score;
    if(!body.length||!/^(\*|1-0|0-1|1\/2-1\/2)$/.test(result)||!body.join('\n').trim().endsWith(result)||parsed.score!==result||
       !livePgn&&g.plies!=null&&g.plies!==parsed.hist.length)throw Error('inconsistent game');
    const meta={Event:t.name,Round:String(a.round),Result:result,PlyCount:String(parsed.hist.length),PymnTournament:t.id,PymnGameId:a.id,TimeControl:tags.TimeControl||String(t.minutes*60)};
    if(!tags.PymnCharacter)meta.PymnCharacter=a.w+' vs '+a.b;
    for(const [side,actor] of [['White',a.w],['Black',a.b]]){
      if(!tags[side]||tags[side]==='?')meta[side]=idName(actor);
      const profile=profileRecords[actor];if(!profile)continue;
      if(profile.peak_fide)meta[side+'PeakFide']=String(profile.peak_fide);
      for(const key of ['HistoricalPeakElo','TargetCalibrationElo'])meta[side+key]=tags[side+key]||String(profile[key]);
    }
    for(const [k,v] of Object.entries(meta)){
      const i=header.findIndex(line=>line.startsWith('['+k+' '));
      const value='['+k+' "'+field(v)+'"]';
      if(i>=0)header[i]=value;else header.push(value)
    }
    parts.push(header.join('\n')+'\n\n'+body.join('\n\n'))
   }
   }catch(error){console.warn('Tournament export',error);toast('اطلاعات یکی از بازی‌ها ناقص است. خروجی ناقص ساخته نشد.');return}

   if(!parts.length)return toast('ابتدا یک بازی انجام بده.');
   const file=parts.join('\n\n')+'\n';
   if(copy)clip(file,m('cupCopy'));else download(file,'tournament-'+t.id)
 }


// developed by peymaan abedinpour peymaanabedinpour.ir
// Only one side board computes at a time. Its workers and clocks never use the foreground game.
 const personal=a=>a.w==='me'||a.b==='me';
 const nextMine=t=>t?.suspended?null:t?.games.filter(a=>personal(a)&&!ended(a)).sort((a,b)=>priority(b)-priority(a))[0];
 const priority=a=>a.id===gameId&&mode==='play'?2:PymnLibrary.find(a.id)?.resume?1:0;
 const Air=(()=>{
   let liveBoard=null,viewing=null,reverseSide=false,follow=true,ply=0,stamp=0,lastPaint='',stopped=false;
   let lease=null,owner=false,waiting=false,competing=false;
   const active=()=>state?.events.find(x=>x.id===state.autoCup&&!x.suspended);
   const eligible=(t,a)=>!t?.suspended&&a&&!personal(a)&&!ended(a)&&!(mode==='play'&&gameId===a.id);
   const next=t=>t?.games.find(a=>eligible(t,a)&&a.id===t.airId)||t?.games.find(a=>eligible(t,a)&&(t.boards?.[a.id]||PymnLibrary.find(a.id)?.resume))||t?.games.find(a=>eligible(t,a));
   const duo=a=>seatLabel(a.w)+' <i>–</i> '+seatLabel(a.b);
   const face=(a,c)=>profileArt(a[c])+'<b>'+seatLabel(a[c])+'</b>';
   const sideName=k=>isGM(k)?'PYMN 7.2 - '+profiles[k][2]:k==='PYMN'?'PYMN 7.2':'pymn 6.5 - '+k;
   const personalClock=()=>mode==='play'&&!pair;
   function reconstruct(t,a){
     const old=PymnLibrary.find(a.id)?.resume;
     const saved=t.boards?.[a.id]||{moves:old?.moves?.slice()||[],clocks:old?.clocks?.slice()||[],traces:old?.traces?.slice()||[],date:old?.date||new Date().toLocaleDateString('sv-SE').replaceAll('-','.'),
       left:old?{...old.left}:{w:t.minutes*60000,b:t.minutes*60000},start:{w:rating(a.w),b:rating(a.b)}};
     const b=new Chess(),log=[];
     for(let i=0;i<saved.moves.length;i++){
       const u=saved.moves[i];log.push({...b.move(u),uci:u,afterClock:saved.clocks[i],trace:saved.traces?.[i]})
     }
     return {t,a,s:saved,b,log,players:{},busy:false,serial:0,tries:0,started:0,ready:false,done:false,failed:false}
   }
   function checkpoint(z){
     if(stopped||!z||z.done)return;
     (z.t.boards??={})[z.a.id]=z.s;save()
   }
   function stop(z){
     if(!z)return;
     clearTimeout(z.timer);clearTimeout(z.deadline);z.serial++;z.busy=false;z.started=0;z.ready=false;
     for(const w of Object.values(z.players))w.terminate();
     z.players={}
   }
   function park(){
     const z=liveBoard;if(!z)return;
     stop(z);checkpoint(z);liveBoard=null
   }
   function acquire(){
     if(!navigator.locks?.request){owner=true;return pump()}
     if(waiting)return;
     waiting=true;
     navigator.locks.request('pymn-sideboard',{ifAvailable:true},async lock=>{
       waiting=false;
       if(!lock){competing=true;refresh();return}
       if(stopped||!active())return;
       competing=false;owner=true;
       await new Promise(release=>{lease=release;pump()})
     }).catch(()=>{waiting=false;owner=true;pump()})
   }
   function relinquish(){lease?.();lease=null;owner=false}
   function activate(t,a=null,requested=false){
     if(stopped||!t||t.suspended||!state.events.includes(t))return;
     const x=eligible(t,a)?a:next(t);
     if(!x)return;
     if(liveBoard&&liveBoard.a.id!==x.id)park();
     t.airId=x.id;state.autoCup=t.id;if(requested)t.hold=false;
     save();pump()
   }
   function pump(){
     if(stopped)return;
     const t=active(),a=next(t);
     if(!a){
       if(t){delete t.airId;delete state.autoCup;save()}
       park();relinquish();refresh();return
     }
     if(!owner){acquire();return}
     if(liveBoard&&liveBoard.a.id===a.id)return refresh();
     park();
     const z=liveBoard=reconstruct(t,a);
     t.airId=a.id;checkpoint(z);
     if(m('castBox').open&&follow&&viewing?.t===t)viewing=z;
     refresh();
     if(!t.hold)load(z)
   }
   async function load(z){
     if(stopped||z!==liveBoard||z.t.hold||z.done)return;
     stop(z);
     const key=z.serial;z.failed=false;
     const current=()=>z===liveBoard&&key===z.serial&&!stopped;
     const ready=new Set();
     const problem=()=>{
       if(!current())return;
       stop(z);
       if(++z.tries<=2){z.timer=setTimeout(()=>load(z),700);return}
       z.failed=true;z.t.hold=true;checkpoint(z);refresh()
     };
     z.deadline=setTimeout(problem,45000);
     for(const c of ['w','b']){
       spawnPymn(z.tries===1?(pref.mode==='fast'?'js':'fast'):pref.mode,()=>{},isModel(z.a[c])).then(worker=>{
         if(!current()){worker.terminate();return}
         z.players[c]=worker;
         worker.onerror=e=>{e.preventDefault();problem()};
         worker.onmessage=({data:d})=>{
           if(!current()||z.t.hold)return;
           if(d.type==='error')return problem();
           if(d.type==='ready'){
             ready.add(c);
             if(ready.size===2){
               clearTimeout(z.deadline);z.ready=true;refresh();plan(z,125)
             }
             return
           }
           if(d.type!=='move'||!z.busy||z.step!==d.id||z.b.turn()!==c)return;
           clearTimeout(z.deadline);z.busy=false;
           const spent=Math.max(0,Number.isFinite(d.spent)?d.spent:performance.now()-z.started);
           z.started=0;
           if(z.s.left[c]<=spent){
             z.s.left[c]=0;
             const otherSide=other(c),canWin=z.b.board().flat().some(p=>p&&p.color===otherSide&&p.type!=='k')&&!z.b.isInsufficientMaterial();
             return finishBoard(z,canWin?otherSide:null,'پایان زمان '+colorFa(c))
           }
           let step;
           try{step=z.b.move(d.uci)}catch{return problem()}
           z.tries=0;z.s.left[c]-=spent;
           const trace=moveTrace(d);(z.s.traces??=[])[z.s.moves.length]=trace;
           z.log.push({...step,uci:d.uci,afterClock:z.s.left[c],trace});
           z.s.moves.push(d.uci);z.s.clocks.push(z.s.left[c]);
           if(z.s.moves.length===2&&d.source==='book'&&z.s.traces?.[0]?.source==='book')z.a.firstPair=z.s.moves.slice(0,2);
           if(z.b.isCheckmate())return finishBoard(z,c,'کیش‌ومات · برد '+seatName(z.a[c]));
           const drawn=z.b.isStalemate()?'پات':z.b.isThreefoldRepetition()?'تکرار سه‌باره':z.b.isInsufficientMaterial()?'کمبود مهره':z.b.isDrawByFiftyMoves()?'قانون پنجاه حرکت':PymnEndings.agreement(z.b);
           if(drawn)return finishBoard(z,null,'تساوی · '+drawn);
           checkpoint(z);refresh();plan(z,210)
         }
       }).catch(problem)
     }
   }
   function plan(z,ms){
     clearTimeout(z.timer);
     z.timer=setTimeout(()=>{
       if(z!==liveBoard||!z.ready||z.busy||z.t.hold||stopped)return;
       const c=z.b.turn(),rival=z.a[other(c)];
       z.step=++stamp;z.busy=true;z.started=performance.now();
       const earlier=z.s.moves.length===1?z.t.games.filter(a=>a.id!==z.a.id&&a.b===z.a.b&&a.firstPair?.[0]===z.s.moves[0]).map(a=>a.firstPair[1]):undefined;
       z.players[c].postMessage({id:z.step,style:z.a[c],earlier,versus:isGM(rival)?rival:'Auto',moves:z.s.moves,...z.s.left});
       const check=()=>{
         if(!z.busy||z!==liveBoard||stopped)return;
         if(document.hidden){z.deadline=setTimeout(check,15000);return}
         if(++z.tries>2){z.t.hold=true;z.failed=true;stop(z);checkpoint(z);refresh();return}
         load(z)
       };
       z.deadline=setTimeout(check,Math.max(16000,Math.min(90000,z.s.left[c]+5000)))
     },ms)
   }
   function pgn(z){
     const {t,a,s,log}=z,b=new Chess(),score=z.result||'*';
     b.header('Event',t.name,'Site','Local','Date',s.date,'Round',String(a.round),'White',sideName(a.w),'Black',sideName(a.b),
     'Result',score,'WhiteElo',String(s.start.w),'BlackElo',String(s.start.b),'WhiteType','program','BlackType','program',
     'TimeControl',String(t.minutes*60),'PlyCount',String(log.length),'PymnCharacter',a.w+' vs '+a.b,'PymnTakeback','off',
     'PymnTournament',t.id,'Termination',score==='*'?'unterminated':z.reason?.includes('زمان')?'time forfeit':'normal');
     traceTags(b,log,a);
     const head=b.pgn().split(/\r?\n/).filter(x=>x.startsWith('[')).join('\n');
     const digits=(n,k=2)=>String(n).padStart(k,'0');
     const san=log.map((mv,i)=>{
       const n=Math.floor(mv.afterClock||0);
       return (i&&i%6===0?'\n':'')+(i%2===0?(1+(i>>1))+'. ':'')+mv.san+(mv.afterClock==null?'':' {[%clk 0:'+digits(Math.floor(n/60000))+':'+digits(Math.floor(n/1000)%60)+'.'+digits(n%1000,3)+']'+traceComment(mv.trace)+'}')
     });
     return head+'\n\n'+san.join(' ')+' '+score+'\n'
   }
   function unfinished(t,a){
     if(!t.boards?.[a.id]||ended(a))return '';
     const z=liveBoard?.a===a?liveBoard:reconstruct(t,a);
     return z.log.length?pgn(z):''
   }
   function finishBoard(z,winner,why){
     if(liveBoard!==z||z.done||stopped)return;
     z.done=true;stop(z);
     const {a,t,s,b,log}=z;
     z.result=winner?(winner==='w'?'1-0':'0-1'):'1/2-1/2';z.reason=why;
     const entry={id:a.id,when:Date.now(),eventId:t.id,round:a.round,reason:why,style:'',userSide:'',side:'w',rated:{w:a.w,b:a.b},score:z.result,plies:log.length,minutes:t.minutes,left:{...s.left},pgn:pgn(z),card:GamesPage.describe(init.fen(),log,b)};
     PymnLibrary.archive(entry);
     delete t.boards[a.id];delete t.airId;liveBoard=null;save();
     players();GamesPage.refresh();
     const shown=CupPage.open();
     if(shown){
       const y=window.scrollY;
       if(m('cupContent')&&displayed===t.id)details(t,m('cupsPage').querySelector('[data-cup-tab][aria-pressed="true"]')?.dataset.cupTab);
       else if(m('cupsPage').dataset.view==='list')cupHome();
       window.scrollTo(0,y)
     }
     refresh();
     if(!assessing&&mode!=='play'&&!Studio.shown())assess(entry,init.fen(),log);
     setTimeout(()=>{if(!stopped&&active()===t&&!liveBoard)pump()},1100)
   }
   function toggle(){
     const z=liveBoard;if(!z||z.done)return;
     z.t.hold=!z.t.hold;
     if(z.t.hold)stop(z);else{z.tries=0;load(z)}
     checkpoint(z);refresh()
   }


   function refresh(){
     if(!state||stopped)return;
     const z=liveBoard,t=active(),a=z?.a||next(t);
     const hot=!!z&&!z.t.hold&&!z.done;
     for(const id of ['watchHome','watchShelf','watchSide']){
       const bt=m(id);bt.hidden=!a;
       if(!a)continue;
       const html='<span class="airLamp '+(hot?'hot':'')+'"></span>'+(id==='watchSide'?'':('<span class="airNames">'+duo(a)+'</span>'))+'<b>'+(competing?'تب دیگر':hot?'تماشای زنده':'ادامهٔ پخش')+'</b>';
       if(bt._content!==html){bt.innerHTML=html;bt._content=html}
       bt.title=seatName(a.w)+' · '+seatName(a.b);
     }
     m('parallelBar').hidden=!a&&m('liveCompetition').hidden;
     const card=m('sideCard');
     if(card){
       const tour=state.events.find(t=>t.id===displayed),current=next(tour);
       card.hidden=!current;
       if(current){
         const running=current.id===z?.a.id,stored=tour.boards?.[current.id];
         const last=running?z.log.at(-1)?.san:'';
         const html='<span><small><i class="airLamp '+(running&&hot?'hot':'')+'"></i>'+(running?(hot?'در حال پخش':'مکث'):'مسابقهٔ جانبی')+' · دور '+fa(current.round)+'</small><b>'+duo(current)+'</b></span><span><bdi dir="ltr">'+(last?esc(last):'')+'</bdi><strong>'+(running?'تماشا':stored?'ادامه':'پخش')+icon('play')+'</strong></span>';
         if(card._content!==html){card.innerHTML=html;card._content=html}
         card.onclick=()=>watch(tour,current);
       }
       for(const f of q('[data-air-game]',m('cupsPage'))){
         const active=f.dataset.airGame===z?.a.id;
         f.classList.toggle('nowPlaying',active);
         f.querySelector('bdi').textContent=active?(hot?'زنده':'مکث'):'در صف'
       }
       if(tour?.boards&&Object.values(tour.boards).some(s=>s.moves?.length)){
        m('cupDownload').disabled=false;m('cupCopy').disabled=false
       }
     }
     if(m('castBox').open&&viewing)paint()
   }
   function watch(t=active(),a=next(t)){
     if(!t||!a||t.suspended||!state.events.includes(t))return;
     if(liveBoard&&liveBoard.a.id!==a.id&&!confirm('مسابقهٔ در حال پخش ذخیره شود و این بازی جای آن را بگیرد؟'))return;
     if(liveBoard?.a.id!==a.id)activate(t,a,true);
     function open(){
       const z=liveBoard;
       if(!z||z.a.id!==a.id){toast(competing?'مسابقه در تب دیگری در جریان است.':'هنوز مسابقه‌ای شروع نشده است.');return}
       viewing=z;follow=true;reverseSide=false;lastPaint='';
       if(!m('castBox').open)show('castBox');
       paint()
     }
     if(liveBoard?.a.id===a.id)open();else setTimeout(open,220)
   }
   function clockAt(z,c){
     if(ply<z.log.length){
       for(let i=ply-1;i>=0;i--)if(z.log[i].color===c)return z.log[i].afterClock??z.t.minutes*60000;
       return z.t.minutes*60000
     }
     return Math.max(0,z.s.left[c]-(z.busy&&z.b.turn()===c?Math.max(0,performance.now()-z.started):0))
   }
   function clocks(){
     if(!viewing||!m('castBox').open)return;
     for(const id of ['airTop','airBottom']){
       const row=m(id),side=row.dataset.side,label=clockText(clockAt(viewing,side));
       if(row.lastChild&&row.lastChild.textContent!==label)row.lastChild.textContent=label
     }
     const back=m('castBack'),own=personalClock();
     const label=own?'بازگشت به بازی من · '+(game.turn()===human?'نوبت شما':'نوبت حریف')+'  '+clockText(timeLeft(human)):'بستن پخش';
     if(back.textContent!==label)back.textContent=label;
     back.classList.toggle('urgent',own&&game.turn()===human)
   }
   function paint(){
     const z=viewing,{t,a,s,log}=z,total=log.length;
     ply=follow?total:Math.min(ply,total);
     const current=ply===total,step=log[ply-1];
     const label=!current?'مرور':z.done?'پایان':t.hold?'مکث':z.ready?'زنده':'آماده‌سازی';
     m('airTitle').textContent=t.name+' · دور '+fa(a.round);
     m('airState').textContent=label;m('airState').classList.toggle('hot',label==='زنده');
     const key=[a.id,reverseSide,ply].join('.');
     if(lastPaint!==key){
       const animate=lastPaint===[a.id,reverseSide,ply-1].join('.');
       lastPaint=key;
       const b=current?z.b:new Chess(step?.after||init.fen()),grid=m('airGrid'),check=b.isCheck();
       if(!grid.childElementCount)for(let k=0;k<64;k++)grid.append(el('span','airSquare'+(((k>>3)+(k%8))%2?' darkSq':'')));
       for(let k=0;k<64;k++){
         const j=reverseSide?63-k:k,cell=grid.children[k],sq=qname(j%8,j>>3),pc=b.get(sq);
         cell.classList.toggle('lastAir',sq===step?.to||sq===step?.from);
         cell.classList.toggle('airCheck',check&&pc?.type==='k'&&pc.color===b.turn());
         const x=pc?pc.color+pc.type:'';
         if(cell.dataset.pc!==x||cell.dataset.sq!==sq){
           cell.dataset.pc=x;cell.dataset.sq=sq;
           cell.innerHTML=(pc?piece(pc.type,pc.color):'')+(k%8===0?'<em>'+sq[1]+'</em>':'')+(k>55?'<i>'+sq[0]+'</i>':'')
         }
         if(animate&&sq===step?.to&&pc&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
           const sign=reverseSide?-100:100;
           const dx=(abc.indexOf(step.from[0])-abc.indexOf(step.to[0]))*sign,dy=(Number(step.to[1])-Number(step.from[1]))*sign;
           cell.querySelector('svg')?.animate?.([{transform:'translate('+dx+'%,'+dy+'%)'},{transform:'translate(0,0)'}],{duration:186,easing:'cubic-bezier(.2,.72,.33,1)'})
         }
       }
       grid.dataset.fen=b.fen();grid.setAttribute('aria-label','مسابقهٔ '+seatName(a.w)+' و '+seatName(a.b)+' · '+(step?.san||'شروع بازی'))
     }
     for(const id of ['airTop','airBottom']){
       const row=m(id),c=(id==='airTop')!==reverseSide?'b':'w';
       if(row.dataset.seat!==a[c]||row.dataset.side!==c){
         row.dataset.side=c;row.dataset.seat=a[c];
         row.innerHTML='<i class="colorDot '+c+'"></i>'+face(a,c)+'<small>'+fa(s.start[c])+'</small><bdi dir="ltr"></bdi>'
       }
       row.classList.toggle('activeTurn',!z.done&&current&&z.b.turn()===c&&!t.hold)
     }
     const rail=m('airTrack');
     if(rail.dataset.game!==a.id){rail.replaceChildren();rail.dataset.game=a.id;rail.scrollLeft=0}
     for(let i=rail.childElementCount;i<total;i++){
       const bt=el('button','',(i%2?'':(1+(i>>1))+'. ')+log[i].san);bt.onclick=()=>seek(i+1);rail.append(bt)
     }
     rail.querySelector('.selected')?.classList.remove('selected');
     const bt=rail.children[ply-1];
     if(bt){bt.classList.add('selected');rail.scrollLeft=bt.offsetLeft-rail.clientWidth*.5+bt.offsetWidth/2}
     m('castPrev').disabled=!ply;m('castNext').disabled=current;
     m('castLive').textContent=!current?'بازگشت به زنده':z.done?'پایان':t.hold?'مکث':'زنده';
     m('castLive').disabled=current&&!z.done;
     m('castHold').disabled=z.done||z!==liveBoard;
     m('castHold').innerHTML=t.hold?icon('play'):'<svg class="icon" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke-width="3.5"/></svg>';
     m('castHold').setAttribute('aria-label',t.hold?'ادامهٔ مسابقه':'مکث مسابقه');
     m('castHold').title=m('castHold').getAttribute('aria-label');
     m('airCaption').textContent=z.failed?'بارگذاری ناموفق بود. برای تلاش دوباره روی ادامه بزن.':z.done?z.reason+' · '+z.result:!current?'در حال مرور · '+fa(ply)+' از '+fa(total)+' نیم‌حرکت':t.hold?'مسابقه را متوقف کرده‌ای.':!z.ready?'در حال آماده‌سازی بازیکنان…':personalClock()?'ساعت بازی خودت در حال اجراست.':'با بستن پخش، بازی در پس‌زمینه ادامه دارد.';
     clocks()
   }
   function seek(target){
     if(!viewing)return;
     ply=Math.max(0,Math.min(target,viewing.log.length));follow=ply===viewing.log.length;paint()
   }
   function boot(){
     for(const id of ['watchHome','watchShelf','watchSide'])btn(id,()=>watch());
     btn('castFlip',()=>{reverseSide=!reverseSide;paint()});
     btn('castNext',()=>seek(ply+1));btn('castPrev',()=>seek(ply-1));
     btn('castLive',()=>{if(liveBoard&&liveBoard!==viewing)viewing=liveBoard;seek(Infinity)});
     btn('castHold',toggle);btn('castClose',()=>m('castBox').close());
     btn('castBack',()=>{m('castBox').close();if(personalClock()){closeBox();CupPage.close('game');GamesPage.leave('game');window.scrollTo(0,0)}});
     let timer=0;
     m('castBox').addEventListener('close',()=>{if(!m('castBox').open){viewing=null;clearInterval(timer);timer=0}});
     m('castBox').addEventListener('toggle',()=>{if(m('castBox').open&&!timer)timer=setInterval(clocks,140)});
     window.addEventListener('pagehide',()=>{park();relinquish()});
     window.addEventListener('pageshow',e=>{if(e.persisted&&!stopped)pump()});
     document.addEventListener('visibilitychange',()=>{
       if(!document.hidden&&!stopped){
         if(competing||!liveBoard&&active())pump();
         if(liveBoard&&!liveBoard.busy&&liveBoard.ready&&!liveBoard.t.hold)plan(liveBoard,90);
         refresh()
       }
     });
     if(active())pump();
     else if(live&&!pair&&mode==='play')activate(live.event)
   }
   function detach(t){
     if(viewing?.t===t){viewing=null;m('castBox').close()}
     if(liveBoard?.t===t){
       const z=liveBoard;
       if(z.busy&&z.started){
         const c=z.b.turn();
         z.s.left[c]=Math.max(1,z.s.left[c]-Math.max(0,performance.now()-z.started))
       }
       park()
     }
     if(state.autoCup===t.id){
       delete state.autoCup;competing=false;relinquish()
     }
     refresh()
   }
   function suspend(){stopped=true;park();relinquish()}
   function restore(){stopped=false;pump()}
   return {detach,boot,watch,refresh,activate,unfinished,next,suspend,restore,active}
 })();


// Round-robin schedule. The local player is optional. IDs link back to the ordinary game history.
 const eventFor=id=>state?.events.find(t=>t.games.some(x=>x.id===id));
 const scoreOf=a=>PymnLibrary.find(a.id)?.score||'*';
 const ended=a=>validResult(scoreOf(a));
 const progress=t=>t.games.filter(ended).length;
 function findLive(id){
   const event=eventFor(id);
   live=event?{event,match:event.games.find(g=>g.id===id)}:null
 }
 function makeRounds(list,side,id){
   const circle=list.slice(),games=[];
   if(circle.length%2)circle.push(null);
   for(let r=1;r<circle.length;r++){
    for(let i=0;i<circle.length/2;i++){
     let w=circle[i],b=circle[circle.length-i-1];
     if(!w||!b)continue;
     if((i===0?r:i)%2===0)[w,b]=[b,w];
     if(w==='me'||b==='me'){
       const choice=side==='r'?((crypto.getRandomValues(new Uint8Array(1))[0]&1)?'w':'b'):side;
       if((w==='me')!==(choice==='w'))[w,b]=[b,w]
     }
     games.push({w,b,round:r,id:id+'-'+(games.length+1)})
    }
    circle.splice(1,0,circle.pop())
   }
   return games
 }
 function standings(t){
   const map=new Map(t.seats.map(key=>[key,{key,played:0,wins:0,draws:0,losses:0,points:0,sb:0}]));
   for(const a of t.games.filter(ended)){
     for(const side of ['w','b']){
       const s=map.get(a[side]),p=pts(scoreOf(a),side);
       s.played++;s.points+=p;s[p===1?'wins':p===0?'losses':'draws']++
     }
   }
   for(const a of t.games.filter(ended))for(const c of ['w','b'])map.get(a[c]).sb+=map.get(a[other(c)]).points*pts(scoreOf(a),c);
   return [...map.values()].sort((x,y)=>y.points-x.points||y.sb-x.sb||y.wins-x.wins)
 }
 function cupHome(){
   displayed=null;

   const active=state.events.filter(t=>!t.suspended&&progress(t)<t.games.length),held=state.events.filter(t=>t.suspended&&progress(t)<t.games.length),previous=state.events.filter(t=>progress(t)===t.games.length);
   function group(rows,heading){
    if(!rows.length)return '';
    return '<h3 class="groupHeading">'+heading+'</h3>'+rows.map(t=>{
     const n=progress(t),tot=t.games.length,rank=standings(t),top=rank.filter(r=>r.points===rank[0].points&&r.sb===rank[0].sb&&r.wins===rank[0].wins);
     return '<button class="pastCup" data-cup="'+esc(t.id)+'"><div><b>'+esc(t.name)+'</b>'+badge(n===tot?'پایان‌یافته':t.suspended?'متوقف شده':'در جریان',n===tot?'mint':t.suspended?'held':'')+'</div><small>'+new Date(t.created).toLocaleDateString('fa-IR')+' · '+fa(t.seats.length)+' بازیکن · '+fa(t.minutes)+' دقیقه</small><div class="cupMeter"><i style="width:'+n*100/tot+'%"></i></div><div><span>'+fa(n)+' از '+fa(tot)+' بازی</span><span>'+(n===tot?cup()+top.map(s=>seatLabel(s.key)).join('، '):'مشاهدهٔ جدول')+'</span></div></button>'+(t.suspended&&n<tot?'<button class="listContinue" data-resume-cup="'+esc(t.id)+'">'+icon('play')+'ادامهٔ تورنومنت</button>':'')
    }).join('')
   }
   openBox('تورنومنت‌ها',group(active,'در حال برگزاری')+group(held,'متوقف‌شده')+group(previous,'تاریخچهٔ تورنومنت‌ها')+(state.events.length?'':'<div class="cupEmpty">'+cup()+'<b>اولین جامت را بساز</b><span>خودت بازی کن یا رقابت استادها و سبک‌های PYMN را تماشا کن.</span><button class="primary full" id="makeCup">ساخت تورنومنت</button></div>'),null,'tournament');
   if(m('makeCup'))btn('makeCup',()=>createCup());
   q('[data-resume-cup]').forEach(b=>b.onclick=()=>toggleCup(state.events.find(t=>t.id===b.dataset.resumeCup),'rank'));
   q('[data-cup]').forEach(b=>b.onclick=()=>details(state.events.find(t=>t.id===b.dataset.cup)))
 }
 function createCup(){
   draft={name:'جام '+fa(state.events.length+1),minutes:pref.minutes,color:'r',user:true,selected:new Set(['Fischer','Tal'])};
   const choose=(key,label,row)=>'<div class="clubField" id="field-'+key+'"><b>'+label+'</b><div class="segments">'+row.map(([v,name])=>'<button type="button" data-'+key+'="'+v+'">'+name+'</button>').join('')+'</div></div>';
   const roster=list=>'<div class="roster">'+list.map(k=>'<button data-seat="'+k+'">'+profileArt(k)+'<span>'+seatLabel(k)+''+eloBadge(k)+'</span><i>'+icon('check')+'</i></button>').join('')+'</div>';
   openBox('تورنومنت تازه','<label class="clubField"><b>نام تورنومنت</b><input autocomplete="off" maxlength="35" id="cupName" value="'+esc(draft.name)+'"></label>'+
     choose('minutes','زمان هر بازیکن · دقیقه',[[1,'۱'],[3,'۳'],[5,'۵'],[10,'۱۰']])+
     choose('user','حضور شما',[['yes','بازی می‌کنم'],['no','فقط تماشا']])+
     choose('color','رنگ من در هر بازی',[['w','سفید'],['b','سیاه'],['r','تصادفی']])+
     '<h3 class="groupHeading">استادبزرگ‌ها</h3>'+roster(grandmasters)+'<h3 class="groupHeading">موتورها و سبک‌ها</h3>'+roster(['PYMN',...Object.keys(styles)])+
     '<p class="clubHint">هر دو بازیکن یک بار با هم بازی می‌کنند. بازی‌های تو پشت‌سرهم در دسترس‌اند. یک بازی دیگر هم‌زمان در پس‌زمینه اجرا می‌شود و تماشای آن اختیاری است.</p><div class="stickyFoot"><span id="cupSize"></span><button id="createCup" class="primary">قرعه‌کشی و ساخت</button></div>',cupHome,'tournament');
   const rebuild=()=>{
    for(const k of ['minutes','user','color','seat'])q('[data-'+k+']',m('cupsPage')).forEach(b=>{
     const v=b.dataset[k],selected=k==='seat'?draft.selected.has(v):k==='user'?(v==='yes')===draft.user:String(draft[k])===v;
     b.setAttribute('aria-pressed',String(selected));
     b.onclick=()=>{
      if(k==='seat'){if(selected)draft.selected.delete(v);else draft.selected.add(v)}
      else draft[k]=k==='minutes'?Number(v):k==='user'?v==='yes':v;
      rebuild()
     }
    });
    m('field-color').hidden=!draft.user;
    const n=draft.selected.size+Number(draft.user);
    m('cupSize').textContent=fa(n)+' بازیکن · '+fa(n*(n-1)/2)+' بازی';
    m('createCup').disabled=n<2
   };
   rebuild();
   btn('createCup',()=>{
    const id='cup-'+makeId(),roster=[...draft.selected];
    if(draft.user)roster.unshift('me');
    if(roster.length<2)return;
    const event={id,name:fmt(m('cupName').value)||draft.name,minutes:draft.minutes,seats:roster,color:draft.color,created:Date.now(),games:makeRounds(roster,draft.color,id)};
    state.events.unshift(event);save();Air.activate(event);details(event)
   })
 }
 function details(t,tab){
   if(!t)return cupHome();
   displayed=t.id;
   const order=standings(t),n=progress(t),total=t.games.length,first=order[0];
   const next=nextMine(t),side=Air.next(t);
   const same=next?.id===gameId&&mode==='play';
   const title=next?(same||PymnLibrary.find(next.id)?.resume?'ادامهٔ بازی من':'بازی بعدی من')+' · '+seatLabel(next.w==='me'?next.b:next.w):'';
   const winners=order.filter(x=>x.points===first.points&&x.sb===first.sb&&x.wins===first.wins);
   const summary=n<total?fa(n)+' از '+fa(total)+' بازی':('قهرمان'+(winners.length>1?'ان مشترک':'')+' · '+winners.map(s=>seatLabel(s.key)).join('، '));
   const slots=order.map((s,i)=>'<div class="standing '+(s.key==='me'?'self':'')+'"><span>'+fa(i+1)+'</span><span>'+profileArt(s.key)+'<b>'+seatLabel(s.key)+'</b></span><bdi>'+fa(s.played)+'</bdi><bdi dir="rtl">'+[s.wins,s.draws,s.losses].map(fa).join(' · ')+'</bdi><strong>'+fa(s.points)+'</strong></div>').join('');
   if(!tab)tab='rank';
   openBox(t.name,'<div class="cupTop"><div>'+badge(fa(t.minutes)+' دقیقه')+badge(fa(t.seats.length)+' بازیکن')+'</div><div>'+button('cupDownload','PGN',icon('down'))+button('cupCopy','کپی',icon('copy'))+'</div></div>'+
    '<div class="cupStatus">'+cup()+summary+'</div><div class="cupMeter"><i style="width:'+100*n/total+'%"></i></div>'+
    cupActions(t,n===total)+(t.suspended?'<p class="pausedNote">تورنومنت متوقف است. زمان و موقعیت بازی‌ها ذخیره شده‌اند.</p>':'')+
    (next?'<button id="nextCup" class="full primary">'+title+icon('play')+'</button>':side&&t.seats.includes('me')?'<p class="clubHint personalDone">بازی‌های تو تمام شده‌اند. می‌توانی از جدول خارج شوی و بعداً نتیجه را ببینی.</p>':'')+
    '<button id="sideCard" type="button" hidden></button>'+
    (side&&Air.active()!==t?'<button id="startSide" class="full">اجرای بازی‌ها در پس‌زمینه</button>':'')+
    '<div class="segments cupTabs">'+[['rank','جدول'],['games','بازی‌ها'],['plan','برنامه']].map(([k,v])=>'<button data-cup-tab="'+k+'" aria-pressed="'+(tab===k)+'">'+v+'</button>').join('')+'</div><div id="cupContent"></div>',cupHome,'tournament');
   const wrap=m('cupContent'),has=t.games.some(a=>a.id===gameId&&mode==='play'&&moves.length||PymnLibrary.find(a.id)||t.boards?.[a.id]?.moves?.length);
   if(m('pauseCup'))btn('pauseCup',()=>toggleCup(t,tab));
   btn('deleteCup',()=>requestErase(t));
   if(m('startSide'))btn('startSide',()=>{Air.activate(t,side,true);details(t,tab)});
   m('cupDownload').disabled=m('cupCopy').disabled=!has;
   btn('cupDownload',()=>eventPgn(t));btn('cupCopy',()=>eventPgn(t,true));
   if(next)btn('nextCup',()=>play(t,next));
   q('[data-cup-tab]').forEach(b=>b.onclick=()=>details(t,b.dataset.cupTab));
   if(tab==='rank'){
    wrap.innerHTML='<div class="standing columnNames"><span>#</span><span>بازیکن</span><span>بازی</span><span>برد · مساوی · باخت</span><span>امتیاز</span></div>'+slots+'<p class="clubHint">برد ۱ امتیاز و مساوی نیم امتیاز دارد. در تساوی، ابتدا مجموع امتیاز حریفان شکست‌خورده و نصف امتیاز حریفان مساوی‌شده، سپس تعداد برد تعیین‌کننده است.</p>';
   }else if(tab==='games'){
    const host=el('div','eventGames');wrap.append(host);
    if(!has)host.append(el('p','clubHint','هنوز بازی ثبت نشده است. در «برنامه» می‌توانی مسابقهٔ دلخواه را شروع کنی.'));
    for(const a of t.games){
     const g=PymnLibrary.find(a.id);if(!g)continue;
     const entry=GamesPage.row(g);host.append(entry.card);entry.render()
    }
    if(!host.childElementCount&&has)host.append(el('p','clubHint','هنوز هیچ مسابقه‌ای تمام نشده است. از «برنامه» بازی زنده را ببین.'))
   }else{
    let round=0;
    for(const a of t.games){
     if(round!==a.round)wrap.append(el('h3','groupHeading','دور '+fa(round=a.round)));
     const row=el('button','fixture');
     if(!ended(a)&&t.suspended)row.disabled=true;
     else if(!ended(a)&&!personal(a))row.dataset.airGame=a.id;
     const text=ended(a)?scoreOf(a):t.suspended?'متوقف':a.id===gameId&&mode==='play'||PymnLibrary.find(a.id)?.resume?'ادامه':a.w==='me'||a.b==='me'?'بازی':'تماشا';
     row.innerHTML='<span><i class="colorDot w"></i>'+seatLabel(a.w)+'</span><span><i class="colorDot b"></i>'+seatLabel(a.b)+'</span><bdi>'+text+'</bdi>';
     row.onclick=()=>ended(a)?loadEntry(PymnLibrary.find(a.id)):play(t,a);wrap.append(row)
    }
   }
   Air.refresh()
 }
 function play(t,a){
   if(!t||t.suspended||!state.events.includes(t)||!a||ended(a))return;
   if(!personal(a)&&!(mode==='play'&&a.id===gameId))return Air.watch(t,a);
   if(mode==='play'){
    if(a.id===gameId){closeBox();CupPage.close('game');GamesPage.leave('game');return}
    if(!confirm('بازی جاری ذخیره شود و مسابقهٔ انتخاب‌شده شروع شود؟'))return;
    if(!saveEntry())return
   }
   const old=PymnLibrary.find(a.id)?.resume;
   closeBox();CupPage.close('game');GamesPage.leave('game');m('result').close();wakeSound();
   reset(true);live={event:t,match:a};gameId=a.id;
   const color=a.w==='me'?'w':a.b==='me'?'b':'-';
   human=color;pair=color==='-'?{w:a.w,b:a.b}:null;gameStyle=pair?a.w:a[other(color)];
   gameMinutes=t.minutes;remaining={w:t.minutes*60000,b:t.minutes*60000};
   gameDate=new Date().toLocaleDateString('sv-SE').replaceAll('-','.');
   mode='play';reverse=human==='b';allowUndo=false;
   if(old){
    for(let i=0;i<old.moves.length;i++){
     const u=old.moves[i],mv=game.move(u);
     moves.push({...mv,uci:u,before:old.times[i],afterClock:old.clocks[i],trace:old.traces?.[i]})
    }
    view=moves.length;remaining={...old.left};gameDate=old.date;reverse=!!old.reverse;sourceInfo=old.sourceInfo||null
   }
   if(workerKey!==lineup().join('/')||!worker)mkWorker();
   Air.activate(t);turnStart=readied?now():0;draw();snapshot();sound('start');think();window.scrollTo(0,0)
 }
 function exitLive(){
   if(!live||mode!=='play')return false;
   const event=live.event;
   if(!saveEntry())return true;
   reset();details(event,'plan');return true
 }
 function decorate(card,g){
   const event=g.eventId?eventFor(g.id):null;
   if(event){
     const tip=el('span','cupChip','تورنومنت · دور '+fa(g.round));
     tip.title=event.name;tip.prepend(fr(cup()));card.querySelector('.gameFlags').append(tip);
     const button=el('button','cupReturn');button.innerHTML=cup()+esc(event.name)+back();
     button.onclick=()=>details(event);card.append(button);
   }
   ratings();
   const ratingInfo=entries.get(g.id);
   const summary=card.querySelector('.summaryGame');
   const top=summary.querySelector('.gameTop');
   const facts=summary.querySelector('.gameFacts'),flags=summary.querySelector('.gameFlags');
   const detail=el('span','openingInfo'),line=summary.querySelector('.openingLine');
   const bottom=el('span','cardMeta');
   detail.append(line,summary.querySelector('.fullLine'));
   const grid=card.querySelector('.openGame');
   grid.prepend(top);
   bottom.append(flags,facts);
   grid.append(detail,bottom);
   for(const c of ['w','b']){
     const row=summary.querySelector('.name-'+c),name=row.querySelector('bdi'),bot=row.querySelector('.engineChip');
     name.title=name.textContent;
     if(bot){
       bot.title='موتور';bot.setAttribute('aria-label','موتور');
       bot.replaceChildren(fr(icon('cpu')));
       name.after(bot)
     }
     if(ratingInfo){
       const d=c==='w'?ratingInfo.delta:-ratingInfo.delta;
       const tag=el('span','lineRating');
       tag.innerHTML='<bdi title="امتیاز محلی شبیه‌ساز" class="eloBadge" dir="rtl">'+(isGM(ratingInfo.p[c])?'محلی ':'')+fa(ratingInfo[c])+'</bdi>'+deltaTag(d);
       row.append(tag)
     }
   }
 }
 function fr(html){const t=el('span');t.innerHTML=html;return t.firstElementChild}
 function addTags(g){
   const event=live?.event||eventFor(gameId),match=live?.match||event?.games.find(a=>a.id===gameId);
   if(event&&match){
    g.setHeader('Event',event.name);g.setHeader('Round',String(match.round));
    g.setHeader('PymnTournament',event.id)
   }
   if(!pair)g.setHeader('PymnUserSide',human);
   ratings();const saved=entries.get(gameId);
   for(const c of ['w','b'])g.setHeader(c==='w'?'WhiteElo':'BlackElo',String(saved?.[c]??rating(seat(c)||'me')))
 }


 function refreshUser(){
   const b=m('myAccount');
   b.innerHTML=avatar(state.profile.avatar);
   b.title=profileName()+' · '+fa(rating('me'));b.setAttribute('aria-label','پروفایل '+b.title)
 }
 function profile(){

   ratings();const me=table.get('me');selected=state.profile.avatar;
   openBox('پروفایل من','<div class="identity"><div id="portrait">'+avatar(selected)+'</div><div><b>'+seatLabel('me')+'</b><span>'+fa(me.n)+' بازی امتیازی</span></div><div class="mainElo"><small>ریتینگ محلی</small><strong>'+fa(me.elo)+'</strong>'+deltaTag(me.change)+'</div></div>'+
    '<div class="myNumbers">'+['برد','مساوی','باخت'].map((s,i)=>'<div>'+s+'<b>'+fa([me.wins,me.draws,me.losses][i])+'</b></div>').join('')+'</div>'+
    '<div class="quickLinks">'+button('rankTable','رتبه‌بندی',star())+button('myCups','تورنومنت‌ها',cup())+'</div>'+
    '<label class="clubField"><b>نام نمایشی</b><input id="myName" dir="auto" maxlength="30" value="'+esc(state.profile.name)+'" placeholder="نام شما" autocomplete="off"></label><div class="avatarTop"><b>انتخاب آواتار</b><span id="avatarName"></span></div><div id="faceGrid">'+avatarNames.map((s,i)=>'<button data-face="'+i+'" aria-label="'+s+'">'+avatar(i)+'</button>').join('')+'</div>'+
    '<button id="saveMe" class="primary full">'+icon('check')+'ذخیرهٔ پروفایل</button>'+
    '<div class="accountTools">'+button('dataPanel','پشتیبان و بازنشانی',icon('down'))+button('howTo','راهنمای نصب',icon('install'))+button('aboutMe','دربارهٔ برنامه',icon('info'))+'</div>',null,'userCard');
   function choose(i){
    selected=i;m('portrait').innerHTML=avatar(i);m('avatarName').textContent=avatarNames[i];
    q('#faceGrid button').forEach((b,k)=>{b.setAttribute('aria-pressed',String(i===k));b.onclick=()=>choose(k)})
   }
   choose(selected);
   btn('saveMe',()=>{state.profile={name:fmt(m('myName').value),avatar:selected};save();refreshUser();closeBox();draw();toast('پروفایل ذخیره شد.')});
   btn('rankTable',ranking);btn('myCups',cupHome);btn('dataPanel',backupPage);
   btn('howTo',()=>installGuide(false));btn('aboutMe',()=>{closeBox();show('credits')})
 }
 function validate(data){
   const check=x=>{if(!x)throw Error('پروندهٔ پشتیبان معتبر نیست. هیچ تغییری اعمال نشد.')};
   check(data?.format==='PYMN'&&data.version===1&&data.state&&Array.isArray(data.games)&&Array.isArray(data.reviews));
   const c=data.state.club;
   check(c?.profile&&Number.isInteger(c.profile.avatar)&&c.profile.avatar>=0&&c.profile.avatar<20&&typeof c.profile.name==='string'&&Array.isArray(c.events));
   c.profile.name=fmt(c.profile.name);
   const ids=new Set(),known=new Set(),matches=new Map(),games=new Map();
   const legalId=x=>typeof x==='string'&&x.length>0&&x.length<180&&!/[<>"'\r\n]/.test(x);
   for(const t of c.events){
    check(legalId(t.id)&&!known.has(t.id)&&typeof t.name==='string'&&fmt(t.name)&&Number.isFinite(t.created)&&[1,3,5,10].includes(t.minutes));
    t.name=fmt(t.name);known.add(t.id);
    check(Array.isArray(t.seats)&&t.seats.length>=2&&t.seats.every(k=>keys().includes(k))&&new Set(t.seats).size===t.seats.length);
    check(Array.isArray(t.games)&&t.games.length===t.seats.length*(t.seats.length-1)/2);
    const pairs=new Set();
    for(const a of t.games){
     check(legalId(a.id)&&!matches.has(a.id)&&a.w!==a.b&&t.seats.includes(a.w)&&t.seats.includes(a.b)&&Number.isInteger(a.round)&&a.round>0);
     const key=[a.w,a.b].sort().join('/');check(!pairs.has(key));pairs.add(key);
     matches.set(a.id,t.id)
    }
   }
   check(!c.autoCup||known.has(c.autoCup));
   for(const t of c.events){
     check(t.suspended===undefined||typeof t.suspended==='boolean');
    if(t.suspended)check(c.autoCup!==t.id);
    if(t.parkedId)check(matches.get(t.parkedId)===t.id);
    if(t.airId)check(matches.get(t.airId)===t.id);
     if(t.boards)for(const [id,v] of Object.entries(t.boards)){
       const a=t.games.find(x=>x.id===id);check(a&&!personal(a)&&v&&Array.isArray(v.moves)&&Array.isArray(v.clocks)&&v.moves.length===v.clocks.length&&v.moves.length<2500&&typeof v.date==='string');
       check(['w','b'].every(c=>Number.isFinite(v.start?.[c])&&Number.isFinite(v.left?.[c])&&v.left[c]>=0));
       const test=new Chess();for(const mv of v.moves){check(typeof mv==='string'&&/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(mv));test.move(mv)}
       check(!test.isGameOver()&&v.clocks.every(n=>n===null||Number.isFinite(n)))
     }
   }
   function validState(st){
    if(st===null)return;
    check(st&&['end','play','review'].includes(st.mode)&&legalId(st.gameId));
    if(st.mode==='review'){check(typeof st.reviewInfo?.source==='string');parseEntry({pgn:st.reviewInfo.source});return}
    check(['b','w','-'].includes(st.human)&&Array.isArray(st.moves)&&st.moves.length===st.times?.length&&st.moves.length===st.clocks?.length&&Number.isFinite(st.left?.w)&&Number.isFinite(st.left?.b));
    check(st.human==='-'?usePair(st.pair):!st.pair);
    check(st.moves.length<=2500&&st.times.every(v=>Number.isFinite(v?.w)&&Number.isFinite(v.b))&&st.clocks.every(x=>x==null||Number.isFinite(x)));
    const b=new Chess(st.rootFen);for(const move of st.moves){check(typeof move==='string');b.move(move)}
   }
   for(const g of data.games){
    check(legalId(g.id)&&!ids.has(g.id)&&typeof g.pgn==='string'&&g.pgn.length<=600000);
    check(!g.eventId||matches.get(g.id)===g.eventId);
    if(g.resume){validState(g.resume);check(g.resume.gameId===g.id)}
    if(g.rated)check(keys().includes(g.rated.w)&&keys().includes(g.rated.b)&&g.rated.w!==g.rated.b);
    if(g.quality)check(['w','b'].every(k=>(g.quality.source==='review'&&g.quality[k]===null)||(Number.isFinite(g.quality[k])&&g.quality[k]>=0&&g.quality[k]<=100.01)));
    const parsed=parseEntry(g);if(g.score)check(g.score===parsed.score);
    g.card=GamesPage.describe(parsed.root,parsed.hist,parsed.g);delete g.report;
    ids.add(g.id);games.set(g.id,g)
   }
   for(const r of data.reviews){
    const g=games.get(r.id);check(g&&!g.report&&Array.isArray(r.rows)&&r.rows.length<=r.total);
    const p=parseEntry(g);
    check(r.key===p.root+'|'+p.hist.map(x=>x.uci).join(' ')&&r.total===p.hist.length&&(!r.complete||r.total===r.rows.length));
    for(let i=0;i<r.rows.length;i++){
     const row=r.rows[i];check(row.ply===i+1&&row.uci===p.hist[i].uci&&Object.hasOwn(words,row.grade)&&Array.isArray(row.pv)&&
      row.pv.every(u=>/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u))&&['accuracy','cpl','loss','whiteBefore','whiteAfter'].every(k=>Number.isFinite(row[k])))
    }
    if(r.variants){
      for(const [name,v] of Object.entries(r.variants)){
       check(['pymn','sf19'].includes(name)&&v.engine===name&&v.version===PymnReview.versionFor(name)&&v.id===r.id&&v.key===r.key&&v.total===r.total&&!v.variants&&Array.isArray(v.rows)&&v.rows.length<=r.total&&(!v.complete||v.rows.length===v.total));
       for(const [i,row] of v.rows.entries())check(row.ply===i+1&&row.uci===p.hist[i].uci&&Object.hasOwn(words,row.grade)&&Array.isArray(row.pv)&&row.pv.every(u=>/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u))&&['accuracy','cpl','loss','whiteBefore','whiteAfter'].every(k=>Number.isFinite(row[k])))
      }
    }
    if(r.complete)r.stats={w:PymnReview.stats(r.rows,'w'),b:PymnReview.stats(r.rows,'b')};
    g.report={complete:r.complete,version:r.version,count:r.rows.length,total:r.total}
   }
   check(data.state.prefs===null||(data.state.prefs&&typeof data.state.prefs==='object'&&!Array.isArray(data.state.prefs)));data.state.prefs=defaults(data.state.prefs);validState(data.state.game);
   return data
 }
 async function backup(){
   if(!state)return;
   const target=m('backupState');
   try{
    target.textContent='در حال جمع‌آوری بازی‌ها و گزارش‌ها…';
    snapshot();if(Studio.shown())await Studio.checkpoint();
    const obj=await PymnLibrary.dump();
    const link=document.createElement('a');
    const blob=new Blob([JSON.stringify(obj)],{type:'application/json'});
    link.href=URL.createObjectURL(blob);link.download='pymn-backup-'+new Date().toISOString().slice(0,10)+'.json';
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    target.textContent='پشتیبان آماده شد · '+fa(obj.games.length)+' بازی، '+fa(obj.reviews.length)+' گزارش'
   }catch{target.textContent='دریافت پشتیبان انجام نشد.'}
 }
 function confirmData(data){
   const action=data?'بازگردانی پشتیبان':'بازنشانی کارخانه';
   openBox(action,'<p class="clubHint">'+(data?fa(data.games.length)+' بازی، '+fa(data.reviews.length)+' گزارش و '+fa(data.state.club.events.length)+' تورنومنت از فایل جایگزین اطلاعات فعلی می‌شود.':'همهٔ بازی‌ها، آنالیزها، تورنومنت‌ها، ریتینگ، پروفایل و تنظیمات PYMN در این مرورگر پاک می‌شود. برنامهٔ نصب‌شده و فایل‌های پشتیبان روی دستگاه باقی می‌مانند.')+'</p><p class="warning">برگشت این تغییر فقط با فایل پشتیبان ممکن است.</p><div id="backupState" role="status"></div><div class="quickLinks">'+button('abortData','انصراف')+button('acceptData',data?'جایگزین کن':'همه را پاک کن')+'</div>',backupPage);
   btn('abortData',backupPage);
   btn('acceptData',async()=>{
    m('acceptData').disabled=true;
    try{
     Air.suspend();assessing?.close();Studio.suspend();
     await PymnLibrary.replace(data);
     history.replaceState(null,'',location.pathname+location.search);location.reload()
    }catch(e){Air.restore();m('backupState').textContent=e.message||'تغییر ذخیره نشد.';m('acceptData').disabled=false}
   })
 }
 function backupPage(){
  openBox('مدیریت داده‌ها','<div class="clubHint">پروفایل، تنظیمات، بازی جاری، آرشیو، آنالیزها، تورنومنت‌ها و داده‌های ریتینگ داخل یک فایل JSON ذخیره می‌شوند. فایل را در جای امن نگه دار.</div><div class="accountTools">'+button('backupBtn','دریافت پشتیبان',icon('down'))+button('restoreBtn','بازگردانی از فایل',icon('return-clock'))+'</div><input type="file" hidden id="restoreFile" accept=".json,application/json"><p id="backupState" role="status"></p><button id="wipeBtn" class="full">بازنشانی کارخانه</button>',profile);
  btn('backupBtn',backup);btn('wipeBtn',()=>confirmData(null));
  btn('restoreBtn',()=>m('restoreFile').click());
  m('restoreFile').onchange=async e=>{
    const f=e.target.files?.[0];if(!f)return;
    const label=m('backupState');label.textContent='در حال بررسی فایل…';
    try{
     await new Promise(ok=>setTimeout(ok,25));
     const data=validate(JSON.parse(await f.text()));
     if(label.isConnected&&m('clubBox').open)confirmData(data)
    }catch{label.textContent='فایل پشتیبان قابل خواندن نیست. داده‌های فعلی حفظ شد.';e.target.value=''}
  }
 }
 function installGuide(first=false){
   const ios=/iPhone|iPod|iPad/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
   const app=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
   openBox('نصب برنامه','<div class="intro"><img src="assets/rook.png" alt=""><div><b>PYMN</b><span>شطرنج و آنالیز روی دستگاهت</span></div></div><div class="segments">'+button('iosHelp','آیفون و آیپد')+button('andHelp','اندروید')+'</div><ol id="instructions"></ol><p class="clubHint" id="installMemo"></p><button id="installNative" class="full" hidden>نصب روی دستگاه</button><button class="primary full" id="guideDone">'+(first?'ورود به بازی':'متوجه شدم')+'</button>',null,'installBox');
   const select=i=>{
     m('iosHelp').setAttribute('aria-pressed',String(i));m('andHelp').setAttribute('aria-pressed',String(!i));
     const steps=i?['سایت بازی را در Safari باز کن.','روی اشتراک‌گذاری (Share) بزن. در بعضی چیدمان‌ها ابتدا منوی بیشتر را باز کن.','گزینهٔ Add to Home Screen را انتخاب کن. اگر آن را نمی‌بینی، از Edit Actions به فهرست اضافه‌اش کن.','در صورت نمایش، Open as Web App را روشن کن. نام PYMN را تأیید کن و Add را بزن.']:['نشانی بازی را در Chrome باز کن.','کنار نوار آدرس، منوی سه‌نقطه را باز کن.','در «نصب و ساخت میان‌بر» یا «افزودن به صفحهٔ اصلی»، Install app یا Install را بزن.','نصب را تأیید کن و PYMN را از فهرست برنامه‌ها یا صفحهٔ اصلی باز کن.'];
     m('instructions').replaceChildren(...steps.map((v,k)=>{const li=el('li','',v);li.prepend(el('b','',fa(k+1)));return li}));
     m('installNative').hidden=i||!installPrompt||!!app;
     m('installMemo').textContent=app?'برنامه قبلاً نصب شده است.':location.protocol==='file:'?'برای نصب روی گوشی، نشانی HTTPS بازی را باز کن. این فایل را همین‌جا هم می‌توانی اجرا کنی.':'برای اولین بار با اینترنت باز کن. وقتی نشانگر هدر «آمادهٔ استفادهٔ آفلاین» را نشان داد، بازی بدون اینترنت هم اجرا می‌شود.'
   };
   select(ios);btn('iosHelp',()=>select(true));btn('andHelp',()=>select(false));btn('guideDone',closeBox);
   btn('installNative',async()=>{const evt=installPrompt;if(evt){installPrompt=null;await evt.prompt();closeBox()}});
   if(first){state.guided=true;save()}
 }


 // developed by peymaan abedinpour peymaanabedinpour.ir
 const binIcon=()=>svg('M3 6h18M9 6V3h6v3M5 6l1 14a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-14M10 10v7m4-7v7');
 function cupActions(t,finished){
   const leading=finished?'':button('pauseCup',t.suspended?'ادامهٔ تورنومنت':'توقف تورنومنت',t.suspended?icon('play'):icon('pause'));
   return '<div class="cupManage">'+leading+button('deleteCup','حذف',binIcon())+'</div>'
 }
 function parkCup(t){
   if(mode==='play'&&live?.event===t){
     t.parkedId=gameId;
     if(!saveEntry()){toast('ذخیرهٔ بازی انجام نشد. دوباره تلاش کن.');return false}
     reset()
   }
   Air.detach(t);
   t.suspended=true;
   save();
   return true
 }
 function toggleCup(t,tab){
   if(!state.events.includes(t))return;
   if(t.suspended){
     const last=t.games.find(a=>a.id===t.parkedId&&!ended(a));
     delete t.parkedId;delete t.suspended;t.hold=false;save();Air.activate(t,null,true);
     if(last&&mode==='setup'&&PymnLibrary.find(last.id)?.resume){play(t,last);return}
   }else if(!parkCup(t))return;
   GamesPage.refresh();details(t,tab);refreshGame();
   if(mode==='end')resultRating();
   m('pauseCup')?.focus({preventScroll:true})
 }
 function resumeGame(g){
   const saved=g?.resume;if(!saved)return;
   const t=eventFor(g.id);
   if(t){
     if(t.suspended){details(t);return}
     return play(t,t.games.find(a=>a.id===g.id))
   }
   if(mode==='play'){
     if(gameId===g.id){CupPage.close('game');GamesPage.leave('game');closeBox();return}
     if(!confirm('بازی فعلی ذخیره و این بازی باز شود؟')||!saveEntry())return
   }
   closeBox();CupPage.close('game');GamesPage.leave('game');reset(true);wakeSound();
   writeLocal('game',{...saved,left:{...saved.left},when:Date.now()});
   if(!restore()){reset();toast('بازگردانی این بازی ممکن نشد.');return}
   if(workerKey!==lineup().join('/')||!worker)mkWorker();
   if(readied&&!paused){turnStart=now();if(pair)scheduleTurn();else think()}
   draw();snapshot();window.scrollTo(0,0)
 }
 // Preserve a resumable snapshot of each unfinished board if the user keeps the games.
 function keepBoards(t){
   for(const a of t.games){
     const board=t.boards?.[a.id];
     if(!board?.moves?.length||personal(a)||ended(a))continue;
     const pgn=Air.unfinished(t,a);if(!pgn)continue;
     const left={w:t.minutes*60000,b:t.minutes*60000};
     const times=board.clocks.map((value,i)=>{
       const before={...left};if(value!=null)left[i%2?'b':'w']=value;return before
     });
     const resume={mode:'play',gameId:a.id,pair:{w:a.w,b:a.b},human:'-',gameStyle:a.w,date:board.date,
       outcome:'*',why:'',minutes:t.minutes,when:Date.now(),times,moves:[...board.moves],clocks:[...board.clocks],
       left:{...board.left},rootFen:init.fen(),allowUndo:false,paused:false,reverse:false};
     if(!PymnLibrary.archive({id:a.id,when:resume.when,side:'w',score:'*',reason:'ناتمام',minutes:t.minutes,
        plies:board.moves.length,left:resume.left,pgn,resume,eventId:t.id,round:a.round}))return false
   }
   return true
 }
 function setupRemoval(){
   const dlg=m('removeEvent'),track=m('eraseTrack'),handle=m('eraseHandle'),toggle=m('eraseHistory'),label=m('eraseLabel');
   let target=null,holding=null,startX=0,progress=0,busy=false;
   const travel=()=>Math.max(1,track.clientWidth-handle.offsetWidth-10);
   function set(v){
     progress=Math.max(0,Math.min(1,v));
     track.style.setProperty('--slide',(-progress*travel())+'px');
     track.style.setProperty('--amount',String(progress));
     handle.setAttribute('aria-valuenow',String(Math.round(progress*100)));
     track.classList.toggle('reached',progress>=.98);
     label.textContent=busy?'در حال حذف…':progress>=.98?(holding===null?'برای حذف، ورود را بزن':'برای حذف رها کن'):'برای حذف به چپ بکش'
   }
   function clear(){
     const id=holding;holding=null;
     if(id!==null&&handle.hasPointerCapture(id))handle.releasePointerCapture(id);
     track.classList.remove('moving');set(0)
   }
   function update(){
     if(!busy)clear();
     m('eraseEffect').textContent=toggle.checked?'بازی‌ها و تحلیل‌های این جام پاک و ریتینگ‌ها دوباره محاسبه می‌شوند.':'بازی‌های ذخیره‌شده، تحلیل‌ها و امتیازها در «بازی‌های من» می‌مانند.'
   }
   function lock(on){
     busy=on;toggle.disabled=on;m('cancelErase').disabled=on;
     handle.setAttribute('aria-disabled',String(on));dlg.setAttribute('aria-busy',String(on))
   }
   async function commit(){
     if(busy||!dlg.open||progress<.98||!target||!state.events.includes(target))return clear();
     const t=target,purge=toggle.checked;
     lock(true);set(1);
     if(!parkCup(t)){lock(false);clear();return}
     if(!purge&&!keepBoards(t)){
       lock(false);clear();m('eraseEffect').textContent='بازی ذخیره نشد. حذف انجام نشد.';return
     }
     if(mode!=='setup'&&eventFor(gameId)===t){
       if(Studio.shown())Studio.exit();
       reset()
     }
     // Keep the same state object for other live boards and their save callbacks.
     const at=state.events.indexOf(t);state.events.splice(at,1);
     try{
       await PymnLibrary.removeTournament(t,state,purge)
     }catch{
       state.events.splice(at,0,t);save();lock(false);clear();
       m('eraseEffect').textContent='حذف انجام نشد. تورنومنت ذخیره شد. دوباره تلاش کن.';return
     }
     dlg.close();lock(false);clear();target=null;
     save();cupHome();GamesPage.refresh();Air.refresh();refreshGame();controls();draw();
     const message=el('p','cupNotice',purge?'تورنومنت و بازی‌هایش حذف شدند.':'تورنومنت حذف شد. بازی‌های ذخیره‌شده باقی ماندند.');
     message.setAttribute('role','status');m('clubContent').prepend(message);setTimeout(()=>message.remove(),4200)
   }
   handle.onpointerdown=e=>{
     if(busy||holding!==null||e.button!==0||e.isPrimary===false)return;
     e.preventDefault();handle.focus({preventScroll:true});holding=e.pointerId;startX=e.clientX;
     handle.setPointerCapture(holding);track.classList.add('moving');set(0)
   };
   handle.onpointermove=e=>{
     if(holding!==e.pointerId||busy)return;
     const r=track.getBoundingClientRect();
     if(e.clientY<r.top-50||e.clientY>r.bottom+50)return clear();
     set((startX-e.clientX)/travel())
   };
   handle.onpointerup=e=>{
     if(holding!==e.pointerId||busy)return;
     const r=track.getBoundingClientRect();
     const ok=progress>=.98&&startX-e.clientX>=travel()*.98&&e.clientY>=r.top-50&&e.clientY<=r.bottom+50;
     holding=null;track.classList.remove('moving');
     if(ok)commit();else clear()
   };
   handle.onpointercancel=handle.onlostpointercapture=e=>{if(holding===e.pointerId&&!busy)clear()};
   handle.onkeydown=e=>{
     if(busy||holding!==null||e.repeat&&e.key==='Enter')return;
     if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','Enter',' '].includes(e.key))return;
     e.preventDefault();
     if(e.key==='Enter'||e.key===' '){if(progress>=.98)commit();return}
     set(e.key==='End'?1:e.key==='Home'?0:progress+(['ArrowLeft','ArrowUp'].includes(e.key)?.1:-.1))
   };
   handle.onblur=()=>{if(!busy)clear()};
   toggle.onchange=update;
   m('cancelErase').onclick=()=>dlg.close();
   dlg.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
   dlg.addEventListener('close',()=>{if(!busy&&!dlg.open){target=null;clear()}});
   window.addEventListener('resize',()=>{if(dlg.open&&!busy)clear()});
   document.addEventListener('visibilitychange',()=>{if(document.hidden&&dlg.open&&!busy)clear()});
   return t=>{
     if(!state.events.includes(t)||busy)return;
     target=t;toggle.checked=false;
     m('eraseName').textContent=t.name;show('removeEvent');update()
   }
 }
 let requestErase;


 function initClub(x){
   requestErase=setupRemoval();
   state=x.club||defaultState();if(!x.club)save();
   refreshUser();btn('myAccount',profile);
   btn('cupTab',cupHome);btn('pastEvents',cupHome);
   btn('openBackup',()=>{m('prefs').close();backupPage()});
   btn('settingsProfile',()=>{m('prefs').close();profile()});
   btn('copyNotes',()=>exportStudy(true));btn('getNotes',()=>exportStudy(false));
   btn('noteAction',()=>{
     Studio.pauseTour();updateStudy(Studio.record());show('notes')
   });
   btn('install',()=>installGuide(false));
   btn('liveCompetition',()=>{
     const t=eventFor(gameId);
     if(t)details(t)
   });
 }
 function ready(){
   if(!state.guided&&!location.hash.startsWith('#tournaments')){
     if(!location.hash.startsWith('#tournaments')&&mode==='setup'&&!matchMedia('(display-mode: standalone)').matches&&!navigator.standalone&&!GamesPage.open())installGuide(true);
     else{state.guided=true;save()}
   }
   CupPage.init((id,tab)=>{
     if(!id)cupHome();
     else if(id==='new')createCup();
     else details(state.events.find(t=>t.id===id),tab)
   },createCup);
   Air.boot();Air.refresh();if(mode==='end')resultRating()
 }
 function refreshGame(){
   if(!state)return;
   if(CupPage.open())CupPage.live();
   const t=live?.event||(mode==='end'&&eventFor(gameId));
   m('liveCompetition').hidden=!t;m('parallelBar').hidden=!t&&m('watchSide').hidden;
   if(t)m('liveCompetition').innerHTML=cup()+esc(t.name)+' · دور '+fa(t.games.find(a=>a.id===gameId)?.round);
   if(live&&mode==='play')m('restart').innerHTML=icon('return-clock')+'ذخیره و خروج';
   if(mode==='end'&&t)m('rematch').textContent='بازی جدید'
 }
 function stop(){live=null;assessing?.close();assessing=null}
 function continueMatch(g){resumeGame(g)}
 return {tournaments:cupHome,seed,eloBadge,init:initClub,ready,players,stop,profileName,profileArt,rating,annotated,updateStudy,fullReview,afterFinish,entryMeta,refreshGame,decorate,exitLive,findLive,addTags,continueMatch,eventFor,standings,makeRounds,validate,ranking,installGuide,details}
})();


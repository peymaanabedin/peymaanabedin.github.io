// developed by peymaan abedinpour peymaanabedinpour.ir
// PYMN Web 8.0 · Copyright 2026 Peymaan Abedinpour. All rights reserved.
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


// Local Elo is a chronological fold of completed local games. Imported scores are ignored.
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
   for(const k of keys())table.set(k,{key:k,elo:1500,n:0,wins:0,draws:0,losses:0,change:0});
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
 function rating(id){ratings();return table.get(id)?.elo??1500}
 function deltaTag(v){return '<bdi class="gain '+(v>0?'up':v<0?'down':'')+'">'+winSign(v)+'</bdi>'}
 function tagFor(id){
   ratings();const r=entries.get(id);if(!r)return '';
   const user=r.p.w==='me'?'w':r.p.b==='me'?'b':'';
   return (user?[user]:['w','b']).map(c=>{
    const d=c==='w'?r.delta:-r.delta;
    return '<span>'+seatLabel(r.p[c])+' <bdi>'+fa(r[c]+d)+'</bdi> '+deltaTag(d)+'</span>'
   }).join('')
 }
 function resultRating(){
   const html=tagFor(gameId),host=m('eloResult');
   host.hidden=!html;host.innerHTML=html;
   const event=eventFor(gameId);
   m('returnCup').hidden=!event;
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
     if(key){const value=fa(rating(key));if(tag.textContent!==value)tag.textContent=value;tag.title='ریتینگ محلی'}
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
     const a=await task.probe(i,1450),b=await task.probe(i+1,1450);
     const loss=a.best===task.path[i]?0:Math.max(0,PymnReview.chance(a.v)-PymnReview.chance(-b.v));
     scores[hist[i].color].push(Math.max(0,103.1668*Math.exp(-.04354*loss)-3.1669))
    }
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
   openBox('ریتینگ بازیکنان','<div class="clubHint">امتیاز محلی هر بازیکن از ۱۵۰۰ شروع می‌شود. اختلاف ریتینگ، نتیجه و کیفیت حرکت‌ها روی تغییر امتیاز اثر دارند. پس از آنالیز کامل، دقت ثبت‌شده جای برآورد اولیه را می‌گیرد.</div><div class="scoreHead"><span>بازیکن</span><span>برد · مساوی · باخت</span><span>ریتینگ</span></div>'+rows.map((s,i)=>'<div class="scoreLine '+(s.key==='me'?'self':'')+'"><div>'+profileArt(s.key)+'<strong>'+seatLabel(s.key)+'</strong></div><bdi dir="rtl">'+[s.wins,s.draws,s.losses].map(fa).join(' · ')+'</bdi><div><bdi>'+fa(s.elo)+'</bdi>'+(s.n?deltaTag(s.change):'')+'</div></div>').join('')+'<p class="clubHint">این امتیاز فقط به بازی‌های همین برنامه مربوط است. ورود فایل PGN یا مرور دوبارهٔ مسابقه امتیاز را تغییر نمی‌دهد.</p>',profile)
 }


// Annotated PGN uses standard numeric annotation glyphs and recursive variations.
 const words={brilliant:['درخشان','!!',3],excellent:['عالی','!',1],best:['بهترین','',0],good:['خوب','',0],inaccuracy:['کم‌دقتی','?!',6],mistake:['اشتباه','?',2],blunder:['بلاندر','??',4]};
 const comment=value=>String(value??'').replace(/[{}\r\n]/g,' ').trim();
 const evaluation=n=>Math.abs(n)>15000?'#'+(n<0?'-':'')+(20000-Math.abs(n)):(n/100).toFixed(2);
 const field=v=>String(v??'').replace(/[\r\n]/g,' ').replace(/\\/g,'\\\\').replace(/"/g,'\\"');
 function annotated(g,record){
  if(!record?.rows?.length||!g)return g?.pgn||'';
  const parsed=parseEntry(g),{tag,hist,root,score}=parsed;
  if(record.key!==root+'|'+hist.map(x=>x.uci).join(' '))return g.pgn;
  const tags={...tag,Result:score,Annotator:'PYMN Web 8.0',PymnAnalysis:record.rows.length+'/'+hist.length};
  if(!tags.Event)tags.Event='PYMN';
  if(root!==init.fen()){tags.SetUp='1';tags.FEN=root}
  const opening=GamesPage.describe(root,hist,parsed.g).opening;
  if(opening?.eco)tags.ECO=opening.eco;
  if(opening?.name)tags.Opening=opening.name;
  for(const c of ['w','b']){
    const s=record.stats?.[c]||PymnReview.stats(record.rows,c),title=c==='w'?'White':'Black';
    if(s.accuracy!=null){tags[title+'Accuracy']=s.accuracy.toFixed(1);tags[title+'ACPL']=s.acpl.toFixed(1)}
  }
  const lines=Object.entries(tags).filter(([k,v])=>/^[A-Za-z0-9_]+$/.test(k)&&v!=null).map(([k,v])=>'['+k+' "'+field(v)+'"]');
  const comments=new Map(parsed.g.getComments().map(x=>[x.fen,x.comment]));
  const parts=[];
  for(let i=0;i<hist.length;i++){
    const move=hist[i],r=record.rows[i],fen=i?hist[i-1].after:root,num=fen.split(' ')[5],white=move.color==='w';
    const type=r&&words[r.grade];
    let text=num+(white?'. ':'... ')+move.san+(type?.[2]?' $'+type[2]:'');
    const notes=[],original=comments.get(move.after);
    if(original)notes.push(comment(original));
    if(r){
      notes.push('[%eval '+evaluation(r.whiteAfter)+','+r.depth+']','[%accuracy '+r.accuracy.toFixed(1)+']',
        (type?.[0]||'')+' '+(type?.[1]||''),'ارزیابی سفید '+evaluation(r.whiteBefore)+' → '+evaluation(r.whiteAfter),
        'افت '+r.cpl+' صدم پیاده','افت شانس برد '+r.loss+'٪','عمق '+r.depth,
        'پیشنهاد '+comment(r.suggestion),'ادامه '+comment(r.line));
      if(r.offer?.line)notes.push('پذیرش قربانی '+comment(r.offer.line))
    }
    if(notes.length)text+=' {'+notes.join(' · ')+'}';
    if(r?.pv?.length&&r.best!==r.uci){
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
   for(const a of t.games){
    const g=PymnLibrary.find(a.id);
    if(!g)continue;
    const r=g.report?await PymnLibrary.load(g.id):null;
    parts.push(annotated(g,r).trim())
   }
   if(!parts.length)return toast('ابتدا یک بازی انجام بده.');
   const file=parts.join('\n\n')+'\n';
   if(copy)clip(file,m('cupCopy'));else download(file,'tournament-'+t.id)
 }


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
   if(mode==='play'&&pair&&!paused)pauseMatch(true);
   const active=state.events.filter(t=>progress(t)<t.games.length),previous=state.events.filter(t=>progress(t)===t.games.length);
   function group(rows,heading){
    if(!rows.length)return '';
    return '<h3 class="groupHeading">'+heading+'</h3>'+rows.map(t=>{
     const n=progress(t),tot=t.games.length,rank=standings(t),top=rank.filter(r=>r.points===rank[0].points&&r.sb===rank[0].sb&&r.wins===rank[0].wins);
     return '<button class="pastCup" data-cup="'+esc(t.id)+'"><div><b>'+esc(t.name)+'</b>'+badge(n===tot?'پایان‌یافته':'در جریان',n===tot?'mint':'')+'</div><small>'+new Date(t.created).toLocaleDateString('fa-IR')+' · '+fa(t.seats.length)+' بازیکن · '+fa(t.minutes)+' دقیقه</small><div class="cupMeter"><i style="width:'+n*100/tot+'%"></i></div><div><span>'+fa(n)+' از '+fa(tot)+' بازی</span><span>'+(n===tot?cup()+top.map(s=>seatLabel(s.key)).join('، '):'ادامهٔ تورنومنت')+'</span></div></button>'
    }).join('')
   }
   openBox('تورنومنت‌ها','<button class="primary full" id="makeCup">'+cup()+'ساخت تورنومنت</button>'+group(active,'در حال برگزاری')+group(previous,'تاریخچهٔ تورنومنت‌ها')+(state.events.length?'':'<div class="cupEmpty">'+cup()+'<b>اولین جامت را بساز</b><span>خودت بازی کن یا رقابت استادها و سبک‌های PYMN را تماشا کن.</span></div>'),null,'tournament');
   btn('makeCup',()=>createCup());
   q('[data-cup]').forEach(b=>b.onclick=()=>details(state.events.find(t=>t.id===b.dataset.cup)))
 }
 function createCup(){
   draft={name:'جام '+fa(state.events.length+1),minutes:pref.minutes,color:'r',user:true,selected:new Set(['Fischer','Tal'])};
   const choose=(key,label,row)=>'<div class="clubField" id="field-'+key+'"><b>'+label+'</b><div class="segments">'+row.map(([v,name])=>'<button type="button" data-'+key+'="'+v+'">'+name+'</button>').join('')+'</div></div>';
   const roster=list=>'<div class="roster">'+list.map(k=>'<button data-seat="'+k+'">'+profileArt(k)+'<span>'+seatLabel(k)+'<small>'+fa(rating(k))+'</small></span><i>'+icon('check')+'</i></button>').join('')+'</div>';
   openBox('تورنومنت تازه','<label class="clubField"><b>نام تورنومنت</b><input autocomplete="off" maxlength="35" id="cupName" value="'+esc(draft.name)+'"></label>'+
     choose('minutes','زمان هر بازیکن · دقیقه',[[1,'۱'],[3,'۳'],[5,'۵'],[10,'۱۰']])+
     choose('user','حضور شما',[['yes','بازی می‌کنم'],['no','فقط تماشا']])+
     choose('color','رنگ من در هر بازی',[['w','سفید'],['b','سیاه'],['r','تصادفی']])+
     '<h3 class="groupHeading">استادبزرگ‌ها</h3>'+roster(grandmasters)+'<h3 class="groupHeading">موتورها و سبک‌ها</h3>'+roster(['PYMN',...Object.keys(styles)])+
     '<p class="clubHint">مسابقهٔ دوره‌ای است. هر دو بازیکن یک بار با هم بازی می‌کنند. رنگ تصادفی برای هر بازی شما جداگانه تعیین می‌شود.</p><div class="stickyFoot"><span id="cupSize"></span><button id="createCup" class="primary">قرعه‌کشی و ساخت</button></div>',cupHome,'tournament');
   const rebuild=()=>{
    for(const k of ['minutes','user','color','seat'])q('[data-'+k+']',m('clubBox')).forEach(b=>{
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
    state.events.unshift(event);save();details(event)
   })
 }
 function details(t,tab){
   if(!t)return cupHome();
   displayed=t.id;
   const order=standings(t),n=progress(t),total=t.games.length,first=order[0];
   const pending=t.games.filter(a=>!ended(a)),next=pending.find(a=>a.id===gameId&&mode==='play')||pending.find(a=>PymnLibrary.find(a.id)?.resume)||pending[0];
   const winners=order.filter(x=>x.points===first.points&&x.sb===first.sb&&x.wins===first.wins);
   const summary=next?fa(n)+' از '+fa(total)+' بازی':('قهرمان'+(winners.length>1?'ان مشترک':'')+' · '+winners.map(s=>seatLabel(s.key)).join('، '));
   const slots=order.map((s,i)=>'<div class="standing '+(s.key==='me'?'self':'')+'"><span>'+fa(i+1)+'</span><span>'+profileArt(s.key)+'<b>'+seatLabel(s.key)+'</b></span><bdi>'+fa(s.played)+'</bdi><bdi dir="rtl">'+[s.wins,s.draws,s.losses].map(fa).join(' · ')+'</bdi><strong>'+fa(s.points)+'</strong></div>').join('');
   if(!tab)tab='rank';
   openBox(t.name,'<div class="cupTop"><div>'+badge(fa(t.minutes)+' دقیقه')+badge(fa(t.seats.length)+' بازیکن')+'</div><div>'+button('cupDownload','PGN',icon('down'))+button('cupCopy','کپی',icon('copy'))+'</div></div>'+
    '<div class="cupStatus">'+cup()+summary+'</div><div class="cupMeter"><i style="width:'+100*n/total+'%"></i></div>'+
    (next?'<button id="nextCup" class="full primary">'+(next.w==='me'||next.b==='me'?'بازی':'تماشا')+' · '+seatLabel(next.w)+' و '+seatLabel(next.b)+icon('play')+'</button>':'')+
    '<div class="segments cupTabs">'+[['rank','جدول'],['games','بازی‌ها'],['plan','برنامه']].map(([k,v])=>'<button data-cup-tab="'+k+'" aria-pressed="'+(tab===k)+'">'+v+'</button>').join('')+'</div><div id="cupContent"></div>',cupHome,'tournament');
   const wrap=m('cupContent'),has=t.games.some(a=>PymnLibrary.find(a.id));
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
   }else{
    let round=0;
    for(const a of t.games){
     if(round!==a.round)wrap.append(el('h3','groupHeading','دور '+fa(round=a.round)));
     const row=el('button','fixture');
     const text=ended(a)?scoreOf(a):a.id===gameId&&mode==='play'||PymnLibrary.find(a.id)?.resume?'ادامه':a.w==='me'||a.b==='me'?'بازی':'تماشا';
     row.innerHTML='<span><i class="colorDot w"></i>'+seatLabel(a.w)+'</span><span><i class="colorDot b"></i>'+seatLabel(a.b)+'</span><bdi>'+text+'</bdi>';
     row.onclick=()=>ended(a)?loadEntry(PymnLibrary.find(a.id)):play(t,a);wrap.append(row)
    }
   }
 }
 function play(t,a){
   if(ended(a))return;
   if(mode==='play'){
    if(a.id===gameId){closeBox();GamesPage.leave('game');return}
    if(!confirm('بازی جاری ذخیره شود و مسابقهٔ انتخاب‌شده شروع شود؟'))return;
    if(!saveEntry())return
   }
   const old=PymnLibrary.find(a.id)?.resume;
   closeBox();GamesPage.leave('game');m('result').close();wakeSound();
   reset(true);live={event:t,match:a};gameId=a.id;
   const color=a.w==='me'?'w':a.b==='me'?'b':'-';
   human=color;pair=color==='-'?{w:a.w,b:a.b}:null;gameStyle=pair?a.w:a[other(color)];
   gameMinutes=t.minutes;remaining={w:t.minutes*60000,b:t.minutes*60000};
   gameDate=new Date().toLocaleDateString('sv-SE').replaceAll('-','.');
   mode='play';reverse=human==='b';allowUndo=false;
   if(old){
    for(let i=0;i<old.moves.length;i++){
     const u=old.moves[i],mv=game.move(u);
     moves.push({...mv,uci:u,before:old.times[i],afterClock:old.clocks[i]})
    }
    view=moves.length;remaining={...old.left};gameDate=old.date;reverse=!!old.reverse;sourceInfo=old.sourceInfo||null
   }
   if(workerKey!==lineup().join('/')||!worker)mkWorker();
   turnStart=readied?now():0;draw();snapshot();sound('start');think();window.scrollTo(0,0)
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
   const z=tagFor(g.id);
   if(z){const node=el('div','pastElo');node.innerHTML=z;card.querySelector('.summaryGame').append(node)}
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
   if(pair&&mode==='play'&&!paused)pauseMatch(true);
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
     assessing?.close();Studio.suspend();
     await PymnLibrary.replace(data);
     history.replaceState(null,'',location.pathname+location.search);location.reload()
    }catch(e){m('backupState').textContent=e.message||'تغییر ذخیره نشد.';m('acceptData').disabled=false}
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


 function initClub(x){
   state=x.club||defaultState();if(!x.club)save();
   refreshUser();btn('myAccount',profile);
   btn('cupTab',()=>state.events.length?cupHome():createCup());btn('pastEvents',cupHome);
   btn('openBackup',()=>{m('prefs').close();backupPage()});
   btn('settingsProfile',()=>{m('prefs').close();profile()});
   btn('copyNotes',()=>exportStudy(true));btn('getNotes',()=>exportStudy(false));
   btn('noteAction',()=>{
     Studio.pauseTour();updateStudy(Studio.record());show('notes')
   });
   btn('install',()=>installGuide(false));
   btn('liveCompetition',()=>{
     const t=eventFor(gameId);
     if(t){if(pair&&mode==='play')pauseMatch(true);details(t)}
   });
 }
 function ready(){
   if(!state.guided){
     if(mode==='setup'&&!matchMedia('(display-mode: standalone)').matches&&!navigator.standalone&&!GamesPage.open())installGuide(true);
     else{state.guided=true;save()}
   }
   if(mode==='end')resultRating()
 }
 function refreshGame(){
   if(!state)return;
   const t=live?.event||(mode==='end'&&eventFor(gameId));
   m('liveCompetition').hidden=!t;
   if(t)m('liveCompetition').innerHTML=cup()+esc(t.name)+' · دور '+fa(t.games.find(a=>a.id===gameId)?.round);
   if(live&&mode==='play')m('restart').innerHTML=icon('return-clock')+'ذخیره و خروج';
   if(mode==='end'&&t)m('rematch').textContent='بازی جدید'
 }
 function stop(){live=null;assessing?.close();assessing=null}
 function continueMatch(g){const t=eventFor(g.id);if(t)play(t,t.games.find(x=>x.id===g.id))}
 return {init:initClub,ready,players,stop,profileName,profileArt,rating,annotated,updateStudy,fullReview,afterFinish,entryMeta,refreshGame,decorate,exitLive,findLive,addTags,continueMatch,eventFor,standings,makeRounds,validate,ranking,installGuide,details}
})();


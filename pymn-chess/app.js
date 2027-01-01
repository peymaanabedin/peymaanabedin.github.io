// developed by peymaan abedinpour peymaanabedinpour.ir
// Copyright (c) 2026 Peymaan Abedinpour. All rights reserved. Proprietary PYMN code.
'use strict';
const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)];
const {Chess}=BoardRules,init=new Chess(),nameOf={k:'شاه',q:'وزیر',n:'اسب',b:'فیل',r:'رخ',p:'پیاده'};
function icon(n){return '<svg class="icon" aria-hidden="true"><use href="#i-'+n+'"/></svg>'}
const balance={p:[0,-.8],k:[0,.5],r:[0,-1.5],n:[1,0],q:[0,1.25],b:[0,1]};
function piece(t,c){return '<svg class="man '+c+'" viewBox="0 0 64 64" aria-hidden="true"><use transform="translate('+balance[t].join(' ')+')" href="#'+t+'"/></svg>'}
const other=c=>c==='w'?'b':'w',colorFa=c=>c==='w'?'سفید':'سیاه',board=$('board'),abc='abcdefgh',qname=(x,y)=>abc[x]+(8-y);
const styles={
 Brilliant:['درخشان','میان حرکت‌های نزدیک، دام و قربانی حساب‌شده را ترجیح می‌دهد. مثلاً با دادن پیاده راه حمله به شاه را باز می‌کند.'],
 Artist:['هنرمند','دنبال هماهنگی مهره‌ها و تهدیدهای پنهان می‌گردد. گاهی یک حرکت آرام اسب، دو تهدید هم‌زمان می‌سازد.'],
 Romantic:['رمانتیک','برای فشار روی شاه بیشتر ریسک می‌کند. راحت‌تر از یک پیاده می‌گذرد تا ستون رخ را باز کند و حمله را ادامه دهد.'],
 Maestro:['استاد','ریسک کمتری می‌پذیرد. وقتی دو حرکت تقریباً هم‌ارزند، به ایده‌ای میدان می‌دهد که ابتکار عمل را حفظ کند.'],
 Classical:['کلاسیک','بهترین امتیاز جست‌وجو را ملاک می‌گیرد. دام و قربانی پاداش اضافه ندارند و وقتی قوی باشند انتخاب می‌شوند.']
};
// developed by peymaan abedinpour peymaanabedinpour.ir
const profiles={
 Fischer:['بابی فیشر','فیل را روی قطر باز می‌نشاند و با نفوذ رخ، برتری کوچک را به برد نزدیک می‌کند.','Bobby Fischer','دقت'],
 Kasparov:['گری کاسپاروف','مرکز را به‌موقع می‌شکند تا با چند تهدید پی‌درپی فرصت دفاع را بگیرد.','Garry Kasparov','ابتکار'],
 Karpov:['آناتولی کارپف','اول ضدبازی را مهار می‌کند، بعد خانه‌های خوب را یکی‌یکی از حریف می‌گیرد.','Anatoly Karpov','مهار'],
 Carlsen:['مگنوس کارلسن','در موقعیت‌های برابر فشار را حفظ می‌کند و در آخر بازی شاه را به میدان می‌آورد.','Magnus Carlsen','آخر بازی'],
 Alekhine:['الکساندر آلخین','با هماهنگی سوارها و تهدیدهای دوگانه، مسیر ترکیب را چند حرکت زودتر می‌چیند.','Alexander Alekhine','ترکیب'],
 Tal:['میخائیل تال','برای باز کردن راه شاه، ماده می‌دهد و حریف را بین چند دفاع دشوار می‌گذارد.','Mikhail Tal','قربانی']
};
const grandmasters=Object.keys(profiles),isGM=k=>grandmasters.includes(k);
const isModel=k=>isGM(k)||k==='PYMN';
const isSeat=k=>isModel(k)||Object.hasOwn(styles,k);
const photo=id=>'<i class="face face'+grandmasters.indexOf(id)+'" aria-hidden="true"></i>';
const seatName=k=>isGM(k)?profiles[k][0]:k==='PYMN'?'PYMN':styles[k][0];
const seatIcon=k=>isGM(k)?photo(k):k==='PYMN'?'<img class="face" src="assets/rook.png" alt="">':styleGlyph(k);
// A historical peak is immutable. Local game results belong to a separate rating pool.
const peakMap=Object.fromEntries(Object.values(globalThis.PymnBundled.profiles).map(x=>[x.code,x.peak_fide]));
const digitsFA=n=>Number(n).toLocaleString('fa-IR',{useGrouping:false});
const peakText=(k,long=false)=>peakMap[k]?(long?'اوج فیده ':'اوج ')+digitsFA(peakMap[k]):'بدون ریت رسمی';
const peakTip=k=>peakMap[k]?'بالاترین ریتینگ کلاسیک ثبت‌شدهٔ بازیکن · ریتینگ محلی شبیه‌ساز '+digitsFA(Club.rating(k)):'آلخین پیش از آغاز ریتینگ رسمی فیده درگذشت';
function moveTrace(d){
 return {book:d.source==='book',source:d.source||'search',depth:d.depth||0,seldepth:d.seldepth||0,nodes:d.nodes||0,
  elapsed_ms:Math.round(1000*(d.spent??d.trace?.elapsed_ms??0))/1000,allocated_ms:d.trace?.allocated_ms??null,exit:d.trace?.exit||'search',
  seed:d.trace?.seed,pv1:d.trace?.pv1,loss:d.trace?.loss}
}
function traceTags(g,log,seats){
 const which=log.flatMap((m,i)=>m.trace?.book?[i+1]:[]);
 if(log.some(m=>m.trace)){
  g.setHeader('PymnBookPlies',String(which.length));g.setHeader('PymnBookIndices',which.join(',')||'0')
 }
 g.setHeader('PymnRatingPool','Local');g.setHeader('PymnWeb','8.3');
 if(isGM(seats.w)||isGM(seats.b))g.setHeader('PymnProfiles','8.0.0');
 for(const c of ['w','b'])if(peakMap[seats[c]])g.setHeader(c==='w'?'WhitePeakFide':'BlackPeakFide',String(peakMap[seats[c]]))
}
function traceComment(t){
 if(!t)return '';
 const src=t.book?'book':'search',n=x=>Math.max(0,Math.floor(+x||0));
 return ' [%pymn '+src+' d'+n(t.depth)+' sd'+n(t.seldepth)+' n'+n(t.nodes)+' ms'+n(t.elapsed_ms)+' budget'+n(t.allocated_ms)+']'
}
function parsePair(tags){
 const sides=(tags.PymnCharacter||'').split(/\s+vs\s+/i);
 return sides.length===2&&sides.every(isSeat)?{w:sides[0],b:sides[1]}:null
}
function usePair(v){return !!(v&&isSeat(v.w)&&isSeat(v.b)&&v.w!==v.b)}
let pair=null,chooser='style',delayTimer=0,paused=false,queuedMove=null,workerKey='',sourceInfo=null;
const watching=()=>mode==='setup'?!!pref.duel:!!pair;
const seat=c=>watching()?(mode==='setup'?pref[c]:pair[c]):human===c?'':mode==='setup'?pref.style:gameStyle;
const dualLabel=k=>isGM(k)?profiles[k][0]:k==='PYMN'?'PYMN':'PYMN · '+styles[k][0];
function engineName(c){
 const key=seat(c);
 return !key?(Club.profileName()==='شما'?'Player':Club.profileName()):isGM(key)?'PYMN 7.1 - '+profiles[key][2]:key==='PYMN'?'PYMN 7.1':'pymn 6.5'+(pair?' - '+key:'')
}
function updateDuel(){
 $('setup').classList.toggle('watching',pref.duel);
 $('pairPick').hidden=!pref.duel;
 for(const id of ['solo','duel'])$(id).setAttribute('aria-pressed',String(pref.duel===(id==='duel')));
 for(const c of ['w','b']){
   const k=pref[c],button=$(c==='w'?'pickW':'pickB');
   button.innerHTML=seatIcon(k)+'<span><small><i class="colorDot '+c+'"></i>'+colorFa(c)+'</small><strong>'+seatName(k)+'</strong></span>';
   button.setAttribute('aria-label','انتخاب '+colorFa(c)+'، '+seatName(k))
 }
 if(!$('start').disabled&&!$('start').classList.contains('canRetry'))$('start').querySelector('span').textContent=pref.duel?'شروع مسابقه':'شروع بازی';
 $('pickStyle').querySelector('.styleText span').textContent=isGM(pref.style)?'استادبزرگ':'سبک بازی';
 if(PymnLibrary.ready){
   const box=$('pickStyle').querySelector('.styleText strong');
   if(box){box.querySelector('.eloBadge')?.remove();box.insertAdjacentHTML('beforeend',Club.eloBadge(pref.style))}
   for(const c of ['w','b']){
     const el=$(c==='w'?'pickW':'pickB').querySelector('small');
     if(el)el.insertAdjacentHTML('beforeend',Club.eloBadge(pref[c]))
   }
 }
 for(const bt of all('[data-pace-watch]'))bt.setAttribute('aria-pressed',String(pref.pace===Number(bt.dataset.paceWatch)));
}
function changeSetup(){
 savePrefs();controls();draw();syncEngines()
}
function loadChoices(target){
 chooser=target;
 showStyles(isGM(pref[chooser])?'gm':'engine')
}
function inSheet(id,btn){
 const blocked=chooser!=='style'&&pref[other(chooser)]===id;
 const selected=pref[chooser]===id;
 const name=btn.querySelector('strong');
 if(name){
   const tag=document.createElement('bdi');tag.className='ratingChoice eloBadge';
   tag.textContent=isGM(id)?peakText(id,true):digitsFA(Club.rating(id));
   tag.title=isGM(id)?peakTip(id):'ریتینگ محلی · آغاز از '+digitsFA(Club.seed(id));
   tag.setAttribute('aria-label',tag.textContent);name.after(tag);
   if(isGM(id)){
     const row=btn.querySelector('.portraitInfo>bdi');
     const meta=document.createElement('span');meta.className='playerDetail';
     const kind=btn.querySelector('.masterName em');
     row.after(meta);meta.append(row);if(kind)meta.append(kind);
     const local=document.createElement('span');local.className='localFigure';local.dir='rtl';
     local.textContent='محلی '+digitsFA(Club.rating(id));meta.append(local)
   }
 }
 btn.setAttribute('aria-pressed',String(selected));btn.dataset.style=id;btn.disabled=blocked;
 if(blocked){
   btn.classList.add('already');btn.title='بازیکن '+colorFa(other(chooser));
   const mark=btn.querySelector('.choice');if(mark)mark.textContent=colorFa(other(chooser))
 }
 if(!blocked)btn.onclick=()=>{
   if(mode!=='setup')return;
   pref[chooser]=id;
   closeStyles();changeSetup()
 }
 $('styleOptions').append(btn)
}
function masterOption(id){
 const [fa,about,en,kind]=profiles[id],btn=document.createElement('button');
 btn.className='masterOption';
 btn.innerHTML=photo(id)+'<span class="portraitInfo"><span class="masterName"><strong>'+fa+'</strong><em>'+kind+'</em></span><bdi dir="ltr">'+en+'</bdi><small>'+about+'</small></span><i class="choice">'+(id===pref[chooser]?icon('check'):'')+'</i>';
 inSheet(id,btn)
}
function wireChoices(){
 for(const id of ['solo','duel'])$(id).onclick=()=>{
   if(mode!=='setup'||pref.duel===(id==='duel'))return;
   pref.duel=id==='duel';savePrefs();reset()
 };
 $('exchange').onclick=()=>{if(mode==='setup'){[pref.w,pref.b]=[pref.b,pref.w];changeSetup()}};
 $('pickW').onclick=()=>loadChoices('w');$('pickB').onclick=()=>loadChoices('b');
 $('gmTab').onclick=()=>showStyles('gm');$('styleTab').onclick=()=>showStyles('engine');
 $('types').onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
   e.preventDefault();
   const gm=e.key==='Home'?false:e.key==='End'?true:$('styleTab').getAttribute('aria-selected')==='true';
   showStyles(gm?'gm':'engine');$(gm?'gmTab':'styleTab').focus()
 };
 $('pauseMatch').onclick=()=>pauseMatch(!paused);
 all('[data-pace-watch]').forEach(b=>b.onclick=()=>{
   pref.pace=Number(b.dataset.paceWatch);savePrefs();updateDuel();
   if(delayTimer)scheduleTurn()
 })
}


// developed by peymaan abedinpour peymaanabedinpour.ir
// A seat owns its search memory. Both seats may share an immutable compiled module.
function lineup(){
 if(watching())return [seat('w'),seat('b')].map(k=>isModel(k));
 return [isModel(mode==='setup'?pref.style:gameStyle)]
}
function syncEngines(){
 if(workerKey!==lineup().join('/')){retries=0;mkWorker();return true}
 return false
}
function preparePool(use,report,fail,listen){
 const types=lineup(),members=[],readySeats=new Set();let closed=false;
 workerKey=types.join('/');
 const pool={
  postMessage(msg){
   if(msg.newGame){for(const w of members)w?.postMessage(msg);return}
   members[types.length===1||game.turn()==='w'?0:1].postMessage(msg)
  },
  terminate(){closed=true;for(const w of members)w?.terminate()}
 };
 types.forEach((gm,index)=>{
   spawnPymn(use,report,gm).then(w=>{
    if(closed){w.terminate();return}
    members[index]=w;
    w.onerror=e=>{e.preventDefault();if(!closed)fail()};
    w.onmessage=({data:d})=>{
     if(closed)return;
     if(d.type==='ready'){
       readySeats.add(index);if(readySeats.size!==types.length)return
     }
     listen(d)
    }
   }).catch(()=>{if(!closed)fail()})
 });
 return pool
}
function stopDuel(){
 clearTimeout(delayTimer);delayTimer=0;paused=false;pair=null;queuedMove=null;sourceInfo=null
}
function scheduleTurn(){
 clearTimeout(delayTimer);delayTimer=0;turnStart=0;
 if(!pair||paused||mode!=='play')return;
 delayTimer=setTimeout(()=>{
   delayTimer=0;if(!pair||paused||mode!=='play'||!readied)return;
   turnStart=now();think()
 },[1450,690,205][pref.pace])
}
function acceptReply(d){
 if(paused&&pair){queuedMove=d;refreshStatus();return}
 if(pair)sourceInfo={source:d.source||'style',n:Number(d.support)||0,ply:moves.length+1};
 playMove(d.uci,true,false,moveTrace(d))
}
function pauseMatch(next){
 if(!pair||mode!=='play'||paused===next)return;
 paused=next;
 if(paused){
   if(turnStart)remaining[game.turn()]=timeLeft(game.turn());
   turnStart=0;clearTimeout(delayTimer);delayTimer=0;
   if(remaining[game.turn()]<=0){timeout();return}
 }else{
   if(!atEnd())goto(moves.length,true);
   if(queuedMove){
    const d=queuedMove;queuedMove=null;acceptReply(d);return
   }
   if(readied){turnStart=now();think()}
 }
 refreshStatus();snapshot();tick()
}
function watchStatus(){
 const live=!!pair&&mode==='play';
 $('watchBar').hidden=!live;
 $('match').classList.toggle('watchLive',live);
 const restart=$('restart'),actions=$('match').querySelector('.matchButtons');
 if(live&&restart.parentNode!==actions)actions.append(restart);
 if(!live&&restart.parentNode===actions)$('engineState').before(restart);
 $('restart').innerHTML=icon('add')+(live?'پایان تماشا':'بازی جدید');
 if(!live)return;
 $('resign').hidden=true;$('undo').hidden=true;
 const active=atEnd()&&!paused;
 const label=!readied?'آماده‌سازی مسابقه…':paused?'مسابقه متوقف است':!atEnd()?'مرور · مسابقه در جریان است':'نوبت '+seatName(pair[game.turn()]);
 $('status').textContent=label;
 $('match').classList.toggle('isPaused',paused);
 $('pauseMatch').innerHTML=(paused?icon('play'):'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke-width="3.5"/></svg>')+(paused?'ادامه':'مکث');
 $('onAir').title=active?'در حال پخش':'رفتن به حرکت زنده';
 $('onAir').textContent=paused?'مکث':active?'زنده':'مرور';
 $('originMove').textContent=!sourceInfo||!view?'مسابقهٔ شبیه‌سازی‌شده':sourceInfo.ply!==view?'حرکت '+view.toLocaleString('fa-IR'):
  moves[view-1].san+'  ·  '+({book:'کتاب شخصیت',h2h:'سابقهٔ رویارویی',archive:'آرشیو استاد',search:'جست‌وجوی تازه',style:'موتور PYMN'}[sourceInfo.source]||'موتور PYMN')+(sourceInfo.n?'  ·  '+sourceInfo.n.toLocaleString('fa-IR')+' نمونه':'')
}
$('onAir').onclick=()=>{if(pair&&mode==='play')goto(moves.length,true)};
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&pair&&mode==='play'&&!paused&&!thinking&&!delayTimer&&!queuedMove&&readied){turnStart=now();think()}
});


// developed by peymaan abedinpour peymaanabedinpour.ir
// HEAD bypasses the offline worker's GET cache. No requests to third parties.
function setupSignal(){
 const btn=$('signal'),local=/^(localhost|127\.\d+\.\d+\.\d+|\[::1\])$/.test(location.hostname);
 const file=location.protocol==='file:';
 const labels=['بی‌پاسخ','ضعیف','متوسط','خوب','عالی'];
 let sampling=null,samples=[],last=0;
 function summary(strength,word,ms,description){
   btn.dataset.bars=String(strength);btn.dataset.state=file?'file':!navigator.onLine?'offline':word==='در حال سنجش'?'checking':strength?'online':'weak';
   const time=ms!=null?Math.round(ms).toLocaleString('fa-IR')+' میلی‌ثانیه':'';
   $('netPing').textContent=time;$('netWord').textContent=word;
   $('netHelp').textContent=description+' محاسبهٔ حرکت روی دستگاه انجام می‌شود.';
   btn.title=[word,time].filter(Boolean).join(' · ');btn.setAttribute('aria-label','وضعیت اتصال، '+btn.title);
   $('netLocal').textContent=file?'اجرا از روی فایل':document.body.dataset.offline==='ready'?'آمادهٔ استفادهٔ آفلاین':'نسخهٔ وب';
   $('netTest').hidden=file
 }
 async function probe(){
   if(sampling){sampling.abort();sampling=null;btn.removeAttribute('aria-busy');$('netTest').disabled=false}
   if(file){summary(0,'اجرای محلی',null,'برای این فایل اتصال به سایت لازم نیست.');return}
   if(!navigator.onLine){samples=[];summary(0,'آفلاین',null,'مرورگر به شبکه دسترسی ندارد.');return}
   const task=new AbortController();sampling=task;const start=performance.now();
   const id=setTimeout(()=>task.abort(),4500);
   $('netTest').disabled=true;btn.setAttribute('aria-busy','true');
   try{
     const r=await fetch('./app.webmanifest',{method:'HEAD',cache:'no-store',signal:task.signal,credentials:'omit'});
     if(!r.ok)throw Error('ping');
     if(sampling!==task)return;
     samples.push(Math.max(1,performance.now()-start));samples=samples.slice(-3);
     const ms=samples.slice().sort((a,b)=>a-b)[Math.floor(samples.length/2)];
     const level=ms<120?4:ms<250?3:ms<500?2:1;
     summary(level,local?'سرور محلی':labels[level],ms,local?'این زمان پاسخ همین رایانه است و کیفیت اینترنت را نشان نمی‌دهد.':'زمان پاسخ سایت بر پایهٔ حداکثر سه سنجش اخیر است.')
   }catch{
     if(sampling===task){samples=[];summary(0,navigator.onLine?'سایت پاسخ نداد':'آفلاین',null,'دریافت پاسخ از میزبان برنامه ممکن نشد.')}
   }finally{
     clearTimeout(id);if(sampling===task){last=performance.now();sampling=null;btn.removeAttribute('aria-busy');$('netTest').disabled=false}
   }
 }
 summary(0,'در حال سنجش',null,'');
 btn.onclick=()=>{show('connection');if(!sampling)probe()};$('netTest').onclick=probe;
 for(const evt of ['online','offline'])window.addEventListener(evt,probe);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&performance.now()-last>10000)probe()});
 setTimeout(probe,280);if(!file)setInterval(()=>{if(!document.hidden&&!sampling)probe()},45000)
}


const relativePower={"Brilliant": "۸٫۳", "Artist": "۱۰", "Romantic": "۷٫۷", "Maestro": "۶٫۳", "Classical": "۷٫۷"};
const validStyle=s=>isGM(s)||Object.prototype.hasOwnProperty.call(styles,s);
const soundDefault={duel:false,w:'Kasparov',b:'Karpov',pace:1,style:'Brilliant',mode:typeof WebAssembly==='object'?'fast':'js',audio:true,light:false,coord:true,hints:true,premoves:true,autoQ:false,minutes:3,side:'w'};
function readLocal(k){return PymnLibrary.initial[k]}
function writeLocal(k,v){PymnLibrary.state(k,v)}
function defaults(raw){
 const prefs={...soundDefault,boardTone:'olive',...(raw||{})};
 if(!['olive','iris','apricot','wood'].includes(prefs.boardTone))prefs.boardTone='olive';
 if(!validStyle(prefs.style))prefs.style='Brilliant';
 if(![1,3,5,10].includes(prefs.minutes))prefs.minutes=3;
 if(!['w','b','r'].includes(prefs.side))prefs.side='w';
 if(!['fast','js'].includes(prefs.mode))prefs.mode=soundDefault.mode;
 prefs.duel=prefs.duel===true;
 if(![0,1,2].includes(prefs.pace))prefs.pace=1;
 if(!usePair(prefs)){prefs.w='Kasparov';prefs.b='Karpov'}
 return prefs
}
let pref=defaults();
const savePrefs=()=>writeLocal('prefs',pref);
let game=new Chess(),moves=[],view=0,mode='setup',human='w',reverse=false,turnStart=0,remaining={w:180000,b:180000},outcome='*',why='',pending=null,selected='',legal=[],arrows=[],drag=null,ghost=null,prom=null,readied=false,worker=null,token=0,epoch=0,thinking=false,retries=0,watchdog=0,intent='',audioCtx=null,installPrompt=null,toastTimer,gameDate='',gameId='',gameStyle=pref.style;
// Undo belongs to one game. Preserve it across reloads, never inherit it
// from an imported PGN or a previous visit to the new-game screen.
let allowUndo=false;
let rootFen=init.fen(),reviewInfo=null,lockedPly=0,gameMinutes=pref.minutes,replayTimer=0;
const moving=()=>mode==='play'&&view===moves.length,now=()=>performance.now(),atEnd=()=>view===moves.length;
const visible=()=>Studio.board()||(atEnd()?game:new Chess(view===0?rootFen:moves[view-1].after));
function toast(message){clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=message;toastTimer=setTimeout(()=>$('toast').hidden=true,2600)}
function show(id){Studio.pauseTour();if(id!=='result')KingScene.cancel();if(!$(id).open)$(id).showModal()}
function timeLeft(c){if(mode==="end"&&view<moves.length)return clockAtView()[c];return Math.max(0,remaining[c]-(mode==='play'&&c===game.turn()&&turnStart>0?Math.max(0,now()-turnStart):0))}
function clockText(ms){const n=Math.ceil(ms/1000);return ms<10000?'0:'+String(Math.floor(ms/1000)).padStart(2,'0')+'.'+Math.floor(ms%1000/100):String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function tick(){
 for(const id of ['above','below']){
   const p=$(id),c=p.dataset.color;if(!c)continue;
   const t=p.querySelector('.timer'),ms=timeLeft(c),label=reviewInfo&&!reviewInfo.hasClocks?'—:—':clockText(ms);
   if(t.textContent!==label)t.textContent=label;
   p.classList.toggle('active',!paused&&mode==='play'&&game.turn()===c);
   t.classList.toggle('red',ms<10000)
 }
 if(mode==='play'&&turnStart&&!(pair&&thinking)&&timeLeft(game.turn())<=0)timeout();
}
function snapshot(){
 if(!PymnLibrary.ready)return;
 if(mode==='setup'){writeLocal('game',null);return}
 if(reviewInfo){writeLocal('game',{mode:'review',gameId,side:human,score:outcome,why,gameStyle,gameMinutes,left:remaining,date:gameDate,reviewInfo,reverse,view});return}
 writeLocal('game',{pair,paused,sourceInfo,rootFen,allowUndo,lockedPly,moves:moves.map(m=>m.uci),times:moves.map(m=>m.before),clocks:moves.map(m=>m.afterClock??null),traces:moves.map(m=>m.trace??null),left:{w:timeLeft('w'),b:timeLeft('b')},human,mode,outcome,why,when:Date.now(),date:gameDate,gameId,reverse,gameStyle,minutes:gameMinutes})
}
// developed by peymaan abedinpour peymaanabedinpour.ir
// Keep the game independent of Web Audio promises, which may never settle after an interruption.
const Sfx=(()=>{
 const active=new Set(),cache=new Map(),files=new Set(['start','move','take','check','castle','end']);
 let player=null,hidden=document.hidden,queue=null,deadline=0,probe=0,settling=0,timeHead=0,repairing=false,broken=false,lastAttempt=-1000;
 const usable=()=>pref.audio&&!hidden&&!document.hidden;
 const safe=job=>{try{Promise.resolve(job()).catch(()=>{})}catch{}};
 function silence(){
   queue=null;clearTimeout(deadline);
   for(const a of active){try{a.stop()}catch{}try{a.disconnect()}catch{}}
   active.clear();
   if(player)try{player.pause()}catch{}
 }
 function destroy(){
   const old=audioCtx;audioCtx=null;
   clearTimeout(probe);probe=0;clearTimeout(settling);repairing=broken=false;lastAttempt=-1000;
   cache.clear();silence();player=null;
   if(old){old.onstatechange=null;if(old.state!=='closed')safe(()=>old.close())}
 }
 function wav(name){
   if(!usable()||!files.has(name)||typeof Audio!=='function')return;
   try{
     if(!player){player=new Audio();player.preload='auto'}
     player.pause();player.src='./assets/'+name+'.wav';safe(()=>player.play())
   }catch{}
 }
 function node(c,name){
   if(!cache.has(name)){
     const x=sample(name,c.sampleRate),b=c.createBuffer(1,x.length,c.sampleRate);
     b.getChannelData(0).set(x);cache.set(name,b)
   }
   const a=c.createBufferSource();a.buffer=cache.get(name);a.connect(c.destination);
   a.onended=()=>{active.delete(a);try{a.disconnect()}catch{}};
   active.add(a);a.start(0)
 }
 function flush(c){
   if(!usable()||c!==audioCtx||!queue||broken||repairing||c.state!=='running')return;
   const item=queue;queue=null;clearTimeout(deadline);
   if(performance.now()-item.at>260)return;
   try{node(c,item.name);check(c)}catch{broken=true;wav(item.name)}
 }
 function request(c){
   if(!usable()||c!==audioCtx||c.state==='closed')return;
   lastAttempt=performance.now();
   try{
     Promise.resolve(c.resume()).then(()=>{
       if(c!==audioCtx||!usable())return;
       if(c.state==='running'){flush(c);check(c)}
     }).catch(()=>{})
   }catch{}
 }
 // Some interrupted contexts still report running even though their clock has stopped.
 function check(c){
   if(!usable()||probe||repairing||broken||c!==audioCtx)return;
   timeHead=c.currentTime;
   probe=setTimeout(()=>{
     probe=0;if(c!==audioCtx||!usable())return;
     if(c.state==='running'&&c.currentTime-timeHead>.001)return;
     if(c.state==='running')cycle(c);
     else if(c.state!=='closed'){
       request(c);
       clearTimeout(settling);
       settling=setTimeout(()=>{if(c===audioCtx&&usable()&&c.state!=='running')broken=true},420)
     }
   },300)
 }
 function cycle(c){
   if(repairing||c!==audioCtx||!usable())return;
   repairing=true;clearTimeout(probe);probe=0;clearTimeout(settling);
   for(const a of active)try{a.stop()}catch{}
   const point=c.currentTime;
   const proceed=()=>{if(c===audioCtx&&usable()&&repairing)request(c)};
   try{Promise.resolve(c.suspend()).then(proceed,proceed)}catch{proceed()}
   settling=setTimeout(()=>{
     if(c!==audioCtx||!usable())return;
     repairing=false;
     if(c.state!=='running'||c.currentTime-point<.001){broken=true;return}
     flush(c)
   },340)
 }
 function wake(gesture=false){
   if(!usable())return null;
   const Context=window.AudioContext||window.webkitAudioContext;
   if(!Context)return null;
   if(audioCtx&&(audioCtx.state==='closed'||gesture&&broken))destroy();
   if(!audioCtx){
     try{audioCtx=new Context()}catch{return null}
     const c=audioCtx;
     c.onstatechange=()=>{
       if(c!==audioCtx||!usable()||repairing)return;
       if(c.state==='running'){broken=false;flush(c);check(c)}
       else if(c.state==='closed')broken=true;
       else{
         for(const a of active)try{a.stop()}catch{}
         check(c)
       }
     }
   }
   const c=audioCtx;
   if(!repairing&&c.state!=='running'&&(gesture||performance.now()-lastAttempt>110))request(c);
   if(!broken&&!repairing){flush(c);check(c)}
   return c
 }
 function play(name){
   if(!usable()||!files.has(name))return;
   const c=wake(!!navigator.userActivation?.isActive);
   if(!c||broken){wav(name);return}
   clearTimeout(deadline);
   const item=queue={name,at:performance.now()};
   // Never replay a queue of obsolete moves once the phone is unlocked.
   deadline=setTimeout(()=>{
     if(queue!==item)return;
     queue=null;
     if(performance.now()-item.at<260)wav(name)
   },165);
   flush(c)
 }
 function background(){
   if(hidden)return;
   hidden=true;silence();clearTimeout(probe);clearTimeout(settling);probe=0;repairing=false;
   const c=audioCtx;
   if(c?.state==='running')safe(()=>c.suspend())
 }
 function foreground(){
   if(document.hidden)return;
   const wasHidden=hidden;hidden=false;
   if(!pref.audio||!audioCtx)return;
   // Re-arm even when iOS restores the page from its navigation cache.
   if(wasHidden&&audioCtx.state==='running')request(audioCtx);
   wake(false)
 }
 for(const evt of ['pointerdown','pointerup','touchend','keydown','click']){
   document.addEventListener(evt,e=>{
     if(!e.isTrusted||!pref.audio||document.hidden)return;
     if(hidden)foreground();
     if(!audioCtx||audioCtx.state!=='running'||broken)wake(true);
   },{capture:true,passive:true})
 }
 document.addEventListener('visibilitychange',()=>document.hidden?background():foreground());
 window.addEventListener('pagehide',background);
 window.addEventListener('pageshow',foreground);
 window.addEventListener('focus',foreground);
 navigator.mediaDevices?.addEventListener?.('devicechange',foreground);
 return {play,wake,destroy}
})();
function wakeSound(){Sfx.wake(true)}
function sound(type='move'){Sfx.play(type)}




// Original, short physical clicks. The same PCM can be used without Web Audio.
function sample(type,rate){
 const vol={move:.38,take:.48,check:.46,castle:.43,end:.40,start:.28}[type]||.3;
 const two=['take','castle','end','check','start'].includes(type),offset=type==='take'?.038:.098;
 const pcm=new Float32Array(Math.ceil(rate*(two?offset+.128:.096)));
 const knock=(delay,f,duration,level)=>{
   const start=Math.floor(rate*delay);
   for(let i=0;i<Math.floor(duration*rate);i++){
     const t=i/rate;
     pcm[start+i]+=level*vol*(.69*Math.sin(6.283*f*t)*Math.exp(-t*48)+.22*Math.sin(6.283*f*2.35*t)*Math.exp(-t*74)+(Math.random()-.5)*Math.exp(-t*127))*(1-Math.exp(-t*4300))
   }
 };
 knock(0,type==='take'?375:type==='check'?746:513,.096,1);
 if(two)knock(offset,type==='check'?925:290,.128,.85);
 return pcm
}
function mkWorker(use=pref.mode){
 const e=++epoch;
 try{localStorage.setItem('pymn6.boot',lineup()[0]?'gm':'pymn')}catch{}
 clearTimeout(delayTimer);delayTimer=0;queuedMove=null;
 if(worker)worker.terminate();worker=null;thinking=false;readied=false;clearTimeout(watchdog);
 // Keep fallback scoped to this attempt. A reconnect should retry the preferred engine.
 $('engineStatus').textContent='آماده‌سازی موتور…';$('engineState').classList.remove('ready');
 PymnLoader.begin();
 const onFail=()=>{
   if(e!==epoch)return;
   clearTimeout(boot);
   if(use==='fast'){mkWorker('js');return}
   if(retries++<1){mkWorker(use);return}
   epoch++;
   clearTimeout(watchdog);worker?.terminate();worker=null;readied=false;thinking=false;
   PymnLoader.finish(true);
   $('engineStatus').textContent='بارگذاری نشد. برای تلاش دوباره لمس کن';
   $('engineState').classList.remove('ready');
   if(mode==='play'){remaining[game.turn()]=timeLeft(game.turn());turnStart=0;snapshot()}
   refreshStatus()
 };
 const limit=()=>setTimeout(()=>{if(!readied&&e===epoch)onFail()},28000);
 let boot=limit();
 worker=preparePool(use,(step,pc)=>{
   if(e!==epoch||readied)return;
   clearTimeout(boot);boot=limit();PymnLoader.report(step,pc)
 },onFail,d=>{
   if(e!==epoch)return;
   if(d.type==='ready'){
    clearTimeout(boot);readied=true;PymnLoader.finish();enableOffline();
    $('engineState').classList.add('ready');$('start').disabled=false;
    $('engineStatus').textContent=(lineup().includes(true)?'PYMN 7.1':'pymn 6.5')+'  ·  '+(use==='js'?'JavaScript':'WebAssembly');
    if(mode==='play'&&!turnStart&&!paused)turnStart=now();
    refreshStatus();think();return
   }
   if(d.type==='error'){clearTimeout(boot);onFail();return}
   if(d.id!==token||mode!=='play'||game.turn()===human)return;
   if(d.type==='thinking'){if(atEnd())$('speed').textContent='عمق '+d.depth;return}
   if(d.type==='move'){
    clearTimeout(watchdog);thinking=false;
    if(!legalResult(d.uci)){onFail();return}
    retries=0;
    // In a live simulation only charge worker search time, not a blocked UI or a hidden tab.
    if(pair&&!paused&&turnStart&&Number.isFinite(d.spent))turnStart=now()-Math.max(0,d.spent);
    acceptReply(d)
   }
 });
}
function think(){
 if(paused||delayTimer||queuedMove)return;
 if(mode!=='play'||game.turn()===human||thinking||!readied||!worker)return;
 thinking=true;let id=++token;
 $('speed').textContent='';refreshStatus();
 const w=timeLeft('w'),b=timeLeft('b');
 worker.postMessage({id,style:seat(game.turn()),versus:pair&&isGM(pair[other(game.turn())])?pair[other(game.turn())]:'Auto',fen:rootFen===init.fen()?null:rootFen,moves:moves.map(m=>m.uci),w,b});
 clearTimeout(watchdog);
 watchdog=setTimeout(()=>{
   if(id!==token||!thinking||mode!=='play')return;
   if(pair&&(document.hidden||paused))return;
   if(timeLeft(game.turn())<=0&&!pair){timeout();return}
   mkWorker();
 },Math.min(Math.max(3200,timeLeft(game.turn())*.3+1000),timeLeft(game.turn())+70));
}
const squares=[];
function place(i){const j=reverse?63-i:i;return qname(j%8,j>>3)}
function posIndex(s){const j=(8-Number(s[1]))*8+abc.indexOf(s[0]);return reverse?63-j:j}
function fromPoint(x,y){
 const r=board.getBoundingClientRect(),a=Math.floor((x-r.left)/r.width*8),b=Math.floor((y-r.top)/r.height*8);
 return a>=0&&a<8&&b>=0&&b<8?place(b*8+a):''
}
for(let i=0;i<64;i++){
 const btn=document.createElement('button');btn.type='button';btn.className='cell'+(((i%8+(i>>3))%2)?' d':'');
 btn.tabIndex=i===0?0:-1;board.append(btn);squares.push(btn);
}
function marks(b=visible()){
 const last=Studio.last()||(view?moves[view-1]:null),check=b.isCheck();
 const pawn=selected&&b.get(selected)?.type==='p';
 for(let i=0;i<64;i++){
   const el=squares[i],sq=el.dataset.sq,pc=b.get(sq);
   el.classList.toggle('last',!!last&&(last.from===sq||last.to===sq));
   el.classList.toggle('sel',selected===sq);
   el.classList.toggle('legal',pref.hints&&legal.includes(sq));
   // A legal diagonal pawn move is a capture even if its target is empty.
   el.classList.toggle('take',pref.hints&&legal.includes(sq)&&(!!pc||!!pawn&&sq[0]!==selected[0]));
   el.classList.toggle('pre',!!pending&&atEnd()&&(pending.from===sq||pending.to===sq));
   el.classList.toggle('danger',check&&pc?.type==='k'&&pc.color===b.turn());
 }
}
function drawArrows(temp){
 const xy=s=>{let i=posIndex(s);return [(i%8)*100+50,(i>>3)*100+50]};
 const lines=temp?[...arrows,temp]:arrows;
 $('arrows').innerHTML=lines.map(([s,t])=>{
   const [x,y]=xy(s),[u,v]=xy(t),r=Math.hypot(u-x,v-y);
   if(!r)return '<circle cx="'+x+'" cy="'+y+'" r="42" stroke="#286b4c" stroke-width="9" fill="none" opacity=".8"/>';
   const a=Math.atan2(v-y,u-x)*180/Math.PI;
   return '<path transform="translate('+x+' '+y+') rotate('+a+')" opacity=".85" fill="#227456" d="M0 -8 H'+(r-43)+'V-23L'+(r-6)+' 0L'+(r-43)+' 23V8H0Z"/>'
 }).join('')
}
// Set the start of the transition from the actual painted position, including
// a still-moving piece when the player steps quickly through the history.
const motionOK=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
// The scene only decorates the displayed position. It never modifies chess rules or clocks.
const KingScene=(()=>{
 const layer=document.createElement('div');
 layer.id='kingScene';layer.dir='ltr';layer.setAttribute('aria-hidden','true');
 $('field').append(layer);
 let active='',fallen=null,delay=0,showId='';
 const crown='<svg viewBox="0 0 32 32"><path d="M5 21 2 9q0-3 3-1l6 4 4-8q1-2 2 0l4 8 6-4q3-2 3 1l-3 12q0 2-2 2H7q-2 0-2-2M6 27q0-1.5 2-1.5h16q2 0 2 1.5t-2 1.5H8q-2 0-2-1.5Z"/></svg>';
 const tipped='<svg viewBox="0 0 32 32"><path d="M2 15h4v-4h3v4h2q-4-10 3-11 4-1 9 3l5-2v22l-5-2q-5 4-9 3-7-1-3-10H9v4H6v-4H2Z"/><path fill="var(--chip)" d="M14 13q-2-8 6-4v4zm0 6h6v4q-8 4-6-4"/></svg>';
 function cancel(){
   clearTimeout(delay);delay=0;showId='';layer.classList.remove('skip')
 }
 function clear(){
   cancel();
   fallen?.classList.remove('toppled','falling');
   active='';fallen=null;layer.replaceChildren()
 }
 function reveal(){
   const ok=showId===gameId&&mode==='end'&&atEnd()&&!Studio.shown()&&!document.querySelector('dialog[open]');
   cancel();if(ok)show('result')
 }
 function result(animate){
   cancel();
   if(!animate||!active||!motionOK()){show('result');return}
   showId=gameId;layer.classList.add('skip');
   delay=setTimeout(reveal,layer.querySelector(".halfTag")?1220:3940)
 }
 $('field').addEventListener('click',event=>{
   if(!delay)return;event.preventDefault();event.stopPropagation();reveal()
 },true);
 document.addEventListener('keydown',event=>{
   if(delay&&['Escape','Enter',' '].includes(event.key)){
     event.preventDefault();event.stopImmediatePropagation();reveal()
   }
 },true);
 function chip(square,win,expand,caption,reason){
   const idx=posIndex(square),col=idx%8,row=idx>>3;
   const x=col*12.5+(col===7?9.5:9.95),y=row*12.5+(row===0?10.2:2.2);
   const flag=document.createElement('div');
   flag.className='kingTag '+(win?'victor':'loser');
   flag.style.left=x+'%';flag.style.top=y+'%';
   flag.innerHTML='<div class="endMini">'+(win?crown:tipped)+'</div>';
   if(expand){
     const bubble=document.createElement('div'),text=document.createElement('strong'),small=document.createElement('small');
     bubble.className='endBubble';bubble.lang='fa';bubble.dir='rtl';
     if(x>51)flag.classList.add('extendLeft');
     // Keep Persian joining and diacritics intact during the animation.
     caption.split(' ').forEach((word,i)=>{
       const run=document.createElement('span');
       run.textContent=word;run.style.setProperty('--i',i*3);text.append(run)
     });
     small.textContent=reason;bubble.append(text,small);flag.append(bubble)
   }
   layer.append(flag)
 }
 function half(square,color){
   const i=posIndex(square),col=i%8,row=i>>3;
   const badge=document.createElement('div');
   badge.className='halfTag '+color;
   badge.style.left=(col*12.5+(col===7?9.2:11.73))+'%';
   badge.style.top=(row*12.5+(row===0?3.3:.8))+'%';
   badge.style.setProperty('--pair',(color==='w'?85:177)+'ms');
   // Draw a real fraction, independent of device fonts and RTL digit shaping.
   badge.innerHTML='<div class="halfFace"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M9 18q7 0 9-5h5v21h-7V22h-7zM35 13h7L27 51h-7zM36 51v-4q0-4 7-8 5-3 5-5 0-2-2.5-2-3 0-3 3H36q0-9 10-9 9.5 0 9.5 7.5 0 5-7 8.5l-4 3h11v6z"/></svg></div>';
   layer.append(badge)
 }
 function paint(b,step){
   if(mode!=='end'||!atEnd()||Studio.board()){clear();return}
   const checkmate=b.isCheckmate();
   const tags=reviewInfo?game.getHeaders():{};
   const ending=[why,tags.Termination,tags.PymnEnding].filter(Boolean).join(' ');
   const timed=/زمان|on time|time forfeit|time out|timeout/i.test(ending);
   const resigned=/تسلیم|resign/i.test(ending);
   const decisive=timed||resigned;
   const winner=checkmate?other(b.turn()):decisive&&outcome==='1-0'?'w':decisive&&outcome==='0-1'?'b':'';
   const draw=!winner&&(outcome==='1/2-1/2'||(outcome==='*'&&b.isDraw()));
   if(!winner&&!draw){clear();return}
   const key=[gameId,view,reverse,winner,b.fen()].join('|');
   if(active===key)return;
   const flip=active!=='';clear();
   let winSq='',lostSq='';
   for(const el of squares){
     const p=b.get(el.dataset.sq);if(p?.type!=='k')continue;
     if(p.color===(winner||'w'))winSq=el.dataset.sq;else lostSq=el.dataset.sq
   }
   if(!winSq||!lostSq)return;
   active=key;
   const play=motionOK()&&!flip&&(!!step||!Studio.shown());
   const wait=step?(step.release?90:180):0;
   layer.style.setProperty('--land',wait+'ms');
   layer.classList.toggle('running',play);
   if(draw){half(winSq,'w');half(lostSq,'b');return}
   fallen=squares[posIndex(lostSq)];fallen.style.setProperty('--land',wait+'ms');
   fallen.classList.add('toppled');fallen.classList.toggle('falling',play);
   const observer=!!pair||!!reviewInfo?.names,won=winner===human;
   const label=observer?(winner==='w'?'سفید برد':'سیاه برد'):won?'شما بردید!':'شما باختید';
   const reason=checkmate?'کیش‌ومات':resigned?((won||observer)?'تسلیم حریف':'تسلیم'):'پایان زمان';
   chip(lostSq,false,play&&!observer&&!won,label,reason);
   chip(winSq,true,play&&(observer||won),label,reason)
 }
 return {clear,paint,result,cancel,skip(){if(delay)reveal()}}
})();

function flightOrigin(move){
 if(!move||!motionOK())return null;
 const from=move.back?move.to:move.from, to=move.back?move.from:move.to;
 const startNode=squares[posIndex(from)].querySelector('.man');
 const rect=startNode?.getBoundingClientRect();
 return {from,to,rect}
}
function moveAnimation(m,flight){
 if(!flight)return;
 const {from,to,rect}=flight;
 const boardSize=board.getBoundingClientRect().width,cell=boardSize/8;
 if(!cell)return;
 const bullet=mode==='play'&&(gameMinutes===1||Math.min(remaining.w,remaining.b)<12000);
 const tempo=bullet?.81:1;
 const travel=(x,y,start,release)=>{
   const target=squares[posIndex(y)],node=target.querySelector('.man');
   if(!node?.animate)return;
   const source=start||squares[posIndex(x)].getBoundingClientRect(),at=target.getBoundingClientRect();
   const dx=(release?.x??source.left+source.width/2)-(at.left+at.width/2);
   const dy=(release?.y??source.top+source.height/2)-(at.top+at.height/2);
   const distance=Math.hypot(dx,dy)/cell;
   const duration=release?114:Math.round(Math.min(265,159+distance*19)*tempo);
   target.classList.add('flying');
   const animation=node.animate([
    {transform:'translate3d('+dx+'px,'+dy+'px,0) scale('+(release?.scale||1)+')'},
    {transform:'translate3d(0,0,0) scale(1)'}
   ],{duration,easing:release?'cubic-bezier(.16,.76,.25,1)':'cubic-bezier(.22,.55,.24,1)'});
   target._flight=animation;
   animation.onfinish=animation.oncancel=()=>{if(target._flight===animation){target.classList.remove('flying');target._flight=null}};
   return duration
 };
 const duration=travel(from,to,rect,m.release);
 if(!duration)return;
 if(m.flags?.includes('k')||m.flags?.includes('q')){
   const short=m.flags.includes('k'),rank=from[1],a=(short?'h':'a')+rank,z=(short?'f':'d')+rank;
   travel(m.back?z:a,m.back?a:z)
 }
 if(m.captured&&!m.back){
   const captured=m.flags?.includes('e')?m.to[0]+m.from[1]:m.to;
   const i=posIndex(captured),ghost=document.createElement('span');
   ghost.className='depart';ghost.style.left=(i%8)*12.5+'%';ghost.style.top=(i>>3)*12.5+'%';
   ghost.innerHTML=piece(m.captured,other(m.color));ghost.setAttribute('aria-hidden','true');board.append(ghost);
   const fade=ghost.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.68)'}],{duration:duration*.70,delay:m.release?0:duration*.10,fill:'forwards',easing:'ease-in-out'});
   fade.onfinish=fade.oncancel=()=>ghost.remove()
 }
}
function draw(animate){
 const b=visible(),flight=flightOrigin(animate);
 board.querySelectorAll('.depart').forEach(el=>el.remove());
 for(let i=0;i<64;i++){
   const el=squares[i],sq=place(i),pc=b.get(sq),key=sq+(pc?pc.type+pc.color:'');
   if(el._paint===key)continue;
   if(el._flight){el._flight.cancel();el._flight=null;el.classList.remove('flying')}
   el._paint=key;
   el.dataset.sq=sq;el.setAttribute('aria-label',sq+(pc?' '+nameOf[pc.type]+' '+colorFa(pc.color):''));
   el.innerHTML=(i%8===0?'<em class="rank">'+sq[1]+'</em>':'')+(i>55?'<em class="file">'+sq[0]+'</em>':'')+(pc?piece(pc.type,pc.color):'')
 }
 marks(b);drawArrows();
 const values={p:1,n:3,b:3,r:5,q:9,k:0};
 const material=b.board().flat().reduce((v,p)=>!p?v:v+values[p.type]*(p.color==='w'?1:-1),0);
 for(const id of ['above','below']){
   const c=reverse===(id==='above')?'w':'b',el=$(id);
   const person=!watching()&&(c===human||reviewInfo?.names);
   const avatar=isGM(seat(c))?photo(seat(c)):person&&!reviewInfo?.names?Club.profileArt():person?icon('user'):'<img src="assets/rook.png" alt="">';
   el.dataset.color=c;
   if(el._avatar!==avatar){el.querySelector('.avatar').innerHTML=avatar;el._avatar=avatar}
   const label=el.querySelector('strong'),who=playerName(c);
   if(label.textContent!==who){label.dir=person||isGM(seat(c))?'auto':'ltr';label.textContent=who;label.title=who}
   updateTakes(el,c,material*(c==='w'?1:-1));
 }
 Club.players();tick();historyUI();refreshStatus();Studio.sync(!!flight);
 if(flight)moveAnimation(animate,flight);
 KingScene.paint(b,animate)
}
function historyUI(){
 const a=$('moves'),ribbon=$('ribbon');
 ribbon.hidden=mode==='setup';
 const cacheKey=[gameId,moves.length,moves.at(-1)?.uci,rootFen].join('/');
 if(a._last!==cacheKey){
   const fresh=document.createDocumentFragment();
   let row;
   for(let j=0;j<moves.length;j++){
    const m=moves[j];
    if(!row||m.color==='w'){
     row=document.createElement('div');row.className='moveRow';
     const num=document.createElement('span');num.textContent=String(Number(rootFen.split(' ')[5])+Math.floor((j+(rootFen.split(' ')[1]==='b'?1:0))/2));
     num.textContent+=m.color==='w'?'.':'…';row.append(num);fresh.append(row)
    }
    const but=document.createElement('button');but.textContent=m.san;but.dataset.ply=String(j+1);if(m.color==='b'&&row.childNodes.length===1)but.className='blackFirst';row.append(but)
   }
   a.replaceChildren(fresh);a._last=cacheKey;
   if(moves.length)ribbon.replaceChildren(...Array.from(a.childNodes,n=>n.cloneNode(true)));
   else ribbon.innerHTML='<span dir="rtl">آغاز بازی</span>'
 }
 for(const list of [a,ribbon]){
   const former=list.querySelector('.now'),active=list.querySelector('[data-ply="'+view+'"]');
   if(former!==active){former?.classList.remove('now');active?.classList.add('now')}
 }
 $('empty').hidden=!!moves.length;$('moves').hidden=!moves.length;
 $('first').disabled=$('prev').disabled=view===0;$('next').disabled=$('end').disabled=atEnd();
 $('exports').hidden=!moves.length&&mode!=='end';$('savePgn').disabled=$('copyPgn').disabled=!moves.length&&mode!=='end';
 if(mode!=='setup'){
   const active=a.querySelector('.now');a.scrollTop=active?active.parentNode.offsetTop-a.clientHeight/2:0;
   const item=ribbon.querySelector('.now');
   ribbon.scrollLeft=item?item.getBoundingClientRect().left-ribbon.getBoundingClientRect().left+ribbon.scrollLeft-(ribbon.clientWidth-item.offsetWidth)/2:0
 }
}


function refreshStatus(){
 $('setup').hidden=mode!=='setup';$('pickStyle').disabled=mode!=='setup';$('match').hidden=mode==='setup';
 $('restart').hidden=mode!=='play';$('rematch').hidden=mode!=='end';$('resign').hidden=mode!=='play';
 $('runtime').disabled=mode==='play';
 const done=mode==='end';$('reviewBar').hidden=!done;
 if(done)Studio.status();
 $('analyseResult').disabled=$('analyse').disabled=!moves.length;$('undo').hidden=mode!=='play'||!allowUndo;
 $('playback').disabled=!moves.length;
 if(done&&!replayTimer&&!Studio.shown())$('playback').innerHTML=icon('play')+(atEnd()?'پخش از ابتدا':'پخش');
 if(done)$('branch').disabled=!readied||visible().isGameOver();
 $('branchStart').disabled=!readied;
 $('again').disabled=!readied;
 $('undo').disabled=!allowUndo||mode!=='play'||!moves.some((m,i)=>i>=lockedPly&&m.color===human)||!atEnd();
 $('status').textContent=!atEnd()?'مرور بازی'+(mode==='play'?' · ساعت فعال است':''):mode==='end'?why:!readied?'آماده‌سازی موتور…':game.turn()===human?'نوبت شماست':pending?'پیش‌حرکت ثبت شد':'در حال فکر…';
 $('match').classList.toggle('thinking',thinking);
 if(!thinking||!atEnd())$('speed').textContent=mode==='end'?outcome:game.isCheck()?'کیش':'';
 watchStatus();Club.refreshGame()
}
function goto(n,auto=false,cut=false){
 if(!auto)Studio.manual();
 Studio.clearPreview();
 if(!auto)pauseReplay();
 cleanDrag();dismiss();clearChoice();arrows=[];const oldView=view;view=Math.max(0,Math.min(moves.length,n));draw(!cut&&Math.abs(view-oldView)===1?{...moves[Math.max(view,oldView)-1],back:view<oldView}:null);
 if(reviewInfo&&!auto)snapshot()
}
function legalResult(u){
 if(!u||!u.match(/^[a-h][1-8][a-h][1-8][nbrq]?$/))return false;
 return game.moves({square:u.slice(0,2),verbose:true}).some(m=>m.to===u.slice(2,4)&&(m.promotion||'')===u.slice(4))
}
function timeWin(c){
 const own=game.board().flat().filter(p=>p&&p.color===c&&p.type!=='k');
 return own.length===0||game.isInsufficientMaterial()?null:c
}
function timeout(){
 if(mode!=='play')return;
 const c=game.turn();remaining[c]=0;const winner=timeWin(other(c));finish(winner,winner?pair?'پایان زمان '+colorFa(c):(winner===human?'برد زمانی شما':'پایان زمان شما'):'تساوی با پایان زمان')
}
function finish(winner,description,finalStep){
 if(mode==='end')return;
 GamesPage.leave('finish');
 if(turnStart)remaining[game.turn()]=timeLeft(game.turn());
 clearTimeout(delayTimer);delayTimer=0;queuedMove=null;paused=false;
 mode='end';outcome=winner?(winner==='w'?'1-0':'0-1'):'1/2-1/2';why=description;
 turnStart=0;token++;clearTimeout(watchdog);const was=thinking;thinking=false;
 clearChoice();dismiss();cleanDrag();pending=null;view=moves.length;draw(finalStep);snapshot();storeGame();sound('end');
 $('result').dataset.outcome=winner?(pair||winner===human?'win':'loss'):'draw';
 $('resultTitle').textContent=winner?pair?playerName(winner)+' برد':(winner===human?'شما بردید':'شما باختید'):'بازی مساوی شد';
 $('score').textContent=winner?outcome.replace('-','–'):'½–½';$('score').classList.toggle('drawScore',!winner);$('reason').textContent=why;
 all('dialog[open]').forEach(x=>x.close());KingScene.result(true);
 Club.afterFinish();
 if(was)mkWorker()
}
function terminal(step){
 if(game.isCheckmate()){const winner=other(game.turn());finish(winner,pair?'کیش‌ومات · برد '+colorFa(winner):winner===human?'کیش‌ومات · شما بردید':'کیش‌ومات · '+playerName(winner)+' برد',step);return true}
 const draw=game.isStalemate()?'پات':game.isThreefoldRepetition()?'تکرار سه‌باره':game.isInsufficientMaterial()?'کمبود مهره':game.isDrawByFiftyMoves()?'قانون پنجاه حرکت':'';
 if(draw){finish(null,'تساوی · '+draw,step);return true}return false
}
function playMove(uci,cpu=false,byDrag=false,trace=null){
 if(mode!=='play'||(pair&&!cpu)||!legalResult(uci))return;
 const c=game.turn(),before={...remaining},latest=atEnd();remaining[c]=timeLeft(c);
 if(remaining[c]<=0)return timeout();
 const m=game.move(uci);moves.push({...m,uci,before,trace,afterClock:remaining[c]});if(latest)view=moves.length;
 turnStart=pair?0:now();clearChoice();dismiss();arrows=[];
 if(cpu&&drag&&!drag.mark){
   if(game.get(drag.sq)?.color!==human)cleanDrag();
   else if(selected===drag.sq||ghost)select(drag.sq)
 }
 const next=pending;pending=null;
 if(terminal(latest?{...m,release:byDrag||null}:null))return;
 sound(game.isCheck()?'check':m.captured?'take':m.isKingsideCastle()||m.isQueensideCastle()?'castle':'move');
 draw(latest?{...m,release:byDrag||null}:null);snapshot();
 if(pair){scheduleTurn();return}
 if(cpu&&next){
    const u=next.from+next.to+next.promotion;
    if(legalResult(u)){playMove(u);return}
    toast('پیش‌حرکت دیگر مجاز نیست')
 }
 think()
}
function reset(preserve=false){
 Club.stop();
 stopDuel();
 KingScene.clear();Studio.reset();
 if(mode!=='setup')$('takeback').checked=false;
 allowUndo=false;
 pauseReplay();rootFen=init.fen();lockedPly=0;reviewInfo=null;gameMinutes=pref.minutes;retries=0;
 cleanDrag();dismiss();arrows=[];pending=null;clearChoice();token++;clearTimeout(watchdog);
 const was=thinking;thinking=false;
 mode='setup';outcome='*';why='';game=new Chess();view=0;moves=[];turnStart=0;
 human=pref.duel?'-':pref.side==='b'?'b':'w';reverse=human==='b';
 remaining={w:pref.minutes*60000,b:pref.minutes*60000};
 if(!preserve)writeLocal('game',null);
 if(was||worker&&workerKey!==lineup().join('/'))mkWorker();else worker?.postMessage({newGame:true});
 controls();draw()
}
function start(forceWhite=false,style=pref.style,undoEnabled=$('takeback').checked){
 if(!readied||mode!=='setup'||$('styles').open||$('clubBox').open)return;
 wakeSound();
 pair=pref.duel?{w:pref.w,b:pref.b}:null;
 human=pair?'-':forceWhite?'w':pref.side==='r'?(crypto.getRandomValues(new Uint8Array(1))[0]%2?'b':'w'):pref.side;
 allowUndo=!pair&&undoEnabled===true;reverse=human==='b';mode='play';gameStyle=pair?pair.w:style;gameId=crypto.randomUUID?.()||Date.now().toString(36);gameDate=new Date().toLocaleDateString('sv-SE').replaceAll('-','.');
 turnStart=syncEngines()?0:now();sound('start');draw();snapshot();think()
}
function undo(){
 if(!allowUndo||mode!=='play'||!atEnd())return;
 let n=moves.length-1;while(n>=0&&moves[n].color!==human)n--;
 if(n<lockedPly)return;
 token++;let was=thinking;thinking=false;clearTimeout(watchdog);
 remaining={...moves[n].before};while(moves.length>n){game.undo();moves.pop()}
 pending=null;view=n;turnStart=now();cleanDrag();clearChoice();dismiss();arrows=[];
 if(was)mkWorker();else worker?.postMessage({newGame:true});
 draw();snapshot()
}

function clearChoice(){selected='';legal=[]}
function dismiss(){prom=null;$('promotion').hidden=true;$('promotion').innerHTML=''}
function destinations(sq){
 let b=game;
 const speculative=b.turn()!==human;
 if(speculative){
   let fields=b.fen().split(' ');fields[1]=human;fields[3]='-';
   try{b=new Chess(fields.join(' '),{skipValidation:true})}catch{return []}
 }
 try{
   const targets=new Set(b.moves({square:sq,verbose:true}).map(m=>m.to));
   // A premove can anticipate an enemy double push. Validate both plies,
   // including slider checks after removing both pawns, then revalidate live.
   if(speculative&&pref.premoves&&b.get(sq)?.type==='p'&&sq[1]===(human==='w'?'5':'4')){
     for(const delta of [-1,1]){
       const file=abc[abc.indexOf(sq[0])+delta];if(!file)continue;
       const from=file+(human==='w'?'7':'2');
       if(game.get(from)?.type!=='p')continue;
       const advance=game.moves({square:from,verbose:true}).find(m=>m.flags.includes('b'));
       if(!advance)continue;
       for(const m of new Chess(advance.after).moves({square:sq,verbose:true})){
         if(m.flags.includes('e'))targets.add(m.to)
       }
     }
   }
   return [...targets]
 }catch{return []}
}
function select(sq){selected=sq;legal=destinations(sq);marks()}
function tryMove(from,to,t='',byDrag=false){
 if(watching())return;
 if(!from||from===to||!atEnd())return;
 const pc=game.get(from);
 if(!pc||pc.color!==human||game.get(to)?.color===human||!destinations(from).includes(to)){clearChoice();marks();return}
 if(pc.type==='p'&&('18'.includes(to[1]))&&!t){
   if(pref.autoQ)t='q';
   else{
     pressedOverlay=false;prom={from,to};$('promotion').innerHTML='<div>'+['q','r','b','n'].map(p=>'<button aria-label="'+nameOf[p]+'" data-prom="'+p+'">'+piece(p,human)+'</button>').join('')+'</div>';
     $('promotion').hidden=false;return
   }
 }
 if(mode==='setup'){if(!readied){toast('موتور در حال آماده‌سازی است');return}start(true)}
 if(mode!=='play')return;
 if(game.turn()!==human){
   if(pref.premoves){pending={from,to,promotion:t};clearChoice();marks();refreshStatus()}return
 }
 playMove(from+to+t,false,byDrag)
}
function tap(sq){
 if(watching())return;
 if(!sq||mode==='end'||!atEnd())return;
 if(selected===sq){clearChoice();marks();return}
 if(game.get(sq)?.color===human){select(sq);return}
 if(selected)tryMove(selected,sq);else{clearChoice();marks()}
}
function cleanDrag(){
 if(drag){clearTimeout(drag.wait);if(drag.frame)cancelAnimationFrame(drag.frame);drag=null}
 ghost?.remove();ghost=null;
 board.querySelectorAll('.moving,.target').forEach(x=>x.classList.remove('moving','target'))
}
function annotate(a,b){
 if(!b)return;const i=arrows.findIndex(([s,t])=>s===a&&t===b);
 if(i>=0)arrows.splice(i,1);else arrows.push([a,b]);
 drawArrows()
}
// A mobile compatibility click is occasionally retargeted to a dialog
// that appeared on pointerup. Only the next real gesture may activate it.
let boardRelease=0;
document.addEventListener('pointerdown',()=>{boardRelease=0},true);
document.addEventListener('click',e=>{
 if(e.isTrusted&&e.detail&&boardRelease&&now()-boardRelease<750){
   boardRelease=0;e.preventDefault();e.stopImmediatePropagation()
 }
},true);
board.oncontextmenu=e=>e.preventDefault();
board.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||drag||prom||![0,2].includes(e.button))return;
 e.preventDefault();wakeSound();const sq=fromPoint(e.clientX,e.clientY);if(!sq)return;
 const pc=game.get(sq),mark=e.button===2;
 if(!mark){arrows=[];drawArrows();pending=null;marks();refreshStatus()}
 board.setPointerCapture(e.pointerId);
 const canMove=!watching()&&!mark&&atEnd()&&mode!=='end'&&pc?.color===human&&(game.turn()===human||pref.premoves);
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,sq,canMove,pc,mark,to:sq,moved:false,was:selected,touch:e.pointerType!=='mouse'};
 if(drag.touch&&!mark)drag.wait=setTimeout(()=>{
   if(drag&&!drag.moved){drag.mark=true;clearChoice();marks();drawArrows([sq,sq])}
 },510);
 if(mark)drawArrows([sq,sq]);
});
board.addEventListener('pointermove',e=>{
 const d=drag;if(!d||d.id!==e.pointerId)return;
 const x=e.clientX,y=e.clientY;
 if(!d.moved&&Math.hypot(x-d.x,y-d.y)<(d.touch?7:4))return;
 clearTimeout(d.wait);d.moved=true;
 const dest=fromPoint(x,y);
 if(d.mark){d.to=dest;drawArrows(dest?[d.sq,dest]:null);return}
 if(!d.canMove)return;
 if(!ghost){
   select(d.sq);
   d.size=board.getBoundingClientRect().width/8;
   ghost=document.createElement('div');ghost.className='dragging';ghost.innerHTML=piece(d.pc.type,d.pc.color);
   ghost.style.width=ghost.style.height=d.size*(d.touch?1.26:1)+'px';
   document.body.append(ghost);squares[posIndex(d.sq)].classList.add('moving')
 }
 if(d.to!==dest){if(d.to)squares[posIndex(d.to)].classList.remove('target');d.to=dest;if(dest)squares[posIndex(dest)].classList.add('target')}
 d.cx=x;d.cy=y;
 const follow=()=>{d.frame=0;if(ghost&&drag===d)ghost.style.transform='translate3d('+(d.cx-d.size*(d.touch?.63:.5))+'px,'+(d.cy-d.size*(d.touch?.94:.5))+'px,0)'};
 if(!ghost.style.transform)follow();else if(!d.frame)d.frame=requestAnimationFrame(follow)
});
board.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 boardRelease=now();const d=drag,to=fromPoint(e.clientX,e.clientY);cleanDrag();
 if(d.mark){annotate(d.sq,to);return}
 if(mode==='end'&&!d.moved){KingScene.skip();return}
 if(mode==='setup'&&pref.side!=='w'){toast('برای تعیین رنگ، شروع بازی را بزن');clearChoice();marks();return}
 if(!atEnd()||mode==='end'||(game.turn()!==human&&!pref.premoves))return;
 if(d.moved&&d.canMove&&to&&to!==d.sq)tryMove(d.sq,to,'',{x:e.clientX,y:e.clientY-(d.touch?board.getBoundingClientRect().width/8*.31:0),scale:d.touch?1.26:1});
 else if(d.moved&&(!to||to!==d.sq)){clearChoice();marks()}
 else tap(d.sq)
});
board.addEventListener('pointercancel',()=>{cleanDrag();clearChoice();marks();drawArrows()});
board.addEventListener('lostpointercapture',()=>{if(drag){cleanDrag();marks();drawArrows()}});
board.addEventListener('click',e=>{if(e.detail!==0)return;const sq=e.target.closest('.cell')?.dataset.sq;if(!sq)return;if(mode==='setup'&&pref.side!=='w')return;tap(sq)});
board.addEventListener('keydown',e=>{
 const i=squares.indexOf(e.target),d=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8})[e.key];if(i<0||!d)return;
 e.preventDefault();e.stopPropagation();const j=Math.max(0,Math.min(63,i+d));squares[i].tabIndex=-1;squares[j].tabIndex=0;squares[j].focus()
});
var pressedOverlay=false;
$('promotion').onpointerdown=()=>{pressedOverlay=true};
$('promotion').onclick=e=>{
 if(!pressedOverlay&&e.detail!==0)return;
 pressedOverlay=false;
 const choice=e.target.closest('[data-prom]')?.dataset.prom,q=prom;dismiss();
 if(q&&choice)tryMove(q.from,q.to,choice);else{clearChoice();marks()}
};
function controls(){
 document.documentElement.dataset.board=pref.boardTone;
 for(const elm of all('[name=boardTone]'))elm.checked=elm.value===pref.boardTone;
 document.documentElement.toggleAttribute('data-bright',pref.light);
 document.querySelector('[name="theme-color"]').content=pref.light?'#faf9f7':'#0b1526';
 $('theme').innerHTML=icon(pref.light?'moon':'sun');$('theme').setAttribute('aria-pressed',String(pref.light));
 $('audio').innerHTML=icon(pref.audio?'sound':'mute');$('audio').setAttribute('aria-pressed',String(pref.audio));
 updateDuel();$('runtime').value=pref.mode;$('styleMark').innerHTML=seatIcon(pref.style);
 const name=$('pickStyle').querySelector('strong');name.textContent=seatName(pref.style);if(PymnLibrary.ready)name.insertAdjacentHTML('beforeend',Club.eloBadge(pref.style));
 $('pickStyle').setAttribute('aria-label','سبک بازی، '+seatName(pref.style)+'، تغییر سبک');
 for(const n of ['coord','hints','premoves','autoQ'])$(n).checked=pref[n];
 board.classList.toggle('hidecoord',!pref.coord);
 all('[data-minute]').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.minute===pref.minutes)));
 all('[data-side]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.side===pref.side)))
}
function bind(id,action){$(id).onclick=action}
all('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target.closest('[data-close]')||e.target===d&&(e.clientX<d.getBoundingClientRect().left||e.clientY<d.getBoundingClientRect().top||e.clientX>d.getBoundingClientRect().right||e.clientY>d.getBoundingClientRect().bottom))d.close()}));
all('[data-minute]').forEach(x=>x.onclick=()=>{pref.minutes=+x.dataset.minute;savePrefs();reset()});
all('[data-side]').forEach(x=>x.onclick=()=>{pref.side=x.dataset.side;savePrefs();reset()});
for(const k of ['coord','hints','autoQ','premoves'])$(k).onchange=e=>{pref[k]=e.target.checked;if(!pref.premoves)pending=null;savePrefs();controls();marks();refreshStatus()};
$('runtime').onchange=e=>{if(mode==='play')return;pref.mode=e.target.value;savePrefs();retries=0;mkWorker()};
bind('engineState',()=>{if(!readied&&$('start').classList.contains('canRetry')){retries=0;mkWorker()}});
bind('audio',()=>{pref.audio=!pref.audio;savePrefs();controls();Sfx.destroy();if(pref.audio){wakeSound();sound()}});
bind('theme',()=>{pref.light=!pref.light;savePrefs();controls()});
function styleGlyph(id){
 if(isGM(id))return photo(id);
 const paths={
  Brilliant:'M3 9 7 4h10l4 5-9 12L3 9ZM3 9h18M9 9l3-5 3 5-3 12Z',
  Artist:'M9 14 18 3Q22 1 21 5L11 16ZM10 15C4 11 6 19 3 20Q11 22 11 16Z',
  Romantic:'M12 2c3 7-5 7-2 12 1-3 5-3 5-7 9 10 0 15-3 15-6 0-11-6-4-14Q7 11 9 9C10 8 12 5 12 2Z',
  Maestro:'M3 7l5 4 4-7 4 7 5-4-2 10H5ZM6 20h12',
  Classical:'M5 4h3v3h3V4h2v3h3V4h3v6l-3 2 1 5 2 1v2H5v-2l2-1 1-5-3-2ZM8 12h8M7 17h10'
 };
 return '<svg class="icon glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[id]+'"/></svg>'
}
const sheet=$('styles'),handle=$('sheetTop');
// Safari can resize its visual viewport before it re-evaluates vh units.
let viewFrame;
function measureViewport(){
 const v=window.visualViewport;
 const h=Math.round(v&&Math.abs(v.scale-1)<.01&&Math.abs(v.height-innerHeight)<110?v.height:innerHeight);
 const px=h+'px';
 if(document.documentElement.style.getPropertyValue('--liveH')!==px)document.documentElement.style.setProperty('--liveH',px)
}
function updateViewport(){
 cancelAnimationFrame(viewFrame);viewFrame=requestAnimationFrame(measureViewport)
}
measureViewport();window.addEventListener('resize',updateViewport);window.addEventListener('pageshow',updateViewport);
window.addEventListener('orientationchange',updateViewport);window.visualViewport?.addEventListener('resize',updateViewport);
function showStyles(tab='engine'){
 measureViewport();
 if(mode!=='setup')return;
 const list=$('styleOptions'),gm=tab==='gm',opening=!sheet.open;
 $('styleTitle').textContent=chooser==='style'?'انتخاب حریف':'بازیکن '+colorFa(chooser);
 
 for(const id of ['gmTab','styleTab']){
  const on=gm===(id==='gmTab');
  $(id).setAttribute('aria-selected',String(on));$(id).tabIndex=on?0:-1
 }
 list.setAttribute('aria-labelledby',gm?'gmTab':'styleTab');
 list.replaceChildren();
 if(gm)grandmasters.forEach(masterOption);
 else{
 if(chooser!=='style'){
   const btn=document.createElement('button');
   btn.innerHTML='<span>'+seatIcon('PYMN')+'<strong>انجین PYMN</strong><bdi>7.1</bdi><i class="choice">'+(pref[chooser]==='PYMN'?icon('check'):'')+'</i></span><small>بازی با هستهٔ ۷٫۱، بدون تقلید از استاد خاص.</small>';
   inSheet('PYMN',btn)
 }
 for(const [id,[fa,desc]] of Object.entries(styles)){
   const btn=document.createElement('button');btn.dataset.style=id;btn.setAttribute('aria-pressed',String(id===pref[chooser]));
   btn.innerHTML='<span>'+styleGlyph(id)+'<strong>'+fa+'</strong><span class="power" dir="ltr" role="img" aria-label="قدرت نسبی '+relativePower[id]+' از ۱۰" title="قدرت نسبی '+relativePower[id]+' از ۱۰" ><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 10V8m4 2V5m4 5V2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>'+relativePower[id]+'/۱۰</span><bdi dir="ltr">'+id+'</bdi>'+(id==='Brilliant'?'<em>پیش‌فرض</em>':'')+'<i class="choice">'+(id===pref[chooser]?icon('check'):'')+'</i></span><small>'+desc+'</small>';
   inSheet(id,btn)
  }
 }
 if(opening){show('styles');$('styleTitle').focus({preventScroll:true})}
 list.scrollTop=0;sheet.scrollTop=0;
 if(opening)requestAnimationFrame(()=>{const el=list.querySelector('[aria-pressed=true]');if(el&&el.offsetTop+el.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=el.offsetTop-list.clientHeight/2})
}
let swipe;
function closeStyles(){
 if(!sheet.open)return;
 swipe=null;sheet.style.transform='';sheet.close();
 $(chooser==='style'?'pickStyle':chooser==='w'?'pickW':'pickB').focus({preventScroll:true})
}
handle.addEventListener('pointerdown',e=>{
 if(e.target.closest('button,a')||!e.isPrimary||e.button!==0)return;
 handle.setPointerCapture(e.pointerId);swipe={y:e.clientY,id:e.pointerId}
});
handle.addEventListener('pointermove',e=>{
 if(swipe?.id===e.pointerId)sheet.style.transform='translateY('+Math.max(0,e.clientY-swipe.y)+'px)'
});
handle.addEventListener('pointerup',e=>{
 if(swipe?.id!==e.pointerId)return;
 if(e.clientY-swipe.y>58)closeStyles();
 else{swipe=null;sheet.style.transform=''}
});
handle.addEventListener('pointercancel',()=>{swipe=null;sheet.style.transform=''});
sheet.addEventListener('close',()=>{swipe=null;sheet.style.transform=''});
bind('pickStyle',()=>loadChoices('style'));wireChoices();setupSignal();
for(const radio of all('[name=boardTone]'))radio.onchange=()=>{
 if(radio.checked){pref.boardTone=radio.value;controls();savePrefs()}
};
bind('settings',()=>show('prefs'));bind('about',()=>show('credits'));
bind('start',()=>{if($('start').classList.contains('canRetry')){retries=0;mkWorker()}else start()});bind('again',()=>{const min=gameMinutes,style=gameStyle,undoAgain=allowUndo;
 pref.duel=!!pair;if(pair){pref.w=pair.w;pref.b=pair.b}else if(validStyle(style))pref.style=style;
 savePrefs();$('result').close();reset();gameMinutes=min;gameStyle=style;remaining={w:min*60000,b:min*60000};start(false,style,undoAgain)});
bind('flip',()=>{reverse=!reverse;draw();snapshot()});
bind('undo',undo);
let fastTap,justTapped;
document.addEventListener('pointerdown',e=>{
 const target=e.target.closest('#undo,#flip,#first,#prev,#next,#end');
 fastTap=e.isPrimary&&e.pointerType==='touch'&&target&&!target.disabled?{target,id:e.pointerId,x:e.clientX,y:e.clientY}:null
},true);
document.addEventListener('pointerup',e=>{
 const q=fastTap;fastTap=null;
 if(!q||e.pointerId!==q.id||q.target.disabled||Math.hypot(e.clientX-q.x,e.clientY-q.y)>9||!q.target.contains(document.elementFromPoint(e.clientX,e.clientY)))return;
 justTapped={target:q.target,time:now()};q.target.click()
},true);
document.addEventListener('click',e=>{
 if(e.isTrusted&&e.detail&&justTapped?.target.contains(e.target)&&now()-justTapped.time<520){e.preventDefault();e.stopImmediatePropagation();justTapped=null}
},true);bind('rematch',()=>{reset();window.scrollTo(0,0)});
function ask(s){intent=s;if(s==='restart'&&Club.exitLive())return;if(pair&&s==='restart'){$('question').textContent='مسابقه تا اینجا ذخیره شود و به صفحهٔ انتخاب برگردی؟';$('accept').textContent='ذخیره و خروج';show('ask');return}$('question').textContent=s==='resign'?'می‌خواهی این بازی را واگذار کنی؟':'بازی فعلی خاتمه پیدا کند؟';$('accept').textContent=s==='resign'?'تسلیم':'بازی جدید';show('ask')}
bind('resign',()=>ask('resign'));bind('restart',()=>ask('restart'));
bind('accept',()=>{
 $('ask').close();
 if(intent==='load'){const open=stagedLoad;stagedLoad=null;open?.();return}
 if(intent==='resign')finish(other(human),'پایان بازی با تسلیم شما');
 else if(saveEntry()){reset();window.scrollTo(0,0)}
});
bind('first',()=>goto(0));bind('prev',()=>goto(view-1));bind('next',()=>goto(view+1));bind('end',()=>goto(moves.length));
$('ribbon').onclick=$('moves').onclick=e=>{const el=e.target.closest('[data-ply]');if(el)goto(+el.dataset.ply)};
document.addEventListener('keydown',e=>{
 if(GamesPage.open()||document.querySelector('dialog[open]'))return;
 if(e.target.closest('input,select,textarea'))return;
 if(e.key==='Escape'&&Studio.shown()){Studio.exit();return}
 if(e.key==='Escape'){clearChoice();dismiss();pending=null;arrows=[];draw()}
 if(e.key==='ArrowLeft')goto(view-1);if(e.key==='ArrowRight')goto(view+1)
});
bind('copy',async()=>{
 const fen=visible().fen();
 try{await navigator.clipboard.writeText(fen);toast('وضعیت صفحه کپی شد')}
 catch{const a=document.createElement('textarea');a.value=fen;document.body.append(a);a.select();let ok=document.execCommand('copy');a.remove();if(ok)toast('وضعیت صفحه کپی شد');else prompt('FEN',fen)}
});
function makePgn(){
 if(reviewInfo)return reviewInfo.source;
 const g=new Chess(rootFen);
 const first=g.moveNumber(),blackFirst=g.turn()==='b';
 g.header('Event','pymn Offline','Site','Local','Date',gameDate||'????.??.??','Round','1','White',engineName('w'),'Black',engineName('b'),'TimeControl',String(gameMinutes*60),'Result',outcome,'PymnCharacter',pair?pair.w+' vs '+pair.b:gameStyle,'PymnTakeback',allowUndo?'on':'off','PlyCount',String(moves.length),'Termination',outcome==='*'?'unterminated':why.includes('زمان')?'time forfeit':'normal');
 Club.addTags(g);traceTags(g,moves,{w:seat('w'),b:seat('b')});if(!pair)g.setHeader('PymnStyle',gameStyle);
 g.setHeader('WhiteType',human==='w'?'human':'program');g.setHeader('BlackType',human==='b'?'human':'program');
 if(why.includes('تسلیم'))g.setHeader('PymnEnding','resignation');
 let n=g.pgn().split(/\r?\n/).filter(t=>t.startsWith('[')).join('\n')+'\n\n';
 moves.forEach((m,i)=>{
   const rest=m.afterClock??(moves[i+1]?.before||remaining)[m.color],ms=Math.max(0,Math.floor(rest)),s=Math.floor(ms/1000);
   if(i>0&&i%6===0)n+='\n';
   const nr=first+Math.floor((i+(blackFirst?1:0))/2);
   n+=(m.color==='w'?nr+'. ':i===0?nr+'... ':'')+m.san+' ';
   if(m.afterClock!==null)n+='{[%clk 0:'+String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0')+']'+traceComment(m.trace)+'} '
 });
 return n+outcome+'\n'
}
function storeGame(){if(gameId&&!reviewInfo)return saveEntry()}
function download(pgn,id){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([pgn],{type:'application/x-chess-pgn;charset=utf-8'}));a.download='pymn-'+id+'.pgn';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
async function clip(pgn,btn){
 const old=btn.innerHTML;
 function done(){btn.innerHTML=icon('check')+'کپی شد';setTimeout(()=>{btn.innerHTML=old;btn.disabled=false},1500)}
 btn.disabled=true;
 try{await navigator.clipboard.writeText(pgn);done()}catch{
   const a=document.createElement('textarea');a.value=pgn;a.dir='ltr';a.style.cssText='position:fixed;left:1px;top:1px;width:2px;height:2px;opacity:.001';(document.querySelector('dialog[open]')||document.body).append(a);a.focus();a.select();a.setSelectionRange(0,pgn.length);
   let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();
   if(ok)done();else{btn.disabled=false;const d=document.createElement('dialog');d.innerHTML='<p>متن را انتخاب و کپی کن.</p><textarea dir="ltr" readonly style="width:100%;height:220px"></textarea><form method="dialog"><button class="primary">بستن</button></form>';document.body.append(d);d.showModal();const area=d.querySelector('textarea');area.value=pgn;area.select();d.onclose=()=>d.remove()}
 }
}
bind('downloadResult',()=>download(makePgn(),gameId));bind('copyResult',()=>clip(makePgn(),$('copyResult')));
bind('savePgn',()=>download(makePgn(),gameId));bind('copyPgn',()=>clip(makePgn(),$('copyPgn')));
// Read both older PGN-only archives and entries carrying saved clock information.
// No embedded markup, comments or names are evaluated as HTML.
function safeGames(){return PymnLibrary.list()}
function addEntry(item){
 if(item.id===gameId&&game)try{item.card=GamesPage.describe(rootFen,moves,game)}catch{}
 return PymnLibrary.archive(item)
}
function saveEntry(){
 const left={w:timeLeft('w'),b:timeLeft('b')};
 return addEntry({...Club.entryMeta(),userSide:pair?'':human,style:pair?'':gameStyle,id:gameId,when:Date.now(),side:pair?'w':human,score:outcome,reason:why||'ناتمام',plies:moves.length,minutes:gameMinutes,pgn:makePgn(),left})
}
function moveObjects(g){
 const h=g.history({verbose:true});
 return h.map(m=>({...m,uci:m.from+m.to+(m.promotion||'')}))
}
function formatResult(score){
 return score==='1/2-1/2'?'تساوی':score==='1-0'?'برد سفید':score==='0-1'?'برد سیاه':'بازی ناتمام'
}
function parseEntry(entry){
 const source=entry.pgn.trim().replace(/^\uFEFF/,'');
 if(!source||source.length>600000)throw Error('PGN');
 const g=new Chess();
 // Lucas writes adjacent elapsed-time and clock annotations. Join them for
 // the stricter parser only. Keep the original text for re-export.
 const parseSource=source.replace(/\}\s*\{(?=\s*\[%(?:clk|emt)\b)/gi,' ');
 g.loadPgn(parseSource);
 const tag=g.getHeaders(),hist=moveObjects(g),root=hist[0]?.before||g.fen();
 if(!hist.length&&!tag.FEN&&!tag.Event)throw Error('empty');
 if(hist.length>2500)throw Error('length');
 const original=/^pymn\b/i.test(tag.White)||/^pymn\b/i.test(tag.Black);
 const rawTime=Number(tag.TimeControl?.split('+')[0])/60;
 const min=entry.minutes||([1,3,5,10].includes(rawTime)?rawTime:pref.minutes);
 const left={w:min*60000,b:min*60000};
 const comments=new Map(g.getComments().map(item=>[item.fen,item.comment]));
 for(const m of hist){
   m.before={...left};
   const stamp=comments.get(m.after)?.match(/\[%clk\s+(\d+):(\d\d?):(\d\d?(?:\.\d+)?)\]/);
   if(stamp)left[m.color]=Math.max(0,Math.round((+stamp[1]*3600+ +stamp[2]*60+ +stamp[3])*1000));
   m.afterClock=stamp?left[m.color]:null;
 }
 if(entry.left&&Number.isFinite(entry.left.w)&&Number.isFinite(entry.left.b))Object.assign(left,entry.left);
 const side=entry.side||(['w','b'].includes(tag.PymnUserSide)?tag.PymnUserSide:'')||(/^pymn\b/i.test(tag.White)?'b':'w');
 const score=entry.score||tag.Result||'*';
 const finishNote=({'Won on time':'اتمام زمان','time forfeit':'اتمام زمان','resignation':'تسلیم','Mate':'کیش‌ومات','Draw by threefold repetition':'تکرار سه‌باره'})[tag.PymnEnding||tag.Termination];
 const label=entry.reason||(finishNote?formatResult(score)+' · '+finishNote:formatResult(score));
 const style=validStyle(entry.style)?entry.style:validStyle(tag.PymnStyle)?tag.PymnStyle:validStyle(tag.PymnCharacter)?tag.PymnCharacter:'Brilliant';
 const local=original&&([tag.White,tag.Black].includes('Player')||['w','b'].includes(entry.userSide)||['w','b'].includes(tag.PymnUserSide));
 const names=local?null:{w:tag.White&&tag.White!=='?'?tag.White:'سفید',b:tag.Black&&tag.Black!=='?'?tag.Black:'سیاه'};
 return {source,g,tag,hist,root,min,left,side,score,label,style,names}
}
function playerName(c){
 if(watching())return dualLabel(seat(c));
 if(reviewInfo?.names?.[c])return reviewInfo.names[c];
 return c===human?Club.profileName():isGM(seat(c))?seatName(seat(c)):'pymn'
}
function loadEntry(entry,fromImport=false,openStudy=false){
 let parsed;
 try{parsed=parseEntry(entry)}catch{
  $('loadError').hidden=false;
  $('loadError').textContent='بازی خوانده نشد. یک فایل PGN معتبر شطرنج استاندارد انتخاب کن.';
  return false
 }
 const apply=()=>{
   if(mode==='play'&&!saveEntry())return;
   const {source,g,tag,hist,root,min,left,side,score,label,style,names}=parsed;
   const when=Date.now();
   const known=fromImport?safeGames().find(x=>x.pgn.trim()===source):null;
   const id=known?.id||entry.id||when.toString(36);
   all('dialog[open]').forEach(x=>x.close());
   GamesPage.leave('game');reset(true);
       pair=parsePair(tag);mode='end';game=g;rootFen=root;moves=hist;view=moves.length;human=pair?'-':side;reverse=side==='b';
   reviewInfo={source:entry.pgn,names,hasClocks:hist.some(m=>m.afterClock!=null)||(!hist.length&&!!entry.left)};gameId=id;gameDate=tag.Date||'????.??.??';
       gameMinutes=min;gameStyle=isSeat(style)?style:pref.style;remaining=left;outcome=score;why=label;
   draw();snapshot();window.scrollTo(0,0);
   if(!PymnLibrary.find(id))addEntry({style,importedGame:fromImport,id,when:entry.when||when,side,score,reason:label,plies:hist.length,minutes:min,pgn:entry.pgn,left,names});
   Studio.attach(openStudy)
 };
 if(mode==='play'){
   stagedLoad=apply;intent='load';
   $('question').textContent='بازی جاری به‌عنوان ناتمام ذخیره شود و بازی انتخابی باز شود؟';
   $('accept').textContent='ذخیره و باز کردن';show('ask')
 }else apply();
 return true
}
function showLibrary(){GamesPage.enter()}
let importedGames=[],stagedLoad=null;
function handleSource(s){
 $('loadError').hidden=true;$('gamePick').hidden=true;
 const text=String(s).replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim();
 if(!text||text.length>5000000){$('loadError').hidden=false;$('loadError').textContent='یک فایل یا متن PGN معتبر تا ۵ مگابایت انتخاب کن.';return}
 importedGames=text.split(/\n(?=\[Event\s+")/).map(x=>x.trim()).filter(Boolean);
 if(importedGames.length===1){loadEntry({pgn:text},true);return}
 const select=$('pgnIndex');select.replaceChildren();
 importedGames.forEach((s,i)=>{
  const label=k=>s.match(new RegExp('^\\['+k+'\\s+"([^"]*)"', 'm'))?.[1]||'?';
  select.append(new Option((i+1)+'. '+label('White')+' – '+label('Black')+'  '+label('Result'),String(i)))
 });
 $('gamePick').hidden=false;$('pgnBox').hidden=true;$('showPaste').setAttribute('aria-expanded','false');
}
bind('archive',showLibrary);
bind('pickPgn',()=>$('filePgn').click());
bind('showPaste',()=>{$('pgnBox').hidden=!$('pgnBox').hidden;$('showPaste').setAttribute('aria-expanded',String(!$('pgnBox').hidden));$('gamePick').hidden=true;$('loadError').hidden=true;if(!$('pgnBox').hidden)$('pastePgn').focus()});
bind('parsePgn',()=>handleSource($('pastePgn').value));
bind('loadChosen',()=>loadEntry({pgn:importedGames[+$('pgnIndex').value]},true));
$('filePgn').onchange=async e=>{
 const f=e.target.files?.[0];e.target.value='';if(!f)return;
 try{if(f.size>5000000)throw Error('size');const text=await f.text();if(GamesPage.open())handleSource(text)}
 catch{$('loadError').hidden=false;$('loadError').textContent='فایل قابل خواندن نیست یا از ۵ مگابایت بزرگ‌تر است.'}
};
function pauseReplay(){
 clearTimeout(replayTimer);replayTimer=0;
 $('playback').innerHTML=icon('play')+(atEnd()?'پخش از ابتدا':'پخش');
 $('playback').setAttribute('aria-pressed','false')
}
function replayFrame(){
 if(mode!=='end'||atEnd()||document.hidden){pauseReplay();return}
 goto(view+1,true);sound(moves[view-1]?.captured?'take':'move');
 if(atEnd()){pauseReplay();return}
 replayTimer=setTimeout(replayFrame,920)
}
bind('playback',()=>{
 wakeSound();
 if(replayTimer){pauseReplay();return}
 if(atEnd())goto(0);
 $('playback').innerHTML=icon('pause')+'مکث';$('playback').setAttribute('aria-pressed','true');
 replayTimer=setTimeout(replayFrame,380)
});
function clockAtView(){return view<moves.length?moves[view].before:remaining}
function pieceCount(c){
 const counts={q:0,r:0,b:0,n:0,p:0};
 for(let i=0;i<view;i++)if(moves[i].color===c&&moves[i].captured)counts[moves[i].captured]++;
 return Object.entries(counts).filter(([,n])=>n)
}
function updateTakes(el,c,lead){
 const row=el.querySelector('.captures'),pieces=pieceCount(c);
 const label=pieces.map(([t,n])=>n+' '+nameOf[t]).join('، ');
 const html=pieces.map(([t,n])=>'<span class="pile">'+piece(t,other(c))+(n>1?'<b>'+n+'</b>':'')+'</span>').join('');
 if(row._paint!==html){row._paint=html;row.innerHTML=html}
 row.hidden=!pieces.length;row.title='گرفته‌های '+playerName(c)+'، '+label;
 row.setAttribute('aria-label',row.title);
 const adv=el.querySelector('.material');adv.hidden=lead<=0;adv.textContent=lead>0?'+'+lead:'';
}
all('.captures').forEach(button=>button.onclick=()=>{
 pauseReplay();const body=$('takenDetails');body.replaceChildren();
 for(const c of [button.closest('.player').dataset.color,other(button.closest('.player').dataset.color)]){
   const section=document.createElement('section'),title=document.createElement('h3');
   title.textContent='گرفته‌های '+playerName(c)+' · '+colorFa(c);section.append(title);
   const pairs=pieceCount(c);
   if(!pairs.length){const t=document.createElement('small');t.textContent='هنوز مهره‌ای نگرفته است.';section.append(t)}
   for(const [t,n] of pairs){
     const line=document.createElement('div');line.className='takenLine';
     line.innerHTML='<span>'+piece(t,other(c))+'</span><strong>'+nameOf[t]+' '+colorFa(other(c))+'</strong><b>'+n+'</b>';section.append(line)
   }
   body.append(section)
 }
 show('taken')
});
bind('branch',()=>{
 pauseReplay();if(mode!=='end'||visible().isGameOver())return;
 const times=clockAtView(),ok=times.w>0&&times.b>0&&(!reviewInfo||reviewInfo.hasClocks);
 $('branchClock').checked=ok&&outcome==='*';$('branchClock').disabled=!ok;
 $('branchColor').value=pair?visible().turn():human;
 $('branchTime').value=String(gameMinutes);
 $('branchTime').disabled=$('branchClock').checked;
 $('pastTime').textContent=ok?'ساعت قبلی  '+clockText(times.w)+' / '+clockText(times.b):'زمان قبلی در دسترس نیست';
 $('branchInfo').textContent='حرکت '+visible().moveNumber()+'، نوبت '+colorFa(visible().turn())+' است. بازی اصلی در بایگانی می‌ماند.';
 $('branchUndo').checked=false;show('branchDialog')
});
$('branchClock').onchange=()=>{$('branchTime').disabled=$('branchClock').checked};
bind('branchStart',()=>{
 if(mode!=='end'||!readied||visible().isGameOver())return;
 wakeSound();
 const previous={...clockAtView()},minutes=+$('branchTime').value||gameMinutes;
 const keep=$('branchClock').checked;
 const color=$('branchColor').value;
 const copy=new Chess(rootFen);
 for(const m of moves.slice(0,view))copy.move(m.uci);
 if(copy.isGameOver())return;
 Studio.reset();$('branchDialog').close();cleanDrag();clearChoice();dismiss();arrows=[];pending=null;
 if(pair){
    const rival=pair[other(color)];gameStyle=isSeat(rival)?rival:pref.style
  }
  stopDuel();allowUndo=$('branchUndo').checked;game=copy;moves=moves.slice(0,view);lockedPly=view;human=color;reverse=human==='b';
 if(!keep)gameMinutes=minutes;
 remaining=keep?previous:{w:gameMinutes*60000,b:gameMinutes*60000};
 gameId=crypto.randomUUID?.()||Date.now().toString(36);gameDate=new Date().toLocaleDateString('sv-SE').replaceAll('-','.');
 reviewInfo=null;outcome='*';why='';token++;worker.postMessage({newGame:true});
 mode='play';turnStart=syncEngines()?0:now();draw();snapshot();sound('start');think()
});
bind('newResult',()=>{$('result').close();reset();window.scrollTo(0,0)});


window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('install').hidden=false});
window.addEventListener('appinstalled',()=>{$('install').hidden=true;installPrompt=null;toast('برنامه نصب شد')});
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)$('install').hidden=true;
bind('install',async()=>{
 if(installPrompt){const evt=installPrompt;installPrompt=null;await evt.prompt();return}
 $('installText').textContent=location.protocol==='file:'?'برای نصب روی این رایانه، فایل start-pymn.cmd را از پوشهٔ برنامه اجرا کن و سپس نصب را از مرورگر انتخاب کن. برای نصب روی موبایل به نشانی HTTPS برنامه نیاز است.':/iphone|ipad|ipod/i.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1?'در سافاری روی «اشتراک‌گذاری» بزن و Add to Home Screen را انتخاب کن.':'از منوی مرورگر «نصب برنامه» یا Add to Home Screen را انتخاب کن. برای نصب، نشانی برنامه باید HTTPS یا localhost باشد.';
 show('installHelp')
});
let swStarted=false;
async function enableOffline(){
 if(swStarted||!('serviceWorker'in navigator)||location.protocol==='file:'||!window.isSecureContext)return;
 swStarted=true;
 await PymnLoader.settle();

 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(()=>{document.body.dataset.offline='ready'}).catch(()=>toast('ذخیرهٔ آفلاین انجام نشد'))
}
function restore(){
 const state=readLocal('game');if(!state||!['play','end','review'].includes(state.mode))return false;
 if(state.mode==='review'){
  const result=loadEntry({id:state.gameId,side:state.side,pgn:state.reviewInfo.source,reason:state.why,score:state.score,style:state.gameStyle,minutes:state.gameMinutes,left:state.left});
  if(result){reverse=state.reverse;goto(state.view)}return result
 }
 try{
   allowUndo=state.allowUndo===true;rootFen=state.rootFen||init.fen();lockedPly=state.lockedPly||0;game=new Chess(rootFen);moves=[];
   for(let i=0;i<state.moves.length;i++){const uci=state.moves[i];const m=game.move(uci);moves.push({...m,uci,before:state.times[i],trace:state.traces?.[i],afterClock:state.clocks?state.clocks[i]:(state.times[i+1]||state.left)[m.color]})}
   pair=usePair(state.pair)?state.pair:null;sourceInfo=state.sourceInfo||null;
   paused=!!pair&&state.mode==='play'&&state.paused===true;if(pair)allowUndo=false;
   human=pair?'-':state.human;view=moves.length;outcome=state.outcome;why=state.why;mode=state.mode;
   remaining=state.left;reverse=state.reverse;gameDate=state.date;gameId=state.gameId||String(state.when);gameStyle=isSeat(state.gameStyle)?state.gameStyle:pref.style;
   if(mode==='play')Club.findLive(gameId);
   if([1,3,5,10].includes(state.minutes))gameMinutes=state.minutes;
   if(pair)turnStart=0;
   if(mode==='play'&&!paused&&!pair){remaining[game.turn()]=Math.max(0,remaining[game.turn()]-Math.max(0,Date.now()-state.when));turnStart=now()}
   controls();draw();return true
 }catch{stopDuel();return false}
}
// developed by peymaan abedinpour peymaanabedinpour.ir
// One menu for less frequent controls. Buttons retain their existing actions.
(()=>{
 const panel=$('quickMenu'),trigger=$('quickToggle');
 function place(){
   if(!panel.open)return;
   const r=trigger.getBoundingClientRect(),gap=8;
   panel.style.left=Math.max(gap,Math.min(r.left,innerWidth-panel.offsetWidth-gap))+'px';
   panel.style.top=Math.max(gap,Math.min(r.bottom+gap,innerHeight-panel.offsetHeight-gap))+'px'
 }
 trigger.onclick=()=>{
   if(panel.open){panel.close();return}
   show('quickMenu');trigger.setAttribute('aria-expanded','true');place()
 };
 panel.addEventListener('close',()=>trigger.setAttribute('aria-expanded','false'));
 panel.addEventListener('click',e=>{
   const btn=e.target.closest('button');
   if(btn&&!['audio','theme'].includes(btn.id))panel.close()
 },true);
 window.addEventListener('resize',place);
 $('quickEvents').onclick=()=>Club.tournaments();
 $('brandHome').onclick=()=>{
   if(!PymnLibrary.ready)return;
   const playing=mode==='play',inEvent=playing&&!!Club.eventFor(gameId);
   if(playing){
     if(!saveEntry()){toast('ذخیره انجام نشد. بازی همچنان باز است.');return}
     if(!inEvent){
       snapshot();
       const g=PymnLibrary.find(gameId);
       if(!g||!PymnLibrary.archive({...g,resume:{...PymnLibrary.initial.game}}))return
     }
   }
   GamesPage.leave('home');
   if(Studio.shown())Studio.exit();
   if(mode!=='setup')reset();
   if(location.hash==='#games')history.replaceState(null,'',location.href.split('#')[0]);
   window.scrollTo(0,0);
   if(playing)toast(inEvent?'بازی در تورنومنت ذخیره شد.':'برای ادامه به «بازی‌های من» برو.')
 };
})();


async function boot(){
 Studio.init();
 const initial=await PymnLibrary.open();
 pref=defaults(initial.prefs);Club.init(initial);
 $('takeback').checked=false;controls();
 if(!restore())reset();
 else if(mode==='end'&&!reviewInfo)Studio.attach();
 $('bootCover').remove();$('layout').inert=false;document.querySelector('header').inert=false;
 GamesPage.bindPage();mkWorker();setInterval(tick,67);Club.ready()
}
$('layout').inert=true;document.querySelector('header').inert=true;
boot().catch(()=>{$('bootCover')?.remove();$('layout').inert=false;document.querySelector('header').inert=false;reset(true);mkWorker();setInterval(tick,67);toast('بازی بازیابی نشد. نسخهٔ ذخیره‌شده را از بایگانی باز کن.')});
window.addEventListener('pagehide',()=>{snapshot();Studio.checkpoint()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseReplay();Studio.checkpoint()}tick();snapshot()});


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
const profileRecords=Object.fromEntries(Object.values(globalThis.PymnBundled.profiles).map(x=>[x.code,x]));
const peakMap=Object.fromEntries(Object.values(globalThis.PymnBundled.profiles).map(x=>[x.code,x.peak_fide]));
const digitsFA=n=>Number(n).toLocaleString('fa-IR',{useGrouping:false});
const peakText=(k,long=false)=>peakMap[k]?(long?'اوج فیده ':'اوج ')+digitsFA(peakMap[k]):profileRecords[k]?'تخمین تاریخی '+digitsFA(profileRecords[k].HistoricalPeakElo):'بدون ریت رسمی';
const peakTip=k=>peakMap[k]?'بالاترین ریتینگ کلاسیک ثبت‌شدهٔ بازیکن · ریتینگ محلی شبیه‌ساز '+digitsFA(Club.rating(k)):'آلخین پیش از آغاز ریتینگ رسمی فیده درگذشت';
function moveTrace(d){
 return {book:d.source==='book',source:d.source||'search',depth:d.depth||0,seldepth:d.seldepth||0,nodes:d.nodes||0,
  elapsed_ms:Math.round(1000*(d.spent??d.trace?.elapsed_ms??0))/1000,allocated_ms:d.trace?.allocated_ms??null,exit:d.trace?.exit||'search',
  metrics:d.metrics||d.trace?.metrics,seed:d.trace?.seed,pv1:d.trace?.pv1,loss:d.trace?.loss}
}
function traceTags(g,log,seats){
 const which=log.flatMap((m,i)=>m.trace?.book?[i+1]:[]);
 if(log.some(m=>m.trace)){
  g.setHeader('PymnBookPlies',String(which.length));g.setHeader('PymnBookIndices',which.join(',')||'0')
 }
 g.setHeader('PymnRatingPool','Local');g.setHeader('PymnWeb','8.4');
 if(isGM(seats.w)||isGM(seats.b))g.setHeader('PymnProfiles','8.1.0');
 for(const c of ['w','b']){
  const p=profileRecords[seats[c]],side=c==='w'?'White':'Black';
  if(p)for(const k of ['HistoricalPeakElo','TargetCalibrationElo'])g.setHeader(side+k,String(p[k]))
 }
 for(const c of ['w','b'])if(peakMap[seats[c]])g.setHeader(c==='w'?'WhitePeakFide':'BlackPeakFide',String(peakMap[seats[c]]))
}
function traceComment(t){
 if(!t)return '';
 const src=t.book?'book':'search',n=x=>Math.max(0,Math.floor(+x||0));
 return ' [%pymn '+src+' d'+n(t.depth)+' sd'+n(t.seldepth)+' n'+n(t.nodes)+' ms'+n(t.elapsed_ms)+' budget'+n(t.allocated_ms)+']'+(t.metrics?' [%search '+['qnodes','tt_hits','nps','worker_id','time_budget_ms','stall_count','max_gap_ms'].map(k=>k+'='+n(t.metrics[k])).join(' ')+']':'')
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
 return !key?(Club.profileName()==='شما'?'Player':Club.profileName()):isGM(key)?'PYMN 7.2 - '+profiles[key][2]:key==='PYMN'?'PYMN 7.2':'pymn 6.5'+(pair?' - '+key:'')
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
 if(prefs.analysisEngine!=='sf19')prefs.analysisEngine='pymn';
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
    $('engineStatus').textContent=(lineup().includes(true)?'PYMN 7.2':'pymn 6.5')+'  ·  '+(use==='js'?'JavaScript':'WebAssembly');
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
 CupPage.close('finish');GamesPage.leave('finish');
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
 const draw=game.isStalemate()?'پات':game.isThreefoldRepetition()?'تکرار سه‌باره':game.isInsufficientMaterial()?'کمبود مهره':game.isDrawByFiftyMoves()?'قانون پنجاه حرکت':watching()?PymnEndings.agreement(game):'';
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
 if(CupPage.open()||!readied||mode!=='setup'||$('styles').open||$('clubBox').open)return;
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
 updateDuel();$('runtime').value=pref.mode;$('analysisEngine').value=pref.analysisEngine;$('styleMark').innerHTML=seatIcon(pref.style);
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
$('analysisEngine').onchange=e=>{
 const next=e.target.value==='sf19'?'sf19':'pymn';
 if(pref.analysisEngine===next)return;
 pref.analysisEngine=next;savePrefs();
 const reopen=document.body.classList.contains('studying');
 if(mode==='end'){Studio.suspend();Studio.attach(reopen)}
 toast(next==='sf19'?'آنالیز با استاک‌فیش ۱۹ لایت':'آنالیز با PYMN')
};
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
   btn.innerHTML='<span>'+seatIcon('PYMN')+'<strong>انجین PYMN</strong><bdi>7.2</bdi><i class="choice">'+(pref[chooser]==='PYMN'?icon('check'):'')+'</i></span><small>بازی با هستهٔ ۷٫۱، بدون تقلید از استاد خاص.</small>';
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
 if(CupPage.open()||GamesPage.open()||document.querySelector('dialog[open]'))return;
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
   CupPage.close('game');GamesPage.leave('game');reset(true);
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
   CupPage.close('home');GamesPage.leave('home');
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

// developed by peymaan abedinpour peymaanabedinpour.ir
// A certificate bit is one ONLY after an exact KBPvKP Syzygy WDL=0 probe.
// Uncovered positions never adjudicate on the strength of a race heuristic.
const PymnEndings=(()=>{
 let bits;
 function agreement(b){
  const fen=b.fen().split(' ')[0];if(fen.replace(/[1-8/]/g,'').length>5||b.isGameOver())return '';
  const pcs=b.board().flat().filter(Boolean),bishop=pcs.find(q=>q.type==='b');
  if(!bishop||pcs.length<4||pcs.filter(q=>q.type==='b').length!==1)return '';
  const us=bishop.color,pawns=pcs.filter(p=>p.type==='p'),p=pawns.find(q=>q.color===us);
  if(!p||pawns.length!==pcs.length-3||!'ah'.includes(p.square[0]))return '';
  function canonical(pc){
   const file=pc.square.charCodeAt(0)-97,r=Number(pc.square[1])-1;
   return (p.square[0]==='h'?7-file:file)+8*(us==='w'?r:7-r)
  }
  const a=canonical(p),B=canonical(bishop),K=canonical(pcs.find(q=>q.type==='k'&&q.color===us)),D=canonical(pcs.find(q=>q.type==='k'&&q.color!==us));
  if(((B&7)+(B>>3))%2!==0)return '';
  if(pawns.length===1&&D===56)return 'توافق دو موتور · فیل ناهم‌رنگ با خانهٔ ارتقا';
  const opp=pawns.find(q=>q.color!==us);
  if(!opp||canonical(opp)!==a+8||b.turn()===us||a<8||a>40)return '';
  bits??=atob('AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/vz84ODg4OD+/Pjg4ODg4P788ODg4ODgAAAAAAAAAAD+/MbAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP78/vzw8PDw/vz++PDw8PD+/P7x8PDw8P78/uPg4PDwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+/P7//Pj4+P78/v/4+Pj4/vz+//Hw8Pj+/P7/4ODg8P78/uDAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/vz+///8/Pz+/P7///j4+P78/v//8PDw/vz+//Dg4OD+/P7g4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP78/v////z8/vz+////+Pj+/P7///jw8P78/v/w8ODg/vz+4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD7/Pzg4ODg4Pv8+ODg4ODg+/zw4ODg4OD7/OLg4ODg4Pv8xsDA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+/z+/PDw8PD7/P748PDw8Pv8/vHw8PDw+/z+4+Dg8PD7/P7AwMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPv8/v/8+Pj4+/z+//j4+Pj7/P7/8fDw+Pv8/v/g4ODw+/z+4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD7/P7///z8/Pv8/v//+Pj4+/z+///w8PD7/P7/8ODg4Pv8/uDgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+/z+/////Pz7/P7////4+Pv8/v//+PDw+/z+//Dw4OD7/P7g4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAO/8/ODg4ODgAAAAAAAAAADv/PDg4ODg4O/84uDg4ODg7/zGwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAO/8/vjw8PDw7/z+8fDw8PDv/P7j4ODw8O/8/sDAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA7/z+//z4+Pjv/P7/+Pj4+O/8/v/x8PD47/z+/+Dg4PDv/P7gwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAO/8/v///Pz87/z+///4+Pjv/P7///Dw8O/8/v/w4ODg7/z+4ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADv/P7////8/O/8/v////j47/z+///48PDv/P7/8PDg4O/8/uDg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAv/z84ODg4OC//Pjg4ODg4L/88ODg4ODgAAAAAAAAAAC//MbAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAL/8/vzw8PDwv/z++PDw8PAAAAAAAAAAAL/8/uPg4PDwv/z+wMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC//P7//Pj4+AAAAAAAAAAAv/z+//Hw8Pi//P7/4ODg8L/8/uDAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC//P7///j4+L/8/v//8PDwv/z+//Dg4OC//P7g4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAL/8/v////j4v/z+////+Pi//P7///jw8L/8/v/w8ODgv/z+4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/0/ODg4ODgAAAAAAAAAAD/9PDg4ODg4P/04uDg4ODg//TGwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/0/vjw8PDw//T+8fDw8PD/9P7j4ODw8P/0/sDAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//T+//z4+Pj/9P7/+Pj4+P/0/v/x8PD4//T+/+Dg4PD/9P7gwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/0/v///Pz8//T+///4+Pj/9P7///Dw8P/0/v/w4ODg//T+4ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/9P7////8/P/0/v////j4//T+///48PD/9P7/8PDg4P/0/uDg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/9z84ODg4OD/3Pjg4ODg4P/c8ODg4ODgAAAAAAAAAAD/3MbAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/c/vzw8PDw/9z++PDw8PAAAAAAAAAAAP/c/uPg4PDw/9z+wMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/3P7//Pj4+AAAAAAAAAAA/9z+//Hw8Pj/3P7/4ODg8P/c/uDAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/3P7///j4+P/c/v//8PDw/9z+//Dg4OD/3P7g4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/c/v////j4/9z+////+Pj/3P7///jw8P/c/v/w8ODg/9z+4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/fPzg4ODg4P98+ODg4ODg/3zw4ODg4OD/fOLg4ODg4P98xsDA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/3z+/PDw8PD/fP748PDw8P98/vHw8PDw/3z+4+Dg8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP98/v/8+Pj4/3z+//j4+Pj/fP7/8fDw+AAAAAAAAAAA/3z+4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/fP7///z8/P98/v//+Pj4AAAAAAAAAAD/fP7/8ODg4P98/uDgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/3z+///8/PwAAAAAAAAAAP98/v//+PDw/3z+//Dw4OD/fP7g4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z44ODg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//MLAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z6+PDw8PD//Prx8PDw8P/8+uPg4PDwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//Pr//Pj4+P/8+v/4+Pj4//z6//Hw8Pj//Pr/4ODg8P/8+uDAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z6///8/Pz//Pr///j4+P/8+v//8PDw//z6//Dg4OD//Prg4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8+v////z8//z6////+Pj//Pr///jw8P/8+v/w8ODg//z64ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//Ozg4ODg4P/86ODg4ODg//zg4ODg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//zu/PDw8PD//O748PDw8AAAAAAAAAAA//zu4+Dg8PD//O7AwMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/87v/8+Pj4AAAAAAAAAAD//O7/8fDw+P/87v/g4ODw//zu4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/87v//+Pj4//zu///w8PD//O7/8ODg4P/87uDgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//zu////+Pj//O7////4+P/87v//+PDw//zu//Dw4OD//O7g4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8vODg4ODg//y44ODg4OD//LDg4ODg4P/8ouDg4ODg//yGwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//L788PDw8P/8vvjw8PDw//y+8fDw8PD//L7j4ODw8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//y+//z4+Pj//L7/+Pj4+P/8vv/x8PD4AAAAAAAAAAD//L7gwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8vv///Pz8//y+///4+PgAAAAAAAAAAP/8vv/w4ODg//y+4ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//L7///z8/AAAAAAAAAAA//y+///48PD//L7/8PDg4P/8vuDg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//zi4ODg4OD//MbAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/uHg4PDw//z+wMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P79/Pj4+P/8/v34+Pj4//z+/fHw8PgAAAAAAAAAAP/8/uDAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+/f/8/Pz//P79//j4+P/8/v3/8PDw//z+/fDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/v3///z8//z+/f//+Pj//P79//jw8P/8/v3w8ODg//z+4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//Pzg4ODg4P/8+ODg4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+9PDw8PD//P7w8PDw8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/vf8+Pj4AAAAAAAAAAD//P738fDw+P/8/vfg4ODw//z+4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/vf/+Pj4//z+9//w8PD//P738ODg4P/8/uDgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+9///+Pj//P73///4+P/8/vf/+PDw//z+9/Dw4OD//P7g4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/MDg4ODg//z4wODg4OD//PDA4ODg4P/84sDg4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P7c8PDw8P/8/tjw8PDw//z+0fDw8PD//P7D4ODw8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+3/z4+Pj//P7f+Pj4+P/8/t/x8PD4AAAAAAAAAAD//P7AwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/t///Pz8//z+3//4+PgAAAAAAAAAAP/8/t/w4ODg//z+wODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P7f//z8/AAAAAAAAAAA//z+3//48PD//P7f8PDg4P/8/sDg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z8YODg4OD//Phg4ODg4P/88GDg4ODg//ziYODg4OD//MZAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/nzw8PDw//z+ePDw8PD//P5x8PDw8P/8/mPg4PDw//z+QMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P5//Pj4+P/8/n/4+Pj4//z+f/Hw8Pj//P5/4ODg8P/8/mDAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+f//8/Pz//P5///j4+P/8/n//8PDw//z+f/Dg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/n////z8//z+f///+Pj//P5///jw8AAAAAAAAAAA//z+YODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//zw4ODg4OD//OLg4ODg4P/8xsDA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/vHw8PDw//z+4+Dg8PD//P7AwMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P7/8PDw+P/8/v/g4ODw//z+4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P7//vz8/P/8/v/++Pj4AAAAAAAAAAD//P7/8ODg4P/8/uDgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+//7//Pz//P7//v/4+P/8/v/++PDwAAAAAAAAAAD//P7g4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/ODg4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//zGwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P788PDw8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/sDAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+//j4+PgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P7gwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+//v4+Pj//P7/+/Dw8P/8/v/w4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P7/+//4+P/8/v/7//j4//z+//v48PD//P7/8PDg4P/8/uDg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z84ODg4OD//Pjg4ODg4P/88ODg4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/vzg8PDw//z++ODw8PD//P7x4PDw8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P7/7Pj4+P/8/v/o+Pj4//z+/+Hw8PgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+/+/8/Pz//P7/7/j4+AAAAAAAAAAA//z+/+Dg4OD//P7g4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/v/v/Pz8AAAAAAAAAAD//P7/7/jw8P/8/v/g8ODg//z+4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//PzgoODg4P/8+OCg4ODg//zw4KDg4OD//OLgoODg4P/8xsCA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+/LDw8PD//P74sPDw8P/8/vGw8PDw//z+46Dg8PD//P7AgMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/v+8+Pj4//z+/7j4+Pj//P7/sfDw+P/8/v+g4ODw//z+4IDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P7/v/z8/P/8/v+/+Pj4//z+/7/w8PD//P7/sODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+/7///Pz//P7/v//4+P/8/v+/+PDwAAAAAAAAAAD//P7goODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/ODg4ODg//z44ODg4OD//PDg4ODg4AAAAAAAAAAA//zGwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P7j4ODw8P/8/sDAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+/+Dg4PD//P7gwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/v/w4ODg//z+4ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P7///34+P/8/v///fj4//z+///48PAAAAAAAAAAAP/8/uDg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z84ODg4OAAAAAAAAAAAP/88ODg4ODg//zi4ODg4OD//MbAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/vzw8PDw//z++PDw8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P7//PD4+P/8/v/48Pj4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+///0/Pz//P7///D4+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/v//9Pz8AAAAAAAAAAD//P7///Dw8P/8/v/w8ODg//z+4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//Pzg4MDg4P/8+ODgwODg//zw4ODA4OAAAAAAAAAAAP/8xsDAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+/PDQ8PD//P748NDw8P/8/vHw0PDw//z+4+DA8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/v/82Pj4//z+//jY+Pj//P7/8dDw+P/8/v/gwODwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P7//9z8/P/8/v//2Pj4//z+///Q8PD//P7/8MDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+///f/Pz//P7//9/4+P/8/v//2PDwAAAAAAAAAAD//P7g4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/ODgYODg//z44OBg4OD//PDg4GDg4P/84uDgYODg//zGwMBg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P788HDw8P/8/vjwcPDw//z+8fBw8PD//P7j4GDw8P/8/sDAQODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+//x4+Pj//P7/+Hj4+P/8/v/xcPD4//z+/+Bg4PD//P7gwEDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/v//fPz8//z+//94+Pj//P7//3Dw8P/8/v/wYODg//z+4OBAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P7//3/8/P/8/v//f/j4//z+//948PD//P7/8HDg4P/8/uDgYMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z84ODg4OD//Pjg4ODg4P/88ODg4ODgAAAAAAAAAAD//MbAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/vzw8PDw//z++PDw8PAAAAAAAAAAAP/8/uPg4PDw//z+wMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+//Hw8Pj//P7/4ODg8P/8/uDAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/v//8PDw//z+//Dg4OD//P7g4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P7///jw8P/8/v/w8ODg//z+4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//Pzg4ODg4P/8+ODg4ODg//zw4ODg4OD//OLg4ODg4P/8xsDA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P748PDw8P/8/vHw8PDw//z+4+Dg8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/v/8+Pj4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P7///z4/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/uDgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+///8+PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P7g4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/ODg4ODgAAAAAAAAAAD//PDg4ODg4P/84uDg4ODg//zGwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P788PDg8P/8/vjw8ODwAAAAAAAAAAD//P7j4ODg8P/8/sDAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+//z46Pj//P7/+Pjo+P/8/v/x8OD4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/v///Oz8//z+///46Pj//P7///Dg8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P7////s/P/8/v///+j4//z+///44PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z84ODgoOD//Pjg4OCg4P/88ODg4KDgAAAAAAAAAAD//MbAwOCg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/vzw8LDw//z++PDwsPD//P7x8PCw8P/8/uPg4LDwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P7//Pi4+P/8/v/4+Lj4//z+//HwsPj//P7/4OCg8P/8/uDAwIDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+///8vPz//P7///i4+P/8/v//8LDw//z+//DgoOD//P7g4MCAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/v///7z8//z+////uPj//P7///iw8P/8/v/w8KDg//z+4ODggMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//Pzg4ODg4P/8+ODg4ODg//zw4ODg4OD//OLg4ODg4P/8xsDA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+/PDw8PD//P748PDw8P/8/vHw8PDw//z+4+Dg8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/v/8+Pj4//z+//j4+Pj//P7/8fDw+AAAAAAAAAAA//z+4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P7/8ODg4P/8/uDgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+//Dw4OD//P7g4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/ODg4ODg//z44ODg4OD//PDg4ODg4P/84uDg4ODg//zGwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/vjw8PDw//z+8fDw8PD//P7j4ODw8P/8/sDAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+//z4+PAAAAAAAAAAAP/8/v/x8PDw//z+/+Dg4PD//P7gwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/v///Pz0//z+///4+PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P7////89P/8/v////jwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z84ODg4MAAAAAAAAAAAP/88ODg4ODA//zi4ODg4MD//MbAwODgwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/vzw8PDQ//z++PDw8NAAAAAAAAAAAP/8/uPg4PDQ//z+wMDA4MAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P7//Pj42P/8/v/4+PjY//z+//Hw8NgAAAAAAAAAAP/8/uDAwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+///8/Nz//P7///j42P/8/v//8PDQ//z+//Dg4MAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/v////zc//z+////+Nj//P7///jw0P/8/v/w8ODAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//Pzg4ODgYP/8+ODg4OBg//zw4ODg4GAAAAAAAAAAAP/8xsDA4OBgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+/PDw8HD//P748PDwcP/8/vHw8PBw//z+4+Dg8HAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/v/8+Ph4//z+//j4+Hj//P7/8fDweP/8/v/g4OBw//z+4MDAwGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//P7///z8fP/8/v//+Ph4//z+///w8HD//P7/8ODgYP/8/uDgwMBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//z+/////Hz//P7////4eP/8/v//+PBw//z+//Dw4GD//P7g4ODAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+//Dg4ODg4AAAAAAAAAAA/v/EwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+//z88PDw8P7//Pjw8PDw/v/88PDw8PD+//zi4ODw8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v/8/vz4+Pj+//z++Pj4+P7//P7x8PD4/v/8/uDg4PD+//zgwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7//P7//Pz8/v/8/v/4+Pj+//z+//Dw8P7//P7w4ODg/v/84ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+//z+///8/P7//P7///j4/v/8/v/48PD+//z+8PDg4P7//ODg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPv/8ODg4ODg+//g4ODg4OD7/8TAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPv//Pzw8PDw+//8+PDw8PD7//zw8PDw8Pv//OLg4PDw+//8wMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD7//z+/Pj4+Pv//P74+Pj4+//8/vHw8Pj7//z+4ODg8Pv//ODAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+//8/v/8/Pz7//z+//j4+Pv//P7/8PDw+//8/vDg4OD7//zg4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPv//P7///z8+//8/v//+Pj7//z+//jw8Pv//P7w8ODg+//84ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA7//w4ODg4ODv/+Dg4ODg4O//xMDA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADv//z48PDw8O///PDw8PDw7//84uDg8PDv//zAwMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAO///P78+Pj47//8/vj4+Pjv//z+8fDw+O///P7g4ODw7//84MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADv//z+//z8/O///P7/+Pj47//8/v/w8PDv//z+8ODg4O///ODgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA7//8/v///Pzv//z+///4+O///P7/+PDw7//8/vDw4ODv//zg4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC///Dg4ODg4AAAAAAAAAAAv//EwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC///z88PDw8L///Pjw8PDwAAAAAAAAAAC///zi4ODw8L///MDAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAv//8/vz4+PgAAAAAAAAAAL///P7x8PD4v//8/uDg4PC///zgwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAv//8/v/4+Pi///z+//Dw8L///P7w4ODgv//84ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC///z+///4+L///P7///j4v//8/v/48PC///z+8PDg4L///ODg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/98ODg4ODgAAAAAAAAAAD//cTAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/9/Pzw8PDw//38+PDw8PD//fzw8PDw8P/9/OLg4PDwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//fz+/Pj4+P/9/P74+Pj4//38/vHw8Pj//fz+4ODg8P/9/ODAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//38/v/8/Pz//fz+//j4+P/9/P7/8PDw//38/vDg4OD//fzg4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/9/P7///z8//38/v//+Pj//fz+//jw8P/9/P7w8ODg//384ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//fw4ODg4OD/9+Dg4ODg4P/3xMDA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/9/z48PDw8P/3/PDw8PDw//f84uDg8PD/9/zAwMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/3/P78+Pj4//f8/vj4+Pj/9/z+8fDw+P/3/P7g4ODw//f84MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/9/z+//z8/P/3/P7/+Pj4//f8/v/w8PD/9/z+8ODg4P/3/ODgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//f8/v///Pz/9/z+///4+P/3/P7/+PDw//f8/vDw4OD/9/zg4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/3/Dg4ODg4AAAAAAAAAAA/9/EwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/3/z88PDw8P/f/Pjw8PDwAAAAAAAAAAD/3/zi4ODw8P/f/MDAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/9/8/vz4+PgAAAAAAAAAAP/f/P7x8PD4/9/8/uDg4PD/3/zgwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/9/8/v/4+Pj/3/z+//Dw8P/f/P7w4ODg/9/84ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/3/z+///4+P/f/P7///j4/9/8/v/48PD/3/z+8PDg4P/f/ODg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP9/8ODg4ODg/3/g4ODg4OD/f8TAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP9//Pzw8PDw/3/8+PDw8PD/f/zw8PDw8P9//OLg4PDwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/f/z+/Pj4+P9//P74+Pj4/3/8/vHw8PgAAAAAAAAAAP9//ODAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/3/8/v/8/Pz/f/z+//j4+AAAAAAAAAAA/3/8/vDg4OD/f/zg4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP9//P7//Pz8AAAAAAAAAAD/f/z+//jw8P9//P7w8ODg/3/84ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///AwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//+Pjw8PDw///48PDw8PD///ji4ODw8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///4/vz4+Pj///j++Pj4+P//+P7x8PD4///4/uDg4PD///jgwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//+P7//Pz8///4/v/4+Pj///j+//Dw8P//+P7w4ODg///44ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///j+///8/P//+P7///j4///4/v/48PD///j+8PDg4P//+ODg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//4ODg4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//7Pzw8PDw///s+PDw8PAAAAAAAAAAAP//7OLg4PDw///swMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//+z+/Pj4+AAAAAAAAAAA///s/vHw8Pj//+z+4ODg8P//7ODAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//+z+//j4+P//7P7/8PDw///s/vDg4OD//+zg4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//7P7///j4///s/v//+Pj//+z+//jw8P//7P7w8ODg///s4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//+w4ODg4OD//6Dg4ODg4P//hMDA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//+8/PDw8PD//7z48PDw8P//vPDw8PDw//+84uDg8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//vP78+Pj4//+8/vj4+Pj//7z+8fDw+AAAAAAAAAAA//+84MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//7z+//z8/P//vP7/+Pj4AAAAAAAAAAD//7z+8ODg4P//vODgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//+8/v/8/PwAAAAAAAAAAP//vP7/+PDw//+8/vDw4OD//7zg4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//4ODg4ODg///EwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///zg4ODw8P///MDAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///8/Pz4+Pj///z8+Pj4+P///Pzx8PD4AAAAAAAAAAD///zgwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///Pz//Pz8///8/P/4+Pj///z8//Dw8P///Pzw4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///z8///8/P///Pz///j4///8/P/48PD///z88PDg4P///ODg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///PTw8PDw///88PDw8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///z2/Pj4+AAAAAAAAAAA///89vHw8Pj///z24ODg8P///ODAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///z2//j4+P///Pb/8PDw///89vDg4OD///zg4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///Pb///j4///89v//+Pj///z2//jw8P///Pbw8ODg///84ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///wwODg4OD//+DA4ODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///83PDw8PD///zY8PDw8P///NDw8PDw///8wuDg8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///N78+Pj4///83vj4+Pj///ze8fDw+AAAAAAAAAAA///8wMDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///ze//z8/P///N7/+Pj4AAAAAAAAAAD///ze8ODg4P///MDgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///83v/8/PwAAAAAAAAAAP///N7/+PDw///83vDw4OD///zA4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///Bg4ODg4P//4GDg4ODg///EQMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///x88PDw8P///Hjw8PDw///8cPDw8PD///xi4ODw8P///EDAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///8fvz4+Pj///x++Pj4+P///H7x8PD4///8fuDg4PD///xgwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///H7//Pz8///8fv/4+Pj///x+//Dw8P///H7w4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///x+///8/P///H7///j4///8fv/48PAAAAAAAAAAAP///GDg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8ODg4ODg///g4ODg4OD//8TAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///zw8PDw8P///OLg4PDw///8wMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///8/vDw8Pj///z+4ODg8P///ODAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///8/v78/Pz///z+/vj4+AAAAAAAAAAA///8/vDg4OD///zg4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///P7+//z8///8/v7/+Pj///z+/vjw8AAAAAAAAAAA///84ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//xMDA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///8/PDw8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///zAwMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///P74+Pj4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///84MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///P77+Pj4///8/vvw8PD///z+8ODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///8/vv/+Pj///z++//4+P///P77+PDw///8/vDw4OD///zg4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///Dg4ODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///z84PDw8P///Pjg8PDw///88ODw8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///8/uz4+Pj///z+6Pj4+P///P7h8PD4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///P7v/Pz8///8/u/4+PgAAAAAAAAAAP///P7g4ODg///84ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///z+7/z8/AAAAAAAAAAA///8/u/48PD///z+4PDg4P///ODg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8OCg4ODg///g4KDg4OD//8TAgODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///Pyw8PDw///8+LDw8PD///zwsPDw8P///OKg4PDw///8wIDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///z+vPj4+P///P64+Pj4///8/rHw8Pj///z+oODg8P///OCAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///8/r/8/Pz///z+v/j4+P///P6/8PDw///8/rDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///P6///z8///8/r//+Pj///z+v/jw8AAAAAAAAAAA///84KDgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///w4ODg4OAAAAAAAAAAAP//xMDA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///84uDg8PD///zAwMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///P7g4ODw///84MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///z+8ODg4P///ODgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///8/v/9+Pj///z+//34+P///P7/+PDwAAAAAAAAAAD///zg4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///Dg4ODg4P//4ODg4ODg///EwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///z88PDw8P///Pjw8PDwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///8/vzw+Pj///z++PD4+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///P7/9Pz8///8/v/w+PgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///z+//T8/AAAAAAAAAAA///8/v/w8PD///z+8PDg4P///ODg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8ODgwODgAAAAAAAAAAD//8TAwMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///Pzw0PDw///8+PDQ8PD///zw8NDw8P///OLgwPDwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///z+/Nj4+P///P742Pj4///8/vHQ8Pj///z+4MDg8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///8/v/c/Pz///z+/9j4+P///P7/0PDw///8/vDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///P7/3/z8///8/v/f+Pj///z+/9jw8AAAAAAAAAAA///84ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///w4OBg4OD//+Dg4GDg4P//xMDAYODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///8/PBw8PD///z48HDw8P///PDwcPDw///84uBg8PD///zAwEDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///P78ePj4///8/vh4+Pj///z+8XDw+P///P7gYODw///84MBAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///z+/3z8/P///P7/ePj4///8/v9w8PD///z+8GDg4P///ODgQMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///8/v9//Pz///z+/3/4+P///P7/ePDw///8/vBw4OD///zg4GDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///Dg4ODg4AAAAAAAAAAA///EwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///z88PDw8P///Pjw8PDwAAAAAAAAAAD///zi4ODw8P///MDAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///P7x8PD4///8/uDg4PD///zgwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///z+//Dw8P///P7w4ODg///84ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///8/v/48PD///z+8PDg4P///ODg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8ODg4ODg///g4ODg4OD//8TAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///8+PDw8PD///zw8PDw8P///OLg4PDwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///z+/Pj4+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///ODAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///8/v/8+PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///zg4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///P7//Pj8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///84ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///w4ODg4OD//+Dg4ODg4P//xMDA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///8/PDw4PD///z48PDg8AAAAAAAAAAA///84uDg4PD///zAwMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///P78+Oj4///8/vj46Pj///z+8fDg+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///z+//zs/P///P7/+Oj4///8/v/w4PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///8/v//7Pz///z+///o+P///P7/+ODwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///Dg4OCg4AAAAAAAAAAA///EwMDgoOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///z88PCw8P///Pjw8LDw///88PDwsPD///zi4OCw8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///8/vz4uPj///z++Pi4+P///P7x8LD4///8/uDgoPD///zgwMCA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///P7//Lz8///8/v/4uPj///z+//Cw8P///P7w4KDg///84ODAgMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///z+//+8/P///P7//7j4///8/v/4sPD///z+8PCg4P///ODg4IDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8ODg4ODg///g4ODg4OD//8TAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///Pzw8PDw///8+PDw8PD///zw8PDw8P///OLg4PDwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///z+/Pj4+P///P74+Pj4///8/vHw8PgAAAAAAAAAAP///ODAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///8/vDg4OD///zg4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///P7w8ODg///84ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///w4ODg4OD//+Dg4ODg4P//xMDA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///z48PDw8P///PDw8PDw///84uDg8PD///zAwMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///P78+PjwAAAAAAAAAAD///z+8fDw8P///P7g4ODw///84MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///z+//z89P///P7/+PjwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///8/v///PT///z+///48AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///Dg4ODgwP//4ODg4ODA///EwMDg4MAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///z88PDw0P///Pjw8PDQAAAAAAAAAAD///zi4ODw0P///MDAwODAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///8/vz4+Nj///z++Pj42P///P7x8PDYAAAAAAAAAAD///zgwMDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///P7//Pzc///8/v/4+Nj///z+//Dw0P///P7w4ODAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///z+///83P///P7///jY///8/v/48ND///z+8PDgwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8ODg4OBgAAAAAAAAAAD//8TAwODgYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///Pzw8PBw///8+PDw8HD///zw8PDwcP///OLg4PBwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///z+/Pj4eP///P74+Ph4///8/vHw8Hj///z+4ODgcP///ODAwMBgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///8/v/8/Hz///z+//j4eP///P7/8PBw///8/vDg4GD///zg4MDAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///P7///x8///8/v//+Hj///z+//jwcP///P7w8OBg///84ODgwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v/x4ODg4OAAAAAAAAAAAP7/x8DA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7///Dw8PDw/v//4ODg8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7///z8+Pj4/v///Pj4+Pj+///88PDw+P7///zg4ODw/v//4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+///8/vz8/P7///z++Pj4/v///P7w8PD+///88ODg4P7//+DgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v///P7//Pz+///8/v/4+P7///z++PDw/v///PDw4OD+///g4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD7//Hg4ODg4Pv/4+Dg4ODg+//HwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+///8PDw8PD7///g4ODw8Pv//8DAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+////Pz4+Pj7///8+Pj4+Pv///zw8PD4+////ODg4PD7///gwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPv///z+/Pz8+////P74+Pj7///8/vDw8Pv///zw4ODg+///4ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD7///8/v/8/Pv///z+//j4+////P748PD7///88PDg4Pv//+Dg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAO//8eDg4ODg7//j4ODg4ODv/8fAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADv///w8PDw8O///+Dg4PDw7///wMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADv///8/Pj4+O////z4+Pj47////PDw8Pjv///84ODg8O///+DAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA7////P78/Pzv///8/vj4+O////z+8PDw7////PDg4ODv///g4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAO////z+//z87////P7/+Pjv///8/vjw8O////zw8ODg7///4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAv//x4ODg4OAAAAAAAAAAAL//x8DA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAv///4ODg8PC////AwMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAL////z8+Pj4AAAAAAAAAAC////88PDw+L////zg4ODwv///4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAL////z++Pj4v////P7w8PC////88ODg4L///+DgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAv////P7/+Pi////8/v/4+L////z++PDwv////PDw4OC////g4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//fHg4ODg4AAAAAAAAAAA//3HwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//3/8PDw8PD//f/g4ODw8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//3//Pz4+Pj//f/8+Pj4+P/9//zw8PD4//3//ODg4PD//f/gwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/9//z+/Pz8//3//P74+Pj//f/8/vDw8P/9//zw4ODg//3/4ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//f/8/v/8/P/9//z+//j4//3//P748PD//f/88PDg4P/9/+Dg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/38eDg4ODg//fj4ODg4OD/98fAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/9//w8PDw8P/3/+Dg4PDw//f/wMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/9//8/Pj4+P/3//z4+Pj4//f//PDw8Pj/9//84ODg8P/3/+DAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//f//P78/Pz/9//8/vj4+P/3//z+8PDw//f//PDg4OD/9//g4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/3//z+//z8//f//P7/+Pj/9//8/vjw8P/3//zw8ODg//f/4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/9/x4ODg4OAAAAAAAAAAAP/fx8DA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/9//4ODg8PD/3//AwMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/f//z8+Pj4AAAAAAAAAAD/3//88PDw+P/f//zg4ODw/9//4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/f//z++Pj4/9///P7w8PD/3//88ODg4P/f/+DgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/9///P7/+Pj/3//8/v/4+P/f//z++PDw/9///PDw4OD/3//g4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/f/Hg4ODg4P9/4+Dg4ODg/3/HwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/3//8PDw8PD/f//g4ODw8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/3///Pz4+Pj/f//8+Pj4+P9///zw8PD4AAAAAAAAAAD/f//gwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP9///z+/Pz8/3///P74+PgAAAAAAAAAAP9///zw4ODg/3//4ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/f//8/vz8/AAAAAAAAAAA/3///P748PD/f//88PDg4P9//+Dg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8ODg4ODg///i4ODg4OD//8bAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///uDg4PDw///+wMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///78/Pj4+P///vz4+Pj4///+/PDw8PgAAAAAAAAAAP///uDAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///+/P78/Pz///78/vj4+P///vz+8PDw///+/PDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///vz+//z8///+/P7/+Pj///78/vjw8P///vzw8ODg///+4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//w8DA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//+/Dw8PDw///74ODg8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//+/z8+Pj4///7/Pj4+Pj///v88PDw+P//+/zg4ODw///74MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///v8/vz8/P//+/z++Pj4///7/P7w8PD///v88ODg4P//++DgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///7/P7//Pz///v8/v/4+P//+/z++PDw///7/PDw4OD///vg4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//+Hg4ODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//+/g4ODw8P//78DAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///v/Pz4+PgAAAAAAAAAAP//7/zw8PD4///v/ODg4PD//+/gwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///v/P74+Pj//+/8/vDw8P//7/zw4ODg///v4ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//+/8/v/4+P//7/z+//j4///v/P748PD//+/88PDg4P//7+Dg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//seDg4ODg//+j4ODg4OD//4fAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//7/w8PDw8P//v+Dg4PDwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//7/8/Pj4+P//v/z4+Pj4//+//PDw8PgAAAAAAAAAAP//v+DAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//+//P78/Pz//7/8/vj4+AAAAAAAAAAA//+//PDg4OD//7/g4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//v/z+/Pz8AAAAAAAAAAD//7/8/vjw8P//v/zw8ODg//+/4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////9Pz4+PgAAAAAAAAAAP////Tw8PD4////9ODg4PD////gwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////9P74+Pj////0/vDw8P////Tw4ODg////4ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////0/v/4+P////T+//j4////9P748PD////08PDg4P///+Dg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8cDg4ODg///jwODg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////Q8PDw8P///8Dg4PDwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////c/Pj4+P///9z4+Pj4////3PDw8PgAAAAAAAAAAP///8DAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////3P78/Pz////c/vj4+AAAAAAAAAAA////3PDg4OD////A4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///9z+/Pz8AAAAAAAAAAD////c/vjw8P///9zw8ODg////wODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///xYODg4OD//+Ng4ODg4P//x0DA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///3Dw8PDw////YODg8PD///9AwMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///3z8+Pj4////fPj4+Pj///988PDw+P///3zg4ODw////YMDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///98/vz8/P///3z++Pj4////fP7w8PD///988ODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////fP7//Pz///98/v/4+P///3z++PDwAAAAAAAAAAD///9g4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//8fAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////wMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////8+Pj4+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///+DAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////8+vj4+P////z68PDw/////PDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////z6//j4/////Pr/+Pj////8+vjw8P////zw8ODg////4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///x4ODg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////Dg8PDwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////zs+Pj4/////Oj4+Pj////84PDw+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////87vz8/P////zu+Pj4AAAAAAAAAAD////84ODg4P///+DgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////O78/PwAAAAAAAAAAP////zu+PDw/////ODw4OD////g4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///HgoODg4P//4+Cg4ODg///HwIDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////8LDw8PD////goODw8P///8CAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////Lz4+Pj////8uPj4+P////yw8PD4/////KDg4PD////ggMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////y+/Pz8/////L74+Pj////8vvDw8P////yw4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////8vv/8/P////y+//j4/////L748PAAAAAAAAAAAP///+Cg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8eDg4ODgAAAAAAAAAAD//8fAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///+Dg4PDw////wMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////84ODg8P///+DAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////PDg4OD////g4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////z+/fj4/////P79+Pj////8/vjw8AAAAAAAAAAA////4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///x4ODg4OD//+Pg4ODg4P//x8DA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////z88Pj4/////Pjw+PgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////8/vT8/P////z+8Pj4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////P70/PwAAAAAAAAAAP////z+8PDw/////PDw4OD////g4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///Hg4MDg4AAAAAAAAAAA///HwMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////8PDQ8PD////g4MDw8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////PzY+Pj////8+Nj4+P////zw0PD4/////ODA4PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////z+3Pz8/////P7Y+Pj////8/tDw8P////zwwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////8/t/8/P////z+3/j4/////P7Y8PAAAAAAAAAAAP///+DgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8eDgYODg///j4OBg4OD//8fAwGDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////w8HDw8P///+DgYPDw////wMBA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////8/Hj4+P////z4ePj4/////PBw8Pj////84GDg8P///+DAQMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////P58/Pz////8/nj4+P////z+cPDw/////PBg4OD////g4EDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////z+f/z8/////P5/+Pj////8/njw8P////zwcODg////4OBgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///x4ODg4OAAAAAAAAAAAP//x8DA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////4ODg8PD////AwMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////88PDw+P////zg4ODw////4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////P7w8PD////88ODg4P///+DgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////z++PDw/////PDw4OD////g4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///Hg4ODg4P//4+Dg4ODg///HwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////8PDw8PD////g4ODw8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////Pz4+PgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////gwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////z+/Pj8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////4ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////8/vz4/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///+Dg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8eDg4ODg///j4ODg4OD//8fAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///+Dg4ODw////wMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////8/Pjo+P////z4+Oj4/////PDw4PgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////P787Pz////8/vjo+P////z+8ODwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////z+/+z8/////P7/6Pj////8/vjg8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///x4ODgoOAAAAAAAAAAAP//x8DA4KDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////Dw8LDw////4ODgsPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////z8+Lj4/////Pj4uPj////88PCw+P////zg4KDw////4MDAgOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////8/vy8/P////z++Lj4/////P7wsPD////88OCg4P///+DgwIDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////P7/vPz////8/v+4+P////z++LDw/////PDwoOD////g4OCAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///Hg4ODg4P//4+Dg4ODg///HwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////8PDw8PD////g4ODw8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////Pz4+Pj////8+Pj4+P////zw8PD4AAAAAAAAAAD////gwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////zw4ODg////4ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////88PDg4P///+Dg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8eDg4ODg///j4ODg4OD//8fAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////w8PDw8P///+Dg4PDw////wMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////8/Pj48AAAAAAAAAAA/////PDw8PD////84ODg8P///+DAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////P78/PT////8/vj48AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////z+//z0/////P7/+PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///x4ODg4MD//+Pg4ODgwP//x8DA4ODAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////4ODg8ND////AwMDgwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////z8+PjY/////Pj4+Nj////88PDw2AAAAAAAAAAA////4MDAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////8/vz83P////z++PjY/////P7w8ND////88ODgwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////P7//Nz////8/v/42P////z++PDQ/////PDw4MAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///Hg4ODgYAAAAAAAAAAA///HwMDg4GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////8PDw8HD////g4ODwcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////Pz4+Hj////8+Pj4eP////zw8PB4/////ODg4HD////gwMDAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////z+/Px8/////P74+Hj////8/vDwcP////zw4OBg////4ODAwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////8/v/8fP////z+//h4/////P748HD////88PDgYP///+Dg4MBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7/8eDg4ODgAAAAAAAAAAD+/8fAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+///x8PDw8P7//+Pg4PDwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v////Dw8Pj+////4ODg8P7//+DAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v////z8/Pz+/////Pj4+P7////88PDw/v////Dg4OD+///g4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7////8/vz8/v////z++Pj+/////Pjw8P7////w8ODg/v//4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+//x4ODg4OD7/+Pg4ODg4Pv/x8DA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPv///Hw8PDw+///4+Dg8PD7///AwMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD7////8PDw+Pv////g4ODw+///4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD7/////Pz8/Pv////8+Pj4+/////zw8PD7////8ODg4Pv//+DgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+/////z+/Pz7/////P74+Pv////8+PDw+/////Dw4OD7///g4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADv//Hg4ODg4O//4+Dg4ODg7//HwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA7///8fDw8PDv///j4ODw8O///8DAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAO/////w8PD47////+Dg4PDv///gwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAO/////8/Pz87/////z4+Pjv/////PDw8O/////w4ODg7///4ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADv/////P78/O/////8/vj47/////z48PDv////8PDg4O///+Dg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAL//8eDg4ODgAAAAAAAAAAC//8fAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAL///+Pg4PDwv///wMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAv/////Dw8Pi/////4ODg8L///+DAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC//////Pj4+L/////88PDwv/////Dg4OC////g4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAL/////8/vj4v/////z++Pi//////Pjw8L/////w8ODgv///4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//3x4ODg4OAAAAAAAAAAAP/9x8DA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/9//Hw8PDw//3/4+Dg8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//f//8PDw+P/9///g4ODw//3/4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//f///Pz8/P/9///8+Pj4//3///zw8PD//f//8ODg4P/9/+DgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//3///z+/Pz//f///P74+P/9///8+PDw//3///Dw4OD//f/g4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/9/Hg4ODg4P/34+Dg4ODg//fHwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//f/8fDw8PD/9//j4ODw8P/3/8DAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/3///w8PD4//f//+Dg4PD/9//gwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/3///8/Pz8//f///z4+Pj/9////PDw8P/3///w4ODg//f/4ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/9////P78/P/3///8/vj4//f///z48PD/9///8PDg4P/3/+Dg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/f8eDg4ODgAAAAAAAAAAD/38fAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/f/+Pg4PDw/9//wMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/9////Dw8Pj/3///4ODg8P/f/+DAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/3////Pj4+P/f///88PDw/9////Dg4OD/3//g4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/f///8/vj4/9////z++Pj/3////Pjw8P/f///w8ODg/9//4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/3/x4ODg4OD/f+Pg4ODg4P9/x8DA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP9///Hw8PDw/3//4+Dg8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/f///8PDw+AAAAAAAAAAA/3//4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/f////Pz8/P9////8+Pj4AAAAAAAAAAD/f///8ODg4P9//+DgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/3////z8/PwAAAAAAAAAAP9////8+PDw/3////Dw4OD/f//g4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///Dg4ODg4P//4uDg4ODg///GwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///7j4ODw8P///sDAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///v/w8PD4AAAAAAAAAAD///7gwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///v/8/Pz8///+//z4+Pj///7//PDw8P///v/w4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///7//P78/P///v/8/vj4///+//z48PD///7/8PDg4P///uDg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//8PAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///vx8PDw8P//++Pg4PDwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///7//Dw8Pj///v/4ODg8P//++DAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///7//z8/Pz///v//Pj4+P//+//88PDw///7//Dg4OD///vg4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//+//8/vz8///7//z++Pj///v//Pjw8P//+//w8ODg///74ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///h4ODg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///v4+Dg8PD//+/AwMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//+//8PDw+P//7//g4ODw///v4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//7//8+Pj4///v//zw8PD//+//8ODg4P//7+DgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///v//z++Pj//+///P74+P//7//8+PDw///v//Dw4OD//+/g4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//7Hg4ODg4P//o+Dg4ODg//+HwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//+/8fDw8PD//7/j4ODw8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//v//w8PD4AAAAAAAAAAD//7/gwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//v//8/Pz8//+///z4+PgAAAAAAAAAAP//v//w4ODg//+/4ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//7///Pz8/AAAAAAAAAAA//+///z48PD//7//8PDg4P//v+Dg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///j4ODg4OD//8fAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///+Hg4PDw////wMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////fDw8PgAAAAAAAAAAP///+DAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////fz8/Pz////9/Pj4+P////388PDw/////fDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////38/vz8/////fz++Pj////9/Pjw8P////3w8ODg////4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////38PDw+P////fg4ODw////4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////f8+Pj4////9/zw8PD////38ODg4P///+DgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////9/z++Pj////3/P74+P////f8+PDw////9/Dw4OD////g4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///HA4ODg4P//48Dg4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////0fDw8PD////D4ODw8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///9/w8PD4AAAAAAAAAAD////AwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///9/8/Pz8////3/z4+PgAAAAAAAAAAP///9/w4ODg////wODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////f/Pz8/AAAAAAAAAAA////3/z48PD////f8PDg4P///8Dg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8WDg4ODg///jYODg4OD//8dAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///9x8PDw8P///2Pg4PDw////QMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////f/Dw8Pj///9/4ODg8P///2DAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////f/z8/Pz///9//Pj4+P///3/88PDw////f/Dg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///3/8/vz8////f/z++Pj///9//Pjw8AAAAAAAAAAA////YODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///HwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///8DAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////gwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////j4+Pj/////+PDw8P/////w4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////+P74+P/////4/vj4//////j48PD/////8PDg4P///+Dg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8eDg4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////x4PDw8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////+Dw8PgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////+z8/Pz/////7Pj4+AAAAAAAAAAA/////+Dg4OD////g4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/////s/Pz8AAAAAAAAAAD/////7Pjw8P/////g8ODg////4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///x4KDg4OD//+PgoODg4P//x8CA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////Gw8PDw////46Dg8PD////AgMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////sPDw+P////+g4ODw////4IDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////vPz8/P////+8+Pj4/////7zw8PD/////sODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////7z+/Pz/////vP74+P////+8+PDwAAAAAAAAAAD////goODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///Hg4ODg4AAAAAAAAAAA///HwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////j4ODw8P///8DAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////+Dg4PD////gwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/////w4ODg////4ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//////Pz4+P/////8/Pj4//////z48PAAAAAAAAAAAP///+Dg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8eDg4ODg///j4ODg4OD//8fAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////z0/Pz//////PD4+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/////89Pz8AAAAAAAAAAD//////PDw8P/////w8ODg////4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///x4ODA4OAAAAAAAAAAAP//x8DAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////Hw0PDw////4+DA8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////8NDw+P/////gwODwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//////Nz8/P/////82Pj4//////zQ8PD/////8MDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////ze/Pz//////N74+P/////82PDwAAAAAAAAAAD////g4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///Hg4GDg4P//4+DgYODg///HwMBg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////8fBw8PD////j4GDw8P///8DAQODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/////wcPD4/////+Bg4PD////gwEDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/////8fPz8//////x4+Pj//////HDw8P/////wYODg////4OBAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//////H78/P/////8fvj4//////x48PD/////8HDg4P///+DgYMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8eDg4ODgAAAAAAAAAAD//8fAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///+Pg4PDw////wMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////Dw8Pj/////4ODg8P///+DAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/////88PDw//////Dg4OD////g4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//////Pjw8P/////w8ODg////4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///x4ODg4OD//+Pg4ODg4P//x8DA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////Hw8PDw////4+Dg8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//////Pz4/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///+DgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////z8+PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////g4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///Hg4ODg4P//4+Dg4ODg///HwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////j4ODg8P///8DAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/////w8OD4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/////8/Oz8//////z46Pj//////PDg8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//////P7s/P/////8/uj4//////z44PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8eDg4KDgAAAAAAAAAAD//8fAwOCg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////x8PCw8P///+Pg4LDwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////DwsPj/////4OCg8P///+DAwIDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////z8vPz//////Pi4+P/////88LDw//////DgoOD////g4MCAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/////8/rz8//////z+uPj//////Piw8P/////w8KDg////4ODggMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///x4ODg4OD//+Pg4ODg4P//x8DA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////Hw8PDw////4+Dg8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////8PDw+AAAAAAAAAAA////4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////8ODg4P///+DgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////Dw4OD////g4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///Hg4ODg4P//4+Dg4ODg///HwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////8fDw8PD////j4ODw8P///8DAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/////w8PDw/////+Dg4PD////gwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/////8/Pz0//////z4+PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//////P789P/////8/vjwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8eDg4ODA///j4ODg4MD//8fAwODgwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///+Pg4PDQ////wMDA4MAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////Dw8NgAAAAAAAAAAP///+DAwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////z8/Nz//////Pj42P/////88PDQ//////Dg4MAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/////8/vzc//////z++Nj//////Pjw0P/////w8ODAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///x4ODg4GAAAAAAAAAAAP//x8DA4OBgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////Hw8PBw////4+Dg8HAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////8PDweP/////g4OBw////4MDAwGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//////Pz8fP/////8+Ph4//////zw8HD/////8ODgYP///+DgwMBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////z+/Hz//////P74eP/////8+PBw//////Dw4GD////g4ODAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7//ODg4ODg/v/44ODg4OD+//Hg4ODg4AAAAAAAAAAA/v/AwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v//8fDw8PD+///g4ODw8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7////w8PD4/v///+Dg4PD+//TgwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+//////Dw8P7////w4ODg/v/04ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+//////z4+P7//////Pj4/v/////48PD+////8PDg4P7/9ODg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+//84ODg4OD7//jg4ODg4Pv/8eDg4ODg+//j4ODg4OD7/8DAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD7///x8PDw8Pv//+Dg4PDw+//wwMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+/////Dw8Pj7////4ODg8Pv/8ODAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPv/////8PDw+/////Dg4OD7//Dg4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPv//////Pj4+//////8+Pj7//////jw8Pv////w8ODg+//w4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADv//zg4ODg4AAAAAAAAAAA7//x4ODg4ODv/+Pg4ODg4O//wMDA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAO////Hw8PDw7///4ODg8PDv//DAwMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADv////8PDw+O/////g4ODw7//w4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA7//////w8PDv////8ODg4O//8ODgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA7//////8+Pjv//////z4+O//////+PDw7/////Dw4ODv//Dg4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAL///ODg4ODgv//44ODg4OC///Hg4ODg4AAAAAAAAAAAv+DAwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC///Dg4ODw8L/g4MDAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAL////jw8PD4v//w+ODg4PC/4ODgwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC///////Dw8L//8Pjw4ODgv+Dg4ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC///////z4+L///////Pj4v//////48PC///D48PDg4L/g4ODg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//384ODg4OD//fjg4ODg4P/98eDg4ODgAAAAAAAAAAD//cDAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//f/x8PDw8P/9/+Dg4PDwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//3///Dw8Pj//f//4ODg8P/99ODAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/9////8PDw//3///Dg4OD//fTg4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/9/////Pj4//3////8+Pj//f////jw8P/9///w8ODg//304ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/9/zg4ODg4AAAAAAAAAAA//fx4ODg4OD/9+Pg4ODg4P/3wMDA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/3//Hw8PDw//f/4ODg8PD/9/DAwMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/9///8PDw+P/3///g4ODw//fw4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//f////w8PD/9///8ODg4P/38ODgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//f////8+Pj/9/////z4+P/3////+PDw//f///Dw4OD/9/Dg4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/f/ODg4ODg/9/44ODg4OD/3/Hg4ODg4AAAAAAAAAAA/8DAwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/3/Dg4ODw8P/A4MDAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/f//jw8PD4/9/w+ODg4PD/wODgwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/3/////Dw8P/f8Pjw4ODg/8Dg4ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/3/////z4+P/f/////Pj4/9/////48PD/3/D48PDg4P/A4ODg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/3/84ODg4OD/f/jg4ODg4P9/8eDg4ODg/3/j4ODg4OD/f8DAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/f//x8PDw8P9//+Dg4PDwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/3////Dw8PgAAAAAAAAAAP9/8ODAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/3//+PDg4OD/f/Dg4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQCAQCAAAAAAAAAAAAAD/f/Dg8Ojg4P9/8ODw4ODg/3/w4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///w4ODg4OD//+Lg4ODg4P//xsDA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///+4+Dg8PD///7AwMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///7/8fDw+AAAAAAAAAAA///+4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///+///w8PD///7/8ODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///+///8+Pj///7///z4+P///v//+PDw///+//Dw4OD///Dg4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//+ODg4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///AwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///78fDw8PD///vg4ODw8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//+//w8PD4///7/+Dg4PD///DgwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///v///Dw8P//+//w4ODg///w4ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///v///z4+P//+////Pj4///7///48PD///v/8PDg4P//8ODg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///s4ODg4OD//+jg4ODg4P//4eDg4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//4ODg4PDw/+DgwMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///v+PDw8Pj//+D44ODg8P/g4ODAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//7///8PDw///g+PDg4OD/4ODg4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//7////Pj4///v///8+Pj//+////jw8P//4Pjw8ODg/+Dg4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//7zg4ODg4P//uODg4ODg//+x4ODg4OD//6Pg4ODg4P//gMDA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//v/Hw8PDw//+/4ODg8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//7//8PDw+AAAAAAAAAAA//+w4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//7/48ODg4P//sODgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIBAIAAAAAAAAAAAAAP//sODw6ODg//+w4PDg4OD//7Dg4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//4ODg4ODg///EwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////g4ODw8P///MDAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////3x8PD4AAAAAAAAAAD///zgwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////9//Dw8P////3w4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////9//z4+P////3//Pj4/////f/48PD////98PDg4P//8ODg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///84ODg4OD///jg4ODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////8PDw8Pj///Dw4ODg8P/h4ODAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////f/8PDw///w8PDg4OD/4ODg4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////f//Pj4////9//8+Pj////3//jw8P//8PDw8ODg/+Dg4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///zA4ODg4P//+MDg4ODg///xwODg4OD//+PA4ODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///9Hw8PDw////wODg8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////f8PDw+AAAAAAAAAAA///wwMDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////Y8ODg4P//8MDgwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAIAAAAAAAAAAAAAP//8MDw6ODg///wwPDg4OD///DA4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///GDg4ODg///4YODg4OD///Fg4ODg4P//42Dg4ODg///AQMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////cfDw8PD///9g4ODw8P//8EDAwODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///3/w8PD4////f+Dg4PD///BgwMDA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///9///Dw8P///3/w4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///9///z4+P///3///Pj4////f//48PAAAAAAAAAAAP//8GDg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8eDg4ODg///g4ODg4OD/+MDAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////w8PDw8P///ODg4PDw///4wMDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////+PDw8Pj////44ODg8P///+DAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////Dg4OD////g4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/////+/Pj4//////78+Pj//////vjw8AAAAAAAAAAA////4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///zg4ODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//wMDA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///DAwMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///w4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////vw8PD///Dw8ODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////v8+Pj/////+/z4+P/////7+PDw///w8PDw4OD/4ODg4ODAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///ODg4ODg///44ODg4OD///Hg4ODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////8eDw8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/////g8PD4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////jg4ODg///w4ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAA///w4ODo4OD///Dg4ODg4P//8ODg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///84KDg4OD///jgoODg4P//8eCg4ODg///j4KDg4OD//8DAgODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////xsPDw8P///+Cg4PDw///wwIDA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////7Dw8Pj/////oODg8P//8OCAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////+/8PDw/////7Dg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////+//Pj4/////7/8+Pj/////v/jw8AAAAAAAAAAA///w4KDgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///ODg4ODgAAAAAAAAAAD///Hg4ODg4P//4+Dg4ODg///HwMDg4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///w4ODg4OD///Dg4ODg4P//8ODg4MDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///84ODA4OD///jg4MDg4P//8eDgwODgAAAAAAAAAAD//8DAwMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////x8NDw8P///+DgwPDwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////DQ8Pj/////4MDg8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//////0PDw//////DA4OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//////3Pj4///////c+Pj//////9jw8AAAAAAAAAAA///w4ODAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///zg4GDg4P//+ODgYODg///x4OBg4OD//+Pg4GDg4P//wMDAYODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////HwcPDw////4OBg8PD///DAwEDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////8HDw+P/////gYODw///w4MBAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////9w8PD/////8GDg4P//8ODgQMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////98+Pj//////3z4+P//////ePDw//////Bw4OD///Dg4GDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///84ODg4OD///jg4ODg4P//8eDg4ODg///g4ODg4OD//8DAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////w8PDw8P///+Dg4PDwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///+DAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////g4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///zg4ODg4AAAAAAAAAAA///x4ODg4OD//+Dg4ODg4P//wMDA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////4ODg4PD///jAwMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////8fDg+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///////w4PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///////86Pj///////zo+P//////+ODwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///ODg4KDg///44ODgoOD///Hg4OCg4AAAAAAAAAAA///AwMDgoOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////8fDwsPD////g4OCw8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/////w8LD4/////+DgoPD///DgwMCA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///////Cw8P/////w4KDg///w4ODAgMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///////y4+P///////Lj4///////4sPD/////8PCg4P//8ODg4IDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///84ODg4OD///jg4ODg4P//8eDg4ODg///j4ODg4OD//8DAwODg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////x8PDw8P///+Dg4PDwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////Dw8PgAAAAAAAAAAP//8ODAwMDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////+PDg4OD///Dg4MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8ODg4ODg///w4ODgwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///zg4ODg4P//+ODg4ODg///x4ODg4OD//+Dg4ODg4P/4wMDA4ODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////Dw8PDw///84ODg8PD///jAwMDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////48PDw8P////jg4ODw////4MDAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///////8+PD///////z48AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///ODg4ODAAAAAAAAAAAD///Hg4ODgwP//4ODg4ODA///AwMDg4MAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////h4ODw0P//+MDAwODAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/////x8PDYAAAAAAAAAAD///jgwMDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///////Dw0P/////w4ODAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///////z42P///////PjY///////48ND/////8PDgwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///84ODg4GD///jg4ODgYP//8eDg4OBgAAAAAAAAAAD//8DAwODgYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////x8PDwcP///+Dg4PBwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////Dw8Hj/////4ODgcP//8ODAwMBgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//////8PBw//////Dg4GD///Dg4MDAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///////Ph4///////8+Hj///////jwcP/////w8OBg///w4ODgwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=');
  const i=((((a>>3)-1)*32+(B>>1))*64+D)*64+K;
  return bits.charCodeAt(i>>3)&(1<<(i&7))?'توافق دو موتور · جدول پنج‌مهره‌ای':''
 }
 return {agreement}
})();


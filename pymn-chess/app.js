/* PYMN 7.1 | Copyright (c) 2026 Peymaan Abedinpour. All rights reserved. No use or copying without prior written authorization. See LICENSES.txt. */
// developed by peymaan abedinpour peymaanabedinpour.ir
'use strict';
const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)];
const {Chess}=BoardRules,init=new Chess(),nameOf={k:'شاه',q:'وزیر',n:'اسب',b:'فیل',r:'رخ',p:'پیاده'};
function icon(n){return '<svg class="icon" aria-hidden="true"><use href="#i-'+n+'"/></svg>'}
const balance={p:[0,-.8],k:[0,.5],r:[0,-1.5],n:[1,0],q:[0,1.25],b:[0,1]};
function piece(t,c){return '<svg class="man '+c+'" viewBox="0 0 64 64" aria-hidden="true"><use transform="translate('+balance[t].join(' ')+')" href="#'+t+'"/></svg>'}
const other=c=>c==='w'?'b':'w',colorFa=c=>c==='w'?'سفید':'سیاه',board=$('board'),abc='abcdefgh',qname=(x,y)=>abc[x]+(8-y);
const styles={
 PYMN:['انجین PYMN','جست‌وجوی مشترک با اولویت قدرت','PYMN'],
 Fischer:['بابی فیشر','فیل فعال و نفوذ رخ در ستون باز','Bobby Fischer'],
 Kasparov:['گری کاسپاروف','شکستن مرکز و به دست گرفتن ابتکار','Garry Kasparov'],
 Karpov:['آناتولی کارپف','مهار ضدبازی و محدود کردن سوارها','Anatoly Karpov'],
 Carlsen:['مگنوس کارلسن','شاه فعال و فشار مداوم در آخر بازی','Magnus Carlsen'],
 Alekhine:['الکساندر آلخین','هماهنگی سوارها و تهدیدهای دوگانه','Alexander Alekhine'],
 Tal:['میخائیل تال','حمله به شاه و قربانی برای ابتکار','Mikhail Tal']
};
const roster=Object.keys(styles).slice(1);
const encounterCounts=[[0, 0, 0, 0, 0, 7], [0, 0, 84, 2, 0, 9], [0, 83, 0, 4, 0, 7], [0, 1, 3, 0, 0, 0], [0, 0, 0, 0, 0, 0], [5, 3, 11, 0, 0, 0]];
const validStyle=s=>Object.prototype.hasOwnProperty.call(styles,s);
const soundDefault={style:'PYMN',duel:false,w:'Fischer',b:'Tal',pace:1,mode:typeof WebAssembly==='object'?'fast':'js',audio:true,light:false,coord:true,hints:true,premoves:true,autoQ:false,minutes:3,side:'w'};
function readLocal(k){return PymnLibrary.initial[k]}
function writeLocal(k,v){PymnLibrary.state(k,v)}
function defaults(raw){
 const prefs={...soundDefault,boardTone:'wood',...(raw||{})};
 if(!['olive','iris','apricot','wood'].includes(prefs.boardTone))prefs.boardTone='wood';
 if(!validStyle(prefs.style))prefs.style='PYMN';
 if(!validStyle(prefs.w))prefs.w='Fischer';
 if(!validStyle(prefs.b)||prefs.b===prefs.w)prefs.b=prefs.w==='Tal'?'Karpov':'Tal';
 if(![0,1,2].includes(prefs.pace))prefs.pace=1;
 if(![1,3,5,10].includes(prefs.minutes))prefs.minutes=3;
 if(!['w','b','r'].includes(prefs.side))prefs.side='w';
 if(!['fast','js'].includes(prefs.mode))prefs.mode=soundDefault.mode;
 return prefs
}
let pref=defaults(),spectating=false,paused=false,choice='style',delayTimer=0;
const face=id=>roster.includes(id)?'<i aria-hidden="true" class="photo ph'+roster.indexOf(id)+'"></i>':'<img class="photo" src="assets/rook.png" alt="">';
function character(c){return spectating||mode==='setup'&&pref.duel?pref[c]:mode==='setup'?pref.style:gameStyle}
function engineName(c){return c===human?'Player':character(c)==='PYMN'?'PYMN 7.1':'pymn 7 - '+styles[character(c)][2]}
function updateDuel(){
 const setup=pref.duel;
 $('setup').classList.toggle('dueling',setup);
 $('solo').setAttribute('aria-pressed',String(!setup));$('duel').setAttribute('aria-pressed',String(setup));
 $('duo').hidden=$('encounters').hidden=!setup;
 $('start').querySelector('span').textContent=setup?'شروع مسابقه':'شروع بازی';
 for(const c of ['w','b'])$('choose'+c.toUpperCase()).innerHTML=face(pref[c])+'<span><small>'+colorFa(c)+'</small><strong>'+styles[pref[c]][0]+'</strong></span>';
 const first=roster.indexOf(pref.w),second=roster.indexOf(pref.b);
 const n=encounterCounts[first]?.[second]||0,total=n+(encounterCounts[second]?.[first]||0);
 $('encounters').textContent=(first<0||second<0)?'انجین PYMN در برابر '+styles[first<0?pref.b:pref.w][0]:total?total+' رویارویی در آموزش · '+n+' با این رنگ‌ها':'شبیه‌سازی بر پایهٔ داده‌های مستقل دو استاد';
 $('gallery').innerHTML=roster.map(id=>'<button data-master="'+id+'" title="'+styles[id][0]+'" aria-label="'+styles[id][0]+'" aria-pressed="'+(id===pref.style)+'">'+face(id)+'<small>'+styles[id][0].split(' ').pop()+'</small></button>').join('');
 all('[data-master]').forEach(btn=>btn.onclick=()=>{pref.style=btn.dataset.master;savePrefs();controls();draw()})
}
function clearDuel(){clearTimeout(delayTimer);delayTimer=0;paused=false;spectating=false}
function timing(){return [1050,510,80][pref.pace]}
function schedule(){
 clearTimeout(delayTimer);turnStart=0;
 delayTimer=setTimeout(()=>{delayTimer=0;if(!spectating||mode!=='play'||paused)return;turnStart=now();think()},timing())
}

const savePrefs=()=>writeLocal('prefs',pref);
let game=new Chess(),moves=[],view=0,mode='setup',human='w',reverse=false,turnStart=0,remaining={w:180000,b:180000},outcome='*',why='',pending=null,selected='',legal=[],arrows=[],drag=null,ghost=null,prom=null,readied=false,worker=null,token=0,epoch=0,thinking=false,retries=0,watchdog=0,intent='',audioCtx=null,installPrompt=null,toastTimer,gameDate='',gameId='',gameStyle=pref.style;
// Undo belongs to one game. Preserve it across reloads, never inherit it
// from an imported PGN or a previous visit to the new-game screen.
let allowUndo=false;
let rootFen=init.fen(),reviewInfo=null,lockedPly=0,gameMinutes=pref.minutes,replayTimer=0;
const moving=()=>mode==='play'&&view===moves.length,now=()=>performance.now(),atEnd=()=>view===moves.length;
const visible=()=>Studio.board()||(atEnd()?game:new Chess(view===0?rootFen:moves[view-1].after));
function toast(message){clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=message;toastTimer=setTimeout(()=>$('toast').hidden=true,2600)}
function show(id){if(!$(id).open)$(id).showModal()}
function timeLeft(c){if(mode==="end"&&view<moves.length)return clockAtView()[c];return Math.max(0,remaining[c]-(mode==='play'&&c===game.turn()&&turnStart>0?Math.max(0,now()-turnStart):0))}
function clockText(ms){const n=Math.ceil(ms/1000);return ms<10000?'0:'+String(Math.floor(ms/1000)).padStart(2,'0')+'.'+Math.floor(ms%1000/100):String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function tick(){
 for(const id of ['above','below']){
   const p=$(id),c=p.dataset.color;if(!c)continue;
   const t=p.querySelector('.timer'),ms=timeLeft(c),label=reviewInfo&&!reviewInfo.hasClocks?'—:—':clockText(ms);
   if(t.textContent!==label)t.textContent=label;
   p.classList.toggle('active',mode==='play'&&game.turn()===c);
   t.classList.toggle('red',ms<10000)
 }
 if(mode==='play'&&turnStart&&timeLeft(game.turn())<=0)timeout();
}
function snapshot(){
 if(!PymnLibrary.ready)return;
 if(mode==='setup'){writeLocal('game',null);return}
 if(reviewInfo){writeLocal('game',{mode:'review',gameId,side:human,score:outcome,why,gameStyle,gameMinutes,left:remaining,date:gameDate,reviewInfo,reverse,view});return}
 writeLocal('game',{spectating,paused,duelWhite:pref.w,duelBlack:pref.b,rootFen,allowUndo,lockedPly,moves:moves.map(m=>m.uci),times:moves.map(m=>m.before),clocks:moves.map(m=>m.afterClock??null),left:{w:timeLeft('w'),b:timeLeft('b')},human,mode,outcome,why,when:Date.now(),date:gameDate,gameId,reverse,gameStyle,minutes:gameMinutes})
}
const audioCache=new Map();
let audioPlayer;
function wakeSound(){
 if(!pref.audio)return;
 const Context=window.AudioContext||window.webkitAudioContext;
 if(!audioCtx&&Context){try{audioCtx=new Context()}catch{}}
 if(audioCtx&&audioCtx.state!=='running')audioCtx.resume().catch(()=>{});
 if(!audioCtx&&!audioPlayer&&typeof Audio==='function'){
   audioPlayer=new Audio();audioPlayer.preload='auto';
   if(location.protocol!=='file:')audioPlayer.crossOrigin='anonymous';
 }
}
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
function sound(type='move'){
 if(!pref.audio)return;
 try{
   if(audioCtx){
     const c=audioCtx;
     if(!audioCache.has(type)){
       const x=sample(type,c.sampleRate),b=c.createBuffer(1,x.length,c.sampleRate);
       b.getChannelData(0).set(x);audioCache.set(type,b)
     }
     const a=c.createBufferSource();a.buffer=audioCache.get(type);a.connect(c.destination);a.start()
   }else if(audioPlayer){
     audioPlayer.src='./assets/'+type+'.wav';audioPlayer.play()?.catch(()=>{})
   }
 }catch{}
}
function mkWorker(){
 const e=++epoch;
 if(worker)worker.terminate();worker=null;thinking=false;readied=false;clearTimeout(watchdog);
 const use=pref.mode;
 $('engineStatus').textContent='آماده‌سازی موتور…';$('engineState').classList.remove('ready');
 $('start').disabled=true;
 const onFail=()=>{
   if(e!==epoch)return;
   if(use==='fast'){pref.mode='js';savePrefs();$('runtime').value='js';mkWorker();return}
   if(retries++<1){mkWorker();return}
   clearTimeout(watchdog);worker?.terminate();worker=null;readied=false;thinking=false;
   $('engineStatus').textContent='بارگذاری نشد. برای تلاش دوباره لمس کن';
   $('engineState').classList.remove('ready');
   if(mode==='play'){remaining[game.turn()]=timeLeft(game.turn());turnStart=0;snapshot()}
   refreshStatus()
 };
 const boot=setTimeout(()=>{if(!readied&&e===epoch)onFail()},22000);
 spawnPymn(use).then(w=>{
  if(e!==epoch){w.terminate();return}
  worker=w;
  w.onerror=ev=>{ev.preventDefault();clearTimeout(boot);onFail()};
  w.onmessage=({data:d})=>{
   if(e!==epoch)return;
   if(d.type==='ready'){
    clearTimeout(boot);readied=true;
    $('engineState').classList.add('ready');$('start').disabled=false;
    $('engineStatus').textContent='pymn 7.1  ·  '+(use==='js'?'JavaScript':'WebAssembly');
    if(mode==='play'&&!turnStart&&!paused&&!delayTimer)turnStart=now();
    refreshStatus();think();return
   }
   if(d.type==='error'){clearTimeout(boot);onFail();return}
   if(d.id!==token||mode!=='play'||game.turn()===human)return;
   if(d.type==='thinking'){if(atEnd())$('speed').textContent='عمق '+d.depth;return}
   if(d.type==='move'){
    clearTimeout(watchdog);thinking=false;
    if(!legalResult(d.uci)){onFail();return}
    retries=0; $('speed').textContent=d.source==='h2h'?'رویارویی تاریخی':d.source==='archive'?'از آرشیو':'عمق '+(d.depth||1);
    playMove(d.uci,true)
   }
  }
 }).catch(onFail)
}
function think(){
 if(paused||delayTimer)return;
 if(mode!=='play'||game.turn()===human||thinking||!readied||!worker)return;
 thinking=true;let id=++token;
 $('speed').textContent='';refreshStatus();
 const w=timeLeft('w'),b=timeLeft('b');
 worker.postMessage({id,style:character(game.turn()),versus:spectating&&character(other(game.turn()))!=='PYMN'?character(other(game.turn())):'Auto',fen:rootFen===init.fen()?null:rootFen,moves:moves.map(m=>m.uci),w,b});
 clearTimeout(watchdog);
 watchdog=setTimeout(()=>{
   if(id!==token||!thinking||mode!=='play')return;
   if(timeLeft(game.turn())<=0){timeout();return}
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
 for(let i=0;i<64;i++){
   const el=squares[i],sq=el.dataset.sq,pc=b.get(sq);
   el.classList.toggle('last',!!last&&(last.from===sq||last.to===sq));
   el.classList.toggle('sel',selected===sq);
   el.classList.toggle('legal',pref.hints&&legal.includes(sq));
   el.classList.toggle('take',pref.hints&&legal.includes(sq)&&!!pc);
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
   const person=(!(mode==='setup'&&pref.duel)&&c===human)||reviewInfo?.names;
   const avatar=person?icon('user'):face(character(c));
   el.dataset.color=c;
   if(el._avatar!==avatar){el.querySelector('.avatar').innerHTML=avatar;el._avatar=avatar}
   const label=el.querySelector('strong'),who=playerName(c);
   if(label.textContent!==who){label.dir='auto';label.textContent=who;label.title=who}
   updateTakes(el,c,material*(c==='w'?1:-1));
 }
 tick();historyUI();refreshStatus();Studio.sync();
 if(flight)moveAnimation(animate,flight)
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
 $('spectator').hidden=!(spectating&&mode==='play');$('resign').hidden=mode!=='play'||spectating;
 $('holdGame').textContent=paused?'ادامه':'مکث';
 $('paceGame').textContent=['آهسته','عادی','سریع'][pref.pace];
 const done=mode==='end';$('reviewBar').hidden=!done;
 if(done)Studio.status();
 $('analyseResult').disabled=$('analyse').disabled=!moves.length;$('undo').hidden=mode!=='play'||!allowUndo;
 $('playback').disabled=!moves.length;
 if(done&&!replayTimer)$('playback').innerHTML=icon('play')+(atEnd()?'پخش از ابتدا':'پخش');
 if(done)$('branch').disabled=!readied||visible().isGameOver();
 $('branchStart').disabled=!readied;
 $('again').disabled=!readied;
 $('undo').disabled=!allowUndo||mode!=='play'||!moves.some((m,i)=>i>=lockedPly&&m.color===human)||!atEnd();
 $('status').textContent=!atEnd()?'مرور بازی'+(mode==='play'?' · ساعت فعال است':''):mode==='end'?why:!readied?'آماده‌سازی موتور…':game.turn()===human?'نوبت شماست':pending?'پیش‌حرکت ثبت شد':'در حال فکر…';
 if(spectating&&mode==='play')$('status').textContent=paused?'مکث مسابقه':!atEnd()?'مرور مسابقه':'نوبت '+playerName(game.turn());
 $('match').classList.toggle('thinking',thinking);
 if(!thinking||!atEnd())$('speed').textContent=mode==='end'?outcome:game.isCheck()?'کیش':'';
}
function goto(n,auto=false){
 Studio.clearPreview();
 if(!auto)pauseReplay();
 cleanDrag();dismiss();clearChoice();arrows=[];const oldView=view;view=Math.max(0,Math.min(moves.length,n));draw(Math.abs(view-oldView)===1?{...moves[Math.max(view,oldView)-1],back:view<oldView}:null);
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
 const c=game.turn();remaining[c]=0;const winner=timeWin(other(c));finish(winner,winner?(spectating?'برد زمانی '+playerName(winner):winner===human?'برد زمانی شما':'پایان زمان شما'):'تساوی با پایان زمان')
}
function finish(winner,description,finalStep){
 if(mode==='end')return;
 if(turnStart)remaining[game.turn()]=timeLeft(game.turn());
 mode='end';outcome=winner?(winner==='w'?'1-0':'0-1'):'1/2-1/2';why=description;
 turnStart=0;token++;clearTimeout(watchdog);const was=thinking;thinking=false;
 clearChoice();dismiss();cleanDrag();pending=null;view=moves.length;draw(finalStep);snapshot();storeGame();sound('end');
 $('result').dataset.outcome=winner?(winner===human?'win':'loss'):'draw';
 $('resultTitle').textContent=winner?(spectating?playerName(winner)+' برد':winner===human?'شما بردید':'شما باختید'):'بازی مساوی شد';
 $('score').textContent=outcome;$('reason').textContent=why;
 all('dialog[open]').forEach(x=>x.close());show('result');
 if(was)mkWorker()
}
function terminal(step){
 if(game.isCheckmate()){const winner=other(game.turn());finish(winner,spectating?'کیش‌ومات · '+colorFa(winner):winner===human?'کیش‌ومات · شما بردید':'کیش‌ومات · '+playerName(winner)+' برد',step);return true}
 const draw=game.isStalemate()?'پات':game.isThreefoldRepetition()?'تکرار سه‌باره':game.isInsufficientMaterial()?'کمبود مهره':game.isDrawByFiftyMoves()?'قانون پنجاه حرکت':'';
 if(draw){finish(null,'تساوی · '+draw,step);return true}return false
}
function playMove(uci,cpu=false,byDrag=false){
 if(mode!=='play'||!legalResult(uci))return;
 const c=game.turn(),before={...remaining},latest=atEnd();remaining[c]=timeLeft(c);
 if(remaining[c]<=0)return timeout();
 const m=game.move(uci);moves.push({...m,uci,before,afterClock:remaining[c]});if(latest)view=moves.length;
 turnStart=now();clearChoice();dismiss();arrows=[];
 if(cpu&&drag&&!drag.mark){
   if(game.get(drag.sq)?.color!==human)cleanDrag();
   else if(selected===drag.sq||ghost)select(drag.sq)
 }
 const next=pending;pending=null;
 if(terminal(latest?{...m,release:byDrag||null}:null))return;
 sound(game.isCheck()?'check':m.captured?'take':m.isKingsideCastle()||m.isQueensideCastle()?'castle':'move');
 draw(latest?{...m,release:byDrag||null}:null);snapshot();
 if(cpu&&next){
    const u=next.from+next.to+next.promotion;
    if(legalResult(u)){playMove(u);return}
    toast('پیش‌حرکت دیگر مجاز نیست')
 }
 if(spectating)schedule();else think()
}
function reset(preserve=false){
 clearDuel();
 Studio.reset();
 if(mode!=='setup')$('takeback').checked=false;
 allowUndo=false;
 pauseReplay();rootFen=init.fen();lockedPly=0;reviewInfo=null;gameMinutes=pref.minutes;retries=0;
 cleanDrag();dismiss();arrows=[];pending=null;clearChoice();token++;clearTimeout(watchdog);
 const was=thinking;thinking=false;
 mode='setup';outcome='*';why='';game=new Chess();view=0;moves=[];turnStart=0;
 human=pref.side==='b'?'b':'w';reverse=!pref.duel&&human==='b';
 remaining={w:pref.minutes*60000,b:pref.minutes*60000};
 if(!preserve)writeLocal('game',null);
 if(was)mkWorker();else worker?.postMessage({newGame:true});
 controls();draw()
}
function start(forceWhite=false,style=pref.style,undoEnabled=$('takeback').checked){
 if(!readied||mode!=='setup'||$('styles').open)return;
 wakeSound();
 human=forceWhite?'w':pref.side==='r'?(crypto.getRandomValues(new Uint8Array(1))[0]%2?'b':'w'):pref.side;
 spectating=!!pref.duel;if(spectating)human='spectator';
 allowUndo=!spectating&&undoEnabled===true;reverse=human==='b';mode='play';gameStyle=style;gameId=crypto.randomUUID?.()||Date.now().toString(36);gameDate=new Date().toLocaleDateString('sv-SE').replaceAll('-','.');
 turnStart=now();sound('start');draw();snapshot();think()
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
 if(b.turn()!==human){
   let fields=b.fen().split(' ');fields[1]=human;fields[3]='-';
   try{b=new Chess(fields.join(' '),{skipValidation:true})}catch{return []}
 }
 try{return [...new Set(b.moves({square:sq,verbose:true}).map(m=>m.to))]}catch{return []}
}
function select(sq){selected=sq;legal=destinations(sq);marks()}
function tryMove(from,to,t='',byDrag=false){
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
function tap(sq){if(spectating||(pref.duel&&mode==='setup'))return;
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
 const canMove=!spectating&&!(mode==='setup'&&pref.duel)&&!mark&&atEnd()&&mode!=='end'&&pc?.color===human&&(game.turn()===human||pref.premoves);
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
 updateDuel();
 document.documentElement.dataset.board=pref.boardTone;
 for(const elm of all('[name=boardTone]'))elm.checked=elm.value===pref.boardTone;
 document.documentElement.toggleAttribute('data-bright',pref.light);
 document.querySelector('[name="theme-color"]').content=pref.light?'#faf9f7':'#0d1729';
 $('theme').innerHTML=icon(pref.light?'moon':'sun');$('theme').setAttribute('aria-pressed',String(pref.light));
 $('audio').innerHTML=icon(pref.audio?'sound':'mute');$('audio').setAttribute('aria-pressed',String(pref.audio));
 $('runtime').value=pref.mode;$('styleMark').innerHTML=styleGlyph(pref.style);
 $('pickStyle').querySelector('strong').textContent=styles[pref.style][0];
 $('pickStyle').setAttribute('aria-label','شخصیت، '+styles[pref.style][0]+'، تغییر شخصیت');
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
bind('engineState',()=>{if(!readied){retries=0;mkWorker()}});
bind('audio',()=>{pref.audio=!pref.audio;savePrefs();controls();wakeSound();sound()});
bind('theme',()=>{pref.light=!pref.light;savePrefs();controls()});
function styleGlyph(id){return face(id)}
bind('solo',()=>{pref.duel=false;savePrefs();reset()});
bind('duel',()=>{pref.duel=true;savePrefs();reset()});
bind('chooseW',()=>showStyles('w'));bind('chooseB',()=>showStyles('b'));
bind('swapPair',()=>{[pref.w,pref.b]=[pref.b,pref.w];savePrefs();controls();draw()});
bind('paceGame',()=>{pref.pace=(pref.pace+1)%3;savePrefs();refreshStatus()});
bind('duelNew',()=>ask('restart'));
bind('holdGame',()=>{
 if(mode!=='play'||!spectating)return;
 if(!paused){
  remaining[game.turn()]=timeLeft(game.turn());paused=true;turnStart=0;
  clearTimeout(delayTimer);delayTimer=0;clearTimeout(watchdog);token++;thinking=false;
 }else{
  paused=false;view=moves.length;turnStart=now();think()
 }
 draw();snapshot()
});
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
function showStyles(which='style'){
 choice=which;
 $('stylesHint').textContent=choice==='style'?'حریف خود را برای این بازی انتخاب کنید.':'برای مهره‌های '+colorFa(choice)+' یک بازیکن انتخاب کنید.';
 $('styleTitle').textContent=choice==='style'?'انتخاب شخصیت':'انتخاب بازیکن · '+colorFa(choice);
 measureViewport();
 if(mode!=='setup')return;
 const list=$('styleOptions');list.replaceChildren();
 for(const [id,[fa,desc]] of Object.entries(styles)){
   
   const btn=document.createElement('button');btn.dataset.style=id;btn.setAttribute('aria-pressed',String(id===pref[choice]));
   btn.innerHTML=face(id)+'<div><strong>'+fa+'</strong><small>'+desc+'</small></div><span class="choice">'+(id===pref[choice]?icon('check'):'')+'</span>';
   btn.onclick=()=>{if(mode!=='setup')return;
    if(choice!=='style'&&pref[other(choice)]===id)pref[other(choice)]=pref[choice];
    pref[choice]=id;savePrefs();controls();draw();closeStyles()};
   list.append(btn)
 }
 show('styles');$('styleTitle').focus({preventScroll:true});list.scrollTop=0;sheet.scrollTop=0;
 const current=list.querySelector('[aria-pressed="true"]');
 if(current && current.offsetTop+current.offsetHeight>list.clientHeight+list.offsetTop)current.scrollIntoView({block:'nearest',behavior:'instant'})
}
let swipe;
function closeStyles(){
 if(!sheet.open)return;
 swipe=null;sheet.style.transform='';sheet.close();
 $(choice==='style'?'pickStyle':'choose'+choice.toUpperCase()).focus({preventScroll:true})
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
bind('pickStyle',()=>showStyles());
for(const radio of all('[name=boardTone]'))radio.onchange=()=>{
 if(radio.checked){pref.boardTone=radio.value;controls();savePrefs()}
};
bind('settings',()=>show('prefs'));bind('about',()=>show('credits'));
bind('start',()=>start());bind('again',()=>{const min=gameMinutes,style=gameStyle,undoAgain=allowUndo;$('result').close();reset();gameMinutes=min;gameStyle=style;remaining={w:min*60000,b:min*60000};start(false,style,undoAgain)});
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
function ask(s){intent=s;$('question').textContent=s==='resign'?'می‌خواهی این بازی را واگذار کنی؟':'بازی فعلی خاتمه پیدا کند؟';$('accept').textContent=s==='resign'?'تسلیم':'بازی جدید';show('ask')}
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
 if(document.querySelector('dialog[open]'))return;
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
 g.header('Event','pymn Offline','Site','Local','Date',gameDate||'????.??.??','Round','1','White',engineName('w'),'Black',engineName('b'),'TimeControl',String(gameMinutes*60),'Result',outcome,'PymnCharacter',spectating?pref.w+' vs '+pref.b:gameStyle,'PymnTakeback',allowUndo?'on':'off','PlyCount',String(moves.length),'Termination',outcome==='*'?'unterminated':why.includes('زمان')?'time forfeit':'normal');
 let n=g.pgn().split(/\r?\n/).filter(t=>t.startsWith('[')).join('\n')+'\n\n';
 moves.forEach((m,i)=>{
   const rest=m.afterClock??(moves[i+1]?.before||remaining)[m.color],ms=Math.max(0,Math.floor(rest)),s=Math.floor(ms/1000);
   if(i>0&&i%6===0)n+='\n';
   const nr=first+Math.floor((i+(blackFirst?1:0))/2);
   n+=(m.color==='w'?nr+'. ':i===0?nr+'... ':'')+m.san+' ';
   if(m.afterClock!==null)n+='{[%clk 0:'+String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0')+']} '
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
function addEntry(item){return PymnLibrary.archive(item)}
function saveEntry(){
 const left={w:timeLeft('w'),b:timeLeft('b')};
 return addEntry({names:{w:playerName('w'),b:playerName('b')},style:gameStyle,id:gameId,when:Date.now(),side:human,score:outcome,reason:why||'ناتمام',plies:moves.length,minutes:gameMinutes,pgn:makePgn(),left})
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
 const side=entry.side||(/^pymn\b/i.test(tag.White)?'b':'w');
 const score=entry.score||tag.Result||'*';
 const finishNote=({'Won on time':'اتمام زمان','Mate':'کیش‌ومات','Draw by threefold repetition':'تکرار سه‌باره'})[tag.Termination];
 const label=entry.reason||(finishNote?formatResult(score)+' · '+finishNote:formatResult(score));
 const style=validStyle(entry.style)?entry.style:validStyle(tag.PymnCharacter)?tag.PymnCharacter:validStyle(tag.PymnStyle)?tag.PymnStyle:pref.style;
 const local=original&&[tag.White,tag.Black].includes('Player');
 const names=local?null:{w:tag.White&&tag.White!=='?'?tag.White:'سفید',b:tag.Black&&tag.Black!=='?'?tag.Black:'سیاه'};
 return {source,g,tag,hist,root,min,left,side,score,label,style,names}
}
function playerName(c){return reviewInfo?.names?.[c]||(c===human&&!(mode==='setup'&&pref.duel)?'شما':styles[character(c)][0])}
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
   reset(true);
   mode='end';game=g;rootFen=root;moves=hist;view=moves.length;human=side;reverse=side==='b';
   reviewInfo={source:entry.pgn,names,hasClocks:hist.some(m=>m.afterClock!=null)||(!hist.length&&!!entry.left)};gameId=id;gameDate=tag.Date||'????.??.??';
   gameMinutes=min;gameStyle=style;remaining=left;outcome=score;why=label;
   draw();snapshot();window.scrollTo(0,0);
   if(!PymnLibrary.find(id))addEntry({style,id,when:entry.when||when,side,score,reason:label,plies:hist.length,minutes:min,pgn:entry.pgn,left,names});
   Studio.attach(openStudy)
 };
 if(mode==='play'){
   stagedLoad=apply;intent='load';
   $('question').textContent='بازی جاری به‌عنوان ناتمام ذخیره شود و بازی انتخابی باز شود؟';
   $('accept').textContent='ذخیره و باز کردن';show('ask')
 }else apply();
 return true
}
function showLibrary(){
 pauseReplay();
 const list=safeGames(),box=$('archiveList');box.replaceChildren();stagedLoad=null;
 $('loadError').hidden=true;$('pgnBox').hidden=true;$('pastePgn').value='';$('gamePick').hidden=true;
 importedGames=[];
 if(!list.length){const p=document.createElement('p');p.className='emptyShelf';p.textContent='بازی‌های ذخیره‌شده اینجا نمایش داده می‌شوند.';box.append(p)}
 for(const g of list){
  const card=document.createElement('article');
  card.innerHTML='<button class="openGame"><span class="gameMini">'+icon('board')+'</span><span class="gameData"><strong></strong><small></small></span><bdi dir="ltr"></bdi>'+icon('prev')+'</button><div class="exports"><button>'+icon('down')+'دانلود PGN</button><button>'+icon('copy')+'کپی PGN</button><button class="readGame">باز کردن</button></div>';
  const when=Number.isFinite(g.when)?new Date(g.when).toLocaleString('fa-IR',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}):'';
  card.querySelector('strong').textContent=g.names?g.names.w+' – '+g.names.b:g.reason||formatResult(g.score);
  card.querySelector('bdi').textContent=g.score==='*'?'…':g.score==='1/2-1/2'?'½–½':g.score;
  card.querySelector('small').textContent=[when,g.side==='spectator'?'مسابقهٔ تماشایی':validStyle(g.style)?styles[g.style][0]:'بایگانی',g.minutes+' دقیقه',g.side==='spectator'?'':colorFa(g.side),Math.ceil(g.plies/2)+' حرکت'].filter(Boolean).join(' · ');
  const [toggle,a,b,open]=card.querySelectorAll('button');
  toggle.onclick=open.onclick=()=>loadEntry(g);
  if(g.report?.count){
    const report=document.createElement('button');report.className='savedReport';
    report.innerHTML=icon('analyse')+(g.report.complete?'نمایش آنالیز':'ادامهٔ آنالیز')+'<small dir="ltr">'+Number(g.report.count)+' / '+Number(g.report.total)+'</small>';
    report.onclick=()=>loadEntry(g,false,true);card.append(report)
  }
  a.onclick=()=>download(g.pgn,g.id);b.onclick=()=>clip(g.pgn,b);box.append(card)
 }
 show('library');$('library').scrollTop=0;box.scrollTop=0
}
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
 $('gamePick').hidden=false;$('pgnBox').hidden=true;
}
bind('archive',showLibrary);
bind('pickPgn',()=>$('filePgn').click());
bind('showPaste',()=>{$('pgnBox').hidden=!$('pgnBox').hidden;$('gamePick').hidden=true;$('loadError').hidden=true;if(!$('pgnBox').hidden)$('pastePgn').focus()});
bind('parsePgn',()=>handleSource($('pastePgn').value));
bind('loadChosen',()=>loadEntry({pgn:importedGames[+$('pgnIndex').value]},true));
$('filePgn').onchange=async e=>{
 const f=e.target.files?.[0];e.target.value='';if(!f)return;
 try{if(f.size>5000000)throw Error('size');const text=await f.text();if($('library').open)handleSource(text)}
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
 $('branchColor').value=spectating?'w':human;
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
 if(spectating)gameStyle=pref[other(color)];
 clearDuel();allowUndo=$('branchUndo').checked;game=copy;moves=moves.slice(0,view);lockedPly=view;human=color;reverse=human==='b';
 if(!keep)gameMinutes=minutes;
 remaining=keep?previous:{w:gameMinutes*60000,b:gameMinutes*60000};
 gameId=crypto.randomUUID?.()||Date.now().toString(36);gameDate=new Date().toLocaleDateString('sv-SE').replaceAll('-','.');
 reviewInfo=null;outcome='*';why='';token++;worker.postMessage({newGame:true});
 mode='play';turnStart=now();draw();snapshot();sound('start');think()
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
if('serviceWorker'in navigator&&location.protocol!=='file:'&&window.isSecureContext){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{document.body.dataset.offline='ready'}).catch(()=>toast('ذخیرهٔ آفلاین انجام نشد'))
}
function restore(){
 const state=readLocal('game');if(!state||!['play','end','review'].includes(state.mode))return false;
 if(state.mode==='review'){
  const result=loadEntry({id:state.gameId,side:state.side,pgn:state.reviewInfo.source,reason:state.why,score:state.score,style:state.gameStyle,minutes:state.gameMinutes,left:state.left});
  if(result){reverse=state.reverse;goto(state.view)}return result
 }
 try{
   allowUndo=state.allowUndo===true;rootFen=state.rootFen||init.fen();lockedPly=state.lockedPly||0;game=new Chess(rootFen);moves=[];
   for(let i=0;i<state.moves.length;i++){const uci=state.moves[i];const m=game.move(uci);moves.push({...m,uci,before:state.times[i],afterClock:state.clocks?state.clocks[i]:(state.times[i+1]||state.left)[m.color]})}
   spectating=!!state.spectating&&validStyle(state.duelWhite)&&validStyle(state.duelBlack)&&state.duelWhite!==state.duelBlack;
   if(spectating){pref.w=state.duelWhite;pref.b=state.duelBlack;pref.duel=true;paused=state.mode==='play'}
   human=state.human;view=moves.length;outcome=state.outcome;why=state.why;mode=state.mode;
   remaining=state.left;reverse=state.reverse;gameDate=state.date;gameId=state.gameId||String(state.when);gameStyle=validStyle(state.gameStyle)?state.gameStyle:pref.style;
   if([1,3,5,10].includes(state.minutes))gameMinutes=state.minutes;
   if(mode==='play'&&!paused){remaining[game.turn()]=Math.max(0,remaining[game.turn()]-Math.max(0,Date.now()-state.when));turnStart=now()}
   controls();draw();return true
 }catch{return false}
}
async function boot(){
 Studio.init();
 const initial=await PymnLibrary.open();
 pref=defaults(initial.prefs);
 $('takeback').checked=false;controls();
 if(!restore())reset();
 else if(mode==='end'&&!reviewInfo)Studio.attach();
 $('bootCover').remove();$('layout').inert=false;document.querySelector('header').inert=false;
 mkWorker();setInterval(tick,67)
}
$('layout').inert=true;document.querySelector('header').inert=true;
boot().catch(()=>{$('bootCover')?.remove();$('layout').inert=false;document.querySelector('header').inert=false;reset(true);mkWorker();setInterval(tick,67);toast('بازی بازیابی نشد. نسخهٔ ذخیره‌شده را از بایگانی باز کن.')});
window.addEventListener('pagehide',()=>{snapshot();Studio.checkpoint()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseReplay();Studio.checkpoint()}tick();snapshot()});


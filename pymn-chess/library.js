// developed by peymaan abedinpour peymaanabedinpour.ir
// Copyright (c) 2026 Peymaan Abedinpour. All rights reserved. Proprietary PYMN code.
'use strict';
const Openings=(()=>{
 const families={"Sicilian Defense":"دفاع سیسیلی","Ruy Lopez":"روی لوپز","French Defense":"دفاع فرانسوی","Queen's Gambit Declined":"گامبی وزیر ردشده","Italian Game":"بازی ایتالیایی","English Opening":"گشایش انگلیسی","King's Gambit Accepted":"گامبی شاه پذیرفته‌شده","King's Indian Defense":"دفاع هندی شاه","Caro-Kann Defense":"دفاع کاروکان","Nimzo-Indian Defense":"دفاع نیمزوهندی","Queen's Pawn Game":"بازی پیادهٔ وزیر","Semi-Slav Defense":"دفاع نیمه‌اسلاو","Dutch Defense":"دفاع هلندی","Benoni Defense":"دفاع بنونی","Queen's Gambit Accepted":"گامبی وزیر پذیرفته‌شده","Grünfeld Defense":"دفاع گرونفلد","Queen's Indian Defense":"دفاع هندی وزیر","Alekhine Defense":"دفاع آلخین","Indian Defense":"دفاع هندی","King's Gambit Declined":"گامبی شاه ردشده","Scotch Game":"بازی اسکاتلندی","Slav Defense":"دفاع اسلاو","Petrov's Defense":"دفاع پتروف","Four Knights Game":"بازی چهار اسب","Zukertort Opening":"گشایش زوکرتورت","Scandinavian Defense":"دفاع اسکاندیناوی","Philidor Defense":"دفاع فیلیدور","Réti Opening":"گشایش رتی","Nimzowitsch Defense":"دفاع نیمزوویچ","Bishop's Opening":"گشایش فیل","Vienna Game":"بازی وینی","Modern Defense":"دفاع مدرن","King's Pawn Game":"بازی پیادهٔ شاه","Van Geet Opening":"گشایش وان‌خیت","Pterodactyl Defense":"دفاع پتروداکتیل","Catalan Opening":"گشایش کاتالان","Bird Opening":"گشایش برد","Pirc Defense":"دفاع پیرتس","Tarrasch Defense":"دفاع تاراش","Polish Opening":"گشایش لهستانی","Neo-Grünfeld Defense":"دفاع نئوگرونفلد","Blackmar-Diemer Gambit Accepted":"گامبی بلکمار–دیمر پذیرفته‌شده","Bogo-Indian Defense":"دفاع بوگوهندی","Grob Opening":"گشایش گروب","Hungarian Opening":"گشایش مجارستانی","King's Indian Attack":"حملهٔ هندی شاه","Nimzo-Larsen Attack":"حملهٔ نیمزو–لارسن","Center Game":"بازی مرکز","Blackmar-Diemer Gambit":"گامبی بلکمار–دیمر","Latvian Gambit":"گامبی لتونی","Ponziani Opening":"گشایش پونزیانی","Vienna Gambit, with Max Lange Defense":"گامبی وین با دفاع ماکس لانگه","Old Indian Defense":"دفاع هندی قدیم","Queen's Indian Defense, with e3":"دفاع هندی وزیر با e3","Rat Defense":"دفاع رت","Trompowsky Attack":"حملهٔ ترومپوفسکی","Benko Gambit Accepted":"گامبی بنکو پذیرفته‌شده","Kádas Opening":"گشایش کاداش","Englund Gambit":"گامبی انگلوند","Latvian Gambit Accepted":"گامبی لتونی پذیرفته‌شده","Blackmar-Diemer Gambit Declined":"گامبی بلکمار–دیمر ردشده","Benko Gambit":"گامبی بنکو","Owen Defense":"دفاع اوون","Richter-Veresov Attack":"حملهٔ ریشتر–ورسوف","Ware Opening":"گشایش وِر","English Defense":"دفاع انگلیسی","Englund Gambit Declined":"گامبی انگلوند ردشده","Barnes Opening":"گشایش بارنز","Torre Attack":"حملهٔ توره","Benko Gambit Declined":"گامبی بنکو ردشده","Lion Defense":"دفاع شیر","Danish Gambit Accepted":"گامبی دانمارکی پذیرفته‌شده","Three Knights Opening":"گشایش سه اسب","Rubinstein Opening":"گشایش روبینشتاین","Van't Kruijs Opening":"گشایش وان‌کرویس","King's Indian Attack, with Bf5":"حملهٔ هندی شاه با Bf5","Borg Defense":"دفاع بورگ","Mieses Opening":"گشایش میزس","Sodium Attack":"حملهٔ سدیم","Mikenas Defense":"دفاع میکناس","London System":"سیستم لندن","St. George Defense":"دفاع سنت جورج","Elephant Gambit":"گامبی فیل","Amar Opening":"گشایش آمار","Colle System":"سیستم کوله","London System, with Be2":"سیستم لندن با Be2","King's Pawn Opening":"گشایش پیادهٔ شاه","Portuguese Opening":"گشایش پرتغالی","King's Knight Opening":"گشایش اسب شاه","Rapport-Jobava System":"سیستم راپورت–جوباوا","Blumenfeld Countergambit":"ضدگامبی بلومنفلد","Anderssen's Opening":"گشایش آندرسن","Clemenz Opening":"گشایش کلمنز","Formation":"آرایش","Polish Opening, with d5":"گشایش لهستانی با d5","Zukertort Defense":"دفاع زوکرتورت","King's Indian Attack, with e6":"حملهٔ هندی شاه با e6","English Orangutan":"اورانگوتان انگلیسی","Horwitz Defense":"دفاع هورویتس","Kangaroo Defense":"دفاع کانگورو","Polish Defense":"دفاع لهستانی","Slav Indian":"هندی اسلاو","Amazon Attack":"حملهٔ آمازون","Marienbad System":"سیستم مارین‌باد","Pseudo Queen's Indian Defense":"شبه‌دفاع هندی وزیر","Mexican Defense":"دفاع مکزیکی","Carr Defense":"دفاع کار","Goldsmith Defense":"دفاع گلداسمیت","Hippopotamus Defense":"دفاع اسب آبی","Ware Defense":"دفاع وِر","Amsterdam Attack":"حملهٔ آمستردام","Creepy Crawly Formation":"آرایش کریپی کرالی","Global Opening":"گشایش جهانی","Lasker Simul Special":"سیمولتانهٔ لاسکر","Saragossa Opening":"گشایش ساراگوسا","Valencia Opening":"گشایش والنسیا","Australian Defense":"دفاع استرالیایی","Montevideo Defense":"دفاع مونته‌ویدئو","Zaire Defense":"دفاع زئیر","Robatsch Defense":"دفاع روباتش","Wade Defense":"دفاع وِید","Basque Opening":"گشایش باسک","Canard Opening":"گشایش کانار","Paleface Attack":"حملهٔ پیل‌فیس","Döry Defense":"دفاع دوری","Yusupov-Rubinstein System":"سیستم یوسوپوف–روبینشتاین","East Indian Defense":"دفاع هندی شرقی","London System, with Bd3":"سیستم لندن با Bd3","Queen's Indian Accelerated":"هندی وزیر شتاب‌گرفته","Vulture Defense":"دفاع کرکس","Barnes Defense":"دفاع بارنز","Duras Gambit":"گامبی دوراس","Fried Fox Defense":"دفاع فرید فاکس","Lemming Defense":"دفاع لمینگ","Czech Defense":"دفاع چکی","Bongcloud Attack":"حملهٔ بونگ‌کلاد","Center Game Accepted":"بازی مرکز پذیرفته‌شده","Danish Gambit":"گامبی دانمارکی","Danish Gambit Declined":"گامبی دانمارکی ردشده","King's Gambit":"گامبی شاه","Gunderam Defense":"دفاع گوندرام","Dresden Opening":"گشایش درسدن","Irish Gambit":"گامبی ایرلندی","Rapport-Jobava System, with e6":"سیستم راپورت–جوباوا با e6","Queen's Gambit":"گامبی وزیر","Semi-Slav Defense Accepted":"دفاع نیمه‌اسلاو پذیرفته‌شده","Blumenfeld Countergambit Accepted":"ضدگامبی بلومنفلد پذیرفته‌شده","Queen's Indian Defense, with e3, Bb4+ Line":"دفاع هندی وزیر با e3 و کیش فیل","Queen's Pawn, Mengarini Attack":"حملهٔ منگارینی با پیادهٔ وزیر"};
 const branches={
  "Najdorf Variation":"نایدورف","Sveshnikov Variation":"سوشنیکوف","Lasker-Pelikan Variation":"لاسکر–پلیکان",
  "Scheveningen Variation":"شوونینگن","Dragon Variation":"اژدها","Accelerated Dragon":"اژدهای شتاب‌گرفته",
  "Rossolimo Variation":"روسولیمو","Alapin Variation":"آلاپین","Smith-Morra Gambit":"گامبی اسمیت–مورا",
  "Kan Variation":"کان","Taimanov Variation":"تایمانوف","Richter-Rauzer Variation":"ریشتر–راوزر",
  "London System":"سیستم لندن","Accelerated London System":"سیستم لندن شتاب‌گرفته","Jobava London System":"لندن جوباوا",
  "Two Knights Defense":"دفاع دو اسب","Giuoco Piano":"جوکو پیانو","Giuoco Pianissimo":"جوکو پیانیسیمو",
  "Evans Gambit":"گامبی اوانز","Fried Liver Attack":"حملهٔ فرید لیور","Scotch Gambit":"گامبی اسکاتلندی",
  "Exchange Variation":"تعویضی","Advance Variation":"پیشروی","Winawer Variation":"ویناور",
  "Classical Variation":"کلاسیک","Tarrasch Variation":"تاراش","Breyer Variation":"بریر",
  "Berlin Defense":"دفاع برلین","Morphy Defense":"دفاع مورفی","Marshall Attack":"حملهٔ مارشال",
  "Symmetrical Variation":"متقارن","Anglo-Indian Defense":"دفاع انگلیسی–هندی","King's English Variation":"انگلیسی شاه",
  "Agincourt Defense":"دفاع آزینکورت","Reversed Sicilian":"سیسیلی معکوس","Four Knights Variation":"چهار اسب",
  "Closed":"بسته","Open":"باز","Classical":"کلاسیک","Vienna Gambit":"گامبی وین"
 };
 const pos=fen=>String(fen||'').split(' ',4).join(' ');
 function persian(name){
  const [head,sub]=name.split(': '),main=Object.hasOwn(families,head)?families[head]:head;
  if(!sub)return main;
  const parts=sub.split(', ');let branch=Object.hasOwn(branches,parts[0])?branches[parts[0]]:'';
  if(head==='Sicilian Defense'&&sub.includes('Sveshnikov')&&!sub.includes('Anti-'))branch='سوشنیکوف';
  if(head==="Queen's Pawn Game"&&sub.includes('London System'))return branch||'سیستم لندن';
  return main+(branch?' · '+branch:'')
 }
 function identify(root,history,tags={}){
  // The fourth field is present only for a legal en passant capture (chess.js).
  // Keep the deepest actual book position even when a move is repeated later.
  let best=null;
  const initial=pos(root)===pos(init.fen());
  for(let i=0;i<=Math.min(history.length,50);i++){
   const k=pos(i===0?root:history[i-1].after);
   const row=PymnECO[k];if(!Array.isArray(row))continue;
   const [eco,depth,name]=row;
   if(best&&best.depth>=depth)continue;
   best={eco,name,fa:persian(name),depth,ply:i,origin:'local'}
  }
  if(best)return best;
  const header=typeof tags.Opening==='string'&&tags.Opening!=='?'?tags.Opening.trim().slice(0,155):'';
  const eco=/^[A-E]\d\d$/.test(tags.ECO||'')?tags.ECO:'';
  if(header){
   const opt=typeof tags.Variation==='string'&&tags.Variation!=='?'?tags.Variation.trim().slice(0,115):'';
   const name=header+(opt&&!header.includes(opt)?': '+opt:'');
   return {eco,name,fa:persian(name),origin:'pgn'}
  }
  return {eco,name:'',fa:initial?(history.length?'گشایش ناشناخته':'بدون حرکت'):'شروع از موقعیت دلخواه',origin:'none'}
 }
 function study(){
  const o=identify(rootFen,moves,game.getHeaders());
  $('openingDetails').open=false;
  $('openingName').textContent=o.fa;
  $('openingCode').textContent=o.eco;$('openingCode').hidden=!o.eco;
  $('openingOriginal').textContent=o.name;
  $('openingText').textContent=o.origin==='pgn'?'نام ثبت‌شده در PGN':o.origin==='local'?'شناسایی از روی موقعیت مهره‌ها':'برای این موقعیت نام ثبت‌شده‌ای پیدا نشد.';
  const btn=$('openingJump');btn.hidden=!Number.isInteger(o.ply);
  if(!btn.hidden){
   const m=moves[o.ply-1];
   btn.textContent=m?'دیدن موقعیت پس از '+m.san:'دیدن موقعیت آغازین';
   btn.onclick=()=>{$('openingDetails').open=false;goto(o.ply)}
  }
  $('openingDetails').title=o.name||o.fa
 }
 return {study,identify}
})();
const GamesPage=(()=>{
 const node=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text!=null)e.textContent=text;return e};
 const num=n=>Number(n).toLocaleString('fa-IR',{useGrouping:false});
 const modes=['all','reviewed','unfinished'];
 const version=1;
 let pageSize=12,filter='all',count=0,list=[],previousY=0,anchor=null,frame=0,generation=0,title='';
 const open=()=>!document.getElementById('library').hidden;
 // History calculations read only the PGN headers. Replaying entire games belongs to the visible previews.
 const metaCache=new WeakMap(),paces=['any','bullet','blitz','rapid','other'];
 const paceFa={any:'همه',bullet:'بولت',blitz:'بلیتز',rapid:'رپید',other:'سایر'};
 const resultFa={win:'برد',draw:'مساوی',loss:'باخت'};
 let pace='any',result='any';
 function clockGroup(value,localMinutes){
  let seconds;
  const clock=/^(\d+)(?:\+(\d+))?$/.exec(String(value||'').trim());
  if(clock)seconds=Number(clock[1])+40*Number(clock[2]||0);
  else if(!value&&Number.isFinite(localMinutes))seconds=localMinutes*60;
  if(!(seconds>0)||seconds>=1500)return 'other';
  return seconds<180?'bullet':seconds<480?'blitz':'rapid'
 }
 function gameMeta(g){
  if(metaCache.has(g))return metaCache.get(g);
  const tags=Object.create(null),data=g.card||{};
  const start=String(g.pgn||'').replace(/^\uFEFF/,'').trimStart().slice(0,24000);
  for(const line of start.split(/\r?\n/)){
   if(!line.trim())continue;
   if(!line.trimStart().startsWith('['))break;
   const m=/^\s*\[(White|Black|WhiteType|BlackType|PymnUserSide|Result|PymnStyle|PymnCharacter|TimeControl|Event)\s+"((?:\\.|[^"\\])*)"\s*\]/i.exec(line);
   if(m)tags[m[1].toLowerCase()]=m[2].trim()
  }
  const label={w:tags.white||data.w||g.names?.w||'',b:tags.black||data.b||g.names?.b||''};
  const isPymn=c=>/^pymn\b/i.test(label[c]);
  const isEngine=c=>isPymn(c)||/^(?:program|engine|computer|bot)$/i.test(tags[c==='w'?'whitetype':'blacktype']||'')||/^(?:stockfish|patricia|lc0|komodo|berserk|ethereal|dragon by komodo|leela chess zero|houdini)(?:\s|$)/i.test(label[c]);
  // A viewing orientation chosen for a third-party PGN alone is not a player identity.
  let user=g.userSide==='b'||g.userSide==='w'?g.userSide:'';
  if(!user){
   for(const c of ['w','b']){
    if(isPymn(other(c))&&/^player$/i.test(label[c]))user=c
   }
   if(!user&&!g.names&&(g.side==='b'||g.side==='w')&&!label.w&&!label.b&&Number.isFinite(g.minutes))user=g.side
  }
  const explicit=g.rated?.w==='me'?'w':g.rated?.b==='me'?'b':/^[wb]$/.test(tags.pymnuserside||'')?tags.pymnuserside:'';
  if(explicit)user=explicit;
  if(g.rated&&!['me'].includes(g.rated.w)&&g.rated.b!=='me'||parsePair({PymnCharacter:tags.pymncharacter})||isEngine('w')&&isEngine('b'))user='';
  const local=user&&(isPymn(other(user))||!label[other(user)]);
  const matchup=parsePair({PymnCharacter:tags.pymncharacter});
  const recorded=matchup?'':tags.pymnstyle||tags.pymncharacter||data.style||(!g.importedGame&&(local||g.userSide)&&g.style);
  const style=[...Object.keys(styles),...grandmasters].find(k=>k.toLowerCase()===String(recorded||'').toLowerCase())||'';
  const score=g.score||tags.result||data.result||'*';
  const winner=score==='1-0'?'w':score==='0-1'?'b':'';
  const ended=!!winner||score==='1/2-1/2';
  const outcome=!ended?'unfinished':!user?'neutral':!winner?'draw':winner===user?'win':'loss';
  const speed=clockGroup(tags.timecontrol||data.time,local?g.minutes:null);
  const engines={w:isEngine('w')||(local&&user==='b'),b:isEngine('b')||(local&&user==='w')};
  const metadata={matchup,outcome,speed,user,score,style,engines,local:!!local};
  metaCache.set(g,metadata);return metadata
 }
 let scope='mine';
 function bucket(g){
  const m=gameMeta(g);
  if(m.matchup||m.engines.w&&m.engines.b||g.rated&&g.rated.w!=='me'&&g.rated.b!=='me')return 'watch';
  return m.user?'mine':'file'
 }
 function mapResults(entries){
   const pane=$('resultMap'),root=$('resultCells');root.replaceChildren();
   pane.hidden=scope!=='mine'||!entries.length;
   if(pane.hidden)return;
   const types={win:'won',draw:'split',loss:'lost',unfinished:'live'},texts={win:'برد',draw:'مساوی',loss:'باخت',unfinished:'ناتمام'};
   const fragment=document.createDocumentFragment();
   $('unfinishedKey').hidden=!entries.some(g=>gameMeta(g).outcome==='unfinished');
   for(const [i,g] of entries.entries()){
    const meta=gameMeta(g),which=meta.outcome,cell=node('button','mapGame '+types[which]);
    const date=Number.isFinite(g.when)?new Date(g.when).toLocaleDateString('fa-IR',{month:'short',day:'numeric'}):'';
    const opp=meta.style?seatName(meta.style):g.card?.[other(meta.user)]||'';
    cell.type='button';cell.dataset.result=which;cell.dataset.game=g.id;
    cell.title=[num(entries.length-i),texts[which],opp,date].filter(Boolean).join(' · ');
    cell.setAttribute('aria-label',cell.title);
    cell.onfocus=cell.onmouseenter=()=>{$('mapHint').textContent=cell.title};
    cell.onblur=cell.onmouseleave=()=>{$('mapHint').textContent='برای باز کردن بازی روی مربع بزن'};
    cell.onclick=()=>g.resume?Club.continueMatch(g):loadEntry(g);
    fragment.append(cell)
   }
   root.append(fragment);root.scrollTop=0
 }
 function historyStats(games){
  const groups={any:games.length,bullet:0,blitz:0,rapid:0,other:0},current=[];
  for(const g of games){
   const {speed}=gameMeta(g);groups[speed]++;
   if(pace==='any'||pace===speed)current.push(g)
  }
  for(const k of paces){
   const button=$('paceFilters').querySelector('[data-pace="'+k+'"]');
   button.hidden=k==='other'&&!groups.other;
   button.setAttribute('aria-pressed',String(k===pace));
   button.querySelector('strong').textContent=num(groups[k]);
   button.setAttribute('aria-label',paceFa[k]+'، '+num(groups[k])+' بازی')
  }
  $('paceFilters').classList.toggle('withOther',!!groups.other);
  let duels=0;const totals={win:0,loss:0,draw:0,unfinished:0,neutral:0};
  for(const g of current){
    const m=gameMeta(g);
    if(m.matchup&&m.outcome==='neutral')duels++;
    else totals[m.outcome]++
  }
  const n=totals.win+totals.draw+totals.loss;
  const selected=Object.hasOwn(resultFa,result);
  const baseList=selected?current.filter(g=>gameMeta(g).outcome===result):current;
  const rate=n?100*totals.win/n:0;
  $('rateNumber').textContent=n?num(Number(rate.toFixed(1)))+'٪':'—';
  $('rateNumber').setAttribute('aria-label',n?'درصد برد '+num(Number(rate.toFixed(1)))+' درصد':'بدون نتیجه');
  $('resultCaption').textContent=n?'از '+num(n)+' بازی تمام‌شدهٔ شما':'هنوز نتیجه‌ای برای شما ثبت نشده';
  $('historySummary').hidden=!games.length;
  $('resultBar').classList.toggle('noResults',!n);
  for(const k of Object.keys(resultFa)){
   const cnt=totals[k],button=$('resultFilters').querySelector('[data-result="'+k+'"]');
   button.setAttribute('aria-pressed',String(k===result));button.disabled=cnt===0;
   button.setAttribute('aria-label',resultFa[k]+'، '+num(cnt)+' بازی');
   button.querySelector('strong').textContent=num(cnt);
   const bar=$('resultBar').querySelector('[data-result="'+k+'"]');
   bar.style.flexGrow=String(cnt);bar.hidden=!cnt
  }
  const info=[];
  if(duels)info.push(num(duels)+' مسابقهٔ تماشایی');
  if(totals.neutral)info.push(num(totals.neutral)+' بازی با بازیکن نامشخص');
  if(totals.unfinished)info.push(num(totals.unfinished)+' ناتمام');
  $('resultNote').hidden=!info.length;
  $('resultNote').textContent=info.length?'خارج از آمار نتایج شما  ·  '+info.join('  ·  '):'';
  $('shelfCount').textContent=num(games.length);
  $('resetHistory').hidden=pace==='any'&&!selected;
  $('resetHistory').textContent=[pace!=='any'?paceFa[pace]:'',selected?resultFa[result]:''].filter(Boolean).join(' · ')+'  ×';
  return baseList
 }
 function setupStats(){
  for(const b of $('paceFilters').querySelectorAll('button'))b.onclick=()=>{
   pace=pace===b.dataset.pace?'any':b.dataset.pace;result='any';setFilter('all',false)
  };
  for(const b of $('resultFilters').querySelectorAll('button'))b.onclick=()=>{
   result=result===b.dataset.result?'any':b.dataset.result;setFilter('all',false)
  };
  $('resetHistory').onclick=()=>{pace='any';result='any';setFilter('all',false)};
  $('headerHistory').onclick=()=>open()?leave():enter()
 }
 function decoratePlayers(card,g,meta){
  for(const side of ['w','b']){
   const el=card.querySelector('.name-'+side);
   if(!meta.engines[side])continue;
   const stamp=node('span','engineChip');
   stamp.innerHTML=icon('cpu');
   stamp.append('موتور');stamp.title='بازیکن کامپیوتری';
   el.querySelector('.points').before(stamp);
  }
  if(meta.matchup){
   const label=node('span','styleChip duelChip');
   for(const c of ['w','b'])if(isGM(meta.matchup[c]))label.insertAdjacentHTML('beforeend',photo(meta.matchup[c]));
   label.append('تماشا');card.querySelector('.gameFlags').append(label)
  }
  if(meta.style){
   const adorn=node('span','styleChip');adorn.dataset.style=meta.style;
   adorn.innerHTML=styleGlyph(meta.style);adorn.append(seatName(meta.style));
   adorn.setAttribute('aria-label','سبک موتور '+seatName(meta.style));
   adorn.title=(profiles[meta.style]||styles[meta.style])[1];card.querySelector('.gameFlags').append(adorn)
  }
  if(meta.speed!=='other'){
   const badge=node('span','speedChip');badge.dataset.speed=meta.speed;
   badge.innerHTML=icon(meta.speed);badge.append(paceFa[meta.speed]);card.querySelector('.gameFlags').prepend(badge)
  }
 }


 function describe(root,hist,g){
  const last=hist[hist.length-1],tags=g.getHeaders(),fen=last?.after||g.fen();
  return {v:version,fen,from:last?.from||'',to:last?.to||'',check:g.isCheck(),plies:hist.length,
    opening:Openings.identify(root,hist,tags),time:tags.TimeControl||'',result:tags.Result||'*',
    w:tags.White?.slice(0,96),b:tags.Black?.slice(0,96),style:tags.PymnStyle}
 }
 function details(entry){
  if(entry.card?.v===version&&entry.card.fen&&entry.card.opening)return entry.card;
  const {root,hist,g}=parseEntry(entry);
  const data=describe(root,hist,g);
  PymnLibrary.preview(entry,data);return data
 }
 function miniature(card,c,side){
  const b=new Chess(c.fen),reverse=side==='b';
  const thumb=card.querySelector('.finalBoard');
  thumb.setAttribute('aria-label','آخرین موقعیت بازی از دید '+colorFa(reverse?'b':'w'));
  const color=b.turn();
  thumb.dataset.fen=c.fen;thumb.dataset.side=reverse?'b':'w';
  const frag=document.createDocumentFragment();
  function mark(sq,kind){
    const x=abc.indexOf(sq[0]),y=8-Number(sq[1]);
    const cell=node('span',kind);cell.dataset.square=sq;
    cell.style.gridColumn=String(reverse?8-x:x+1);cell.style.gridRow=String(reverse?8-y:y+1);frag.append(cell);
    return cell
  }
  for(const sq of [c.from,c.to])if(/^[a-h][1-8]$/.test(sq))mark(sq,'miniHighlight');
  for(const pc of b.board().flat()){
    if(!pc)continue;
    const box=mark(pc.square,'miniPiece'+(c.check&&pc.type==='k'&&pc.color===color?' miniChecked':''));
    box.innerHTML=piece(pc.type,pc.color)
  }
  thumb.replaceChildren(frag)
 }
 function player(g,c,side){
  const identity=gameMeta(g);
  if(identity.matchup)return seatName(identity.matchup[side]);
  if(identity.local)return side===identity.user?(g.author||'شما'):isGM(identity.style)?seatName(identity.style):'PYMN';
  const label=c[side],raw=g.names?.[side]||label;
  if(!raw||raw==='?'||raw==='Player')return g.names?.[side]||(raw==='Player'&&/^pymn\b/i.test(side==='b'?c.w:c.b)?'شما':colorFa(side));
  return /^pymn\b/i.test(raw)?'PYMN':raw
 }
 function timeControl(c,g){
  const m=/^(\d+)(?:\+(\d+))?$/.exec(c.time);
  if(m&&+m[1]>0&&+m[1]%60!==0)return num(+m[1])+(m[2]&&+m[2]?'+'+num(m[2]):'')+' ثانیه';
  if(m&&+m[1]>0)return num(+m[1]/60)+(m[2]&&+m[2]?'+'+num(m[2]):'')+' دقیقه';
  if(gameMeta(g).local&&[1,3,5,10].includes(g.minutes))return num(g.minutes)+' دقیقه';
  return ''
 }
 function cardData(card,g){
  const openGame=card.querySelector('.openGame'),show=card.querySelector('.analysisAction');
  try{
   const c=details(g),o=c.opening;
   miniature(card,c,g.side);
   const score=g.score||c.result,who=score==='1-0'?'w':score==='0-1'?'b':'';
   for(const side of ['w','b']){
    const el=card.querySelector('.name-'+side);
    el.querySelector('bdi').textContent=player(g,c,side);
    el.querySelector('.points').textContent=score==='1/2-1/2'?'½':who?(who===side?'۱':'۰'):'–';
    if(side===who)el.classList.add('victor')
   }
   const meta=gameMeta(g),hasLocal=!!meta.user;
   decoratePlayers(card,g,meta);
   const scoreTag=card.querySelector('.miniResult');
   const outcome=who?(hasLocal?(who===meta.user?'برد':'باخت'):formatResult(score)):score==='1/2-1/2'?'تساوی':'ناتمام';
   scoreTag.textContent=outcome;scoreTag.dataset.kind=who?(hasLocal?(who===meta.user?'win':'loss'):'finished'):'even';

   const clock=timeControl(c,g);
   card.querySelector('.gameFacts').textContent=[clock,num(Math.ceil(c.plies/2))+' حرکت'].filter(Boolean).join(' · ');
   const title=card.querySelector('.gameOpening');title.textContent=o.fa;title.title=o.name||o.fa;
   const code=card.querySelector('.ecoCode');code.textContent=o.eco;code.hidden=!o.eco;
   const name=card.querySelector('.fullLine');name.textContent=o.name;name.hidden=!o.name||o.name===o.fa;
   openGame.setAttribute('aria-label','باز کردن بازی '+player(g,c,'w')+' و '+player(g,c,'b')+'، '+outcome+'، '+o.fa);
   Club.decorate(card,g);
   openGame.onclick=()=>loadEntry(g);show.disabled=!c.plies;show.onclick=()=>loadEntry(g,false,true)
  }catch{
   card.querySelector('.summaryGame').textContent='نمایش این بازی ممکن نشد. فایل PGN را می‌توانی دانلود کنی.';
   card.querySelector('.finalBoard').innerHTML=icon('board');show.disabled=true;openGame.disabled=true
  }
  card.classList.remove('pendingCard')
 }


 function row(g){
  const card=node('article','pendingCard');card.dataset.ref=g.id;
  card.innerHTML='<button type="button" class="openGame" disabled><span class="finalBoard" role="img" dir="ltr"></span><span class="summaryGame">'+
   '<span class="gameTop"><span class="miniResult"></span><time></time></span>'+
   ['w','b'].map(c=>'<span class="playerRow name-'+c+'"><i></i><bdi></bdi><span class="points"></span></span>').join('')+
   '<span class="gameFlags"></span><span class="gameFacts"></span><span class="openingLine"><b class="gameOpening"></b><bdi class="ecoCode" dir="ltr"></bdi></span><bdi class="fullLine" dir="auto"></bdi></span></button>'+
   '<div class="gameTools"><button class="readGame">'+icon('play')+'باز کردن</button><button class="analysisAction" disabled>'+icon('analyse')+'<span></span></button>'+
   '<button class="pgnSave" aria-label="دانلود PGN" title="دانلود PGN">'+icon('down')+'<bdi>PGN</bdi></button><button class="pgnCopy" title="کپی PGN" aria-label="کپی PGN">'+icon('copy')+'</button></div>';
  card.querySelector('time').textContent=Number.isFinite(g.when)?new Date(g.when).toLocaleString('fa-IR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'';
  const open=card.querySelector('.openGame'),a=card.querySelector('.pgnSave'),b=card.querySelector('.pgnCopy'),review=card.querySelector('.analysisAction');
  const has=!!g.report?.count;
  if(has)review.classList.add('savedReport');
  review.querySelector('span').textContent=has?(g.report.complete?'نمایش آنالیز':'ادامهٔ آنالیز'):'آنالیز';
  if(has&&!g.report.complete)review.title=num(g.report.count)+' از '+num(g.report.total)+' حرکت';
  const go=card.querySelector('.readGame');go.onclick=()=>loadEntry(g);
  if(g.resume){go.innerHTML=icon('play')+(Club.eventFor(g.id)?.suspended?'تورنومنت':'ادامه');go.onclick=()=>Club.continueMatch(g)}
  a.onclick=()=>download(g.pgn,g.id);b.onclick=()=>clip(g.pgn,b);
  return {card,render(){open.disabled=false;cardData(card,g);go.disabled=open.disabled}}
 }
 function append(){
  const next=list.slice(count,count+pageSize),rows=next.map(row),step=generation;
  count+=rows.length;
  $('archiveList').append(...rows.map(x=>x.card));
  $('moreGames').hidden=count>=list.length;
  let i=0;
  function batch(){
   if(!open()||step!==generation)return;
   const then=performance.now();
   while(i<rows.length&&performance.now()-then<10)rows[i++].render();
   if(i<rows.length)frame=requestAnimationFrame(batch);
   else $('moreGames').disabled=false
  }
  $('moreGames').disabled=true;frame=requestAnimationFrame(batch)
 }
 function drawList(){
  generation++;cancelAnimationFrame(frame);count=0;
  const pool={mine:[],watch:[],file:[]};
  for(const game of safeGames())pool[bucket(game)].push(game);
  for(const tab of $('archiveScope').querySelectorAll('button')){
   tab.setAttribute('aria-pressed',String(tab.dataset.scope===scope));
   tab.querySelector('b').textContent=num(pool[tab.dataset.scope].length)
  }
  $('library').dataset.scope=scope;
  $('libraryTitle').textContent=scope==='mine'?'بازی‌های من':scope==='watch'?'بازی‌های تماشایی':'بازی‌های واردشده';
  const archive=pool[scope],games=historyStats(archive),reviewed=games.filter(g=>g.report?.complete),unfinished=games.filter(g=>gameMeta(g).outcome==='unfinished');
  for(const [i,a] of [games,reviewed,unfinished].entries()){
    const btn=$('shelfTabs').querySelector('[data-group="'+modes[i]+'"]');
    btn.setAttribute('aria-pressed',String(modes[i]===filter));btn.querySelector('b').textContent=num(a.length)
  }
  list=filter==='reviewed'?reviewed:filter==='unfinished'?unfinished:games;
  mapResults(list);
  $('archiveList').replaceChildren();$('emptyGames').hidden=!!list.length;
  $('emptyGames').querySelector('b').textContent=!games.length?'هنوز بازی‌ای ذخیره نشده':filter==='reviewed'?'آنالیز کاملی ذخیره نشده':'بازی ناتمامی نداری';
  $('emptyGames').querySelector('p').textContent=!games.length?'بعد از بازی، موقعیت آخر آن را اینجا می‌بینی. می‌توانی یک فایل PGN هم باز کنی.':filter==='reviewed'?'از فهرست بازی‌ها روی «آنالیز» بزن.':'بازی‌های ذخیره‌شده قبل از پایان اینجا می‌آیند.';
  $('emptyGames').querySelector('button').textContent=!games.length?'بازگشت به صفحهٔ بازی':'همهٔ بازی‌ها';
  $('emptyGames').querySelector('button').onclick=()=>games.length?setFilter('all'):leave();
  if(archive.length&&!list.length){
    const empty=$('emptyGames');
    empty.querySelector('b').textContent='بازی‌ای با این فیلتر پیدا نشد';
    empty.querySelector('p').textContent='برای دیدن بقیهٔ بازی‌ها، فیلتر را تغییر بده.';
    empty.querySelector('button').textContent='نمایش همه';
    empty.querySelector('button').onclick=()=>{pace='any';result='any';setFilter('all')}
  }
  append()
 }
 function setFilter(next,top=true){filter=next;drawList();if(top)window.scrollTo(0,0)}
 function enter(){
  if(open()||!PymnLibrary.ready)return;

  if(CupPage.open())CupPage.close('shelf');
  const fromPage=location.hash==='#games';
  if(!fromPage)try{window.history.pushState({pymnShelf:true},'','#games')}catch{location.hash='games'}
  pauseReplay();Studio.suspend();KingScene.cancel();cleanDrag();
  previousY=scrollY;anchor=document.activeElement;title=document.title;
  document.title='بازی‌های من | PYMN';
  stagedLoad=null;importedGames=[];
  $('loadError').hidden=true;$('pgnBox').hidden=true;$('pastePgn').value='';$('gamePick').hidden=true;
  $('showPaste').setAttribute('aria-expanded','false');
  $('liveAlert').hidden=mode!=='play';
  document.body.classList.add('showShelf');$('layout').inert=true;$('library').hidden=false;
  const saved=fromPage?window.history.state?.shelfView:null;
  $('headerHistory').setAttribute('aria-expanded','true');
  pace=paces.includes(saved?.pace)?saved.pace:'any';result=Object.hasOwn(resultFa,saved?.result)?saved.result:'any';
  scope=['watch','file'].includes(saved?.scope)?saved.scope:'mine';
  filter=modes.includes(saved?.group)?saved.group:'all';
  pageSize=Math.min(Math.max(12,Number(saved?.size)||0),Math.max(12,safeGames().length));drawList();pageSize=12;
  window.scrollTo(0,0);$('libraryTitle').focus({preventScroll:true});
  if(saved?.y>0)requestAnimationFrame(()=>{if(open())window.scrollTo(0,saved.y)})
 }
 function leave(target='return'){
  if(!open())return;
  generation++;cancelAnimationFrame(frame);
  if(target==='game'&&location.hash==='#games')try{
   window.history.replaceState({...window.history.state,shelfView:{scope,group:filter,size:count,y:scrollY,pace,result}},'',location.href)
  }catch{}
  $('headerHistory').setAttribute('aria-expanded','false');$('library').hidden=true;document.body.classList.remove('showShelf');$('layout').inert=false;
  document.title=title;stagedLoad=null;importedGames=[];
  $('archiveList').replaceChildren();list=[];
  if(location.hash==='#games'&&target!=='history'){
   try{
    if(target==='return'&&window.history.state?.pymnShelf)window.history.back();
    else window.history[target==='game'?'pushState':'replaceState'](null,'',location.href.split('#')[0])
   }catch{location.hash=''}
  }
  if(target==='return'||target==='history'){
   if(anchor?.isConnected)anchor.focus({preventScroll:true});
   window.scrollTo(0,previousY)
  }else window.scrollTo(0,0);
  anchor=null
 }
 function route(){
   if(location.hash==='#games'){
     if(!open()&&!document.querySelector('dialog[open]'))enter()
   }else leave('history')
 }
 function bindPage(){
  setupStats();
  for(const tab of $('archiveScope').querySelectorAll('button'))tab.onclick=()=>{
   scope=tab.dataset.scope;pace=result='any';setFilter('all',false)
  };
  $('backFromGames').onclick=()=>leave();
  $('moreGames').onclick=append;
  for(const btn of $('shelfTabs').querySelectorAll('button'))btn.onclick=()=>{if(btn.dataset.group==='unfinished')result='any';setFilter(btn.dataset.group,false)};
  document.addEventListener('keydown',e=>{
   if(!open()||document.querySelector('dialog[open]')||e.key!=='Escape')return;
   e.preventDefault();e.stopImmediatePropagation();
   if(!$('pgnBox').hidden){$('pgnBox').hidden=true;$('showPaste').setAttribute('aria-expanded','false')}
   else leave()
  },true);
  window.addEventListener('hashchange',route);
  window.addEventListener('pageshow',e=>{if(e.persisted)route()});
  route()
 }
 return {open,enter,leave,bindPage,describe,row,gameMeta,refresh:()=>{if(open())drawList()}}
})();


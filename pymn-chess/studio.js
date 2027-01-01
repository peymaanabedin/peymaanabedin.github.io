// developed by peymaan abedinpour peymaanabedinpour.ir
// Copyright (c) 2026 Peymaan Abedinpour. All rights reserved. Proprietary PYMN code.
const Studio=(()=>{
  const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
  const classes={
    brilliant:['درخشان','!!'],best:['بهترین','★'],excellent:['عالی','!'],good:['خوب','✓'],
    inaccuracy:['کم‌دقتی','?!'],mistake:['اشتباه','?'],blunder:['بلاندر','??']
  };
  const keySet=['brilliant','blunder','mistake','inaccuracy'];
  let record=null,run=null,serial=0,open=false,tab='important',filter='',lastRender='',preview=null,cacheId='',pendingSave=null;
  const shown=()=>open;
  const glyph=name=>'<svg class="icon" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
  const fmt=v=>Math.abs(v)>15000?(v<0?'−':'')+'M'+(20000-Math.abs(v)):((v>0?'+':'')+(v/100).toFixed(2));
  const sideName=c=>c==='w'?'سفید':'سیاه';
  const stone=c=>'<i class="stone '+(c==='w'?'white':'black')+'"></i>';
  const item=()=>record?.rows[view-1];
  const signature=()=>rootFen+'|'+moves.map(m=>m.uci).join(' ');
  const tag=(name,cls,text)=>{const t=document.createElement(name);t.className=cls;t.textContent=text;return t};
  // developed by peymaan abedinpour peymaanabedinpour.ir
  // The highlight reel reads the immutable analysis. It never edits the game or starts a search.
  const important=r=>keySet.includes(r.grade)||r.san.endsWith('#')||/=[QRBN]/.test(r.san);
  const fa=n=>Number(n).toLocaleString('fa-IR',{useGrouping:false});
  const tour=(()=>{
    let q=[],phase='idle',idx=-1,paused=false,remainingMs=0,since=0,rate=1,handle=0,ticket=0,pulse=null,owner='',source=null;
    const active=()=>phase==='lead'||phase==='move';
    const leading=()=>phase==='lead';
    const canRun=()=>open&&mode==='end'&&!!record?.complete&&record.id===gameId;
    const valid=()=>canRun()&&owner===gameId&&source===record&&q.length;
    function cancel(){
      ++ticket;clearTimeout(handle);handle=0;
      pulse?.cancel();pulse=null
    }
    function toggleLabel(){
      const btn=$('tourToggle');
      btn.hidden=!canRun()||!q.length;
      if(btn.hidden)return;
      const text=!active()?(phase==='done'?'مرور دوباره':'مرور'):paused?'ادامه':'توقف';
      const icon=!active()?(phase==='done'?'rewind':'tour'):paused?'tour':'pause';
      const count=phase==='idle'?fa(q.length):'';
      const key=[text,count].join('.');
      if(btn.dataset.label!==key){
        btn.dataset.label=key;
        btn.innerHTML=glyph(icon)+'<span>'+text+'</span>'+(count?'<b id="tourTotal">'+count+'</b>':'');
        const label=phase==='idle'?'مرور '+count+($('tourPanel').dataset.all?' حرکت بازی':' لحظهٔ مهم'):text+' مرور';
        btn.title=phase==='done'?text:label;btn.setAttribute('aria-label',btn.title)
      }
      btn.dataset.mode=active()?(paused?'paused':'playing'):phase;
      btn.setAttribute('aria-expanded',String(active()))
    }
    function controls(){
      toggleLabel();
      $('studyNav').hidden=active();$('tourPanel').hidden=!active();
      $('study').classList.toggle('touring',active());
      $('study').classList.toggle('waitingMove',leading());
      $('tourCue').hidden=!leading();
      if(!active())return;
      $('tourPanel').dataset.phase=phase;$('tourPanel').dataset.paused=String(paused);
      $('tourRate').textContent=rate+'×';
      $('tourRate').setAttribute('aria-label','سرعت مرور '+fa(rate)+' برابر، تغییر سرعت');
      const noun=$('tourPanel').dataset.all?'حرکت':'لحظهٔ';
      $('tourCounter').textContent=noun+' '+fa(idx+1)+' از '+fa(q.length);
      $('tourPrev').disabled=idx===0;$('tourNext').disabled=idx===q.length-1;
      if(leading()){
        const r=q[idx];
        $('tourCue').querySelector('span').textContent='حرکت '+fa(parseInt(r.display,10))+' · نوبت '+sideName(r.side)
      }
    }
    function reset(finish=false){
      cancel();phase=finish?'done':'idle';idx=-1;paused=false;remainingMs=0;
      $('tourTrack').replaceChildren();
      controls()
    }
    function discard(){
      q=[];source=null;owner='';reset()
    }
    function prepare(){
      if(!canRun()){discard();return}
      if(source===record&&q.length)return;
      source=record;owner=gameId;
      const hits=record.rows.filter(important);
      $('tourPanel').dataset.all=hits.length?'':'1';
      q=hits.length?hits:record.rows.slice();
      reset()
    }
    function phaseTime(){return phase==='lead'?620:q[idx].grade==='brilliant'?4650:q[idx].grade==='blunder'?4250:q[idx].san.endsWith('#')?4160:3220}
    function progress(){
      const list=$('tourTrack'),count=Math.min(q.length,36),slot=Math.floor(idx*count/q.length);
      if(list.children.length!==count){
        list.replaceChildren(...Array.from({length:count},()=>tag('i','','')));
        list.style.gap=(count>23?2:count>11?3:4)+'px'
      }
      let at;
      for(let i=0;i<count;i++){
        const el=list.children[i];el.className=i<slot?'passed':i===slot?'present':'';
        if(i===slot)at=el
      }
      let bar=at.firstElementChild;
      if(!bar){bar=tag('b','','');at.append(bar)}
      const start=phase==='lead'?0:.15,end=phase==='lead'?.15:1;
      const offset=clamp(1-remainingMs/phaseTime(),0,1);
      const scale=f=>({transform:'scaleX('+clamp((idx+f)*count/q.length-slot,0,1)+')'});
      const first=scale(start+(end-start)*offset);
      if(!motionOK()||!bar.animate){bar.style.transform=scale(1).transform;return}
      bar.style.transform=first.transform;
      if(!paused)pulse=bar.animate([first,scale(end)],{duration:Math.max(0,remainingMs/rate),fill:'forwards'})
    }
    function arm(){
      cancel();controls();progress();
      if(paused)return;
      since=performance.now();const token=ticket;
      handle=setTimeout(()=>{
        if(token!==ticket||paused)return;
        if(!valid()){discard();return}
        if(document.hidden||document.querySelector('dialog[open]')){pause();return}
        if(leading())playMove();
        else if(idx+1<q.length)cue(idx+1);
        else{reset(true);if(reviewInfo)snapshot()}
      },Math.max(0,remainingMs/rate))
    }
    function playMove(){
      phase='move';remainingMs=phaseTime();controls();
      const r=q[idx];goto(r.ply,true);
      if(!paused){
        const m=moves[r.ply-1];
        sound(m.san.endsWith('#')?'end':m.san.endsWith('+')?'check':m.captured?'take':m.san.startsWith('O-O')?'castle':'move')
      }
      arm()
    }
    function cue(i,manual=false){
      if(!valid()||!q[i])return;
      cancel();idx=i;preview=null;
      const r=q[idx];
      if(manual||idx>0&&r.ply===view+1){playMove();return}
      phase='lead';remainingMs=phaseTime();controls();
      // Cut directly to the true position just before a non-adjacent moment.
      // Only its actual move gets a flight, sound and grade.
      goto(r.ply-1,true,true);arm()
    }
    function pause(){
      if(!active()||paused)return;
      remainingMs=Math.max(0,remainingMs-(performance.now()-since)*rate);
      paused=true;arm()
    }
    function prime(){
      if(!canRun())return;
      $('openingDetails').open=false;
      prepare();if(!valid())return;
      wakeSound();pauseReplay();
      if(active()){
        if(!paused){pause();return}
        paused=false;
        if(preview){preview=null;draw()}
        if(!leading()&&view!==q[idx].ply)goto(q[idx].ply,true,true);
        arm();return
      }
      tab='important';filter='';viewList();
      $('study').scrollTop=0;
      if(matchMedia('(max-width:679px), (orientation:portrait) and (max-width:899px)').matches){
        const t=$('field').getBoundingClientRect().top+scrollY;
        window.scrollTo(0,Math.max(0,t-(innerHeight<740?4:46)))
      }
      paused=false;cue(0)
    }
    function setSpeed(){
      if(!active())return;
      if(!paused)remainingMs=Math.max(0,remainingMs-(performance.now()-since)*rate);
      rate=rate===1?1.5:rate===1.5?2:rate===2?.75:1;
      arm()
    }
    function manual(){
      if(!active()&&phase!=='done')return;
      reset()
    }
    function end(){
      if(!active())return;
      const at=q[idx]?.ply;reset();
      if(at!=null)goto(at,false,true)
    }
    function init(){
      $('tourToggle').onclick=prime;
      $('tourRate').onclick=setSpeed;
      $('tourEnd').onclick=end;
      $('tourNext').onclick=()=>cue(idx+1,true);
      $('tourPrev').onclick=()=>cue(idx-1,true);
      document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
      window.addEventListener('pagehide',pause);
      window.addEventListener('keydown',e=>{
        if(GamesPage.open()||!canRun()||e.defaultPrevented||e.repeat||e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]'))return;
        if(e.key==='Escape'&&active()){e.preventDefault();e.stopImmediatePropagation();end();return}
        if(e.target.closest('input,select,textarea,button,a,[contenteditable]'))return;
        if(e.code==='Space'){e.preventDefault();prime()}
      },true)
    }
    return {init,prepare,discard,pause,manual,active,leading}
  })();

  function status(){
    const g=PymnLibrary.find(gameId),saved=record?.id===gameId?record:g?.report;
    const title=saved?.complete?'نمایش آنالیز':(saved?.count||saved?.rows?.length)?'ادامهٔ آنالیز':'آنالیز بازی';
    const label=$('analyse').querySelector('span');if(label.textContent!==title)label.textContent=title
  }
  function decorate(){
    if(!record||mode!=='end'||record.id!==gameId)return;
    for(const list of [$('ribbon'),$('moves')]){
      for(const button of list.querySelectorAll('[data-ply]')){
        const r=record.rows[+button.dataset.ply-1];if(!r)continue;
        button.dataset.grade=r.grade;
        const symbol=['brilliant','blunder','mistake','inaccuracy'].includes(r.grade)?classes[r.grade][1]:'';
        button.textContent=r.san+symbol;button.title=classes[r.grade][0]+' · '+r.display
      }
    }
  }
  function setProgress(text,running){
    $('studyProgress').hidden=false;
    $('studyPause').textContent=running?'توقف':'ادامه';
    const n=record?.rows.length||0,len=moves.length;
    $('studyMessage').textContent=text+'  '+n+' از '+len;
    Club.updateStudy(record);
    $('studyMeter').max=len||1;$('studyMeter').value=n
  }
  async function checkpoint(){
    if(!record?.rows.length||!record.id||record.id!==gameId)return;
    const current=record;
    pendingSave=PymnLibrary.report(record);
    const saved=await pendingSave;
    if(current.complete&&saved)Club.fullReview(current);
    if(record===current&&saved){
      $('studySaved').textContent=PymnLibrary.persistent?'ذخیره شد':'ذخیرهٔ محلی';
      $('studySaved').classList.add('saved');status()
    }else if(record===current){
      $('studySaved').textContent='ذخیره نشد';$('studySaved').classList.remove('saved')
    }
    return saved
  }
  function pause(){
    if(!run)return;
    run.close();run=null;serial++;checkpoint();setProgress('متوقف شد',false);
    decorate();paint()
  }
  function clearPreview(){preview=null}
  function reset(){
    tour.discard();removeMark();
    if(run)pause();
    ++serial;open=false;record=null;lastRender='';preview=null;cacheId='';pendingSave=null;
    document.body.classList.remove('studying');$('study').hidden=true;$('moveBadge').hidden=true;
    $('studyArrow').replaceChildren();$('studySaved').textContent='';$('studySaved').classList.remove('saved');
    $('studyList').replaceChildren();$('moves')._last=null
  }
  function exit(){
    tour.discard();
    if(run)pause();
    ++serial;open=false;preview=null;document.body.classList.remove('studying');$('study').hidden=true;
    $('studyArrow').replaceChildren();draw();decorate();window.scrollTo(0,0);
    if(!readied&&!worker)mkWorker()
  }
  async function attach(request=false){
    if(mode!=='end'||!moves.length)return;
    const key=gameId,round=++serial;
    const bundle=await PymnLibrary.load(key);
    const stored=bundle?.version===PymnReview.versionFor(pref.analysisEngine)?bundle:bundle?.variants?.[pref.analysisEngine];
    if(gameId!==key||mode!=='end'||round!==serial)return;
    if(stored&&stored.version===PymnReview.versionFor(pref.analysisEngine)&&stored.key===signature()&&
        stored.total===moves.length&&Array.isArray(stored.rows)&&stored.rows.length<=moves.length&&
        (!stored.complete||stored.rows.length===moves.length&&stored.stats)){
      record=stored;decorate();status()
    }
    if(request)start()
  }
  async function enter(){
    if(mode!=='end'||!moves.length)return;
    if($('result').open)$('result').close();
    KingScene.cancel();pauseReplay();
    if(!PymnLibrary.find(gameId)){
      if(reviewInfo)addEntry({id:gameId,when:Date.now(),side:human,reason:why,score:outcome,style:gameStyle,minutes:gameMinutes,plies:moves.length,pgn:reviewInfo.source,names:reviewInfo.names});
      else saveEntry()
    }
    if(record?.id===gameId)start();else await attach(true)
  }
  function pickFocus(){
    const allRows=record.rows;
    return (allRows.find(r=>r.grade==='blunder'&&r.side===human)||allRows.find(r=>r.grade==='blunder')||
      allRows.find(r=>r.grade==='brilliant')||allRows.find(r=>r.grade==='mistake')||
      allRows.find(r=>r.grade==='inaccuracy')||allRows[0])?.ply||0
  }
  function start(){
    if(mode!=='end'||!moves.length||run)return;
    tour.discard();pauseReplay();open=true;tab='important';filter='';preview=null;
    $('study').dataset.follow='';
    document.body.classList.add('studying');$('study').hidden=false;
    $('studyBody').hidden=false;Openings.study();
    if(!record||record.id!==gameId||record.version!==PymnReview.versionFor(pref.analysisEngine))record={version:PymnReview.versionFor(pref.analysisEngine),engine:pref.analysisEngine,engineName:PymnReview.engineName(pref.analysisEngine),id:gameId,key:signature(),total:moves.length,rows:[],complete:false};
    const saved=record.complete;
    $('analysisIdentity').textContent=record.engineName||'PYMN';
    $('studyProgress').hidden=saved;
    $('studySaved').textContent=saved?'ذخیره شد':'';
    $('studySaved').classList.toggle('saved',saved);
    lastRender='';cacheId='';paint();
    goto(saved?pickFocus():Math.min(record.rows.length,moves.length));
    $('study').scrollTop=0;window.scrollTo(0,0);
    setTab();if(!saved)compute(pref.mode)
  }
  async function compute(runtime){
    const engine=new PymnReview.Session(rootFen,moves,runtime,makePgn(),record.engine||'pymn'),job=++serial;
    run=engine;setProgress((record.engineName||'PYMN')+' · عمق ۱۴',true);
    const current=record;
    try{
      await engine.run(current,async row=>{
        if(job!==serial||!open)return;
        setProgress((record.engineName||'PYMN')+' · عمق ۱۴',true);
        if(row.ply===1||row.ply%4===0||row.ply===moves.length){
          const watch=view===0||view===Number($('study').dataset.follow);
          decorate();paint();
          if(watch){$('study').dataset.follow=String(row.ply);goto(row.ply)}
          await checkpoint()
        }
      });
      if(job!==serial)return;
      run=null;engine.close();
      $('studyProgress').hidden=true;$('study').dataset.follow='';
      decorate();paint();goto(pickFocus());$('study').scrollTop=0;
      const saved=await checkpoint();
      if(job===serial&&!saved)toast('آنالیز نمایش داده می‌شود ولی در حافظهٔ مرورگر ذخیره نشد.')
    }catch(err){
      if(job!==serial||engine.cancelled)return;
      console.warn('PYMN review',err?.message);
      run=null;engine.close();await checkpoint();
      if(job!==serial)return;
      if(runtime==='fast'&&current.engine!=='sf19'){compute('js');return}
      setProgress('تحلیل متوقف شد',false);$('studyPause').textContent='تلاش دوباره';
      toast('آنالیز کامل نشد. برای ادامه دوباره تلاش کن.')
    }
  }
  // developed by peymaan abedinpour peymaanabedinpour.ir
  // The suggestion is from the position before the played move.
  function alternative(r){
    if(!open||!['mistake','inaccuracy','blunder'].includes(r.grade)||
       !/^[a-h][1-8][a-h][1-8][nbrq]?$/.test(r.best)||r.best===r.uci)return '';
    const from=r.best.slice(0,2),to=r.best.slice(2,4);
    const cell=(sq,dest)=>{
      const i=posIndex(sq),x=(i%8)*100,y=Math.floor(i/8)*100;
      return '<rect data-hint="'+sq+'" x="'+(x+3)+'" y="'+(y+3)+'" width="94" height="94" rx="8" fill="#00b68b" fill-opacity="'+(dest?'.29':'.14')+'" stroke="#00795b" stroke-width="4"/>'+
             '<rect x="'+(x+6)+'" y="'+(y+6)+'" width="88" height="88" rx="6" fill="none" stroke="#dbfff0" stroke-opacity=".8" stroke-width="1.8"/>'
    };
    return '<g data-best="'+r.best+'">'+cell(from,false)+cell(to,true)+arrow(from,to)+'</g>'
  }


  function arrow(from,to){
    const point=s=>{const i=posIndex(s);return [(i%8)*100+50,Math.floor(i/8)*100+50]};
    const [x,y]=point(from),[a,b]=point(to),len=Math.hypot(a-x,b-y);
    return '<path fill="#009977" stroke="#eafff5" stroke-width="2.1" stroke-linejoin="round" opacity=".88" transform="translate('+x+' '+y+') rotate('+(Math.atan2(b-y,a-x)*180/Math.PI)+')" d="M0 -7 H'+(len-52)+' V-22 L'+(len-17)+' 0 L'+(len-52)+' 22 V7 H0Z"/>'
  }
  // The target square always follows posIndex, including a flipped board and PGN previews.
  let marked=null,badgeKey='';
  function removeMark(){
    marked?.classList.remove('gemSquare');marked=null;
    badgeKey='';const mark=$('moveBadge');mark.hidden=true;
    $('studyArrow').replaceChildren()
  }
  function badge(r,flight){
    const mark=$('moveBadge');
    if(!r||mode!=='end'||record?.id!==gameId||tour.leading()||
        (!open&&!keySet.includes(r.grade))){removeMark();return}
    const alt=preview?.last,target=alt?alt.to:r.uci.slice(2,4),p=posIndex(target);
    const grade=alt?'best':r.grade;
    const key=[gameId,open,reverse,r.ply,p,grade,r.best,alt?.from,preview?.step].join('.');
    if(key===badgeKey&&!mark.hidden)return;
    removeMark();badgeKey=key;
    mark.dataset.grade=grade;mark.hidden=false;
    mark.setAttribute('aria-label',target+' · '+classes[grade][0]);
    mark.style.left=((p%8)+(p%8===7?.785:.875))*12.5+'%';
    mark.style.top=(Math.floor(p/8)+(p<8?.22:.16))*12.5+'%';
    const face=tag('bdi','badgeFace',classes[grade][1]);
    mark.replaceChildren(face);
    const delay=flight?145:15;
    face.style.setProperty('--arrive',delay+'ms');
    if(grade==='brilliant'){
      marked=squares[p];marked.classList.add('gemSquare')
    }
    $('studyArrow').innerHTML=alt?arrow(alt.from,alt.to):alternative(r)
  }
  function setTab(){
    const t=$('tabGlide'),host=t.parentElement,selected=host.querySelector('[aria-pressed="true"]');
    if(!selected||!host.clientWidth)return;
    t.style.width=selected.offsetWidth+'px';
    t.style.transform='translateX('+selected.offsetLeft+'px)';
  }

  function verdict(r){
    const card=$('verdict');
    if(!r){
      card.removeAttribute('data-grade');card.removeAttribute('aria-label');card.classList.remove('previewLine');
      card.replaceChildren(tag('p','neutral',view?'این حرکت هنوز بررسی نشده است.':'موقعیت شروع بازی'));
      return
    }
    const [label,mark]=r.book?['کتاب','']:r.unscored?['بدون امتیاز','']:classes[r.grade];
    const alt=!!preview;
    card.dataset.grade=r.grade;card.dataset.side=r.side;
    card.classList.toggle('previewLine',alt);
    card.setAttribute('aria-label',sideName(r.side)+'، '+r.display+'، '+label);
    const first=tag('div','verdictHeader','');
    const title=tag('strong','gradeName',label);
    title.prepend(tag('bdi','gradeDot',mark));
    first.append(title,tag('bdi','currentSan',r.display),tag('bdi','change',fmt(r.whiteBefore)+' → '+fmt(r.whiteAfter)));
    first.querySelector('.currentSan').insertAdjacentHTML('afterbegin',stone(r.side));
    const lower=tag('div','advice','');
    const different=r.uci!==r.best,hasOffer=!!r.offer;
    const text=tag('div','hint','');
    if(r.unscored){text.textContent='دو ادامه در عمق مشترک کامل نشدند. این حرکت از آمار کنار گذاشته شد.'}else if(r.book){text.textContent='گشایش · خارج از محاسبهٔ دقت و افت میانگین'}
    else if(hasOffer){
      text.append((r.offer.ignored?'نادیده گرفتن تهدید علیه ':r.offer.indirect?'قربانی غیرمستقیم ':'قربانی ')+nameOf[r.offer.type]+' در ',tag('bdi','',r.offer.loose),' · اگر حریف ',tag('bdi','',r.offer.san),' بازی کند')
    }else if(r.idea&&r.grade==='brilliant'){
      text.textContent=({quietMate:'حرکت آرام با تهدید مات اجباری',decoy:'انحراف مدافع و مات اجباری',prelude:'زمینه‌سازی برای یک قربانی',combination:'ترکیب چندحرکتی برای برتری مهره'})[r.idea]||'ترکیب تاکتیکی'
    }else if(different){
      text.append('بهترین حرکت ',tag('bdi','alternative',r.suggestion));
      if(r.loss>=.1)text.append(' · افت شانس برد '+Number(r.loss).toLocaleString('fa-IR')+'٪')
    }else text.textContent='انتخاب اول موتور · عمق '+r.depth.toLocaleString('fa-IR');
    const list=tag('div','lineChoices','');
    if(hasOffer){
      const cut=r.offer.line||r.offer.san;
      list.append(tag('bdi','studyLine',cut))
    }else{
      const current=new Chess(r.ply===1?rootFen:moves[r.ply-2].after);
      const plies=[];
      for(const token of r.pv.slice(0,5)){
        try{
          const num=current.turn()==='w'?current.moveNumber()+'. ':plies.length?'':current.moveNumber()+'... ';
          plies.push(num+current.move(token).san)
        }catch{break}
      }
      plies.forEach((san,i)=>{
        const btn=tag('button','pvStep',san);
        btn.dataset.step=String(i+1);
        if(preview?.step===i+1)btn.classList.add('isStep');
        btn.onclick=()=>showLine(r,i+1);list.append(btn)
      })
    }
    const toggle=tag('button','togglePV',alt?'حرکت بازی':hasOffer?'پذیرش قربانی':different?'نمایش جایگزین':'خط پیشنهادی');
    toggle.onclick=()=>{if(alt){preview=null;draw()}else showLine(r,hasOffer?2:(different?1:Math.min(2,r.pv.length)))};
    if(!alt&&different)toggle.setAttribute('aria-label','نمایش بهترین حرکت '+r.suggestion);
    if(alt){
      text.replaceChildren('نمایش خط پیشنهادی ',tag('bdi','alternative',preview.last.san))
    }
    lower.append(text,toggle);
    card.replaceChildren(first,lower,list)
  }
  function showLine(r,step){
    tour.pause();
    const b=new Chess(r.ply===1?rootFen:moves[r.ply-2].after),line=r.offer?[r.uci,r.offer.move]:r.pv;
    let last;
    try{for(const m of line.slice(0,step))last=b.move(m)}catch{return}
    preview={board:b,last,step};draw()
  }
  function chart(){
    const svg=$('evalGraph'),n=record.total;
    const y=v=>91-PymnReview.chance(v)*.88,x=i=>Math.round(i/n*6000)/10;
    let a='';
    const rows=record.rows;
    if(rows.length){
      const pts='0,'+y(rows[0].whiteBefore)+' '+rows.map(r=>x(r.ply)+','+y(r.whiteAfter)).join(' ');
      a='<polygon points="0,94 '+pts+' '+x(rows.length)+',94" fill="#dbe4f2"/><polyline points="'+pts+'" stroke="#8b9db5" fill="none" stroke-width="1.7"/>';
    }
    a+='<path d="M0 47H600" stroke="#8195b6" stroke-dasharray="4 5" opacity=".7"/>';
    for(const r of rows){
      if(!important(r))continue;
      a+='<ellipse rx="6.5" ry="5.4" cx="'+clamp(x(r.ply),8,592)+'" cy="'+clamp(y(r.whiteAfter),7,87)+'" data-grade="'+r.grade+'" fill="var(--dot)" stroke="#20334e" stroke-width="1.2"/>'
    }
    svg.innerHTML=a+'<line id="scrubLine" x1="0" x2="0" y1="0" y2="94" stroke="#ff7429" stroke-width="3.5"/>';
    $('evalSeek').max=String(n)
  }
  function paintStats(){
    const stats=record.stats||{w:PymnReview.stats(record.rows,'w'),b:PymnReview.stats(record.rows,'b')};
    const blocks=['w','b'].map(c=>{
      const a=stats[c],node=tag('div','statBox','');
      const name=tag('span','statName',playerName(c));
      name.insertAdjacentHTML('afterbegin',stone(c));
      node.dataset.side=c;
      const fine=tag('span','statSmall','افت میانگین '+(a.acpl==null?'—':fa(a.acpl)));
      fine.title='میانگین افت به صدم پیاده';
      const val=tag('bdi','statNumber',a.accuracy===null?'—':a.accuracy.toFixed(1)+'%');
      val.title='دقت '+sideName(c);node.append(name,val,fine);
      const track=tag('div','accuracyBar',''),ink=tag('i','','');
      ink.style.setProperty('--accuracy',String((a.accuracy||0)/100));track.append(ink);node.append(track);
      return node
    });
    $('sideStats').replaceChildren(...blocks);
    if($('statsDialog').open)renderTable()
  }
  let middleOnly=false;
  function renderTable(){
    if(!record)return;
    const toggles=$('phaseStats');
    for(const btn of toggles.querySelectorAll('button')){
      btn.setAttribute('aria-pressed',String((btn.dataset.phase==='middle')===middleOnly));
      btn.onclick=()=>{middleOnly=btn.dataset.phase==='middle';renderTable()}
    }
    const subset=middleOnly?record.rows.filter(r=>r.middle&&!r.forced&&!r.book&&!r.locked):record.rows;
    const counts={w:PymnReview.stats(subset,'w'),b:PymnReview.stats(subset,'b')};
    toggles.title='میانهٔ بازی از حرکت ۱۱ تا ۴۰ با حداقل ۱۳ مهره، بدون کتاب و حرکت اجباری';
    const panel=$('statTable'),focus=panel.querySelector(':focus')?.dataset.grade;
    const head=tag('div','countRow columnHead','');
    head.append(tag('strong','','نوع حرکت'));
    for(const c of ['w','b']){
      const name=tag('span','',sideName(c));name.insertAdjacentHTML('afterbegin',stone(c));head.append(name)
    }
    const frag=document.createDocumentFragment();frag.append(head);
    for(const [key,[name,sign]] of Object.entries(classes)){
      const row=tag('button','countRow','');row.dataset.grade=key;
      const cap=tag('span','gradeName',name);cap.prepend(tag('bdi','gradeDot',sign));row.append(cap);
      const a=counts.w.counts[key]||0,b=counts.b.counts[key]||0;
      for(const n of [a,b]){
        const val=tag('bdi','countValue',fa(n));if(!n)val.classList.add('zero');row.append(val)
      }
      row.disabled=!a&&!b;
      row.setAttribute('aria-label',name+'، سفید '+fa(a)+'، سیاه '+fa(b));
      row.onclick=()=>{
        const turn=subset.find(m=>!m.book&&!m.unscored&&m.grade===key);
        if(!turn)return;
        $('statsDialog').close();tour.manual();tab='all';filter=key;viewList();jump(turn.ply);
        $('study').scrollTop=0
      };
      frag.append(row)
    }
    panel.replaceChildren(frag);
    if(focus)panel.querySelector('[data-grade="'+focus+'"]')?.focus({preventScroll:true});
    const names=$('statPlayers');names.replaceChildren();
    for(const c of ['w','b']){
      const x=counts[c],cell=tag('section','miniStat','');
      const label=tag('span','statPlayer','');label.innerHTML=stone(c);label.append(tag('bdi','',playerName(c)));
      const line=tag('span','statPct','دقت '),pc=tag('bdi','',x.accuracy==null?'—':fa(Number(x.accuracy.toFixed(1)))+'٪');
      line.append(pc);cell.dataset.side=c;
      const loss=tag('span','statLoss','افت میانگین '+(x.acpl==null?'—':fa(x.acpl)));
      cell.append(label,line,loss);names.append(cell)
    }
    $('statsTitle').textContent=record.complete?'آمار بازی':'آمار تا این لحظه';
    $('statsProgress').textContent=fa(record.rows.length)+' از '+fa(moves.length)+' نیم‌حرکت';
  }
  function openTable(){
   if(!open||!record)return;
   tour.pause();renderTable();show('statsDialog')
  }


  function viewList(){
    for(const [k,modeName]of [['showAll','all'],['showImportant','important']])
      $(k).setAttribute('aria-pressed',String(modeName===tab));
    setTab();
    const list=$('studyList'),frag=document.createDocumentFragment();
    {
      const subset=record.rows.filter(m=>filter?m.grade===filter:tab==='all'||important(m));
      if(filter){
        const clear=tag('button','resetFilter',classes[filter][0]+' · حذف فیلتر ×');
        clear.onclick=()=>{filter='';viewList();sync()};frag.append(clear)
      }
      if(!subset.length)frag.append(tag('p','neutral',record.complete?'لحظهٔ مهمی پیدا نشد. با «مرور» همهٔ حرکت‌ها را ببین.':'در حال بررسی حرکت‌ها…'));
      for(const r of subset){
        const [name,sign]=r.book?['کتاب','']:r.unscored?['بدون ارزیابی','']:classes[r.grade],btn=tag('button','reviewMove','');
        btn.dataset.grade=r.grade;btn.dataset.turn=String(r.ply);
        btn.setAttribute('aria-label',r.display+' · '+sideName(r.side)+' · '+name);
        const left=tag('bdi','sanLabel',r.display+(r.grade==='brilliant'?sign:''));
        const label=tag('span','resultLabel',name);label.prepend(tag('bdi','gradeDot',sign));
        left.insertAdjacentHTML('afterbegin',stone(r.side));
        const best=tag('bdi','shortHint',keySet.includes(r.grade)&&!r.offer&&r.uci!==r.best?'↳ '+r.suggestion:fmt(r.whiteAfter));
        btn.append(label,left,best);btn.onclick=()=>jump(r.ply);frag.append(btn)
      }
    }
    list.replaceChildren(frag);
    list.scrollTop=0
  }
  function paint(){
    lastRender='';chart();paintStats();viewList();tour.prepare();sync()
  }
  function sync(flight=false){
    const r=item();
    badge(r,flight);
    if(!open)return;
    const key=[record.id,view,r?.grade,preview?.step||0].join('|');
    if(tour.leading())lastRender='';
    else if(lastRender!==key){
      verdict(r);lastRender=key
    }
    $('studyFirst').disabled=$('studyPrev').disabled=view===0;
    $('studyEnd').disabled=$('studyNext').disabled=view===moves.length;
    $('studyPos').textContent=view+' / '+moves.length;
    $('evalSeek').value=String(view);
    $('evalSeek').setAttribute('aria-valuetext',r?r.display+' · '+classes[r.grade][0]:'حرکت '+view);
    $('chartScore').textContent=r?fmt(r.whiteAfter):view===0&&record.rows.length?fmt(record.rows[0].whiteBefore):'—';
    const current=$('scrubLine');
    if(current){
      const v=clamp(view/moves.length*600,2,598);
      current.style.transform='translateX('+v+'px)'
    }
    const list=$('studyList'),prev=list.querySelector('.active'),next=list.querySelector('[data-turn="'+view+'"]');
    if(prev!==next){
      prev?.classList.remove('active');next?.classList.add('active');
      if(next){
        const rect=next.getBoundingClientRect(),box=list.getBoundingClientRect();
        if(rect.bottom>box.bottom||rect.top<box.top)list.scrollTop+=rect.top-box.top-box.height/2+rect.height/2
      }
    }
  }
  function jump(n){
    $('study').dataset.follow='-1';goto(n);
    if(!$('study').matches(':hover')||matchMedia('(pointer:coarse)').matches){
      if(matchMedia('(max-width:679px), (orientation:portrait) and (max-width:899px)').matches){
        const top=Math.max(0,$('field').getBoundingClientRect().top+scrollY-48);
        if(scrollY>top+25)window.scrollTo(0,top)
      }else if($('study').scrollTop>80)$('study').scrollTop=0
    }
  }
  function init(){
    tour.init();
    $('quickStats').onclick=$('showStats').onclick=openTable;
    if(typeof ResizeObserver==='function')new ResizeObserver(setTab).observe($('tabGlide').parentElement);
    else window.addEventListener('resize',setTab);
    $('analyseResult').onclick=$('analyse').onclick=enter;
    $('studyExit').onclick=exit;
    $('studyPause').onclick=()=>run?pause():compute(pref.mode);
    $('openingDetails').ontoggle=()=>{if($('openingDetails').open)tour.pause()};
    $('studyArchive').onclick=showLibrary;
    $('studyNew').onclick=()=>{reset();$('rematch').click()};
    $('studyAbout').onclick=()=>show('reviewHelp');
    $('studyFlip').onclick=()=>{reverse=!reverse;draw();snapshot()};
    $('studyFirst').onclick=()=>jump(0);$('studyPrev').onclick=()=>jump(view-1);
    $('studyNext').onclick=()=>jump(view+1);$('studyEnd').onclick=()=>jump(moves.length);
    $('evalSeek').oninput=e=>jump(+e.currentTarget.value);
    for(const [k,id] of [['all','showAll'],['important','showImportant']])$(id).onclick=()=>{tour.pause();filter='';tab=k;viewList();sync()};
  }
  return {record:()=>record,init,sync,reset,attach,status,shown,exit,suspend(){tour.pause();if(run)pause()},checkpoint,clearPreview,pauseTour:tour.pause,manual:tour.manual,board:()=>preview?.board,last:()=>preview?.last};
})();


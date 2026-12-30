/* PYMN 7.1 | Copyright (c) 2026 Peymaan Abedinpour. All rights reserved. No use or copying without prior written authorization. See LICENSES.txt. */
// developed by peymaan abedinpour peymaanabedinpour.ir
const Studio=(()=>{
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
    $('studyMeter').max=len||1;$('studyMeter').value=n
  }
  async function checkpoint(){
    if(!record?.rows.length||!record.id||record.id!==gameId)return;
    const current=record;
    pendingSave=PymnLibrary.report(record);
    const saved=await pendingSave;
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
    if(run)pause();
    ++serial;open=false;record=null;lastRender='';preview=null;cacheId='';pendingSave=null;
    document.body.classList.remove('studying');$('study').hidden=true;$('moveBadge').hidden=true;
    $('studyArrow').replaceChildren();$('studySaved').textContent='';$('studySaved').classList.remove('saved');
    $('studyList').replaceChildren();$('moves')._last=null
  }
  function exit(){
    if(run)pause();
    ++serial;open=false;preview=null;document.body.classList.remove('studying');$('study').hidden=true;
    $('studyArrow').replaceChildren();draw();decorate();window.scrollTo(0,0);
    if(!readied&&!worker)mkWorker()
  }
  async function attach(request=false){
    if(mode!=='end'||!moves.length)return;
    const key=gameId,round=++serial;
    const stored=await PymnLibrary.load(key);
    if(gameId!==key||mode!=='end'||round!==serial)return;
    if(stored&&stored.version===PymnReview.version&&stored.key===signature()&&
        stored.total===moves.length&&Array.isArray(stored.rows)&&stored.rows.length<=moves.length&&
        (!stored.complete||stored.rows.length===moves.length&&stored.stats)){
      record=stored;decorate();status()
    }
    if(request)start()
  }
  async function enter(){
    if(mode!=='end'||!moves.length)return;
    if($('result').open)$('result').close();
    pauseReplay();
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
    pauseReplay();open=true;tab='important';filter='';preview=null;
    document.body.classList.add('studying');$('study').hidden=false;
    $('studyBody').hidden=false;
    if(!record||record.id!==gameId)record={version:PymnReview.version,id:gameId,key:signature(),total:moves.length,rows:[],complete:false};
    const saved=record.complete;
    $('studyProgress').hidden=saved;
    $('studySaved').textContent=saved?'ذخیره شد':'';
    $('studySaved').classList.toggle('saved',saved);
    lastRender='';cacheId='';paint();
    goto(saved?pickFocus():Math.min(record.rows.length,moves.length));
    $('study').scrollTop=0;window.scrollTo(0,0);
    if(!saved)compute(pref.mode)
  }
  async function compute(runtime){
    const engine=new PymnReview.Session(rootFen,moves,runtime),job=++serial;
    run=engine;setProgress('در حال بررسی',true);
    const current=record;
    try{
      await engine.run(current,async row=>{
        if(job!==serial||!open)return;
        setProgress('در حال بررسی',true);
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
      if(runtime==='fast'){compute('js');return}
      setProgress('تحلیل متوقف شد',false);$('studyPause').textContent='تلاش دوباره';
      toast('آنالیز کامل نشد. برای ادامه دوباره تلاش کن.')
    }
  }
  function arrow(from,to){
    const point=s=>{const i=posIndex(s);return [(i%8)*100+50,Math.floor(i/8)*100+50]};
    const [x,y]=point(from),[a,b]=point(to),len=Math.hypot(a-x,b-y);
    return '<path fill="#009977" stroke="#eafff5" stroke-width="2.1" stroke-linejoin="round" opacity=".88" transform="translate('+x+' '+y+') rotate('+(Math.atan2(b-y,a-x)*180/Math.PI)+')" d="M0 -7 H'+(len-52)+' V-22 L'+(len-17)+' 0 L'+(len-52)+' 22 V7 H0Z"/>'
  }
  function badge(r){
    const mark=$('moveBadge');
    $('studyArrow').replaceChildren();mark.hidden=true;
    if(!r||mode!=='end'||record?.id!==gameId)return;
    const alt=preview?.last;
    if(!open&&!['brilliant','mistake','blunder','inaccuracy'].includes(r.grade))return;
    const target=alt?alt.to:r.uci.slice(2,4),p=posIndex(target);
    mark.dataset.grade=alt?'best':r.grade;
    mark.textContent=classes[mark.dataset.grade][1];mark.hidden=false;
    mark.style.left=((p%8)+(p%8===7?.80:.89))*12.5+'%';
    mark.style.top=(Math.floor(p/8)+(p<8?.22:.10))*12.5+'%';
    if(alt)$('studyArrow').innerHTML=arrow(alt.from,alt.to)
  }
  function verdict(r){
    const card=$('verdict');
    if(!r){
      card.removeAttribute('data-grade');
      card.replaceChildren(tag('p','neutral',view?'این حرکت هنوز بررسی نشده است.':'موقعیت شروع بازی'));
      return
    }
    const [label,mark]=classes[r.grade];
    const alt=!!preview;
    card.dataset.grade=r.grade;
    const first=tag('div','verdictHeader','');
    const title=tag('strong','gradeName',label);
    title.prepend(tag('bdi','gradeDot',mark));
    first.append(title,tag('bdi','currentSan',r.display),tag('bdi','change',fmt(r.whiteBefore)+' → '+fmt(r.whiteAfter)));
    const lower=tag('div','advice','');
    const different=r.uci!==r.best,hasOffer=!!r.offer;
    const text=tag('div','hint','');
    if(hasOffer){
      text.append((r.offer.ignored?'نادیده گرفتن تهدید علیه ':r.offer.indirect?'قربانی غیرمستقیم ':'قربانی ')+nameOf[r.offer.type]+' در ',tag('bdi','',r.offer.loose),' · اگر حریف ',tag('bdi','',r.offer.san),' بازی کند')
    }else if(different){
      text.append('پیشنهاد موتور ',tag('bdi','alternative',r.suggestion));
      if(r.loss>=.1)text.append(' · افت شانس برد '+Number(r.loss).toLocaleString('fa-IR')+'٪')
    }else text.textContent='انتخاب اول موتور · عمق '+r.depth.toLocaleString('fa-IR');
    const list=tag('div','lineChoices','');
    if(hasOffer){
      list.append(tag('bdi','studyLine',r.offer.line))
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
    const toggle=tag('button','togglePV',alt?'حرکت بازی':hasOffer?'پذیرش قربانی':different?'روی صفحه':'ادامه');
    toggle.onclick=()=>{if(alt){preview=null;draw()}else showLine(r,hasOffer?2:(different?1:Math.min(2,r.pv.length)))};
    lower.append(text,toggle);
    card.replaceChildren(first,lower,list)
  }
  function showLine(r,step){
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
      if(!['brilliant','blunder','mistake'].includes(r.grade))continue;
      a+='<ellipse rx="6.5" ry="5.4" cx="'+x(r.ply)+'" cy="'+clamp(y(r.whiteAfter),7,87)+'" data-grade="'+r.grade+'" fill="var(--dot)" stroke="#20334e" stroke-width="1.2"/>'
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
      const fine=tag('span','statSmall','میانگین افت '+(a.acpl??'—'));
      const val=tag('bdi','statNumber',a.accuracy===null?'—':a.accuracy.toFixed(1)+'%');
      val.title='دقت '+sideName(c);node.append(name,val,fine);return node
    });
    $('sideStats').replaceChildren(...blocks)
  }
  function viewList(){
    for(const [k,modeName]of [['showAll','all'],['showStats','stats'],['showImportant','important']])
      $(k).setAttribute('aria-pressed',String(modeName===tab));
    const list=$('studyList'),frag=document.createDocumentFragment();
    if(tab==='stats'){
      const stats=record.stats||{w:PymnReview.stats(record.rows,'w'),b:PymnReview.stats(record.rows,'b')};
      const header=tag('div','countRow columnHead','');
      for(const title of ['نوع حرکت','سفید','سیاه'])header.append(tag('span','',title));
      frag.append(header);
      for(const [key,[name,sign]]of Object.entries(classes)){
        const row=tag('button','countRow','');row.dataset.grade=key;
        const cap=tag('span','gradeName',name);cap.prepend(tag('bdi','gradeDot',sign));row.append(cap);
        for(const c of ['w','b'])row.append(tag('bdi','',String(stats[c].counts[key]||0)));
        row.disabled=!stats.w.counts[key]&&!stats.b.counts[key];
        row.onclick=()=>{tab='all';filter=key;viewList();jump(record.rows.find(m=>m.grade===key).ply)};
        frag.append(row)
      }
    }else{
      const subset=record.rows.filter(m=>filter?m.grade===filter:tab==='all'||keySet.includes(m.grade));
      if(filter){
        const clear=tag('button','resetFilter',classes[filter][0]+' · حذف فیلتر ×');
        clear.onclick=()=>{filter='';viewList();sync()};frag.append(clear)
      }
      if(!subset.length)frag.append(tag('p','neutral',record.complete?'بلاندر، اشتباه، کم‌دقتی یا حرکت درخشانی پیدا نشد.':'در حال بررسی حرکت‌ها…'));
      for(const r of subset){
        const [name,sign]=classes[r.grade],btn=tag('button','reviewMove','');
        btn.dataset.grade=r.grade;btn.dataset.turn=String(r.ply);
        const left=tag('bdi','sanLabel',r.display+(keySet.includes(r.grade)?sign:''));
        const label=tag('span','resultLabel',name);label.insertAdjacentHTML('afterbegin',stone(r.side));
        const best=tag('bdi','shortHint',keySet.includes(r.grade)&&!r.offer&&r.uci!==r.best?'↳ '+r.suggestion:fmt(r.whiteAfter));
        btn.append(label,left,best);btn.onclick=()=>jump(r.ply);frag.append(btn)
      }
    }
    list.replaceChildren(frag);
    list.scrollTop=0
  }
  function paint(){
    lastRender='';chart();paintStats();viewList();sync()
  }
  function sync(){
    const r=item();
    badge(r);
    if(!open)return;
    const key=[record.id,view,record.rows.length,preview?.step||0].join('|');
    if(lastRender!==key){verdict(r);lastRender=key}
    $('studyFirst').disabled=$('studyPrev').disabled=view===0;
    $('studyEnd').disabled=$('studyNext').disabled=view===moves.length;
    $('studyPos').textContent=view+' / '+moves.length;
    $('evalSeek').value=String(view);
    $('evalSeek').setAttribute('aria-valuetext',r?r.display+' · '+classes[r.grade][0]:'حرکت '+view);
    $('chartScore').textContent=r?fmt(r.whiteAfter):view===0&&record.rows.length?fmt(record.rows[0].whiteBefore):'—';
    const current=$('scrubLine');
    if(current){const v=clamp(view/moves.length*600,2,598);current.setAttribute('x1',v);current.setAttribute('x2',v)}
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
    $('analyseResult').onclick=$('analyse').onclick=enter;
    $('studyExit').onclick=exit;
    $('studyPause').onclick=()=>run?pause():compute(pref.mode);
    $('studyArchive').onclick=showLibrary;
    $('studyNew').onclick=()=>{reset();$('rematch').click()};
    $('studyAbout').onclick=()=>show('reviewHelp');
    $('studyFlip').onclick=()=>{reverse=!reverse;draw();snapshot()};
    $('studyFirst').onclick=()=>jump(0);$('studyPrev').onclick=()=>jump(view-1);
    $('studyNext').onclick=()=>jump(view+1);$('studyEnd').onclick=()=>jump(moves.length);
    $('evalSeek').oninput=e=>jump(+e.currentTarget.value);
    for(const [k,id] of [['all','showAll'],['stats','showStats'],['important','showImportant']])$(id).onclick=()=>{filter='';tab=k;viewList();sync()};
  }
  return {init,sync,reset,attach,status,shown,exit,checkpoint,clearPreview,board:()=>preview?.board,last:()=>preview?.last};
})();

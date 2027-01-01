// developed by peymaan abedinpour peymaanabedinpour.ir
// Copyright (c) 2026 Peymaan Abedinpour. All rights reserved. Proprietary PYMN code.
// The games store holds original PGNs. Reports can be changed or resumed
// independently, without rewriting a PGN or changing its date.
const PymnLibrary=(()=>{
  const games=new Map(),memoryReviews=new Map(),initial={};
  const dbName='pymn-library',suffix='pymn6.';
  let db=null,loaded=false,warning='',inFlight=0;
  function read(k){try{return JSON.parse(localStorage.getItem(suffix+k))}catch{return null}}
  function backup(k,v){
    try{if(v===null)localStorage.removeItem(suffix+k);else localStorage.setItem(suffix+k,JSON.stringify(v));return true}
    catch{return false}
  }
  function warn(s){warning=s;if(loaded)toast(s)}
  function request(r){return new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
  function finish(tx){return new Promise((ok,no)=>{
    tx.oncomplete=()=>ok(true);tx.onabort=()=>no(tx.error||Error('aborted'))
  })}
  function connect(){
    return new Promise((ok,no)=>{
      const opening=indexedDB.open(dbName,1);
      let stopped=false;
      const clock=setTimeout(()=>{stopped=true;no(Error('blocked'))},6000);
      opening.onupgradeneeded=()=>{
        const db=opening.result;
        db.createObjectStore('games',{keyPath:'id'}).createIndex('when','when');
        db.createObjectStore('reviews',{keyPath:'id'});
        db.createObjectStore('state');
      };
      opening.onerror=()=>{clearTimeout(clock);no(opening.error)};
      opening.onsuccess=()=>{clearTimeout(clock);if(stopped)opening.result.close();else ok(opening.result)}
    })
  }
  function clean(g,i){
    if(!g||typeof g.pgn!=='string')return null;
    return {...g,id:String(g.id||('legacy-'+String(g.when||0)+'-'+i))}
  }
  function list(){return Array.from(games.values()).sort((a,b)=>(+b.when||0)-(+a.when||0))}
  async function open(){
    const archive=read('archive'),pending=read('pendingGames');
    const legacy=(Array.isArray(archive)?archive:[]).map(clean).filter(Boolean);
    const extras=(Array.isArray(pending)?pending:[]).map(clean).filter(Boolean);
    for(const g of legacy.concat(extras))games.set(g.id,g);
    initial.club=read('club');initial.prefs=read('prefs');initial.game=read('game');
    try{
      db=await connect();
      db.onversionchange=()=>{db.close();db=null;warn('برای به‌روزرسانی بایگانی، صفحه را دوباره باز کن.')};
      const tx=db.transaction(['games','state'],'readwrite'),done=finish(tx);
      const entries=tx.objectStore('games'),state=tx.objectStore('state');
      const [saved,prefs,game,club]=await Promise.all([request(entries.getAll()),request(state.get('prefs')),request(state.get('game')),request(state.get('club'))]);
      const known=new Map(saved.map(g=>[g.id,g]));
      for(const g of legacy)if(!known.has(g.id)){entries.put(g);known.set(g.id,g)}
      for(const g of extras){entries.put(g);known.set(g.id,g)}
      for(const [k,current] of Object.entries({prefs,game,club})){
        const dirty=read('pending.'+k);
        if(dirty&&Object.hasOwn(dirty,'value'))initial[k]=dirty.value;
        else if(current!==undefined)initial[k]=current;
        if(dirty||current===undefined)state.put(initial[k],k)
      }
      await done;games.clear();for(const [k,g]of known)games.set(k,g);
      backup('pendingGames',null);backup('pending.club',null);backup('pending.game',null);backup('pending.prefs',null);
    }catch{
      if(db)db.close();db=null;
      for(const k of ['game','prefs','club']){const dirty=read('pending.'+k);if(dirty)initial[k]=dirty.value}
      warn('ذخیرهٔ مرورگر محدود است. برای نگهداری بازی، PGN را دانلود کن.')
    }
    loaded=true;
    if(warning)setTimeout(()=>toast(warning),500);
    return initial
  }
  function state(k,value){
    if(!loaded||sealed)return;
    initial[k]=value;
    // Brief write-ahead snapshot closes the gap between pagehide and commit.
    const seq=Date.now().toString(36)+'-'+(++inFlight);
    backup('pending.'+k,{seq,value});
    if(!db){backup(k,value);return}
    try{
      const tx=db.transaction('state','readwrite');
      tx.objectStore('state').put(value,k);
      finish(tx).then(()=>{if(read('pending.'+k)?.seq===seq)backup('pending.'+k,null)})
        .catch(()=>warn('ذخیرهٔ تنظیمات یا وضعیت بازی انجام نشد.'))
    }catch{warn('دسترسی به حافظهٔ مرورگر قطع شد.')}
  }
  function archive(g){
    if(sealed)return false;revision++;
    const old=games.get(g.id);
    if(old?.pgn===g.pgn&&old.report)g.report=old.report;
    games.set(g.id,g);
    function fallback(){
      if(sealed)return false;
      const prev=read('pendingGames');
      const entries=Array.isArray(prev)?prev.filter(a=>a?.id!==g.id):[];
      const ok=backup('pendingGames',[g,...entries]);
      if(!ok)warn('فضای کافی برای ذخیره نیست. لطفاً PGN بازی را دانلود کن.');
      return ok
    }
    if(!db)return fallback();
    try{
      const tx=db.transaction('games','readwrite');
      tx.objectStore('games').put(g);
      finish(tx).catch(fallback);return true
    }catch{return fallback()}
  }
  // Enrich older games lazily. Never replace the report or a newer PGN.
  function preview(g,card){
    if(sealed)return;
    if(games.get(g.id)?.pgn!==g.pgn)return;
    games.get(g.id).card=card;
    if(!db)return;
    try{
      const tx=db.transaction('games','readwrite'),store=tx.objectStore('games'),one=store.get(g.id);
      one.onsuccess=()=>{const current=one.result;if(current?.pgn===g.pgn)store.put({...current,card})};
      finish(tx).catch(()=>{})
    }catch{}
  }
  async function load(id){
    if(memoryReviews.has(id))return memoryReviews.get(id);
    if(db)try{return await request(db.transaction('reviews').objectStore('reviews').get(id))}catch{}
    return read('review.'+id)
  }
  async function report(r){
    if(sealed)return false;
    const g=games.get(r.id);
    if(!g)return false;
    const summary={complete:r.complete,count:r.rows.length,total:r.total,version:r.version};
    const record={...g,report:summary};
    const prior=await load(r.id);
    const variants={...((prior&&prior.key===r.key&&prior.variants)||{})};
    if(prior&&prior.key===r.key&&prior.version!==r.version){
      const {variants:old,...snapshot}=prior;
      if(['pymn','sf19'].includes(snapshot.engine))variants[snapshot.engine]=snapshot
    }
    delete variants[r.engine];
    const encoded={...r,rows:r.rows.slice(),variants};
    if(db)try{
      const tx=db.transaction(['reviews','games'],'readwrite'),done=finish(tx);
      tx.objectStore('reviews').put(encoded);tx.objectStore('games').put(record);
      await done;
      if(games.get(r.id)?.pgn===g.pgn)games.get(r.id).report=summary;
      memoryReviews.delete(r.id);return true
    }catch{}
    memoryReviews.set(r.id,encoded);
    if(!db&&backup('review.'+r.id,encoded)){archive(record);return true}
    return false
  }
  let sealed=false,revision=0;
  async function dump(){
    // Collect only reports belonging to the currently archived version of each game.
    const entries=list(),keys=entries.filter(g=>g.report||memoryReviews.has(g.id)).map(g=>g.id);
    const state={prefs:initial.prefs??null,game:initial.game||null,club:initial.club};
    const store=db&&keys.length?db.transaction('reviews','readonly').objectStore('reviews'):null;
    const reviews=await Promise.all(keys.map(id=>memoryReviews.get(id)||(store?request(store.get(id)):load(id))));
    if(reviews.some(r=>!r))throw Error('missing report');
    return {format:'PYMN',version:1,created:new Date().toISOString(),state,games:entries,reviews}
  }
  // All three stores change in the same transaction. Ignore pagehide writes during the final reload.
  async function replace(data){
    if(sealed)throw Error('busy');
    if(!db&&data)throw Error('برای بازگردانی به دسترسی IndexedDB نیاز است.');
    if(!db&&globalThis.indexedDB)throw Error('پایگاه داده در دسترس نیست. صفحه را دوباره باز کن.');
    sealed=true;
    try{
      if(db){
        const tx=db.transaction(['state','games','reviews'],'readwrite'),done=finish(tx);
        try{
          const state=tx.objectStore('state'),entries=tx.objectStore('games'),reviews=tx.objectStore('reviews');
          state.clear();entries.clear();reviews.clear();
          if(data){
           if(data.state.game?.mode==='play')data.state.game.when=Date.now();
           for(const k of ['prefs','club','game'])state.put(data.state[k],k);
           for(const g of data.games)entries.add(g);
           for(const r of data.reviews)reviews.add(r)
          }
        }catch(e){tx.abort();await done.catch(()=>{});throw e}
        await done
      }
      try{for(const k of Object.keys(localStorage))if(k.startsWith(suffix))localStorage.removeItem(k)}catch{}
      try{new BroadcastChannel('pymn-library-reload').postMessage('replace')}catch{}
    }catch(e){sealed=false;throw e}
  }
  if('BroadcastChannel'in window)try{
    const channel=new BroadcastChannel('pymn-library-reload');
    channel.onmessage=e=>{if(!sealed&&e.data==='replace'){sealed=true;location.reload()}}
  }catch{}


  // developed by peymaan abedinpour peymaanabedinpour.ir
  // Detach only this event's records. A full purge also drops the matching reviews.
  async function removeTournament(t,club,purge){
    if(sealed)throw Error('busy');
    const ids=new Set(t.games.map(g=>g.id)),changed=new Map();
    for(const id of ids){
      const old=games.get(id);if(!old)continue;
      const g={...old};
      delete g.eventId;delete g.round;
      changed.set(id,g)
    }
    const filtered=a=>Array.isArray(a)?a.filter(g=>!ids.has(g?.id)):[];
    const merged=a=>filtered(a).concat(purge?[]:[...changed.values()]);
    const resetGame=ids.has(initial.game?.gameId);
    if(db){
      const tx=db.transaction(['state','games','reviews'],'readwrite'),done=finish(tx);
      try{
        const storage=tx.objectStore('state'),records=tx.objectStore('games');
        storage.put(club,'club');
        if(resetGame)storage.put(null,'game');
        for(const id of ids){
          if(purge){records.delete(id);tx.objectStore('reviews').delete(id)}
          else if(changed.has(id))records.put(changed.get(id))
        }
      }catch(e){tx.abort();await done.catch(()=>{});throw e}
      await done;
      if(read('pendingGames'))backup('pendingGames',filtered(read('pendingGames')));
      if(read('pending.club')?.value?.events?.some(x=>x.id===t.id))backup('pending.club',null);
      if(read('club'))backup('club',club)
    }else{
      const pending=read('pendingGames');
      if(!backup('pendingGames',merged(pending)))throw Error('quota');
      if(!backup('club',club)){backup('pendingGames',pending);throw Error('quota')}
      backup('pending.club',null)
    }
    if(read('archive'))backup('archive',filtered(read('archive')));
    if(resetGame){
      initial.game=null;
      backup('pending.game',null);backup('game',null)
    }
    for(const id of ids){
      if(purge){games.delete(id);memoryReviews.delete(id);backup('review.'+id,null)}
      else if(changed.has(id))games.set(id,changed.get(id))
    }
    initial.club=club;revision++
  }


  return {removeTournament,dump,replace,get revision(){return revision},open,state,list,archive,load,report,preview,find:id=>games.get(id),get ready(){return loaded},get persistent(){return !!db},initial}
})();

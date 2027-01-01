// developed by peymaan abedinpour peymaanabedinpour.ir
// Copyright (c) 2026 Peymaan Abedinpour. All rights reserved. Proprietary PYMN code.
// All scores used for grading are from the mover's point of view.
// Stored chart values are always from White's point of view.
const PymnReview=(()=>{
  const {Chess}=BoardRules, value={p:100,n:320,b:335,r:510,q:960,k:0};
  const version='7.2.0-root-d14', clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const capture=m=>(value[m.captured]||0)+(m.promotion?value[m.promotion]-100:0);
  const uci=m=>m.from+m.to+(m.promotion||'');
  const chance=cp=>100/(1+Math.exp(-0.00368208*cp));
  const accuracy=loss=>clamp(103.1668*Math.exp(-0.04354*Math.max(0,loss))-3.1669,0,100);
  const cost=(a,b)=>Math.max(0,chance(a)-chance(b));
  const number=(m,fen)=>fen.split(' ')[5]+(m.color==='w'?'. ':'... ')+m.san;
  const mate=v=>Math.abs(v)>15000;
  function cp(s){
    const [type,val]=s.split(' '),n=Number(val);
    if(!Number.isFinite(n))throw Error('score');
    return type==='mate'? (n>0?1:-1)*(20000-Math.abs(n)):clamp(n,-10000,10000)
  }
  function notation(fen,pv,limit=7){
    const b=new Chess(fen),line=[];
    for(const token of pv.trim().split(/\s+/).slice(0,limit)){
      if(!token)break;
      try{
        const prefix=b.turn()==='w'?b.moveNumber()+'. ':line.length?'':b.moveNumber()+'... ';
        const m=b.move(token);line.push(prefix+m.san);
      }catch{break}
    }
    return line.join(' ')
  }
  function label(loss,exact,a,b,second=null){
    if(b< -15000)return a>-15000?'blunder':b<a?'mistake':'good';
    if(loss>=20)return 'blunder';
    if(loss>=10)return 'mistake';
    if(loss>=5)return 'inaccuracy';
    if(!exact)return 'good';
    const unique=Number.isFinite(second)&&a>=-35&&b>=-65&&loss<2.5&&(a-second>=120||cost(a,second)>=10);
    return unique?'excellent':'best'
  }
  function bookSet(text,moves,root){
    const has=text?.match(/\[PymnBookIndices\s+"([\d, ]*)"\]/i);
    if(has)return new Set(has[1].split(',').map(Number).filter(i=>Number.isInteger(i)&&i>0&&i<=moves.length));
    const n=text?.match(/\[PymnBookPlies\s+"(\d+)"\]/i);
    if(n)return new Set(Array.from({length:Math.min(moves.length,Number(n[1]))},(_,i)=>i+1));
    if(moves.some(m=>m.trace))return new Set(moves.map((m,i)=>m.trace?.book?i+1:0).filter(Boolean));
    const known=new Set();
    if(root!==new Chess().fen())return known;
    for(const p of Object.values(globalThis.PymnBundled?.profiles||{})){
     for(const book of [p.opening_book.white,p.opening_book.black])for(const line of book){
      if(!line.validated)continue;
      for(let i=0;i<Math.min(moves.length,line.moves.length);i++){
       if(moves[i].san!==line.moves[i])break;
       known.add(i+1)
      }
     }
    }
    return known
  }
  function stats(rows,side,phase='all'){
    if(phase==='middle')rows=rows.filter(r=>r.middle&&!r.forced&&!r.book&&!r.locked);
    const sideRows=rows.filter(m=>m.side===side),sequence=sideRows.filter(m=>!m.book&&!m.unscored),counts={};
    for(const m of sequence)counts[m.grade]=(counts[m.grade]||0)+1;
    if(!sequence.length)return {moves:0,counts,accuracy:null,acpl:null};
    // Lichess publishes the win-chance and accuracy curves. Combine
    // volatility-weighted and harmonic means over local windows.
    const width=clamp(Math.floor(rows.length/10),2,8);
    let total=0,weights=0,inv=0,centipawns=0;
    const p=rows.length?[chance(rows[0].whiteBefore),...rows.map(r=>chance(r.whiteAfter))]:[];
    for(const m of sequence){
      const end=Math.min(p.length,Math.max(width,rows.indexOf(m)+2));
      const win=p.slice(Math.max(0,end-width),end);
      const mean=win.reduce((a,x)=>a+x,0)/win.length;
      const sd=Math.sqrt(win.reduce((a,x)=>a+(x-mean)**2,0)/win.length);
      const w=clamp(sd,.5,12);
      weights+=w;total+=w*m.accuracy;inv+=1/Math.max(m.accuracy,1);centipawns+=m.cpl
    }
    return {moves:sequence.length,counts,accuracy:Math.round(5*(total/weights+sequence.length/inv))/10,acpl:Math.round(centipawns/sequence.length)}
  }

  // Candidate captures must be legal, not merely geometric attacks.
  // Exclude a free recapture and a pawn already on its way to promotion.
  function offers(m){
    if(m.promotion||m.san.endsWith('#')||m.san.startsWith('O-O')||
       (m.captured==='p'&&m.to[1]===(m.color==='w'?'2':'7')))return [];
    const after=new Chess(m.after),enemy=after.turn(),us=m.color;
    if(!after.board().flat().some(p=>p&&p.color===us&&'nbrq'.includes(p.type)&&after.isAttacked(p.square,enemy)))return [];
    const before=new Chess(m.before),found=[];
    for(const take of after.moves({verbose:true})){
      if(!take.captured||!'nbrq'.includes(take.captured)||take.promotion)continue;
      const indirect=take.to!==m.to;
      const price=value[take.captured]-capture(m);
      if(price<145)continue;
      const ignored=indirect&&before.isAttacked(take.to,enemy);
      const board=new Chess(take.after);
      if(board.isCheckmate()||board.isDraw())continue;
      const returns=board.moves({verbose:true}).filter(r=>r.to===take.to&&r.captured);
      const recovery=Math.max(0,...returns.map(capture));
      if(price-recovery<145)continue;
      found.push({move:uci(take),san:take.san,loose:take.to,type:take.captured,indirect,ignored,price:price-recovery})
    }
    return found.sort((a,b)=>Number(a.indirect)-Number(b.indirect)||b.price-a.price)
  }

  // developed by peymaan abedinpour peymaanabedinpour.ir
  // Detect a non-obvious forced continuation. Never inspect what the
  // opponent happened to play. Follow only the independent analysis PV.
  function motif(m,pv,score){
    if(m.san.endsWith('#')||m.san.startsWith('O-O')||m.promotion)return '';
    const line=pv.trim().split(/\s+/);
    if(line[0]!==uci(m)||line.length<3)return '';
    const pos=new Chess(m.before),quiet=!m.captured&&!m.san.includes('+');
    let balance=0,low=0,delayed=false,forcing=0,last='';
    for(let j=0;j<Math.min(line.length,7);j++){
      let mv;
      try{mv=pos.move(line[j])}catch{return ''}
      const ours=mv.color===m.color;
      balance+=capture(mv)*(ours?1:-1);
      if(!ours){
        low=Math.min(low,balance);
        if(j>=3 && balance<=-145 && mv.captured && mv.captured!=='p')delayed=true;
      }else if(j>0&&(pos.isCheck()||mv.promotion||mv.captured&&mv.to!==last))forcing++;
      last=mv.to;
      if(pos.isCheckmate()){
        if(ours&&j>=2&&quiet&&mate(score)&&score>0)return 'quietMate';
        if(ours&&j>=2&&low<=-145)return 'decoy';
        break
      }
    }
    if(quiet&&delayed&&forcing>=1&&score>=25)return 'prelude';
    if(quiet&&forcing>=2&&balance>=215&&score>75&&line.length>=5)return 'combination';
    return ''
  }

  // Only one review probe is active, even if a short rating sample is running.
  let queue=Promise.resolve();
  class Session{
    constructor(root,moves,mode,source='',engine='pymn'){
      this.engine=engine;
      this.book=bookSet(source,moves,root);this.fixed=14;this.timeline=new Map();
      this.root=root;this.mode=mode;// The play screen uses "before" for the two clocks. Keep a separate FEN timeline.
      this.moves=moves.map((m,i)=>({...m,before:i?moves[i-1].after:root}));this.path=moves.map(m=>m.uci||uci(m));
      this.key=root+'|'+this.path.join(' ');this.cancelled=false;this.waiting=null;
      this.cache=new Map();this.serial=0;this.worker=null;
      this.draws=new Set();
      const seen=new Map();
      for(let i=0;i<=moves.length;i++){
        const fen=i?moves[i-1].after:root;
        const key=fen.split(' ').slice(0,4).join(' ');
        const n=(seen.get(key)||0)+1;seen.set(key,n);
        if(n>=3||Number(fen.split(' ')[4])>=100)this.draws.add(i)
      }
    }
    close(){
      this.cancelled=true;this.worker?.terminate();this.worker=null;
      if(this.waiting)this.waiting.fail(Error('cancelled'));
    }
    async open(){
      const worker=this.engine==='sf19'?await localStockfish19():await spawnPymn(this.mode,()=>{},true);
      if(this.cancelled){worker.terminate();throw Error('cancelled')}
      this.worker=worker;
      return this.receive('ready',null)
    }
    receive(kind,payload){
      return new Promise((resolve,reject)=>{
        const w=this.worker;
        const release=()=>{clearTimeout(timer);this.waiting=null;w.onmessage=null;w.onerror=null};
        const fail=e=>{release();reject(e)};
        const timer=setTimeout(()=>fail(Error('timeout')),600000);
        this.waiting={fail};
        w.onerror=e=>{e.preventDefault();fail(Error('worker'))};
        w.onmessage=({data:d})=>{
          if(d.type==='error'){fail(Error(d.message));return}
          if(d.type!==kind||payload&&d.id!==payload.id)return;
          release();resolve(d)
        };
        if(payload)w.postMessage(payload)
      })
    }
    at(i){return i?this.moves[i-1].after:this.root}
    async probe(i,nodes=15000,only='',multi=1,atDepth=0){
      if(this.cancelled)throw Error('cancelled');
      const key=i+'|'+only+'|'+multi+'|'+atDepth,held=this.cache.get(key);
      if(held&&held.budget>=nodes)return held;
      const b=new Chess(this.at(i));
      if(!only&&i===this.moves.length&&(b.isGameOver()||this.draws.has(i))){
        const v=b.isCheckmate()?-20000:0;
        return {v,best:'',pv:'',depth:0,terminal:true}
      }
      const enqueue=queue.then(()=>{
        if(this.cancelled)throw Error('cancelled');
        return this.receive('probe',{id:++this.serial,probe:true,root:this.root,path:this.path.slice(0,i).join(' '),nodes,only,multi,atDepth})
      });
      queue=enqueue.catch(()=>{});
      const d=await enqueue;
      if(!d.score||!d.pv||!d.uci||d.uci==='0000')throw Error('no legal review line');
      const best=d.pv.split(' ')[0];
      if(only&&!only.split(' ').includes(best))throw Error('unexpected reply');
      const result={other:d.secondary?.pv?.split(" ")[0],v:cp(d.score),pv:d.pv,depth:d.depth,best,second:d.secondary?.score&&d.secondary.depth===d.depth&&d.secondary.pv?.split(" ")[0]!==best?cp(d.secondary.score):null,budget:nodes};
      this.cache.set(key,result);
      return result
    }
    // developed by peymaan abedinpour peymaanabedinpour.ir
    async verify(i,options,initial){
      const m=this.moves[i],chosen=this.path[i],board=new Chess(m.before);
      if(board.moves().length<2)return null;
      const principal=await this.probe(i,0,'',2,this.fixed+1);
      if(principal.v < -35||principal.best!==chosen||principal.depth<=this.fixed&&!mate(principal.v))return null;
      const played=await this.probe(i+1,0,'',1,this.fixed+1);
      const score=-played.v,unique=principal.second!==null&&principal.best===chosen&&
        cost(principal.v,principal.second)>=7.0;
      if(score < -35||played.terminal||cost(principal.v,score)>2.65)return null;
      if(principal.best!==chosen&&(principal.v-score>24||mate(principal.v)))return null;
      if(mate(principal.v)&&!mate(score))return null;
      const easy=principal.second!==null&&principal.second>225&&principal.v>260;
      const sorted=options.slice().sort((x,y)=>Number(y.move===played.best)-Number(x.move===played.best));
      for(const option of sorted.slice(0,3)){
        if(option.ignored&&(!unique||score<55||!m.san.includes('+')&&!m.captured))continue;
        if(easy&&(!mate(score)||mate(principal.second)))continue;
        const take=await this.probe(i+1,0,option.move,1,this.fixed+1);
        if(take.v>38||cost(score,-take.v)>3.5)continue;
        // A refused offer may be the most important move in an otherwise
        // equal position if accepting it loses. Require concrete compensation.
        if(score<30 && -take.v<90 && !unique && !(option.move===played.best&&option.price>=255&&score>=0))continue;
        const pos=new Chess(m.after),tokens=take.pv.trim().split(/\s+/);
        let balance=capture(m),refund=false,finish=false,changedTarget=false;
        for(let j=0;j<Math.min(6,tokens.length);j++){
          const q=pos.move(tokens[j]);
          balance+=capture(q)*(q.color===m.color?1:-1);
          if(q.color===m.color){
            if(pos.isCheckmate()){finish=true;break}
            if(j===1&&balance>-130){
              // Only an actual deflection into forced mate can justify
              // an immediate material refund on a different square.
              if(q.to!==option.loose&&mate(-take.v)&&-take.v>0)changedTarget=true;
              else {refund=true;break}
            }
            if(j===3&&balance>-130&&!unique&&!pos.isCheck()&&!mate(-take.v)){refund=true;break}
          }
        }
        if(refund||tokens.length<2||changedTarget&&!finish)continue;
        return {offer:{...option,line:notation(m.after,take.pv),replyScore:-take.v},principal,played}
      }
      if(!easy&&unique&&principal.best===chosen&&principal.depth>=5&&principal.v>=25&&score>=18){
        const idea=motif(m,principal.pv,principal.v);
        if(idea&&idea===initial&&cost(principal.v,principal.second)>=
          (idea==='combination'?12:7))return {idea,principal,played}
      }
      return null
    }


    async position(i){
      if(!this.timeline.has(i)){
        const a=await this.probe(i,0,'',1,this.fixed);
        this.timeline.set(i,a)
      }
      return this.timeline.get(i)
    }
    async grade(i){
      const m=this.moves[i],chosen=this.path[i],side=m.color,sign=side==='w'?1:-1;
      const timeline=await this.position(i),b=await this.position(i+1),book=this.book.has(i+1);
      const prev=this.moves[i-1],recapture=!!m.captured&&!!(prev?.captured||prev?.promotion)&&prev.to===m.to;
      const reply=m.captured?new Chess(m.after):null;
      // A queen exchange can finish on a different square after an intermediate check.
      const refund=m.captured==='q'&&prev?.captured==='q'&&m.piece!=='q';
      const routine=recapture||refund||!!reply&&(m.piece==='k'||(!reply.isAttacked(m.to,reply.turn())&&value[m.captured]>=value[m.piece]));
      const locked=timeline.v===0&&b.v===0&&new Chess(m.before).board().flat().filter(Boolean).length<=5;
      const board=new Chess(m.before),forced=board.moves().length===1;
      const middle=i>=20&&i<80&&board.board().flat().filter(Boolean).length>=13;
      // Grade the player's move against the engine's candidate at the SAME
      // root, depth and search iteration. Keep the chart independent.
      let a=timeline,exact=a.best===chosen,vAfter=a.v,second=null,offer=null,idea='',unscored=false;
      if(!book&&!exact){
        const pair=await this.probe(i,0,timeline.best+' '+chosen,2,this.fixed);
        if(pair.best===chosen&&pair.other===timeline.best&&pair.second!==null){a=pair;exact=true;vAfter=pair.v}
        else if(pair.other===chosen&&pair.second!==null){a=pair;vAfter=pair.second}
        else unscored=true
      }
      const shorter=!exact&&vAfter< -15000&&vAfter<a.v;
      const loss=book||exact||unscored?0:Math.max(shorter?5:0,cost(a.v,vAfter));
      // A scout can reject a candidate, never award a NAG. Only the same
      // full-depth pair can confirm a genuinely unique first choice.
      if(!book&&!forced&&!routine&&exact&&timeline.best===chosen&&a.v>=-35&&vAfter>=-65&&loss<2.5){
        const options=b.terminal?[]:offers(m),initial=!b.terminal&&a.v>=20?motif(m,a.pv,a.v):'';
        if(options.length||initial){
          const it=await this.verify(i,options,initial);
          if(it){offer=it.offer||null;idea=it.idea||''}
        }
        if(!offer&&!idea&&new Chess(m.before).moves().length>1){
          const scout=await this.probe(i,0,'',2,Math.min(9,this.fixed));
          if(scout.second!=null&&(scout.v-scout.second>=45||cost(scout.v,scout.second)>=4.5||mate(scout.v))){
            const tie=await this.probe(i,0,'',2,this.fixed);
            if(tie.best===chosen&&tie.second!=null&&tie.depth===a.depth&&
               (tie.v-tie.second>=120||cost(tie.v,tie.second)>=10))second=tie.second
          }
        }
      }
      const grade=book||unscored?'good':offer||idea?'brilliant':label(loss,exact,a.v,vAfter,second);
      const cpl=book||unscored||exact?0:Math.max(0,clamp(a.v,-1000,1000)-clamp(vAfter,-1000,1000));
      const best=new Chess(m.before).move(a.best);
      return {ply:i+1,side,grade,book,offer,idea,uci:chosen,san:m.san,display:number(m,m.before),
        best:a.best,suggestion:best.san,pv:a.pv.split(' ').slice(0,8),line:notation(m.before,a.pv),
        whiteBefore:sign*timeline.v,whiteAfter:-sign*b.v,delta_cp:book||unscored?null:Math.max(0,a.v-vAfter),rootBest:a.v,rootPlayed:vAfter,rootDepth:a.depth,recapture,routine,locked,middle,forced,unscored,depth:timeline.depth,afterDepth:b.depth,second,loss:Math.round(loss*10)/10,accuracy:vAfter< -15000&&vAfter<a.v?Math.min(95,accuracy(loss)):accuracy(loss),cpl}
    }
    async run(record,step){
      await this.open();
      if(record.rows.length&&record.boundary?.ply===record.rows.length)this.timeline.set(record.rows.length,record.boundary.evaluation);
      for(let i=record.rows.length;i<this.moves.length;i++){
        const row=await this.grade(i);
        if(this.cancelled)throw Error('cancelled');
        record.rows.push(row);this.timeline.delete(i);
        record.boundary={ply:i+1,evaluation:this.timeline.get(i+1)};
        for(const k of this.cache.keys())if(Number(k.split('|')[0])<=i)this.cache.delete(k);
        await step(row)
      }
      if(this.cancelled)throw Error('cancelled');
      record.activeStats={w:stats(record.rows,"w","middle"),b:stats(record.rows,"b","middle")};
      record.stats={w:stats(record.rows,'w'),b:stats(record.rows,'b')};
      delete record.boundary;record.complete=true;record.finishedAt=Date.now();
      return record
    }
  }
  const versionFor=id=>id==='sf19'?'stockfish-19.0.2-lite-root-d14':version;
  const engineName=id=>id==='sf19'?'Stockfish 19 Lite':'PYMN 7.2';
  return {Session,version,versionFor,engineName,stats,chance,notation,offers,label,bookSet}
})();

// developed by peymaan abedinpour peymaanabedinpour.ir
// Separate UCI endpoint for post-game review. No access to either playing worker.
async function localStockfish19(){
 if(!globalThis.WebAssembly)throw Error('Stockfish 19 requires WebAssembly');
 const url=new URL('assets/stockfish-19-lite-single.js',document.baseURI);
 const resources=[];
 async function loadFileEngine(){
  if(!globalThis.SF19File)await new Promise((ok,fail)=>{
   const t=document.createElement('script');t.src='./assets/sf-file.js';t.onload=()=>{t.remove();ok()};t.onerror=fail;document.head.appendChild(t)
  });
  // file:// workers have an opaque origin. Serve only the embedded WASM
  // to this particular worker, without relying on a cross-origin blob fetch.
  const bootstrap='const bytes19=Uint8Array.from(atob("'+SF19File[0]+'"),c=>c.charCodeAt(0));self.fetch=async function(input){if(input!=="local19.wasm")throw Error("unknown resource");return new Response(bytes19,{headers:{"Content-Type":"application/wasm"}})};\n';
  const code=Uint8Array.from(atob(SF19File[1]),c=>c.charCodeAt(0));
  resources.push(URL.createObjectURL(new Blob([bootstrap,code],{type:'text/javascript'})));
  return resources[0]+'#local19.wasm'
 }
 const endpoint=new Worker(location.protocol==='file:'?await loadFileEngine():url,{name:'Stockfish 19 | review'});
 let current=null,identified=false,ready=false,closed=false,multi=1,received=new Map();
 function signal(data){if(!closed)port.onmessage?.({data})}
 const send=t=>endpoint.postMessage(t);
 const port={
  terminate(){closed=true;current=null;endpoint.terminate();resources.forEach(v=>URL.revokeObjectURL(v));received.clear()},
  postMessage(d){
   if(!ready||current||!d?.probe||!/^[1-8prnbqkPRNBQK\/ wba-h0-9-]+$/.test(d.root)||!/^[a-h1-8qnrb ]*$/.test(d.path||'')||!/^[a-h1-8qnrb ]*$/.test(d.only||''))throw Error('Invalid UCI probe');
   current=d;received.clear();
   const count=d.multi===2?2:1;
   if(count!==multi){multi=count;send('setoption name MultiPV value '+multi)}
   send('position fen '+d.root+(d.path?' moves '+d.path:''));
   const limit=d.atDepth?'depth '+Math.min(30,Math.max(1,d.atDepth|0)):'nodes '+Math.max(1,d.nodes|0);
   send('go '+limit+(d.only?' searchmoves '+d.only:''))
  }
 };
 endpoint.onmessage=({data})=>{
  const t=String(data).trim();
  if(t.startsWith('id name '))identified=/\bStockfish 19\b/i.test(t);
  if(t==='uciok'){
   if(!identified){signal({type:'error',message:'Wrong Stockfish build'});return}
   send('setoption name Hash value 16');send('ucinewgame');send('isready');return
  }
  if(t==='readyok'&&!ready){ready=true;signal({type:'ready',mode:'sf19'});return}
  if(!current)return;
  if(t.startsWith('info depth ')&&t.includes(' pv ')&&!/\b(upperbound|lowerbound)\b/.test(t)){
   const fields=t.split(' '),get=k=>Number(fields[fields.indexOf(k)+1]||0);
   const depth=get('depth'),index=get('multipv')||1,score=t.match(/\bscore (cp|mate) (-?\d+)/);
   if(score&&depth){
    const group=received.get(depth)||[];
    group[index-1]={depth,seldepth:get('seldepth'),score:score[1]+' '+score[2],nodes:get('nodes'),pv:t.split(' pv ')[1].trim()};
    received.set(depth,group)
   }
  }
  if(t.startsWith('bestmove ')){
   const {id}=current;current=null;
   const complete=Array.from(received.values()).reverse();
   const line=complete.find(g=>g[0]&&(multi===1||g[1]))||complete.find(g=>g[0]);
   if(!line){signal({type:'error',message:'No scored principal variation'});return}
   signal({type:'probe',id,...line[0],secondary:line[1]||null,uci:line[0].pv.split(' ')[0]})
  }
 };
 endpoint.onerror=e=>port.onerror?.(e);
 send('uci');return port
}


// developed by peymaan abedinpour peymaanabedinpour.ir
// Copyright (c) 2026 Peymaan Abedinpour. All rights reserved. Proprietary PYMN code.
// All scores used for grading are from the mover's point of view.
// Stored chart values are always from White's point of view.
const PymnReview=(()=>{
  const {Chess}=BoardRules, value={p:100,n:320,b:335,r:510,q:960,k:0};
  const version='6.4.1', clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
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
  function label(loss,exact,a,b){
    if(exact)return 'best';
    if(loss>=20 || (b<=-19999 && a>-350 && !mate(a)))return 'blunder';
    if(loss>=10)return 'mistake';
    if(loss>=5)return 'inaccuracy';
    if(loss<=1.3)return 'excellent';
    return 'good'
  }
  function stats(rows,side){
    const sequence=rows.filter(m=>m.side===side),counts={};
    for(const m of sequence)counts[m.grade]=(counts[m.grade]||0)+1;
    if(!sequence.length)return {moves:0,counts,accuracy:null,acpl:null};
    // Lichess publishes the win-chance and accuracy curves. Combine
    // volatility-weighted and harmonic means over local windows.
    const width=clamp(Math.floor(rows.length/10),2,8);
    let total=0,weights=0,inv=0,centipawns=0;
    const p=rows.length?[chance(rows[0].whiteBefore),...rows.map(r=>chance(r.whiteAfter))]:[];
    for(const m of sequence){
      const end=Math.min(p.length,Math.max(width,m.ply+1));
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

  class Session{
    constructor(root,moves,mode){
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
      const worker=await spawnPymn(this.mode);
      if(this.cancelled){worker.terminate();throw Error('cancelled')}
      this.worker=worker;
      return this.receive('ready',null)
    }
    receive(kind,payload){
      return new Promise((resolve,reject)=>{
        const w=this.worker;
        const release=()=>{clearTimeout(timer);this.waiting=null;w.onmessage=null;w.onerror=null};
        const fail=e=>{release();reject(e)};
        const timer=setTimeout(()=>fail(Error('timeout')),60000);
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
    async probe(i,nodes=15000,only='',multi=1){
      if(this.cancelled)throw Error('cancelled');
      const key=i+'|'+only+'|'+multi,held=this.cache.get(key);
      if(held&&held.budget>=nodes)return held;
      const b=new Chess(this.at(i));
      if(!only&&i===this.moves.length&&(b.isGameOver()||this.draws.has(i))){
        const v=b.isCheckmate()?-20000:0;
        return {v,best:'',pv:'',depth:0,terminal:true}
      }
      const d=await this.receive('probe',{id:++this.serial,probe:true,root:this.root,
        path:this.path.slice(0,i).join(' '),nodes,only,multi});
      if(!d.score||!d.pv||!d.uci||d.uci==='0000')throw Error('no legal review line');
      const best=d.pv.split(' ')[0];
      if(only&&only!==best)throw Error('unexpected reply');
      const result={v:cp(d.score),pv:d.pv,depth:d.depth,best,second:d.secondary?.score?cp(d.secondary.score):null,budget:nodes};
      this.cache.set(key,result);
      return result
    }
    // developed by peymaan abedinpour peymaanabedinpour.ir
    async verify(i,options,initial){
      const m=this.moves[i],chosen=this.path[i],board=new Chess(m.before);
      if(board.moves().length<2)return null;
      const principal=await this.probe(i,80000,'',2);
      if(principal.v < -55)return null;
      const played=await this.probe(i+1,61000);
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
        const take=await this.probe(i+1,55000,option.move);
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


    async grade(i){
      const m=this.moves[i],chosen=this.path[i],side=m.color,sign=side==='w'?1:-1;
      let a=await this.probe(i),b=await this.probe(i+1),offer=null,idea='';
      if(a.best!==chosen&&(cost(a.v,-b.v)>4||mate(a.v)!==mate(b.v))){
        a=await this.probe(i,47000);b=await this.probe(i+1,36000)
      }
      if(!b.terminal && a.v>=-100 && (a.best===chosen||cost(a.v,-b.v)<3.6)){
        const options=offers(m);
        const initial=a.best===chosen&&a.v>=20?motif(m,a.pv,a.v):'';
        if(options.length||initial){
          const it=await this.verify(i,options,initial);
          if(it){offer=it.offer||null;idea=it.idea||'';a=it.principal;b=it.played}
          else b=await this.probe(i+1)
        }
      }
      const exact=a.best===chosen;
      const vAfter=mate(b.v)?-b.v-(b.v<0?1:0):-b.v;
      const loss=exact?0:cost(a.v,vAfter);
      const grade=offer||idea?'brilliant':label(loss,exact,a.v,vAfter);
      const cpl=exact?0:Math.max(0,clamp(a.v,-1000,1000)-clamp(vAfter,-1000,1000));
      const best=new Chess(m.before).move(a.best);
      return {ply:i+1,side,grade,offer,idea,uci:chosen,san:m.san,display:number(m,m.before),
        best:a.best,suggestion:best.san,pv:a.pv.split(' ').slice(0,8),line:notation(m.before,a.pv),
        whiteBefore:sign*a.v,whiteAfter:sign*vAfter,depth:a.depth,loss:Math.round(loss*10)/10,accuracy:accuracy(loss),cpl}
    }
    async run(record,step){
      await this.open();
      for(let i=record.rows.length;i<this.moves.length;i++){
        const row=await this.grade(i);
        if(this.cancelled)throw Error('cancelled');
        record.rows.push(row);
        for(const k of this.cache.keys())if(Number(k.split('|')[0])<=i)this.cache.delete(k);
        await step(row)
      }
      if(this.cancelled)throw Error('cancelled');
      record.stats={w:stats(record.rows,'w'),b:stats(record.rows,'b')};
      record.complete=true;record.finishedAt=Date.now();
      return record
    }
  }
  return {Session,version,stats,chance,notation,offers}
})();

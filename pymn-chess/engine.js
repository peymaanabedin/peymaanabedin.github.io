/* PYMN 7.1 | Copyright (c) 2026 Peymaan Abedinpour. All rights reserved. No use or copying without prior written authorization. See LICENSES.txt. */
// developed by peymaan abedinpour peymaanabedinpour.ir
/* One worker per game. Its transport cannot block the board UI. */
function pymnThread(mode) {
  'use strict';
  let api, active = 0, last,style='PYMN',opponent='Auto', probing=false, principal, secondary, multi=1;
  const encoder = new TextEncoder(), decoder = new TextDecoder();
  const env = {
    entropy() {return crypto.getRandomValues(new Uint32Array(1))[0]},
    millis() {return performance.now()},
    say(ptr,len) {
      const t = decoder.decode(new Uint8Array(api.memory.buffer, ptr, len));
      if(t.startsWith('info string pymn archive'))self.inBook=true;else if(t.startsWith('info string pymn head-to-head'))self.h2h=true;else if(t.startsWith('info depth ')){
        const score=t.match(/score (cp|mate) (-?\d+)/),depth=t.match(/depth (\d+)/),nodes=t.match(/nodes (\d+)/);
        last={depth:+depth[1],score:score?score[1]+' '+score[2]:'',nodes:Number(nodes?.[1]||0),pv:(t.split(' pv ')[1]||'').trim()};
        if(probing){
          const index=Number(t.match(/ multipv (\d+)/)?.[1]||1);
          if(index===1)principal=last;
          if(index===2)secondary=last;
        } else if(last.depth>1) postMessage({type:'thinking',id:active,depth:last.depth});
      } else if(t.startsWith('bestmove ')) postMessage(probing?{type:'probe',id:active,uci:t.split(' ')[1],...principal,secondary}:{type:'move',id:active,uci:t.split(' ')[1],style,source:self.inBook?(self.h2h?'h2h':'archive'):'search',...last});
      else if(t.startsWith('info string Invalid')) throw new Error(t);
    }
  };
  function cmd(line){
    const src=encoder.encode(line);
    if(src.length>=65536)throw Error('UCI input too long');
    new Uint8Array(api.memory.buffer, api.inbox(), src.length).set(src);
    api.send_uci(src.length);
  }
  try{
    if(mode==='fast'){
      const data=atob(self.pymnFast),bytes=new Uint8Array(data.length);
      for(let i=0;i<bytes.length;i++)bytes[i]=data.charCodeAt(i);
      api=new WebAssembly.Instance(new WebAssembly.Module(bytes),{env}).exports;
      self.pymnFast=null;
    }else{
      api=self.pymnPure(env);
    }
    cmd('uci');cmd('setoption name Show Ideas value true');cmd('setoption name Threads value 1');cmd('ucinewgame');cmd('isready');
    onmessage=({data:d})=>{
      try{
        if(d.newGame){cmd('ucinewgame');cmd('isready');return}
        active=d.id;last={};self.inBook=self.h2h=false;probing=!!d.probe;
        if(probing){
          // Review runs in a separate worker. Use the same evaluation as the
          // game, suppress practical tie-breaks and constrain the search by nodes.
          principal=secondary=null;
          if(!self.reviewReady){
            cmd('setoption name UCI_AnalyseMode value true');
            cmd('setoption name OwnBook value false');
            cmd('setoption name Variety value 0');
            self.reviewReady=true;
          }
          if(multi!==(d.multi||1)){multi=d.multi||1;cmd('setoption name MultiPV value '+multi)}
          cmd('position fen '+d.root+(d.path?' moves '+d.path:''));
          cmd('go nodes '+d.nodes+(d.only?' searchmoves '+d.only:''));
          return;
        }
        if(d.style && d.style!==style && ['PYMN','Fischer','Kasparov','Karpov','Carlsen','Alekhine','Tal'].includes(d.style)){
          cmd('setoption name Character value '+d.style);style=d.style;
        }
        if((d.versus||'Auto')!==opponent){
          opponent=d.versus||'Auto';cmd('setoption name Opponent value '+opponent)
        }
        if(d.fixed)cmd('setoption name Variety value 0');
        cmd((d.fen?'position fen '+d.fen:'position startpos')+(d.moves.length?' moves '+d.moves.join(' '):''));
        cmd(d.fixed?'go depth '+d.fixed:'go wtime '+Math.max(1,Math.floor(d.w))+' btime '+Math.max(1,Math.floor(d.b))+' winc 0 binc 0');
      }catch(e){postMessage({type:'error',message:String(e)})}
    };
    postMessage({type:'ready',mode});
  }catch(e){postMessage({type:'error',message:String(e)})}
}
const runtimeLoads={};
async function spawnPymn(mode) {
  if(!runtimeLoads[mode]){
    runtimeLoads[mode]=new Promise((resolve,reject)=>{
      const s=document.createElement('script');
      s.src='assets/pymn-'+mode+'.js';
      s.onload=resolve;
      s.onerror=()=>{delete runtimeLoads[mode];reject(Error('Engine bundle unavailable'))};
      document.head.append(s);
    });
  }
  await runtimeLoads[mode];
  const code=(mode==='fast'?"self.pymnFast='"+globalThis.pymnFast+"';":'self.pymnPure='+globalThis.pymnPure.toString()+';')+
    '\n('+pymnThread.toString()+')('+JSON.stringify(mode)+');';
  const link=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
  try{return new Worker(link,{name:'pymn 7.1'})}finally{setTimeout(()=>URL.revokeObjectURL(link),1500)}
}


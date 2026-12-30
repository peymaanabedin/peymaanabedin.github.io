// developed by peymaan abedinpour peymaanabedinpour.ir
/* One worker per game. Its transport cannot block the board UI. */
function pymnThread(mode) {
  'use strict';
  let api, active = 0, last,style='Brilliant';
  const encoder = new TextEncoder(), decoder = new TextDecoder();
  const env = {
    entropy() {return crypto.getRandomValues(new Uint32Array(1))[0]},
    millis() {return performance.now()},
    say(ptr,len) {
      const t = decoder.decode(new Uint8Array(api.memory.buffer, ptr, len));
      if(t.startsWith('info depth ')){
        const score=t.match(/score (cp|mate) (-?\d+)/),depth=t.match(/depth (\d+)/),nodes=t.match(/nodes (\d+)/);
        last={depth:+depth[1],score:score?score[1]+' '+score[2]:'',nodes:Number(nodes?.[1]||0),pv:(t.split(' pv ')[1]||'').trim()};
        if(last.depth>1) postMessage({type:'thinking',id:active,depth:last.depth});
      } else if(t.startsWith('bestmove ')) postMessage({type:'move',id:active,uci:t.split(' ')[1],style,...last});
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
    cmd('uci');cmd('setoption name Threads value 1');cmd('ucinewgame');cmd('isready');
    onmessage=({data:d})=>{
      try{
        if(d.newGame){cmd('ucinewgame');cmd('isready');return}
        active=d.id;last={};
        if(d.style && d.style!==style && ['Brilliant','Artist','Romantic','Maestro','Classical'].includes(d.style)){
          cmd('setoption name Style value '+d.style);style=d.style;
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
  try{return new Worker(link,{name:'pymn 6.1'})}finally{setTimeout(()=>URL.revokeObjectURL(link),1500)}
}


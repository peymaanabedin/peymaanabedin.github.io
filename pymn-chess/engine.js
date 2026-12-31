// developed by peymaan abedinpour peymaanabedinpour.ir
// Copyright (c) 2026 Peymaan Abedinpour. All rights reserved. Proprietary PYMN code.
/* One worker per game. Its transport cannot block the board UI. */
function pymnThread(mode) {
  'use strict';
  let api, active = 0, last,style='Brilliant', probing=false, principal, secondary, multi=1;
  const encoder = new TextEncoder(), decoder = new TextDecoder();
  const env = {
    entropy() {return crypto.getRandomValues(new Uint32Array(1))[0]},
    millis() {return performance.now()},
    say(ptr,len) {
      const t = decoder.decode(new Uint8Array(api.memory.buffer, ptr, len));
      if(t.startsWith('info depth ')){
        const score=t.match(/score (cp|mate) (-?\d+)/),depth=t.match(/depth (\d+)/),nodes=t.match(/nodes (\d+)/);
        last={depth:+depth[1],score:score?score[1]+' '+score[2]:'',nodes:Number(nodes?.[1]||0),pv:(t.split(' pv ')[1]||'').trim()};
        if(probing){
          const index=Number(t.match(/ multipv (\d+)/)?.[1]||1);
          if(index===1)principal=last;
          if(index===2)secondary=last;
        } else if(last.depth>1) postMessage({type:'thinking',id:active,depth:last.depth});
      } else if(t.startsWith('bestmove ')) postMessage(probing?{type:'probe',id:active,uci:t.split(' ')[1],...principal,secondary}:{type:'move',id:active,uci:t.split(' ')[1],style,...last});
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
    if(self.pymnModule){
      api=new WebAssembly.Instance(self.pymnModule,{env}).exports;
    }else if(mode==='fast'){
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
        active=d.id;last={};probing=!!d.probe;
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
        if(d.style && d.style!==style && ['Brilliant','Artist','Romantic','Maestro','Classical'].includes(d.style)){
          cmd('setoption name Style value '+d.style);style=d.style;
        }
        cmd('setoption name Variety value '+(d.fixed?0:d.moves.length<2?55:39));cmd('setoption name Risk value '+(d.moves.length<2&&!d.fixed?65:54));
        cmd((d.fen?'position fen '+d.fen:'position startpos')+(d.moves.length?' moves '+d.moves.join(' '):''));
        cmd(d.fixed?'go depth '+d.fixed:'go wtime '+Math.max(1,Math.floor(d.w))+' btime '+Math.max(1,Math.floor(d.b))+' winc 0 binc 0');
      }catch(e){postMessage({type:'error',message:String(e)})}
    };
    postMessage({type:'ready',mode});
  }catch(e){postMessage({type:'error',message:String(e)})}
}
// developed by peymaan abedinpour peymaanabedinpour.ir

/* PYMN 7.1 | Copyright (c) 2026 Peymaan Abedinpour. All rights reserved. No use or copying without prior written authorization. See LICENSES.txt. */
// developed by peymaan abedinpour peymaanabedinpour.ir
/* One worker per game. Its transport cannot block the board UI. */
function masterThread(mode) {
  'use strict';
  let api,sample=null, support=0, active = 0, last,style='PYMN',opponent='Auto', probing=false, principal, secondary, multi=1;
  const encoder = new TextEncoder(), decoder = new TextDecoder();
  const env = {
    entropy() {return crypto.getRandomValues(new Uint32Array(1))[0]},
    millis() {return performance.now()},
    say(ptr,len) {
      const t = decoder.decode(new Uint8Array(api.memory.buffer, ptr, len));
      if(t.startsWith('info string pymn archive')){self.inBook=true;support=Number(t.match(/occurrences (\d+)/)?.[1])||0}else if(t.startsWith('info string pymn head-to-head'))self.h2h=true;else if(t.startsWith('info depth ')){
        const score=t.match(/score (cp|mate) (-?\d+)/),depth=t.match(/depth (\d+)/),nodes=t.match(/nodes (\d+)/);
        last={depth:+depth[1],score:score?score[1]+' '+score[2]:'',nodes:Number(nodes?.[1]||0),pv:(t.split(' pv ')[1]||'').trim()};
        if(probing){
          const index=Number(t.match(/ multipv (\d+)/)?.[1]||1);
          if(index===1)principal=last;
          if(index===2)secondary=last;
        } else if(last.depth>1) postMessage({type:'thinking',id:active,depth:last.depth});
      } else if(t.startsWith('bestmove ')) sample=(probing?{type:'probe',id:active,uci:t.split(' ')[1],...principal,secondary}:{type:'move',id:active,uci:t.split(' ')[1],style,support,source:self.inBook?(self.h2h?'h2h':'archive'):'search',...last});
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
    if(self.pymnModule){api=new WebAssembly.Instance(self.pymnModule,{env}).exports}
    else if(mode==='fast'){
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
        active=d.id;sample=null;support=0;last={};self.inBook=self.h2h=false;probing=!!d.probe;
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
          if(sample)postMessage(sample);return;
        }
        if(d.style && d.style!==style && ['PYMN','Fischer','Kasparov','Karpov','Carlsen','Alekhine','Tal'].includes(d.style)){
          cmd('setoption name Character value '+d.style);style=d.style;
        }
        if((d.versus||'Auto')!==opponent){
          opponent=d.versus||'Auto';cmd('setoption name Opponent value '+opponent)
        }
        // The weights for phase and colour come from the supplied 7.1 model.
        // Retain variety among well-supported lines. Give exact opponents priority.
        const personal=style!=='PYMN'&&!d.fixed;
        const variety=d.fixed?0:personal?(d.moves.length<20?38:d.moves.length<56?24:10):55;
        cmd('setoption name OwnBook value true');
        cmd('setoption name Variety value '+variety);
        cmd((d.fen?'position fen '+d.fen:'position startpos')+(d.moves.length?' moves '+d.moves.join(' '):''));
        cmd(d.fixed?'go depth '+d.fixed:'go wtime '+Math.max(1,Math.floor(d.w))+' btime '+Math.max(1,Math.floor(d.b))+' winc 0 binc 0');
        if(!sample)throw Error('No UCI reply');
        if(personal&&sample.source!=='search'&&Math.min(d.w,d.b)>1800){
          const proposed=sample;
          self.inBook=self.h2h=false;support=0;last={};sample=null;
          cmd('setoption name Variety value 0');
          cmd('go depth 1');
          const usual=sample;
          // Compare counts within the same archive only. Never use a shallow
          // search as a replacement. Keep alternatives near the modal choice.
          sample=usual&&usual.source===proposed.source&&usual.support>0&&
            proposed.support*20<usual.support*11&&(env.entropy()&3)!==0?usual:proposed;
        }
        // developed by peymaan abedinpour peymaanabedinpour.ir
        // Double-check a sparse historical choice using the very same 7.1 instance.
        // Keep its style unless the best defence exposes a clear tactical loss.
        if(personal && mode==='fast' && sample.source!=='search' && sample.support<5 &&
           d.moves.length>=9 && d.moves.length<=42 && Math.min(d.w,d.b)>17000){
          const picked=sample,position=(d.fen?'position fen '+d.fen:'position startpos')+' moves '+d.moves.join(' ');
          const score=x=>{
            const [t,v]=String(x?.score||'').split(' ');
            return !v?NaN:t==='mate'?Math.sign(Number(v))*20000:Number(v)
          };
          const examine=pos=>{
            self.inBook=self.h2h=false;last={};sample=null;support=0;
            cmd(pos);cmd('go movetime '+(Math.min(d.w,d.b)>=90000?44:24));
            return sample
          };
          cmd('setoption name OwnBook value false');
          cmd('setoption name Variety value 0');
          const best=examine(position);
          let choice=picked;
          if(best?.source==='search' && best.uci!==picked.uci && best.uci!=='0000' && best.depth>=5){
            const reply=examine(position+' '+picked.uci);
            if(reply?.source==='search' && reply.depth>=5 && score(best)+score(reply)>=95 && score(reply)>15){
              choice=best
            }
          }
          cmd('setoption name OwnBook value true');
          cmd('setoption name Variety value '+variety);
          sample=choice
        }

        postMessage(sample)
      }catch(e){postMessage({type:'error',message:String(e)})}
    };
    postMessage({type:'ready',mode});
  }catch(e){postMessage({type:'error',message:String(e)})}
}

// developed by peymaan abedinpour peymaanabedinpour.ir
const PymnLoader=(()=>{
 const assets={"pymn": [3521710, "bbb18222714f"], "gm": [4599705, "2e8ea201bd94"]},loads=new Map(),pendingStore=[],scripts=new Map(),packed=new Map();
 function script(file){
  if(!scripts.has(file)){
   const job=new Promise((ok,no)=>{
    const tag=document.createElement('script');tag.src='assets/'+file;tag.async=true;
    tag.onload=()=>{tag.remove();ok()};tag.onerror=()=>{tag.remove();no(Error('missing '+file))};
    document.head.append(tag)
   });
   scripts.set(file,job);job.catch(()=>scripts.delete(file))
  }
  return scripts.get(file)
 }
 async function local(id){
   await script(id+'-local.js');
   const text=globalThis.pymnLocal[id];
   if(Uint8Array.fromBase64)return Uint8Array.fromBase64(text);
   const b=atob(text),data=new Uint8Array(b.length);
   for(let i=0;i<data.length;i++)data[i]=b.charCodeAt(i);
   return data
 }
 async function receive(id,report){
   if(location.protocol==='file:')return local(id);
   const [size]=assets[id],path='assets/'+id+'.data';
   try{
    const r=await (globalThis.pymnPre?.[id]||fetch(path));
    if(!r?.ok||r.status===204)throw Error('invalid engine response');
    let bytes;
    if(r.body?.getReader){
     const reader=r.body.getReader();bytes=new Uint8Array(size);let n=0,pct=0;
     for(;;){
      const {done,value}=await reader.read();if(done)break;
      bytes.set(value,n);n+=value.length;
      const p=Math.floor(n*100/size);if(p!==pct){pct=p;report('download',p)}
     }
     if(n!==size)throw Error('incomplete download')
    }else bytes=new Uint8Array(await r.arrayBuffer());
    if(bytes[0]!==31||bytes[1]!==139||bytes.length!==size)throw Error('missing engine');
    return bytes
   }catch(e){report('fallback');return local(id)}
   finally{if(globalThis.pymnPre)delete globalThis.pymnPre[id]}
 }
 async function unzip(bytes){
   if(typeof DecompressionStream==='function'){
    try{return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')),{headers:{'Content-Type':'application/wasm'}})}catch{}
   }
   await script('inflate.js');return new Response(fflate.gunzipSync(bytes),{headers:{'Content-Type':'application/wasm'}})
 }
 async function prepare(mode,report,id){
   if(!packed.has(id))packed.set(id,receive(id,report));
   const data=await packed.get(id);
   const decode=async bytes=>{
    report('compile');
    const r=await unzip(bytes);
    if(mode==='js'){
     const [raw]=await Promise.all([r.arrayBuffer(),script(id+'-js.js')]);
     return new Uint8Array(raw)
    }
    return WebAssembly.compileStreaming?WebAssembly.compileStreaming(r):WebAssembly.compile(await r.arrayBuffer())
   };
   let result;
   try{result=await decode(data)}catch(e){packed.delete(id);throw e}
   if(location.protocol!=='file:'&&'caches' in globalThis&&'serviceWorker' in navigator&&!navigator.serviceWorker.controller){
    const key='pymn6@'+new URL('./',document.baseURI).href+'@start-'+assets[id][1];
    pendingStore.push(caches.open(key).then(cache=>cache.put(new URL('assets/'+id+'.data',document.baseURI).href,new Response(data,{headers:{'Content-Type':'application/octet-stream'}}))).catch(()=>{}))
   }
   return result
 }
 function load(mode,report,id){
  const key=id+mode;
  if(!loads.has(key)){
   const job=prepare(mode,report,id);
   loads.set(key,job);job.catch(()=>{loads.delete(key);packed.delete(id)})
  }
  return loads.get(key)
 }

 function begin(){
  const host=$('start');host.dataset.loading='true';host.setAttribute('aria-busy','true');
  host.classList.remove('canRetry');host.disabled=true;
  report('start')
 }
 function report(phase,percent){
  const label=phase==='download'?'دریافت موتور  '+Number(percent).toLocaleString('fa-IR')+'٪':
   phase==='compile'?'آماده‌سازی موتور…':phase==='worker'?'راه‌اندازی موتور…':phase==='fallback'?'بارگذاری نسخهٔ سازگار…':'در حال بارگذاری موتور…';
  $('start').querySelector('span').textContent=label;
  $('start').style.setProperty('--loaded',phase==='download'?percent+'%':phase==='compile'||phase==='worker'?'100%':'0%');
  $('engineStatus').textContent=label
 }
 function finish(failed=false){
  const start=$('start');delete start.dataset.loading;start.removeAttribute('aria-busy');start.classList.toggle('canRetry',failed);
  start.querySelector('span').textContent=failed?'تلاش دوباره برای بارگذاری':pref.duel?'شروع مسابقه':'شروع بازی';
  start.disabled=false
 }
 return {load,begin,report,finish,settle:()=>Promise.all(pendingStore)}
})();
async function spawnPymn(mode,report=()=>{},gm=false) {
  const id=gm?'gm':'pymn',thread=gm?masterThread:pymnThread;
  if(!['js','fast'].includes(mode))throw Error('Unknown runtime');
  const compiled=await PymnLoader.load(mode,report,id);report('worker');
  let code;
  if(mode==='fast')code='onmessage=ev=>{self.pymnModule=ev.data;('+thread.toString()+')("fast")}';
  else code='onmessage=ev=>{self.pymnBinary=ev.data;self.pymnPure='+(gm?globalThis.pymnGMPure:globalThis.pymnPure).toString()+';('+thread.toString()+')("js");self.pymnBinary=null}';
  code='let started=0;const reply=self.postMessage.bind(self);self.addEventListener("message",()=>{started=performance.now()});self.postMessage=(msg,...args)=>{if(msg.type==="move")msg.spent=performance.now()-started;reply(msg,...args)};'+code;
  const link=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
  let instance;
  try{
   instance=new Worker(link,{name:gm?'pymn 7.1':'pymn 6.3'});
   if(compiled)instance.postMessage(compiled);
   return instance
  }catch(e){instance?.terminate();throw e}
  finally{setTimeout(()=>URL.revokeObjectURL(link),1500)}
}




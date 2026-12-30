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
        if(d.fixed)cmd('setoption name Variety value 0');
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
        postMessage(sample)
      }catch(e){postMessage({type:'error',message:String(e)})}
    };
    postMessage({type:'ready',mode});
  }catch(e){postMessage({type:'error',message:String(e)})}
}

const PymnLoader=(()=>{
 const prefix='pymn6@'+new URL('./',document.baseURI).href+'@start-';
 const sizes={"pymn": 4695834, "gm": 6133106},hashes={"pymn": "26242b98ef1e", "gm": "97c39bc03da3"};
 const compatible=location.protocol!=='file:'&&typeof DecompressionStream==='function'&&typeof WebAssembly==='object';
 const loads=new Map();
 const pendingStore=[];
 function packFile(mode,id){
  return new Promise((resolve,reject)=>{
   const s=document.createElement('script');
   s.src='assets/'+id+'-'+mode+'.js';s.async=true;
   s.onload=()=>resolve(null);
   s.onerror=()=>{s.remove();reject(Error('Engine bundle unavailable'))};
   document.head.append(s)
  })
 }
 async function unpack(report,id){
  const packed='assets/'+id+'-packed.js',key=prefix+hashes[id];
  const response=await fetch(packed,{cache:'default'});
  if(!response.ok||response.status===204)throw Error('Engine response '+response.status);
  const size=sizes[id];
  let data;
  if(response.body?.getReader){
   const reader=response.body.getReader(),blocks=[];let n=0,last=-1;
   for(;;){
    const {done,value}=await reader.read();if(done)break;
    n+=value.byteLength;blocks.push(value);
    const pc=Math.min(100,Math.floor(n*100/size));
    if(last!==pc){last=pc;report('download',pc)}
   }
   data=new Uint8Array(n);let offset=0;
   for(const block of blocks){data.set(block,offset);offset+=block.byteLength}
  }else data=new Uint8Array(await response.arrayBuffer());
  report('compile');
  const text=new TextDecoder().decode(data),marker="globalThis.pymnGzip='",start=text.indexOf(marker);
  if(start<0)throw Error('Incomplete engine download');
  const base64=text.slice(start+marker.length,text.lastIndexOf("'"));
  let bytes;
  if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(base64);
  else{
   const str=atob(base64);bytes=new Uint8Array(str.length);
   for(let i=0;i<bytes.length;i++)bytes[i]=str.charCodeAt(i)
  }
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  const source=new Response(stream,{headers:{'Content-Type':'application/wasm'}});
  const module=WebAssembly.compileStreaming?await WebAssembly.compileStreaming(source):await WebAssembly.compile(await source.arrayBuffer());
  // Supply the installer with the validated bytes, avoiding a second download on first use.
  if('caches' in globalThis&&'serviceWorker' in navigator&&!navigator.serviceWorker.controller){
    pendingStore.push(caches.open(key).then(cache=>cache.put(new URL(packed,document.baseURI).href,
      new Response(data,{headers:{'Content-Type':'text/javascript','Content-Length':String(data.length)}}))).catch(()=>{}))
  }
  return module
 }
 function load(mode,report,id){
  const k=mode+'-'+id;
  if(!loads.has(k)){
   const job=mode==='fast'&&compatible?unpack(report,id).catch(err=>{console.warn('Using the compatibility engine loader.',String(err));
    report('fallback');return packFile('fast',id)
   }):packFile(mode,id);
   loads.set(k,job);
   job.catch(()=>{if(loads.get(k)===job)loads.delete(k)})
  }
  return loads.get(k)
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
  if(compiled)code='onmessage=ev=>{self.pymnModule=ev.data;('+thread.toString()+')("fast")}';
  else code=(mode==='fast'?"self.pymnFast='"+(gm?globalThis.pymnGMFast:globalThis.pymnFast)+"';":'self.pymnPure='+(gm?globalThis.pymnGMPure:globalThis.pymnPure).toString()+';')+
    '\n('+thread.toString()+')('+JSON.stringify(mode)+');';
  const link=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
  let instance;
  try{
   instance=new Worker(link,{name:gm?'pymn 7.1':'pymn 6.3'});
   if(compiled)instance.postMessage(compiled);
   return instance
  }catch(e){instance?.terminate();throw e}
  finally{setTimeout(()=>URL.revokeObjectURL(link),1500)}
}




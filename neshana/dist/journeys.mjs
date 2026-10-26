import {validPoint} from './core.mjs';

export const ROUTING_URL='https://routing.openstreetmap.de/routed-car/';
export const ROUTE_BATCH_SIZE=24;
export const POSITION_MAX_AGE=5*60*1000;
const CACHE_AGE=2*60*1000;
const abortError=()=>new DOMException('Cancelled','AbortError');
const checkAbort=signal=>{if(signal?.aborted)throw abortError();};
export const pointKey=p=>validPoint(p?.lat,p?.lng)?`${Number(p.lng).toFixed(6)},${Number(p.lat).toFixed(6)}`:'';
export function freshPosition(p,now=Date.now()){
  return !!p&&p.source==='gps'&&!!pointKey(p)&&Number.isFinite(p.ts)&&now-p.ts<=POSITION_MAX_AGE&&p.ts<=now+10000;
}
export function googleDirections(destination,origin=null){
  if(!pointKey(destination))return '';
  const url=new URL('https://www.google.com/maps/dir/');
  url.searchParams.set('api','1');
  if(origin&&pointKey(origin))url.searchParams.set('origin',`${Number(origin.lat)},${Number(origin.lng)}`);
  url.searchParams.set('destination',`${Number(destination.lat)},${Number(destination.lng)}`);
  url.searchParams.set('travelmode','driving');
  return url.href;
}
export function kilometres(metres,lang='fa'){
  if(!Number.isFinite(metres)||metres<0)return '—';
  const km=metres/1000,number=new Intl.NumberFormat(lang==='en'?'en-US':'fa-IR',{maximumFractionDigits:km<1?2:1});
  const value=km>0&&km<.01?`${lang==='en'?'<':'کمتر از '}${number.format(.01)}`:number.format(km);
  return `${value} ${lang==='en'?'km':'کیلومتر'}`;
}
export function travelTime(seconds,lang='fa'){
  if(!Number.isFinite(seconds)||seconds<0)return '—';
  const number=new Intl.NumberFormat(lang==='en'?'en-US':'fa-IR');
  if(seconds<60)return lang==='en'?'< 1 min':'کمتر از ۱ دقیقه';
  const minutes=Math.ceil(seconds/60),hours=Math.floor(minutes/60),rest=minutes%60;
  if(!hours)return `${number.format(minutes)} ${lang==='en'?'min':'دقیقه'}`;
  return `${number.format(hours)} ${lang==='en'?'hr':'ساعت'}${rest?` ${lang==='en'?'':'و '}${number.format(rest)} ${lang==='en'?'min':'دقیقه'}`:''}`;
}
export function arrivalTime(seconds,lang='fa',now=Date.now()){
  if(!Number.isFinite(seconds)||seconds<0)return '—';
  const start=new Date(now),end=new Date(now+seconds*1000),options={hour:'2-digit',minute:'2-digit',hourCycle:'h23'};
  if(start.toDateString()!==end.toDateString())Object.assign(options,{weekday:'short',month:'short',day:'numeric'});
  return new Intl.DateTimeFormat(lang==='en'?'en-GB':'fa-IR',options).format(end);
}
function pause(ms,signal){
  checkAbort(signal);
  return new Promise((resolve,reject)=>{
    const finish=()=>{signal?.removeEventListener('abort',cancel);resolve();};
    const timer=setTimeout(finish,ms);
    const cancel=()=>{clearTimeout(timer);signal?.removeEventListener('abort',cancel);reject(abortError());};
    signal?.addEventListener('abort',cancel,{once:true});
  });
}
// One origin, bounded destination batches, a short memory-only cache and a
// serialized queue respect the public server's maximum of one request/second.
export class JourneyRouter{
  constructor({fetchImpl=(...args)=>fetch(...args),now=()=>Date.now(),wait=pause,minInterval=1100,timeout=12000}={}){
    Object.assign(this,{fetchImpl,now,wait,minInterval,timeout});this.cache=new Map();this.tail=Promise.resolve();this.lastStart=null;
  }
  cacheKey(origin,destination){return `${pointKey(origin)}>${pointKey(destination)}`;}
  peek(origin,destination){
    const cached=this.cache.get(this.cacheKey(origin,destination));
    return cached&&this.now()-cached.calculatedAt<CACHE_AGE?cached:null;
  }
  table(origin,destinations,{signal}={}){
    if(!pointKey(origin)||!destinations.length||destinations.length>ROUTE_BATCH_SIZE||destinations.some(p=>!pointKey(p)))return Promise.reject(Error('invalid-route-points'));
    const task=this.tail.catch(()=>{}).then(async()=>{
      checkAbort(signal);
      const missing=destinations.filter(p=>!this.peek(origin,p));
      if(missing.length){
        const gap=this.lastStart===null?0:this.minInterval-(this.now()-this.lastStart);
        if(gap>0)await this.wait(gap,signal);
        checkAbort(signal);
        const coordinates=[origin,...missing].map(pointKey).join(';');
        const url=new URL(`table/v1/driving/${coordinates}`,ROUTING_URL);
        url.searchParams.set('sources','0');url.searchParams.set('destinations',missing.map((_,i)=>i+1).join(';'));
        url.searchParams.set('annotations','duration,distance');url.searchParams.set('generate_hints','false');
        const controller=new AbortController(),abort=()=>controller.abort();signal?.addEventListener('abort',abort,{once:true});
        const timer=setTimeout(abort,this.timeout);let data;
        try{
          this.lastStart=this.now();
          const response=await this.fetchImpl(url.href,{signal:controller.signal,credentials:'omit',headers:{Accept:'application/json'},referrerPolicy:'strict-origin-when-cross-origin'});
          if(!response.ok)throw Error('routing-service');
          data=await response.json();
          checkAbort(controller.signal);
        }finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
        checkAbort(signal);
        const noRoute=['NoRoute','NoTable','NoSegment'].includes(data?.code);
        if(!noRoute&&(data?.code!=='Ok'||data.durations?.[0]?.length!==missing.length||data.distances?.[0]?.length!==missing.length))throw Error('routing-response');
        missing.forEach((p,i)=>{
          const duration=data.durations?.[0]?.[i],metres=data.distances?.[0]?.[i];
          // Do not report an apparently precise road trip when either endpoint
          // was snapped to a road over a kilometre away from the actual pin.
          const far=data.sources?.[0]?.distance>1000||data.destinations?.[i]?.distance>1000;
          const ready=!noRoute&&!far&&Number.isFinite(duration)&&duration>=0&&Number.isFinite(metres)&&metres>=0;
          const result=ready?{status:'ready',durationSeconds:duration,distanceMetres:metres,calculatedAt:this.now()}:{status:'no-route',calculatedAt:this.now()};
          const key=this.cacheKey(origin,p);this.cache.delete(key);this.cache.set(key,result);
        });
        while(this.cache.size>256)this.cache.delete(this.cache.keys().next().value);
      }
      return destinations.map(p=>this.peek(origin,p));
    });
    this.tail=task;return task;
  }
}

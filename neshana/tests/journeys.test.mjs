import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JourneyRouter,ROUTE_BATCH_SIZE,POSITION_MAX_AGE,freshPosition,googleDirections,kilometres,travelTime,arrivalTime} from '../dist/journeys.mjs';

// Fixed synthetic points. All requests in this file go to an in-memory mock.
const origin={lat:0,lng:0,source:'gps',ts:1000000},a={lat:1,lng:2},b={lat:3,lng:4};
const response=(durations=[900],distances=[8400],extra={})=>({ok:true,json:async()=>({code:'Ok',durations:[durations],distances:[distances],sources:[{distance:5}],destinations:durations.map(()=>({distance:8})),...extra})});
test('Google directions use latitude/longitude, driving, and no key; a missing origin is left to Google',()=>{
  const url=new URL(googleDirections(a,origin));
  assert.equal(url.origin,'https://www.google.com');assert.equal(url.pathname,'/maps/dir/');
  assert.equal(url.searchParams.get('origin'),'0,0');assert.equal(url.searchParams.get('destination'),'1,2');
  assert.equal(url.searchParams.get('travelmode'),'driving');assert.equal(url.searchParams.get('api'),'1');assert.equal(url.searchParams.has('key'),false);
  assert.equal(new URL(googleDirections(a)).searchParams.has('origin'),false);assert.equal(googleDirections({lat:91,lng:0}),'');
});
test('only recent real GPS fixes qualify; manual selections, expired and future timestamps do not',()=>{
  assert.equal(freshPosition(origin,origin.ts+POSITION_MAX_AGE),true);
  assert.equal(freshPosition(origin,origin.ts+POSITION_MAX_AGE+1),false);
  assert.equal(freshPosition({...origin,source:'manual'},origin.ts),false);
  assert.equal(freshPosition({...origin,ts:origin.ts+11000},origin.ts),false);
  assert.equal(freshPosition({...origin,lat:null},origin.ts),false);
});
test('distance always uses kilometres with sub-kilometre precision, and travel time rounds up',()=>{
  assert.equal(kilometres(8500,'en'),'8.5 km');assert.equal(kilometres(250,'en'),'0.25 km');
  assert.equal(kilometres(3,'en'),'<0.01 km');assert.equal(kilometres(0,'en'),'0 km');
  assert.match(kilometres(8500),/۸٫۵ کیلومتر/);
  assert.equal(kilometres(null),'—');assert.equal(travelTime(null),'—');
  assert.equal(travelTime(0,'en'),'< 1 min');assert.equal(travelTime(61,'en'),'2 min');
  assert.equal(travelTime(3601,'en'),'1 hr 1 min');assert.equal(travelTime(7200,'en'),'2 hr');
  assert.equal(arrivalTime(900,'en',Date.UTC(2026,0,1,12)),new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(Date.UTC(2026,0,1,12,15))));
  assert.equal(arrivalTime(Infinity),'—');
});
test('one table request computes independent destinations, sends only coordinates and preserves metres/seconds',async()=>{
  const requests=[];const router=new JourneyRouter({fetchImpl:async(url,options)=>{requests.push({url:new URL(url),options});return response([900,123],[8400,250]);}});
  const result=await router.table(origin,[a,b]);assert.equal(requests.length,1);
  const {url,options}=requests[0];assert.ok(url.pathname.endsWith('/0.000000,0.000000;2.000000,1.000000;4.000000,3.000000'));
  assert.equal(url.searchParams.get('sources'),'0');assert.equal(url.searchParams.get('destinations'),'1;2');assert.equal(url.searchParams.get('annotations'),'duration,distance');assert.equal(options.credentials,'omit');
  assert.equal(result[0].distanceMetres,8400);assert.equal(result[0].durationSeconds,900);assert.equal(result[1].distanceMetres,250);
});
test('a short cache prevents duplicates, caches per origin and destination, then expires',async()=>{
  let calls=0,now=1000000;const router=new JourneyRouter({fetchImpl:async()=>{calls++;return response();},now:()=>now,minInterval:0});
  await Promise.all([router.table(origin,[a]),router.table(origin,[a])]);assert.equal(calls,1);
  assert.ok(router.peek(origin,a));assert.equal(router.peek(b,a),null);
  now+=120001;assert.equal(router.peek(origin,a),null);await router.table(origin,[a]);assert.equal(calls,2);
});
test('requests are serialized, throttled and bounded to 24 destinations',async()=>{
  let now=5000;const starts=[],waits=[];
  const router=new JourneyRouter({now:()=>now,wait:async ms=>{waits.push(ms);now+=ms;},fetchImpl:async()=>{starts.push(now);return response();}});
  await Promise.all([router.table(origin,[a]),router.table(origin,[b])]);assert.deepEqual(waits,[1100]);assert.ok(starts[1]-starts[0]>=1000);
  await assert.rejects(router.table(origin,Array(ROUTE_BATCH_SIZE+1).fill(a)),/invalid-route-points/);assert.equal(starts.length,2);
});
test('unreachable cells and far-away road snaps never become fabricated zero-minute or straight-line trips',async()=>{
  const router=new JourneyRouter({fetchImpl:async()=>response([null,0,600],[null,0,5000],{destinations:[{distance:0},{distance:0},{distance:1600}]})});
  const results=await router.table(origin,[a,b,{lat:5,lng:6}]);
  assert.equal(results[0].status,'no-route');assert.equal(results[1].status,'ready');assert.equal(results[1].durationSeconds,0);assert.equal(results[2].status,'no-route');
  const noTable=new JourneyRouter({fetchImpl:async()=>({ok:true,json:async()=>({code:'NoTable'})})});
  assert.equal((await noTable.table(origin,[a]))[0].status,'no-route');
});
test('service errors and malformed replies do not poison the cache and can be retried',async()=>{
  let fail=true;const router=new JourneyRouter({minInterval:0,fetchImpl:async()=>fail?{ok:false,status:429}:response()});
  await assert.rejects(router.table(origin,[a]),/routing-service/);assert.equal(router.peek(origin,a),null);
  fail=false;assert.equal((await router.table(origin,[a]))[0].status,'ready');
  const malformed=new JourneyRouter({fetchImpl:async()=>response([123],[])});await assert.rejects(malformed.table(origin,[a]),/routing-response/);assert.equal(malformed.peek(origin,a),null);
});
test('aborted queued jobs never send, and late aborted replies cannot enter the cache',async()=>{
  let release,calls=0;const router=new JourneyRouter({fetchImpl:async()=>{calls++;return new Promise(resolve=>{release=()=>resolve(response());});}});
  const controller=new AbortController(),pending=router.table(origin,[a],{signal:controller.signal});await new Promise(r=>setImmediate(r));controller.abort();release();
  await assert.rejects(pending,{name:'AbortError'});assert.equal(router.peek(origin,a),null);
  await assert.rejects(router.table(origin,[b],{signal:controller.signal}),{name:'AbortError'});assert.equal(calls,1);
});
test('a stalled request times out, releases the queue, and retains no apparent result',async()=>{
  let stall=true;const router=new JourneyRouter({timeout:15,minInterval:0,fetchImpl:async(_url,{signal})=>stall?new Promise((_resolve,reject)=>signal.addEventListener('abort',()=>reject(new DOMException('Timed out','AbortError')),{once:true})):response()});
  await assert.rejects(router.table(origin,[a]),{name:'AbortError'});assert.equal(router.peek(origin,a),null);
  stall=false;assert.equal((await router.table(origin,[a]))[0].status,'ready');
});

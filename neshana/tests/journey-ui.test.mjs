import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parseHTML} from 'linkedom';
import {IDBFactory} from 'fake-indexeddb';
import {STORAGE_KEY,emptyState} from '../dist/core.mjs';
import {POSITION_MAX_AGE} from '../dist/journeys.mjs';

// DOM integration with synthetic GPS and routing responses. No live traffic,
// device position, browser permission or external request is used by this test.
const {window,document}=parseHTML(fs.readFileSync(new URL('../dist/index.html',import.meta.url),'utf8'));
const $=id=>document.getElementById(id),data=emptyState(),now=Date.now();
data.places=[{id:'one',name:'نشان آزمایشی',lat:1,lng:2,category:'home',ts:now,createdAt:now,source:'manual',acc:null},
  {id:'two',name:'نشان دوم',lat:3,lng:4,category:'work',ts:now-1,createdAt:now-1,source:'manual',acc:null}];
const saved=new Map([[STORAGE_KEY,JSON.stringify(data)]]),requests=[];
let gpsSuccess,gpsError,gpsCalls=0,reply='ready',releaseReply;
const nativeSetTimeout=setTimeout;
globalThis.setTimeout=(fn,delay,...args)=>{const timer=nativeSetTimeout(fn,delay,...args);timer.unref?.();return timer;};
Object.assign(globalThis,{window,document,indexedDB:new IDBFactory(),location:{hash:'#saved'},history:{replaceState(_a,_b,url){location.hash=url;}}});
window.location=location;window.isSecureContext=true;window.scrollY=0;window.scrollTo=()=>{};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});window.matchMedia=matchMedia;
window.localStorage={getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)};
Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:true,userAgent:'test',clipboard:{async writeText(){}},geolocation:{watchPosition(success,error){gpsCalls++;gpsSuccess=success;gpsError=error;return gpsCalls;},clearWatch(){}}}});
globalThis.fetch=async(url,options)=>{
  if(String(url).startsWith('https://routing.openstreetmap.de/')){
    const u=new URL(url);requests.push({url:u,options});
    if(reply==='error')throw Error('offline service');
    const count=u.searchParams.get('destinations').split(';').length;
    const response={ok:true,json:async()=>({code:'Ok',durations:[Array(count).fill(900)],distances:[Array(count).fill(8500)],sources:[{distance:2}],destinations:Array.from({length:count},()=>({distance:3}))})};
    if(reply==='delayed')return new Promise(resolve=>{releaseReply=()=>resolve(response);});
    return response;
  }
  return {ok:true,json:async()=>String(url).includes('services.json')?{}:{features:[]}};
};
Object.defineProperty(window.HTMLSelectElement.prototype,'value',{configurable:true,get(){return this.__value||this.querySelector('option')?.value||'';},set(v){this.__value=v;}});
window.HTMLElement.prototype.focus=function(){};window.HTMLElement.prototype.blur=function(){};
const dialog=$('sheet');dialog.open=false;dialog.showModal=function(){this.open=true;};dialog.close=function(){this.open=false;this.dispatchEvent(new window.Event('close'));};
const click=el=>el.click(),nav=tab=>click(document.querySelector(`.bottom-nav [data-tab=${tab}]`));
const input=(id,value)=>{$(id).value=value;$(id).dispatchEvent(new window.Event('input'));};
const fix=(lat=10,lng=20)=>gpsSuccess({coords:{latitude:lat,longitude:lng,accuracy:10,altitude:null},timestamp:Date.now()});
const settle=async predicate=>{for(let i=0;i<800;i++){if(predicate())return;await new Promise(resolve=>nativeSetTimeout(resolve,5));}throw Error('Journey UI did not settle');};
await import('../dist/app.mjs');

test('the saved-place view never requests GPS or routes on its own, including after a manual selection',()=>{
  assert.equal(gpsCalls,0);assert.equal(requests.length,0);assert.equal($('viewSaved').hidden,false);
  nav('map');click($('manualBtn'));input('manualCoords','40,60');$('manualForm').dispatchEvent(new window.Event('submit',{cancelable:true}));nav('saved');
  assert.equal($('savedList').querySelector('.journey-distance-value').textContent,'—');
  assert.equal(new URL($('savedList').querySelector('.google-directions').getAttribute('href')).searchParams.has('origin'),false);
  assert.equal($('sortSelect').querySelector('[value=distance]').disabled,true);assert.equal(requests.length,0);
  nav('map');click($('mapLocate'));fix(8,18);nav('saved');
  assert.equal(requests.length,0,'finding GPS on the map does not opt into the routing service');
  assert.equal($('savedList').querySelector('.journey-time-value').textContent,'—');
  nav('map');click($('manualSelected'));input('manualCoords','40,60');$('manualForm').dispatchEvent(new window.Event('submit',{cancelable:true}));nav('saved');
});
test('calculation stays in saved places, uses device GPS, displays km/time/arrival, and preserves stored records',async()=>{
  const original=saved.get(STORAGE_KEY),previousGps=gpsCalls;click($('refreshJourneys'));assert.equal(gpsCalls,previousGps+1);assert.equal($('viewSaved').hidden,false);assert.equal(requests.length,0);
  fix();await settle(()=>$('savedList').querySelector('[data-state=ready]'));
  assert.equal(requests.length,1);const sent=requests[0].url;
  assert.ok(sent.pathname.includes('/20.000000,10.000000;'));assert.ok(!sent.href.includes('40.000000'));assert.equal(sent.searchParams.get('destinations'),'1;2');
  assert.equal($('savedList').querySelector('.journey-time-value').textContent,'۱۵ دقیقه');
  assert.equal($('savedList').querySelector('.journey-distance-value').textContent,'۸٫۵ کیلومتر');assert.match($('savedList').querySelector('.journey-arrival').textContent,/رسیدن حدود/);
  assert.equal(new URL($('savedList').querySelector('.google-directions').getAttribute('href')).searchParams.get('origin'),'10,20');
  assert.equal($('currentLat').textContent,'40.000000','the selected pin must remain unchanged');assert.equal(saved.get(STORAGE_KEY),original);
});
test('opening a saved pin on the map does not turn the destination into the journey origin',()=>{
  click($('savedList').querySelector('.place-open'));assert.ok($('sheetContent').querySelector('.journey-time-value'));
  assert.equal(new URL($('sheetContent').querySelector('[data-google-id]').getAttribute('href')).searchParams.get('origin'),'10,20');
  click([...$('detailActions').querySelectorAll('button')].find(b=>b.textContent.includes('روی نقشه')));nav('saved');
  assert.equal($('currentLat').textContent,'1.000000');assert.equal(new URL($('savedList').querySelector('.google-directions').getAttribute('href')).searchParams.get('origin'),'10,20');assert.equal(requests.length,1);
});
test('offline mode labels a recent cached calculation and never replaces missing results with a made-up number',()=>{
  navigator.onLine=false;window.dispatchEvent(new window.Event('offline'));
  assert.equal($('savedList').querySelector('.journey-distance-value').textContent,'۸٫۵ کیلومتر');assert.match($('savedList').querySelector('.journey-arrival').textContent,/آخرین محاسبه/);assert.equal(requests.length,1);
  navigator.onLine=true;window.dispatchEvent(new window.Event('online'));
});
test('an old GPS position removes old estimates and the explicit Google origin',()=>{
  const originalNow=Date.now;Date.now=()=>now+POSITION_MAX_AGE+2000;
  try{nav('saved');assert.equal($('savedList').querySelector('.journey-time-value').textContent,'—');assert.match($('journeyStatus').textContent,/قدیمی/);assert.equal(new URL($('savedList').querySelector('.google-directions').getAttribute('href')).searchParams.has('origin'),false);assert.equal($('sortSelect').querySelector('[value=distance]').disabled,true);}
  finally{Date.now=originalNow;}
});
test('denied permission gives an actionable visible error with no fabricated distance or request',()=>{
  click($('refreshJourneys'));gpsError({code:1});assert.equal($('journeyError').hidden,false);assert.match($('journeyError').textContent,/اجازه/);
  assert.equal($('savedList').querySelector('.journey-distance-value').textContent,'—');assert.equal(requests.length,1);
  click($('savedList').querySelector('.place-open'));assert.equal($('sheetContent').querySelector('[data-journey-error]').hidden,false);assert.match($('sheetContent').querySelector('[data-journey-error]').textContent,/اجازه/);click($('closeSheet'));
});
test('an insecure origin explains HTTPS and does not start a GPS watch',()=>{
  const previousGps=gpsCalls;window.isSecureContext=false;
  try{click($('refreshJourneys'));assert.equal(gpsCalls,previousGps);assert.match($('journeyError').textContent,/HTTPS/);}
  finally{window.isSecureContext=true;}
});
test('service failure leaves Google available and a refresh can retry with a new position',async()=>{
  reply='error';click($('refreshJourneys'));fix(11,21);await settle(()=>$('savedList').querySelector('.journey-kind').textContent.includes('دسترس نیست'));
  assert.equal($('savedList').querySelector('.journey-time-value').textContent,'—');assert.equal(new URL($('savedList').querySelector('.google-directions').getAttribute('href')).searchParams.get('origin'),'11,21');
  reply='ready';click($('refreshJourneys'));fix(12,22);await settle(()=>$('savedList').querySelector('[data-state=ready]'));assert.equal($('savedList').querySelector('.journey-distance-value').textContent,'۸٫۵ کیلومتر');
});
test('leaving the view aborts pending work; a late reply cannot paint a new location',async()=>{
  reply='delayed';click($('refreshJourneys'));fix(13,23);await settle(()=>!!releaseReply);
  const pending=requests.at(-1);nav('settings');assert.equal(pending.options.signal.aborted,true);releaseReply();await new Promise(resolve=>nativeSetTimeout(resolve,10));
  reply='ready';nav('saved');await settle(()=>$('savedList').querySelector('[data-state=ready]'));
  assert.equal(new URL($('savedList').querySelector('.google-directions').getAttribute('href')).searchParams.get('origin'),'13,23');
});

// developed by peymaan abedinpour peymaanabedinpour.ir
// The in-app route keeps a live board and the tournament workers alive.
const CupPage=(()=>{
 'use strict';
 const el=id=>document.getElementById(id),base='#tournaments';
 let path='',oldTitle='',restoreY=0,openedFrom=null,routeHandler,loading=false,raf=0;
 const open=()=>!el('cupsPage').hidden;
 function updateHistory(state,link,replace=false){
  try{window.history[replace?'replaceState':'pushState'](state,'',link)}
  catch{if(link.startsWith('#'))location.hash=link}
 }
 function remember(){
  if(open()&&path===location.hash)updateHistory({...history.state,cupY:window.scrollY},path,true)
 }
 function show(title,html,name,tab=''){
  const page=el('cupsPage'),next=base+(name?'/'+encodeURIComponent(name)+(tab?'/'+tab:''):'');
  const same=open()&&next===path,changedTab=!!tab&&open()&&path.split('/')[1]===encodeURIComponent(name);
  const fromShelf=GamesPage.open();
  if(fromShelf)GamesPage.leave('history');
  if(el('clubBox').open)el('clubBox').close();
  if(el('result').open)el('result').close();
  const first=!open(),parent=location.hash;
  const focus=page.contains(document.activeElement)?document.activeElement.id:'';
  const y=loading?Number(history.state?.cupY)||0:same?scrollY:0;
  if(first){
   restoreY=scrollY;oldTitle=document.title;openedFrom=document.activeElement;
   pauseReplay();Studio.suspend();KingScene.cancel();cleanDrag();
   page.hidden=false;el('layout').inert=true;document.body.classList.add('showCups')
  }
  if(!same&&location.hash!==next){
   const replace=loading||changedTab||path===base+'/new'&&!!tab||(!first&&!name);
   if(!replace)remember();
   const parentPath=changedTab||replace&&!first?history.state?.cupParent:parent;
   updateHistory({cupPage:true,cupParent:parentPath===base&&!name?'':parentPath,cupY:0},next,replace)
  }
  path=next;page.dataset.view=tab||name||'list';
  el('cupsHeading').textContent=title;
  el('cupKicker').textContent=tab?'تورنومنت‌ها':name?'ساخت جام':'رقابت‌های من';
  el('cupGoBack').setAttribute('aria-label',name?'همهٔ تورنومنت‌ها':'بازگشت');
  el('cupCreateTop').hidden=!!name;
  el('cupsBody').innerHTML=html;
  el('cupTab').setAttribute('aria-expanded','true');
  document.title=title+' | PYMN';
  cancelAnimationFrame(raf);
  raf=requestAnimationFrame(()=>{
   if(!open())return;
   window.scrollTo(0,y);
   if(!document.querySelector('dialog[open]')){
    const target=changedTab?page.querySelector('[data-cup-tab][aria-pressed=true]'):same&&focus?el(focus):same?null:el('cupsHeading');
    target?.focus({preventScroll:true})
   }
  })
 }
 function close(target='route'){
  if(!open())return;
  cancelAnimationFrame(raf);
  if(target==='game'||target==='shelf')remember();
  el('cupsPage').hidden=true;el('cupsBody').replaceChildren();
  el('cupTab').setAttribute('aria-expanded','false');
  document.body.classList.remove('showCups');el('layout').inert=GamesPage.open();
  document.title=oldTitle;
  if(['game','home','finish'].includes(target)&&location.hash.startsWith(base)){
   updateHistory(null,location.href.split('#')[0],target!=='game')
  }
  path='';
  if(target==='route'&&!GamesPage.open()){
   window.scrollTo(0,restoreY);if(openedFrom?.isConnected)openedFrom.focus({preventScroll:true})
  }else window.scrollTo(0,0)
 }
 function back(){
  if(!open())return;
  const parent=history.state?.cupParent;
  if(path!==base&&parent!==base){Club.tournaments();return}
  if(history.state?.cupPage&&typeof parent==='string'&&parent!==path)history.back();
  else close('home')
 }
 function route(){
  const match=/^#tournaments(?:\/([^/]+)(?:\/(rank|games|plan))?)?$/.exec(location.hash);
  if(!match){close('route');return}
  if(!PymnLibrary.ready||!routeHandler)return;
  if(el('castBox').open)el('castBox').close();
  let id='';try{id=decodeURIComponent(match[1]||'')}catch{}
  loading=true;try{routeHandler(id,match[2]||'rank')}finally{loading=false}
 }
 function init(handler,create){
  routeHandler=handler;el('cupGoBack').onclick=back;el('cupCreateTop').onclick=create;
  addEventListener('hashchange',route);
  addEventListener('pagehide',remember);
  el('returnToPlaying').onclick=()=>close('game');
  document.addEventListener('keydown',e=>{
   if(open()&&e.key==='Escape'&&!document.querySelector('dialog[open]')){e.preventDefault();e.stopImmediatePropagation();back()}
  },true);
  route()
 }
 function live(){el('returnToPlaying').hidden=mode!=='play'}
 return {init,show,close,open,route,live}
})();

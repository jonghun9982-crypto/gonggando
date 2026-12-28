/* 공간도 — 로그인 후에만 저장 · 비로그인 빈 화면 시작 + 예시 데이터 보기 토글
   - 다른 스크립트보다 먼저 실행돼 저장 키 gongando-plan-v4 읽기/쓰기를 지켜봐요.
   - 로그인 전(둘러보기): 빈 배치도로 시작. 기기에 남아 있던 예전 배치도는 보여 주지 않고 건드리지 않아요(로그인 때 따로 보관).
     「예시 데이터 보기」를 눌러야 예시 배치도가 화면(메모리)에만 켜져요.
   - 로그인했지만 클라우드를 아직 못 받은 동안: 빈 화면 + 편집 막음.
   - 로그인 후(이 기기 사본이 이 계정 것 = gonggando.cache.uid): 저장된 배치도를 그대로 보여 주고 저장해요.
   - 둘러보기·불러오기 전에는 추가·이동·수정·삭제·파일 열기·저장을 막고 로그인 안내를 띄워요. */
(function(){'use strict';
var KEY='gongando-plan-v4',CK='gonggando.cache.uid',P='gonggando.cloud.';
var SP=Storage.prototype,rawGet=SP.getItem,rawSet=SP.setItem,rawDel=SP.removeItem;
function isLS(s){try{return s===window.localStorage}catch(e){return false}}
function g(k){try{return rawGet.call(localStorage,k)}catch(e){return null}}
function setRaw(k,v){try{rawSet.call(localStorage,k,v)}catch(e){}}
function delRaw(k){try{rawDel.call(localStorage,k)}catch(e){}}
/* 시안: 배치도는 기기(localStorage)에 저장하지 않고 메모리에만 둬요. 기기에 남아 있던 예전 배치도는 읽지도 지우지도 않아요. */
var memPlan=null,memMode=false;
var MCK='gonggando.cache.uid.memory',memCK=null;
function memGet(){return memPlan}
function memSet(v){memPlan=String(v)}
function memDel(){memPlan=null}
function enterMem(){memMode=true}
enterMem();
function leaveMem(){memMode=false;memPlan=null}
function planText(){var st=findStore();if(!st)return null;var s=st.getState();return JSON.stringify({version:1,room:s.room,zones:s.zones,furniture:s.furniture})}

var EMPTY={version:1,room:{name:'새 공간',widthM:12,depthM:8},zones:[],furniture:[]};
var SAMPLE={version:1,room:{name:'예시 사무실',widthM:12,depthM:8},zones:[
  {id:'gg-sample-1',name:'업무 공간',kind:'rect',x:.35,y:.35,w:7.4,d:5.2,fill:'zone'},
  {id:'gg-sample-2',name:'회의실',kind:'rect',x:8,y:.35,w:3.65,d:4.05,fill:'zone-meet'},
  {id:'gg-sample-3',name:'휴게 공간',kind:'rect',x:8,y:4.6,w:3.65,d:3.05,fill:'zone-alt'}],
  furniture:[
  {id:'gg-sample-f1',kindId:'desk',name:'책상 1',x:.8,y:.8,w:1.4,d:.7,rotation:0,zoneId:'gg-sample-1'},
  {id:'gg-sample-f2',kindId:'chair',name:'의자 1',x:1.2,y:1.6,w:.55,d:.55,rotation:0,zoneId:'gg-sample-1'},
  {id:'gg-sample-f3',kindId:'desk',name:'책상 2',x:3.2,y:.8,w:1.4,d:.7,rotation:0,zoneId:'gg-sample-1'},
  {id:'gg-sample-f4',kindId:'chair',name:'의자 2',x:3.6,y:1.6,w:.55,d:.55,rotation:0,zoneId:'gg-sample-1'},
  {id:'gg-sample-f5',kindId:'meeting',name:'회의 테이블 1',x:8.6,y:1.4,w:2.4,d:1.2,rotation:0,zoneId:'gg-sample-2'},
  {id:'gg-sample-f6',kindId:'sofa',name:'소파 1',x:8.8,y:5.4,w:1.8,d:.8,rotation:0,zoneId:'gg-sample-3'},
  {id:'gg-sample-f7',kindId:'plant',name:'화분 1',x:11,y:6.8,w:.4,d:.4,rotation:0,zoneId:'gg-sample-3'}]};
var clone=function(o){return JSON.parse(JSON.stringify(o))};

var mode='guest',guestSample=false,store=null,applied='';
function cachedUser(){var c=g(CK);return !!c&&g(P+'on')==='1'}
function locked(){return mode!=='user'}

/* 저장소 지키기 */
SP.getItem=function(k){
  if(k===MCK&&isLS(this))return memCK;   // 시안: '이 기기 사본이 이 계정 것' 표시는 메모리에만. 새로고침하면 항상 클라우드를 먼저 받아요
  if(k===KEY&&isLS(this)&&memMode)return memGet();
  if(k===KEY&&isLS(this)&&locked())return null;   // 처음 화면(서버가 그린 기본 배치)과 같게 읽은 뒤, 화면이 뜬 다음 빈 배치도로 바꿔요
  return rawGet.call(this,k)};
SP.setItem=function(k,v){
  if(k===MCK&&isLS(this)){memCK=String(v);return}
  if(k===KEY&&isLS(this)&&memMode){memSet(v);return}
  if(k===KEY&&isLS(this)&&locked())return;
  return rawSet.call(this,k,v)};
SP.removeItem=function(k){
  if(k===MCK&&isLS(this)){memCK=null;return}
  if(k===KEY&&isLS(this)&&memMode){memDel();return}
  if(k===KEY&&isLS(this)&&locked())return;
  return rawDel.call(this,k)};
if(!cachedUser())mode=(g(P+'on')==='1'&&g(P+'skip')!=='1')?'locked':'guest';

/* React 안의 배치도 저장소 찾기 (화면만 바꾸고 저장하지 않으려고) */
function findStore(){
  if(store)return store;
  var k=Object.keys(document).find(function(x){return x.indexOf('__reactContainer')===0});if(!k)return null;
  var seen=new Set(),stack=[document[k]],found=null;
  function look(v,d){if(found||!v||typeof v!=='object'||d>4||seen.has(v))return;seen.add(v);
    if(typeof v.getState==='function'){try{var s=v.getState();if(s&&s.hydrate&&s.room){found=v;return}}catch(e){}}
    if(v instanceof Node)return;var ks;try{ks=Object.keys(v)}catch(e){return}
    for(var i=0;i<ks.length&&i<60;i++){if(ks[i]==='return')continue;try{look(v[ks[i]],d+1)}catch(e){}}}
  while(stack.length&&!found){var n=stack.pop();if(!n||seen.has(n))continue;seen.add(n);
    look(n.memoizedState,0);look(n.memoizedProps,0);
    if(n.child)stack.push(n.child);if(n.sibling)stack.push(n.sibling)}
  store=found;return store;
}
function showPlan(p){
  var st=findStore();if(!st)return false;var s=st.getState();if(!s.hydrated)return false;
  var c=clone(p);st.setState({room:c.room,zones:c.zones,furniture:c.furniture,selection:null,past:[],tool:'select',pendingKindId:null,namingZoneId:null});return true;
}
function wantView(){return mode==='guest'&&guestSample?'sample':'empty'}
function applyView(force){
  if(!locked()){applied='real';return}
  var w=wantView();if(!force&&applied===w)return;
  if(showPlan(w==='sample'?SAMPLE:EMPTY))applied=w;
}

/* 화면 */
var $=function(id){return document.getElementById(id)};
function css(){
  if($('ggGateStyle'))return;
  var s=document.createElement('style');s.id='ggGateStyle';
  s.textContent=''
   +'.gg-sbar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 12px 0;padding:8px 10px 8px 12px;border-radius:14px;background:#eef4f1;border:1.5px solid #2d4a3e;color:#1b1914;flex:none;position:relative;z-index:30}'
   +'.gg-sbar.gg-lockbar{background:#fff6e3;border-color:#c9820a}'
   +'.gg-sb-t{display:flex;flex-direction:column;gap:1px;min-width:0}'
   +'.gg-sb-t b{font-size:12.5px;font-weight:700;white-space:nowrap}'
   +'.gg-sb-t small{font-size:11px;color:#5f6b66;white-space:nowrap}'
   +'.gg-sb-s{flex:none;margin-left:auto;min-height:32px;padding:0 10px;border-radius:10px;border:1.5px solid #2d4a3e;background:#fff;color:#2d4a3e;font:inherit;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}'
   +'.gg-sb-b{flex:none;min-height:32px;padding:0 11px;border-radius:10px;border:1.5px solid #2d4a3e;background:#2d4a3e;color:#fff;font:inherit;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}'
   +'.gg-empty{position:absolute;left:50%;top:34%;transform:translate(-50%,-50%);z-index:20;width:min(300px,84vw);padding:18px 16px;border-radius:16px;background:rgba(255,255,255,.94);border:1px solid #c9d3cf;box-shadow:0 6px 20px rgba(27,25,20,.08);text-align:center;color:#1b1914}'
   +'.gg-empty b{display:block;font-size:15px}'
   +'.gg-empty p{margin:6px 0 12px;font-size:12.5px;line-height:1.5;color:#5f6b66}'
   +'.gg-empty button{min-height:38px;padding:0 16px;border-radius:12px;border:1.5px solid #2d4a3e;background:#2d4a3e;color:#fff;font:inherit;font-size:13px;font-weight:700;cursor:pointer}'
   +'.gg-dlg-bg{position:fixed;inset:0;z-index:15000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(20,18,14,.5)}'
   +'.gg-dlg-bg[hidden]{display:none}'
   +'.gg-dlg{width:100%;max-width:330px;background:#fff;color:#1b1914;border-radius:20px;box-shadow:0 12px 40px rgba(0,0,0,.25);padding:22px 20px;text-align:center}'
   +'.gg-dlg-ic{font-size:32px;margin-bottom:8px}'
   +'.gg-dlg h2{margin:0;font-size:18px;font-weight:800;line-height:1.35}'
   +'.gg-dlg p{margin:10px 0 0;font-size:13.5px;line-height:1.55;color:#5f6b66}'
   +'.gg-dlg-btns{display:flex;flex-direction:column;gap:8px;margin-top:18px}'
   +'.gg-g{display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px;border-radius:14px;border:0;background:#2d4a3e;color:#fff;font:inherit;font-size:15px;font-weight:700;cursor:pointer}'
   +'.gg-later{min-height:42px;border-radius:12px;border:1px solid #c9d3cf;background:#fff;color:#5f6b66;font:inherit;font-size:14px;font-weight:600;cursor:pointer}'
   +'.cs-legacy{margin-top:14px;padding:12px;border-radius:12px;border:1.5px solid #d4941e;background:#fff8e6;color:#1b1914}.cs-legacy>b{font-size:14px}.cs-legacy p{margin-top:6px!important;color:#5a4a24!important}.cs-lg-row{margin-top:10px;font-size:13px;font-weight:700}.cs .cs-st.warn,.cs .cs-st.wait{color:#c9820a}';
  document.head.appendChild(s);
}
var G='<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
function dlg(o){
  var bg=$('ggDlg');
  if(!bg){bg=document.createElement('div');bg.id='ggDlg';bg.className='gg-dlg-bg';document.body.appendChild(bg)}
  bg.innerHTML='<div class="gg-dlg" role="dialog" aria-modal="true" aria-labelledby="ggDlgT"><div class="gg-dlg-ic" aria-hidden="true">'+(o.icon||'🔒')+'</div><h2 id="ggDlgT">'+o.title+'</h2>'+(o.body?'<p>'+o.body+'</p>':'')+'<div class="gg-dlg-btns">'+o.buttons+'</div></div>';
  bg.hidden=false;return bg;
}
function closeDlg(){var bg=$('ggDlg');if(bg)bg.hidden=true}
function askLogin(){
  css();
  var bg=dlg({title:'배치도를 저장하려면<br>Google로 로그인해 주세요',
    body:'로그인하면 배치도가 계정에 안전하게 보관되고,<br>폰·아이패드·PC에서 같이 쓸 수 있어요.',
    buttons:'<button type="button" class="gg-g" data-a="in">'+G+'<span>Google로 로그인</span></button><button type="button" class="gg-later" data-a="no">계속 둘러보기</button>'});
  bg.querySelector('[data-a=in]').onclick=function(){closeDlg();window.CloudSync&&CloudSync.login()};
  bg.querySelector('[data-a=no]').onclick=closeDlg;
  bg.onclick=function(e){if(e.target===bg)closeDlg()};
}
function askWait(){
  css();
  var bg=dlg({icon:'☁️',title:'클라우드 배치도를<br>불러온 뒤에 할 수 있어요',body:'연결되면 자동으로 불러올게요.',
    buttons:'<button type="button" class="gg-g" data-a="ok">확인</button>'});
  bg.querySelector('[data-a=ok]').onclick=closeDlg;
  bg.onclick=function(e){if(e.target===bg)closeDlg()};
}
function tell(){if(mode==='locked')askWait();else askLogin()}

function toggleSample(){
  if(mode!=='guest')return;
  guestSample=!guestSample;applied='';applyView(true);banner();
}
function canvasBox(){var s=document.querySelector('svg.touch-none');return s&&s.parentElement}
function banner(){
  css();if(!document.body)return;
  var isG=mode==='guest',isL=mode==='locked';
  document.body.classList.toggle('gg-guest',isG);
  document.body.classList.toggle('gg-locked',isL);
  document.body.classList.toggle('gg-user',mode==='user');
  var hd=document.querySelector('header');
  var b=document.querySelector('.gg-sbar');
  if(!isG&&!isL){if(b)b.remove()}
  else if(hd&&hd.parentNode){
    if(!b){b=document.createElement('div');b.className='gg-sbar';b.setAttribute('role','status')}
    if(b.previousElementSibling!==hd)hd.parentNode.insertBefore(b,hd.nextSibling);
    var sig=mode+(guestSample?'1':'0');
    if(b.getAttribute('data-sig')!==sig){
      b.setAttribute('data-sig',sig);
      if(isG){
        b.className='gg-sbar';
        b.innerHTML='<span class="gg-sb-t"><b>'+(guestSample?'예시 데이터로 둘러보는 중':'로그인 없이 둘러보는 중')+'</b><small>배치도는 저장되지 않아요</small></span>'
         +'<button type="button" class="gg-sb-s" id="ggGuestSampleBtn">'+(guestSample?'예시 숨기기':'예시 데이터 보기')+'</button>'
         +'<button type="button" class="gg-sb-b" data-gg-login>로그인</button>';
        b.querySelector('#ggGuestSampleBtn').onclick=toggleSample;
        b.querySelector('[data-gg-login]').onclick=function(){delRaw(P+'skip');window.CloudSync&&CloudSync.render()};
      }else{
        b.className='gg-sbar gg-lockbar';
        b.innerHTML='<span class="gg-sb-t"><b>클라우드 배치도를 불러오는 중이에요</b><small>연결 후 불러올게요 · 불러온 뒤에 편집할 수 있어요</small></span>';
      }
    }
  }
  var box=canvasBox(),card=document.querySelector('.gg-empty');
  var showCard=isG&&!guestSample;
  if(!showCard){if(card)card.remove()}
  else if(box){
    if(getComputedStyle(box).position==='static')box.style.position='relative';
    if(!card){card=document.createElement('div');card.className='gg-empty';card.id='ggEmptyCard';
      card.innerHTML='<b>빈 배치도로 시작해요</b><p>로그인하면 배치도를 그리고 저장할 수 있어요.<br>먼저 예시를 구경해 보세요.</p><button type="button" id="ggEmptySampleBtn">예시 데이터 보기</button>';
      card.querySelector('button').onclick=toggleSample;box.appendChild(card)}
  }
}

function setMode(m){
  if(mode===m)return;
  var was=mode;mode=m;
  if(m!=='guest')guestSample=false;
  applied='';
  if(m==='user'){
    if(was!=='boot'){ /* 로그인 직후: 저장된 사본을 화면에 다시 불러오기 */
      var t=null;try{t=JSON.parse((memMode?memGet():rawGet.call(localStorage,KEY))||'null')}catch(e){}
      if(!(t&&t.version===1&&t.room))t=EMPTY;
      showPlan(t);applied='real';
    }
  }else applyView(true);
  banner();
}
function tick(){
  var CS=window.CloudSync;
  if(CS&&CS.authState){
    var a=CS.authState(),wasOn=g(P+'on')==='1';
    if(a.user){setMode(CS.locked&&CS.locked()?'locked':'user')}
    else if(a.known||(!wasOn&&navigator.onLine===false)||(!wasOn&&!a.known&&g(P+'skip')==='1')){setMode('guest')}
  }
  applyView(false);banner();
}
var booted=false;setInterval(function(){if(!booted){var st=findStore();if(!(st&&st.getState().hydrated))return;booted=true}tick()},250);
document.addEventListener('visibilitychange',function(){if(!document.hidden)tick()});

/* 둘러보기·불러오기 전 편집 막기 */
var ALLOW='.gg-sbar,.gg-empty,.gg-dlg-bg,.cs,.cs-start,.cs-bar,#csBar,.gaset,#gaSet,#ggHam,#ggDrawer,#ggDrawerBg,#ggStart';
var VIEW_LABELS={'축소':1,'확대':1,'패널 닫기':1,'닫기':1,'100%':1};
function viewOnly(t){
  var btn=t.closest&&t.closest('button,[role=button],summary,a');
  if(!btn)return false;
  var lab=(btn.getAttribute('aria-label')||btn.textContent||'').trim();
  if(VIEW_LABELS[lab])return true;
  if(lab==='공간·가구'||lab==='선택')return true;   // 아래 탭: 보기만
  return false;
}
function guard(e){
  if(!locked()||!e.target||!e.target.closest)return;
  if(e.target.closest(ALLOW))return;
  if(e.type==='click'&&viewOnly(e.target))return;
  if(e.type==='pointerdown'||e.type==='mousedown'||e.type==='touchstart'){
    // 캔버스 끌기·그리기, 버튼 누르기 모두 막음 (보기 버튼은 클릭에서 따로 처리)
    var onCanvas=e.target.closest('svg.touch-none');
    if(!onCanvas){var bt=e.target.closest('button,input,select,textarea,label');if(!bt)return;if(e.type!=='pointerdown'&&viewOnly(e.target))return;
      if(viewOnly(e.target))return}
  }
  e.preventDefault();e.stopImmediatePropagation();
  if(e.type==='click'||e.type==='change'||e.type==='keydown'||e.type==='drop')tell();
  else if(e.type==='pointerdown'){ /* 누를 때는 막고, 뗄 때 안내 */ pendingTell=true}
}
var pendingTell=false;
['pointerdown','mousedown','touchstart','dblclick','drop','dragover'].forEach(function(n){document.addEventListener(n,guard,true)});
document.addEventListener('pointerup',function(e){if(pendingTell){pendingTell=false;if(locked())tell()}},true);
document.addEventListener('click',guard,true);
document.addEventListener('change',function(e){if(!locked())return;if(e.target&&e.target.closest&&e.target.closest(ALLOW))return;e.stopImmediatePropagation();if(e.target&&e.target.type==='file')e.target.value='';tell()},true);
document.addEventListener('input',function(e){if(!locked())return;if(e.target&&e.target.closest&&e.target.closest(ALLOW))return;e.stopImmediatePropagation()},true);
document.addEventListener('keydown',function(e){
  if(!locked())return;
  var t=e.target;if(t&&t.closest&&t.closest(ALLOW))return;
  if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName)){e.preventDefault();e.stopImmediatePropagation();tell();return}
  if(/^(Delete|Backspace)$/.test(e.key)||((e.ctrlKey||e.metaKey)&&/^[zZyYvV]$/.test(e.key))){e.preventDefault();e.stopImmediatePropagation();tell()}
},true);
document.addEventListener('submit',function(e){if(!locked())return;e.preventDefault();e.stopImmediatePropagation();tell()},true);
// 둘러보기 중 그림(이미지) 내보내기도 막기
(function(){var oc=HTMLCanvasElement.prototype.toBlob,od=HTMLCanvasElement.prototype.toDataURL;
 HTMLCanvasElement.prototype.toBlob=function(){if(locked()){tell();return}return oc.apply(this,arguments)};
})();
var aclick=HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click=function(){if(locked()&&this.download){tell();return}return aclick.apply(this,arguments)};

window.GGGate={mode:function(){return mode},sampleOn:function(){return guestSample},toggleSample:toggleSample,askLogin:askLogin,refresh:tick,
 raw:{get:function(k){return k===KEY&&memMode?memGet():g(k)},set:function(k,v){if(k===KEY&&memMode){memSet(v);return}setRaw(k,v)},del:function(k){if(k===KEY&&memMode){memDel();return}delRaw(k)}},
 mem:{enter:enterMem,leave:leaveMem,on:function(){return memMode},get:memGet,planText:planText,findStore:function(){return findStore()},showPlan:showPlan,EMPTY:EMPTY,SAMPLE:SAMPLE},KEY:KEY,EMPTY:EMPTY,
 showEmpty:function(){showPlan(EMPTY)}};

})();

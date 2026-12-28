/* 공간도 — 구글 계정 전용 저장 · 왼쪽 위 ☰ 설정 서랍
   - 배치도는 기기(localStorage)에 저장하지 않아요 (gg-gate.js 메모리 저장).
   - 로그인 전: 둘러보기와 예시 데이터 보기만. 파일 저장·열기 없음.
   - 로그인 후: 계정 배치도는 그 계정의 클라우드 칸에서만 불러오고 거기에만 저장해요.
   - ☰ 서랍: 계정, 마지막 동기화, 지금 동기화, 클라우드에서 다시 받기, 로그아웃, 분석 설정. */
(function(){'use strict';
var GG=window.GGGate;
var $=function(id){return document.getElementById(id)};

/* ---------- 상태 ---------- */
function auth(){
  var CS=window.CloudSync;if(CS&&CS.authState)return CS.authState();
  return {known:false,user:false,uid:''};
}
function profile(){
  var CS=window.CloudSync;return CS&&CS.profile?CS.profile():null;
}
function loggedIn(){return !!auth().user}
function ready(){ // 로그인했고 계정 클라우드를 받아 온 뒤
  if(!loggedIn())return false;
  var CS=window.CloudSync;return !(CS&&CS.locked&&CS.locked());
}

/* ---------- 파일 저장·열기 버튼 치우기 ---------- */
function stripFileUI(){
  ['파일로 저장','파일 열기','샘플로 되돌리기'].forEach(function(l){
    [].forEach.call(document.querySelectorAll('header button[aria-label="'+l+'"]'),function(b){b.remove()});
  });
  [].forEach.call(document.querySelectorAll('header input[type=file]'),function(i){i.remove()});
  var sub=document.querySelector('header p.truncate');
  var want=loggedIn()?'Google 계정에 저장돼요':'로그인하면 계정에 저장돼요';
  if(sub&&sub.textContent!==want)sub.textContent=want;
  // 예전 머리말의 '분석 설정'·'클라우드 백업'은 서랍으로 옮겨요
  var g=$('gaSet');if(g&&!g.closest('#ggDrawer'))g.hidden=true;
  var c=$('cloudSync');if(c&&!c.closest('#ggDrawer'))c.hidden=true;
}

/* ---------- ☰ 버튼 ---------- */
var HAM='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
var GICON='<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
function mountHam(){
  var hd=document.querySelector('header');if(!hd||$('ggHam'))return;
  var b=document.createElement('button');b.type='button';b.id='ggHam';b.setAttribute('aria-label','설정 메뉴 열기');b.innerHTML=HAM;
  hd.insertBefore(b,hd.firstChild);
  b.onclick=openDrawer;
}

/* ---------- 서랍 ---------- */
var opened=false;
function css(){
  if($('ggDrawerStyle'))return;
  var s=document.createElement('style');s.id='ggDrawerStyle';
  s.textContent=''
  +'#ggHam{flex:none;width:44px;height:44px;margin-left:-10px;margin-right:-4px;border:0;border-radius:12px;background:transparent;color:#1b1914;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}'
  +'#ggHam:active{background:#efece4}'
  +'header{justify-content:flex-start!important}header>div:last-child{margin-left:auto}'
  +'.gg-dbg{position:fixed;inset:0;z-index:16000;background:rgba(20,18,14,.45);opacity:0;transition:opacity .2s}.gg-dbg.on{opacity:1}'
  +'.gg-dr{position:fixed;top:0;bottom:0;left:0;z-index:16001;width:min(360px,100vw);background:#fffcf6;color:#1b1914;box-shadow:8px 0 30px rgba(0,0,0,.18);transform:translateX(-102%);transition:transform .24s ease;display:flex;flex-direction:column;overflow-y:auto;padding:calc(14px + env(safe-area-inset-top)) 16px 20px;font:inherit}'
  +'.gg-dr.on{transform:none}@media (max-width:480px){.gg-dr{width:100vw}}.gg-dbg[hidden],.gg-dr[hidden]{display:none}'
  +'.gg-dr-hd{display:flex;align-items:center;gap:10px;padding:4px 0 12px;border-bottom:1px solid #e4ddd0}.gg-dr-hd img{width:32px;height:32px;border-radius:9px}.gg-dr-hd b{font-size:18px;flex:1}'
  +'.gg-x{width:40px;height:40px;border:0;border-radius:10px;background:transparent;font-size:22px;color:#5f6b66;cursor:pointer}'
  +'.gg-sec{margin-top:16px}.gg-sec h3{margin:0 0 8px;font-size:12px;font-weight:700;color:#8a847a;letter-spacing:.02em}'
  +'.gg-card{border:1px solid #e0d9cc;border-radius:14px;background:#fff;padding:14px}'
  +'.gg-prof{display:flex;align-items:center;gap:10px}.gg-av{width:38px;height:38px;border-radius:50%;background:#2d4a3e;color:#fff;display:grid;place-items:center;font-weight:700;flex:none}'
  +'.gg-nm{font-weight:700;font-size:15px}.gg-em{font-size:12px;color:#6e6860;word-break:break-all}'
  +'.gg-kv{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.gg-kv div{border:1px solid #e4ddd0;border-radius:10px;padding:8px 10px}.gg-kv small{display:block;font-size:11px;color:#6e6860}.gg-kv b{font-size:14px}'
  +'.gg-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:44px;margin-top:10px;border-radius:12px;border:1px solid #cfc7b8;background:#fff;color:#1b1914;font:inherit;font-size:14px;font-weight:700;cursor:pointer}'
  +'.gg-btn.pri{background:#2d4a3e;border-color:#2d4a3e;color:#fff}.gg-btn:disabled{opacity:.5}'
  +'.gg-note{margin:10px 0 0;font-size:12px;line-height:1.55;color:#6e6860}'
  +'.gg-row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px}.gg-row b{font-size:14px}.gg-row small{display:block;font-size:12px;color:#6e6860}'
  +'.gg-sw{appearance:none;-webkit-appearance:none;flex:none;width:50px;height:30px;border-radius:15px;background:#d4cdc0;position:relative;margin:0;border:0}.gg-sw::after{content:"";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:transform .2s}.gg-sw:checked{background:#2d4a3e}.gg-sw:checked::after{transform:translateX(20px)}'
  +'#csLine{display:none!important}';
  document.head.appendChild(s);
}
function esc(x){return String(x==null?'':x).replace(/[<>&"]/g,function(c){return {'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]})}
function fmtTime(d){if(!d)return '-';return d.toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit',hour12:false})}
function syncInfo(){
  var CS=window.CloudSync;
  var li=CS&&CS.lineInfo?CS.lineInfo():null;
  var last='-';
  try{var iso=localStorage.getItem('gonggando.cloud.last');if(iso){var d=new Date(iso);last=(d.toDateString()===new Date().toDateString()?'오늘 ':'')+fmtTime(d)}}catch(e){}
  if(!ready())return {last:'불러오는 중…',state:'계정 배치도를 불러오는 중'};
  return {last:last,state:li?li.t:'-'};
}
function buildDrawer(){
  css();
  if(!$('ggDrawerBg')){
    var bg=document.createElement('div');bg.id='ggDrawerBg';bg.className='gg-dbg';bg.hidden=true;bg.onclick=closeDrawer;document.body.appendChild(bg);
    var dr=document.createElement('aside');dr.id='ggDrawer';dr.className='gg-dr';dr.hidden=true;dr.setAttribute('aria-label','설정 메뉴');document.body.appendChild(dr);
  }
}
function renderDrawer(){
  buildDrawer();
  var dr=$('ggDrawer');var a=auth(),p=profile();
  var h='<div class="gg-dr-hd"><img src="/gonggando/favicon.svg" alt=""><b>공간도</b><button type="button" class="gg-x" data-gd="close" aria-label="설정 메뉴 닫기">×</button></div>';
  if(a.user){
    var nm=(p&&p.name)||((p&&p.email)||'').split('@')[0]||'내 계정';
    var si=syncInfo();
    h+='<section class="gg-sec"><h3>계정</h3><div class="gg-card"><div class="gg-prof"><span class="gg-av">'+esc([...nm][0].toUpperCase())+'</span><div><div class="gg-nm">'+esc(nm)+'</div><div class="gg-em">'+esc(p&&p.email||'')+'</div></div></div>'
     +'<p class="gg-note">배치도는 이 Google 계정에만 저장돼요.</p></div></section>';
    h+='<section class="gg-sec"><h3>동기화</h3><div class="gg-card"><div class="gg-kv"><div><small>마지막 동기화</small><b>'+esc(si.last)+'</b></div><div><small>동기화 상태</small><b>'+esc(si.state)+'</b></div></div>'
     +'<button type="button" class="gg-btn pri" data-gd="sync"'+(ready()?'':' disabled')+'>지금 동기화</button>'
     +'<button type="button" class="gg-btn" data-gd="re"'+(ready()?'':' disabled')+'>클라우드에서 다시 받기</button>'
     +'<button type="button" class="gg-btn" data-gd="out">로그아웃</button>'
     +'<p class="gg-note">바꿀 때마다 자동으로 계정에 저장돼요. 로그아웃하면 화면의 배치도는 비워지고, 계정 기록은 그대로 남아요.</p></div></section>';
  }else{
    h+='<section class="gg-sec"><h3>계정</h3><div class="gg-card"><p class="gg-note" style="margin-top:0">로그인 없이 둘러보는 중이에요. 둘러보는 동안 바꾼 내용은 저장되지 않아요.</p>'
     +'<button type="button" class="gg-btn pri" data-gd="in">'+GICON+'<span>Google로 로그인</span></button>'
     +'<p class="gg-note">로그인하면 내 Google 계정의 배치도를 불러오고, 이후 바꾼 내용은 그 계정에만 저장돼요.</p></div></section>';
  }
  h+='<section class="gg-sec"><h3>분석 설정</h3><div class="gg-card"><label class="gg-row" for="ggGaOpt"><span><b>내 기기 분석 제외</b><small>켜 두면 이 기기의 사용 기록은 통계에서 빠져요</small></span><input id="ggGaOpt" class="gg-sw" type="checkbox" role="switch"></label>'
   +'<p class="gg-note">앱 개선을 위해 Google Analytics로 화면 방문과 버튼 사용 횟수만 세요. 입력한 내용은 보내지 않아요.</p></div></section>';
  if(dr.getAttribute('data-h')!==h){
    dr.innerHTML=h;dr.setAttribute('data-h',h);
    dr.querySelector('[data-gd=close]').onclick=closeDrawer;
    var opt=dr.querySelector('#ggGaOpt');var src=$('gaOpt');
    opt.checked=!!(src&&src.checked);
    opt.onchange=function(){var s=$('gaOpt');if(s){s.checked=opt.checked;s.dispatchEvent(new Event('change'))}};
    var on=function(sel,fn){var b=dr.querySelector(sel);if(b)b.onclick=fn};
    on('[data-gd=in]',function(){closeDrawer();login()});
    on('[data-gd=sync]',function(){syncNow()});
    on('[data-gd=re]',function(){redownload()});
    on('[data-gd=out]',function(){logout()});
  }
}
function openDrawer(){buildDrawer();renderDrawer();opened=true;var bg=$('ggDrawerBg'),dr=$('ggDrawer');bg.hidden=false;dr.hidden=false;requestAnimationFrame(function(){bg.classList.add('on');dr.classList.add('on')})}
function closeDrawer(){opened=false;var bg=$('ggDrawerBg'),dr=$('ggDrawer');if(!bg)return;bg.classList.remove('on');dr.classList.remove('on');setTimeout(function(){if(!opened){bg.hidden=true;dr.hidden=true}},220)}

function login(){
  try{localStorage.removeItem('gonggando.cloud.skip')}catch(e){}
  if(window.CloudSync)CloudSync.login();
}
function syncNow(){
  if(window.CloudSync)CloudSync.sync();
  setTimeout(renderDrawer,800);
}
function redownload(){
  if(!confirm('Google 계정에 있는 배치도로 화면을 다시 불러올까요?'))return;
  if(window.CloudSync&&CloudSync.redownload)CloudSync.redownload();
}
function logout(){
  if(!confirm('로그아웃할까요?\n배치도는 Google 계정에 보관되고, 로그아웃하면 화면의 배치도는 비워져요.'))return;
  closeDrawer();
  if(window.CloudSync)CloudSync.logout();
}

/* 로그인 안내 문구 다듬기: 파일 저장 관련 문구 정리 */
function tidyGuest(){
  var card=$('ggEmptyCard');
  if(card){var pp=card.querySelector('p');var t='로그인하면 배치도를 그리고 내 Google 계정에 저장할 수 있어요.<br>먼저 예시를 구경해 보세요.';if(pp&&pp.innerHTML!==t)pp.innerHTML=t}
}

var wasUser=false,wasUid='';
function renderAll(){css();mountHam();stripFileUI();tidyGuest();if(opened)renderDrawer()}
function tick(){
  var a=auth();
  if(wasUser&&!a.user){ /* 로그아웃: 화면 배치도 비우기 */ GG.showEmpty() }
  if(a.user&&wasUid&&wasUid!==a.uid){ GG.showEmpty() }
  wasUser=!!a.user;if(a.user)wasUid=a.uid;
  renderAll();
}

/* 파일 저장·열기 기능 막기: 버튼이 다시 생겨도 JSON 저장·열기가 실행되지 않게 해요 (그림 PNG 저장은 그대로) */
var FILE_BLOCK='button[aria-label="파일로 저장"],button[aria-label="파일 열기"],button[aria-label="샘플로 되돌리기"],input[type=file]';
function blockFile(e){
  var t=e.target;if(!t||!t.closest)return;
  var hit=t.closest(FILE_BLOCK);
  if(!hit&&e.type==='change'&&t.matches&&t.matches('input[type=file]'))hit=t;
  if(!hit)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(hit.tagName==='INPUT'){try{hit.value=''}catch(_){}}
}
['click','change','input'].forEach(function(n){document.addEventListener(n,blockFile,true)});
setInterval(tick,300);
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&opened)closeDrawer()});

})();

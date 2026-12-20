/* 공간도 클라우드 백업 연결 — 로그인 후에만 저장 · 클라우드 단일 원본
   맞추는 것: 지금 배치도 한 장(바닥·공간·가구). 되돌리기 기록은 이 기기에만.
   - 로그인하면 클라우드 배치도를 먼저 내려받아 이 기기 사본을 바꿔요 (기기 기록과 합치지 않음).
   - 그 전에 기기에 남아 있던 예전 배치도는 gonggando.legacy.local.<날짜>에 따로 보관만 해요.
   - 로그아웃하면 이 기기 사본을 비워요. */
(function(){'use strict';
var KEY='gongando-plan-v4',down=false,lastTouch=0;
var GG=window.GGGate;
var rawGet=function(k){return GG?GG.raw.get(k):(function(){try{return localStorage.getItem(k)}catch(e){return null}})()};
var EMPTY={version:1,room:{name:'새 공간',widthM:12,depthM:8},zones:[],furniture:[]};
var rd=function(){try{var t=JSON.parse(rawGet(KEY)||'null');return t&&t.version===1&&t.room?t:null}catch(e){return null}};
addEventListener('pointerdown',function(){down=true;lastTouch=Date.now()},true);
addEventListener('pointerup',function(){down=false;lastTouch=Date.now()},true);
addEventListener('pointercancel',function(){down=false},true);

function stashLegacy(){
  var t=rawGet(KEY);if(!t)return '';
  var p=null;try{p=JSON.parse(t)}catch(e){}
  if(!p||p.version!==1||!p.room)return '';
  var d=new Date(),day=d.getFullYear()+('0'+(d.getMonth()+1)).slice(-2)+('0'+d.getDate()).slice(-2);
  var key='gonggando.legacy.local.'+day,n=2;
  while(rawGet(key)!=null){key='gonggando.legacy.local.'+day+'-'+(n++)}
  try{localStorage.setItem(key,JSON.stringify({at:new Date().toISOString(),app:'gonggando',plan:p}))}catch(e){return ''}
  return key;
}
function wipeLocal(){if(GG)GG.raw.del(KEY);else try{localStorage.removeItem(KEY)}catch(e){}}
function legacyKeys(){var out=[];try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf('gonggando.legacy.local.')===0)out.push(k)}}catch(e){}return out.sort()}
function legacyInfo(k){try{var o=JSON.parse(localStorage.getItem(k)||'null');return {at:o&&o.at||'',o:o,p:o&&o.plan}}catch(e){return {at:'',o:null,p:null}}}
function legacyExport(k){
  var inf=legacyInfo(k);if(!inf.o)return;
  var txt=JSON.stringify(inf.p||inf.o,null,2);
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));
  a.download='공간도_이전기기배치도_'+k.split('.').pop()+'.json';
  document.body.appendChild(a);a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500);
}
function legacyHTML(){
  var ks=legacyKeys();if(!ks.length)return '';
  return '<div class="cs-legacy"><b>📦 이 기기에 남아 있던 예전 배치도</b>'
   +'<p>로그인하기 전에 이 기기에 있던 배치도를 따로 보관했어요. 계정 배치도에는 합치지 않았어요. 필요하면 파일로 내려받을 수 있어요.</p>'
   +ks.map(function(k){
     var inf=legacyInfo(k),dt=inf.at?new Date(inf.at):null,p=inf.p||{};
     var parts=[];if(p.room&&p.room.name)parts.push(p.room.name);if(Array.isArray(p.zones))parts.push('공간 '+p.zones.length+'개');if(Array.isArray(p.furniture))parts.push('가구 '+p.furniture.length+'개');
     return '<div class="cs-lg-row"><span>'+(dt?(dt.getMonth()+1)+'월 '+dt.getDate()+'일 보관':'보관본')+(parts.length?' · '+parts.join(' · '):'')+'</span></div>'
      +'<div class="cs-row"><button type="button" class="cs-btn" data-lg="ex" data-k="'+k+'">파일로 내보내기</button>'
      +'<button type="button" class="cs-btn" data-lg="del" data-k="'+k+'">보관본 지우기</button></div>';
   }).join('')+'</div>';
}

function start(){if(!window.CloudSync)return;
 var set=Storage.prototype.setItem,del=Storage.prototype.removeItem;
 Storage.prototype.setItem=function(k,v){var b=this===localStorage&&k===KEY?rawGet(KEY):null;set.call(this,k,v);if(this===localStorage&&k===KEY&&rawGet(KEY)!==b)CloudSync.changed()};
 Storage.prototype.removeItem=function(k){var had=this===localStorage&&k===KEY?rawGet(KEY):null;del.call(this,k);if(had!=null&&rawGet(KEY)==null)CloudSync.changed()};
 CloudSync.init({app:'gonggando',title:'공간도',compact:true,lineBottom:'calc(196px + env(safe-area-inset-bottom))',
  loginToRecord:true,cloudFirst:true,showLogout:true,
  cacheKey:'gonggando.cache.uid',
  stashLegacy:stashLegacy,wipeLocal:wipeLocal,
  onReady:function(){try{window.GGGate&&GGGate.refresh()}catch(e){}},
  start:{title:'공간도',icon:'/gonggando/favicon.svg',
   lead:'사무실 <b>배치도</b>를 m 단위로 그려요.',
   feats:['폰·아이패드·PC에서 같은 배치도','기기를 바꿔도 클라우드에서 복구'],
   theme:{bg:'#ffffff',fg:'#1b1914',sub:'#5f6b66',line:'#c9d3cf',ac:'#2d4a3e',acfg:'#ffffff',btn:'#2d4a3e',btnfg:'#ffffff',bd:'0',r:'14px'}},
  what:'지금 배치도(바닥·공간·가구)',
  note:'지금 배치도 한 장이 계정에 맞춰져요.',
  theme:{bg:'#fffcf6',fg:'#1b1914',sub:'#6e6860',line:'#d4cdc0',accent:'#2d4a3e',acfg:'#fff',btn:'#fff',btnfg:'#1f1f1f'},
  mount:function(){var g=document.getElementById('gaSet');return g&&g.parentNode},
  place:function(p,el){var g=document.getElementById('gaSet');p.insertBefore(el,g?g.nextSibling:null);
   el.addEventListener('toggle',function(){if(el.open&&g)g.open=false});if(g)g.addEventListener('toggle',function(){if(g.open)el.open=false})},
  canApply:function(){var a=document.activeElement;return !down&&Date.now()-lastTouch>2000&&!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&!(a.closest&&a.closest('.cs')))},
  after:legacyHTML,
  bind:function(e){
    [].forEach.call(e.querySelectorAll('[data-lg]'),function(b){
      b.onclick=function(){
        var k=b.getAttribute('data-k');
        if(b.getAttribute('data-lg')==='ex')legacyExport(k);
        else if(confirm('이 보관본을 지울까요? 지운 보관본은 되돌릴 수 없어요.')){try{localStorage.removeItem(k)}catch(_){}CloudSync.render()}
      };
    });
  },
  read:function(){var m=new Map(),t=rd();if(t)m.set('plan',t);return Promise.resolve(m)},
  write:function(M,opt){
   opt=opt||{};
   var next=JSON.stringify(M.has('plan')&&M.get('plan')&&M.get('plan').room?M.get('plan'):EMPTY);
   var cur=rawGet(KEY);
   if(opt.replace){
     // 클라우드 내용으로 이 기기 사본을 바꿈. 클라우드가 비어 있으면 빈 배치도로 시작 (기본 예시 배치도를 쓰지 않음)
     try{sessionStorage.setItem('gg.reload','1')}catch(e){}
     (GG?GG.raw.set(KEY,next):localStorage.setItem(KEY,next));
     setTimeout(function(){location.reload()},250);
     return Promise.resolve();
   }
   if(cur!==next){(GG?GG.raw.set(KEY,next):localStorage.setItem(KEY,next));setTimeout(function(){location.reload()},300)}
   return Promise.resolve()}});
}
var go=function(){setTimeout(start,2900)};if(document.readyState==='complete')go();else addEventListener('load',go);
})();

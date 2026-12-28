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

function stashLegacy(){return ''}   // 시안: 기기 배치도를 따로 보관하지 않아요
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
function legacyHTML(){return ''}   // 시안: 예전 기기 배치도 내보내기 화면 없음

function start(){if(!window.CloudSync)return;
 var set=Storage.prototype.setItem,del=Storage.prototype.removeItem;
 Storage.prototype.setItem=function(k,v){var b=this===localStorage&&k===KEY?rawGet(KEY):null;set.call(this,k,v);if(this===localStorage&&k===KEY&&rawGet(KEY)!==b)CloudSync.changed()};
 Storage.prototype.removeItem=function(k){var had=this===localStorage&&k===KEY?rawGet(KEY):null;del.call(this,k);if(had!=null&&rawGet(KEY)==null)CloudSync.changed()};
 CloudSync.init({app:'gonggando',title:'공간도',compact:true,lineBottom:'calc(196px + env(safe-area-inset-bottom))',
  loginToRecord:true,cloudFirst:true,showLogout:true,
  cacheKey:'gonggando.cache.uid.memory',
  stashLegacy:stashLegacy,wipeLocal:wipeLocal,
  onReady:function(){try{window.GGGate&&GGGate.refresh()}catch(e){}},
  start:{title:'공간도',icon:'/gonggando/favicon.svg',
   lead:'사무실 <b>배치도</b>를 m 단위로 그려요.',
   feats:['폰·아이패드·PC에서 같은 배치도','기기를 바꿔도 Google 계정에서 복구'],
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
   var plan=M.has('plan')&&M.get('plan')&&M.get('plan').room?M.get('plan'):EMPTY;
   var next=JSON.stringify(plan);
   var cur=GG&&GG.mem?GG.mem.get():rawGet(KEY);
   if(opt.replace){
     // 시안: 클라우드 내용으로 메모리 배치도를 바꾸고 화면만 새로 그려요 (새로고침 없음). 클라우드가 비어 있으면 빈 배치도.
     if(GG&&GG.raw)GG.raw.set(KEY,next);
     if(GG&&GG.mem)GG.mem.showPlan(plan);
     return Promise.resolve();
   }
   if(cur!==next){if(GG&&GG.raw)GG.raw.set(KEY,next);if(GG&&GG.mem)GG.mem.showPlan(plan)}
   return Promise.resolve()}});
}
var go=function(){setTimeout(start,2900)};if(document.readyState==='complete')go();else addEventListener('load',go);
})();

/* 공간도 클라우드 백업 연결 (선택). 저장 키 gongando-plan-v4와 JSON 파일 형식은 그대로예요.
   맞추는 것: 지금 배치도 한 장(바닥·공간·가구). 되돌리기 기록은 이 기기에만.
   React 화면이 다 그려진 뒤(분석 설정 링크 다음)에 붙여요 → 화면 복원과 부딪히지 않게 */
(function(){'use strict';
var KEY='gongando-plan-v4',down=false,lastTouch=0;
var rd=function(){try{var t=JSON.parse(localStorage.getItem(KEY)||'null');return t&&t.version===1&&t.room?t:null}catch(e){return null}};
addEventListener('pointerdown',function(){down=true;lastTouch=Date.now()},true);
addEventListener('pointerup',function(){down=false;lastTouch=Date.now()},true);
addEventListener('pointercancel',function(){down=false},true);
function start(){if(!window.CloudSync)return;
 var set=Storage.prototype.setItem,del=Storage.prototype.removeItem;
 Storage.prototype.setItem=function(k,v){set.call(this,k,v);if(this===localStorage&&k===KEY)CloudSync.changed()};
 Storage.prototype.removeItem=function(k){del.call(this,k);if(this===localStorage&&k===KEY)CloudSync.changed()};
 try{if(sessionStorage.getItem('gg.cloud.loaded')){sessionStorage.removeItem('gg.cloud.loaded');CloudSync.showBar('다른 기기의 배치도를 불러왔어요','확인',function(){})}}catch(e){}
 CloudSync.init({app:'gonggando',title:'공간도',compact:true,lineBottom:'calc(196px + env(safe-area-inset-bottom))',   // 상태 한 줄: 아래 안내 띠 위에
  start:{title:'공간도',icon:'/gonggando/favicon.svg',
   lead:'사무실 <b>배치도</b>를 m 단위로 그려요.',
   feats:['폰·아이패드·PC에서 같은 배치도','기기를 바꿔도 클라우드에서 복구'],
   theme:{bg:'#ffffff',fg:'#1b1914',sub:'#5f6b66',line:'#c9d3cf',ac:'#2d4a3e',acfg:'#ffffff',btn:'#2d4a3e',btnfg:'#ffffff',bd:'0',r:'14px'}},
  what:'지금 배치도(바닥·공간·가구)',
  note:'지금 배치도 한 장이 맞춰져요. 두 기기에서 동시에 고치면 이 기기 쪽을 따라요.',
  theme:{bg:'#fffcf6',fg:'#1b1914',sub:'#6e6860',line:'#d4cdc0',accent:'#2d4a3e',acfg:'#fff',btn:'#fff',btnfg:'#1f1f1f'},
  mount:function(){var g=document.getElementById('gaSet');return g&&g.parentNode},
  place:function(p,el){var g=document.getElementById('gaSet');p.insertBefore(el,g?g.nextSibling:null);
   el.addEventListener('toggle',function(){if(el.open&&g)g.open=false});if(g)g.addEventListener('toggle',function(){if(g.open)el.open=false})},
  canApply:function(){var a=document.activeElement;return !down&&Date.now()-lastTouch>2000&&!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&!(a.closest&&a.closest('.cs')))},
  resolve:function(k,l,c){return confirm('이 기기의 배치도와 클라우드에 백업된 배치도가 달라요.\n\n[확인] 클라우드 배치도 불러오기\n[취소] 이 기기 배치도를 클라우드에 올리기')?c:l},
  read:function(){var m=new Map(),t=rd();if(t)m.set('plan',t);return Promise.resolve(m)},
  write:function(M){var cur=localStorage.getItem(KEY);
   if(M.has('plan'))localStorage.setItem(KEY,JSON.stringify(M.get('plan')));
   if(localStorage.getItem(KEY)!==cur){try{sessionStorage.setItem('gg.cloud.loaded','1')}catch(e){}setTimeout(function(){location.reload()},300)}  // 화면에 다시 불러오기
   return Promise.resolve()}});
}
var go=function(){setTimeout(start,2900)};if(document.readyState==='complete')go();else addEventListener('load',go);
})();

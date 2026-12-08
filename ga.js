/* Google Analytics 4 — 화면 방문과 버튼 사용 횟수만 센다. 기록 내용·입력값·금액·이름·건강 수치는 보내지 않는다. */
(function(){'use strict';
var ID='G-9XW1YJJ5NM',APP='gonggando',K='ga_optout';
try{if(/[?&]me=1(?:&|$)/.test(location.search))localStorage.setItem(K,'1')}catch(e){}
var off=false;try{off=localStorage.getItem(K)==='1'}catch(e){}
if(off)window['ga-disable-'+ID]=true;
window.dataLayer=window.dataLayer||[];
function gtag(){window.dataLayer.push(arguments)}
window.gtag=window.gtag||gtag;
/* 이름이 정해진 횟수 이벤트만 보낸다 (name: 소문자·숫자·_ 만) */
window.gaEvent=function(name,params){if(off||window['ga-disable-'+ID])return;if(!/^[a-z0-9_]{1,40}$/.test(name))return;
 var p={};if(params)for(var k in params){var v=params[k];if(/^[a-z0-9_\-]{1,40}$/.test(String(v)))p[k]=String(v)}
 try{gtag('event',name,p)}catch(e){}};
if(!off){
 gtag('js',new Date());
 gtag('config',ID,{anonymize_ip:true,allow_google_signals:false,allow_ad_personalization_signals:false,page_title:APP,page_location:location.origin+location.pathname,page_referrer:''});
 /* 화면 틀이 다 맞춰진(hydration) 뒤에 불러온다: 먼저 넣으면 앱 화면 복원과 부딪혀요 */
 var go=function(){setTimeout(function(){var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;(document.head||document.documentElement).appendChild(s)},2500)};if(document.readyState==='complete')go();else addEventListener('load',go);
}
function bind(){var c=document.getElementById('gaOpt');if(!c)return;c.checked=off;
 c.addEventListener('change',function(){try{if(c.checked){localStorage.setItem(K,'1');off=true;window['ga-disable-'+ID]=true}else{localStorage.removeItem(K);off=false;window['ga-disable-'+ID]=false}}catch(e){}})}
window.gaBind=bind;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind);else bind();
/* 버튼 종류만 센다 (저장·열기·그림·도형 추가 등). 치수·공간 이름은 읽지 않는다. */
var MAP={'파일로 저장':'file_save','파일 열기':'file_open','그림':'image_export','되돌리기':'undo','샘플로 되돌리기':'sample_reset','사각형':'shape_add','원':'shape_add','삭제':'shape_delete'};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button');if(!b||b.closest('.gaset'))return;
 var k=(b.getAttribute('aria-label')||b.textContent||'').trim();if(MAP[k])window.gaEvent(MAP[k])},true);
/* 이 앱엔 설정 화면이 없어서, 맨 위 제목 줄 아래에 접힌 '분석 설정'을 둔다. 화면이 다 그려진 뒤에 붙인다(앱 코드는 그대로). */
function mount(){var sub=document.querySelector('header p.truncate');if(!sub||document.getElementById('gaSet'))return false;
 var st=document.createElement('style');st.textContent='.gaset{position:relative;margin-top:2px}.gaset>summary{list-style:none;cursor:pointer;font-size:12px;color:#9a948a;text-decoration:underline;min-height:24px;display:inline-flex;align-items:center}.gaset>summary::-webkit-details-marker{display:none}.gaset .gapanel{position:fixed;left:12px;right:12px;top:100px;z-index:60;max-width:420px;background:#fffcf6;border:1px solid #d4cdc0;border-radius:12px;padding:14px;box-shadow:0 0 0 1px #1b19140f,0 8px 24px #1b19141f;color:#1b1914}.gaset label{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:44px}.gaset b{font-size:14px;font-weight:600;display:block}.gaset small{font-size:12px;color:#6e6860;line-height:1.45;display:block}.gaset p{font-size:12px;color:#6e6860;line-height:1.5;margin:8px 0 0}.gaset input{appearance:none;-webkit-appearance:none;flex:none;width:50px;height:30px;border-radius:15px;background:#d4cdc0;position:relative;margin:0;border:0}.gaset input::after{content:"";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:transform .2s}.gaset input:checked{background:#2d4a3e}.gaset input:checked::after{transform:translateX(20px)}';
 document.head.appendChild(st);
 var d=document.createElement('details');d.className='gaset';d.id='gaSet';
 d.innerHTML='<summary>분석 설정</summary><div class="gapanel"><label for="gaOpt"><span><b>내 기기 분석 제외</b><small>켜 두면 이 기기의 사용 기록은 통계에서 빠져요</small></span><input id="gaOpt" type="checkbox" role="switch"></label><p>앱 개선을 위해 Google Analytics로 화면 방문과 버튼 사용 횟수만 세요. 이때 쿠키를 써요. 입력한 내용은 보내지 않고, 광고에도 쓰지 않아요.</p></div>';
 sub.parentNode.appendChild(d);bind();return true}
var tries=0;function w(){if(mount()||++tries>40)return;setTimeout(w,250)}
var st=function(){setTimeout(w,2600)};if(document.readyState==='complete')st();else addEventListener('load',st);
})();

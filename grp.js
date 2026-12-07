/* 스피드 게임 올림픽 공통: 입장 방식 (조 이름 직접 쓰기 / 학년·반 고르기)
   - 진행자 메뉴에서 고르면 6종목 모두에 똑같이 적용 (ntfy 채널 하나로 공유)
   - 학년·반 모드: 학생 입장 화면의 '조 이름' 칸 대신 부서 → 학년 → 반 버튼, 값은 "중1-1반" 형식 */
(function(){
  var TOPIC="https://ntfy.sh/hdk-retreat-r7k2m9-gmode";
  /* 반 편성: 중등부 1~3학년 2반씩, 고등부 1학년 2반 · 2학년 3반 · 3학년 2반 */
  var DEPS=[{k:"중",n:"중등부",rooms:[2,2,2]},{k:"고",n:"고등부",rooms:[2,3,2]}];
  var LABELS=[];DEPS.forEach(function(d){d.rooms.forEach(function(r,gi){for(var i=1;i<=r;i++)LABELS.push(d.k+(gi+1)+"-"+i+"반")})});
  var mode="team",srvT=0;
  try{var c=JSON.parse(localStorage.getItem("grp-mode")||"null");if(c&&c.m)mode=c.m}catch(e){}
  document.documentElement.classList.toggle("solo",mode==="solo");
  var $=function(s){return document.querySelector(s)};
  var sel={d:null,g:null,r:null};

  var css=document.createElement("style");
  css.textContent=".gpk{display:flex;flex-direction:column;gap:8px}.gpk .row{display:flex;gap:8px;flex-wrap:wrap}"+
    ".gpk button{flex:1;min-width:70px;font:900 18px 'Noto Sans KR',sans-serif;padding:12px 6px;border:3px solid #141414;border-radius:14px;background:#fff;color:#141414;cursor:pointer;box-shadow:3px 3px 0 #141414}"+
    ".gpk button.on{background:#141414;color:#fff}.gpk small{font:800 13px 'Noto Sans KR',sans-serif;opacity:.7}.gpk .pick{font:900 17px 'Noto Sans KR',sans-serif}"+
    ".gmbox{background:#fff;border:3px solid #141414;border-radius:16px;padding:12px 14px;margin:10px 0;box-shadow:4px 4px 0 #141414}"+
    ".gmbox .row{display:flex;gap:8px;margin-top:8px}.gmbox button{flex:1;font:900 16px 'Noto Sans KR',sans-serif;padding:10px;border:3px solid #141414;border-radius:12px;background:#fff;cursor:pointer}"+
    ".gmbox button.on{background:#ffd22e}.gmbox p{margin:6px 0 0;font:700 13px 'Noto Sans KR',sans-serif;opacity:.75}"+
    /* 개인전: 조 순위·조 칸·줄다리기 그림 숨김 */
    "html.solo #teams,html.solo #tugviz,html.solo table.gs,html.solo p.ttl:has(+table.gs),html.solo #total-teams{display:none!important}"+
    "html.solo .bmain{grid-template-columns:minmax(0,1fr)!important}";
  document.head.appendChild(css);

  function parse(v){var m=/^([중고])([1-3])-(\d)반$/.exec(String(v||"").replace(/\s+/g,""));return m?{d:m[1],g:+m[2],r:+m[3]}:null}
  function label(){return sel.d&&sel.g&&sel.r?sel.d+sel.g+"-"+sel.r+"반":""}

  /* ---------- 학생 입장 화면 ---------- */
  function studentUI(){
    var inp=$("#grp");if(!inp)return;
    var lab=document.querySelector('label[for="grp"]'),box=$("#gpk");
    if(mode==="solo"){   /* 개인전: 이름만 — 조 칸은 숨기고 값은 '개인' */
      if(box)box.remove();inp.style.display="none";if(lab){lab.style.display="none"}inp.value="개인";
      var nt=$("#gpSolo");if(!nt){nt=document.createElement("p");nt.id="gpSolo";nt.style.cssText="margin:4px 0 0;font:800 14px 'Noto Sans KR',sans-serif;opacity:.75";nt.textContent="🙋 개인전이에요 · 이름만 쓰고 입장해요";inp.parentNode.insertBefore(nt,inp)}
      return;
    }
    {var nt2=$("#gpSolo");if(nt2)nt2.remove();if(lab)lab.style.display="";if(inp.value==="개인")inp.value=""}
    if(mode!=="class"){
      if(box)box.remove();inp.style.display="";if(lab)lab.textContent="조 이름";
      if(parse(inp.value))inp.value="";   /* 반 이름이 남아 있으면 비움 */
      return;
    }
    if(lab)lab.textContent="학년·반";inp.style.display="none";
    if(!box){box=document.createElement("div");box.id="gpk";box.className="gpk";inp.parentNode.insertBefore(box,inp.nextSibling);
      var p0=parse(inp.value);if(p0)sel=p0}   /* 처음 그릴 때만 입력칸 값(이전 반)으로 미리 선택 */
    var d=DEPS.filter(function(x){return x.k===sel.d})[0];
    var h='<div class="row">'+DEPS.map(function(x){return '<button type="button" data-gd="'+x.k+'" class="'+(sel.d===x.k?"on":"")+'">'+x.n+'</button>'}).join("")+'</div>';
    if(d)h+='<div class="row">'+d.rooms.map(function(r,i){return '<button type="button" data-gg="'+(i+1)+'" class="'+(sel.g===i+1?"on":"")+'">'+(i+1)+'학년</button>'}).join("")+'</div>';
    if(d&&sel.g){var n=d.rooms[sel.g-1];h+='<div class="row">';for(var i=1;i<=n;i++)h+='<button type="button" data-gr="'+i+'" class="'+(sel.r===i?"on":"")+'">'+i+'반</button>';h+='</div>'}
    h+='<span class="pick">'+(label()?"👉 "+label():'<small>부서 → 학년 → 반을 차례로 눌러 주세요</small>')+'</span>';
    box.innerHTML=h;inp.value=label();lastV=inp.value;
  }
  document.addEventListener("click",function(e){
    var b=e.target.closest&&e.target.closest("#gpk button");if(!b)return;e.preventDefault();
    if(b.dataset.gd){sel={d:b.dataset.gd,g:null,r:null}}
    else if(b.dataset.gg){sel.g=+b.dataset.gg;sel.r=null;var d=DEPS.filter(function(x){return x.k===sel.d})[0];if(d&&d.rooms[sel.g-1]===1)sel.r=1}
    else if(b.dataset.gr){sel.r=+b.dataset.gr}
    studentUI();
  });
  /* 게임이 다른 기기 정보로 #grp 값을 바꾸면 버튼도 맞춰 줌 */
  var lastV="";setInterval(function(){var i=$("#grp");if(!i||mode!=="class")return;
    if(mode!=="class")return;if(i.value!==lastV&&i.value!==label()){var p=parse(i.value);if(p){sel=p;studentUI()}}   /* 게임이 값을 바꿨을 때만 */
    lastV=i.value},400);

  /* ---------- 진행자 메뉴 ---------- */
  /* 설정은 메인 페이지(관계자 전용)에서만. 각 종목 진행자 메뉴에는 현재 상태만 보여 줌 */
  function adminUI(){
    var hub=$("#gmHub");
    if(!hub){var ad=$("#admin .astat")||$("#admin .ahead");if(!ad)return;
      var st=$("#gmstat");if(!st){st=document.createElement("p");st.id="gmstat";st.style.cssText="margin:8px 0;font:800 14px 'Noto Sans KR',sans-serif;text-align:center";ad.parentNode.insertBefore(st,ad.nextSibling)}
      st.innerHTML='👥 입장 방식: <b>'+(mode==="class"?"🏫 학년·반 고르기":mode==="solo"?"🙋 개인전":"✍️ 조 이름 쓰기")+'</b> <a href="../" target="_blank" rel="noopener" style="color:inherit">(메인 페이지에서 6종목 한 번에 변경)</a>';
      return}
    var box=$("#gmbox");if(!box){box=document.createElement("div");box.id="gmbox";box.className="gmbox";hub.appendChild(box)}
    var step=$("#gmStep");if(step)step.textContent=mode==="class"?"이름·학년·반 고르고":mode==="solo"?"이름만 쓰고":"이름·조(숫자) 쓰고";
    box.innerHTML='<b>👥 입장 방식 · 6종목 전체 적용</b> <small style="font-weight:700;opacity:.7">(바꾸면 모든 종목의 학생 화면이 바로 바뀌어요)</small>'+
      '<div class="row"><button type="button" data-gm="team" class="'+(mode==="team"?"on":"")+'">✍️ 조 이름 쓰기</button><button type="button" data-gm="class" class="'+(mode==="class"?"on":"")+'">🏫 학년·반 고르기</button><button type="button" data-gm="solo" class="'+(mode==="solo"?"on":"")+'">🙋 개인전</button></div>'+
      '<p>'+(mode==="class"?"학생은 부서 → 학년 → 반 버튼으로 골라요 (예: 중1-1반) · 순위가 반별로 나와요":mode==="solo"?"학생은 이름만 쓰고 입장해요 · 조 순위 없이 개인 순위만 나와요 (리듬은 조 대항이라 개인전에선 빼 주세요)":"학생이 조 이름을 직접 써요 (숫자만 쓰면 '3조'처럼 자동)")+'</p>';
  }
  document.addEventListener("click",function(e){
    var b=e.target.closest&&e.target.closest("#gmbox button[data-gm]");if(!b)return;
    var m=b.dataset.gm;if(m===mode)return;
    b.disabled=true;
    fetch(TOPIC,{method:"POST",body:JSON.stringify({m:m})}).then(function(r){if(!r.ok)throw 0;setMode(m,0,false)})
      .catch(function(){alert("입장 방식을 보내지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.")}).finally(function(){b.disabled=false});
  });

  /* ---------- 리듬(큰 화면): 반 목록으로 채우기 ---------- */
  function beatUI(){
    var t=$("#tName");if(!t)return;
    t.placeholder=mode==="class"?"반 이름 (예: 중1-1반)":"조 이름 (예: 5조)";
    var b=$("#gmBeat");
    if(mode!=="class"){if(b)b.remove();return}
    if(!b){b=document.createElement("button");b.id="gmBeat";b.type="button";b.textContent="🏫 학년·반 "+LABELS.length+"개로 목록 바꾸기";
      b.style.cssText="margin:8px 0;font:900 15px 'Noto Sans KR',sans-serif;padding:8px 14px;border-radius:10px;border:2px solid currentColor;background:transparent;color:inherit;cursor:pointer";
      t.parentNode.parentNode.insertBefore(b,t.parentNode.nextSibling);
      b.addEventListener("click",function(){if(!confirm("조 목록을 학년·반 "+LABELS.length+"개로 바꿀까요? (지금까지 리듬 기록은 지워져요)"))return;
        localStorage.setItem("beat1-teams",JSON.stringify(LABELS.map(function(n){return {n:n,best:0,pts:0,tries:0,done:false}})));location.reload()})}
  }

  function applyAll(){studentUI();adminUI();beatUI()}
  function setMode(m,t,fromSrv){if(fromSrv){if(t<srvT)return;srvT=t}mode=m==="class"?"class":m==="solo"?"solo":"team";document.documentElement.classList.toggle("solo",mode==="solo");try{localStorage.setItem("grp-mode",JSON.stringify({m:mode}))}catch(e){}applyAll()}
  window.GRPMODE={get mode(){return mode},labels:LABELS};

  try{var es=new EventSource(TOPIC+"/sse?since=all");
    es.onmessage=function(e){try{var m=JSON.parse(e.data);if(m.event!=="message")return;var x=JSON.parse(m.message);if(x&&x.m)setMode(x.m,(m.time||0)*1000,true)}catch(_){}}}catch(e){}
  /* 실시간 서버는 12시간만 보관 → 진행자 메뉴를 열면 학년·반 설정을 다시 알려 줌(6시간 넘게 지났을 때만) */
  setTimeout(function(){if(location.hash==="#admin"&&mode!=="team"&&Date.now()-srvT>6*3600e3)fetch(TOPIC,{method:"POST",body:JSON.stringify({m:mode})}).catch(function(){})},4000);
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",applyAll);else applyAll();
})();

/* 스피드 게임 올림픽 공통: 입장 방식 (조 이름 직접 쓰기 / 학년·반 고르기)
   - 진행자 메뉴에서 고르면 6종목 모두에 똑같이 적용 (ntfy 채널 하나로 공유)
   - 학년·반 모드: 학생 입장 화면의 '조 이름' 칸 대신 부서 → 학년 → 반 버튼, 값은 "중1-1반" 형식
   - 반 편성(부서·학년 수·학년별 반 수)은 메인 페이지에서 고치고 같은 채널로 6종목에 보냄 */
(function(){
  var TOPIC="https://ntfy.sh/hdk-retreat-r7k2m9-gmode";
  /* 반 편성: 중등부 1~3학년 2반씩, 고등부 1학년 2반 · 2학년 3반 · 3학년 2반 */
  /* 🎵 리듬 맞춰 말하기 숨김 스위치 — 다시 보이려면 false 로 (종합 순위는 total/index.html 의 HIDE_BEAT 도 false) */
  var NOBEAT=true,NG=NOBEAT?5:6;
  document.documentElement.classList.toggle("nobeat",NOBEAT);
  var DEF_DEPS=[{k:"중",n:"중등부",rooms:[2,2,2]},{k:"고",n:"고등부",rooms:[2,3,2]}];
  var DEPS=DEF_DEPS,LABELS=[];
  /* 반 편성은 메인 페이지에서 고치고 6종목에 함께 보냄 → 검사해서 쓰기 */
  function cleanDeps(a){if(!Array.isArray(a)||!a.length||a.length>4)return null;var ks={},out=[];
    for(var i=0;i<a.length;i++){var d=a[i]||{};var n=String(d.n||"").trim().slice(0,8);if(!n)return null;var k=n.charAt(0);if(ks[k])return null;ks[k]=1;
      var r=Array.isArray(d.rooms)?d.rooms.map(function(x){return Math.max(1,Math.min(9,parseInt(x,10)||1))}):[];if(!r.length||r.length>6)return null;out.push({k:k,n:n,rooms:r})}
    return out}
  function setDeps(a){var c=cleanDeps(a);if(!c)return false;DEPS=c;LABELS=[];DEPS.forEach(function(d){d.rooms.forEach(function(r,gi){for(var i=1;i<=r;i++)LABELS.push(d.k+(gi+1)+"-"+i+"반")})});return true}
  var mode="team",srvT=0;
  try{var c=JSON.parse(localStorage.getItem("grp-mode")||"null");if(c&&c.m)mode=c.m;if(!(c&&setDeps(c.deps)))setDeps(DEF_DEPS)}catch(e){setDeps(DEF_DEPS)}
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
    "html.solo .bmain{grid-template-columns:minmax(0,1fr)!important}html.solo .tmo{display:none!important}"+
    /* 리듬 숨김: 메인 페이지의 리듬 카드·경로·규칙 줄 */
    "html.nobeat .bt,html.nobeat .b6,html.nobeat a[href^='../beat/'],html.nobeat a[href^='./beat/']{display:none!important}html:not(.nobeat) .b5{display:none!important}";
  document.head.appendChild(css);

  function parse(v){var m=/^(.)(\d)-(\d)반$/.exec(String(v||"").replace(/\s+/g,""));if(!m)return null;
    var d=DEPS.filter(function(x){return x.k===m[1]})[0];if(!d||+m[2]<1||+m[2]>d.rooms.length||+m[3]<1||+m[3]>d.rooms[+m[2]-1])return null;return {d:m[1],g:+m[2],r:+m[3]}}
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
    if(b.dataset.gd){sel={d:b.dataset.gd,g:null,r:null};var d0=DEPS.filter(function(x){return x.k===sel.d})[0];if(d0&&d0.rooms.length===1){sel.g=1;if(d0.rooms[0]===1)sel.r=1}}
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
      st.innerHTML='👥 입장 방식: <b>'+(mode==="class"?"🏫 학년·반 고르기":mode==="solo"?"🙋 개인전":"✍️ 조 이름 쓰기")+'</b> <a href="../" target="_blank" rel="noopener" style="color:inherit">(메인 페이지에서 '+NG+'종목 한 번에 변경)</a>';
      return}
    var box=$("#gmbox");if(!box){box=document.createElement("div");box.id="gmbox";box.className="gmbox";hub.appendChild(box)}
    var VS={team:["👥","조 대항전","개인상도 있어요"],"class":["🏫","반 대항전","개인상도 있어요"],solo:["🙋","개인전","개인 순위로 시상해요"]}[mode];
    var vi=$("#gmVsI"),vs=$("#gmVs"),aw=$("#gmAw"),kk=$("#gmKick");if(vi)vi.textContent=VS[0];if(vs)vs.textContent=VS[1];if(aw)aw.textContent=VS[2];
    if(kk)kk.textContent="📱 "+NG+"종목 · "+(mode==="solo"?"개인전":VS[1]+" · 개인상");
    /* 입장 방식에 따라 바뀌는 설명: data-u="조 방식|반 방식|개인전" */
    var mi=mode==="class"?1:mode==="solo"?2:0;document.querySelectorAll("[data-u]").forEach(function(el){var p=el.getAttribute("data-u").split("|");el.innerHTML=p[mi]!=null?p[mi]:p[0];el.style.display=el.innerHTML===""&&el.tagName!=="SPAN"?"none":""});
    var step=$("#gmStep");if(step)step.textContent=mode==="class"?"이름·학년·반 고르고":mode==="solo"?"이름만 쓰고":"이름·조(숫자) 쓰고";
    box.innerHTML='<b>👥 입장 방식 · '+NG+'종목 전체 적용</b> <small style="font-weight:700;opacity:.7">(바꾸면 모든 종목의 학생 화면이 바로 바뀌어요)</small>'+
      '<div class="row"><button type="button" data-gm="team" class="'+(mode==="team"?"on":"")+'">✍️ 조 이름 쓰기</button><button type="button" data-gm="class" class="'+(mode==="class"?"on":"")+'">🏫 학년·반 고르기</button><button type="button" data-gm="solo" class="'+(mode==="solo"?"on":"")+'">🙋 개인전</button></div>'+
      '<p>'+(mode==="class"?"학생은 부서 → 학년 → 반 버튼으로 골라요 (예: 중1-1반) · 순위가 반별로 나와요":mode==="solo"?"학생은 이름만 쓰고 입장해요 · 조 순위 없이 개인 순위만 나와요"+(NOBEAT?"":" (리듬은 조 대항이라 개인전에선 빼 주세요)"):"학생이 조 이름을 직접 써요 (숫자만 쓰면 '3조'처럼 자동)")+'</p>'+
      (mode==="class"?'<div id="gmEd"></div>':'');
    if(mode==="class")drawEd();
  }
  /* ---------- 메인 페이지: 반 편성 고치기 (부서 · 학년 수 · 학년별 반 수) ---------- */
  var ED=null,edDirty=false;
  function edFrom(){ED=DEPS.map(function(d){return {n:d.n,rooms:d.rooms.slice()}});edDirty=false}
  function edLabels(){var c=cleanDeps(ED);if(!c)return null;var L=[];c.forEach(function(d){d.rooms.forEach(function(r,gi){for(var i=1;i<=r;i++)L.push(d.k+(gi+1)+"-"+i+"반")})});return L}
  function drawEd(){var el=$("#gmEd");if(!el)return;if(!ED||!edDirty)edFrom();
    var st='style="width:52px;font:900 16px \'Noto Sans KR\',sans-serif;padding:6px;border:2px solid #141414;border-radius:8px;text-align:center"';
    var h='<div style="margin-top:12px;border-top:2px dashed #141414;padding-top:10px"><b>🏫 반 편성</b> <small style="font-weight:700;opacity:.7">(부서 · 학년 수 · 학년별 반 수)</small>';
    ED.forEach(function(d,di){
      h+='<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;font:800 14px \'Noto Sans KR\',sans-serif">'+
        '<input data-en="'+di+'" value="'+String(d.n).replace(/"/g,"&quot;")+'" maxlength="8" style="width:90px;font:900 16px \'Noto Sans KR\',sans-serif;padding:6px;border:2px solid #141414;border-radius:8px">'+
        '<span>학년 수</span><button type="button" data-eg="'+di+'" data-dv="-1" style="flex:none;padding:4px 10px">−</button><b style="min-width:18px;text-align:center">'+d.rooms.length+'</b><button type="button" data-eg="'+di+'" data-dv="1" style="flex:none;padding:4px 10px">+</button>'+
        '<span style="margin-left:6px">반 수:</span>'+d.rooms.map(function(r,gi){return '<span>'+(gi+1)+'학년</span><input type="number" min="1" max="9" data-er="'+di+'-'+gi+'" value="'+r+'" '+st+'>'}).join("")+
        (ED.length>1?'<button type="button" data-edel="'+di+'" style="flex:none;padding:4px 8px;font-size:13px">✕</button>':'')+'</div>'});
    var L=edLabels();
    h+='<div class="row" style="margin-top:10px">'+(ED.length<4?'<button type="button" id="gmEdAdd" style="flex:none;font-size:14px">➕ 부서 추가</button>':'')+
      '<button type="button" id="gmEdDef" style="flex:none;font-size:14px">↺ 기본값</button><button type="button" id="gmEdSave" class="'+(edDirty?"on":"")+'" '+(L?"":"disabled")+'>💾 '+NG+'종목에 적용</button></div>'+
      '<p id="gmEdPrev">'+(L?(edDirty?"<b style='color:#c0392b'>아직 적용 안 됨</b> · ":"✅ 적용 중 · ")+"총 "+L.length+"개 반: "+L.join(", "):"⚠️ 부서 이름을 쓰고, 첫 글자가 서로 달라야 해요 (예: 중등부·고등부)")+'</p></div>';
    el.innerHTML=h}
  function edChanged(redraw){edDirty=true;if(redraw)drawEd();else{var L=edLabels(),p=$("#gmEdPrev"),b=$("#gmEdSave");if(p)p.innerHTML=L?"<b style='color:#c0392b'>아직 적용 안 됨</b> · 총 "+L.length+"개 반: "+L.join(", "):"⚠️ 부서 이름을 쓰고, 첫 글자가 서로 달라야 해요 (예: 중등부·고등부)";if(b){b.disabled=!L;b.classList.add("on")}}}
  document.addEventListener("input",function(e){var t=e.target;if(!t.closest||!t.closest("#gmEd")||!ED)return;
    if(t.dataset.en!=null){ED[+t.dataset.en].n=t.value;edChanged(false)}
    else if(t.dataset.er){var a=t.dataset.er.split("-");ED[+a[0]].rooms[+a[1]]=Math.max(1,Math.min(9,parseInt(t.value,10)||1));edChanged(false)}});
  document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("#gmEd button");if(!b||!ED)return;e.preventDefault();
    if(b.dataset.eg!=null){var d=ED[+b.dataset.eg],n=Math.max(1,Math.min(6,d.rooms.length+(+b.dataset.dv)));while(d.rooms.length<n)d.rooms.push(1);d.rooms.length=n;edChanged(true)}
    else if(b.dataset.edel!=null){ED.splice(+b.dataset.edel,1);edChanged(true)}
    else if(b.id==="gmEdAdd"){ED.push({n:"",rooms:[1,1,1]});edChanged(true)}
    else if(b.id==="gmEdDef"){ED=DEF_DEPS.map(function(d){return {n:d.n,rooms:d.rooms.slice()}});edChanged(true)}
    else if(b.id==="gmEdSave"){var c=cleanDeps(ED);if(!c)return;b.disabled=true;
      fetch(TOPIC,{method:"POST",body:JSON.stringify({m:"class",deps:c})}).then(function(r){if(!r.ok)throw 0;edDirty=false;setMode("class",0,false,c)})
        .catch(function(){alert("반 편성을 보내지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.");b.disabled=false})}});
  document.addEventListener("click",function(e){
    var b=e.target.closest&&e.target.closest("#gmbox button[data-gm]");if(!b)return;
    var m=b.dataset.gm;if(m===mode)return;
    b.disabled=true;
    fetch(TOPIC,{method:"POST",body:JSON.stringify({m:m,deps:DEPS})}).then(function(r){if(!r.ok)throw 0;setMode(m,0,false)})
      .catch(function(){alert("입장 방식을 보내지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.")}).finally(function(){b.disabled=false});
  });

  /* ---------- 리듬(큰 화면): 반 목록으로 채우기 ---------- */
  function beatUI(){
    var t=$("#tName");if(!t)return;
    t.placeholder=mode==="class"?"반 이름 (예: 중1-1반)":"조 이름 (예: 5조)";
    var b=$("#gmBeat");
    if(mode!=="class"){if(b)b.remove();return}
    if(b&&+b.dataset.n!==LABELS.length){b.remove();b=null}
    if(!b){b=document.createElement("button");b.id="gmBeat";b.type="button";b.textContent="🏫 학년·반 "+LABELS.length+"개로 목록 바꾸기";b.dataset.n=LABELS.length;
      b.style.cssText="margin:8px 0;font:900 15px 'Noto Sans KR',sans-serif;padding:8px 14px;border-radius:10px;border:2px solid currentColor;background:transparent;color:inherit;cursor:pointer";
      t.parentNode.parentNode.insertBefore(b,t.parentNode.nextSibling);
      b.addEventListener("click",function(){if(!confirm("조 목록을 학년·반 "+LABELS.length+"개로 바꿀까요? (지금까지 리듬 기록은 지워져요)"))return;
        localStorage.setItem("beat1-teams",JSON.stringify(LABELS.map(function(n){return {n:n,best:0,pts:0,tries:0,done:false}})));location.reload()})}
  }

  /* ---------- 종목 화면 문구: 입장 방식에 맞게 '조' → '반' / 개인전이면 조 문구 빼기 ---------- */
  var RW={"class":[[/이름·조를 쓰면/g,"이름 쓰고 반을 고르면"],[/이름·조를/g,"이름·반을"],[/이름·조/g,"이름·반"],[/조별/g,"반별"],[/조 ?점수/g,"반 점수"],[/1등 조/g,"1등 반"],[/우리 조를/g,"우리 반을"],[/조원 1인당/g,"반 1인당"],[/조원/g,"반 친구"],
      [/조에 \+/g,"반에 +"],[/조 없음/g,"반 없음"],[/조 승부/g,"반 승부"],[/많은 조가/g,"많은 반이"],[/조 대항/g,"반 대항"],[/조보너스/g,"반 보너스"],[/다른 조·반/g,"다른 반"],[/^조$/,"반"]],
    solo:[[/이름·조를 쓰면/g,"이름을 쓰면"],[/이름·조/g,"이름"],[/ · 조에 \+\d+/g,""],[/우리 조를 위해/g,"최고 기록을 위해"],[/ · 이름을 끌어서 다른 조·반으로 옮기기/g,""],[/조 대항/g,"개인전"]]};
  var ORIG=new WeakMap(),SET=new WeakMap(),rwBusy=false;
  function rwNode(n){var cur=n.nodeValue;var o=ORIG.get(n);if(o==null||SET.get(n)!==cur){o=cur;ORIG.set(n,o)}
    var v=o,R=RW[mode];if(R)R.forEach(function(r){v=v.replace(r[0],r[1])});if(v!==cur){n.nodeValue=v}SET.set(n,v)}
  function rwTree(root){if(!root||$("#gmHub"))return;rwBusy=true;
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){var p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)||!/조/.test(ORIG.get(n)||n.nodeValue))return 2;return 1}});
    var n;while((n=w.nextNode()))rwNode(n);
    if(root.querySelectorAll)root.querySelectorAll("input[placeholder*='조']").forEach(function(i){var o=i.dataset.ph0||(i.dataset.ph0=i.placeholder);i.placeholder=mode==="class"?o.replace(/조/g,"반").replace("3반","중1-1반"):o});
    rwBusy=false}
  if(window.MutationObserver)new MutationObserver(function(ms){if(rwBusy||mode==="team"&&!document.documentElement.classList.contains("rwd"))return;
    ms.forEach(function(m){if(m.type==="characterData")rwTree(m.target.parentNode);else m.addedNodes.forEach(function(x){rwTree(x.nodeType===3?x.parentNode:x)})})})
    .observe(document.documentElement,{subtree:true,childList:true,characterData:true});
  function applyAll(){studentUI();adminUI();beatUI();if(mode!=="team")document.documentElement.classList.add("rwd");rwTree(document.body);document.documentElement.classList.add("gmr")}
  function setMode(m,t,fromSrv,deps){if(fromSrv){if(t<srvT)return;srvT=t}
    if(deps){var before=LABELS.join();if(setDeps(deps)&&LABELS.join()!==before){var p=parse($("#grp")&&$("#grp").value);if(!p){sel={d:null,g:null,r:null};var bx=$("#gpk");if(bx)bx.remove()}if(!edDirty)ED=null}}
    mode=m==="class"?"class":m==="solo"?"solo":"team";document.documentElement.classList.toggle("solo",mode==="solo");try{localStorage.setItem("grp-mode",JSON.stringify({m:mode,deps:DEPS}))}catch(e){}applyAll()}
  window.GRPMODE={get mode(){return mode},get labels(){return LABELS.slice()},get deps(){return DEPS}};

  try{var es=new EventSource(TOPIC+"/sse?since=all");
    es.onmessage=function(e){try{var m=JSON.parse(e.data);if(m.event!=="message")return;var x=JSON.parse(m.message);if(x&&x.m)setMode(x.m,(m.time||0)*1000,true,x.deps)}catch(_){}}}catch(e){}
  /* 실시간 서버는 12시간만 보관 → 진행자 메뉴를 열면 학년·반 설정을 다시 알려 줌(6시간 넘게 지났을 때만) */
  setTimeout(function(){if(location.hash==="#admin"&&mode!=="team"&&Date.now()-srvT>6*3600e3)fetch(TOPIC,{method:"POST",body:JSON.stringify({m:mode,deps:DEPS})}).catch(function(){})},4000);
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",applyAll);else applyAll();
})();

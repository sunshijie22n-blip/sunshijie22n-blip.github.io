// The site renderer calls this after it has mounted the localized homepage.
// All controls are local to this figure. Graph inputs are validated on restore.
function mountTPR(host, lang, preview) {
  if (!host || host.querySelector(".lab")) return;
  const t = (zh, en, ja) => lang === "ja" ? ja : lang === "en" ? en : zh;
  const title = t("两阶段路由", "Two-phase routing", "二段階ルーティング");
  const relayLabel = t("中继", "Relay", "中継");
  const peakLabel = t("峰值利用率", "Peak use", "最大利用率");
  const demandLabel = t("流量需求", "Demand", "需要量");
  const capacityLabel = t("容量", "Capacity", "容量");
  const splitLabel = t("分流比例", "Split", "分配比率");
  const linkLabel = t("链路", "Link", "リンク");
  const overload = t("过载","Overloaded","過負荷");
  const pause = t("暂停动画", "Pause animation", "アニメーションを停止");
  const play = t("播放动画", "Play animation", "アニメーションを再生");
  const info = t("原理与链路详情","How it works and link details","仕組みとリンクの詳細");
  const undo = t("撤销","Undo","元に戻す");
  const reset = t("重置","Reset","リセット");
  const close = t("关闭","Close","閉じる");
  const fmt = n => Number(n.toFixed(2));
  const pct = n => Number((100*n).toFixed(1))+"%";
  const gb = n => fmt(n)+" Gb/s";
  const pair = link => link.from+" → "+link.to;
  const copy = value => JSON.parse(JSON.stringify(value));
  const pathText = path => path.nodes.join(" → ");
  const via = m => t("经 "+m,"Via "+m,m+" 経由");
  const phaseNames = [t("第一段","Phase 1","第1段階"), t("第二段","Phase 2","第2段階")];
  const modes = {
    direct:t("最短路径","Shortest path","最短経路"),
    relay:t("经过中继","One relay","中継点を選ぶ"),
    split:t("分给多个中继","Split traffic","分けて送る")
  };
  const defaults = () => ({mode:"relay",phase:-1,relays:["C","E"],active:0,demand:8,split:50,caps:{},pinned:""});
  const evaluate = s => s.mode==="direct" ? TPR.direct(s.demand,s.caps) :
    TPR.evaluate(s.mode==="split" ? s.relays : [s.relays[0]],s.demand,s.split,s.caps);
  const key = preview ? "tpr-editor-explain" : "tpr-explain";
  let state = defaults(), paused = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  let result, message="", hoverLink="", hoverRelay="", flowKey="";
  const stack=[];
  const current=()=>state;
  function valid(s) {
    if (!s || !Object.hasOwn(modes,s.mode) || ![-1,0,1].includes(s.phase) ||
        !Array.isArray(s.relays) || s.relays.length!==2 || !Number.isInteger(s.split) ||
        ![0,1].includes(s.active) || typeof s.pinned!=="string" ||
        (s.pinned && !TPR.edges.some(e=>e.id===s.pinned)) || !s.caps) return false;
    try {TPR.evaluate(s.relays,s.demand,s.split,s.caps);return true;} catch {return false;}
  }
  function restore() {
    try {
      const data=JSON.parse(sessionStorage.getItem(key));
      if(!valid(data?.state))return;
      state=data.state;
      stack.length=0;
      if(Array.isArray(data.stack))stack.push(...data.stack.slice(-30).filter(valid));
      if(typeof data.paused==="boolean")paused=data.paused;
    } catch {}
  }
  function save() {
    try {sessionStorage.setItem(key,JSON.stringify({state,stack,paused}));}catch{}
  }
  restore();
  const icons = {
    pause:'<path d="M8 5v14M16 5v14" stroke-width="3"/>',
    play:'<path d="m7 4 12 8-12 8Z" fill="currentColor"/>',
    undo:'<path d="m8 4-5 5 5 5M3 9h11a5 5 0 0 1 0 10h-4"/>',
    reset:'<path d="M4 11a8 8 0 1 1 2.2 7.1M4 4v7h7"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4.4 2.7Q12 12.5 12 14M12 17v.15"/>',
  };
  const icon = id => `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[id]}</svg>`;
  const tool = (id,name,svg=id) => `<button type="button" class="lab-icon" data-action="${id}" title="${name}" aria-label="${name}">${icon(svg)}</button>`;
  const control = (id,label,min,max) => `<div class="lab-slider">
    <label for="tpr-${id}">${label}</label>
    <div class="lab-range">
      <button type="button" data-action="${id}-down" aria-label="${label} −1">−</button>
      <input type="range" id="tpr-${id}" min="${min}" max="${max}" step="1">
      <button type="button" data-action="${id}-up" aria-label="${label} +1">+</button>
    </div><output for="tpr-${id}"></output>
  </div>`;
  const lab = document.createElement("section");
  lab.className = "lab";
  lab.setAttribute("aria-label",title);
  lab.innerHTML = `
    <div class="lab-head">
      <h2>${title} <span>TPR</span></h2>${tool("info",info)}
      <div class="lab-space"></div>
      ${tool("undo",undo)}${tool("motion",pause,"pause")}${tool("reset",reset)}
    </div>
    <p class="lab-definition">${t(
      "TPR 为每份流量指定一个中继点。先从起点到中继，再从中继到终点，两段各走时延最短的路径。",
      "TPR sends each share of traffic to a chosen relay, then on to the destination. Each phase takes the lowest-delay path.",
      "TPR では、まず送信元から指定した中継点へ、次に中継点から宛先へ送ります。各区間で遅延が最小の経路を通ります。")}</p>
    <div class="lab-modes" role="group" aria-label="${t("比较路由方式","Compare routing methods","経路の比較")}">
      ${Object.entries(modes).map(([id,name])=>`<button type="button" data-mode="${id}">${name}</button>`).join("")}
    </div>
    <div class="lab-direct" hidden></div>
    <div class="lab-paths" role="group">
      ${[0,1].map(i => `<button class="lab-path" type="button" data-slot="${i}">
        <span class="lab-path-top"><b></b><span></span></span>
        <span class="lab-via"></span>
      </button>`).join("")}
    </div>
    <div class="lab-help"></div>
    <div class="lab-map">
      <div class="lab-nodes" role="group" aria-label="${relayLabel}"></div>
      <svg class="lab-network" viewBox="0 0 500 268" role="group" aria-label="${linkLabel}">
        <g class="lab-wires"></g>
        <path class="lab-ghost" pointer-events="none" fill="none"/>
        <g class="lab-packets" pointer-events="none" aria-hidden="true"></g>
        <g class="lab-labels" pointer-events="none" aria-hidden="true"></g>
      </svg>
    </div>
    <div class="lab-insight" aria-live="polite" aria-atomic="true">
      <div class="lab-summary"><strong></strong><span></span></div>
      <p></p><button type="button" data-action="explain"></button>
    </div>
    <div class="lab-inspector" hidden>
      <div class="lab-details"><strong></strong><span></span>${tool("unpin",close,"close")}</div>
      ${control("capacity",capacityLabel,1,20)}
    </div>
    ${control("demand",demandLabel,0,20)}
    <div class="lab-split">${control("split",splitLabel,0,100)}</div>
    <div class="lab-actions">
      <button type="button" data-action="balance">${t("优化分流","Best split","分配を最適化")}</button>
      <button type="button" data-action="optimize">${t("自动选路","Best routes","経路を最適化")}</button>
    </div>
    <dialog aria-labelledby="lab-about">
      <div class="lab-head"><h2 id="lab-about">${title} · TPR</h2><div class="lab-space"></div>${tool("close",close)}</div>
      <p>${t("两阶段路由（Two-Phase Routing）在源节点 S 就决定发给每个中继的份额。每份流量都先到指定中继，再到目的地 T。一段可以经过多个节点。这里向一个或两个中继发送，实际模型可以使用更多中继。",
       "In two-phase routing, the source S decides how much to send to each relay. Each share travels to its relay and then to T. Either phase can span several links. This example allows one or two relays. The model can use more.",
       "二段階ルーティング（Two-Phase Routing）では、送信元 S で各中継点に送る割合を決めます。各フローは指定の中継点を経て T に届きます。どちらの区間も複数のリンクを通ることがあります。この例では中継点を二つまで選べますが、モデルではさらに多くの中継点を使えます。")}</p>
      <p>${t("蓝色表示到中继的第一段，绿色表示从中继出发的第二段。线上的百分比是流量除以容量，超过 100% 表示过载。两份流量经过同一条链路时要相加。点任一段可单独查看每跳的时延。",
        "Blue leads to the relay and green leads from it. Link use is load divided by capacity. Loads add up on shared links. Red indicates more than 100% use. Select a phase to see the delay on each link.",
        "青は中継点まで、緑は中継点から先の区間です。共通リンクでは流量を合算します。流量を容量で割った利用率が 100% を超えると赤で表示します。区間を選ぶと各リンクの遅延を確認できます。")}</p>
      <p>${t("在分流视图，优化分流固定中继，自动选路还会更换中继。两者都以 1% 的步长寻找最低的峰值利用率。时延差只计算实际有流量的路径。",
        "In the split view, Best split keeps the relays. Best routes can change them. Both minimize peak link use in 1% increments. The delay gap compares paths carrying traffic.",
        "分配の最適化では中継点を固定し、経路の最適化では中継点も選び直します。どちらも比率を 1% 刻みで調べて最大利用率を最小化します。遅延差は実際に流量のある経路で比較します。")}</p>
      <div class="lab-detail-paths"></div>
      <table><caption>${t("全部链路","All links","リンク一覧")}</caption>
        <thead><tr><th>${linkLabel}</th><th>${t("负载 / 容量","Load / capacity","負荷 / 容量")} (Gb/s)</th>
        <th>${t("利用率","Use","利用率")}</th><th>${t("时延","Delay","遅延")}</th></tr></thead>
        <tbody></tbody>
      </table>
      <p>${t("这是单一流量需求的教学示例，不模拟排队和丢包。动画速度不代表实际时延。","Single-demand illustration. Queues and drops are not simulated. Animation is not in real time.","単一の通信需要を扱う説明用の例です。待ち行列やパケット損失は扱わず、アニメーションは実時間ではありません。")}</p>
      <a class="lab-more">${t("研究方向","Research","研究内容")} →</a>
    </dialog>`;
  const $ = selector => lab.querySelector(selector);
  const action = name => $(`[data-action="${name}"]`);
  const dialog = $("dialog");
  const controls = {};
  const wires = new Map(), nodes = new Map();
  $(".lab-more").href = host.dataset.research;
  const coordinate = id => TPR.nodes[id].join(",");
  const line = route => "M" + route.nodes.map(coordinate).join("L");
  const peakOf = data => data.links.find(link=>link.utilization === data.maxUtilization);

  // A phase isolates one leg visually. It never changes the offered load.
  function switchMode(mode) {
    if(state.mode===mode && state.phase===-1)return;
    change(s=>{s.mode=mode;s.phase=-1;s.active=0;s.pinned="";});
  }
  function choose(id) {
    const i=state.relays.indexOf(id);
    if(state.mode==="split" && i!==-1) {
      change(s=>{s.active=i;s.pinned="";},"",false);
      return;
    }
    change(s=>{
      if(s.mode==="direct")s.mode="relay";
      if(s.mode==="split")s.relays[s.active]=id;
      else if(i===1)s.relays.reverse();
      else s.relays[0]=id;
      s.pinned="";
    });
  }
  for (const button of lab.querySelectorAll(".lab-modes button")) {
    button.onclick=()=>switchMode(button.dataset.mode);
  }
  const cards=Array.from(lab.querySelectorAll(".lab-path"));
  cards.forEach((card,i)=>{
    card.onclick=()=>{
      if(state.mode==="split")choose(state.relays[i]);
      else change(s=>{s.phase=s.phase===i?-1:i;s.pinned="";});
    };
  });

  // Color always means phase, even when multiple relays carry traffic.
  function teachRoute() {
    const s=state, r=result.routes[0], multi=s.mode==="split", direct=s.mode==="direct";
    lab.dataset.mode=s.mode;
    for(const button of lab.querySelectorAll(".lab-modes button")) {
      button.setAttribute("aria-pressed",String(s.mode===button.dataset.mode));
    }
    $(".lab-direct").hidden=!direct;
    $(".lab-paths").hidden=direct;
    if(direct) {
      $(".lab-direct").innerHTML=`<span>${t("从起点直接选路到终点","Lowest delay from S to T","S から T への最小遅延経路")}</span><b>${pathText(r)}</b><strong>${r.delay} ms</strong>`;
      return;
    }
    $(".lab-paths").setAttribute("aria-label",multi ?
      t("选择要更换的中继","Choose which relay to replace","変更する中継点を選択"):
      t("单独查看一段","Inspect either phase","区間ごとに見る"));
    cards.forEach((card,i)=>{
      const q=multi?result.routes[i]:r.legs[i];
      const left=card.querySelector(".lab-path-top b"), right=card.querySelector(".lab-path-top span");
      const path=card.querySelector(".lab-via");
      card.setAttribute("aria-pressed",String(multi?s.active===i:s.phase===i));
      if(multi) {
        left.textContent=via(q.relay);
        right.textContent=gb(q.flow);
        path.innerHTML=`<span>${q.legs[0].nodes.slice(0,-1).join(" → ")} → </span><strong>${q.relay}</strong><span> → ${q.legs[1].nodes.slice(1).join(" → ")}</span>`;
        card.title=pathText(q)+" · "+q.delay+" ms";
      } else {
        left.textContent=(i===0?"① ":"② ")+(i===0?t("到中继 ","To relay ","中継点 ")+r.relay+(lang==="ja"?" まで":""):t("到终点 T","To T","宛先 T まで"));
        right.textContent=q.delay+" ms";
        path.textContent=pathText(q);
        card.title=phaseNames[i]+" · "+pathText(q);
      }
    });
  }
  function showHelp() {
    const s=state, help=$(".lab-help"),ghost=$(".lab-ghost");
    ghost.removeAttribute("d");
    const edge=result.links.find(l=>l.id===hoverLink);
    if(edge) {
      help.textContent=pair(edge)+" · "+edge.load+" / "+gb(edge.capacity)+" · "+pct(edge.utilization)+" · "+edge.delay+" ms";
    } else if(hoverRelay && !(s.mode==="split" && s.relays.includes(hoverRelay))) {
      const r=TPR.route(hoverRelay);
      const part=s.phase===-1?r:r.legs[s.phase];
      ghost.setAttribute("d",line(part));
      help.textContent=via(hoverRelay)+" · "+pathText(part)+" · "+part.delay+" ms";
    } else if(message)help.textContent=message;
    else if(s.mode==="direct")help.textContent=t("点 A–G 指定中继，看看路径怎么变。","Pick A–G as a relay to change the route.","A〜G を押して中継点を指定できます。");
    else if(s.mode==="split")help.textContent=t("点 A–G 替换中继 "+s.relays[s.active]+"，拖动滑块分流。","Tap A–G to replace "+s.relays[s.active]+". Drag to split the traffic.","A〜G で中継点 "+s.relays[s.active]+" を変更し、比率を調整できます。");
    else help.textContent=t("点 ① 或 ② 看每一段，点 A–G 换中继，点连线看负载。","Tap ① or ② for a phase, A–G for a relay, or a link to see its load.","① ② で区間を表示。A〜G で中継点を変更。リンクで負荷を確認。");
  }
  for (const [id,[x,y]] of Object.entries(TPR.nodes)) {
    const terminal = id === "S" || id === "T";
    const node = document.createElement(terminal ? "span" : "button");
    node.className = terminal ? "lab-node lab-terminal" : "lab-node";
    node.style.left = x/5+"%";
    node.style.top = y/268*100+"%";
    node.innerHTML = `<span>${id}</span>`;
    if (terminal) node.title = id === "S" ? t("源节点","Source","送信元") : t("目的节点","Destination","宛先");
    else {
      node.type = "button";
      node.setAttribute("aria-label",relayLabel+" "+id);
      node.onclick = () => choose(id);
      node.onpointerenter = e => { if (e.pointerType === "mouse") {hoverRelay=id; showHelp();} };
      node.onpointerleave = node.onblur = () => { hoverRelay=""; showHelp(); };
      node.onfocus = () => { if (node.matches(":focus-visible")) {hoverRelay=id;showHelp();} };
      nodes.set(id,node);
    }
    $(".lab-nodes").append(node);
  }

  function selectLink(id) {
    const s = current();
    s.pinned = s.pinned === id ? "" : id;
    if (s.pinned) s.phase=-1;
    hoverLink = message = "";
    render();
  }
  const svgNS = "http://www.w3.org/2000/svg";
  function vector(parent,tag,attributes) {
    const element = document.createElementNS(svgNS,tag);
    for (const [key,value] of Object.entries(attributes)) element.setAttribute(key,value);
    parent.append(element);
    return element;
  }
  // Keep the line clear so the packet can be followed through the relay.
  // These label centers use the network's coordinate system.
  const labelPositions={
    SA:[52,65], SB:[52,203], SD:[92,114],
    AC:[185,17], AD:[168,115], BD:[168,153], BE:[185,251],
    CF:[315,17], DF:[332,115], DG:[332,153], DT:[408,114], EG:[315,251],
    FT:[448,65], GT:[448,203]
  };
  for (const edge of TPR.edges) {
    const {id,from,to} = edge;
    const [x,y] = TPR.nodes[from], [X,Y] = TPR.nodes[to];
    const angle = Math.atan2(Y-y, X-x) * 180 / Math.PI;
    const center = `translate(${(x+X)/2} ${(y+Y)/2})`;
    const path = `M${coordinate(from)}L${coordinate(to)}`;
    const wire = vector($(".lab-wires"),"g",{role:"button",tabindex:"0","data-link":id});
    for (const kind of ["halo","track","shared","hit"]) vector(wire,"path",{class:"lab-"+kind,d:path});
    vector(wire,"path",{class:"lab-arrow",transform:`${center} rotate(${angle})`,d:"M-4,-4 5,0 -4,4Z"});
    const tag = vector($(".lab-labels"),"g",{transform:center});
    const badge = vector(tag,"rect",{x:-29,y:-11,width:58,height:22,rx:6});
    const label = vector(tag,"text",{x:0,y:5,"text-anchor":"middle"});
    const custom = vector(tag,"g",{class:"lab-limit"});
    vector(custom,"rect",{x:-35,y:11,width:70,height:20,rx:4});
    const limit = vector(custom,"text",{x:0,y:26,"text-anchor":"middle"});
    // The entire label, including its corners on a diagonal link, is clickable.
    const hit = vector(wire,"rect",{class:"lab-tag-hit",x:-34,y:-14,width:68,height:28,transform:center});
    wire.addEventListener("pointerenter",e=>{ if (e.pointerType==="mouse") {hoverLink=id;showHelp();} });
    wire.addEventListener("pointerleave",()=>{hoverLink=""; showHelp();});
    wire.addEventListener("focus",()=>{hoverLink=id;showHelp();});
    wire.addEventListener("blur",()=>{hoverLink="";showHelp();});
    wire.addEventListener("click",()=>selectLink(id));
    wire.addEventListener("keydown",event=>{
      if (event.key==="Enter"||event.key===" ") {event.preventDefault(); selectLink(id);}
    });
    const pos=labelPositions[id];
    const offset=pos?"translate("+pos.join(" ")+")":center;
    wires.set(id,{wire,tag,label,badge,custom,limit,hit,offset,center});
  }


  // One moving point travels all the way to T. Its color changes only
  // at its designated relay. Relative hop times follow the link delays.
  const dots=[];
  let animID=0, lastFrame=0, elapsed=0;
  function positionDots() {
    for(const dot of dots) {
      const at=(elapsed/dot.duration+dot.offset)%1 * dot.path.delay;
      let time=at;
      const step=dot.links.find(l=>{ if(time<l.delay)return true;time-=l.delay;return false; }) || dot.links.at(-1);
      const [x,y]=TPR.nodes[step.from], [X,Y]=TPR.nodes[step.to];
      const u=Math.min(time/step.delay,1);
      dot.el.setAttribute("cx",x+(X-x)*u);
      dot.el.setAttribute("cy",y+(Y-y)*u);
      dot.el.dataset.slot=dot.fixed || (at<dot.cut ? "0":"1");
    }
  }
  function tick(now) {
    animID=0;
    if(paused||!dots.length||document.hidden)return;
    if(now-lastFrame>=30) {
      elapsed+=Math.min(now-lastFrame,75);
      lastFrame=now;
      positionDots();
    }
    animID=requestAnimationFrame(tick);
  }
  function syncMotion() {
    if(animID)cancelAnimationFrame(animID);
    animID=0;
    if(!paused && dots.length && !document.hidden) {
      lastFrame=performance.now();
      animID=requestAnimationFrame(tick);
    }
  }
  document.addEventListener("visibilitychange",syncMotion);
  function drawFlows() {
    const nextKey=state.mode+state.phase+result.routes.map(r=>r.relay+":"+Math.ceil(r.flow/2)).join(",");
    if(nextKey===flowKey)return;
    const group=$(".lab-packets");
    if(!paused)elapsed=0;
    flowKey=nextKey;
    dots.length=0;
    group.replaceChildren();
    result.routes.forEach((r,i)=>{
      if(!r.flow)return;
      const focus=state.phase!==-1;
      const path=focus?r.legs[state.phase]:r;
      const links=path.edges.map(id=>result.links.find(l=>l.id===id));
      const count=Math.min(8,Math.ceil(r.flow/(focus?4:2)));
      const fixed=!r.relay?"direct":focus?String(state.phase):"";
      const duration=path.delay*480;
      for(let k=0;k<count;k++) {
        const el=vector(group,"circle",{r:6.3});
        dots.push({el,path,links,duration,cut:r.legs[0]?.delay,fixed,offset:(k+.21+i*.35)/count});
      }
    });
    positionDots();
    syncMotion();
  }
  function drawNetwork() {
    const s=state, focus=s.phase!==-1;
    const part=focus?result.routes[0].legs[s.phase]:null;
    for(const [id,button] of nodes) {
      const slot=result.routes.findIndex(r=>r.relay===id);
      button.classList.toggle("lab-active",slot===s.active);
      button.classList.toggle("lab-faint",focus && !part.nodes.includes(id));
      button.setAttribute("aria-pressed",String(slot!==-1));
    }
    for(const link of result.links) {
      const {wire,tag,label,badge,custom,limit,hit,offset,center}=wires.get(link.id);
      const used=result.routes.filter(r=>r.edges.includes(link.id));
      const loaded=used.filter(r=>r.flow);
      const phaseSet=new Set((loaded.length?loaded:used).map(r=>!r.relay?"direct":r.legs[0].edges.includes(link.id)?"0":"1"));
      const slot=phaseSet.size>1?"both":[...phaseSet][0]??"none";
      const hot=link.utilization>1 && !focus;
      const visible=!focus || part.edges.includes(link.id);
      wire.dataset.slot=tag.dataset.slot=slot;
      wire.classList.toggle("lab-zero",!link.load);
      wire.classList.toggle("lab-selected",link.id===s.pinned);
      wire.classList.toggle("lab-faint",!visible);
      for(const item of [wire,tag])item.classList.toggle("lab-hot",hot);
      wire.setAttribute("aria-pressed",String(s.pinned===link.id));
      wire.setAttribute("aria-label",linkLabel+" "+pair(link)+", "+link.delay+" ms, "+link.load+" / "+gb(link.capacity)+", "+pct(link.utilization)+(link.utilization>1?", "+overload:""));
      const adjusted=!focus && Object.hasOwn(s.caps,link.id);
      const labelAt=adjusted?center:offset;
      tag.setAttribute("transform",labelAt);
      hit.setAttribute("transform",labelAt);
      tag.style.display=hit.style.display=visible && (focus||link.load||adjusted||s.pinned===link.id)?"":"none";
      custom.style.display=adjusted?"":"none";
      limit.textContent=adjusted?gb(link.capacity):"";
      hit.setAttribute("height",adjusted?45:28);
      const percent=Math.round(link.utilization*100);
      const value=hot && percent===100?">100":percent===0&&link.load?"<1":percent;
      label.textContent=focus?link.delay+" ms":(hot&&percent>100?"!":"")+value+"%";
      badge.setAttribute("x",hot?-35:-29);
      badge.setAttribute("width",hot?70:58);
    }
    drawFlows();
  }

  function inspectLink() {
    const s=state;
    const inspected = result.links.find(link=>link.id===s.pinned);
    $(".lab-inspector").hidden = !inspected;
    if (inspected) {
      const l = inspected;
      const flows = result.routes.filter(r=>r.flow>0&&r.edges.includes(l.id)).map(r=>r.flow);
      const math = flows.length===2 ? flows.join(" + ")+" = " : "";
      $(".lab-details strong").textContent = pair(l);
      $(".lab-details span").textContent = math+l.load+" / "+gb(l.capacity)+" · "+pct(l.utilization)+" · "+l.delay+" ms";
      $(".lab-details").classList.toggle("lab-hot", l.utilization>1);
      controls.capacity.set(l.capacity,gb(l.capacity),false);
    }
  }


  // Narrate the actual selected path and recompute the comparison at the
  // same demand and capacities. Inspecting one phase preserves all loads.
  function explain() {
    const s=state, [r,q]=result.routes;
    const peak=peakOf(result), load=gb(s.demand);
    const m=r.relay, n=q?.relay;
    const summary=$(".lab-summary strong"), detail=$(".lab-summary span");
    const note=$(".lab-insight p"), next=action("explain");
    next.hidden=false;
    detail.classList.toggle("lab-hot",s.phase===-1 && result.maxUtilization>1);
    detail.textContent=peakLabel+" "+pct(result.maxUtilization);
    const delay=t("全程","Total delay","合計遅延");
    if(!m) {
      summary.textContent=delay+" "+r.delay+" ms";
      note.textContent=t(
        "S 选择到 T 时延最短的路径，途中经过 D。指定中继 "+s.relays[0]+" 后，路径会怎样变？",
        "S chooses the fastest path to T. It passes through D along the way. What if S must go via "+s.relays[0]+"?",
        "S から T までの遅延を最小にすると、途中で D を通ります。中継点に "+s.relays[0]+" を指定するとどうなるでしょうか。");
      next.textContent=t("指定中继 ","Try relay ","中継点 ")+s.relays[0]+(lang==="ja"?" を指定":"")+" →";
      next.onclick=()=>switchMode("relay");
    } else if(!q) {
      const [a,b]=r.legs;
      if(s.phase!==-1) {
        const leg=r.legs[s.phase];
        const times=leg.edges.map(id=>result.links.find(l=>l.id===id).delay);
        summary.textContent=phaseNames[s.phase]+" · "+pathText(leg);
        detail.textContent=(times.length>1?times.join(" + ")+" = ":"")+leg.delay+" ms";
        const hops=leg.edges.length;
        note.textContent=s.phase===0?
          t("S 把 "+load+" 发往中继 "+m+"。这 "+hops+" 跳都属于第一段，下一段从 "+m+" 出发。",
            "S sends "+load+" to "+m+". "+(hops===1?"That hop is":"All "+hops+" hops are")+" part of phase 1. Phase 2 starts at "+m+".",
            "S から中継点 "+m+" へ "+load+" を送ります。ここまでの "+hops+" ホップが第1段階です。"):
          t(m+" 把收到的 "+load+" 继续发往 T。两段传送的是同一份流量，全程用时 "+r.delay+" ms。",
            m+" forwards the same "+load+" to T. The two delays add up to "+r.delay+" ms.",
            m+" は受け取った "+load+" をそのまま T に転送します。両区間の遅延の合計は "+r.delay+" ms です。");
        next.textContent=(s.phase===0?t("看第二段","Trace phase 2","第2段階を見る"):t("看全程","See both phases","全経路を見る"))+" →";
        next.onclick=()=>change(x=>{x.phase=s.phase===0?1:-1;});
      } else {
        summary.textContent=delay+" "+a.delay+" + "+b.delay+" = "+r.delay+" ms";
        const same=r.nodes.join("")===TPR.direct(s.demand,s.caps).routes[0].nodes.join("");
        if(same) {
          note.textContent=t(
            "D 正好在最短路径上。指定 D 后，经过的链路不变，但 D 是两段的分界点。",
            "D lies on the shortest path. Choosing D as the relay keeps the same links and makes D the boundary between phases.",
            "D はもともと最短経路上にあります。D を指定しても経路は変わらず、D が二つの区間の境目になります。");
        } else if(peak.utilization>1) {
          note.textContent=t(
            "全部 "+load+" 都经 "+m+"，但 "+pair(peak)+" 只能承载 "+gb(peak.capacity)+"。试试在起点 S 分流。",
            "S sends "+load+" via "+m+", but "+pair(peak)+" can carry only "+gb(peak.capacity)+". Try splitting at S.",
            load+" をすべて "+m+" 経由で送ると、"+pair(peak)+" の容量 "+gb(peak.capacity)+" を超えます。S で分けてみましょう。");
        } else {
          note.textContent=t(
            "这 "+load+" 先送到 "+m+"，再由 "+m+" 送往 T。每一段都单独选时延最短的路径。",
            "S sends "+load+" to "+m+", which forwards it to T. Each phase uses its own minimum-delay path.",
            load+" がまず "+m+" に届き、次に "+m+" から T へ進みます。各区間で最小遅延の経路を選びます。");
        }
        const other=s.relays[1];
        next.textContent=t("分给 "+m+" 和 "+other,"Split via "+m+" and "+other,m+" と "+other+" に分配")+" →";
        next.onclick=()=>change(x=>{x.mode="split";x.active=1;x.pinned="";if(x.split===0||x.split===100)x.split=50;});
      }
    } else {
      const base=TPR.evaluate([m],s.demand,100,s.caps);
      const shared=result.links.filter(l=>r.edges.includes(l.id)&&q.edges.includes(l.id))
        .sort((x,y)=>y.utilization-x.utilization)[0];
      const gap=Math.abs(r.delay-q.delay);
      summary.textContent=via(m)+" "+r.delay+" ms · "+via(n)+" "+q.delay+" ms";
      if(!r.flow||!q.flow) {
        const one=r.flow?m:n;
        note.textContent=t("现在所有流量都经 "+one+"。拖动比例滑块，让两条路径都承担流量。",
          "All traffic goes via "+one+". Drag the split slider to use both paths.",
          "現在はすべて "+one+" 経由です。比率を調整すると両経路に流れます。");
      } else if(shared) {
        const eq=fmt(r.flow)+" + "+fmt(q.flow)+" = "+load;
        note.textContent=t("两份流量都经过 "+pair(shared)+"，负载仍为 "+eq+"。只改比例无法减轻这条链路的负载。",
          "Both shares use "+pair(shared)+", so it still carries "+eq+". Changing the split alone cannot reduce that load.",
          "両経路が "+pair(shared)+" を通るため、負荷は "+eq+" です。比率を変えてもこの負荷は減りません。");
      } else {
        const compare=pct(base.maxUtilization)+" → "+pct(result.maxUtilization);
        note.textContent=t(
          "S 把 "+load+" 分给 "+m+" 和 "+n+"，每份仍走两段。相比只经 "+m+"，峰值利用率 "+compare+"。路径时延差 "+gap+" ms。",
          "S splits "+load+". Each share takes two phases. Peak use changes from "+pct(base.maxUtilization)+" via "+m+" alone to "+pct(result.maxUtilization)+". Delay gap "+gap+" ms.",
          "S で "+load+" を分け、どちらも二段階で送ります。"+m+" だけの場合と比べて最大利用率は "+compare+"。遅延差は "+gap+" ms です。");
      }
      next.hidden=true;
    }
    if(!s.demand) {
      note.textContent=t("需求为零。调高流量，观察数据包如何沿所选路径前进。","Raise demand above zero to see packets follow the route.","需要量を増やすと、選んだ経路にパケットが流れます。");
    }
  }

  function render() {
    const s=state;
    result=evaluate(s);
    teachRoute();
    drawNetwork();
    explain();
    inspectLink();
    $(".lab-actions").hidden=$(".lab-split").hidden=s.mode!=="split";
    action("balance").disabled=action("optimize").disabled=!s.demand;
    action("undo").disabled=!stack.length;
    controls.demand.set(s.demand,gb(s.demand),false);
    const splitText=s.relays[0]+" "+s.split+"% / "+s.relays[1]+" "+(100-s.split)+"%";
    controls.split.set(s.split,splitText,false);
    showHelp();
    save();
  }
  function remember() {
    stack.push(copy(current()));
    if (stack.length>30) stack.shift();
  }
  function change(mutate,notice="",record=true) {
    if (record) remember();
    hoverLink=hoverRelay="";
    message=notice;
    mutate(current());
    render();
  }
  // Record one undo step per drag, not per intermediate slider tick.
  for (const name of ["demand","split","capacity"]) {
    const input = $("#tpr-"+name), output = $(`output[for="tpr-${name}"]`);
    const minus = action(name+"-down"), plus = action(name+"-up");
    let dragging = false;
    function apply(value,record) {
      if (input.disabled) return;
      change(s=>{
        if (name==="capacity") {
          const original = TPR.edges.find(e=>e.id===s.pinned);
          if (value===original.capacity) delete s.caps[s.pinned];
          else s.caps[s.pinned] = value;
        } else s[name]=value;
      },"",record);
    }
    input.oninput = () => {
      apply(Number(input.value),!dragging);
      dragging=true;
    };
    input.onchange = input.onblur = input.onpointercancel = () => {dragging=false;};
    minus.onclick = () => apply(Number(input.value)-1,true);
    plus.onclick = () => apply(Number(input.value)+1,true);
    controls[name] = {
      output,
      set(value,text,disabled) {
        input.value=value;
        input.disabled=disabled;
        minus.disabled=disabled || value<=Number(input.min);
        plus.disabled=disabled || value>=Number(input.max);
        input.style.setProperty("--pct",((value-input.min)/(input.max-input.min))*100+"%");
        input.setAttribute("aria-valuetext",text);
        output.textContent=text;
      }
    };
  }

  function optimize(keepPaths) {
    const s=current();
    if (s.mode!=="split" || s.demand===0) return;
    const best=keepPaths ? {relays:s.relays,split:TPR.balance(s.relays,s.demand,s.split,s.caps)} : TPR.optimize(s.demand,s.caps);
    if (!keepPaths && (best.relays[1]===s.relays[0] || best.relays[0]===s.relays[1])) {
      best.relays.reverse();
      best.split=100-best.split;
    }
    const before=result.maxUtilization, after=evaluate({...s,...best}).maxUtilization;
    if (after>=before) {
      const bottleneck = peakOf(result);
      if (keepPaths && result.routes.every(r=>r.edges.includes(bottleneck.id))) {
        message = pair(bottleneck)+t(" 被两条路径共用，请换中继。"," is shared. Try changing relays."," は共通です。中継を変更してください。");
      } else if (after>1 && !keepPaths) {
        message=t("仍过载，请降低需求或提高瓶颈容量。","Still overloaded. Lower demand or increase capacity.","需要量を下げるか容量を増やしてください。");
      } else {
        message = keepPaths ? t("当前分流已最优，可尝试自动选路。","Best split for these paths. Try Best routes.","現在の経路では最適です。経路も最適化できます。") :
          t("已达到当前网络的最低峰值。","Already at the lowest peak for this network.","このネットワークの最小値です。");
      }
      showHelp();
      return;
    }
    change(s=>Object.assign(s,best),peakLabel+" "+pct(before)+" → "+pct(after)+(after>1?t("，仍过载"," · Still overloaded","・過負荷"):""));
  }

  function showInfo() {
    $(".lab-detail-paths").innerHTML = result.routes.map(r=>
      `<div><strong>${r.nodes.join(" → ")}</strong><span>${gb(r.flow)} · ${r.delay} ms</span></div>`
    ).join("");
    $("tbody").innerHTML = [...result.links].sort((a,b)=>b.utilization-a.utilization).map(link=>
      `<tr class="${link.utilization>1?"lab-hot":""}"><th scope="row">${pair(link)}</th>
        <td>${link.load} / ${link.capacity}</td><td>${pct(link.utilization)}</td><td>${link.delay} ms</td></tr>`
    ).join("");
    dialog.showModal();
    dialog.scrollTop=0;
  }
  function motion() {
    const button=action("motion");
    button.title=paused?play:pause;
    button.setAttribute("aria-label",button.title);
    button.innerHTML=icon(paused?"play":"pause");
    syncMotion();
    save();
  }
  action("motion").onclick=()=>{paused=!paused;motion();};
  action("info").onclick=showInfo;
  action("close").onclick=()=>dialog.close();
  action("unpin").onclick=()=>selectLink("");
  action("undo").onclick=()=>{
    const previous=stack.pop();
    if (previous) change(s=>Object.assign(s,previous),"",false);
  };
  action("reset").onclick=()=>change(s=>Object.assign(s,defaults()));
  action("balance").onclick=()=>optimize(true);
  action("optimize").onclick=()=>optimize(false);
  lab.addEventListener("keydown",event=>{
    if(event.key==="Escape" && !dialog.open && current().pinned)selectLink("");
  });
  window.addEventListener("pageshow", event=>{
    if(event.persisted) {
      restore();
      message=hoverLink=hoverRelay="";
      render();
      motion();
    }
  });
  render();
  host.replaceChildren(lab);
  motion();
  if(location.hash==="#tpr")host.scrollIntoView({block:"center"});
}

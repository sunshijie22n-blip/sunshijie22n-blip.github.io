// The site renderer calls this after it has mounted the localized homepage.
// All controls are local to this figure. Graph inputs are validated on restore.
function mountTPR(host, lang, preview) {
  if (!host || host.querySelector(".lab")) return;
  const t = (zh, en, ja) => lang === "ja" ? ja : lang === "en" ? en : zh;
  const title = t("两阶段路由", "Two-phase routing", "二段階ルーティング");
  const pathLabel = t("路径", "Path", "経路");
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
  const challenge = t("挑战","Challenge","挑戦");
  const fmt = n => Number(n.toFixed(2));
  const pct = n => Number((100*n).toFixed(1))+"%";
  const gb = n => fmt(n)+" Gb/s";
  const pair = link => link.from+" → "+link.to;
  const copy = value => JSON.parse(JSON.stringify(value));
  const defaults = () => ({relays:["C","E"], active:0, demand:10, split:50, caps:{}, pinned:""});
  const evaluate = s => TPR.evaluate(s.relays,s.demand,s.split,s.caps);
  const rounds = [
    {relays:["C","E"], demand:10, split:85, goal:1,
      step:t("分散流量","Split the load","負荷を分散"),
      hint:t("把一部分流量从 C 挪到 E，直到两边都不过载。","Shift traffic from C to E until neither route overloads.","C から E へ負荷を移し、両経路を容量内に。")},
    {relays:["C","A"], demand:12, split:50, goal:1,
      step:t("绕开共用瓶颈","Avoid a shared link","共通リンクを回避"),
      hint:t("两条路径都走 S → A。换一条从 B 出发的路径试试。","Both use S → A. Try a path starting with S → B.","両経路が S → A を通ります。S → B も使ってみましょう。")},
    {relays:["D","G"], demand:14, split:50, goal:.95,
      step:t("留出 5% 余量","Leave 5% headroom","5% の余裕を確保"),
      hint:t("试用 E 和 F，再微调比例，让容量大的路径多承担一些。","Try E and F. Give the higher-capacity route a little more.","E と F を選び、容量の大きい経路に少し多く分配します。")}
  ];
  // Keep the free experiment separate from each fixed-demand puzzle.
  const key = preview ? "tpr-editor-2" : "tpr-sandbox-2";
  let free = defaults(), exercise = null, level = -1, paused = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const freeHistory = [], taskHistory = [];
  const current = () => level === -1 ? free : exercise;
  const valid = s => {
    if (!s || !Array.isArray(s.relays) || s.relays.length !== 2 || !Number.isInteger(s.split) || ![0,1].includes(s.active) ||
        typeof s.pinned !== "string" || (s.pinned && !TPR.edges.some(e => e.id === s.pinned)) ||
        !s.caps || typeof s.caps !== "object" || Array.isArray(s.caps)) return false;
    try { evaluate(s); return true; } catch { return false; }
  };
  function restore() {
    try {
      const data = JSON.parse(sessionStorage.getItem(key));
      if (!valid(data?.free)) return;
      free = data.free;
      const restoreStack = (stack, saved, check) => {
        stack.length = 0;
        if (Array.isArray(saved)) stack.push(...saved.slice(-30).filter(check));
      };
      restoreStack(freeHistory, data.freeHistory, valid);
      if (typeof data.paused === "boolean") paused = data.paused;
      const task = Number.isInteger(data.level) && rounds[data.level];
      const validTask = s => task && valid(s) && s.demand === task.demand && !Object.keys(s.caps).length &&
        (data.level !== 0 || s.relays.join("") === task.relays.join(""));
      if (validTask(data.exercise)) {
        level = data.level;
        exercise = data.exercise;
        restoreStack(taskHistory, data.taskHistory, validTask);
      } else { level = -1; exercise = null; taskHistory.length = 0; }
    } catch { /* A tab without storage can still use the lab. */ }
  }
  function save() {
    try { sessionStorage.setItem(key, JSON.stringify({free,exercise,level,paused,freeHistory,taskHistory})); } catch {}
  }
  restore();
  const history = () => level < 0 ? freeHistory : taskHistory;
  let result, message = "", hoverLink = "", hoverRelay = "", hint = false, flowKey = "";
  const icons = {
    pause:'<path d="M8 5v14M16 5v14" stroke-width="3"/>',
    play:'<path d="m7 4 12 8-12 8Z" fill="currentColor"/>',
    undo:'<path d="m8 4-5 5 5 5M3 9h11a5 5 0 0 1 0 10h-4"/>',
    reset:'<path d="M4 11a8 8 0 1 1 2.2 7.1M4 4v7h7"/>',
    flag:'<path d="M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4.4 2.7Q12 12.5 12 14M12 17v.15"/>',
    edit:'<path d="M4 20l1-5 12-12 4 4L9 19ZM14 6l4 4"/>'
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
      <h2>${title}</h2>${tool("info",info)}
      <div class="lab-space"></div>
      ${tool("undo",undo)}${tool("motion",pause,"pause")}${tool("reset",reset)}
    </div>
    <div class="lab-round" hidden><div class="lab-round-top"><strong></strong><span></span></div><p></p></div>
    <div class="lab-paths" role="group" aria-label="${t("选择要修改的路径","Choose a path to edit","編集する経路を選択")}">
      ${[0,1].map(i => `<button class="lab-path" type="button" data-slot="${i}">
        <span class="lab-path-top"><b>${pathLabel} ${i+1}</b>${icon("edit")}<span></span></span>
        <span class="lab-via"></span>
      </button>`).join("")}
    </div>
    <div class="lab-help" aria-live="polite"></div>
    <div class="lab-map">
      <div class="lab-nodes" role="group" aria-label="${relayLabel}"></div>
      <svg class="lab-network" viewBox="0 0 500 268" role="group" aria-label="${linkLabel}">
        <g class="lab-wires"></g>
        <path class="lab-ghost" pointer-events="none" fill="none"/>
        <g class="lab-packets" pointer-events="none" aria-hidden="true"></g>
        <g class="lab-labels" pointer-events="none" aria-hidden="true"></g>
      </svg>
    </div>
    <div class="lab-summary" role="status" aria-atomic="true">
      <span>${peakLabel} <b></b></span><span></span>
    </div>
    <div class="lab-inspector" hidden>
      <div class="lab-details"><strong></strong><span></span>${tool("unpin",close,"close")}</div>
      ${control("capacity",capacityLabel,1,20)}
    </div>
    ${control("demand",demandLabel,0,20)}
    ${control("split",splitLabel,0,100)}
    <div class="lab-actions">
      <button type="button" data-action="balance">${t("优化分流","Best split","分配を最適化")}</button>
      <button type="button" data-action="optimize">${t("自动选路","Best routes","経路を最適化")}</button>
      <button type="button" data-action="challenge">${icon("flag")}${challenge}</button>
      <button type="button" data-action="hint">${t("提示","Hint","ヒント")}</button>
      <button type="button" data-action="next"></button>
      <button type="button" data-action="exit">${t("退出挑战","Exit","終了")}</button>
    </div>
    <dialog aria-labelledby="lab-about">
      <div class="lab-head"><h2 id="lab-about">${title} · TPR</h2><div class="lab-space"></div>${tool("close",close)}</div>
      <p>${t("从 S 到 T 的流量分为两份。每份先沿最短时延路径到达选定的中继，再沿最短时延路径到 T。共用链路时两份负载相加。","Traffic from S to T is split into two flows. Each takes a minimum-delay path to its relay, then another to T. Shared links carry the sum of both flows.","S から T への通信を二つに分け、各フローを中継ノードまで、そこから T まで、それぞれ最小遅延の経路で運びます。共通リンクでは負荷を合算します。")}</p>
      <p>${t("先选路径 1 或 2，再点 A–G 更换中继。点击已选中继会选中对应的路径。分流比例表示路径 1 的份额，调到 0% 或 100% 可以只走一条路径。虚线表示没有流量的路径。","Pick path 1 or 2, then click A–G to reroute it. Clicking an assigned relay selects that path. Split controls path 1. Set it to 0% or 100% for a single path. Dashed paths carry no flow.","経路 1 または 2 を選び、A〜G で中継を変更します。使用中の中継を押すとその経路を選択します。分配比率は経路 1 の割合です。0% または 100% で単一経路になり、流量のない経路は破線になります。")}</p>
      <p>${t("连线上的百分比是负载除以容量，超过 100% 时标红。点线可调容量，改过的容量标在百分比下方。优化分流保留中继，自动选路会同时选择中继和分流比例。两者均按 1% 步长最小化峰值利用率。","Link labels show load divided by capacity. Red means above 100%. Click a link to edit capacity. Custom capacities appear below the percentages. Best split keeps the relays. Best routes also chooses relays. Both minimize peak utilization in 1% steps.","リンクの数値は負荷を容量で割った利用率で、100% を超えると赤くなります。リンクを押すと容量を変更できます。変更後の容量は利用率の下に表示されます。分配の最適化では中継を固定し、経路の最適化では中継も選びます。分配は 1% 刻みです。")}</p>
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
  const svg = $(".lab-network");
  const dialog = $("dialog");
  const controls = {};
  const wires = new Map(), nodes = new Map();
  $(".lab-more").href = host.dataset.research;
  const coordinate = id => TPR.nodes[id].join(",");
  const line = route => "M" + route.nodes.map(coordinate).join("L");
  const peakOf = data => data.links.find(link=>link.utilization === data.maxUtilization);
  const success = () => level >= 0 && result.maxUtilization <= rounds[level].goal;

  // A selected path is an explicit edit target. A relay already in use
  // selects its own path. Assigning another never changes the other slot.
  function choose(id) {
    if (level === 0) return;
    const s = current(), assigned = s.relays.indexOf(id);
    if (assigned !== -1) { selectSlot(assigned); return; }
    change(() => { s.relays[s.active] = id; });
  }
  function selectSlot(i) {
    current().active = i;
    message = "";
    hoverRelay = "";
    render();
  }
  for (const [i,card] of Array.from(lab.querySelectorAll(".lab-path")).entries()) {
    card.onclick = () => selectSlot(i);
  }
  function showHelp() {
    const s = current(), name = pathLabel+" "+(s.active+1);
    const help = $(".lab-help"), ghost = $(".lab-ghost");
    ghost.removeAttribute("d");
    const edge = result.links.find(e=>e.id === hoverLink);
    if (edge) {
      help.textContent = pair(edge)+" · "+edge.load+" / "+edge.capacity+" Gb/s · "+pct(edge.utilization)+" · "+edge.delay+" ms";
    } else if (hoverRelay && s.relays.includes(hoverRelay) && level !== 0) {
      const slot = s.relays.indexOf(hoverRelay);
      const label = pathLabel+" "+(slot+1);
      help.textContent = slot===s.active ?
        t(label+" 已选中，点其他空闲节点更换中继。",label+" selected. Pick an unused relay.",label+" を編集中。別の中継ノードを選択できます。") :
        t("点击 "+hoverRelay+" 切换到"+label+"，保留当前路线。","Select "+label+" without changing the routes.",hoverRelay+" を押すと "+label+" の編集に切り替わります。");
    } else if (hoverRelay && level !== 0) {
      const next = copy(s);
      next.relays[s.active] = hoverRelay;
      const score = evaluate(next).maxUtilization;
      ghost.setAttribute("d",line(TPR.route(hoverRelay)));
      ghost.dataset.slot = s.active;
      help.textContent = name+" → "+hoverRelay+" · "+peakLabel+" "+pct(result.maxUtilization)+" → "+pct(score);
    } else if (message) {
      help.textContent = message;
    } else if (level === 0) {
      help.textContent = t("本关只调分流比例，路径固定。","Routes are fixed. Adjust the split.","このステージでは分配比率だけを変えます。");
    } else if (!s.demand) {
      help.textContent = t("需求为零，调高流量让数据包开始传输。","Increase demand to send traffic.","需要量を増やすと通信が始まります。");
    } else if (!result.routes[s.active].flow) {
      help.textContent = name+t(" 当前为 0%，拖动分流滑块启用。"," is at 0%. Move the split slider to use it."," は 0% です。分配比率を調整してください。");
    } else {
      help.textContent = t("点 A–G 更改"+name+"，点连线查看负载",
        "Pick A–G to reroute path "+(s.active+1)+". Tap a link to inspect.",
        "A〜G で"+name+" を変更。リンクを押して負荷を確認");
    }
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
    wires.set(id,{wire,tag,label,badge,custom,limit,hit});
  }

  // Keep packet elements separate from link geometry and touch targets.
  // Changing demand must never hide a link or recreate its hit area.
  const packets = [[],[]];
  function drawFlows() {
    const nextKey = current().relays.join("");
    if (flowKey !== nextKey) {
      flowKey = nextKey;
      const group = $(".lab-packets");
      group.replaceChildren();
      result.routes.forEach((route,i) => {
        const seconds = route.delay*.45;
        const path = line(route);
        packets[i] = [0,4,2,6,1,5,3,7].map(offset=>{
          const dot = vector(group,"circle",{r:4.9,"data-slot":i});
          vector(dot,"animateMotion",{path,dur:seconds+"s",begin:"-"+(offset+0.25*i)*seconds/8+"s",repeatCount:"indefinite"});
          return dot;
        });
      });
    }
    result.routes.forEach((route,i) => {
      packets[i].forEach((dot,k) => {dot.style.display = k < Math.ceil(route.flow/1.65) ? "" : "none";});
    });
  }

  function drawNetwork() {
    const s = current();
    for (const [id,button] of nodes) {
      const slot = s.relays.indexOf(id);
      button.dataset.slot = slot;
      button.classList.toggle("lab-active",slot===s.active);
      button.setAttribute("aria-pressed",String(slot!==-1));
      button.disabled = level === 0;
    }
    for (const link of result.links) {
      const {wire,tag,label,badge,custom,limit,hit} = wires.get(link.id);
      const used = result.routes.map(r=>r.edges.includes(link.id));
      const active = result.routes.map((r,i)=>used[i] && r.flow>0);
      const hot = link.utilization>1;
      const slot = active[0]&&active[1] ? "both" : active[0] ? "0" : active[1] ? "1" :
        used[0] ? "0" : used[1] ? "1" : "none";
      wire.dataset.slot = tag.dataset.slot = slot;
      wire.classList.toggle("lab-zero",!link.load);
      wire.classList.toggle("lab-selected",link.id===s.pinned);
      for(const item of [wire,tag]) item.classList.toggle("lab-hot",hot);
      wire.setAttribute("aria-pressed",String(s.pinned===link.id));
      wire.setAttribute("aria-label",linkLabel+" "+pair(link)+", "+link.load+" / "+link.capacity+" Gb/s, "+pct(link.utilization)+(hot?", "+overload:""));
      const adjusted = Object.hasOwn(s.caps,link.id);
      tag.style.display = hit.style.display = link.load || adjusted || s.pinned===link.id ? "" : "none";
      custom.style.display = adjusted ? "" : "none";
      limit.textContent = adjusted ? gb(link.capacity) : "";
      hit.setAttribute("height",adjusted ? 45 : 28);
      const percent = Math.round(link.utilization*100);
      const value = hot && percent===100 ? ">100" : percent===0 && link.load ? "<1" : percent;
      label.textContent = (hot && percent>100 ? "!" : "")+value+"%";
      badge.setAttribute("x",hot ? -35 : -29);
      badge.setAttribute("width",hot ? 70 : 58);
    }
    drawFlows();
  }

  function status() {
    const s = current(), peak = peakOf(result);
    const count = result.links.filter(e=>e.utilization>1).length;
    const summary = $(".lab-summary");
    summary.classList.toggle("lab-hot", count>0);
    summary.classList.toggle("lab-warn", !count && level>=0 && !success());
    summary.querySelector("b").textContent = pct(result.maxUtilization);
    const warning = count ? t(count+" 条过载",count+" overloaded","過負荷 "+count+" 本")+" · " : "";
    summary.lastElementChild.textContent = !s.demand ? t("暂无流量","No traffic","トラヒックなし") :
      warning+pair(peak)+" "+peak.load+" / "+gb(peak.capacity);
    const inspected = result.links.find(link=>link.id===s.pinned);
    $(".lab-inspector").hidden = !inspected;
    if (inspected) {
      const l = inspected;
      const flows = result.routes.filter(r=>r.flow>0&&r.edges.includes(l.id)).map(r=>r.flow);
      const math = flows.length===2 ? flows.join(" + ")+" = " : "";
      $(".lab-details strong").textContent = pair(l);
      $(".lab-details span").textContent = math+l.load+" / "+gb(l.capacity)+" · "+pct(l.utilization)+" · "+l.delay+" ms";
      $(".lab-details").classList.toggle("lab-hot", l.utilization>1);
      controls.capacity.set(l.capacity,gb(l.capacity),level>=0);
    }
  }

  function render() {
    const s = current();
    result = evaluate(s);
    const inGame = level>=0;
    const solved = success();
    lab.dataset.active = s.active;
    result.routes.forEach((route,i)=>{
      const card = $(`.lab-path[data-slot="${i}"]`);
      card.setAttribute("aria-pressed",String(s.active===i));
      card.querySelector(".lab-path-top span").textContent = gb(route.flow);
      card.querySelector(".lab-via").innerHTML = route.nodes.map(id=>id===route.relay?`<strong>${id}</strong>`:id).join(" → ");
      card.title = relayLabel+" "+route.relay+" · "+route.delay+" ms";
    });
    $(".lab-round").hidden = !inGame;
    if (inGame) {
      const stage = rounds[level];
      $(".lab-round-top strong").textContent = (level+1)+"/"+rounds.length+" · "+stage.step;
      $(".lab-round-top span").textContent = solved ? t("✓ 达标","✓ Solved","✓ クリア") :
        t("目标","Target","目標")+" ≤ "+pct(stage.goal);
      $(".lab-round").classList.toggle("lab-solved",solved);
      $(".lab-round p").textContent = solved ?
        peakLabel+" "+pct(result.maxUtilization)+" ≤ "+pct(stage.goal) : hint ? stage.hint : "";
    }
    action("balance").hidden = action("optimize").hidden = action("challenge").hidden = inGame;
    action("balance").disabled = action("optimize").disabled = !s.demand;
    action("exit").hidden = !inGame;
    action("hint").hidden = !inGame||solved;
    action("hint").setAttribute("aria-pressed",String(hint));
    action("next").hidden = !solved;
    action("next").textContent = level===rounds.length-1 ? t("完成挑战","Finish","完了") : t("下一关","Next","次へ");
    action("undo").disabled = !history().length;
    action("reset").title = inGame ? t("重试本关","Restart this stage","このステージをやり直す") : reset;
    action("reset").setAttribute("aria-label",action("reset").title);
    controls.demand.set(s.demand,gb(s.demand),inGame);
    controls.split.set(s.split,s.split+"% / "+(100-s.split)+"%",false);
    controls.split.output.innerHTML = `<b>${s.split}%</b> / <b>${100-s.split}%</b>`;
    drawNetwork();
    status();
    showHelp();
    save();
  }

  function remember() {
    const stack = history();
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
    if (level>=0 || s.demand===0) return;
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

  function stage(index) {
    const task=rounds[index];
    level=index;
    exercise = task ? {...defaults(),relays:[...task.relays],demand:task.demand,split:task.split} : null;
    hint=false;
    taskHistory.length=0;
    hoverLink=hoverRelay=message="";
    render();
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
    if (paused) svg.pauseAnimations?.();
    else svg.unpauseAnimations?.();
    save();
  }
  action("motion").onclick=()=>{paused=!paused;motion();};
  action("info").onclick=showInfo;
  action("close").onclick=()=>dialog.close();
  action("unpin").onclick=()=>selectLink("");
  action("undo").onclick=()=>{
    const previous=history().pop();
    if (previous) change(s=>Object.assign(s,previous),"",false);
  };
  action("reset").onclick=()=>{
    if (level>=0) stage(level);
    else change(s=>Object.assign(s,defaults()));
  };
  action("balance").onclick=()=>optimize(true);
  action("optimize").onclick=()=>optimize(false);
  action("challenge").onclick=()=>stage(0);
  action("hint").onclick=()=>{hint=!hint;render();};
  action("next").onclick=()=>stage(level+1<rounds.length?level+1:-1);
  action("exit").onclick=()=>stage(-1);
  lab.addEventListener("keydown",event=>{
    if(event.key==="Escape" && !dialog.open && current().pinned)selectLink("");
  });
  window.addEventListener("pageshow", event=>{
    if(event.persisted) {
      restore();
      hint=false;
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

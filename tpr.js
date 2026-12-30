// The original figure remains a link to Research when scripts are unavailable.
(() => {
  "use strict";
  const figure = document.querySelector(".home .illustration");
  if (!figure || typeof TPR === "undefined") return;
  const lang = document.documentElement.lang;
  const t = (zh, en, ja) => lang === "ja" ? ja : lang === "en" ? en : zh;
  const title = t("两阶段路由", "Two-phase routing", "二段階ルーティング");
  const peak = t("峰值利用率", "Peak utilization", "最大利用率");
  const demand = t("流量需求", "Demand", "トラヒック量");
  const division = t("分流比例", "Traffic split", "分配比率");
  const reset = t("重置", "Reset", "リセット");
  const details = t("原理与链路详情", "How it works and link details", "仕組みとリンクの詳細");
  const overload = t("过载", "Overloaded", "過負荷");
  const inspect = t("查看链路", "Inspect link", "リンクを確認");
  const relay = t("中继节点", "Relay", "中継ノード");
  const linkName = edge => edge.from + " → " + edge.to;
  const pct = value => Number((100 * value).toFixed(1)) + "%";
  const icons = {
    pause: '<path d="M8 5v14M16 5v14" stroke-width="3.2"/>',
    play: '<path d="m7 4 12 8-12 8Z" fill="currentColor"/>',
    reset: '<path d="M4 11a8 8 0 1 1 2.2 7.1M4 4v7h7"/>',
    flag: '<path d="M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0"/>',
    balance: '<path d="M3 6h18M3 18h18"/><circle cx="9" cy="6" r="3" fill="var(--paper)"/><circle cx="15" cy="18" r="3" fill="var(--paper)"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>'
  };
  const icon = id => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[id]}</svg>`;
  const rounds = [
    {demand:10, relays:["C","E"], split:85, goal:1},
    {demand:12, relays:["C","A"], split:50, goal:1},
    {demand:14, relays:["D","G"], split:50, goal:0.95}
  ];
  const initial = () => ({demand:10, relays:["C","E"], split:50});
  let state = initial();
  let round = -1, solvedByDemo = false, replaceAt = 0;
  let motion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let pinned = "", hovered = "", message = "", result, previousPaths;
  const widget = document.createElement("section");
  widget.className = "tpr";
  widget.setAttribute("aria-label",title);
  widget.innerHTML = `
    <div class="tp-head">
      <h2>${title}</h2>
      <button class="tp-question" type="button" aria-label="${details}" title="${details}" data-do="info" aria-haspopup="dialog">?</button>
      <div class="tp-space"></div>
      <button type="button" data-do="motion"></button>
      <button type="button" data-do="reset" aria-label="${reset}" title="${reset}">${icon("reset")}</button>
    </div>
    <div class="tp-hint"></div>
    <div class="tp-map">
      <svg class="tp-net" viewBox="0 0 500 268" role="group" aria-label="${t("从 S 到 T 的有向链路","Directed links from S to T","S から T への有向リンク")}">
        <g class="tp-wires"></g>
        <g class="tp-packets" pointer-events="none" aria-hidden="true"></g>
        <g class="tp-alerts" pointer-events="none" aria-hidden="true"></g>
      </svg>
      <div class="tp-nodes" role="group" aria-label="${relay}"></div>
    </div>
    <div class="tp-readout" role="status" aria-atomic="true">
      <span class="tp-metric"></span>
      <span class="tp-link"></span>
    </div>
    <div class="tp-control">
      <label for="tp-demand">${demand}</label>
      <input type="range" id="tp-demand" min="0" max="20" step="1">
      <output for="tp-demand"></output>
    </div>
    <div class="tp-control">
      <label for="tp-split">${division}</label>
      <div class="tp-fine">
        <button type="button" data-do="less" aria-label="${t("第一条路径减少 1%","Decrease first share by 1%","1つ目の分配率を1%下げる")}">−</button>
        <input type="range" id="tp-split" min="0" max="100" step="1">
        <button type="button" data-do="more" aria-label="${t("第一条路径增加 1%","Increase first share by 1%","1つ目の分配率を1%上げる")}">+</button>
      </div>
      <output for="tp-split"></output>
    </div>
    <div class="tp-actions">
      <button type="button" data-do="balance">${icon("balance")}<span></span></button>
      <button type="button" data-do="challenge">${icon("flag")}<span></span></button>
      <a class="tp-more">${t("研究方向","Research","研究内容")} <span aria-hidden="true">→</span></a>
    </div>
    <dialog aria-labelledby="tp-about">
      <div class="tp-head"><h2 id="tp-about">${title} · TPR</h2><div class="tp-space"></div>
      <button type="button" data-do="close" aria-label="${t("关闭","Close","閉じる")}">${icon("close")}</button></div>
      <p>${t("选一个或两个中继节点。每份流量先从 S 沿最短时延路径到达自己的中继，再沿最短时延路径到达 T。两种颜色表示两份流量，路径重合时负载相加。","Pick one or two relays. Each share takes a minimum-delay path from S to its relay, then another to T. Colors identify the two shares. A shared link carries the sum of both flows.","中継ノードを1つまたは2つ選びます。各フローは S から中継ノードまで、次に中継ノードから T まで、それぞれ遅延が最小の経路を通ります。色はフローを表し、共通のリンクでは負荷を合算します。")}</p>
      <p>${t("再次点击可取消中继，至少保留一个。选择第三个节点会轮流替换现有中继。点击连线可固定查看负载，再次点击解除。","Tap a selected relay to remove it, keeping at least one. New choices replace the two slots in turn. Tap a link to pin its load, then tap again to release it.","選択中のノードをもう一度押すと解除できます。最低1つは残ります。3つ目からは交互に入れ替わります。リンクを押すと負荷の表示を固定・解除できます。")}</p>
      <p>${t("利用率 = 链路负载 ÷ 容量。超过 100% 的链路以红色和叹号标记。自动均衡会在最多两个中继、1% 分流步长下，使峰值利用率尽可能低。","Utilization is load divided by capacity. Red links marked ! exceed 100%. Auto-balance minimizes peak utilization over at most two relays, in 1% steps.","利用率は負荷を容量で割った値です。100% を超えたリンクは赤色と「!」で示します。自動調整では、中継ノードを最大2つ選び、1% 刻みで最大利用率を最小化します。")}</p>
      <div class="tp-routes"></div>
      <table>
        <caption>${t("链路详情","Link details","リンクの詳細")}</caption>
        <thead><tr><th>${t("链路","Link","リンク")}</th><th>${t("负载 / 容量","Load / capacity","負荷 / 容量")} (Gb/s)</th>
        <th>${t("利用率","Use","利用率")}</th><th>${t("时延","Delay","遅延")}</th></tr></thead>
        <tbody></tbody>
      </table>
      <p class="tp-note">${t("示例网络仅用于演示。流量表示请求负载，过载时不模拟排队或丢包。动画速度不代表实际时延。","Illustrative network. Flows represent offered load. Queues and packet loss are not simulated. Motion is not in real time.","説明用のネットワークです。表示値は要求トラヒック量であり、待ち行列やパケット損失は扱いません。アニメーションは実時間ではありません。")}</p>
    </dialog>`;
  const $ = selector => widget.querySelector(selector);
  const action = name => $(`[data-do="${name}"]`);
  const graph = $(".tp-net");
  const traffic = $("#tp-demand");
  const split = $("#tp-split");
  const dialog = $("dialog");
  $(".tp-more").href = figure.href;

  // The nodes stay in the DOM so mouse, keyboard and touch input keep focus.
  const nodeButtons = {};
  for (const [id, [x,y]] of Object.entries(TPR.nodes)) {
    const terminal = id === "S" || id === "T";
    const button = document.createElement(terminal ? "span" : "button");
    button.className = "tp-node";
    button.style.left = x / 5 + "%";
    button.style.top = y / 268 * 100 + "%";
    button.innerHTML = `<span>${id}</span>`;
    if (terminal) {
      button.classList.add("tp-terminal");
      button.title = id === "S" ? t("源节点","Source","送信元") : t("目的节点","Destination","宛先");
    } else {
      button.type = "button";
      button.setAttribute("aria-label",relay + " " + id);
      button.title = TPR.route(id).nodes.join(" → ") + " · " + TPR.route(id).delay + " ms";
      button.addEventListener("click", () => choose(id));
      nodeButtons[id] = button;
    }
    $(".tp-nodes").append(button);
  }

  const wires = new Map();
  const coordinate = id => TPR.nodes[id].join(",");
  for (const edge of TPR.edges) {
    const {id,from,to} = edge;
    const [x,y] = TPR.nodes[from], [X,Y] = TPR.nodes[to];
    const angle = Math.atan2(Y-y, X-x) * 180 / Math.PI;
    const center = `translate(${(x+X)/2} ${(y+Y)/2})`;
    const path = `M${coordinate(from)}L${coordinate(to)}`;
    $(".tp-wires").insertAdjacentHTML("beforeend",`<g role="button" data-link="${id}" tabindex="0">
      <path class="tp-track" d="${path}"/><path class="tp-shared" d="${path}"/>
      <path class="tp-tip" transform="${center} rotate(${angle})" d="M-5,-4.5 L6,0 -5,4.5 Z"/>
      <path class="tp-hit" d="${path}"/></g>`);
    $(".tp-alerts").insertAdjacentHTML("beforeend",`<g transform="${center}" data-mark="${id}">
      <circle r="11"/><path d="M0-5v6M0 5v.2"/></g>`);
    const wire = $(`[data-link="${id}"]`);
    const pin = () => {
      pinned = pinned === id ? "" : id;
      hovered = "";
      showUsage();
    };
    wire.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse") { hovered = id; showUsage(); }
    });
    wire.addEventListener("pointerleave", () => { hovered = ""; showUsage(); });
    wire.addEventListener("focus", () => { hovered = id; showUsage(); });
    wire.addEventListener("blur", () => { hovered = ""; showUsage(); });
    wire.addEventListener("click", pin);
    wire.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); pin(); }
    });
    wires.set(id, {wire, mark:$(`[data-mark="${id}"]`)});
  }

  function showUsage() {
    const current = hovered || pinned;
    const worst = result.links.find(edge => edge.utilization === result.maxUtilization);
    const inspected = result.links.find(edge => edge.id === current);
    const link = inspected || worst;
    const active = result.maxUtilization > 0 || inspected;
    const count = result.links.filter(edge => edge.utilization > 1).length;
    const value = pct(result.maxUtilization);
    $(".tp-metric").innerHTML = `<span>${peak}</span> <strong>${value}</strong>`;
    $(".tp-metric").classList.toggle("tp-hot",count > 0);
    $(".tp-link").classList.toggle("tp-hot",link.utilization > 1);
    const warning = count && !inspected ? t(count+" 条过载",count+" over",count+" 本過負荷") + " · " : "";
    $(".tp-link").textContent = active ?
      warning + linkName(link) + "　" + link.load + " / " + link.capacity + " Gb/s" +
      (inspected ? " · " + pct(link.utilization) : "") :
      t("暂无流量","No traffic","トラヒックなし");
    for (const [id, {wire}] of wires) {
      wire.classList.toggle("tp-inspected", id === current);
      wire.setAttribute("aria-pressed", String(id === pinned));
    }
  }

  // Packets follow the two complete paths. Show more packets for larger flows.
  // Reuse motion elements as sliders move so animation never starts over.
  function drawPackets() {
    const paths = state.relays.join("");
    if (previousPaths !== paths) {
      previousPaths = paths;
      $(".tp-packets").innerHTML = result.routes.map((route,i) => {
        const path = "M" + route.nodes.map(coordinate).join("L");
        const seconds = route.delay * .42;
        const dots = [0,4,2,6,1,5,3,7].map(offset =>
          `<circle r="4.6"><animateMotion path="${path}" dur="${seconds}s" begin="-${offset*seconds/8}s" repeatCount="indefinite"/></circle>`
        ).join("");
        return `<g data-flow="${i}">${dots}</g>`;
      }).join("");
    }
    result.routes.forEach((route,i) => {
      const dots = $(`[data-flow="${i}"]`).children;
      Array.from(dots).forEach((dot,k) => {
        dot.style.display = k < Math.ceil(route.flow/1.6) ? "" : "none";
      });
    });
  }

  function drawGraph() {
    for (const [id,button] of Object.entries(nodeButtons)) {
      const i = state.relays.indexOf(id);
      button.dataset.slot = i;
      button.setAttribute("aria-pressed", String(i !== -1));
    }
    for (const link of result.links) {
      const {wire,mark} = wires.get(link.id);
      const used = result.routes.map(r => r.flow > 0 && r.edges.includes(link.id));
      const hot = link.utilization > 1;
      wire.dataset.flow = used[0] && used[1] ? "both" : used[0] ? "0" : used[1] ? "1" : "";
      wire.classList.toggle("tp-over",hot);
      wire.style.setProperty("--weight", 2.5 + Math.min(link.utilization,1.5)*2.5);
      mark.style.display = hot ? "" : "none";
      wire.setAttribute("aria-label", inspect + " " + linkName(link) + ", " + link.load + " / " +
        link.capacity + " Gb/s, " + pct(link.utilization) + (hot ? ", " + overload : ""));
    }
    drawPackets();
    showUsage();
  }

  function cleared() {
    return round !== -1 && result.maxUtilization <= rounds[round].goal;
  }

  function update() {
    result = TPR.evaluate(state.relays,state.demand,state.split);
    const [first,second] = result.routes;
    traffic.value = state.demand;
    traffic.disabled = round !== -1;
    const amount = state.demand + " Gb/s";
    $("output[for=tp-demand]").textContent = amount;
    traffic.setAttribute("aria-valuetext",amount);
    traffic.style.setProperty("--pct",state.demand * 5 + "%");
    split.value = first.percent;
    split.disabled = !second || solvedByDemo;
    action("less").disabled = split.disabled || state.split === 0;
    action("more").disabled = split.disabled || state.split === 100;
    for (const button of Object.values(nodeButtons)) button.disabled = solvedByDemo;
    split.style.setProperty("--pct",first.percent + "%");
    $("output[for=tp-split]").innerHTML = result.routes.map(r =>
      `<span>${r.relay} ${r.percent}%</span>`
    ).join(" ");
    split.setAttribute("aria-valuetext",result.routes.map(r => r.relay+" "+r.percent+"%").join(", "));

    const challenge = round !== -1;
    const solved = cleared();
    const hint = $(".tp-hint");
    hint.classList.toggle("tp-good",solved && !solvedByDemo);
    if (challenge) {
      const target = pct(rounds[round].goal);
      const text = solvedByDemo ? t("参考解法，点重试自己挑战","Example solution. Retry to solve it yourself.","解答例です。再挑戦してみましょう。") :
        solved ? t("✓ 挑战成功","✓ Solved","✓ クリア") :
        t("保持 "+amount+"，让峰值利用率 ≤ "+target,
          "Keep peak use ≤ "+target+" at "+amount,
          amount+" で最大利用率を "+target+" 以下に");
      hint.textContent = (round+1) + "/" + rounds.length + "  ·  " + text;
    } else {
      hint.textContent = message || (second ?
        t("点击 A–G 切换中继，点击连线查看负载","Pick relays A–G. Tap a link to inspect its load.","A〜G で中継を選択し、リンクを押して負荷を確認") :
        t("当前为单路径，再选一个中继即可分流","Select a second relay to split traffic.","もう1つ中継ノードを選ぶと分配できます。"));
    }
    action("balance").querySelector("span").textContent = challenge ?
      (solved ? t("重试","Retry","再挑戦") : t("看解法","Show solution","解答を見る")) :
      t("自动均衡","Auto-balance","自動調整");
    action("challenge").querySelector("span").textContent =
      !challenge ? t("挑战","Challenge","挑戦") :
      !solved || solvedByDemo ? t("退出挑战","Exit","終了") :
      round + 1 < rounds.length ? t("下一关","Next","次へ") : t("完成挑战","Finish","完了");
    drawGraph();
  }

  function clearHint() {
    hovered = message = "";
  }
  function choose(id) {
    const selected = state.relays;
    const at = selected.indexOf(id);
    if (selected.length === 1 && at === 0) return;
    clearHint();
    if (at !== -1) {
      selected.splice(at,1);
      state.split = 50;
      replaceAt = 0;
    } else if (selected.length === 1) {
      selected.push(id);
    } else {
      selected[replaceAt] = id;
      replaceAt = 1 - replaceAt;
    }
    update();
  }

  function setRound(index) {
    clearHint();
    pinned = "";
    solvedByDemo = false;
    round = index;
    replaceAt = 0;
    const start = rounds[round];
    state = start ? {relays:[...start.relays],split:start.split,demand:start.demand} : initial();
    update();
  }

  function showSolution() {
    if (cleared()) { setRound(round); return; }
    clearHint();
    replaceAt = 0;
    const before = result.maxUtilization;
    Object.assign(state,TPR.optimize(state.demand));
    const after = TPR.evaluate(state.relays,state.demand,state.split).maxUtilization;
    solvedByDemo = round !== -1;
    message = after > 1 ?
      t("按 1% 步长分流仍过载，请降至 14 Gb/s 或以下","Still overloaded at 1% steps. Try 14 Gb/s or less.","1% 刻みでは過負荷です。14 Gb/s 以下に下げてください。") :
      peak + "  " + pct(before) + " → " + pct(after);
    update();
  }

  function showInfo() {
    $(".tp-routes").innerHTML = result.routes.map(r =>
      `<div><strong>${r.nodes.join(" → ")}</strong><span>${r.flow} Gb/s · ${r.delay} ms</span></div>`
    ).join("");
    $("tbody").innerHTML = [...result.links].sort((a,b) => b.utilization-a.utilization).map(link =>
      `<tr class="${link.utilization > 1 ? "tp-hot" : ""}"><th scope="row">${linkName(link)}</th>
        <td>${link.load} / ${link.capacity}</td><td>${pct(link.utilization)}</td><td>${link.delay} ms</td></tr>`
    ).join("");
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  function applyMotion() {
    const text = motion ? t("暂停动画","Pause animation","アニメーションを停止") :
      t("播放动画","Play animation","アニメーションを再生");
    const button = action("motion");
    button.setAttribute("aria-label",text);
    button.title = text;
    button.innerHTML = icon(motion ? "pause" : "play");
    if (motion) graph.unpauseAnimations?.();
    else graph.pauseAnimations?.();
  }

  traffic.oninput = () => {
    clearHint();
    state.demand = Number(traffic.value);
    update();
  };
  split.oninput = () => {
    clearHint();
    state.split = Number(split.value);
    update();
  };
  action("less").onclick = () => { split.stepDown(); split.oninput(); };
  action("more").onclick = () => { split.stepUp(); split.oninput(); };
  action("reset").onclick = () => setRound(-1);
  action("challenge").onclick = () => {
    if (round === -1) setRound(0);
    else if (cleared() && !solvedByDemo && round+1 < rounds.length) setRound(round+1);
    else setRound(-1);
  };
  action("balance").onclick = showSolution;
  action("motion").onclick = () => { motion = !motion; applyMotion(); };
  action("info").onclick = showInfo;
  action("close").onclick = () => dialog.close();
  widget.addEventListener("keydown",event => {
    if (event.key === "Escape" && !dialog.open) { pinned = hovered = ""; showUsage(); }
  });
  update();
  figure.replaceWith(widget);
  applyMotion();
})();

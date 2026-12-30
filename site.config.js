// 个人主页资料。中英文分别填写；留空的链接不会显示。
// 论文应填写本人署名论文。论文复现可作为 kind: "project" 的项目展示。
window.SITE_CONFIG = {
  defaultLanguage: "zh",
  draft: false, // 如需显示草稿提示可改为 true。
  profile: {
    name: { zh: "孙时捷", en: "Sun Shijie" },
    secondaryName: { zh: "Sun Shijie", en: "孙时捷" },
    field: { zh: "修士在读 · 通信情报系统", en: "M.E. student · Communications and Computer Engineering" },
    institution: { zh: "京都大学 · 信息学研究科", en: "Graduate School of Informatics, Kyoto University" },
    intro: {
      zh: "我目前在京都大学信息学研究科攻读修士学位。研究主要关注分组网络中的路由设计、资源分配与互联网协议，尤其是两阶段路由与多路径流量分配。",
      en: "I am an M.E. student at the Graduate School of Informatics, Kyoto University. My research focuses on routing design, resource allocation, and Internet protocols in packet networks, with a particular interest in two-phase routing and multipath traffic splitting."
    },
    email: "sun.shijie.22n@st.kyoto-u.ac.jp",
    github: "https://github.com/sunshijie22n-blip",
    cv: {
      zh: "./cv/zh.html",
      en: "./cv/en.html"
    } // 站内简历页面；某种语言留空时，隐藏对应入口。
  },
  interests: [
    {
      title: { zh: "路由设计与流量工程", en: "Routing design and traffic engineering" },
      description: { zh: "研究两阶段路由，在负载均衡与部署复杂度之间寻找更好的平衡。", en: "Two-phase routing models that balance network load while keeping deployment manageable." }
    },
    {
      title: { zh: "多路径传输与时延控制", en: "Multipath routing and differential delay" },
      description: { zh: "在多路径流量分配中考虑路径间时延差，兼顾传输需求与网络拥塞。", en: "Differential delay control for multipath traffic splitting and congestion reduction." }
    },
    {
      title: { zh: "网络优化与资源分配", en: "Network optimization and resource allocation" },
      description: { zh: "利用数学规划与启发式方法求解网络路由和资源分配问题。", en: "Mathematical programming and heuristic methods for routing and resource allocation." }
    }
  ],
  // 教育经历格式：{ period: "2024 — 2026", institution: {zh:"学校",en:"University"},
  // degree: {zh:"学位与专业",en:"Degree and field"}, note: {zh:"",en:""} }
  education: [
    {
      period: "2025.10 - 2027.09",
      institution: { zh: "京都大学", en: "Kyoto University" },
      degree: { zh: "修士课程 · 信息学研究科", en: "M.E. student · Graduate School of Informatics" },
      note: { zh: "通信情报系统 · 预计 2027 年 9 月毕业", en: "Communications and Computer Engineering · Expected graduation in September 2027" }
    },
    {
      period: "2021.09 - 2025.06",
      institution: { zh: "浙江财经大学", en: "Zhejiang University of Finance and Economics" },
      degree: { zh: "软件工程 · 工学学士", en: "B.E. in Software Engineering" },
      note: { zh: "", en: "" }
    }
  ],
  // 作品格式：{ kind: "publication" 或 "project", year: "2026",
  // title: {zh:"标题",en:"Title"}, authors: "作者列表", venue: {zh:"来源或状态",en:"Venue or status"},
  // description: {zh:"简述",en:"Description"}, links: [{label:{zh:"论文",en:"Paper"},url:"https://..."}] }
  works: [
    {
      kind: "publication", year: "2026",
      title: { zh: "DD-TPR: Differential Delay-Aware Two-Phase Routing Model", en: "DD-TPR: Differential Delay-Aware Two-Phase Routing Model" },
      authors: "Shijie Sun, Ibirisol Fontes Ferreira, Eiji Oki",
      venue: { zh: "IEEE HPSR 2026 · pp. 1–6", en: "IEEE HPSR 2026 · pp. 1–6" },
      description: { zh: "在两阶段路由中约束路径间时延差，并优化流量分配以降低网络拥塞。", en: "A two-phase routing model that controls differential delay while optimizing traffic splitting to reduce network congestion." },
      links: [{ label: { zh: "DOI", en: "DOI" }, url: "https://doi.org/10.1109/HPSR68369.2026.11615205" }]
    },
    {
      kind: "publication", year: "2026",
      title: { zh: "Partial Two-Phase Routing for Reducing Deployment Complexity", en: "Partial Two-Phase Routing for Reducing Deployment Complexity" },
      authors: "Shijie Sun, Ibirisol Fontes Ferreira, Eiji Oki",
      venue: { zh: "IEEE GLOBECOM 2026", en: "IEEE GLOBECOM 2026" },
      description: { zh: "通过部分部署两阶段路由，研究部署复杂度与网络负载均衡性能之间的关系。", en: "Partial deployment of two-phase routing to study the trade-off between deployment complexity and load balancing." },
      links: []
    },
    {
      kind: "publication", year: "2026",
      title: { zh: "Differential Delay-Aware Two-Phase Routing for Multipath Traffic Splitting", en: "Differential Delay-Aware Two-Phase Routing for Multipath Traffic Splitting" },
      authors: "Shijie Sun, Ibirisol Fontes Ferreira, Eiji Oki",
      venue: { zh: "投稿至 IEEE TNSM · 返修中", en: "Submitted to IEEE TNSM · Under revision" },
      description: { zh: "DD-TPR 的扩展研究，结合混合整数线性规划与可扩展的启发式算法。", en: "An extended study of DD-TPR using mixed-integer linear programming and a scalable heuristic algorithm." },
      links: []
    }
  ],
  // 可选的公开主页，如 Google Scholar、ORCID。未填写时仅显示 GitHub。
  links: [
    { label: { zh: "京都大学", en: "Kyoto University" }, url: "https://www.i.kyoto-u.ac.jp/" }
  ]
};

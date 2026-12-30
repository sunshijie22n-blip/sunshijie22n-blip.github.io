// 也可用网站上的 edit.html 填表编辑，再将导出的完整文件粘贴到这里。
window.SITE_CONFIG = {
  defaultLanguage: "zh",
  draft: false, // 如需显示草稿提示可改为 true。
  profile: {
    name: { zh: "孙时捷", en: "Sun Shijie" },
    secondaryName: { zh: "Sun Shijie", en: "孙时捷" },
    field: { zh: "修士在读 · 通信情报系统", en: "M.E. student · Communications and Computer Engineering" },
    institution: { zh: "京都大学 · 信息学研究科", en: "Graduate School of Informatics, Kyoto University" },
    lab: { zh: "大木研究室", en: "Oki Laboratory" },
    intro: {
      zh: "我研究分组网络中的路由设计、资源分配与互联网协议，尤其关注如何通过两阶段路由分配多条路径上的流量，在缓解网络拥塞的同时控制路径间的时延差。",
      en: "I study routing, resource allocation and Internet protocols in packet networks. My research explores how two-phase routing can split traffic across multiple paths to reduce congestion while limiting differences in path delay."
    },
    contactNote: { zh: "欢迎通过邮件与我交流路由算法、网络优化或论文中的实验。", en: "Feel free to email me about routing algorithms, network optimization or the experiments in my papers." },
    email: "sun.shijie.22n@st.kyoto-u.ac.jp",
    github: "https://github.com/sunshijie22n-blip",
    repository: "https://github.com/sunshijie22n-blip/two-phase-routing",
    repositoryTitle: { zh: "两阶段路由实验", en: "Two-phase routing experiments" },
    repositoryNote: { zh: "可复现 DD-TPR 和部分两阶段路由两篇会议论文中的部分实验。", en: "Reproduce selected experiments from the DD-TPR and partial two-phase routing conference papers." },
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

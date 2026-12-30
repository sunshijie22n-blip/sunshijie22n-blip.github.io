// 也可用网站上的 edit.html 填表编辑，再将导出的完整文件粘贴到这里。
window.SITE_CONFIG = {
  defaultLanguage: "zh",
  draft: false, // 如需显示草稿提示可改为 true。
  profile: {
    name: { zh: "孙时捷", en: "Sun Shijie", ja: "孙时捷" },
    secondaryName: { zh: "Sun Shijie", en: "孙时捷", ja: "Sun Shijie" },
    field: { zh: "修士在读 · 通信情报系统", en: "M.E. student · Communications and Computer Engineering", ja: "通信情報システムコース　修士課程" },
    institution: { zh: "京都大学 · 信息学研究科", en: "Graduate School of Informatics, Kyoto University", ja: "京都大学大学院 情報学研究科" },
    lab: { zh: "大木研究室", en: "Oki Laboratory", ja: "大木研究室" },
    intro: {
      zh: "我研究分组网络中的路由设计、资源分配与互联网协议，尤其关注如何通过两阶段路由分配多条路径上的流量，在缓解网络拥塞的同时控制路径间的时延差。",
      en: "I study routing, resource allocation and Internet protocols in packet networks. My research explores how two-phase routing can split traffic across multiple paths to reduce congestion while limiting differences in path delay.",
      ja: "パケットネットワークにおける経路設計、資源配分、インターネットプロトコルを研究しています。特に、二段階ルーティングでトラヒックを複数の経路に分散し、ネットワークの混雑と経路間の遅延差を同時に抑える方法に取り組んでいます。"
    },
    contactNote: { zh: "欢迎通过邮件与我交流路由算法、网络优化或论文中的实验。", en: "Feel free to email me about routing algorithms, network optimization or the experiments in my papers.", ja: "経路制御やネットワーク最適化、論文の実験内容に関するご質問など、お気軽にメールでご連絡ください。" },
    email: "sun.shijie.22n@st.kyoto-u.ac.jp",
    github: "https://github.com/sunshijie22n-blip",
    repository: "https://github.com/sunshijie22n-blip/two-phase-routing",
    repositoryTitle: { zh: "两阶段路由实验", en: "Two-phase routing experiments", ja: "二段階ルーティングの実験" },
    repositoryNote: { zh: "可复现 DD-TPR 和部分两阶段路由两篇会议论文中的部分实验。", en: "Reproduce selected experiments from the DD-TPR and partial two-phase routing conference papers.", ja: "DD-TPR と部分的な二段階ルーティングに関する国際会議論文2編の実験の一部を再現できます。" },
    cv: {
      zh: "./cv/zh.html",
      en: "./cv/en.html",
      ja: "./cv/ja.html"
    } // 若未填写日文简历，日文页面标明并链接英文简历。
  },
  interests: [
    {
      title: { zh: "路由设计与流量工程", en: "Routing design and traffic engineering", ja: "経路設計とトラヒックエンジニアリング" },
      description: { zh: "研究两阶段路由，在负载均衡与部署复杂度之间寻找更好的平衡。", en: "Two-phase routing models that balance network load while keeping deployment manageable.", ja: "二段階ルーティングで、経路設定の手間を抑えながらネットワーク全体の負荷を分散する方法を研究しています。" }
    },
    {
      title: { zh: "多路径传输与时延控制", en: "Multipath routing and differential delay", ja: "複数経路への負荷分散と遅延差の制御" },
      description: { zh: "在多路径流量分配中考虑路径间时延差，兼顾传输需求与网络拥塞。", en: "Differential delay control for multipath traffic splitting and congestion reduction.", ja: "複数の経路にトラヒックを分配する際に、経路間の遅延差を一定の範囲に抑えながら、ネットワークの混雑を緩和する方法を研究しています。" }
    },
    {
      title: { zh: "网络优化与资源分配", en: "Network optimization and resource allocation", ja: "ネットワーク最適化と資源配分" },
      description: { zh: "利用数学规划与启发式方法求解网络路由和资源分配问题。", en: "Mathematical programming and heuristic methods for routing and resource allocation.", ja: "数理計画法やヒューリスティック手法を用いて、通信経路の選択やネットワーク資源の配分を最適化します。" }
    }
  ],
  education: [
    {
      period: "2025.10 - 2027.09",
      institution: { zh: "京都大学", en: "Kyoto University", ja: "京都大学大学院" },
      degree: { zh: "修士课程 · 信息学研究科", en: "M.E. student · Graduate School of Informatics", ja: "情報学研究科 通信情報システムコース 修士課程" },
      note: { zh: "通信情报系统 · 预计 2027 年 9 月毕业", en: "Communications and Computer Engineering · Expected graduation in September 2027", ja: "2027年9月修了見込み" }
    },
    {
      period: "2021.09 - 2025.06",
      institution: { zh: "浙江财经大学", en: "Zhejiang University of Finance and Economics", ja: "浙江財経大学" },
      degree: { zh: "软件工程 · 工学学士", en: "B.E. in Software Engineering", ja: "ソフトウェア工学専攻　学士（工学）" },
      note: { zh: "", en: "", ja: "" }
    }
  ],
  works: [
    {
      kind: "publication", year: "2026",
      title: { zh: "DD-TPR: Differential Delay-Aware Two-Phase Routing Model", en: "DD-TPR: Differential Delay-Aware Two-Phase Routing Model", ja: "DD-TPR: Differential Delay-Aware Two-Phase Routing Model" },
      authors: "Shijie Sun, Ibirisol Fontes Ferreira, Eiji Oki",
      venue: { zh: "IEEE HPSR 2026 · pp. 1–6", en: "IEEE HPSR 2026 · pp. 1–6", ja: "IEEE HPSR 2026 · pp. 1–6" },
      description: { zh: "在两阶段路由中约束路径间时延差，并优化流量分配以降低网络拥塞。", en: "A two-phase routing model that controls differential delay while optimizing traffic splitting to reduce network congestion.", ja: "二段階ルーティングにおいて、経路間の遅延差に上限を設けた上で、ネットワークの混雑を抑えるように各経路へのトラヒック分配比率を最適化しました。" },
      links: [{ label: { zh: "DOI", en: "DOI", ja: "DOI" }, url: "https://doi.org/10.1109/HPSR68369.2026.11615205" }]
    },
    {
      kind: "publication", year: "2026",
      title: { zh: "Partial Two-Phase Routing for Reducing Deployment Complexity", en: "Partial Two-Phase Routing for Reducing Deployment Complexity", ja: "Partial Two-Phase Routing for Reducing Deployment Complexity" },
      authors: "Shijie Sun, Ibirisol Fontes Ferreira, Eiji Oki",
      venue: { zh: "IEEE GLOBECOM 2026", en: "IEEE GLOBECOM 2026", ja: "IEEE GLOBECOM 2026" },
      description: { zh: "通过部分部署两阶段路由，研究部署复杂度与网络负载均衡性能之间的关系。", en: "Partial deployment of two-phase routing to study the trade-off between deployment complexity and load balancing.", ja: "一部の送受信ノード対にのみ二段階ルーティングを適用し、個別に経路を設定するノード対の数と負荷分散の効果との関係を評価しました。" },
      links: []
    },
    {
      kind: "publication", year: "2026",
      title: { zh: "Differential Delay-Aware Two-Phase Routing for Multipath Traffic Splitting", en: "Differential Delay-Aware Two-Phase Routing for Multipath Traffic Splitting", ja: "Differential Delay-Aware Two-Phase Routing for Multipath Traffic Splitting" },
      authors: "Shijie Sun, Ibirisol Fontes Ferreira, Eiji Oki",
      venue: { zh: "投稿至 IEEE TNSM · 返修中", en: "Submitted to IEEE TNSM · Under revision", ja: "IEEE TNSM に投稿済み（改訂中）" },
      description: { zh: "DD-TPR 的扩展研究，结合混合整数线性规划与可扩展的启发式算法。", en: "An extended study of DD-TPR using mixed-integer linear programming and a scalable heuristic algorithm.", ja: "DD-TPR を拡張し、混合整数線形計画法に加えて、大規模なネットワークにも適用できるヒューリスティック手法を検討しています。" },
      links: []
    }
  ],
  // 可选的公开主页，如 Google Scholar、ORCID。未填写时仅显示 GitHub。
  links: [
    { label: { zh: "京都大学", en: "Kyoto University", ja: "京都大学" }, url: "https://www.i.kyoto-u.ac.jp/" }
  ]
};

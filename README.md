# Sun Shijie · 孙时捷

[首页](https://sunshijie22n-blip.github.io/) · [研究方向](https://sunshijie22n-blip.github.io/research.html) · [论文](https://sunshijie22n-blip.github.io/publications.html) · [教育经历](https://sunshijie22n-blip.github.io/education.html) · [联系我](https://sunshijie22n-blip.github.io/contact.html)

每个栏目都有独立网址。选择语言后可复制地址分享当前栏目。可以直接打开[中文版](https://sunshijie22n-blip.github.io/index.html?lang=zh)、[英文版](https://sunshijie22n-blip.github.io/index.html?lang=en) 或 [日本語版](https://sunshijie22n-blip.github.io/ja/)。

## 首页的两阶段路由实验

点击 A–G 选择一到两个中继节点，再次点击可取消其中一个。已经选择两个时，新节点会轮流替换现有中继。拖动滑块调整 S 到 T 的流量需求和分流比例。点连线可固定查看负载，再点一次取消。点问号查看两条路径的流量、时延和全部链路的利用率。

每份流量依次走两段最短时延路径。共享链路的负载相加。利用率等于请求负载除以容量，超过 100% 时显示红色叹号。「自动均衡」按 1% 的分流步长比较所有中继组合，选择峰值利用率最低的方案。「挑战」包含三关，需求固定，需自行调整中继与分流比例达到目标。

这是一个单一需求的教学示例，未模拟排队或丢包。网络和计算逻辑在 [tpr-model.js](./tpr-model.js)，控件、三语文案与关卡在 [tpr.js](./tpr.js)，样式在 [tpr.css](./tpr.css)。静态示意图保留为禁用 JavaScript 时的备用内容。完整的多需求模型和论文实验见 [two-phase-routing](https://github.com/sunshijie22n-blip/two-phase-routing)。

## [打开主页编辑器](https://sunshijie22n-blip.github.io/edit.html)

1. 在编辑器里选栏目，分别填写中文、英文和日文。添加论文时可填写题目、投稿状态、研究说明和 DOI 链接，使用「上移」调整顺序。
2. 点「预览」，用「中文」「English」「日本語」检查三个版本。关闭预览后可以继续修改。
3. 点「导出资料」→「复制全部内容」。在新标签页[打开 GitHub 编辑界面](https://github.com/sunshijie22n-blip/sunshijie22n-blip.github.io/edit/main/site.config.js)，选中文件中的所有文字，用复制的内容替换。
4. 点 **Commit changes…**，核对修改并提交到 `main`。等 [GitHub Pages 发布完成](https://github.com/sunshijie22n-blip/sunshijie22n-blip.github.io/actions)，刷新网页检查结果。

编辑器只在当前浏览器中预览改动。离开前请复制内容或下载配置文件备份。只有拥有仓库写入权限的账号才能发布。提交后的资料公开可见，请勿填写私人信息。

也可直接改 [site.config.js](./site.config.js)。日常更新只需提交这一个文件。学校、研究室、简介在「个人资料」中，实验仓库在「研究方向」中，邮箱和其他主页链接在「联系方式」中。

新增条目时，某个语言的文字留空会优先显示可用的英文，其次是中文或日文。日文主页的「履歴書」默认指向 `./cv/ja.html`，可在编辑器「个人资料」中调整地址。

## 更新求职简历

[中文简历](https://sunshijie22n-blip.github.io/cv/zh.html) · [English résumé](https://sunshijie22n-blip.github.io/cv/en.html) · [日本語の履歴書](https://sunshijie22n-blip.github.io/cv/ja.html) · [研究概要](https://sunshijie22n-blip.github.io/cv/ja-research.html)

1. 打开要修改的来源文件，[中文](cv/zh/main.tex)、[英文](cv/en/main.tex)、[日文](cv/ja/main.tex) 或 [日文研究概要](cv/ja/research.tex)，找到单独一行的 `\begin{document}`。
2. 修改下面花括号里的文字。每行是一条记录，可复制整行添加一条。保留命令名和花括号，百分号写作 `\%`，与号写作 `\&`。各版本分别维护。
3. 将修改提交至 `main`。线上简历页会在浏览器中读取对应的 LaTeX 正文，无需下载或安装软件。可在 GitHub 的文件页面点铅笔直接编辑。

四份 LaTeX 文件都可单独用 XeLaTeX 或 Tectonic 编译。网页支持模板定义的 `cvName`、`cvContact`、`cvSection`、`cvEntry`、`cvText`、`cvSkill`、`cvCode`、`cvPoint` 和 `cvPaper` 命令。日文研究概要还使用 `cvTopic`、`cvStatus` 和 `cvDetail`，正文参数用纯文本即可。

每篇论文以一行 `\cvPaper` 开始，后面连续的 `\cvPoint` 是该论文的研发说明。新增或调整顺序时整组复制或移动。`\cvCode` 用于展示可复现实验的仓库链接，地址省略 `https://`。

如需更新离线副本或无 JavaScript 时显示的内容，在仓库根目录运行 `node cv/build.cjs` 后提交有改动的 HTML 文件。用 `node cv/build.cjs --check` 核对版本。中英文旧的 PDF 直链保留在 `assets/`，要更新这些 PDF，需将编译结果另存为对应的同名文件。

## 本地预览

在仓库根目录运行 `python3 -m http.server 8000 --bind 127.0.0.1`，再访问 [本地主页](http://127.0.0.1:8000/) 或 [本地编辑器](http://127.0.0.1:8000/edit.html)。

所有栏目共用 `app.js` 和 `styles.css`。普通浏览器打开时会读取最新的 `site.config.js`。如需同步无 JavaScript 时显示的静态正文和搜索摘要，运行 `node build.cjs` 并提交根目录与 `ja/` 中生成的 HTML 文件。可用 `node build.cjs --check` 检查静态内容是否与资料一致。

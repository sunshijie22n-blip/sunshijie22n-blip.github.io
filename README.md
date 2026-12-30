# Sun Shijie · 孙时捷

[Academic homepage / 个人学术主页](https://sunshijie22n-blip.github.io/)

Research interests, publications, education, and contact information in English and Chinese.

## 更新主页

在 [site.config.js](./site.config.js) 中编辑中英文简介、研究方向、论文、教育经历和联系方式。将修改提交到 `main` 后，GitHub Pages 会从仓库根目录自动发布。

## 更新求职简历

[中文简历](https://sunshijie22n-blip.github.io/cv/zh.html) · [English résumé](https://sunshijie22n-blip.github.io/cv/en.html)

1. 打开 [中文 LaTeX](cv/zh/main.tex) 或 [英文 LaTeX](cv/en/main.tex)，找到单独一行的 `\begin{document}`。
2. 修改下面花括号里的文字。每行是一条记录，可复制整行添加一条。保留命令名和花括号，百分号写作 `\%`，与号写作 `\&`。两种语言分别维护。
3. 将修改提交至 `main`。线上简历页会在浏览器中读取对应的 LaTeX 正文，无需下载或安装软件。可在 GitHub 的文件页面点铅笔直接编辑。

每个 `main.tex` 都可单独用 XeLaTeX 或 Tectonic 编译。网页支持模板定义的 `cvName`、`cvContact`、`cvSection`、`cvEntry`、`cvText`、`cvSkill`、`cvCode`、`cvPoint` 和 `cvPaper` 命令，正文参数用纯文本即可。

每篇论文以一行 `\cvPaper` 开始，后面连续的 `\cvPoint` 是该论文的研发说明。新增或调整顺序时整组复制或移动。`\cvCode` 用于展示可复现实验的仓库链接，地址省略 `https://`。

如需更新离线副本或无 JavaScript 时显示的内容，在仓库根目录运行 `node cv/build.cjs` 后提交两个 HTML 文件。旧的 PDF 直链保留在 `assets/`，要更新这些 PDF，需将编译结果另存为对应的同名文件。

## 本地预览

直接打开 `index.html`，或在仓库根目录运行 `python3 -m http.server 8000 --bind 127.0.0.1`，再访问 [本地主页](http://127.0.0.1:8000/)。

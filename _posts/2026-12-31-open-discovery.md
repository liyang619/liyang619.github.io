---
layout: post
title: "11 亿种配方之外， 自主实验室如何走向开放式发现"
date: 2026-12-31
description: "从五元到八元合金，过去做过的实验还能帮上什么忙？从约 2000 次真实实验说起，聊聊自进化材料发现策略 SEMD 和物理智能体框架 PAH。"
tags: [self-driving-lab, AI4Science, embodied-ai]
permalink: /open-discovery/
_styles: |
  body > header { z-index: 1030; }
  #bg-field { opacity: .35; }
  .post .post-header { padding-bottom: .38rem; margin-bottom: 1.55rem; }
  .post { max-width: 860px; margin-inline: auto; }
  .post .post-header h1.post-title { font-size: clamp(1.7rem, 3.8vw, 2.25rem) !important; word-break: keep-all; text-wrap: balance; line-height: 1.4; letter-spacing: 0; }
  #markdown-content { line-height: 1.94; font-size: 1.075rem; overflow-wrap: anywhere; }
  #markdown-content p { margin-bottom: 1.15em; }
  #markdown-content .paper-team { margin: 0 0 1.7rem; padding: 1rem 1.25rem; border-left: 3px solid var(--global-theme-color); border-radius: 0 10px 10px 0; background: var(--u-accent-soft); font-size: .94rem; line-height: 1.65; }
  #markdown-content .paper-team .paper-heading { display: flex; align-items: baseline; justify-content: space-between; gap: .6rem; flex-wrap: wrap; margin: 0 0 .4rem; font-size: 1.07rem; }
  #markdown-content .paper-team small { color: var(--global-text-color-light); font-size: .82rem; }
  #markdown-content .paper-team .paper-name { display: block; font-weight: 600; line-height: 1.45; }
  #markdown-content .paper-team .paper-authors { margin: .65rem 0 .25rem; line-height: 1.87; }
  #markdown-content .paper-team .paper-authors span, #markdown-content .paper-team .paper-institutions span { display: inline-block; white-space: nowrap; }
  #markdown-content .paper-team sup { font-size: .78em; font-weight: 600; top: -.42em; margin: 0 .09em; color: var(--global-theme-color); }
  #markdown-content .paper-team .paper-roles, #markdown-content .paper-team .paper-institutions { display: flex; flex-wrap: wrap; gap: .1em 1.1em; font-size: .91em; margin: 0 0 .36rem; }
  #markdown-content .paper-team .paper-roles b { color: var(--global-theme-color); font-size: 1.12em; }
  #markdown-content .paper-team .paper-institutions sup { margin-right: .28em; }
  #markdown-content .paper-team .paper-support { margin: .4rem 0 .65rem; color: var(--u-ink-secondary); font-size: .91em; }
  #markdown-content .paper-team .paper-links { display: flex; flex-wrap: wrap; gap: .25rem 1.25rem; padding-top: .6rem; border-top: 1px solid var(--global-divider-color); }
  @media (max-width: 600px) {
    #markdown-content .paper-team { padding: .85rem .9rem; font-size: .89rem; }
  }
  #markdown-content h2 { font-size: clamp(1.4rem, 2.6vw, 1.82rem); margin: 2.25em 0 .85em; font-weight: 650; line-height: 1.4; text-wrap: balance; }
  #markdown-content h3 { font-size: 1.15em; font-weight: 600; line-height: 1.55; margin: 1.5em 0 .65em; }
  #markdown-content figure { margin: 1.55rem auto 2.2rem; }
  #markdown-content img, #markdown-content video { width: 100%; height: auto; display: block; background: #fff; border-radius: 8px; }
  #markdown-content video { aspect-ratio: 16 / 9; background: #0c1621; }
  #markdown-content figure figcaption { font-size: .925rem; color: var(--u-ink-secondary); line-height: 1.65; margin-top: .6em; }
  #markdown-content .semd-pair { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 1rem; margin: 1.55rem auto 2.2rem; }
  #markdown-content .semd-pair figure { margin: 0; min-width: 0; }
  #markdown-content .semd-result { width: 100%; margin: 1rem auto 1.8rem; font-variant-numeric: tabular-nums; }
  #markdown-content .semd-result th, #markdown-content .semd-result td { padding: .48rem .25rem; border-bottom: 1px solid var(--global-divider-color); vertical-align: middle; }
  #markdown-content .semd-result :is(th,td):last-child { text-align: right; white-space: nowrap; }
  #markdown-content .semd-result th { font-size: .92rem; }
  #markdown-content .semd-result tr.best td { color: var(--global-theme-color); font-weight: 650; }
  .medium-zoom-overlay, .medium-zoom-image--opened { z-index: 1040; }
  @media (max-width: 940px) {
    .post .post-header h1.post-title { font-size: min(6.28vw, 2.25rem) !important; }
  }
  @media (max-width: 680px) {
    body > header .navbar.unified-mast { padding-inline: 15px !important; }
    .post-header .post-tags { font-size: min(3.05vw, .875rem); }
    .post-header .post-meta { margin-bottom: .25rem; }
    #markdown-content { font-size: 1.025rem; line-height: 1.87; }
    #markdown-content .semd-pair { grid-template-columns: 1fr; gap: 1.35rem; }
    #markdown-content .semd-result :is(td,th) { font-size: .88rem; }
    #markdown-content .semd-result th:last-child { white-space: normal; max-width: 8em; }
  }
---

<aside class="paper-team" aria-labelledby="paper-team-title" lang="zh-CN">
  <p class="paper-heading"><strong id="paper-team-title">论文与合作团队</strong><small>ChemRxiv 预印本 v1</small></p>
  <a class="paper-name" lang="en" href="https://chemrxiv.org/doi/pdf/10.26434/chemrxiv.15015225/v1?redirectToLatest=false">Experimental knowledge transfer enables autonomous catalyst discovery across expanding chemical spaces</a>
  <p class="paper-authors" lang="en" aria-label="Authors">
    <span>Hao Gao<sup>1,†</sup>,</span>
    <span>Xingyu Lu<sup>2,†</sup>,</span>
    <span>Daobin Liu<sup>1,†,*</sup>,</span>
    <span>Yihang Chen<sup>3</sup>,</span>
    <span>Ruijie Zou<sup>1</sup>,</span>
    <span>Zhongwei Yu<sup>2</sup>,</span>
    <span>Lanbiao Li<sup>1</sup>,</span>
    <span>Bingxu Chen<sup>1</sup>,</span>
    <span>Ziyang Zhang<sup>1</sup>,</span>
    <span>Yunxiang Lin<sup>4</sup>,</span>
    <span>Zhuoying Zhu<sup>1,*</sup>,</span>
    <span>Linjiang Chen<sup>1</sup>,</span>
    <span><strong>Yang Li</strong><sup>5,*</sup>,</span>
    <span>Jun Wang<sup>3,*</sup>,</span>
    <span>Yi Luo<sup>1</sup>,</span>
    <span>Jun Jiang<sup>1,*</sup></span>
  </p>
  <p class="paper-roles"><span><b>†</b> 共同第一作者</span><span><b>*</b> 通讯作者</span></p>
  <p class="paper-institutions">
    <span><sup>1</sup>中国科学技术大学</span>
    <span><sup>2</sup>香港科技大学（广州）</span>
    <span><sup>3</sup>伦敦大学学院</span>
    <span><sup>4</sup>安徽大学</span>
    <span><sup>5</sup>上海交通大学</span>
  </p>
  <p class="paper-support">AI 驱动的实验、模拟与模型训练在中国科学院机器化学家平台上开展，并得到 LEMONADE 的支持。</p>
  <div class="paper-links">
    <a href="https://github.com/LUXINGYU23/AIChemist-SEMD">核心算法与数据处理代码</a>
    <a href="/eai-sdl/">延伸阅读《具身智能与自主实验室》</a>
  </div>
</aside>

我们的新工作终于[在 ChemRxiv 公开了](https://chemrxiv.org/doi/pdf/10.26434/chemrxiv.15015225/v1?redirectToLatest=false)！

过去几年，自主实验室（Self-Driving Laboratories）发展得很快。把机器学习算法和自动化设备连起来，AI 已经可以根据上一轮的实测结果，决定下一轮做什么实验。

很多时候，这个闭环解决的是一个优化问题。人先划定搜索空间、给出目标和约束，AI 在有限的实验预算里寻找尽可能好的解。

**那么，如果更好的解根本不在最初定义的搜索空间里呢？**

这次，我们和中国科学技术大学、香港科技大学（广州）、伦敦大学学院、安徽大学的合作者一起，尝试让自主实验室通过自进化，从闭环优化（Closed-loop Optimization）走向开放式发现（Open Discovery）。

我们提出了自进化材料发现策略（SEMD），并构建了物理智能体框架（PAH）。从五元合金出发，经过约 **2000 次真实实验**，我们找到了一种八元高熵合金催化剂。用它做阴极和阳极的电解槽完成了 **1000 小时的恒流运行测试**。

**而我们最终选中的催化剂，恰恰不在最初那 11 亿种五元配方里。**

<figure>
  <video src="/assets/blog/open-discovery/lab.mp4" poster="/assets/blog/open-discovery/lab.jpg" width="1280" height="720" controls playsinline preload="none" aria-label="机器人上料与自动配液"><a href="/assets/blog/open-discovery/lab.mp4">查看视频</a></video>
  <figcaption>实验室实拍。移动机器人把物料送到配液工作站，工作站按每个候选的配方分配溶液。</figcaption>
</figure>

从 5 种金属变成 8 种，原有元素周围的化学环境也变了。作为一个做自主实验室的人，我最想知道的是，**五元阶段做过的那些实验，究竟改变了 AI 后来做的哪些决定？**

## 01　自主实验室如何实现自进化？

我们的目标一直没变。电解水时，阴极析氢，阳极析氧。我们想找一种对两端反应都有帮助的催化剂。衡量这两项表现，有一个直观的指标叫过电位，可以理解为让反应达到指定电流密度需要额外施加的电压。下文说的“综合过电位”是两项过电位之和，越低越好。

从 15 种候选金属里挑 5 种，还得决定每种放多少。即便限制了贵金属的用量，符合条件的配方仍有约 11 亿种。假如只把五元阶段最好的配方交给你，再让你往里加第六种金属，你会选哪一种？又会把原来哪一种的比例调低？

这正是我们提出**自进化材料发现策略（Self-Evolving Materials Discovery，SEMD）**的出发点。我们让系统同时跟踪两个问题。第一，配方有没有变好？第二，关于哪些元素适合一起用、配比怎样影响性能，我们掌握了多少经得起新数据检验的规律？

<figure>
  <img src="/assets/blog/open-discovery/semd-pah.jpeg" width="2013" height="1134" loading="lazy" decoding="async" data-zoomable alt="自进化材料发现的四个阶段与物理智能体框架的三个层次">
  <figcaption>论文图 1。上半部分是 SEMD 如何随实验进展改变搜索策略，下半部分是 PAH 如何连接智能体、仪器和测量结果。</figcaption>
</figure>

### 第 4 轮，配方更好了，知识评分却降了

前四轮，我们先让系统尽量多试不同的元素组合。从第 3 轮到第 4 轮，累计表现最好的 10 个配方，平均综合过电位从 775 降到了 672 mV。与此同时，知识积累评分 K 却从 35.22 降到了 33.65。

这个评分看两件事。我们考察过多少种元素搭配和配比关系？新一轮实验进来以后，之前观察到的趋势还能不能保持？比如，上轮看起来有利的一对元素，这轮加入更多配方以后，结论是否依然成立？

**找到一个更好的配方，并不意味着我们对这个体系的理解也同步加深了。**

第 4 轮有 101 条配方记录，其中只有 51 种此前没试过的新组合，比例已低于预设的 60%。从第 5 轮起，系统改变了生成配方的方式，开始更充分地探索同一组金属以不同比例搭配的可能性。

### 第 6 轮，前十名里有六个用了同样的五种金属

这一轮，累计前十名的平均综合过电位只改善了 16 mV，低于 20 mV 的策略切换门槛。当轮前十名里，有 6 个用的都是钌、铱、铁、镍和锌。

下一批实验名额有限。还要继续在这五种金属里微调，还是应该让其他方法也提一些候选？

第 7 轮，系统在原来的 Mo-HEBO 之外引入了另一种高斯过程优化方法 GP-LCB。第 8 轮，神经网络和大语言模型也加入了进来。它们共享同一份实验历史，提出各自的候选配方。系统根据各方法对析氧和析氢性能前沿的实测贡献，动态分配实验名额，同时给尚未充分尝试的方法保留机会。

<div class="semd-pair">
<figure>
  <img src="/assets/blog/open-discovery/knowledge.png" width="3050" height="2140" loading="lazy" decoding="async" data-zoomable alt="第 2 至第 8 轮知识评分曲线，从 31.53 上升到 65.91">
  <figcaption>知识评分 K 在第 4 轮短暂回落，到第 8 轮首次越过 60 分。</figcaption>
</figure>
<figure>
  <img src="/assets/blog/open-discovery/optimizers.png" width="2990" height="2160" loading="lazy" decoding="async" data-zoomable alt="四种优化方法提出的新组合、新配比和性能前沿点">
  <figcaption>四种方法的实验记录。蓝色代表新元素组合，橙色代表已知组合里的新配比。</figcaption>
</figure>
</div>

这里有个挺有意思的现象。在这次实验里，两种基于高斯过程的方法找到了新的性能前沿点，神经网络探索了更广的组成范围，大语言模型则更多地在已知元素组合里微调配比。几种方法各有贡献，启用时间和实验名额也不一样。

### 第 8 轮，什么时候值得走出五元空间？

经过 8 轮闭环探索，系统积累了 **822 条配方记录，覆盖 568 种五元组合**。知识评分 K 达到 65.91，第一次超过我们为这项研究设置的 60 分门槛。

这时，15 种金属中所有可能的两两搭配和三元组合，都已经在五元实验里出现过。即使只探索了不到五分之一的五元组合，我们也有了一批值得带到更高维空间去检验的线索。

这就是我理解的**自进化**。实验反馈逐步改变了系统寻找候选的方式、分配实验名额的策略，以及接下来要检验的假设。

那么，这一步离**开放式发现**还有多远？在这项工作中，研究目标、15 种候选金属和阶段切换规则都由人设定。我们迈出的一步，是让系统带着五元阶段积累的经验，走出原来的搜索空间，提出六元和八元配方，再用新实验检验这些经验还管不管用。

## 02　如果让 AI 忘掉自己做过的实验，会怎样？

这是整篇工作中，我个人非常喜欢的一组对照实验。

我们整理了一个包含 4420 篇论文的文献库。进入高维设计阶段后，科学分析智能体把五元实验中的观察和文献证据放在一起，核对合成路线、测试条件和可能的元素作用。每提出一个候选配方，还要写清楚选它的理由，以及这次实验想验证什么。

<figure>
  <img src="/assets/blog/open-discovery/transfer.png" width="3700" height="1425" loading="lazy" decoding="async" data-zoomable alt="五元实验历史和文献证据共同指导六元与八元配方设计">
  <figcaption>高维配方的设计过程。先独立分析实验记录，再查文献、核对证据，最后为候选配方提出可以检验的假设。</figcaption>
</figure>

然后我们把同一道八元设计题又做了一遍。这一次，保留文献资料，拿掉实验室内部的五元实验历史、统计结果和分析报告。两组候选都经过同一套自动化合成和高通量测试流程。

<table class="semd-result" aria-label="各组高通量筛选中的最低综合过电位，越低越好">
  <thead><tr><th scope="col">配方设计方式</th><th scope="col">最低综合过电位</th></tr></thead>
  <tbody>
    <tr><td>五元 · 闭环优化</td><td>482 mV</td></tr>
    <tr><td>六元 · 文献和实验历史</td><td>414 mV</td></tr>
    <tr class="best"><td>八元 · 文献和实验历史</td><td>352 mV</td></tr>
    <tr><td>八元 · 仅用文献</td><td>639 mV</td></tr>
  </tbody>
</table>

我想多讲讲 **639 mV 和 352 mV** 这两个数之间发生的事。这是各组实测到的最好成绩。回头看 AI 提出的配方，能更清楚地看出实验历史改变了什么。

<div class="semd-pair">
<figure>
  <img src="/assets/blog/open-discovery/screening.png" width="3050" height="2041" loading="lazy" decoding="async" data-zoomable alt="五元、六元、八元与仅用文献的八元配方实测结果">
  <figcaption>高通量筛选中各组的分布。红线连接每组测得的最低综合过电位，最右侧为仅用文献的八元对照组。</figcaption>
</figure>
<figure>
  <img src="/assets/blog/open-discovery/elements.png" width="3360" height="2100" loading="lazy" decoding="async" data-zoomable alt="加入实验历史后，钼和铜的出现频率降低，铝和锌更常入选">
  <figcaption>两组八元候选中各元素的出现频率。橙色为加入实验历史的一组，灰色为仅用文献的一组。</figcaption>
</figure>
</div>

### 为什么少选了钼，最佳配方里却依然有钼？

只看文献时，有 65.9% 的八元候选同时选择了钼（Mo）和铜（Cu）。而在我们自己的五元实验里，表现排在前 20% 的配方中很少见到这对搭档。加入实验历史后，八元候选中钼和铜同时出现的比例降到了 **2.8%**。

如果把所有五元数据放在一起看，含钼的配方整体也表现偏弱。照此给元素排个名，很容易就把钼划掉了。

可再往下看一层，同样都含钼，当钌、镍、锌也在场时，析氢和析氧两项过电位的中位数都比其他含钼配方低。于是，在系统的研究记录里，出现了一个更具体的问题。

**在钌、铁、钴、镍、锌的基础上，加入少量钼，析氢表现会怎样？**

后来，在同样含有这五种金属的八元候选中，含钼组的析氢过电位中位数为 116 mV，不含钼组为 221 mV。两组的其他成分也有差异，所以这条线索还需要结合更多证据来理解。

<div class="semd-pair">
<figure>
  <img src="/assets/blog/open-discovery/molybdenum.png" width="3309" height="2165" loading="lazy" decoding="async" data-zoomable alt="含钼五元配方按共存元素分组的性能比较">
  <figcaption>同样含有钼，和钌、镍、锌一起出现时，两项过电位的中位数都更低。</figcaption>
</figure>
<figure>
  <img src="/assets/blog/open-discovery/aluminium.png" width="3225" height="2165" loading="lazy" decoding="async" data-zoomable alt="铝与不同金属组合时，析氧和析氢过电位的分布">
  <figcaption>在含铝配方中，铝与钌、钴或镍搭配时的析氢表现值得继续研究。</figcaption>
</figure>
</div>

铝（Al）也有类似的故事。含铝配方整体不占优势，但铝和钌、钴或镍搭配时，却更常出现在析氢表现好的区域。最终，筛选出的最佳八元配方同时保留了钼和铝。

对我来说，这就是实验经验最有价值的地方。**“少试钼和铜的搭配”和“在另一些组合里继续试钼”，这两个判断可以同时成立。** 如果只留下一个最优配方，或者一张元素排行榜，下一轮就很难知道该怎么选。


## 03　让 AI 在物理世界里做实验，为什么需要 PAH？

上面那组对照有一个前提。AI 读到的每条实验记录，都得对应实验室里真正做过的那个样品。

想象一批 135 个配方，按顺序排在 3 片基底上，每片 45 个点。析氧和析氢要分别制样、分别测量，最后再按配方编号把两组结果配起来。

假设第 37 号配方的析氢测试失败了。如果把这个空位删掉，再把两列结果按顺序拼在一起，第 37 号的析氧成绩就会配上第 38 号的析氢成绩。

**两个数可能都很漂亮，实验室却从来没有做出过这样一个样品。**

如果这个“样品”恰好进入了前十名，它还可能影响下一轮怎么分配实验名额，甚至改变系统对某一对元素的判断。

这也是我们构建 **Physical Agent Harness（PAH，物理智能体框架）** 的原因。SEMD 决定下一轮值得试什么，PAH 则负责把这个决定变成真实实验，再让每一条返回的结果都能追溯到最初的配方和假设。

### 从一句研究请求到一批实验任务

在多智能体决策层，总控智能体读取研究进度，协调科学分析、候选规划、数据处理、监督和报告等工作。选定一批配方后，系统固定它们的顺序，再由实验互操作层（Experiment Interoperability Layer，EIL）把每种金属的比例转成配液体积、点样坐标和设备能读取的文件。

<figure>
  <video src="/assets/blog/open-discovery/plan.mp4" poster="/assets/blog/open-discovery/plan.jpg" width="1280" height="720" controls playsinline preload="none" aria-label="研究人员确认实验参数与平台显示工作流"><a href="/assets/blog/open-discovery/plan.mp4">查看视频</a></video>
  <figcaption>操作演示。智能体生成候选并准备设备文件，研究人员复核关键参数、确认启动后，系统跟踪工作站的执行进度。</figcaption>
</figure>

真实实验里，“设备收到了指令”和“实验已经完成”是两件事。每次推进任务，系统都会把批次、文件、仪器任务状态和待确认事项写入检查点记忆（Checkpoint Memory）。即使中途暂停，恢复时也能先核对设备实际做到了哪一步。

### 从配方到样品

实验平台上，有的仪器提供原生接口，有的只能操作图形界面，还有一些动作必须由机械臂在物理世界中完成。我们把这些不同的接入方式放在同一个实验流程里，通过 AIchemist 协调工作站和样品转运机器人。

<div class="semd-pair">
<figure>
  <video src="/assets/blog/open-discovery/spotting.mp4" poster="/assets/blog/open-discovery/spotting.jpg" width="1280" height="720" controls playsinline preload="none" aria-label="样品转运与阵列点样实拍"><a href="/assets/blog/open-discovery/spotting.mp4">查看视频</a></video>
  <figcaption>转运与点样。机械臂转移样品，点样仪把不同配方逐点沉积到玻碳基底上。</figcaption>
</figure>
<figure>
  <video src="/assets/blog/open-discovery/heating.mp4" poster="/assets/blog/open-discovery/heating.jpg" width="1280" height="720" controls playsinline preload="none" aria-label="机械臂操作高温炉与焦耳热合成实拍"><a href="/assets/blog/open-discovery/heating.mp4">查看视频</a></video>
  <figcaption>快速焦耳热合成。机械臂将样品送入高温炉，完成热处理后取出样品。</figcaption>
</figure>
</div>

其中，开炉门、取放组件和关炉门这几个动作，我们分别采集了 50、60 和 65 条示教轨迹，微调视觉语言动作模型（VLA）。对做具身智能的同学来说，这也是一个很具体的例子。机械臂完成一次取放之后，后面的测量工作站还得知道，它拿到的是哪一批样品。

### 从测量曲线回到下一轮决策

<div class="semd-pair">
<figure>
  <video src="/assets/blog/open-discovery/scan.mp4" poster="/assets/blog/open-discovery/scan.jpg" width="1280" height="720" controls playsinline preload="none" aria-label="扫描微液滴电解池对阵列样品逐个测试"><a href="/assets/blog/open-discovery/scan.mp4">查看视频</a></video>
  <figcaption>逐点测试。机器人将基底送入扫描微液滴电解池工作站，探头依次移动到不同样品上方。</figcaption>
</figure>
<figure>
  <video src="/assets/blog/open-discovery/feedback.mp4" poster="/assets/blog/open-discovery/feedback.jpg" width="1280" height="720" controls playsinline preload="none" aria-label="识别样品编号和投影面积并从曲线中提取性能指标"><a href="/assets/blog/open-discovery/feedback.mp4">查看视频</a></video>
  <figcaption>点位识别与曲线分析。画面先显示一片基底上的 45 个点，再展示如何从测量曲线中读取过电位。</figcaption>
</figure>
</div>

在点位识别的视频里，每个小点旁边都标了编号和面积。系统用图像识别得到实际投影面积，把电流换算成电流密度，再从曲线中提取过电位。

回到刚才那个假设。第 37 号如果没有测成功，PAH 会在原来的位置保留空值，后面的结果仍然对应各自的配方。缺失点的位置即使能根据网格推算出来，也不能用它代替实际测量的面积。

最后，系统把符合要求的观测送回优化器，把高维候选的实验结果和提出它时的假设关联起来。等到下一轮再讨论“要不要继续试钼”时，我们可以一路查回当时那片基底、那个点和那条曲线。

## 04　从一个微小的点，到运行 1000 小时的电解槽

最后，我们把在阵列上筛选出的八元配方重新制成粉末催化剂。它的名义组成为 **Ru₁₀Ir₁₀Mo₁₀Al₁₂Fe₁₁Co₁₇Ni₁₄Zn₁₆**。

<figure>
  <img src="/assets/blog/open-discovery/alloy.png" width="2190" height="1100" loading="lazy" decoding="async" data-zoomable alt="Ru、Ir、Mo、Al、Fe、Co、Ni、Zn 在纳米颗粒中的元素分布">
  <figcaption>八元催化剂的电子显微图和元素分布图。不同颜色对应不同金属的信号，它们出现在同一颗粒区域内。</figcaption>
</figure>

前面提到的钼和铝，在这里又有了新的线索。针对这款合金的计算表明，靠近钼的位点更容易吸附水分子，靠近铝的位点对氢的吸附则相对弱一些。这为理解两种元素在局部环境中可能承担的不同作用提供了解释。

在常规三电极测试中，电流密度为 10 mA/cm² 时，八元粉末催化剂的析氧和析氢过电位分别为 **239 mV 和 20 mV**。这里的样品形态和测试条件与前面的高通量筛选不同，两组数值需要分开看。

进一步把同一种催化剂用在阴离子交换膜电解槽的阴极和阳极，电解槽在 **1.66 V** 下达到了 **1 A/cm²**。在另一项 60 ℃、1 A/cm² 的恒流测试中，电解槽运行了 **1000 小时**，槽压从 1.66 V 升至 1.83 V。

<figure>
  <img src="/assets/blog/open-discovery/electrolyser.png" width="1556" height="433" loading="lazy" decoding="async" data-zoomable alt="电解槽在 1.66 V 时达到 1 A/cm²，另一次恒流测试持续 1000 小时">
  <figcaption>论文图 4e、f。左图为电解槽极化曲线，右图为独立的 1000 小时恒流测试，记录了槽压随时间的变化。</figcaption>
</figure>

## 05　下一位接手实验的人，能继承什么？

这项工作也让我重新想了想，我们做 **LabOS** 时，究竟希望给下一位研究者留下什么。

如果他打开系统，只看到一条“八元配方，352 mV”的记录，他知道我们在高通量筛选中最好做到了哪里。

如果他还能看到，为什么我们很少再把钼和铜放在一起，却愿意在另一组金属里继续试钼，哪些实测曲线支持这个判断，哪些样品没测成功，他就可以接着问一个问题。

**如果保持其余金属之间的比例不变，逐步增加钼的含量，之前观察到的优势还在吗？**

做了约 2000 次实验之后，我们知道了这一次哪个配方最好。而我希望一间能持续进化的实验室，还能告诉下一个走进来的人，哪一个问题值得接着问，为什么。

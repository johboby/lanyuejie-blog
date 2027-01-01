---
title: 只做机械核查，不给审稿意见：一个可复现性清单的边界与价值
date: '2027-01-01'
description: >-
  论文或报告交付前，总有人说「再核一遍」。但核什么、核到什么程度算核过，往往没有共识。揽月界的一个可复现性核查清单（reproducibility-checklist）把这件事做成单文件 Web 原型：14 条可机械判定的检查项，逐项勾选与判定，只做机械核查，不评价创新性、不给录用建议。本文拆解它的设计，以及它对「工具边界」的理解。
enTitle: 'Mechanical Only, No Peer Review: The Boundaries and Value of a Reproducibility Checklist'
enDescription: >-
  Before a paper or report is delivered, someone always says "double-check it".
  But what exactly gets checked and how much counts as passing often has no
  consensus. A reproducibility checklist turns this into a single-file web
  prototype: 14 mechanically checkable items, ticked and judged one by one, doing
  only mechanical checks without judging novelty or giving acceptance advice.
  This article unpacks its design and its understanding of tool boundaries.
enKeywords: 'reproducibility, checklist, research delivery, quality assurance, single-file'
tags:
  - 可复现性
  - 核查清单
  - 科研交付
  - 质量保障
  - 单文件
  - 边界
categories:
  - 人文社会与成长
  - 治理安全与伦理
---

## 「再核一遍」到底核什么

![reproducibility-checklist-mechanical-audit 流程示意](/images/chart-reproducibility-checklist-mechanical-audit.svg)


一份研究报告或论文交付前，几乎一定有人说一句「再核一遍」。

问题在于，这句话没有定义。核什么？核到什么程度算核过？不同的人核出不同的东西：有人核数字，有人核格式，有人核文献，有人核图表。最后往往变成「我觉得差不多了」。

揽月界的这个可复现性核查清单（reproducibility-checklist）想给「再核一遍」一个具体答案。它做成单文件 Web 原型，打开就能用，核心是 14 条可机械判定的检查项，逐项勾选与判定。

## 它明确不做的事

这个工具最值得讲的地方，恰恰是它在开头就写下的范围声明：

**只做机械核查，不评价创新性、不给录用建议、不生成审稿意见。**

这句话不是免责声明，是设计原则。它意味着清单里的每一条都必须是**能由机器判定**的问题——数值对不对、单位统一不统一、公式编号存不存在、引用编号越界没有。至于「这个方法新不新」「该不该录用」，那不属于它管。

清单里还专门留了一栏「需人工确认的信号」，而且写得很清楚：**单列，不替代评审。** 比如「本文首次实现了……」「显著优于……」这类强论断句，工具不会替你判定它是否成立，只提示「含强论断且无引用标记，是否需补引由人判断」。

这个边界感，是这篇文章想说的重点。

## 14 条检查项，分六个维度

清单把检查项分成六类：

- **C01 正文/表格/产物数值一致性**
- **C02 表格内部算术**
- **C03 单位与量纲**
- **C04 公式与符号**
- **C05 引用支撑（机械信号）**
- **C06 代码与产物可复现性**

从这六个名字就能看出来，全是机械可判定的类型。C01 到 C06 没有一条需要「理解这篇论文的贡献」，只需要「比对」。

## 一个真实的样例：它到底能抓出什么

清单的演示数据是一份投稿包（`sample_submission`），跑出来的结果很具体。我挑几个看看：

**数值冲突：同一个指标在不同来源不一致。** 比如 latency@ours，摘要、正文、表格、代码产物里出现了 38ms 和 42ms 两个值。工具把每个来源的出处都列了出来——`manuscript.md:L5`、`manuscript.md:L27`、`results/metrics.json:metrics[1]`、`tables/main_results.csv:L3:R3C3`——然后给出建议：核对原始实验记录，统一到同一份产物数值。

**表格合计行与分项不符。** samples 表里合计行写 48000，分项加起来是 50000。这是纯算术问题，不需要任何领域知识就能判定。

**百分数与比例混用。** 同一处写「复现率为 87%」，另一处表里写「0.87」——量纲差 100 倍。

**引用了不存在的公式编号。** 正文写「如式(3)所示」，但全文只解析到 2 个编号公式。

**引用编号越界。** 正文引用 `[7]`，但参考文献表最大编号是 6。

**未声明随机种子。** 源码里检索不到任何 seed 设置，含随机性的实验难以逐位复现。

**硬编码绝对路径。** `code/train.py:L4` 里写着 `DATA = "/Users/foo/private/imagenet"`，换个环境就跑不了。

**缺少依赖与环境声明。** 没有 requirements / environment.yml / Dockerfile。

**缺少可执行的运行说明。** 没有 README 或运行脚本，没写明产生论文结果的具体命令。

这些问题的共同点是：**它们都不需要「判断这篇论文好不好」，只需要「比对两份材料是否一致」。** 这正是「机械核查」能做的全部。

## 单文件，零依赖，零联网

和揽月界其他几个小工具一样，这个清单的形态是单文件 HTML，零依赖、零联网，浏览器打开即用。

这个选择不是技术偷懒，是场景需要。核查清单要的是一个随时能拿出来的东西——组会前、投稿前、交付前，打开就能勾。如果它需要装环境、配依赖，它就不会被用。

而且 README 里还写了一句：「清单条目内嵌在页面中，可直接编辑 index.html 调整为本团队标准。」也就是说，它不是把清单固化死，而是留了一个口子——你的团队有你们自己的标准，改一下就行。

## 我的判断与边界

我的判断是：**这个清单的价值不在「能查出所有问题」，而在「把『再核一遍』从一句空话，变成了 14 条能勾的项」。** 它不替你做判断，它只负责把那些本该一致却对不上的地方找出来。

边界也要说清楚：

第一，**它查不出逻辑错误**。数值一致、单位统一、引用不越界，这些是「形式」问题；方法对不对、结论成不成立，是「内容」问题。清单只碰前者。

第二，**它依赖输入质量**。演示数据是一份结构化的投稿包（manuscript、tables、results、code、references）。如果交付物本身格式混乱、没有可解析的结构，机械核查会大打折扣。

第三，**它不替代人工评审**。这一点它自己写得很清楚——强论断是否成立、创新性够不够，由人判断。

**它证明了：可复现性核查可以做到机械可判定、逐项可勾、结果可追溯。** 至于「用了它之后交付质量是否真的提高」，需要更多实际使用数据来回答——这一点我如实写出。

## 最后

科研和工程里，最贵的错误往往不是「做错了」，而是「没人发现它错了」。

一个只做机械核查的清单，听起来不聪明。但正因为它不聪明——不判断创新、不给意见、不替代评审——它才可靠。**它只回答一个问题：这些该一致的东西，一致了吗？**

---

*本文对应的 Labs 项目：[安全保证的账，一分不多一分不少](https://cycu.top/labs/05-perception-programming/) ｜ [全部项目索引](https://cycu.top/labs/)*

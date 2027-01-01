---
title: 防止「全绿」是假的：LAC 参考实现里的三道反兜底闸门
date: '2027-01-01'
description: >-
  自动化测试最危险的时刻，是它全绿的时候。因为全绿可能只说明「本机恰好装齐了工具」，而不是「代码真的没问题」。揽月界的一个 LAC 参考实现（lac-reference）里有三道专门防这件事的闸门：bare 环境降级矩阵、部分交付包的反兜底范围声明、语义守恒矩阵的六道不变量。本文拆解它们。
enTitle: 'Preventing a False Green: Three Anti-Fallback Gates in a LAC Reference Implementation'
enDescription: >-
  The most dangerous moment for automated tests is when they all pass. Because
  all-green may only mean "this machine happens to have all the tools installed",
  not "the code is really fine". A LAC reference implementation has three gates
  built to prevent this: the bare-environment degrade matrix, anti-fallback scope
  declarations for partial bundles, and six invariants in a semantic conservation
  matrix. This article unpacks them.
enKeywords: 'reference implementation, degrade matrix, invariant, audit, reproducibility, anti-fallback'
tags:
  - 参考实现
  - 降级矩阵
  - 不变量
  - 审计
  - 可复现
  - 反兜底
categories:
  - 多模态与创作
  - 治理安全与伦理
---

## 全绿可能是假的

![lac-reference-anti-false-green 流程示意](/images/chart-lac-reference-anti-false-green.svg)


自动化测试跑完一片绿，是很多人最放松的时刻。

但全绿有两种可能。一种是代码真的没问题；另一种是——**本机恰好装齐了所有工具，所以那些依赖外部工具的检查项根本没被执行到「降级」分支**。第二种情况下，全绿只是环境凑巧，不是代码正确。

揽月界的这个 LAC 参考实现（lac-reference）是《LAC — Layers as Code AI 原生图像编辑技术规格 v1.0》的可运行实现。它有一个特点：大量检查项依赖外部工具链（ghostscript、playwright、OpenCV、LibreOffice……），这些工具在别人机器上未必有。

所以它专门做了三道闸门，防止「全绿」是假的。这是这篇文章想讲的。

## 第一道：bare 环境降级矩阵

`npm run doctor` 是部署第一步，它检查 Node 版本、依赖锁、构建期资产、引擎指纹——其中最关键的一项：**源码指纹与交付包是否一致**。

但更值得说的是它带的两个参数：

- `doctor --json` 可以直接喂给部署脚本
- `doctor --simulate=bare` 模拟「只跑了 npm ci」的最小环境

第二个参数的用途很明确：**验证降级矩阵不撒谎。**

降级矩阵说的是：某个外部工具缺失时，对应能力会降级并留痕，不影响核心链路。这个声明对不对，不能靠读代码确认，得真的在 bare 环境里跑一遍，看它是不是如实报出了 `requiresExternal / withSmokeDegraded / withGracefulDegrade`。

CI 里还专门断言了这件事。README 写得很直白：**「否则『全绿』只是因为本机恰好装齐了工具。」**

这句话点破了自动化测试里一个普遍但很少被明说的漏洞。

## 第二道：部分交付包的反兜底范围声明

LAC 的构建支持 `--targets` 只出子集，也就是「部分交付包」。

问题随之而来：部分包的范围更小，证据自然更少。如果闸门不做区分，部分包会因为「证据不足」被误判为失败；反过来，如果放宽得太狠，全量包就可能借 `partial` 蒙混过关。

它的处理方式是把范围声明做成**显式且可校验**的：

- `build-summary.partial=true` 时，`evidenceLedger` 与 `specCoverage` 按 `manifest.targets` 自动收缩范围
- 范围声明必须与 `manifest.targets` 一致，且**小于 20 个目标**
- 加了两道反兜底闸门：`ledger-partial-scope-honest` 和 `spec-partial-scope-declared`

那个「小于 20 个目标」的硬阈值很关键——它让**全量包不能借 partial 蒙混**，同时**部分包也不会被误判为「证据不足」**。

而且放宽的只有「全包清单规模」这一项，盘上证据的真实性、通过率、哈希复算、合规不升级——**一律不放松**。

## 第三道：语义守恒矩阵的六道不变量

LAC 有一个「语义守恒矩阵」：8 条语义路径 × 10 个导出计划，逐格展开。

它的作用是拦截**静默降级**——某个导出目标悄悄丢掉了语义信息，但没人发现。

配套的是 6 道不变量闸门。其中一条设计思路很值得说：**节点型目标里每条路径恰好落在一个桶里**。也就是说，不存在「漏算」或「重复算」的中间状态——每个语义路径都必须有明确归属。

还有一个细节：不变量做成了**条件式**。README 里提到，某条检查在 `applicable=false` 时通过，但会如实标注「不适用」，而不是假装通过。

这个区别看起来小，实际上是两种态度：一种是「没检查，算通过」，另一种是「没检查，但我告诉你是没检查」。

## 数字摆在这里

这些闸门不是概念，有具体数字：

- `npm test`：15 套独立验收、**164 组断言**全部通过
- `demo:p0` 31/31、`demo:p2` 34/34、`demo:p5` 25/25、`demo` 55/55
- `serve:smoke` 14/14 项真实 HTTP 契约全过
- 语义守恒矩阵：10/10 闸门 + 变异 48/48
- 6 类变异 × 60 组，**零漏检**
- 6 对「交付字节 ↔ check 文件声明哈希」复算

还有一条很硬的要求：**连跑两轮，数字一致。**

## audit：独立通道复核

`npm run audit` 是另一条独立通道：它从盘上证据重建总账、与 demo 写出的 `evidence-ledger.json` **比对字节**。

这意味着：如果有人改了交付包里的证据文件，audit 会报不一致。README 给的处置也很明确——「交付包 `evidence-ledger` 与复核不一致 → 交付字节被改过，重跑 `npm run demo && npm run audit`」。

还有 `audit:source`、`landing:audit` 这类针对源码和落地页的审计，以及 CI 里的 `Landing page fact audit` 独立一步。

## 我的判断与边界

我的判断是：**这个参考实现真正的价值，不在「它实现了多少目标」，而在「它怎么证明自己没作弊」。**

25 类目标、8×10 语义矩阵、164 组断言——这些数字本身不稀奇。稀奇的是它围绕这些数字建了一套**防止数字自己骗自己**的机制：bare 环境验证降级矩阵、范围声明硬阈值、独立通道字节比对、条件式不变量的如实标注。

边界也要说清楚：

第一，**它验证的是「实现与规格一致」**，不是「这个设计好不好」。规格 v1.0 本身合不合理，不在它的射程内。

第二，**它依赖外部工具链**。ghostscript、playwright、OpenCV 这些不是核心依赖，但缺少时对应能力会降级——它诚实地留了痕，但那部分检查确实没跑。

第三，**「零漏检」是有限样本下的结论**。6 类变异 × 60 组是它自己设计的变异集，不代表能覆盖所有可能的静默降级。

**它证明了：降级矩阵可以不撒谎，部分包可以不被误判，语义守恒可以被六道不变量守住。** 至于「这套闸门能不能挡住所有类型的作弊」，需要更多真实故障来检验——这一点我如实写出。

## 最后

大多数工程团队追求的是「测试通过」。

这个项目追求的是另一个问题：**测试通过这件事本身，能不能被验证。**

这个问题听起来有点绕，但它恰恰是可信度的根。因为一个无法验证「自己没作弊」的测试系统，它的全绿只是一个概率，不是一份证据。

---

*本文对应的 Labs 项目：[图层即代码：一份语义图的可审计编译](https://cycu.top/labs/10-lac/) ｜ [全部项目索引](https://cycu.top/labs/)*

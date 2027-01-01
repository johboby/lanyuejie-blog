---
title: 一个不冒充认证的合规层：shadow 策略与「内嵌而非产品」
date: '2026-12-31'
description: >-
  给 AI 做「合规层」，最常见的诱惑是把它包装成一个「合规产品」——宣称符合某个标准、可送检。但揽月界的一个原型（compliance-layer-mvp）刻意反着来：它是内嵌能力、不是独立产品；默认 shadow 策略（未定稿能力只落记录、不进入对外承诺）；明确不宣称符合 2027 才全部定稿的欧盟 AI 法案配套技术标准。本文拆解这份「分寸感」背后的设计与它的边界。
enTitle: 'A Compliance Layer That Does Not Impersonate Certification: Shadow Strategy and "Embedded, Not a Product"'
enDescription: >-
  When building a compliance layer for AI, the common temptation is to package
  it as a "compliance product" that claims to meet a standard and be
  submittable. One prototype deliberately does the opposite: it is an embedded
  capability, not a standalone product; it defaults to a shadow strategy
  (unfinalized capabilities only log, not commit externally); and it explicitly
  does not claim to meet the EU AI Act supporting technical standards that
  finalize only in 2027.
enKeywords: 'compliance layer, shadow strategy, watermark, provenance, EU AI Act, embedded capability'
tags:
  - 合规层
  - shadow策略
  - 水印
  - 溯源
  - 欧盟AI法案
  - 内嵌能力
categories:
  - 治理安全与伦理
  - 智能体与工程
---

---

## 合规层最大的诱惑：把它包装成「合规产品」

![compliance-layer-shadow-strategy 流程示意](/images/chart-compliance-layer-shadow-strategy.svg)


给 AI 加一个「合规层」，是 2026 年很热门的事。

但这里面有一个常见的诱惑：**把合规层包装成一个「合规产品」**——宣称「符合 XX 标准」「可送检」「通过认证」。仿佛只要挂上「合规」两个字，产品就天然可信。

问题在于，很多「合规标准」**还没定稿**。最典型的是欧盟 AI 法案的配套技术标准——它预计 **2027 年才全部定稿**。在标准没定稿时宣称「符合标准」，等于**用一个不存在的标尺，丈量自己的产品**。

揽月界的一个原型（[compliance-layer-mvp](https://github.com/johboby/compliance-layer-mvp)），刻意反着来。它的 README 开头就写明：

> **这是内嵌能力验证原型，不是独立产品，也不是认证实现。** 不宣称符合任何预计 2027 年才全部定稿的欧盟 AI 法案配套技术标准，不产出可供送检的独立实体。

这句话，是整份设计的分寸所在。

---

## 三项能力：做「能力」，不做「认证」

这个合规层不是一个「认证产品」，是**三项内嵌能力**：

| 模块 | 它做什么 |
| --- | --- |
| `disclosure.py` | 人类可读声明 + 机器可读字段，**只陈述事实，不做法律判定** |
| `watermark.py` | 不可见零宽标记 + HMAC 签名，可嵌入、可校验、可检出篡改；**不承诺抗攻击鲁棒性** |
| `provenance.py` | 三步链式清单（输入摘要 → 生成 → 合规执行），逐条重算校验；**只存输入摘要不存原文** |

注意每个模块后面的那句「**只陈述事实，不做法律判定**」「**不承诺抗攻击鲁棒性**」「**只存输入摘要不存原文**」——这是三个刻意画下的边界。

**disclosure 不做法律判定**：它只陈述「这个内容是谁生成的、用了什么模型」，至于「这样是否合法」，那是法律判断，不是合规层该下结论的。

**watermark 不承诺抗攻击鲁棒性**：它提供零宽标记 + HMAC 签名，可检出篡改，但**不宣称「绝对防伪」**——因为真正的防伪需要更复杂的密码学，MVP 不夸大。

**provenance 只存摘要不存原文**：链式清单存的是输入摘要，不是原始内容——**既做到可校验，又不把敏感原文存进去。**

**这三点合起来，是「做能力而不越界」：** 每个模块都做了自己能做的，并且明确不越界去下自己做不了的结论。

---

## shadow 策略：未定稿的，只落记录，不进入对外承诺

第三个组件，也是这份设计最有智慧的部分，是 **policy 模块的 shadow 策略**。

它有三级政策节奏：`shadow` / `enforce` / `off`。

- **`off`**：关掉
- **`shadow`**（默认）：未定稿能力**只落记录，不进入对外承诺**
- **`enforce`**：强制执行

**默认是 `shadow`。** 这个选择是刻意的：因为欧盟 AI 法案配套标准 2027 才定稿，**现在很多能力「没定稿」**。在 `shadow` 模式下，这些能力只是**记录**——「我们试了、记录了」，但**不对外承诺**「我们符合标准」。

**关键：标准定稿时，改配置不改代码。** `shadow` → `enforce` 的切换，是配置层面的，不是重写代码。这体现了「**政策节奏 gating**」——合规层跟随法规节奏，法规定了，它才生效。

**shadow 策略是「不冒充」的技术实现。** 它让「未定稿」的状态显式化：不是假装没有，也不是假装已合规，而是**明明白白地记录「我在 shadow 模式，还没正式承诺」**。

---

## 内嵌而非独立：不给客户再加一层认证壁垒

最后一个设计，是「**内嵌而非产品**」。

它的接入方式很特别：**主链路改动仅 1 个调用点。** 密钥、策略模式、责任主体全部由**主产品注入**，模块**不自建账号、密钥、日志与存储**。审计回流主产品既有体系。

这个设计的动机很朴素：**避免给机械与工业企业再加一层认证壁垒。** 如果合规层是一个独立产品，客户就要再面对一套账号、日志、存储、认证——等于给已经很重的工业客户再添负担。而内嵌方式，让合规能力**无缝融入主产品**，不增加额外体系。

**它甚至明确写「若平台侧原生覆盖三项能力，本模块直接下线，不留独立资产」。** 这是很干脆的分寸——**合规能力不该成为「占位的资产」，该消失时就消失。**

---

## 它解决了什么，又付出什么

### 解决的

- **不冒充认证**：明确不宣称符合未定稿标准。
- **能力有边界**：disclosure 不做法律判定、watermark 不承诺防伪、provenance 只存摘要。
- **政策可跟随**：shadow/enforce/off 三级，标准定稿改配置不改代码。
- **不增加壁垒**：内嵌，主链路改动 1 个调用点，审计回流既有体系。

### 付出的

- **不独立商业化**：明确不做独立 SaaS、账号体系、认证判定、法规映射。
- **能力有限**：watermark 是 pending_2027（依赖 2027 定稿标准），provenance 是 partial（注册数据库仍在搭建）。
- **依赖主产品**：它嵌入主产品，主产品不做，它就无处安放。

---

## 我的判断与它的边界

我的判断是：**合规工具的分寸感，比合规能力本身更稀缺。** 在「AI 合规」成为营销热词的年代，能说清「我做到什么、没做到什么、什么还没定稿」的合规层，比宣称「我合规」的更可信。这个原型把「不冒充」做成了架构——shadow 策略、能力边界、内嵌而非产品。

但这个判断有一个明确的边界：**它「明确不做」很多事。** 不做独立 SaaS、不做合规认证判定、不做法规条文映射、不做注册数据库对接、不做跨厂商水印互认、不做第三方存证。**它是「内嵌能力验证」，不是「完整合规解决方案」**——它证明了「合规能力可以内嵌、可以有边界、可以 shadow」，但**没有证明它能满足完整的合规审计要求**。

还有一点我**尚不能证明**：它的三项能力里，**watermark 是 pending_2027、provenance 是 partial**——都不是「已完成、可对外」的状态。**它证明了「设计上可以做」，但没证明「标准定稿后能真正落地」**——因为这依赖 2027 年的外部标准，不是这个原型能控制的。这个边界我如实写出。

---

## 最后：合规层最该有的，是「不说大话」

回到开头那个诱惑——把合规层包装成合规产品。

compliance-layer 的答案很朴素：**做能力，不做认证；默认 shadow，不进入对外承诺；内嵌，不给客户加壁垒。** 它不宣称「我合规」，只宣称「我在记录、我还没定稿、我该下线就下线」。

**它证明了合规工具最难得的品质，不是能力，是分寸。** 在一个「挂个合规标签就能卖」的年代，敢于说「我还没资格说合规」的工具，反而更值得信。

*（本文技术细节基于 [compliance-layer-mvp 仓库](https://github.com/johboby/compliance-layer-mvp) 公开 README 与详细文档，可点击追溯。）*

---

*本文对应的 Labs 项目：[安全保证的账，一分不多一分不少](https://cycu.top/labs/05-perception-programming/) ｜ [全部项目索引](https://cycu.top/labs/)*

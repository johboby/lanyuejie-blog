---
title: 'AI"决策模型"浪潮：判断与生成正在拆家'
date: '2026-12-19'
description: >-
  2026年12月15-16日，Google Gemini Decision 2、NVIDIA Nemotron 3.5 Decision 8B、Perplexity Guardian 1 Decider密集发布。决策模型输出"每个选项的概率"而非自然语言，输出零收费，单次可并行上千道题。Agent架构正把"判断"从"生成"里剥离出来。
tags:
  - 决策模型
  - Gemini
  - NVIDIA
  - OpenAI
  - AI
  - 大模型
  - 智能体
categories:
  - 科技前沿
  - AI深度
---
<p class="reading-time">⏱️ 阅读时间：约 14 分钟</p>

<div class="toc">

## 📑 目录

- [先说结论](#先说结论)
- [一、什么是决策模型](#一、什么是决策模型)
- [二、48小时的三个信号](#二、48小时的三个信号)
  - [2.1 Gemini Decision 2：云端全模态天花板](#_2-1-gemini-decision-2云端全模态天花板)
  - [2.2 Nemotron 3.5 Decision 8B：开源的18毫秒](#_2-2-nemotron-35-decision-8b开源的18毫秒)
  - [2.3 Perplexity Guardian 1 Decider：安全垂直](#_2-3-perplexity-guardian-1-decider安全垂直)
- [三、为什么是"输出零收费"](#三、为什么是输出零收费)
- [四、四大阵营全景](#四、四大阵营全景)
- [五、这对Agent架构意味着什么](#五、这对agent架构意味着什么)
- [六、普通开发者怎么用](#六、普通开发者怎么用)
</div>

## 先说结论

2026年12月15日到16日，AI工程界在48小时内连爆三股指向同一底层的信号：**Google发布Gemini Decision 2**、**NVIDIA开源Nemotron 3.5 Decision 8B**、**Perplexity推出Guardian 1 Decider**。它们都指向同一个转向——把昂贵缓慢、逐字生成的生成式大模型，从**分类、路由、风控打分、内容审核、事实核查**这些高频苦差事里剥离出来。这类模型不输出自然语言，而是**对每个选项输出一个概率**；因为`output_tokens`永远为0，各家干脆把输出定价压成**$0**。一句话：Agent架构开始把「判断」和「生成」拆家。

## 一、什么是决策模型

决策模型的定义是：**接收一个状态、一个带类型的提问、一组有限选项，为每个选项输出一个概率，而不是输出一段自然语言**。概念范围覆盖情感分析、自然语言推理、意图检测、实体匹配、内容审核、事实核查和评分等判断任务——这些任务可用同一套输入协议，不需要为每种任务单独建一套模型结构。

同一段长文本需要执行多项判断时，多个Question可以放进同一次前向传播，模型只需处理一份共享上下文。

**发展历程**：2026年9月，TypeSafe AI发布决策模型Jev，提出「System One Models（系统一模型）」概念，此后开源社区陆续出现类似模型；10月微软发布Microsoft-Decision-1，评测基准DecisionPivot发布1.1版；11月Perplexity发布Decider v1.3，重新设计Attention使同一份上下文可同时交给多个问题，并新增Locate能力（根据字段描述直接定位原文跨度）。11月至12月节奏进一步加快：亚马逊Strands Agents团队开源5款Strands Decider v2；近屿智能开源猫渴Meta-core；12月Cloudflare发布Clef 2、谷歌发布Gemini Decision 2、英伟达发布Nemotron 3.5 Decision；上海交大与复旦的Valen团队开源4B级Valen-CUA-Preview。

## 二、48小时的三个信号

### 2.1 Gemini Decision 2：云端全模态天花板

Google DeepMind于12月15-16日发布Gemini Decision 2，接替Gemini Decision 1，价格同为**输入$0.10/百万token、输出$0**。

- **全模态**：原生支持文本、图像、音频、视频与PDF（单请求最多256K文本）；Video-MME拿下**84.0%**，而几家垂直竞品在视频项上全线不支持
- **规模**：单次调用最多**1,000道**是/否、多选题（≤255选项）或量表题
- **延迟**：端到端**120–170毫秒**，可1秒扫完100份PDF合同、直听客服电话免ASR转写
- **跑分**：Artificial Analysis Decision Index**79分**（并列第一，较Decision 1暴涨13分）
- **细节**：服务端**强制对选项键名按字典序排序**，根除了传统大模型偏爱"第一个选项"的位置偏置；无缓存、无批量、无函数调用；派生的媒体token可缓存24小时，已处理的媒体副本保留28天（预览）

### 2.2 Nemotron 3.5 Decision 8B：开源的18毫秒

NVIDIA于12月15日开源Nemotron 3.5 Decision 8B，**8.49B参数**的文本+JSON决策模型，**131,072 token**上下文，以**OpenMDW 1.1**许可（可商用）发布在Hugging Face与API Catalog。

- 双模式：快速模式（状态只读一次）与精确模式
- 中位**约18毫秒/次决策**（单张RTX Pro 6000），AA Decision Index 66
- 支持自有数据后训练；通常与AI智能体搭配使用
- 早期用户：CrowdStrike、Docusign、Factory、Harvey、Plurai、SAP、ServiceNow、Thoughtworks、WRITER
- 格式：NVFP4与BF16，登录HF、NIM、SageMaker、Google Cloud、Microsoft Foundry、OpenRouter；**Ollama v0.40.23首日支持**本机与Apple Silicon MLX

### 2.3 Perplexity Guardian 1 Decider：安全垂直

Perplexity于12月15日将Guardian 1 Decider加入Decisions API，一个面向**网络安全**的决策模型：检查日志、AI智能体会话与不可信内容，对照以提问形式写成的策略做判断，**$0.02/百万输入token**。

## 三、为什么是"输出零收费"

决策模型有一个天然特性：`output_tokens`永远为0。这让各家索性把输出定价压成$0，一举三得：

1. **杜绝推理模型动辄失控的"思考Token账单"**——判断类任务再也不怕模型"雷霆大思考"
2. **共享输入只付一次钱**：同一份256K合同、长视频或聊天记录可并行挂上几十到上千道评估题，庞大的共享输入只计费一次
3. **成本低到近乎免费**：审一份50页PDF合同的40条合规条款，单次成本甚至只要约2分钱人民币

作为对比：OpenAI在DevDay推出基于GPT-6 Luna的Decisions API，单次可并行评估最多**400题**、延迟约**150毫秒**（比文本版快约10倍），自带Prompt Caching与Private Link，主打重度OpenAI企业用户的平滑接入。

## 四、四大阵营全景

梳理2026年9月至12月16日的全部主流发布，决策模型已清晰分化为四大阵营，彼此不是简单的"谁碾压谁"，而是按模态、延迟、隐私和部署形态各自卡位：

- **第一阵营：云端全模态与大厂生态旗舰（Google / OpenAI）**——Gemini Decision 2（综合与多模态天花板）、OpenAI Decisions API
- **第二阵营：开源可私有化部署（NVIDIA / Cloudflare）**——Nemotron 3.5 Decision 8B（18ms、可商用）、Cloudflare Clef 2（Qwen4-35B-A3B的MoE，$0.24/M，最多32图，Apache 2.0，零数据保留）
- **第三阵营：企业垂直（Perplexity / Amazon）**——Perplexity Guardian 1 Decider（安全）、亚马逊Strands Decider v2
- **第四阵营：端侧/轻量**——Valen-CUA-Preview（4B）、Loyal 6GB（Apache 2.0，约1.7-bit三值量化把27B稠密Qwen塞进6.16GB GGUF，8GB显卡可跑）

其他近期发布：TypeSafe AI Jev 1.16（首个有保底寿命的决策模型，可用至2028年12月16日，$0.021/M至2026年底后$0.042，输出免费）；Nace.AI Drex Max v2（26.2万输入token，$0.04/M）；Liquid AI d1.3（$0.02/M，读文本/图像/音频）。

## 五、这对Agent架构意味着什么

核心变化是**「决策层+生成层」解耦**。过去一个Agent判断"这封邮件该不该回"要调用一次昂贵的生成式大模型；现在可以让一个**18毫秒、几乎零成本**的决策模型先做分类/路由/打分，只有真正需要生成内容时才调用生成模型。

- **降本**：把高频判断从"每字计费"的生成模型里剥离，成本可下降一两个数量级
- **提速**：决策模型单次毫秒级延迟，适合在线分类、路由、风控
- **可控**：输出是概率而非自由文本，便于做阈值控制、可审计、可解释
- **去偏置**：Gemini Decision 2服务端按字典序排序选项键名，消除位置偏置

风险也真实存在：confidence scores未校准（Nemotron模型卡明确标注）、部分决策模型仍需人工质检。判断和生成拆家是趋势，但**不是所有判断都该交给决策模型**——开放式、需要推理链的判断仍应留给生成模型。

## 六、普通开发者怎么用

- 想快速上手：OpenRouter上调用Nemotron 3.5 Decision 8B（NVFP4/BF16），或本地用Ollama v0.40.23拉取，Apple Silicon用MLX
- 要做全模态大规模判断：Gemini Decision 2（AI Studio / Gemini for business预览），单次上千题、$0.10/M
- 要在安全场景做策略核对：Perplexity Guardian 1 Decider
- 要私有化部署且可商用：Nemotron（OpenMDW 1.1）或Cloudflare Clef 2（Apache 2.0，零数据保留）
- 提醒：先明确"这个判断是否真的不需要生成式推理"，再决定是否拆家

---

**参考资料**：The AI Rankings Changelog、AI Briefing模型发布追踪、x-techcon《谷歌英伟达扎堆发Decision模型》、DigIntoAI《AI推理新分水岭》、百度百科"决策模型"词条。

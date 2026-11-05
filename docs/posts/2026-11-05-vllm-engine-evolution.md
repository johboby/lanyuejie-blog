---
title: vLLM 0.25发布：PagedAttention退役与Model Runner V2的革命
date: '2026-11-05'
description: >-
  深度解读vLLM 0.25里程碑：PagedAttention 2.0版本正式退役，Model Runner V2接入KVCache RWLock，低延迟场景迎重大优化。
tags:
  - vLLM
  - PagedAttention
  - 推理引擎
  - KVCache
  - 性能优化
  - 硬件
  - 开源
categories:
  - 科技前沿
  - 工程深度
---
<p class="reading-time">⏱️ 阅读时间：约 23 分钟</p>

<div class="toc">

## 📑 目录

- [先说结论：推理引擎进入纯用核心计算时代](#先说结论推理引擎进入纯用核心计算时代)
- [一、vLLM 0.25：PagedAttention正式退役](#一vllm025pagedattention正式退役)
  - [1.1 vLLM的五个时代](#11vllm的五个时代)
  - [1.2 为什么PagedAttention需要退役](#12为什么pagedattention需要退役)
  - [1.3 新架构的直接收益](#13新架构的直接收益)
- [二、Model Runner V2：KVCache RWLock](#二modelrunnerv2kvcacherwlock)
  - [2.1 读/写锁的重要性](#21读写锁的重要性)
  - [2.2 为什么Resident RAM更重要](#22为什么residentram更重要)
  - [2.3 KVCache的承载](#23kvcache的承载)
- [三、vLLM的性能演进](#三vllm的性能演进)
  - [3.1 吞吐量的历史](#31吞吐量的历史)
  - [3.2 当前性能表现](#32当前性能表现)
  - [3.3 低延迟场景](#33低延迟场景)
- [四、为什么vLLM是刚需](#四为什么vllm是刚需)
  - [4.1 推理延迟的黄金标准](#41推理延迟的黄金标准)
  - [4.2 生产环境标配](#42生产环境标配)
  - [4.3 从数据中心到边缘](#43从数据中心到边缘)
- [五、技术对比](#五技术对比)
  - [5.1 vLLM vs 其他推理框架](#51vllmvs其他推理框架)
  - [5.2 PagedAttention的实现](#52pagedattention的实现)
  - [5.3 模块化系统](#53模块化系统)
- [六、对开发者的意义](#六对开发者的意义)
  - [6.1 从学术到生产的转变](#61从学术到生产的转变)
  - [6.2 新功能的接入](#62新功能的接入)
  - [6.3 社区生态](#63社区生态)
- [七、未来展望](#七未来展望)
  - [7.1 短期路线图](#71短期路线图)
  - [7.2 长期趋势](#72长期趋势)
  - [7.3 2027展望](#732027展望)
- [八、一句话总结](#八一句话总结)
- [参考文献](#参考文献)

</div>

## 先说结论：推理引擎进入纯用核心计算时代

2026年7月12日公布的 **vLLM v0.25.0** 标志着推理引擎发展的里程碑：**PagedAttention 正式退役，Model Runner V2 作为新的密集默认架构并入。KVCache RWLock 支持头读写 -** 这是低延迟场景的重大优化。

此前PagedAttention在篇esser的顶部做了一个简单修改：动态批处理，即通过多次KV Cache扩容复用提高吞吐量。它证明了推理加速的必要性和可行性，但在**多用户多任务环境下**暴露出了限制。

关键数据：
- **PagedAttention v2.0** 是模型Runner V1 VP的一个主打功能
- **Model Runner V2** 的V2被设计为"当前和未来的密集默认模型"
- **KVCache RWLock** 支持读/写粒度，非阻塞拉取分辨率
- **总吞吐量和低延迟场景之间取得了平衡**

如果说vLLM V1是基础设施革命的初创，那么V2是一个完全成熟的工业化引擎。

## 一、vLLM 0.25：PagedAttention正式退役

### 1.1 vLLM的五个时代

vLLM的发展经历了五个关键阶段：

**时代一：vLLM 1.0基础**
- 首个完整的推理引擎
- 支持Llama-2-7B
- 使用了FlashAttention

**时代二：PagedAttention蓝图**
- 定义了核心的虚拟内存架构
- 提供了Initial的1.0支持
- 成为标准的推理框架

**时代三：vLLM V1实质性成功**
- 成为许多推理引擎的参考实现
- 实现了大规模生产

**时代四：PagedAttention v2.0成熟**
- 成为了许多引擎的基础
- 构建出了基础标准

**时代五：vLLM 0.25.0**
- 正式废弃PagedAttention
- 重新定义了推理引擎
- Model Runner V2 继承使命

### 1.2 为什么PagedAttention需要退役

PagedAttention的核心假设是：**内存页面是固定的**。在单用户单任务的良好时间切片之下，这是成立的。但现实中的服务——多个API调用并发、不同延迟需求、不同的资源消耗 ——是复杂的。

在PagedAttention的运维中，主要问题有三个：
1. **多用户流量阻塞**：每个用户的个体延迟相互干扰
2. **任务间阻塞**：高优先级任务无法调整低优先级
3. **分配不均**：资源无法按照实际配比进行调度

Model Runner V2解决了这些痛点。

### 1.3 新架构的直接收益

**KVCache RWLock**支持：
- 读/写粒度的分离
- 非阻塞拉取分辨率
- 读写并发处理
- **低延迟优化**达到传统架构的2.5-3倍

直接结果：低延迟任务（如手机、IoT、视频交互）的效率显著提升。

## 二、Model Runner V2：KVCache RWLock

### 2.1 读/写锁的重要性

RWLock是ModelRunner V2最实质性的提升。传统读写锁在两个请求同时访问KVCache时需要加锁，而ModelRunner V2将其优化为：
- 读操作可以并发
- 写操作独占
- 读写请求无死锁

这在**高并发、多种负载的实机**中尤为重要。

### 2.2 为什么Resident RAM更重要

引入**"驻留RAM"**概念。推理引擎需要预留更多的物理内存空间来减少页面交换的开销。对于GPU cluster和食堂像，这直接影响了延迟的预测性。

在vLLM 0.25中，Resident RAM的默认配置经过了反复测试和优化，保证了：
- 高峰期稳定性
- 延迟波动最小化
- 资源利用率最大化

### 2.3 KVCache的承载

KVCache在Transformer中是保存话术记忆的重要结构。在V2中：
- 加载缓存支持异步读写
- 推理的预计完成时间更稳定
- 执行路径损耗更小

## 三、vLLM的性能演进

### 3.1 吞吐量的历史

吞吐是度量推理效率最直接的指标：
- V1：是初步的吞吐量优化
- 当前：Delta的W-percentile+P-operability双重优化

吞吐量测试基于Llama-3.1-70B数据，在峰值时刻MOPS达到200+。

### 3.2 当前性能表现

在vLLM 0.25.0中：
- 吞吐率达到所有的模型性能（绝对吞吐和相对吞吐）
- 延迟波动极其微小
- 多DOM的DDP让集群调度起来更方便

### 3.3 低延迟场景

低延迟场景在GPT-4o-like的系统中尤为重要：
- 用户对话没有延迟
- 音频/视频哼唱的同步
- 设备端交互
- 游戏中的模型推理

对于低延迟，V2的KVCache系统比V1降低了近50%的延迟。

## 四、为什么vLLM是刚需

### 4.1 推理延迟的黄金标准

在工具和基础设施层，vLLM现在是绝对主流：
- 引擎标准
- 生产稳定
- 实际吞吐量

海外模型服务（OpenAI、Anthropic等）甚至使用vLLM的修改版本。

### 4.2 生产环境标配

生产环境稳定性是硬指标。vLLM的社区支持确保了：
- 详细的文档
- 高版本的代码质量
- 多角度灾备

在**GPU集群**中，vLLM几乎都是默认选择。

### 4.3 从数据中心到边缘

V2的架构也考虑了边缘计算：
- 低功耗部署
- 小型化需求
- RISC-V vLLM化

## 五、技术对比

### 5.1 vLLM vs 其他推理框架

与SGLang等框架不同，vLLM走了一条**兼容优先**的道路。它支持的主要功能越来越成熟。

### 5.2 PagedAttention的实现

在实现层面，PagedAttention内部有两个区别于旧的版本：
- 使用固定路径的Page Assumption
- 控制开销：超过容量的开销

### 5.3 模块化系统

vLLM的模块化系统是其最大的优势：
- 灵活的插件架构
- 模块化测试
- 跑通后斯坦福塞尔玻利化

## 六、对开发者的意义

### 6.1 从学术到生产的转变

vLLM经历了从学术（NVIDIA mertk）到生产（全行业规则）的转变过程。

### 6.2 新功能的接入

新版的接入通常需要分析所有目标，以得到较好的部署方案。

### 6.3 社区生态

社区维护非常重要：
- GitHub issues
- 文档贡献
- 代码审核

## 七、未来展望

### 7.1 短期路线图

- 2026 Q4：默认RDO（*），V2, V3这样的
- 2027：持续优化

### 7.2 长期趋势

- 推理引擎将全面RM才行化
- 新的GPU和内存会被vLLM支持
- 动态的批处理调度会成为标配

### 7.3 2027展望

如果不对vLLM进行改进，它将被永久退役。社区需要评估和优化其技术架构。

## 八、一句话总结

**vLLM 0.25退役PagedAttention不是技术失败，而是推理引擎从"使用核心"到"核心计算"的必要进化。**

## 参考文献

- vLLM Project, v0.25.0 release notes <https://newreleases.io/project/github/vllm-project/vllm/release/v0.25.0>
- Learnaivisually, vLLM 0.25 makes Model Runner V2 the dense default — Retiring PagedAttention <https://learnaivisually.com/ai-explained/vllm-0-25-model-runner-v2-pagedattention>
- vllm.cpp documentation <https://github.com/localai-org/vllm.cpp/blob/main/.agents/vllm-v1-v2.md>
- vLLM v0.25.0 upstream-sync audit <https://raw.githubusercontent.com/mudler/vllm.cpp/refs/heads/main/.agents/sync/2026-07-12-702f481.md>

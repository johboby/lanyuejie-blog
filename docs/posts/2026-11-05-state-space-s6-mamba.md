---
title: 2026态空间模型S6崛起：RNN复苏还是CNN的终结
date: '2026-11-05'
description: >-
  深度解读State Space Models S6/SSM：RNN在海量的历史记录上的线性记忆、parallel algorithm、Selecive Scan机制、Mamba对比、Long Context挑战。
tags:
  - S6
  - State Space
  - Mamba
  - RNN
  - 序列模型
  - 深度
  - 训练
  - 解码
categories:
  - 科技前沿
  - 模型研究
---
<p class="reading-time">⏱️ 阅读时间：约 26 分钟</p>


- [先说结论：RNN要杀回来了](#先说结论rnn要杀回来了)
- [一、S6的架构](#一s6的架构)
- [二、Selective Scan](#二selectivescan)
- [三、与Mamba的对比](#三与mamba的对比)
- [四、Long Context挑战](#四longcontext挑战)
- [五、HK-BERT与小CLR](#五hkbert与小clr)
- [六、多模态与未来的S6](#六多模态与未来的s6)
- [七、优化挑战](#七优化挑战)
- [八、一句话总结](#八一句话总结)
- [参考文献](#参考文献)


## 先说结论：RNN要杀回来了

State Space Models (SSM)在2026年迎来了新的春天。S6（State Space Sequence) 是一个可以线性扩展的序列模型。

关键数据：
- S6使用**Diagonal SSM**实现高效
- **Selective Scan** 机制在大规模训练时提升效果
- **Mamba** 是SSM的现代化演进
- SSM解决了RNN的长程依赖问题

## 一、S6的架构

S6（State Space Sequence) 是SSM的一种。它通过状态方程实现序列建模。

### 1.1 线性复杂度

S6在提取特征时使用线性复杂度。这与CNN的局部性和Attention的二次复杂度形成对比。

### 1.2 长期依赖

S6通过状态机制捕获长期依赖。这与RNN的隐含状态类似，但计算更高效。

## 二、Selective Scan

### 2.1 扫描机制

Selective Scan是S6的核心。它通过选择性地扫描序列来提升效率。

### 2.2 自适应机制

模型可以自动调整扫描范围，对关键内容进行关注。

## 三、与Mamba的对比

### 3.1 基础架构

Mamba是SSM的现代化版本。S6是Mamba的一种实现。

### 3.2 适用场景

不同的Mamba变体适用于不同的场景。S6更偏向文本，Mamba更偏向视觉。

## 四、Long Context挑战

### 4.1 核心限制

长序列下，传统模型面临性能瓶颈。SSM通过线性扩展解决了这一问题。

### 4.2 计算效率

在长上下文场景下，SSM的计算效率优于Transformer。

## 五、HK-BERT与小CLR

### 5.1 微调模型

HK-BERT是一种缩小版的BERT模型。小CLR是轻量级微调方法。

### 5.2 训练效率

小模型训练效率更高，且仍然保持较好的性能。

## 六、多模态与未来的S6

### 6.1 音频处理

S6在音频处理上也在尝试。音频信号可以用SSM建模。

### 6.2 视觉任务

视觉序列也可以用SSM处理。这在边缘设备上尤为有用。

## 七、优化挑战

### 7.1 训练优化

训练过程中的优化仍然是一个挑战。需要更好的算法。

### 7.2 应用挑战

在实际应用中，SSM的调优需要更多的工作。

## 八、一句话总结

**SSM/S6的崛起标志着序列模型从Attention到线性扩展的范式转移。**

## 参考文献

- arXiv, From Quadratic Attention to Selective Recurrent Memory <https://zenodo.org/records/22662597>
- arXiv, Linear Attention Architectures <https://arxiv-org.ezproxy.obspm.fr/html/2607.07953v1>

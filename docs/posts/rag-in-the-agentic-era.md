---
title: "RAG 的生命周期：从索引到编排"
description: "RAG 不是单一组件，而是一条生命周期：离线索引、预检索、检索、后检索到编排，其中离线索引与编排被提升为一等组件，agentic workflow 成为 RAG 自身的范式。"
subtitle: "Retrieval-Augmented Generation in the Agentic Era: Tradition, Present, and Prospect"
author: "Chenming Tang et al."
date: "2026-12-01"
reading_time: "约10分钟"
tags: ["RAG", "Agentic", "检索增强生成", "生命周期"]
categories: [研究, AI深度]
---

> **一句话概括**：RAG 不是单一组件，而是一条生命周期（离线索引 → 预检索 → 检索 → 后检索 → 编排）；其中离线索引和编排被提升为一等组件，agentic workflow 成为 RAG 自身的范式。

---

## 1. RAG 的原始定义

RAG 将冻结的语言模型与外部、可更新的知识耦合，使生成以检索到的证据为依据，而不是仅依赖参数化记忆。

## 2. 生命周期五阶段

Tang 等将 RAG 在单一生命周期轴上展开，覆盖离线索引、预检索、检索、后检索，以及对这些阶段的编排：

1. **离线索引**：知识被预先组织成可检索的结构。
2. **预检索**：在检索前做筛选与路由。
3. **检索**：从外部知识中取证据。
4. **后检索**：对检索结果做处理与改写。
5. **编排**：驱动整条管道。

## 3. 索引与编排一等

在这条轴线上，离线索引和编排被提升为一等组件，不再是被动的中转步骤。

## 4. 分析

第一，如果只看"检索"这一步，会漏掉 RAG 的工程本质：知识何时进入索引、何时被路由、检索后如何被利用，这些都在生命周期的各阶段里。

第二，agentic workflow 被视为 RAG 自身的范式，意味着 RAG 的编排不再只是外部的调用，而是 agent 执行的一部分。因此 RAG 的评估、应用与开放问题都要回到生命周期的阶段来思考。

## 5. 相关论文

- Tang, C. et al. Retrieval-Augmented Generation in the Agentic Era. arXiv:2611.30181 (2026)

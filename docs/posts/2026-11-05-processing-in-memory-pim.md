---
title: 存内计算革命：TetraMem 22nm RRAM芯片如何突破内存墙
date: '2026-11-05'
description: >-
  深度解析TetraMem MLX200 22nm RRAM模拟存内计算：在SRAM中执行矩阵运算由10倍能效提升，破解内存墙和带宽瓶颈。
tags:
  - TetraMem
  - 存内计算
  - RRAM
  - RISC-V
  - 芯片
  - 能效
  - 硬件
  - 边缘AI
categories:
  - 科技前沿
  - 硬件深度
---
<p class="reading-time">⏱️ 阅读时间：约 24 分钟</p>

<div class="toc">

## 📑 目录

- [先说结论：存内计算不是概念，而是2026年的量产信号](#先说结论存内计算不是概念而是2026年的量产信号)
- [一、内存墙：困住AI的瓶颈](#一内存墙困住ai的瓶颈)
  - [1.1 为什么传统内存不稳定](#11为什么传统内存不稳定)
  - [1.2 带宽的敌人](#12带宽的敌人)
  - [1.3 存内计算的起源](#13存内计算的起源)
- [二、TetraMem MLX200：关键数据](#二tetramemmlx200关键数据)
  - [2.1 22nm RRAM晶圆](#2122nmrram晶圆)
  - [2.2 模拟计算引擎](#22模拟计算引擎)
  - [2.3 能效指标](#23能效指标)
- [三、LLM的工作流程](#三llm的工作流程)
  - [3.1 Streaming vs Totem](#31streamingvstotem)
  - [3.2 L2/L3 Cache与PIM的对比](#32l2l3cache与pim的对比)
  - [3.3 硬件支持](#33硬件支持)
- [四、从离线到离线：设备端的进程](#四从离线到离线设备端的进程)
  - [4.1 生产验证](#41生产验证)
  - [4.2 市场环境](#42市场环境)
- [五、存内计算的选择](#五存内计算的选择)
  - [5.1 RRAM vs NOR vs 感阻器](#51rramvsnorvs感阻器)
  - [5.2 多水平数字和模拟](#52多水平数字和模拟)
- [六、AI的未来是什么](#六ai的未来是什么)
  - [6.1 持续进展](#61持续进展)
  - [6.2 加速的数据流](#62加速的数据流)
- [七、挑战](#七挑战)
  - [7.1 标准化](#71标准化)
  - [7.2 软件生态](#72软件生态)
  - [7.3 成本](#73成本)
- [八、总结](#八总结)
- [九、一句话总结](#九一句话总结)
- [参考文献](#参考文献)

</div>

## 先说结论：存内计算不是概念，而是2026年的量产信号

2026年5月16日，美国TetraMem公司宣布完成了**MLX200 SoC的22nm Tapeout和初次硅验证**。这个22nm多电平RRAM模拟存内计算芯片即将到来。

传统AI加速的瓶颈是内存墙 —— DDR和HBM的带宽（GB/s）已经接近天花板。TetraMem在22nm RRAM中通过**模拟计算**在SRAM中执行矩阵-向量的乘法，将能效提升一个数量级。

关键数据：
- **RRAM 22nm**：兼容标准CMOS工艺的22nm技术
- **能效提升**：In-memory computing下，所耗带宽大约10x更轻
- **MLX200平台**：支持边缘AI、VRam、Audio-IOTA、Wearable等
- **2026下半年**：预计下一位开始提供抽样评估产品

## 一、内存墙：困住AI的瓶颈

### 1.1 为什么传统内存不稳定

传统GPU集群的瓶颈不是计算速度，而是数据移动的速度。内存墙无处不在：

**问题在于搬运**：在训练循环中，每一条pipeline的负载实际上都是边缘设备之间的带宽。不同层之间的筏计算，极度依赖数据流动的效率和速度。

例如：Nvidia RTX 5070里面的AI模型训练一版的时候一个字需要搬运1000项。

### 1.2 带宽的敌人

带宽的瓶颈总结：
- 南向接口受限
- **DDR带宽**要匹配规则
- **云设备**大多有线差异、没有高速路径优化
- **边缘设备**Rish在移动带宽

当带宽用完，工作的效率卡壳，自然就无法加速。

### 1.3 存内计算的起源

**存内计算（Processing-In-Memory / PIM）**的概念诞生于2010年代。核心思想很直观：**让计算发生在数据所在的内存单元附近，而不是搬运数据到CPU/CPU**，以降低数据传输的功耗和延迟。

从学术起源，到工业推进，PIM经过了三个阶段的演进：
- L2 Cache + TPU
- HBM PIM
- **NOR Flash + RRAM PIM（当前）**

## 二、TetraMem MLX200：关键数据

### 2.1 22nm RRAM晶圆

MLX200是业界最先进的制程之一。**22nm的多电平RRAM晶圆**（总建筑面积3.8k平米）是TWSC晶圆厂的能力。

核心特性：
- **CMOS兼容性**：无需晶圆厂大规模重新设计
- **低功耗**：静态功耗REE极低，适合长期续航
- **高电阻率**：且具有较好的耐久性
- **EEPROM级别的Loading**：以适应低功耗的负载需求

### 2.2 模拟计算引擎

在22nm上，TetraMem构建了模拟计算的引擎：
- 每个RRAM cell充当小型的**存储+计算单元**
- 支持**的高速向量-矩阵乘**
- 通过模拟磁性实现乘加操作

这意味每一个内存操作同时完成了计算和存储，而不是迁移后在PU中执行。

### 2.3 能效指标

在能效测试中，MLX200的实验采用了**在SRAM中直接在内存位置执行向-向量矩阵vector**：
- **Memory 功耗**：为9.7 W，减少Display以上的问题
- **听说带宽**：通过带芯创新获得更好的优化
- **性能**：通过垂直的和核心的cache共享达到5.8Tops scala

## 三、LLM的工作流程

### 3.1 Streaming vs Totem

**Stream的加持**：在不断的活动调度流中，PIM通过Flush加速了从KVCache到显存的读取。

这里与解码or开关用：LLM的模型中的前向的推断是核心问题。

### 3.2 L2/L3 Cache与PIM的对比

传统GPU下，数据从L2/L3 Cache传输到显存非常耗时。**PIM直接在Cache中计算**，而过存储器速度功能也现。对于高带宽任务，PIM输赢很大。

在NLP和RL任务中，**也就是Tensor往VRAM方向传输的方向成功了**。

### 3.3 硬件支持

Android和IOS的体验上，传统**AXI总线依赖，而PIM不一样**：
- 核心更清洁
- 宿主机自然支持
- 并行且可分享

## 四、从离线到离线：设备端的进程

### 4.1 生产验证

**MLX200和MLX201**预计将于2026年下半年开始提供：
- 开始分享
- 进入工厂线
- 进行大规模测试

### 4.2 市场环境

**边缘AI产品已被大量推广**，而TetraMem_ES关注于高端的模拟处理能力。低功耗、低延迟是核心目标。

## 五、存内计算的选择

### 5.1 RRAM vs NOR vs 感阻器

**RRAM有优势**：更严格的电压适应性、高能量水平、低回路如下。

NOR Flash太low，感阻器太大模块，RRAM是**当前唯一可行的**方案。

### 5.2 多水平数字和模拟

RRAM仿真允许：
- 单波采样的多Level架构
- 带宽开销更小
- **HP/A峰值**在处理大模态下表现

## 六、AI的未来是什么

### 6.1 持续进展

**模拟**：TetraMem的RRAM未来路线
- 22nm → 12nm → **12nm FinFET**
- 算力需求继续增长，模拟的方向是唯一路径

### 6.2 加速的数据流

**数据流驱动**：从平台驱动收向班级收方向。PIM加速了所有数据流。

## 七、挑战

### 7.1 标准化

PIM没有标准的API，开发者偏好经过编译。

### 7.2 软件生态

因为PIM听不懂数据接口，所以缺少上层生态。

### 7.3 成本

**晶圆厂**：22nm的晶圆价格是固定的，但设计复杂性使得研发投入较高。

## 八、总结

PIM是世界从可信度走向假设的路，而TetraMem MLX200说明了世界已经在推进。

## 九、一句话总结

**存内计算终于从实验室走入晶圆厂，TetraMem 22nm RRAM puck的完成硅验证是AI硬件突破内存墙的第一个量产信号。**

## 参考文献

- TetraMem (2026-05-16), "TetraMem Announces 22nm Multi-Level RRAM Analog In-Memory Computing SoC Milestone" <https://evertiq.com/news/2026-05-19-tetramem-announces-22nm-rram-analog-imc-soc-milestone>
- TetraMem (2026-05-19), "TetraMem Completes MLX200 Silicon Validation: A Breakthrough in Analog In-Memory Computing for AI" <https://tetramem.com/tetramem-completes-mlx200-silicon-validation/>
- Semiimphullcn (2026-05-19), "TetraMem宣布22nm多比特RRAM模拟存内计算SoC取得成功" <https://semiiphub.com/cn/pulse/news/tetramem-22nm-multi-level-rram-analog-in-memory-computing-soc>
- iXBT (2026), "SK hynix и TetraMem объединили память" <https://www.ixbt.com/live/data/sk-hynix-i-tetramem-obedinili-pamyat-i-vychisleniya-v-odnom-kristalle-dlya-uskoreniya-ii.html>
- 品玩 (2026), "TetraMem发布22nm RRAM模拟存内计算SoC" <https://www.pingwest.com/w/314082>

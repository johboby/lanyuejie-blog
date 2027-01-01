---
title: 把「口径」写进代码：GLM 费率工作台的五条约束怎么变成运行时行为
date: '2027-01-01'
description: >-
  费率厘定最容易出错的地方不在算，而在「口径」。一份写得再好的规范，只要靠人自觉，就会在赶进度时被忘掉。揽月界的一个 GLM 费率分析工作台（glm-pricing-workbench-mvp）把五条口径约束做成了运行时行为：非法组合按钮永久禁用、后验字段硬性拦截、deviance 不可比就固定提示。本文拆解这套「防呆」是怎么落到代码里的，以及它明确不做什么。
enTitle: 'Write the "Basis" into Code: How Five Constraints in a GLM Pricing Workbench Become Runtime Behavior'
enDescription: >-
  The easiest place to go wrong in rate-making is not the arithmetic but the
  basis. A spec is worthless if it relies on people remembering it under time
  pressure. A GLM pricing workbench turns five basis constraints into runtime
  behavior: illegal combinations are disabled, posterior fields are hard-blocked,
  and incomparable deviance is flagged. This article unpacks how the guards land
  in code and what the tool explicitly refuses to do.
enKeywords: 'rate making, GLM, actuarial, runtime constraints, reproducibility, Python'
tags:
  - 费率厘定
  - GLM
  - 精算
  - 防呆
  - 可复现
  - 产品化
categories:
  - 产业经济与市场
  - 模型与算法
---

## 规范写完了，为什么还是会出错

![glm-pricing-workbench-runtime-constraints 流程示意](/images/chart-glm-pricing-workbench-runtime-constraints.svg)


做非寿险费率厘定，精算师手上不缺方法论：Poisson 算频率、Gamma 算强度、Tweedie 算纯保费，公式都在教科书里。真正让人翻车的是「口径」——这个变量算先验还是后验、offset 挂不挂 exposure、权重给不给 claim_count、基准水平选哪个。

这些选择，研究报告里写得清清楚楚。但一到实际拟合，人是要赶进度的：今天换个基准水平方便看系数，明天把 exposure 既做 offset 又做权重，后天把后验字段顺手勾进了协变量。规范还在文档里躺着，错误已经进了模型。

揽月界的这个工作台（glm-pricing-workbench-mvp）想解决的就是这件事：**不靠文档提醒人，而靠代码拦住人。**

## 它做什么：一次跑通三族 GLM，留下可复现快照

先说清楚它是什么。精算师上传一份保单级 CSV，确认字段口径与基准水平，然后一次跑通三族 GLM：

- Poisson 频率
- Gamma 强度
- Tweedie 纯保费

跑完拿到系数表、费率表、诊断图，以及一份**可复现的运行快照**。工作台本身是本地运行的 Streamlit 应用，也支持 Docker；没有 CSV 时可以用内置演示数据，30 秒走完全流程。

需要强调的是定位：**它是分析工作台，不是费率执行系统，不做合规判定，也不生成可直接提交的申报材料。** 这条边界写在项目最显眼的位置，后面还会再提。

## 五条约束，怎么从文档变成代码

这是这篇文章真正想讲的部分。五条约束没有停在文档里，而是各自对应了一段运行时代码：

**第一，跨 p 的 deviance 不可比。** 这是 GLM 里一个常见误解——不同 p 值下的 deviance 不能横向比。工作台在诊断页与 p 网格固定提示这一点，导出的 `p_grid.csv` 里带一个字段 `deviance_comparable_across_p=False`。这样即便有人把结果拿去二次加工，字段本身也在提醒他：这个数不能这么比。跨模型可比的指标只留 Gini、标定比、分位 lift。

**第二，随机切分只回答有限问题。** 随机切分能说明模型的整体拟合，但不能说明时间稳定性。工作台用固定文案提示这一点；如果数据里没有事故年/承保年字段，它会直接提示「无法做时间验证」，而不是假装做过。

**第三，后验变量不得混入先验协变量。** 这是费率厘定里最隐蔽的泄漏之一。工作台在口径页做关键词扫描 + 硬性排除 + 显式警告。文档里还给了一个可复现的演示：勾选「附带一个后验字段」，就能看到 `ncd_level` 被拦下来。

**第四，恒定 phi 需诊断。** 如果残差方差结构不对，phi 会「看起来恒定」其实是假象。工作台按拟合值分组做 Pearson 残差截尾均值趋势检验，超过阈值就告警；Poisson 用完整均值，避免零点质量带来的误报。

**第五，offset / 权重四组合防呆。** 三张合法的口径预设卡片把组合锁死，非法组合直接禁用并说明原因。文档里专门列了那张表——四种目标各自对应唯一的响应、offset、权重、样本口径，其中还有一种组合被明确标成「非法」。

这五条的共同点是：**它们不是提示语，是阻断。** 非法组合的按钮永久禁用，未确认口径时拟合按钮禁用，后验字段被硬性排除。一个赶进度的精算师想绕开，绕不过去。

## 架构：六层，依赖单向向下

工作台的代码分了六层，依赖只朝一个方向走：

```
展示层 app.py (Streamlit 多页，零计算)
   ↓
应用层：步骤状态机 + 警告总线
   ↓
评价层 engine.py：deviance/D²/Gini/lift/phi 诊断
   ↓
模型层 engine.py：纯 NumPy IRLS（Poisson/Gamma/Tweedie）
   ↓
口径层 engine.py：treatment 编码、基准水平、offset/权重四组合
   ↓
数据层 contract.py：CSV、类型推断、行过滤台账、指纹
   ↘ 导出层 snapshot.py：project 目录、图、报告、manifest
```

这里有一个值得说的设计：`engine.py` / `contract.py` / `snapshot.py` **零 Streamlit 依赖**。`engine.fit_project(config, df)` 是一个不变契约入口，UI 和 CLI 共用它。也就是说，同一套计算逻辑，既能在页面里点，也能在命令行里跑，还能被未来的服务端接口复用。

## 可复现：一次成功拟合 = 一个快照目录

费率工作最怕「上次那个数怎么来的，说不清」。工作台的答案是快照：一次成功拟合就落一个 `runs/project_<hash>_<datafp>/` 目录，里面是 config、数据指纹、环境信息、过滤台账、三族系数表、费率表、p 网格、诊断图、报告和一份 `manifest.sha256` 哈希清单。

新配置产生新 run_id，不会覆盖旧结果。也可以一键下载 ZIP，或者用 CLI 无界面重跑：

```bash
python3 cli.py --config runs/project_x/config.json --data example_policy.csv --out runs/replay
```

CLI 会打印与原快照的系数最大差——**应该小于 1e-6**。这个数字是检验「复现」是否真的成立的硬指标，不是口头承诺。

## 验证：数字摆在这里

项目的验收分两类，各 26 项和 24 项，其中 C 类为阻断级，任一失败即非零退出码。文档里列了几个关键数值：

- 三族 IRLS 均 5 步收敛
- 与 sklearn 同口径系数最大差 4.9e-6
- 费率表重建误差 1.5e-15
- rebase 保费不变性 2.6e-16
- 同 config 重跑系数差 < 1e-6

这些数字说明的是「实现本身自洽」，而不是「模型预测准确」——这是两回事，后面会说。

## 它明确不做什么

工作台在 README 里列了一份「MVP Out of Scope」清单，写得很干脆：报价/费率执行 API、保单管理与核心系统对接、价格优化与需求弹性、自动因子选择与自动分箱、GLMM/多维信度、多人与权限、云端部署与账号体系、自动上线与漂移重训、PDF/Word 申报文档。

第二轮研究里的时间切分、GAM 分箱投影、boosting 挑战者、公平审计、共形区间，**整体推迟到第二版**。理由写的是「验证成本而非实现成本」——这是一个诚实的理由：这些功能不是做不出来，是没验证清楚之前不敢放进 MVP。

## 我的判断与边界

我的判断是：**这个工作台的价值不在「算法多先进」，而在「把方法论里那些容易被忽略的约束，变成了绕不过去的代码」。** 三族 GLM 都是成熟方法，IRLS 也是标准实现。它真正稀缺的是那五条防呆，以及「一次拟合 = 一个可复现快照」的工程纪律。

但边界也要说清楚：

第一，**它不承诺模型效果**。系数能算出来、能复现，不等于模型在真实赔付上表现好。拟合自洽和预测准确是两件事，它只保证前者。

第二，**它不做合规判定**。费率能不能报、能不能用，是监管和精算师的责任，工作台不碰这条线。这一点它在定位里反复强调。

第三，**它服务的是「已经有保单级数据」的团队**。没有结构化的保单级数据，这套工作台没有输入。

**它证明了：口径约束可以被做成运行时行为，而不是停留在文档提醒。** 至于「这样做能不能真的减少生产事故」，需要更长时间的实盘数据来回答——这一点我如实写出。

## 最后

费率厘定这件事，算法是公开的，数据是团队的，真正拉开差距的是「口径有没有守住」。这个工作台把守住口径的责任，从人脑分了一部分给代码。这个方向未必宏大，但它实在。

---

*本文对应的 Labs 项目：[把每一块地、每一张保单对上号](https://cycu.top/labs/07-smart-agri-insurance/) ｜ [全部项目索引](https://cycu.top/labs/)*

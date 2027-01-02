// 由 _gen_taxonomy / _finalize_taxonomy 生成，提交后为权威分类表。
// domain: 一级领域；topics: 二级细分主题（受控词表，最多 3 个）。

export const DOMAIN_ORDER = ["模型与算法","智能体与工程","芯片与算力","多模态与创作","具身智能与机器人","AI for Science","治理安全与伦理","产业经济与市场","人文社会与成长","农业能源与地球"]

export const DOMAIN_META = {
  "模型与算法": "大模型、架构、训练与评测",
  "智能体与工程": "Agent、RAG、工具调用与 AI 工程",
  "芯片与算力": "AI 芯片、推理优化、类脑与量子计算",
  "多模态与创作": "AI 视频、图像、音乐与写作工具",
  "具身智能与机器人": "人形机器人、世界模型与自动驾驶",
  "AI for Science": "AI 制药、气象、材料与科研范式",
  "治理安全与伦理": "监管合规、安全对抗与伦理",
  "产业经济与市场": "行业分析、投资、就业与商业",
  "人文社会与成长": "人文文化、学习方法与个人成长",
  "农业能源与地球": "智慧农业、能源气候与制造业"
}

export const TAXONOMY = {
  "2027-01-02-manyworlds-generative-rerendering": {
    "domain": "具身智能与机器人",
    "topics": [
      "机器人学习与操作",
      "AI视频与图像",
      "多模态与视觉"
    ]
  },
  "2027-01-02-terraweld-persistent-3d-worlds": {
    "domain": "多模态与创作",
    "topics": [
      "3D生成与重建",
      "世界模型",
      "多模态与视觉"
    ]
  },
  "2027-01-02-steergen-data-temporal-policies": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "工具调用与MCP",
      "AI安全与对抗"
    ]
  },
  "2027-01-02-codeworld-bench-code-to-video": {
    "domain": "多模态与创作",
    "topics": [
      "视频生成与编辑",
      "智能体框架与编排",
      "模型评测与对齐"
    ]
  },
  "2027-01-02-ruler-si-adaptive-validation": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "模型评测与对齐",
      "推理优化与端侧部署"
    ]
  },
  "2027-01-02-embodigrade-generalization": {
    "domain": "具身智能与机器人",
    "topics": [
      "机器人学习与操作",
      "模型评测与对齐",
      "多模态与视觉"
    ]
  },
  "2027-01-02-llada3-live-full-duplex": {
    "domain": "多模态与创作",
    "topics": [
      "语音与多模态",
      "多模态与视觉",
      "推理优化与端侧部署"
    ]
  },
  "2027-01-02-touch-aoe-tactile-geometry": {
    "domain": "具身智能与机器人",
    "topics": [
      "机器人学习与操作",
      "多模态与视觉",
      "世界模型"
    ]
  },
  "2027-01-02-handcrafter-monocular-3d-hand": {
    "domain": "多模态与创作",
    "topics": [
      "3D生成与重建",
      "多模态与视觉",
      "具身智能与机器人"
    ]
  },
  "2027-01-02-look-ahead-together-act-locally": {
    "domain": "具身智能与机器人",
    "topics": [
      "机器人学习与操作",
      "世界模型",
      "多模态与视觉"
    ]
  },
  "2027-01-02-codar-dna-bench-copy-localization": {
    "domain": "AI for Science",
    "topics": [
      "生物医药与基因组",
      "模型评测与对齐",
      "大模型与前沿模型"
    ]
  },
  "2027-01-02-uspace-native-mllm-streaming-3d": {
    "domain": "多模态与创作",
    "topics": [
      "多模态与视觉",
      "3D生成与重建",
      "推理优化与端侧部署"
    ]
  },
  "2027-01-02-filemem-personal-file-memory": {
    "domain": "智能体与工程",
    "topics": [
      "检索增强与记忆",
      "多模态与视觉",
      "智能体框架与编排"
    ]
  },
  "2027-01-02-speedcua-asymmetric-self-play": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "多模态与视觉",
      "强化学习"
    ]
  },
  "2027-01-02-numericbridge-gpu-npu-numerics": {
    "domain": "芯片与算力",
    "topics": [
      "AI芯片与推理优化",
      "推理优化与端侧部署",
      "智能体框架与编排"
    ]
  },
  "2027-01-02-when-agents-edit-weights": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "大模型与前沿模型",
      "模型评测与对齐"
    ]
  },
  "2027-01-02-resink-hybrid-kv-eviction": {
    "domain": "模型与算法",
    "topics": [
      "大模型与前沿模型",
      "推理优化与端侧部署",
      "长上下文与记忆"
    ]
  },
  "2027-01-02-asm-angle-scheduled-muon": {
    "domain": "模型与算法",
    "topics": [
      "大模型与前沿模型",
      "推理优化与端侧部署",
      "模型评测与对齐"
    ]
  },
  "2027-01-02-nara-bench-agent-safety": {
    "domain": "治理安全与伦理",
    "topics": [
      "AI安全与对齐",
      "模型评测与对齐",
      "智能体框架与编排"
    ]
  },
  "2027-01-02-rewriting-own-rules-verifier-signals": {
    "domain": "治理安全与伦理",
    "topics": [
      "AI安全与对齐",
      "模型评测与对齐",
      "大模型与前沿模型"
    ]
  },
  "2027-01-02-attunekv-kv-cache-handoff": {
    "domain": "芯片与算力",
    "topics": [
      "AI芯片与推理优化",
      "推理优化与端侧部署",
      "智能体框架与编排"
    ]
  },
  "2027-01-02-cost-or-coverage-agent-orchestration": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "工具调用与MCP",
      "模型评测与对齐"
    ]
  },
  "why-i-keep-writing-tech-blog-2026": {
    "domain": "人文社会与成长",
    "topics": [
      "效率工具与知识管理",
      "学习方法与心理"
    ]
  },
  "research-on-research-ai-workflow-2026": {
    "domain": "人文社会与成长",
    "topics": [
      "效率工具与知识管理",
      "学习方法与心理"
    ]
  },
  "ai-content-credibility-checklist-2026": {
    "domain": "人文社会与成长",
    "topics": [
      "效率工具与知识管理",
      "学习方法与心理"
    ]
  },
  "labs-high-dim-reliability-deep-dive": {
    "domain": "治理安全与伦理",
    "topics": [
      "AI安全与对齐",
      "模型评测与对齐"
    ]
  },
  "labs-lac-layers-as-code-deep-dive": {
    "domain": "治理安全与伦理",
    "topics": [
      "AI安全与对齐",
      "模型评测与对齐"
    ]
  },
  "evidence-guard-citation-verification": {
    "domain": "治理安全与伦理",
    "topics": [
      "AI安全与对齐",
      "模型评测与对齐"
    ]
  },
  "code2video-as-code-rendering": {
    "domain": "多模态与创作",
    "topics": [
      "AI视频与图像",
      "模型架构与训练"
    ]
  },
  "decision-ledger-agent-governance": {
    "domain": "治理安全与伦理",
    "topics": [
      "AI安全与对齐",
      "模型评测与对齐"
    ]
  },
  "anime-avatar-deterministic-generation": {
    "domain": "多模态与创作",
    "topics": [
      "AI视频与图像",
      "模型架构与训练"
    ]
  },
  "hybrid-ai-v05-layered-architecture": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "模型评测与对齐"
    ]
  },
  "handoff-lossless-handoff": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "工具调用与MCP"
    ]
  },
  "glm-rate-pricing-actuarial": {
    "domain": "产业经济与市场",
    "topics": [
      "产业分析与市场",
      "AI监管与合规"
    ]
  },
  "llm-unit-economics-cost": {
    "domain": "产业经济与市场",
    "topics": [
      "产业分析与市场",
      "AI监管与合规"
    ]
  },
  "cognitive-retention-anti-dependence": {
    "domain": "多模态与创作",
    "topics": [
      "AI视频与图像",
      "AI安全与对齐"
    ]
  },
  "delta-v-diag-preregistration": {
    "domain": "模型与算法",
    "topics": [
      "模型架构与训练",
      "模型评测与对齐"
    ]
  },
  "a-rsi-deliverables-version-discipline": {
    "domain": "治理安全与伦理",
    "topics": [
      "AI安全与对齐",
      "模型评测与对齐"
    ]
  },
  "compliance-layer-shadow-strategy": {
    "domain": "治理安全与伦理",
    "topics": [
      "AI安全与对齐",
      "模型评测与对齐"
    ]
  },
  "publisher-at-least-once": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "工具调用与MCP"
    ]
  },
  "evidence-verification-basis": {
    "domain": "治理安全与伦理",
    "topics": [
      "AI安全与对齐",
      "模型评测与对齐"
    ]
  },
  "labs-10-projects-research-story": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "模型评测与对齐"
    ]
  },
  "2026-12-29-agentic-browser-security": {
    "domain": "智能体与工程",
    "topics": [
      "AI安全与对抗",
      "工具调用与MCP"
    ]
  },
  "2026-12-29-ai-legal-2026": {
    "domain": "产业经济与市场",
    "topics": [
      "产业分析与市场",
      "AI监管与合规"
    ]
  },
  "2027-01-01-posttrainbench-pro-agent-posttraining": {
    "domain": "模型与算法",
    "topics": [
      "模型评测与对齐",
      "模型架构与训练"
    ]
  },
  "2027-01-01-statvalidbench-statistical-conclusions": {
    "domain": "模型与算法",
    "topics": [
      "模型评测与对齐",
      "AI编程"
    ]
  },
  "2027-01-01-flint-embodied-fluid-intelligence": {
    "domain": "具身智能与机器人",
    "topics": [
      "模型评测与对齐",
      "AI芯片与算力"
    ]
  },
  "2027-01-01-personalosworld-persistent-agent": {
    "domain": "智能体与工程",
    "topics": [
      "模型评测与对齐",
      "AI安全与对抗"
    ]
  },
  "2026-12-29-vibe-coding-security": {
    "domain": "治理安全与伦理",
    "topics": [
      "AI安全与对抗",
      "AI编程"
    ]
  },
  "2026-12-29-ai-chip-computing-chain-2026": {
    "domain": "芯片与算力",
    "topics": [
      "AI芯片与算力",
      "产业分析与市场"
    ]
  },
  "2026-12-26-data-cleaning": {
    "domain": "模型与算法",
    "topics": [
      "数据与数据工程",
      "模型架构与训练"
    ]
  },
  "2026-12-26-gpu-cluster-tco": {
    "domain": "芯片与算力",
    "topics": [
      "AI芯片与算力",
      "产业分析与市场"
    ]
  },
  "2026-12-26-synthetic-data-contamination": {
    "domain": "模型与算法",
    "topics": [
      "数据与数据工程",
      "模型架构与训练"
    ]
  },
  "2026-12-26-data-augmentation": {
    "domain": "模型与算法",
    "topics": [
      "数据与数据工程",
      "模型架构与训练"
    ]
  },
  "2026-12-26-privacy-computing": {
    "domain": "治理安全与伦理",
    "topics": [
      "AI监管与合规",
      "模型架构与训练"
    ]
  },
  "2026-12-26-ai-education": {
    "domain": "人文社会与成长",
    "topics": [
      "学习方法与心理",
      "效率工具与知识管理"
    ]
  },
  "2026-12-26-ai-finance": {
    "domain": "产业经济与市场",
    "topics": [
      "产业分析与市场",
      "大模型与前沿模型"
    ]
  },
  "2026-12-26-data-engineering": {
    "domain": "模型与算法",
    "topics": [
      "模型架构与训练",
      "数据与数据工程"
    ]
  },
  "2026-12-26-embodied-data-supply-chain": {
    "domain": "具身智能与机器人",
    "topics": [
      "具身智能与人形机器人",
      "产业分析与市场"
    ]
  },
  "2026-12-26-ai-coding-agents": {
    "domain": "智能体与工程",
    "topics": [
      "AI编程",
      "智能体框架与编排"
    ]
  },
  "2026-12-25-ai-video-generation-veo-sora": {
    "domain": "多模态与创作",
    "topics": [
      "AI视频与图像",
      "模型架构与训练"
    ]
  },
  "2026-12-25-on-device-ai-inference": {
    "domain": "芯片与算力",
    "topics": [
      "推理优化与端侧部署",
      "大模型与前沿模型"
    ]
  },
  "2026-12-25-ai-for-science-alphafold-kinome": {
    "domain": "模型与算法",
    "topics": [
      "大模型与前沿模型",
      "投资与经济"
    ]
  },
  "2026-12-25-ai-power-infrastructure": {
    "domain": "芯片与算力",
    "topics": [
      "AI芯片与推理优化",
      "投资与经济"
    ]
  },
  "2026-12-25-world-action-models-gr00t-genie": {
    "domain": "具身智能与机器人",
    "topics": [
      "世界模型与具身",
      "智能体框架与编排"
    ]
  },
  "2026-12-25-ai-search-traffic-shift": {
    "domain": "产业经济与市场",
    "topics": [
      "投资与经济",
      "大模型与前沿模型"
    ]
  },
  "2026-12-25-agentic-commerce-protocol-war": {
    "domain": "智能体与工程",
    "topics": [
      "工具调用与MCP",
      "投资与经济"
    ]
  },
  "2026-12-25-ai-chip-design-gpt-ada-voyager": {
    "domain": "芯片与算力",
    "topics": [
      "AI芯片与推理优化",
      "大模型与前沿模型"
    ]
  },
  "2026-12-25-recursive-self-improvement-rsi": {
    "domain": "治理安全与伦理",
    "topics": [
      "AI安全与对齐",
      "模型评测与对齐"
    ]
  },
  "2026-12-25-storage-chip-structural-inflation": {
    "domain": "芯片与算力",
    "topics": [
      "AI芯片与推理优化",
      "投资与经济"
    ]
  },
  "2026-12-23-agent-reliability-engineering": {
    "domain": "智能体与工程",
    "topics": [
      "模型评测与对齐",
      "智能体框架与编排"
    ]
  },
  "2026-12-23-inference-billing-paradox": {
    "domain": "产业经济与市场",
    "topics": [
      "投资与经济",
      "大模型与前沿模型"
    ]
  },
  "2026-ai-agent-long-horizon-execution": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "智能体记忆与上下文"
    ]
  },
  "2026-ai-video-commercialization-deepdive": {
    "domain": "多模态与创作",
    "topics": [
      "AI视频与图像"
    ]
  },
  "2026-12-22-agent-landing-retrospective": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "模型评测与对齐"
    ]
  },
  "2026-12-22-ai-for-science-paradigm": {
    "domain": "AI for Science",
    "topics": [
      "科研范式与AI4S",
      "AI制药与蛋白质"
    ]
  },
  "2026-12-21-ai-video-omni-world-model": {
    "domain": "多模态与创作",
    "topics": [
      "AI视频与图像",
      "语音与多模态",
      "世界模型"
    ]
  },
  "2026-12-21-embodied-ai-2026-progress": {
    "domain": "具身智能与机器人",
    "topics": [
      "具身智能与人形机器人",
      "世界模型"
    ]
  },
  "2026-12-19-ai-video-dec-2026-kling-seedance-happywan": {
    "domain": "多模态与创作",
    "topics": [
      "AI视频与图像",
      "效率工具与知识管理"
    ]
  },
  "2026-12-19-chinese-models-glm54-step5-minimax-m4": {
    "domain": "模型与算法",
    "topics": [
      "大模型与前沿模型",
      "AI芯片与算力"
    ]
  },
  "2026-12-19-decision-models-gemini-nemotron-perplexity": {
    "domain": "模型与算法",
    "topics": [
      "大模型与前沿模型",
      "智能体框架与编排"
    ]
  },
  "2026-12-19-deepseek-v41-flash-1214": {
    "domain": "模型与算法",
    "topics": [
      "大模型与前沿模型",
      "AI芯片与算力",
      "智能体框架与编排"
    ]
  },
  "2026-12-19-gemini-4-argon-frontier-model": {
    "domain": "模型与算法",
    "topics": [
      "大模型与前沿模型",
      "AI编程",
      "语音与多模态"
    ]
  },
  "2026-12-19-gemini-transcribe-1-live-1": {
    "domain": "多模态与创作",
    "topics": [
      "语音与多模态",
      "大模型与前沿模型",
      "智能体框架与编排"
    ]
  },
  "2026-12-19-loyal-6gb-ternary-quantized": {
    "domain": "芯片与算力",
    "topics": [
      "推理优化与端侧部署",
      "大模型与前沿模型",
      "语音与多模态"
    ]
  },
  "2026-12-19-meta-muse-image-2-video-2": {
    "domain": "多模态与创作",
    "topics": [
      "AI视频与图像",
      "语音与多模态",
      "效率工具与知识管理"
    ]
  },
  "2026-12-19-nano-banana-3": {
    "domain": "多模态与创作",
    "topics": [
      "AI视频与图像",
      "大模型与前沿模型",
      "语音与多模态"
    ]
  },
  "2026-12-19-openai-gpt-63-astra": {
    "domain": "模型与算法",
    "topics": [
      "大模型与前沿模型",
      "智能体框架与编排",
      "AI编程"
    ]
  },
  "agent-as-a-judge": {
    "domain": "智能体与工程",
    "topics": [
      "模型评测与对齐",
      "智能体框架与编排"
    ]
  },
  "agent-workflows": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排"
    ]
  },
  "ai-agent-cohort-design": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "模型评测与对齐",
      "AI安全与对抗"
    ]
  },
  "are-they-really-multi-agent": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排"
    ]
  },
  "attack-agents-timeline": {
    "domain": "治理安全与伦理",
    "topics": [
      "AI安全与对抗",
      "模型评测与对齐",
      "智能体框架与编排"
    ]
  },
  "autonomous-research-science": {
    "domain": "AI for Science",
    "topics": [
      "智能体框架与编排",
      "科研范式与AI4S",
      "学习方法与心理"
    ]
  },
  "biology-energy-crossdiscipline-topics": {
    "domain": "AI for Science",
    "topics": [
      "科研范式与AI4S",
      "农业与能源"
    ]
  },
  "compassrag-multi-turn-graphrag": {
    "domain": "智能体与工程",
    "topics": [
      "RAG与检索增强",
      "智能体记忆与上下文"
    ]
  },
  "edgevdb-on-device-rag": {
    "domain": "智能体与工程",
    "topics": [
      "RAG与检索增强",
      "推理优化与端侧部署"
    ]
  },
  "effimem-multimodal-agent-memory": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "智能体记忆与上下文",
      "语音与多模态"
    ]
  },
  "frontier-science-topics-2026": {
    "domain": "AI for Science",
    "topics": [
      "科研范式与AI4S"
    ]
  },
  "graph-mediated-llm-systems": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排"
    ]
  },
  "next-gen-ai-interpretability-governance": {
    "domain": "治理安全与伦理",
    "topics": [
      "AI安全与对抗",
      "模型架构与训练",
      "模型评测与对齐"
    ]
  },
  "nova-self-evolving-researchers": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排"
    ]
  },
  "rag-in-the-agentic-era": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "RAG与检索增强"
    ]
  },
  "claude-ipo-day-one-degradation-2026": {
    "domain": "模型与算法",
    "topics": [
      "大模型与前沿模型",
      "产业分析与市场"
    ]
  },
  "cursor-agent-sdk-2026": {
    "domain": "智能体与工程",
    "topics": [
      "AI编程",
      "智能体框架与编排"
    ]
  },
  "deepseek-r3-mit-license-2026": {
    "domain": "模型与算法",
    "topics": [
      "大模型与前沿模型",
      "产业分析与市场"
    ]
  },
  "deepseek-rate-limit-2026": {
    "domain": "模型与算法",
    "topics": [
      "大模型与前沿模型",
      "AI芯片与算力",
      "产业分析与市场"
    ]
  },
  "deepseek-v4-million-context-2026": {
    "domain": "模型与算法",
    "topics": [
      "大模型与前沿模型",
      "模型架构与训练",
      "RAG与检索增强"
    ]
  },
  "embodied-ai-world-model-arxiv-2026": {
    "domain": "具身智能与机器人",
    "topics": [
      "世界模型",
      "具身智能与人形机器人",
      "自动驾驶与Robotaxi"
    ]
  },
  "faye-wong-smile-angel-20th-2026": {
    "domain": "人文社会与成长",
    "topics": [
      "人文与文化"
    ]
  },
  "galbot-pku-catl-embodied-ai-lab-2026": {
    "domain": "具身智能与机器人",
    "topics": [
      "具身智能与人形机器人"
    ]
  },
  "gemini-3-deep-think-2026": {
    "domain": "模型与算法",
    "topics": [
      "大模型与前沿模型"
    ]
  },
  "harmonyos-100m-installed-base-2026": {
    "domain": "产业经济与市场",
    "topics": [
      "综合"
    ]
  },
  "household-2-52-three-bedroom-2026": {
    "domain": "产业经济与市场",
    "topics": [
      "综合"
    ]
  },
  "huawei-ascend-950-supernode-2026": {
    "domain": "芯片与算力",
    "topics": [
      "AI芯片与算力"
    ]
  },
  "hunyuan-ama-2026": {
    "domain": "模型与算法",
    "topics": [
      "大模型与前沿模型",
      "学习方法与心理"
    ]
  },
  "ios-27-liquid-glass-slider-2026": {
    "domain": "人文社会与成长",
    "topics": [
      "效率工具与知识管理"
    ]
  },
  "pang-zhongwang-phd-defense-2026": {
    "domain": "人文社会与成长",
    "topics": [
      "人文与文化"
    ]
  },
  "siamese-foundation-model-nature-comms-2026": {
    "domain": "AI for Science",
    "topics": [
      "科研范式与AI4S"
    ]
  },
  "structrfm-rna-nature-2026": {
    "domain": "AI for Science",
    "topics": [
      "科研范式与AI4S"
    ]
  },
  "zhang-shuihua-huangshi-marathon-2026": {
    "domain": "人文社会与成长",
    "topics": [
      "就业与职业"
    ]
  },
  "2026-11-05-2026-ai-model-landscape-superclue-ranking": {
    "domain": "模型与算法",
    "topics": [
      "大模型与前沿模型",
      "模型评测与对齐"
    ]
  },
  "2026-11-05-agentic-semantic-communication": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排"
    ]
  },
  "2026-11-05-ai-search-traffic-war": {
    "domain": "产业经济与市场",
    "topics": [
      "产业分析与市场",
      "大模型与前沿模型"
    ]
  },
  "2026-11-05-anthropic-claude-2026-strategy": {
    "domain": "模型与算法",
    "topics": [
      "大模型与前沿模型"
    ]
  },
  "2026-11-05-bitnet-iot-1bit-revolution": {
    "domain": "芯片与算力",
    "topics": [
      "推理优化与端侧部署",
      "大模型与前沿模型",
      "AI芯片与算力"
    ]
  },
  "2026-11-05-brain-computer-interface-neuralink": {
    "domain": "AI for Science",
    "topics": [
      "AI制药与蛋白质",
      "类脑与神经形态"
    ]
  },
  "2026-11-05-deepseek-v41-flash-review": {
    "domain": "模型与算法",
    "topics": [
      "大模型与前沿模型",
      "语音与多模态",
      "具身智能与人形机器人"
    ]
  },
  "2026-11-05-depin-smartphone-infrastructure": {
    "domain": "产业经济与市场",
    "topics": [
      "综合"
    ]
  },
  "2026-11-05-dualpath-agi-inference": {
    "domain": "芯片与算力",
    "topics": [
      "推理优化与端侧部署",
      "智能体记忆与上下文"
    ]
  },
  "2026-11-05-end-device-ai-inflection-point": {
    "domain": "模型与算法",
    "topics": [
      "大模型与前沿模型",
      "推理优化与端侧部署"
    ]
  },
  "2026-11-05-engram-conditional-memory": {
    "domain": "模型与算法",
    "topics": [
      "智能体记忆与上下文",
      "模型架构与训练",
      "大模型与前沿模型"
    ]
  },
  "2026-11-05-genie4-audio-world-model": {
    "domain": "具身智能与机器人",
    "topics": [
      "世界模型",
      "AI视频与图像"
    ]
  },
  "2026-11-05-global-seo-2026": {
    "domain": "人文社会与成长",
    "topics": [
      "效率工具与知识管理"
    ]
  },
  "2026-11-05-grok-frontier-dataset": {
    "domain": "模型与算法",
    "topics": [
      "模型架构与训练",
      "大模型与前沿模型"
    ]
  },
  "2026-11-05-humanoid-robotics-war": {
    "domain": "具身智能与机器人",
    "topics": [
      "具身智能与人形机器人",
      "农业与能源"
    ]
  },
  "2026-11-05-processing-in-memory-pim": {
    "domain": "芯片与算力",
    "topics": [
      "推理优化与端侧部署",
      "AI芯片与算力"
    ]
  },
  "2026-11-05-quantum-error-correction-record": {
    "domain": "芯片与算力",
    "topics": [
      "量子计算"
    ]
  },
  "2026-11-05-riscv-edge-ai-war": {
    "domain": "芯片与算力",
    "topics": [
      "AI芯片与算力",
      "推理优化与端侧部署"
    ]
  },
  "2026-11-05-semantic-search-mixed-solution": {
    "domain": "智能体与工程",
    "topics": [
      "RAG与检索增强"
    ]
  },
  "2026-11-05-state-space-s6-mamba": {
    "domain": "模型与算法",
    "topics": [
      "模型架构与训练"
    ]
  },
  "2026-11-05-vllm-engine-evolution": {
    "domain": "芯片与算力",
    "topics": [
      "推理优化与端侧部署"
    ]
  },
  "2026-11-05-world-model-breakout": {
    "domain": "具身智能与机器人",
    "topics": [
      "世界模型"
    ]
  },
  "ai-regulatory-governance-2026-deep-dive": {
    "domain": "治理安全与伦理",
    "topics": [
      "AI监管与合规",
      "模型评测与对齐",
      "AI安全与对抗"
    ]
  },
  "neuromorphic-computing-2026-toward-efficient-ai": {
    "domain": "芯片与算力",
    "topics": [
      "类脑与神经形态",
      "AI芯片与算力"
    ]
  },
  "2026-10-24-ai-tech-weekly": {
    "domain": "产业经济与市场",
    "topics": [
      "产业分析与市场",
      "AI芯片与算力"
    ]
  },
  "2026-10-24-cambricon-q3-two-ledgers": {
    "domain": "产业经济与市场",
    "topics": [
      "AI芯片与算力",
      "投资与经济"
    ]
  },
  "2026-10-24-deepseek-v4-day0-domestic-chips": {
    "domain": "芯片与算力",
    "topics": [
      "AI芯片与算力",
      "大模型与前沿模型"
    ]
  },
  "2026-10-24-gdps-2026-embodied-ai-competition": {
    "domain": "具身智能与机器人",
    "topics": [
      "具身智能与人形机器人",
      "产业分析与市场",
      "投资与经济"
    ]
  },
  "2026-ai-agent-full-landscape-agriculture": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "语音与多模态",
      "农业与能源"
    ]
  },
  "agentic-coding-paradigm-2026": {
    "domain": "智能体与工程",
    "topics": [
      "AI编程",
      "智能体框架与编排",
      "大模型与前沿模型"
    ]
  },
  "ai-chip-competition-2026": {
    "domain": "芯片与算力",
    "topics": [
      "AI芯片与算力",
      "推理优化与端侧部署"
    ]
  },
  "ai-chip-power-2026": {
    "domain": "芯片与算力",
    "topics": [
      "AI芯片与算力",
      "农业与能源"
    ]
  },
  "ai-employment-impact-2026": {
    "domain": "产业经济与市场",
    "topics": [
      "就业与职业",
      "产业分析与市场"
    ]
  },
  "ai-governance-2026-compliance-landscape": {
    "domain": "治理安全与伦理",
    "topics": [
      "AI监管与合规",
      "AI安全与对抗",
      "模型架构与训练"
    ]
  },
  "ai-office-agent-commercialization-2026": {
    "domain": "智能体与工程",
    "topics": [
      "工具调用与MCP",
      "智能体框架与编排",
      "产业分析与市场"
    ]
  },
  "ai-regulation-global-2026": {
    "domain": "治理安全与伦理",
    "topics": [
      "AI监管与合规",
      "AI安全与对抗",
      "模型评测与对齐"
    ]
  },
  "ai-regulatory-governance-2026-compliance": {
    "domain": "治理安全与伦理",
    "topics": [
      "AI监管与合规"
    ]
  },
  "ai-security-2026-adversarial-ml": {
    "domain": "治理安全与伦理",
    "topics": [
      "模型评测与对齐",
      "AI安全与对抗"
    ]
  },
  "ai-video-industrialization-2026": {
    "domain": "多模态与创作",
    "topics": [
      "AI视频与图像"
    ]
  },
  "ai4science-pharma-pipeline-2026": {
    "domain": "AI for Science",
    "topics": [
      "AI制药与蛋白质",
      "科研范式与AI4S"
    ]
  },
  "china-economy-ai-2026-macro-linkage": {
    "domain": "产业经济与市场",
    "topics": [
      "投资与经济",
      "AI芯片与算力"
    ]
  },
  "data-element-market-2026": {
    "domain": "产业经济与市场",
    "topics": [
      "AI监管与合规",
      "产业分析与市场",
      "投资与经济"
    ]
  },
  "edge-ai-2026-on-device-trend": {
    "domain": "芯片与算力",
    "topics": [
      "智能体框架与编排",
      "推理优化与端侧部署"
    ]
  },
  "edge-ai-agent-paths-2026": {
    "domain": "芯片与算力",
    "topics": [
      "智能体框架与编排",
      "推理优化与端侧部署",
      "AI芯片与算力"
    ]
  },
  "embodied-ai-2026-deep-report": {
    "domain": "具身智能与机器人",
    "topics": [
      "具身智能与人形机器人",
      "世界模型",
      "自动驾驶与Robotaxi"
    ]
  },
  "embodied-ai-2026-scale-deployment": {
    "domain": "具身智能与机器人",
    "topics": [
      "具身智能与人形机器人"
    ]
  },
  "embodied-ai-investment-map-2026": {
    "domain": "产业经济与市场",
    "topics": [
      "具身智能与人形机器人",
      "投资与经济",
      "产业分析与市场"
    ]
  },
  "humanoid-robot-supply-chain-2026": {
    "domain": "具身智能与机器人",
    "topics": [
      "具身智能与人形机器人",
      "产业分析与市场"
    ]
  },
  "kimi-k3-open-source-frontier": {
    "domain": "模型与算法",
    "topics": [
      "大模型与前沿模型",
      "AI编程"
    ]
  },
  "llm-inference-optimization-survey": {
    "domain": "芯片与算力",
    "topics": [
      "推理优化与端侧部署",
      "大模型与前沿模型",
      "智能体框架与编排"
    ]
  },
  "mcp-agent-ecosystem-2026": {
    "domain": "智能体与工程",
    "topics": [
      "工具调用与MCP",
      "智能体框架与编排",
      "模型评测与对齐"
    ]
  },
  "neuromorphic-computing-2026-advances": {
    "domain": "芯片与算力",
    "topics": [
      "类脑与神经形态",
      "模型架构与训练",
      "AI芯片与算力"
    ]
  },
  "open-source-models-going-global-2026": {
    "domain": "模型与算法",
    "topics": [
      "大模型与前沿模型"
    ]
  },
  "quantum-ai-hybrid-computing-2026": {
    "domain": "芯片与算力",
    "topics": [
      "量子计算"
    ]
  },
  "rag-to-agentic-server-tradework-flow": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "工具调用与MCP",
      "RAG与检索增强"
    ]
  },
  "robotaxi-commercial-2026": {
    "domain": "具身智能与机器人",
    "topics": [
      "自动驾驶与Robotaxi",
      "具身智能与人形机器人",
      "产业分析与市场"
    ]
  },
  "token-economy-2026-research": {
    "domain": "产业经济与市场",
    "topics": [
      "投资与经济",
      "大模型与前沿模型",
      "智能体框架与编排"
    ]
  },
  "world-models-2026-technical-frontier": {
    "domain": "具身智能与机器人",
    "topics": [
      "世界模型",
      "模型架构与训练",
      "AI视频与图像"
    ]
  },
  "ai-hallucination-when-machines-confidently-make-things-up": {
    "domain": "模型与算法",
    "topics": [
      "模型评测与对齐",
      "大模型与前沿模型",
      "RAG与检索增强"
    ]
  },
  "cccc": {
    "domain": "AI for Science",
    "topics": [
      "AI气象与地球科学",
      "模型架构与训练",
      "学习方法与心理"
    ]
  },
  "ai-agriculture-technology": {
    "domain": "农业能源与地球",
    "topics": [
      "农业与能源"
    ]
  },
  "ai-for-science": {
    "domain": "AI for Science",
    "topics": [
      "科研范式与AI4S",
      "AI制药与蛋白质"
    ]
  },
  "the-rise-of-ai-powered-data-analytic": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "工具调用与MCP",
      "AI监管与合规"
    ]
  },
  "frontier-database-tech-2026": {
    "domain": "智能体与工程",
    "topics": [
      "RAG与检索增强",
      "科研范式与AI4S"
    ]
  },
  "ai-healthcare-2026": {
    "domain": "AI for Science",
    "topics": [
      "AI制药与蛋白质",
      "科研范式与AI4S"
    ]
  },
  "autonomous-driving-2026": {
    "domain": "具身智能与机器人",
    "topics": [
      "自动驾驶与Robotaxi",
      "世界模型",
      "具身智能与人形机器人"
    ]
  },
  "bayesian-nash-equilibrium-coordinator": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "模型架构与训练",
      "学习方法与心理"
    ]
  },
  "technological-explosion": {
    "domain": "人文社会与成长",
    "topics": [
      "学习方法与心理"
    ]
  },
  "automated-agent-design-space-search": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "学习方法与心理"
    ]
  },
  "cultural-gene-decoding-digital-preservation": {
    "domain": "人文社会与成长",
    "topics": [
      "人文与文化",
      "RAG与检索增强"
    ]
  },
  "frontier-tech-2026-overview": {
    "domain": "芯片与算力",
    "topics": [
      "AI芯片与算力",
      "量子计算",
      "具身智能与人形机器人"
    ]
  },
  "industrial-ai-agent-2026": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "工具调用与MCP",
      "具身智能与人形机器人"
    ]
  },
  "llm-linguistics-dialect-preservation": {
    "domain": "人文社会与成长",
    "topics": [
      "人文与文化",
      "语音与多模态"
    ]
  },
  "long-context-llm-optimization-2026": {
    "domain": "智能体与工程",
    "topics": [
      "模型架构与训练",
      "RAG与检索增强",
      "智能体记忆与上下文"
    ]
  },
  "new-mass-art": {
    "domain": "人文社会与成长",
    "topics": [
      "人文与文化",
      "模型架构与训练",
      "AI监管与合规"
    ]
  },
  "postcolonial-studies-decolonization": {
    "domain": "人文社会与成长",
    "topics": [
      "人文与文化"
    ]
  },
  "scientific-knowledge-storage-reasoning-2026": {
    "domain": "智能体与工程",
    "topics": [
      "RAG与检索增强",
      "智能体框架与编排",
      "智能体记忆与上下文"
    ]
  },
  "zhongyi-zhongguo-wenhua-yititonggou": {
    "domain": "人文社会与成长",
    "topics": [
      "人文与文化"
    ]
  },
  "agent-planning-tool-orchestration": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "工具调用与MCP",
      "量子计算"
    ]
  },
  "agent-skills-and-ptc": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "模型评测与对齐",
      "工具调用与MCP"
    ]
  },
  "ai-agriculture-latest-2026": {
    "domain": "农业能源与地球",
    "topics": [
      "农业与能源",
      "大模型与前沿模型",
      "具身智能与人形机器人"
    ]
  },
  "ai-algorithms-comprehensive-guide": {
    "domain": "模型与算法",
    "topics": [
      "模型架构与训练",
      "学习方法与心理"
    ]
  },
  "ai-weather-forecasting-2026": {
    "domain": "AI for Science",
    "topics": [
      "AI气象与地球科学",
      "大模型与前沿模型"
    ]
  },
  "bayesian-decision-optimization": {
    "domain": "模型与算法",
    "topics": [
      "模型架构与训练",
      "大模型与前沿模型"
    ]
  },
  "bitnet-ternary-quantization-cpu-inference": {
    "domain": "芯片与算力",
    "topics": [
      "推理优化与端侧部署"
    ]
  },
  "forward-forward-aihwkit-analog-noise": {
    "domain": "芯片与算力",
    "topics": [
      "模型架构与训练",
      "推理优化与端侧部署",
      "AI安全与对抗"
    ]
  },
  "model-context-protocol-mcp": {
    "domain": "智能体与工程",
    "topics": [
      "工具调用与MCP",
      "智能体框架与编排",
      "AI安全与对抗"
    ]
  },
  "neuroscience-visualization": {
    "domain": "AI for Science",
    "topics": [
      "类脑与神经形态",
      "科研范式与AI4S"
    ]
  },
  "seven-neuron-models": {
    "domain": "芯片与算力",
    "topics": [
      "类脑与神经形态"
    ]
  },
  "sim2real-observation": {
    "domain": "具身智能与机器人",
    "topics": [
      "世界模型",
      "具身智能与人形机器人",
      "模型架构与训练"
    ]
  },
  "small-language-models-2026": {
    "domain": "模型与算法",
    "topics": [
      "模型架构与训练",
      "大模型与前沿模型",
      "推理优化与端侧部署"
    ]
  },
  "transformer-latest-2026": {
    "domain": "模型与算法",
    "topics": [
      "模型架构与训练",
      "推理优化与端侧部署"
    ]
  },
  "multi-graph-fusion-adaptive-learning": {
    "domain": "模型与算法",
    "topics": [
      "模型架构与训练",
      "学习方法与心理"
    ]
  },
  "reinforcement-learning-2025-2026": {
    "domain": "模型与算法",
    "topics": [
      "模型架构与训练",
      "模型评测与对齐",
      "智能体框架与编排"
    ]
  },
  "spatial-modeling-gnn": {
    "domain": "模型与算法",
    "topics": [
      "模型架构与训练"
    ]
  },
  "temporal-modeling-time-series": {
    "domain": "模型与算法",
    "topics": [
      "模型架构与训练",
      "学习方法与心理"
    ]
  },
  "ai-memory-capabilities": {
    "domain": "智能体与工程",
    "topics": [
      "智能体记忆与上下文",
      "模型架构与训练",
      "智能体框架与编排"
    ]
  },
  "ai-emergence": {
    "domain": "模型与算法",
    "topics": [
      "大模型与前沿模型",
      "模型架构与训练",
      "模型评测与对齐"
    ]
  },
  "2026-h2-economy-save-or-invest-zh": {
    "domain": "产业经济与市场",
    "topics": [
      "投资与经济"
    ]
  },
  "ai-anxiety-guide": {
    "domain": "人文社会与成长",
    "topics": [
      "学习方法与心理"
    ]
  },
  "ai-training-avoid-scams": {
    "domain": "人文社会与成长",
    "topics": [
      "综合"
    ]
  },
  "ai-will-replace-white-collar-jobs": {
    "domain": "产业经济与市场",
    "topics": [
      "就业与职业"
    ]
  },
  "blog-seo-growth-0-to-100k": {
    "domain": "人文社会与成长",
    "topics": [
      "效率工具与知识管理"
    ]
  },
  "early-rising-100-days": {
    "domain": "人文社会与成长",
    "topics": [
      "学习方法与心理",
      "效率工具与知识管理"
    ]
  },
  "feynman-technique-ai-2026": {
    "domain": "人文社会与成长",
    "topics": [
      "学习方法与心理"
    ]
  },
  "letter-to-2026-graduates": {
    "domain": "人文社会与成长",
    "topics": [
      "就业与职业",
      "学习方法与心理"
    ]
  },
  "minimalist-tool-stack": {
    "domain": "人文社会与成长",
    "topics": [
      "效率工具与知识管理",
      "智能体框架与编排"
    ]
  },
  "web3-2026-real-use-cases": {
    "domain": "产业经济与市场",
    "topics": [
      "综合"
    ]
  },
  "why-start-blogging-now": {
    "domain": "人文社会与成长",
    "topics": [
      "效率工具与知识管理",
      "学习方法与心理"
    ]
  },
  "2026-h2-economy-save-or-invest": {
    "domain": "产业经济与市场",
    "topics": [
      "投资与经济"
    ]
  },
  "ai-will-replace-white-collar-jobs-2026-analysis": {
    "domain": "产业经济与市场",
    "topics": [
      "就业与职业",
      "投资与经济"
    ]
  },
  "deep-work-2026-short-video-focus": {
    "domain": "人文社会与成长",
    "topics": [
      "学习方法与心理",
      "模型架构与训练",
      "效率工具与知识管理"
    ]
  },
  "early-rising-100-days-experiment-2026": {
    "domain": "人文社会与成长",
    "topics": [
      "学习方法与心理",
      "效率工具与知识管理"
    ]
  },
  "feynman-learning-method-ai-2026": {
    "domain": "人文社会与成长",
    "topics": [
      "学习方法与心理"
    ]
  },
  "humanoid-robot-home-2026": {
    "domain": "具身智能与机器人",
    "topics": [
      "具身智能与人形机器人"
    ]
  },
  "minimalist-app-stack-2026": {
    "domain": "人文社会与成长",
    "topics": [
      "效率工具与知识管理",
      "智能体框架与编排",
      "学习方法与心理"
    ]
  },
  "ai-10000-word-article-workflow": {
    "domain": "多模态与创作",
    "topics": [
      "AI音乐与写作",
      "效率工具与知识管理"
    ]
  },
  "ai-app-dev-knowledge-graph-2026": {
    "domain": "智能体与工程",
    "topics": [
      "RAG与检索增强",
      "智能体框架与编排"
    ]
  },
  "ai-bulk-seo-30-day-experiment": {
    "domain": "产业经济与市场",
    "topics": [
      "产业分析与市场",
      "效率工具与知识管理"
    ]
  },
  "ai-data-analysis-excel-to-charts": {
    "domain": "人文社会与成长",
    "topics": [
      "效率工具与知识管理"
    ]
  },
  "ai-image-editing-tools-2026": {
    "domain": "多模态与创作",
    "topics": [
      "AI视频与图像",
      "效率工具与知识管理"
    ]
  },
  "ai-image-generators-ultimate-comparison": {
    "domain": "多模态与创作",
    "topics": [
      "AI视频与图像",
      "模型评测与对齐",
      "效率工具与知识管理"
    ]
  },
  "ai-music-generation-suno-vs-udio-2026": {
    "domain": "多模态与创作",
    "topics": [
      "AI音乐与写作"
    ]
  },
  "ai-personal-knowledge-base-2026": {
    "domain": "人文社会与成长",
    "topics": [
      "效率工具与知识管理",
      "RAG与检索增强"
    ]
  },
  "ai-search-vs-google-2026": {
    "domain": "人文社会与成长",
    "topics": [
      "效率工具与知识管理",
      "RAG与检索增强"
    ]
  },
  "ai-solo-social-media-sop-2026": {
    "domain": "人文社会与成长",
    "topics": [
      "效率工具与知识管理",
      "智能体框架与编排",
      "AI音乐与写作"
    ]
  },
  "ai-subscription-bill-2026": {
    "domain": "人文社会与成长",
    "topics": [
      "效率工具与知识管理"
    ]
  },
  "ai-video-generation-2026-sora-kling-runway": {
    "domain": "多模态与创作",
    "topics": [
      "AI视频与图像",
      "AI音乐与写作"
    ]
  },
  "chatgpt-vs-claude-vs-gemini-2026": {
    "domain": "模型与算法",
    "topics": [
      "大模型与前沿模型",
      "效率工具与知识管理"
    ]
  },
  "fine-tune-ai-model-complete-guide-2026": {
    "domain": "模型与算法",
    "topics": [
      "模型架构与训练",
      "推理优化与端侧部署"
    ]
  },
  "local-llm-deployment-guide-llama4-qwen3": {
    "domain": "模型与算法",
    "topics": [
      "推理优化与端侧部署",
      "大模型与前沿模型",
      "AI安全与对抗"
    ]
  },
  "notion-ai-second-brain-2026": {
    "domain": "人文社会与成长",
    "topics": [
      "效率工具与知识管理",
      "智能体框架与编排"
    ]
  },
  "notion-ai-second-brain-guide": {
    "domain": "人文社会与成长",
    "topics": [
      "效率工具与知识管理"
    ]
  },
  "python-ai-customer-service-bot": {
    "domain": "智能体与工程",
    "topics": [
      "RAG与检索增强",
      "工具调用与MCP"
    ]
  },
  "energy-climate-industry-report": {
    "domain": "农业能源与地球",
    "topics": [
      "农业与能源",
      "产业分析与市场"
    ]
  },
  "chenyuan-research-collection": {
    "domain": "人文社会与成长",
    "topics": [
      "人文与文化"
    ]
  },
  "ai-agent-industry-report-2025-2026": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "产业分析与市场"
    ]
  },
  "energy-manufacturing-trends-2026h1": {
    "domain": "农业能源与地球",
    "topics": [
      "农业与能源"
    ]
  },
  "llm-knowledge-automation": {
    "domain": "模型与算法",
    "topics": [
      "大模型与前沿模型",
      "产业分析与市场"
    ]
  },
  "economic-policy-ai-econometrics": {
    "domain": "产业经济与市场",
    "topics": [
      "投资与经济",
      "AI监管与合规"
    ]
  },
  "biological-plasticity-mechanisms": {
    "domain": "芯片与算力",
    "topics": [
      "类脑与神经形态"
    ]
  },
  "ai-humanities-integration": {
    "domain": "人文社会与成长",
    "topics": [
      "人文与文化"
    ]
  },
  "market-trends-mar-2026": {
    "domain": "产业经济与市场",
    "topics": [
      "产业分析与市场"
    ]
  },
  "global-value-chain-resilience": {
    "domain": "产业经济与市场",
    "topics": [
      "产业分析与市场",
      "模型评测与对齐",
      "AI安全与对抗"
    ]
  },
  "global-industry-outlook-2026": {
    "domain": "产业经济与市场",
    "topics": [
      "产业分析与市场",
      "效率工具与知识管理"
    ]
  },
  "global-tech-breakthrough-2025-2026": {
    "domain": "芯片与算力",
    "topics": [
      "量子计算"
    ]
  },
  "market-trends-dec-2025": {
    "domain": "产业经济与市场",
    "topics": [
      "产业分析与市场"
    ]
  },
  "2026-12-27-ai-red-teaming-system": {
    "domain": "治理安全与伦理",
    "topics": [
      "AI安全与对抗",
      "模型评测与对齐"
    ]
  },
  "fewshot-changeover-offline-calibration": {
    "domain": "智能体与工程",
    "topics": [
      "智能体框架与编排",
      "产业分析与市场"
    ]
  },
  "shuangxian-dual-line-accessibility": {
    "domain": "多模态与创作",
    "topics": [
      "AI视频与图像",
      "AI安全与对齐"
    ]
  },
  "glm-pricing-workbench-runtime-constraints": {
    "domain": "产业经济与市场",
    "topics": [
      "产业分析与市场",
      "AI监管与合规"
    ]
  },
  "roi-takt-simulator-accounting-per-station": {
    "domain": "产业经济与市场",
    "topics": [
      "产业分析与市场",
      "农业与能源"
    ]
  },
  "reproducibility-checklist-mechanical-audit": {
    "domain": "治理安全与伦理",
    "topics": [
      "AI安全与对齐",
      "模型评测与对齐"
    ]
  },
  "product-mvp-definition-and-acceptance": {
    "domain": "人文社会与成长",
    "topics": [
      "效率工具与知识管理",
      "学习方法与心理"
    ]
  },
  "lac-reference-anti-false-green": {
    "domain": "多模态与创作",
    "topics": [
      "AI视频与图像",
      "模型架构与训练"
    ]
  },
  "2027-01-01-tokenarb-asymmetric-test-time-scaling": {
    "domain": "智能体与工程",
    "topics": [
      "推理优化与端侧部署",
      "智能体框架与编排"
    ]
  },
  "2027-01-01-freeinference-serving-agents-with-agents": {
    "domain": "芯片与算力",
    "topics": [
      "AI芯片与推理优化",
      "推理优化与端侧部署"
    ]
  },
  "2027-01-01-mars-serving-configuration-search": {
    "domain": "芯片与算力",
    "topics": [
      "AI芯片与推理优化",
      "产业分析与市场"
    ]
  },
  "2027-01-01-knit-set-selection-retrieval": {
    "domain": "智能体与工程",
    "topics": [
      "RAG与检索增强",
      "模型评测与对齐"
    ]
  },
  "2027-01-01-agent-arena-rct-agent-evaluation": {
    "domain": "智能体与工程",
    "topics": [
      "模型评测与对齐",
      "产业分析与市场"
    ]
  },
  "2027-01-01-lifearcbench-personal-agent": {
    "domain": "智能体与工程",
    "topics": [
      "模型评测与对齐",
      "智能体框架与编排"
    ]
  },
  "2027-01-01-parry-multi-turn-safety-selfplay": {
    "domain": "治理安全与伦理",
    "topics": [
      "AI安全与对齐",
      "模型评测与对齐"
    ]
  },
  "2027-01-01-auditmatml-materials-discovery-fdr": {
    "domain": "AI for Science",
    "topics": [
      "AI制药与材料",
      "模型评测与对齐"
    ]
  },
  "2027-01-01-mochi2-next-frame-world-model": {
    "domain": "具身智能与机器人",
    "topics": [
      "具身智能与机器人",
      "AI视频与图像"
    ]
  },
  "2027-01-01-circuitperturb-circuit-certification": {
    "domain": "模型与算法",
    "topics": [
      "模型评测与对齐",
      "AI安全与对齐"
    ]
  },
  "2027-01-01-atlas2-ai-diffusion-broad-shallow": {
    "domain": "产业经济与市场",
    "topics": [
      "产业分析与市场",
      "效率工具与知识管理"
    ]
  },
  "2027-01-01-bend2-dna-design-benchmark": {
    "domain": "AI for Science",
    "topics": [
      "AI制药与材料",
      "模型评测与对齐"
    ]
  }
}

# 鼓楼 Gulou（`gulou-core`）

> **「鼓楼」谐音 *grow*（成长）**，同时也是项目作者出生、成长并生活的地方；拨浪鼓 Logo 寄托着童年的声音。

[![Website](https://img.shields.io/badge/Website-gulou.school-2f855a)](https://gulou.school)
[![License: CC BY-SA 4.0][cc-by-sa-shield]][cc-by-sa]

[cc-by-sa-shield]: https://img.shields.io/badge/License-CC%20BY--SA%204.0-lightgrey.svg
[cc-by-sa]: https://creativecommons.org/licenses/by-sa/4.0/

## 项目定义与初心

### 我们在做什么？

学校教育侧重普适通识，很难照顾到每个孩子不同的气质、节奏与天赋火花。

**鼓楼的定位，是在学校教育之外，借助 AI 对孩子的成长进行更多元、差异化的教育路线探索；长期而言，希望构建一套能够陪伴并支撑人一生完整成长轨迹的知识与 AI 助手底座。**

本仓库（`gulou-core`）是整个体系的**开源知识底座**：把分散在儿科指南、发展心理学与教育研究中的权威知识，整理成人人看得懂、低焦虑、可核对出处，同时也方便 AI Agent 消费的结构化 Markdown 文档与静态知识网站（[gulou.school](https://gulou.school)）。

### 为什么从育儿入手？

因为项目作者近期刚刚成为一名新手爸爸。

从最贴身、最真实的育儿现场出发，希望借助循证知识与 AI 工具辅助孩子成长——先把 **0–3 岁新手照料**做扎实，再顺着孩子长大的时间线，打通 **3–18 岁分龄育儿、个体特质画像、7 大青少年差异化探索与全龄英语视野**，并逐步延伸向成年与老年阶段。

---

## 当前内容规模（229 篇公开文档）

全站所有正文均采用去 AI 味短句精修、明确安全红线与权威出处，并统一由 VitePress 构建为可检索的系统目录：

| 板块 | 当前内容 | 入口 |
| --- | --- | --- |
| **0–3 岁新手父母完整指南** | 产前至三岁 **15 章成长主线** + **28 篇**日常护理（含发热惊厥、辅食护齿、疫苗、居家安全）、身体能力与认知心理专题 + 急症求助卡 | [0–3 岁总览](stages/家庭期（25-45岁）/育儿指导/0-3岁/_index.md) · [母婴急症卡](stages/家庭期（25-45岁）/育儿指导/emergency-safety.md) |
| **3–18 岁分龄育儿与父母支持** | 覆盖 3–6、6–9、9–12、12–14、14–18 岁（含幼小衔接、分流抗挫、校园欺凌/网暴、新高考选科、防电子烟/寄宿健康、AI 学习）+ **15 篇父母自身支持** + 分龄书单与玩教具 | [0–18 岁育儿总览](stages/家庭期（25-45岁）/育儿指导/_index.md) · [父母支持](stages/家庭期（25-45岁）/育儿指导/父母自身/_index.md) |
| **青春期本人指南（14–18 岁）** | 面向青少年自己的平视视角：自我探索四章、身体精力、情绪自救、同伴与恋爱法律边界、学业与沟通 | [青春期本人指南](stages/青春期（14-18岁）/_index.md) |
| **个体特质与学习画像（5 篇）** | 拒绝 MBTI / 固定学习风格（VARK）伪科学贴标签，从切入通道、能量节奏、内在驱动与异步发展看懂每个孩子 | [学习画像总览](paths/learning/profiles/_index.md) |
| **7 大青少年差异化探索（6–18 岁）** | 数理编程 AI、动手制造工程、表达写作人文、自然科学博物、视觉艺术音乐、运动竞技户外、财商社会参与——每领域均分 6–9 / 9–12 / 12–18 岁微项目与职业视野 | [差异化探索总览](interests/_index.md) |
| **语言与英语全球视野（0 岁–成年）** | 0–12 岁中文母语发展（3 阶）+ 0 岁到成年 4 阶英语与全球视野路线 | [语言与英语视野](interests/language/_index.md) |
| **其他人生阶段与证据库** | 大学、职场、家庭、中年概览 + 老年期[脑健康与认知保持](stages/老年期（60+岁）/认知保持/brain-health-01.md) + 权威参考文献与证据分级框架 | [人生阶段](stages/_index.md) · [资料与证据库](references/_index.md) |

---

## AI 消费接口与开放边界

`gulou-core` 遵循 **Open-Core（开放知识内核）** 边界：

- **公开在本仓库（`gulou-core`）**：通用成长知识、分龄与差异化探索指南、权威引用、公开的 `agent_use` / `publish_meta` 结构化元数据规范，以及构建时自动导出的静态只读索引：
  - **全站静态知识索引**：[`https://gulou.school/api/knowledge-index.json`](https://gulou.school/api/knowledge-index.json)（含全部公开页面的 `canonical_url`、`scope_domain`、`tags`、`references`、`agent_use` 与内容分发卡片字段，供私有 Agent、内容 bot 与未来互动社区消费）。
- **严格隔离在私有仓库与后端**：任何个人用户画像、真实家庭/儿童隐私记录、商业化与多平台互动 Agent 编排均不进入本公开仓库。

---

## 本地开发、构建与校验

### `website/` — VitePress 静态站点构建

网站基于 **VitePress** 构建，`scripts/prepare-docs.mjs` 负责从仓库根目录同步 Markdown、重写内部链接、按中文逻辑顺序生成侧边栏与 `/directory` 全站目录、并导出 `/api/knowledge-index.json`。

```bash
cd website
npm ci
npm run dev       # 本地预览（热更新）
npm run build     # 准备文档并构建生产站点到 website/site/
npm run verify    # 校验搜索索引、全站侧边栏 HTML 覆盖与 knowledge-index.json
```

检查文档可读性（短句、段落长度与去 AI 味规范）：

```bash
node website/scripts/check-readability.mjs <relative-markdown-paths...>
```

生产发布由 `.github/workflows/deploy.yml` 自动部署至 GitHub Pages（[gulou.school](https://gulou.school)）；`website/site/` 与 `website/content/` 不纳入版本控制。

### `word/` — Word 文档导出

将 Markdown 内容导出为 `.docx` 格式便于离线阅读或打印：

```bash
cd word
npm install
npm run build
```

---

## 内容原则与参与贡献

- **循证克制**：医学、安全与心理敏感内容优先参照 WHO、AAP、CDC、NHS、国家卫健委、教育部及同行评议文献，明确区分“正常个体差异”“家庭可试做法”与“必须专业求助红线”，绝不替代医生或专业评估。
- **诚实标注状态**：未完成临床专家逐条审定的正文保持 `review_status: draft` 标注。
- **欢迎参与**：发现事实谬误、希望补充权威出处或共建后续阶段（大学、职场、中年、老年等），欢迎阅读 [CONTRIBUTING.md](CONTRIBUTING.md) 并提交 Issue 或 PR。详细演进规划见 [roadmap.md](roadmap.md)。

## 许可协议

采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 许可协议。

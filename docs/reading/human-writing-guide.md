# 鼓楼内容“去 AI 味”写作规范

写给所有参与 `gulou-core` 编写与修订的作者（以及 AI 助手）。

**标杆样文**：改写任何篇章前，先通读一遍 [第六章：回家第一周](../../paths/parenting/new-parent/06-first-week.md)，对齐语气、节奏和排版结构。

---

## 一、核心原则：想象你在半夜两点帮朋友

读者打开鼓楼，通常正累着、急着或心里没底。你不是在写教科书、公文或法务免责说明书，而是像一个有经验、靠谱的朋友坐在桌对面，**先把最要紧的事说清，再给最省力的下一步动作**。

---

## 二、5 条硬规则（必须遵守，可自动检查）

### 1. 把安全红旗、术语和免责从正文段落里拆出来
- **紧急求助红旗**：统一放进 `> [!CAUTION] ...` 警示块（VitePress 和 GitHub 原生渲染为红色警示框，Word/Agent 正常降级为引用块）。
- **当天就医/注意观察**：放进 `> [!WARNING] ...`。
- **实用清单/速查卡片**：放进 `> [!TIP] ...`。
- **名词解释**（如“直肠测温”“恶露”“含接”）：用简短括号一句带过，或放进 `<details><summary>名词小贴士：...</summary></details>`，**绝不在紧急警告中间插一整句教科书定义**。
- **整站免责声明**：已统一由网站顶部元信息条承担，正文里**不要反复写**“本文尚待专家复核”“不替代临床诊疗”“不构成诊断标准”。

### 2. 砍掉防御性否定套话
少解释“这不是什么”，直接说“该怎么做”。
- 单篇尽量不超过 **2 次** `不等于 / 不代表 / 不替代 / 不构成 / 不意味着 / 不保证 / 不要求 / 不把……当成`；
- 单篇最多 **1 次** `不是……而是……` 或 `而不是`。

| 典型 AI 味写法（禁止） | 人话改法（推荐） |
|---|---|
| 交班卡记录示例中的时间只是为了说明怎样说清楚，不是推荐作息表。 | 交班卡只记 4 件事，照着写就行。 |
| 第一周的结束不是“稳定达标”。 | 第一周结束时，生活不会突然变“规律”，这完全正常。 |
| 情绪调节不是把哭闹藏起来，而是让孩子在成人支持下回到安全、能继续生活的位置。 | 孩子发脾气时，先保证安全，再陪他慢慢缓过来，别急着让他立刻闭嘴。 |

### 3. 短句 + 列表，消灭“纯黑密文墙”
- **平均句长控制在 20–26 字**，单句尽量不超过 35 字；
- **单段不超过 3–4 行**（约 100–140 字），禁止 180 字以上大段；
- 凡是超过 **3 项并列内容**（症状、准备物、步骤、交班项），**必须改成无序/有序列表或表格**，禁止用分号压成一整段。

### 4. 用具体的人和动作，禁用抽象元语言
删掉没人会说出口的词：
- 禁用：`共同的观察语言`、`形成可交接的循环`、`把支持放进下一次生活`、`让任务有开始、进行和收尾`、`能力关卡`、`稳定达标`。
- 删掉每章末尾像中小学语文作业一样的 `### 理解检查`。

### 5. 严守医学与安全事实，不增删阈值
去 AI 味只改表达和结构，**绝不削弱或篡改任何医学安全阈值**（如 3 个月内肛温 ≥ 38°C 立即就医、24 小时内黄疸、大出血、产后精神危象不独处等）。

---

## 三、分批推进计划（严禁一次刷 185 篇）

每次只改 **3–5 篇**，每篇改完跑一次自动可读性检查 + 人工通读 2 分钟确认语气：

1. **第一批（新手父母最急用的前 6 章 — 已全部完成并通检）**
   - `paths/parenting/new-parent/01-before-birth.md` ✅
   - `paths/parenting/new-parent/02-ready-for-hospital.md` ✅
   - `paths/parenting/new-parent/03-birth-day.md` ✅
   - `paths/parenting/new-parent/04-first-day.md` ✅
   - `paths/parenting/new-parent/05-going-home.md` ✅
   - `paths/parenting/new-parent/06-first-week.md` ✅（标杆样文）
2. **第二批（0–3 岁核心日常护理 8 篇 — 已全部完成并通检，YAML / `agent_use` 零改动）**
   - `stages/家庭期（25-45岁）/育儿指导/0-3岁/日常护理/crying-checklist-01.md` ✅
   - `stages/家庭期（25-45岁）/育儿指导/0-3岁/日常护理/feeding-guide-01.md` ✅
   - `stages/家庭期（25-45岁）/育儿指导/0-3岁/日常护理/burping-guide-01.md` ✅
   - `stages/家庭期（25-45岁）/育儿指导/0-3岁/日常护理/newborn-sleep-01.md` ✅
   - `stages/家庭期（25-45岁）/育儿指导/0-3岁/日常护理/holding-newborn-01.md` ✅
   - `stages/家庭期（25-45岁）/育儿指导/0-3岁/日常护理/diaper-changing-01.md` ✅
   - `stages/家庭期（25-45岁）/育儿指导/0-3岁/日常护理/colic-relief-01.md` ✅
   - `stages/家庭期（25-45岁）/育儿指导/0-3岁/日常护理/bathing-care-01.md` ✅
3. **第三批（第 7–9 章 + 产后调适与 0–3 发展基础 5 篇 — 已全部完成并通检，YAML / `agent_use` 零改动）**
   - `paths/parenting/new-parent/07-recovery-and-rhythm.md` ✅
   - `paths/parenting/new-parent/08-reading-baby-signals.md` ✅
   - `paths/parenting/new-parent/09-care-and-connection.md` ✅
   - `stages/家庭期（25-45岁）/育儿指导/父母自身/产后调适/sleep-deprivation-01.md` ✅
   - `stages/家庭期（25-45岁）/育儿指导/父母自身/产后调适/postpartum-depression-01.md` ✅
   - `stages/家庭期（25-45岁）/育儿指导/父母自身/产后调适/parental-wellbeing-01.md` ✅
   - `stages/家庭期（25-45岁）/育儿指导/0-3岁/认知与心理/attachment-01.md` ✅
   - `stages/家庭期（25-45岁）/育儿指导/0-3岁/身体能力/gross-motor-01.md` ✅
4. **第四批（新手父母主线入口 + 第 10–15 章 — 至此 15 章主线 100% 完成并通检）**
   - `paths/parenting/new-parent/_index.md` ✅
   - `paths/parenting/new-parent/10-six-weeks-to-three-months.md` ✅
   - `paths/parenting/new-parent/11-three-to-six-months.md` ✅
   - `paths/parenting/new-parent/12-six-to-twelve-months.md` ✅
   - `paths/parenting/new-parent/13-twelve-to-eighteen-months.md` ✅
   - `paths/parenting/new-parent/14-eighteen-to-twenty-four-months.md` ✅
   - `paths/parenting/new-parent/15-twenty-four-to-thirty-six-months.md` ✅
5. **其余篇章**
   - 暂不批量重刷，按实际阅读反馈与优先级逐批推进。

---

## 四、改完后自检命令

```bash
cd gulou-core/website
npm run check:readability -- ../paths/parenting/new-parent/06-first-week.md
```

---
id: 0-3-dailycare-sleep-01
stage: 0-3
track: core
domain: daily-care
topic: 新生儿睡眠
age_range: 0-6m
difficulty: foundational
review_status: draft
content_type: care-guide
evidence_level: mixed
prerequisites: []
next_topics: [0-3-dailycare-feeding-01, 0-3-dailycare-colic-01, parenting-sleep-deprivation-01]
references:
  - "American Academy of Pediatrics. (2022). Safe Sleep Recommendations. Pediatrics, 150(1). https://www.healthychildren.org/English/news/Pages/safe-sleep-back-is-best-avoid-soft-bedding-inclined-surfaces-and-bedsharing.aspx"
  - "American Academy of Pediatrics. When to Call Emergency Medical Services (EMS) for Your Child. https://www.healthychildren.org/English/health-issues/injuries-emergencies/Pages/When-to-Call-Emergency-Medical-Services-EMS.aspx"
  - "American Academy of Pediatrics. Fever and Your Baby. https://www.healthychildren.org/English/health-issues/conditions/fever/Pages/Fever-and-Your-Baby.aspx"
  - Mindell, J. A., et al. (2006). Behavioral treatment of bedtime problems and night wakings in infants. Sleep, 29(10), 1263-1276.
  - Galland, B. C., et al. (2012). Normal sleep patterns in infants and children. Sleep Medicine Reviews, 16(3), 213-222.
tags: [睡眠, 新生儿, 哄睡, 安全睡眠, 作息]
related_prompts: [0-3-dailycare-colic-01, 0-3-dailycare-feeding-01, parenting-sleep-deprivation-01]
agent_use:
  primary_user: parent
  applies_to:
    age_range: 0-6m
    stage: 新生儿期
  intent_triggers:
    - 用户担心宝宝睡眠太短或放下就醒
    - 用户报告昼夜颠倒、夜醒频繁或哄睡困难
    - 用户因睡眠问题感到崩溃
  growth_tasks:
    - 建立安全睡眠环境
    - 观察睡眠信号和清醒状态
    - 初步建立昼夜节律
  observable_signals:
    - 放下就醒
    - 单次睡眠时间较短
    - 白天睡得多、晚上清醒
    - 需要抱睡或摇睡
  measurable_indicators:
    - 每天总睡眠时长
    - 夜间最长连续睡眠时长
    - 从醒来到出现困倦信号的大致时长
    - 父母夜间连续睡眠时长
  suggested_actions:
    - 从睁眼开始观察状态和睡眠信号，不用固定分钟数强行哄睡
    - 夜间喂奶保持低光、低互动、低刺激
    - 每次睡眠前检查仰卧、平坦坚实表面和床上无松散物品
  urgent_red_flags:
    - 呼吸困难、脸色发青或灰白、异常嗜睡、难以唤醒或没有反应
  red_flags:
    - 喂养明显减少、尿量明显减少或体重增长受到影响
    - 反复出现异常呼吸但此刻没有明显呼吸困难，持续无法安抚，或照料者认为状态明显不对
    - 3 个月及以下婴儿直肠温度达到 38°C 或以上，立即联系儿科医生或当地医疗服务
  review_questions:
    - 这周宝宝最长连续睡眠有多久？
    - 最容易错过的睡眠信号是什么？
    - 夜间流程中哪一步最难坚持？
    - 照料者是否获得过一段不被打断的休息？
  four_week_goals:
    - 在四周内建立可重复的安全睡眠观察与响应节奏
  weekly_actions:
    - 从睁眼开始记录状态和睡眠信号，不用固定分钟数强行哄睡
    - 每次入睡前检查仰卧、平坦坚实表面和床上无松散物品
    - 夜间喂奶保持低光、低互动和低刺激
    - 汇总四周记录，保留最容易执行且最有帮助的睡眠步骤
  weekly_metrics:
    - 记录从醒来到开始安抚的大致过程，不把分钟数当作目标
    - 记录当天符合安全睡眠检查的入睡次数
    - 记录夜间最长连续睡眠时长
    - 记录当时更容易执行、让照料者感觉有帮助的步骤及父母获得的最长连续睡眠时长
---

# 新生儿睡眠

宝宝好不容易在怀里睡着，你屏住气放进婴儿床，手刚抽出来，他又睁开了眼。连着几次下来，你开始怀疑自己根本不会哄睡。

先放宽心：**放下就醒非常常见，不是你没哄好。** 新生儿睡眠天生零碎。这一页帮你立住安全睡床底线、看懂常见现象；如果大人困到抱不稳，立刻换人或把宝宝放回独立小床。

> [!CAUTION] 遇到以下情况，立刻呼叫急救
> - 呼吸困难、喘不上气；
> - 嘴唇、脸或皮肤发蓝、发紫或发灰；
> - 异常嗜睡、叫不醒、没反应或反应越来越差。
>
> 别当成“只是太困”继续观察，保持安全姿势立刻呼叫急救并听调度指引。参考 [AAP 儿童急救指南](https://www.healthychildren.org/English/health-issues/injuries-emergencies/Pages/When-to-Call-Emergency-Medical-Services-EMS.aspx)。

> [!WARNING] 遇到以下情况，尽快联系儿科或儿保
> - 3 个月以内宝宝，肛温达到 **38°C 或以上**（即使看起来没有其他症状，参考 [AAP 婴儿发热](https://www.healthychildren.org/English/health-issues/conditions/fever/Pages/Fever-and-Your-Baby.aspx)）；
> - 吃奶明显变少、湿尿布明显变少，或体重没按预期长；
> - 反复呼吸异常、怎么都哄不住，或你直觉状态明显不对。

## 一、每次放下睡前，过一遍安全睡眠 7 条

美国儿科学会降低婴儿猝死综合征（SIDS）风险的核心建议：

- **仰卧睡**：每次睡觉都仰卧，直到 1 岁。
- **床面平坦结实**：用婴儿床、摇篮或游戏床，床垫平坦坚实、不倾斜。
- **床上清空**：不放枕头、松散被褥、毛绒玩具、床围或定位枕。
- **同室不同床**：至少前 6 个月睡在父母房间的独立小床里，不和大人同床。
- **包裹守底线**：一出现尝试翻身的苗头就停用襁褓；不用加重襁褓或加重睡袋。
- **别捂太热**：按室温穿盖，别用厚布或被子遮住头脸。
- **坐具不是睡床**：汽车座椅、推车、摇椅都不能当日常睡觉的地方。

## 二、为什么刚放下就醒？这正常吗？

正常。放下就醒、白天睡得多、晚上清醒、一次只睡半小时、睡梦里哼唧扭动、要抱着才能睡，在新生儿期都很常见。

**为什么一放下就醒？** 怀里又暖又贴身，小床又凉又平，温度、触感和姿势一下全变，新生儿很容易惊醒，并不是故意粘人。比起盯着“一次睡了多少分钟”，更该看：**吃奶正常吗？尿量够吗？醒着精神好吗？体重长得好吗？**

打哈欠、揉眼、躲目光时，先顺手看喂没喂、尿布湿没湿。饿了就喂，困了就调暗灯光和声音、温和安抚。别为了卡“清醒 45 分钟”硬哄睡，也别把每次大哭都怪成“过度疲劳”。

## 三、可以试试的安抚办法：5S

在**宝宝清醒、且大人全程看着**的前提下，可以挑一两步试试。宝宝抗拒或大人累了就停，绝不摇晃，也不让宝宝侧着或趴着无人看护睡着：

| 步骤 | 做法 | 安全底线 |
|---|---|---|
| **① Swaddle（包裹）** | 还没翻身迹象时用合身襁褓 | 放下睡觉必须仰卧；有翻身苗头立刻停；不用加重襁褓 |
| **② Side/Stomach（侧抱/俯抱）** | 清醒时抱在怀里短暂侧抱或俯抱 | **只在怀里安抚，放下睡觉必须仰卧** |
| **③ Shush（嘘声/白噪音）** | 轻声嘘，或用稳定白噪音 | 别贴着耳朵放，音量别盖过哭声，按安全距离放 |
| **④ Swing（轻柔晃动）** | 怀里小幅度平稳轻晃身体 | 只稳稳移动身体，不晃头，**绝不剧烈摇晃** |
| **⑤ Suck（吸吮）** | 合适时用安抚奶嘴 | 不硬塞、不拿奶嘴顶喂奶；睡着掉了不用老塞回去 |

> [!TIP] 一次只试 1 招，不用 5 步全套上
> 这些步骤没有固定顺序。试一步看一会，有效就停，没效换个方向；大人困了就把宝宝仰卧放回婴儿床。

## 四、白天和晚上，这样帮宝宝分清昼夜

不用急着定几点睡几点起，先把白天和夜里的氛围拉开：

| 时段 | 做什么 | 不做什么 |
|---|---|---|
| **白天清醒时** | 拉开窗帘见自然光，家里正常说话走动 | 不用为了哄睡整天踮脚静音 |
| **夜间醒来时** | 开小夜灯、压低声音，只管喂奶、拍嗝、换尿布 | 不逗玩、不长时间聊天互动 |

> [!TIP] 避开两个常见坑
> - **“白天少睡，晚上就能多睡”**：常常适得其反。新生儿累过头反而更难入睡，白天困了照样让他睡。
> - **一哼唧就立刻抱起来**：宝宝浅睡眠时动两下、出声很正常。只要呼吸脸色都好，先站旁边看半分钟，说不定自己又睡着了。

## 推荐资源

- **书籍**：《The Happiest Baby on the Block》（Harvey Karp，5S 安抚法详解）、《美国儿科学会育儿百科》（安全睡眠章节）
- **官方资料**：[美国儿科学会：安全睡眠建议](https://www.healthychildren.org/English/news/Pages/safe-sleep-back-is-best-avoid-soft-bedding-inclined-surfaces-and-bedsharing.aspx)、[美国儿科学会：如何保持婴儿睡眠安全](https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/A-Parents-Guide-to-Safe-Sleep.aspx)

## 延伸探索

- [肠胀气应对](colic-relief-01.md) — 如果哭闹和腹部不适同时出现，可以从这里继续排查
- [喂养实操](feeding-guide-01.md) — 睡眠观察需要和喂养、排尿及体重情况一起看
- [新手父母心理调适](../../父母自身/产后调适/parental-wellbeing-01.md) — 睡眠剥夺会影响情绪和照护，父母也需要支持

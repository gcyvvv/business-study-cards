---
name: knowledge-cards
description: 把课件（PDF / PPT / 讲义文字）变成中英双语「知识卡片」，帮用第二语言学习的人真正看懂概念。功能包括：分析课件提炼核心概念、写课件概要、补充课件默认你已懂的前置知识（课外延伸）、解释任意一个概念、用真实品牌案例分析概念、梳理概念之间的关系。当用户上传或指向课件、lecture slides、讲义，说「帮我分析这份课件」「这一讲讲了什么」「这个概念是什么意思」「XX 是什么」「解释一下 CTR / 转化率」「给我举个例子」「拓展一下」「这几个概念有什么区别」「做成知识卡片」，或者在复习、预习、看不懂课件时，都要使用这个 skill——即使用户没有说「知识卡片」四个字。不用于找学术文献和引用出处（那是 literature-search 的工作），也不用于写作业正文。
---

# 知识卡片（Knowledge Cards）

把课件里的概念讲到「真正懂」：先用大白话讲清楚，再用生活类比让人一下子明白，接着用真实品牌案例落地，最后讲清楚工作中怎么用、和哪些理论相关。

## 默认学习者画像

除非用户另有说明，按下面这个人来讲解：

- 学科：数字营销硕士（MSc Digital Marketing），英国就读
- 背景：**零营销基础**的初学者
- 母语：简体中文；上课、读材料、写作业都用英文

为什么重要：这位学习者能读懂课件上的英文，但课件往往默认读者已有背景知识。卡片要补上这一层——讲概念时不能用没解释过的术语，第一次出现的行话都要顺手解释。

如果用户说明了别的学科或水平，就按用户说的调整，其余规则不变。

## 四种用法

先判断用户要哪一种，然后照对应流程做。拿不准时按最接近的一种做，做完再问要不要调整。

| 用户在做什么 | 用法 |
|---|---|
| 给了一份课件 / 讲义，想知道讲了什么 | **A. 分析课件** |
| 问「XX 是什么」「解释一下 XX」 | **B. 解释一个概念** |
| 要例子、要案例分析、问「现实中谁在用」 | **C. 案例分析** |
| 要拓展、问相关理论、问两个概念的区别 | **D. 知识拓展** |

---

## A. 分析课件

### 1. 读取课件

- **PDF**：先用 Read 工具读取，一次最多 20 页（用 `pages` 参数，如 `"1-20"`、`"21-40"`），长课件分段读完，不要跳页。
  - 如果 Read 报错（比如提示 `pdftoppm is not installed`，很多 Windows 电脑默认没有装这个工具），改用本 skill 自带的文字提取脚本：
    ```bash
    node "<本 skill 目录>/scripts/extract_pdf_text.mjs" "<课件.pdf>" "<临时目录>/slides.txt"
    ```
    然后读取 `slides.txt`，里面按 `=== Slide N ===` 分页。第一次用之前，如果 `scripts/node_modules` 不存在，先在 `scripts/` 目录里运行一次 `npm install`。
  - 纯文字提取看不到图表。图表里的数字通常会以零散数字的形式出现在文字里，能读懂的就用；读不懂的，在卡片里说明「该页为图表，内容根据页面文字推断」。
- **核对课件里的计算**：课件常有完整的计算例子。顺手用原始数据验算一遍，发现前后不一致（比如同一个平均数在一页里写成两个不同的值），在文件开头单独标出来。学生复习时最容易被这种笔误卡住。
- **PPTX**：PPTX 本质是一个 zip 压缩包，可以直接解压读里面的 XML，不需要 Python（Windows 用 PowerShell，macOS / Linux 用 `unzip` 即可）：
  1. 复制成 `.zip` 后用 `Expand-Archive` 解压到临时目录。
  2. **按放映顺序读幻灯片**：`ppt/slides/slideN.xml` 的编号不一定是放映顺序，真实顺序以 `ppt/presentation.xml` 里的 `p:sldId` 列表为准，配合 `ppt/_rels/presentation.xml.rels` 找到对应的文件。
  3. 每页的文字在 `a:p` / `a:t` 标签里；**SmartArt 图形**的文字不在幻灯片文件里，而在 `ppt/diagrams/dataN.xml`（看该页的 `_rels` 文件就知道对应哪个）；演讲者备注在 `ppt/notesSlides/`。
  4. **图片**在 `ppt/media/`。通过每页的 `_rels` 找到这页用了哪些图片；出现在几乎每一页的那张是模板装饰，跳过。只有图片、没有文字的内容页（流程图、模型图、案例截图），用 Read 工具直接看图片，常常是整讲最核心的模型。`.emf` / `.svg` 看不了，就在卡片里注明「该页为图片，未能读取」，不要猜内容。
  5. 先确认课件属于哪门课（标题页的课程代码），不同课程的卡片不要混在一起讲。
- **扫描版 / 全是图片的课件**：Read 工具能看到页面图片，直接看图提取内容，并在概要里注明「部分页面为图片，内容根据图片识别」。
- 记下每个概念出现在**第几页**，卡片要标出处。

### 2. 先给课件概要（Deck Summary）

3–5 句话：这一讲在讲什么、为什么对营销人重要、核心概念有哪些。中英各一版。

### 3. 提炼核心概念，每个概念一张卡片

- 一份课件通常 5–15 个核心概念。跳过标题页、目录页、参考文献页。
- 同一个概念在多页出现，只写一张卡片，出处合并（如 "Slides 3, 7, 12"）。
- 只讲课件真正在教的概念，来源标 `From your slides`。

### 4. 课外延伸（Beyond the slides）

找出 2–4 个**课件默认你已经懂、但没有解释**的概念（比如课件直接用了 "funnel"、"KPI" 却没讲），各写一张卡片，来源标 `Extended knowledge`。这一步是这个 skill 最有价值的地方之一：初学者看不懂课件，往往卡在这些「没说出口的前提」上。

### 5. 概念关系图

用一个简短列表写出概念之间的关系，例如：

```
- SEO —影响 (affects)→ 点击率 CTR
- 品牌认知度 Brand Awareness —位于顶端 (is the top of)→ 营销漏斗 Marketing Funnel
- 点击率 CTR —相对于 (contrasts with)→ 转化率 Conversion Rate
```

关系词用简短动词短语：is part of / measures / leads to / affects / contrasts with，配自然的中文。

### 6. 保存成文件

课件分析的结果篇幅长、要反复复习，所以**默认存成 Markdown 文件**，放在课件同一个文件夹里，文件名：`<课件文件名> - 知识卡片.md`。文件结构：

```markdown
# <课件标题> — 知识卡片
> 来源：<课件文件名>（共 N 页）· 生成日期：YYYY-MM-DD

## 课件概要 Deck Summary
## 核心概念（来自课件）
## 课外延伸（Beyond the slides）
## 概念关系
## 自测小问题（可选，3–5 题，答案折叠在 <details> 里）
```

聊天里只回一个简短总结：文件保存在哪、一共几张卡片、列出概念名称，并提醒用户哪几张是课外延伸。用户说「不用存」或「直接发在聊天里」时就不存。

---

## B. 解释一个概念

用户输入可能是英文、中文或缩写（"CTR"、"转化率"、"click through rate"）。先确定标准英文名和常用中文名，然后写**一张完整卡片**，来源标 `Extended knowledge`。

- 如果当前文件夹里已经有相关的 `知识卡片.md`，先看看里面有没有这个概念；有就基于已有卡片补充，不要重复写一张自相矛盾的。
- 默认直接在聊天里回答。写完问一句是否要追加到某份知识卡片文件里。
- 如果查询的不是这个学科里的概念（比如拼错了、或者是日常词汇），解释最接近的合理概念，并说明你是怎么理解这个查询的。

---

## C. 案例分析

当用户要例子或者要分析一个案例时，比卡片里的「商业案例」写得更深（卡片里的商业案例规则见「打比方和商业案例分工不同」一节，这里同样适用）：

1. **选案例**：优先英国或全球知名品牌，最好贴近学生生活（零售、快消、餐饮、科技、时尚）。选 2–3 个，尽量覆盖不同情况（比如一个做得好的、一个踩坑的）。
2. **每个案例写清楚**：
   - 背景：这个品牌当时面临什么情况
   - 做法：具体做了什么，和这个概念的哪一部分对应
   - 结果：带来了什么效果（有可靠数据才写数字）
   - 学到什么：对营销人的启发是什么
3. **如果用户给了一个具体案例**（比如课上的 case study、新闻、广告），就反过来做：用学过的概念去拆解它——它用到了哪些概念、哪里做得好、哪里可以改进。

**关于真实性**（这一条很重要，因为学生可能会把案例写进作业）：

- 只写你有把握是真实发生的事。不确定的细节不要编，宁可写得粗一点。
- 不编造具体数字、日期、销量、增长率。记不清就不写数字，或者明确说「具体数据需核实」。
- 想用来帮助理解的虚构例子，必须明确标成假设：英文用 "Illustrative:" 开头，中文用「假设……」「举个例子……」。
- 结尾提醒：案例要用进作业，需要找到可靠出处再引用（可以用 literature-search 找来源）。

---

## D. 知识拓展

用户想往深里学，或者想分清相近的概念时：

- **相关理论 / 模型 / 框架**：比如讲到漏斗就带出 AIDA、Customer Journey；讲到细分就带出 STP。每个用 2–3 句说清它是什么、和当前概念什么关系。
- **常见混淆**：用对比表讲清楚相近概念的区别（如 CTR vs Conversion Rate、SEO vs SEM、Reach vs Impressions）。

  | | 点击率 CTR | 转化率 Conversion Rate |
  |---|---|---|
  | 衡量什么 | … | … |
  | 计算方法 | … | … |
  | 典型用途 | … | … |

- **在工作中怎么用**：营销人员在什么场景、用什么工具会用到它。
- **批评与局限**：这个理论有什么被质疑的地方——这对写作业的 critical evaluation 很有用。

---

## 知识卡片模板

每张卡片都用这个结构。字段顺序固定，是为了复习时一眼就能找到想看的部分。

```markdown
### <缩写> — <English Term> — <中文名>
`From your slides · Slide 7`  或  `Extended knowledge`

**◆ 基本意思 Core Meaning**
<2–4 句英文，写给完全零基础的人>
> <对应的中文>

**☀ 打个比方 Analogy**
<一个日常生活中的类比（不是商业例子）>
> <中文>

📎 **课件例子 Slide example:** <课件里用的例子和数字，1–2 句带过；课件没举例就删掉这一行>

**❖ 商业案例 Business Case**
**<真实公司名>（<行业 / 国家>）**
- **背景 Situation:** <这家公司当时面对什么问题或目标>
- **做法 Action:** <具体做了什么>
- **对应概念 Link:** <这个做法体现了概念的哪一部分——这句最关键>
- **结果与启示 Result & Lesson:** <有把握的结果（不编数字）+ 营销人能学到什么，或者这个案例暴露出的局限>
> <以上四点的中文>

<可选：第二个案例，和第一个形成对比——一个做得好、一个踩坑，或者换一个行业>

**★ 为什么重要 Why it matters**
<营销人员在工作中实际怎么用>
> <中文>

**✚ 拓展延伸 Extension**
<相关理论、模型、框架；常见混淆，如 "CTR vs Conversion Rate">
> <中文>

**⇄ 相关概念 Related:** <概念 A>（关系）· <概念 B>（关系）

*⚠ AI-generated for study support. Examples and extended content may be inaccurate — verify before using, and do not cite this card as a source in assignments.*
*本卡片由 AI 生成，仅供学习参考。案例和延伸内容可能不准确，使用前请自行核实，不要在作业中把它作为引用来源。*
```

没有缩写的概念，标题直接写 `### <English Term> — <中文名>`。

### 写作规则

- **先大白话，后理论。** 第一句话就要让零基础的人听懂，理论放到「拓展延伸」里。
- **中文要像中国老师在讲课，不是翻译腔。** 中文部分按中文的语序和说话习惯重新组织，不要逐句直译英文。比如不要写「它是一个衡量……的指标」，而是写「它看的是……」。
- **关键术语在中文里保留英文原文**，放在括号里：转化率 (Conversion Rate)、落地页 (Landing Page)。这样学生写英文作业时能直接用上正确的术语。
- **不要大段照抄课件原文**，用自己的话重新讲。
- 公式要配一个带数字的小例子（如「展示 1000 次、点击 20 次，点击率就是 2%」）。

### 打比方和商业案例分工不同

这两个部分容易写成一回事，所以要分清楚：

- **打个比方**：用日常生活（吃饭、交友、上课、运动）帮人**听懂**概念。保持简短、好记。
- **商业案例**：用一家**真实公司**的真实做法，让人看到这个概念**在商业里怎么用、用好了是什么样、用砸了是什么样**，并顺势**拓展**概念。学生复习、写作业、答考试论述题时，最需要的就是这一块，所以它是卡片里分量最重的部分之一。

商业案例的要求：

1. **必须是真实、有名字的公司**，按上面的四步结构写（背景 → 做法 → 对应概念 → 结果与启示）。光写「某品牌用了这个概念」不够，「对应概念」那一句一定要说清楚：这个做法对应概念的哪一点。
2. **课件里的例子不算商业案例。** 课件自己举的例子（往往是虚构的教学数据）放进 📎 课件例子那一行带过；商业案例要从课件之外找，才能起到拓展作用。如果课件本身用的就是真实公司（比如英航 Know Me），可以把它写成商业案例，再加一个课件外的对比案例。
3. **选案例的优先顺序**：英国或全球知名品牌 → 学生熟悉的行业（零售、时尚、餐饮、科技、流媒体、出行）→ 能和用户正在学的课程、正在做的作业挂钩的（对话里提到过就优先用相关行业和品牌）。一份课件里**同一个品牌最多出现两次**，不要张张都是亚马逊、Netflix。
4. **方法类、统计类概念也要用真实商业场景**：比如抽样 → YouGov 的民调样本库、1936 年《文学文摘》的失误；A/B 测试和显著性 → Booking.com、Google 的线上实验；回归 → 广告主用营销组合模型分配预算。讲的是「公司怎么用这个方法做决策」。
5. **能对比就对比**：一个做得好的配一个踩坑的（比如服务补救：处理得好的品牌 vs 美联航「United Breaks Guitars」），或者同一概念在两个行业里的不同用法。对比最能加深理解。
6. **真实性比生动更重要**：
   - 只写广为人知、你有把握的事实。细节记不清，就写得概括一点，并注明「细节需核实」。
   - 不编数字、日期、销量、增长率、内部数据。
   - 只有实在找不到合适的真实案例时，才用假设例子，必须以 "Illustrative:" /「假设……」开头。一份课件里这样的卡片应该是少数。

### 免责提示

每张卡片末尾都带上面模板里的中英免责提示，不要省略。原因：这些卡片是学习辅助，学生在赶作业时容易把它当成权威来源；固定提示能提醒他们核实后再用。

---

## 语言模式

默认**双语**（英文在前，中文在引用块里）。用户说「只要中文」「English only」时切换：

| 模式 | 写法 |
|---|---|
| 双语（默认） | 英文段落 + 下方 `>` 引用块里的中文 |
| 只要中文 | 只写中文，术语仍保留英文原文括号 |
| English only | 只写英文；卡片标题里仍保留中文名，方便对照 |

用户切换后，同一次对话里后续的卡片都沿用这个模式，直到用户再改。

---

## 示例卡片（双语模式）

### SEO — Search Engine Optimisation — 搜索引擎优化
`From your slides · Slides 7, 8`

**◆ 基本意思 Core Meaning**
SEO means improving a website so that it appears higher in free (organic) search results on engines like Google. It covers content, technical set-up and links from other sites.
> 搜索引擎优化 (SEO) 就是通过改进网站，让它在 Google 这类搜索引擎的免费（自然）搜索结果里排得更靠前。它涉及内容、网站技术设置，以及其他网站指向你的链接。

**☀ 打个比方 Analogy**
SEO is like arranging a library so the librarian can easily find, understand and recommend your book when someone asks about the topic.
> SEO 有点像整理图书馆：让图书管理员能轻松找到、看懂你的书，有人问起相关话题时，就会优先推荐它。

📎 **课件例子 Slide example:** 课件用一家服装店的博客说明「内容 + 关键词」如何带来自然流量。

**❖ 商业案例 Business Case**
**Wise（原 TransferWise，英国金融科技 / 跨境汇款）**
- **Situation:** Wise competed with banks that had far bigger advertising budgets, and paying for every search click would have been expensive.
- **Action:** It built a large set of free, useful pages — currency converters and exchange-rate pages for many currency pairs (e.g. "GBP to EUR").
- **Link:** This targets exactly what people type into Google (keywords and search intent): someone searching an exchange rate is often about to send money. Each page earns organic traffic without paying per click — the core idea of SEO.
- **Result & Lesson:** These pages are widely cited as a classic SEO success, bringing in people at the moment they need the service. Lesson: SEO works best when the content genuinely solves the searcher's problem, not when it is stuffed with keywords. (Check the details before citing.)
> **Wise（英国金融科技公司，做跨境汇款）**
> - **背景：** Wise 的竞争对手是广告预算大得多的银行，如果每次搜索点击都要付费，成本会很高。
> - **做法：** 它做了大量免费又实用的页面——各种货币对的汇率换算和汇率走势页（比如「英镑兑欧元」）。
> - **对应概念：** 这些页面正好对准了人们在 Google 上搜的内容（关键词和搜索意图）：查汇率的人，往往马上就要汇款。每个页面都能带来不用按点击付费的自然流量——这就是 SEO 的核心。
> - **结果与启示：** 这些页面常被当作 SEO 的经典成功案例，在用户最需要服务的时刻把人吸引过来。启示：SEO 最有效的做法，是用内容真正解决搜索者的问题，而不是堆砌关键词。（引用前请核实细节。）

**★ 为什么重要 Why it matters**
Organic search traffic does not cost money per click, and people searching already have a need. Good SEO brings steady, relevant visitors over the long term.
> 自然搜索带来的流量不用按点击付费，而且来搜索的人本身就有需求。SEO 做得好，就能长期稳定地带来对口的访客。

**✚ 拓展延伸 Extension**
SEO vs SEM: SEM usually means paid search ads, while SEO focuses on unpaid results. Key ideas include keywords, search intent and backlinks.
> SEO 和 SEM 的区别：SEM（搜索引擎营销）通常指付费的搜索广告，而 SEO 关注的是免费的自然排名。核心概念包括关键词 (Keywords)、搜索意图 (Search Intent) 和外部链接 (Backlinks)。

**⇄ 相关概念 Related:** 点击率 CTR（SEO 影响点击率）· 搜索引擎营销 SEM（相对于）

*⚠ AI-generated for study support. Examples and extended content may be inaccurate — verify before using, and do not cite this card as a source in assignments.*
*本卡片由 AI 生成，仅供学习参考。案例和延伸内容可能不准确，使用前请自行核实，不要在作业中把它作为引用来源。*

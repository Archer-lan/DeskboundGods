# 10 · 《神明的桌面》美术资产清单

**规划复核版 v0.5**　｜　阶段四 · 步骤 11　｜　[项目导航](../AGENTS.md)　｜　[关卡与流程](05_LevelDesign.md)　｜　[数值与平衡](06_Balance.md)　｜　[交互与界面](07_UI_UX.md)　｜　[技术方案](08_TechnicalDesign.md)

**R4 复核后的制作依据**　[打开交互图册](../References/ArtSheets/index.html)　｜　[批次与图像路径清单](../References/ArtSheets/Manifest.json)　｜　[二维参考图提示词](../References/ArtSheets/Prompts.txt)

**S2 并行联调**　A 批 2 件、B 批 23 件、C 批 22 件均已嵌入[独立试玩](../Builds/神明的桌面-空碟-S2.html)。从[逐件记录](../Builds/Production/Assembly/cost.json)的 `s2Addition` 可筛出[新增的十五件](09_ArtBible.md#1215-桌面和村庄的十五件实物)。图纸、动作、原件和实机网格各有独立计数。首玩包与工作台保留历史版本。

**制作更新**　下文及图册 v0.5 保存步骤 11 规划基线。按负责人决定推进步骤 12，见[生产输入表](../SourceAssets/Production/Inputs.json)与[制作记录](09_ArtBible.md#1213-三批试装与空碟-s1)。[模型工作台](../Builds/Production/index.html)收录 47 件原件和试装件，32 件已接入[《空碟》S1.1](Tasks/VerticalSlice_S1.md)。CH05 与 WK02a 的握持调整见[新版动作复测](09_ArtBible.md#1214-全桌开场与端碗修正)。真人首玩在步骤 13 验收前按《08》9.8 复核。

> **步骤 12 开场候选**　[空碟祈愿](09_ArtBible.md#1210-空碟祈愿)试用 CH05 探篮摊手、CH01 放碟合掌。WK03 留在桌面，RT01 由孩子交给 RT02。沿用现有件数。下文的翻篮动作及图册保留作原方案对照，候选尚待首玩验证。

[66 条动作与交接](../References/ArtSheets/index.html#actions)　｜　[试装尺寸和餐桌对照](../References/ArtSheets/index.html#layout)　｜　[分批与复用](../References/ArtSheets/index.html#batches)　｜　[本地候选输入表](../References/ArtSheets/Inputs.csv)

- **已确认**　采用 A 方案。沿用《05》至《08》的玩法、开局数量和镜头。文中的 H 为成年村民不含帽饰的站立身高。尺寸、容量、画面预算沿用首轮试值。
- **候选**　各项造型细节、共用部件和优先级是本轮建议。P0 保障核心流程，P1 提升主要体验，P2 时间允许再加。优先级只安排美术投入，已确认的行为仍需保留。
- **待定**　尺寸和部件配合通过试件复核，模型与贴图的最终数量随后回填。下表每个编号代表一项美术需求，一辆车可以拆成多个部件，六只盘子也可以只做一个样式。

## 11.1 整局美术资源范围 · 已确认

**共 8 类、53 项美术需求。** 其中 47 项涉及角色、物件、环境及其变化，6 项涉及动作、效果和界面。数量按设计需求统计，实际需要生成多少模型，取决于下列复用与拆分方案。

| 分类 | 需求数 | 最重要的复用关系 |
|---|---:|---|
| 村民 CH | 6 | 五位成人共用基础动作，六人各有自己的轮廓。 |
| 桌上道具 PR | 8 | 八件原物一直留在这张桌上。倾倒、搭桥与吸水改变原物的状态。 |
| 书桌与环境 EN | 7 | 三间小屋共用一套墙体和瓦顶。 |
| 生计与工具 WK | 9 | 两畦田用同一套作物，换车夫用同一辆车。 |
| 文明建设 BD | 6 | 两座设施共用施工部件，入口和外形各自独立。 |
| 祈祷与神迹 RT | 6 | 八种祈祷复用现场物件，祭坛侧面随本局经历改变。 |
| 夜宴 FE | 5 | 六只月亮盘共用一个样式，回礼沿用开场的蓝线小碟。 |
| 动作、效果、界面 AN／FX／UI | 6 | 同一个动作适配不同手持物，水、光和操作反馈跟随现场。 |

![A 方案 · 温暖的微缩黏土桌面](../References/ArtStyle/A-Miniature-Clay.png)

### 从 A 图里保留什么

保留木桌的暖光、厚厚的红瓦、圆鼓鼓的手捏小人、蓝绿色的浅水和贴住脚底的短阴影。村民的帽沿能看见轻微指压，杯子和漆笔边缘则有一小段清晰的反光。两种质感放在一起，玩家就能看出谁属于小村庄，谁是从书桌上借来的大物件。

| 玩家看到的画面 | 最先读到的形状 | 场景怎么变化 |
|---|---|---|
| 开场求食 | 半圈村民中探出的黄帽子，托着一只比脸还宽的白碟。左边苗叶垂下，右边两条车辙断在水边。 | 杯子直立，铅笔两端都在干地。留出村口缺口，屋顶、花草和特效都避开空碟。 |
| 村民学会了 | 田边，大杯口下的水滴变成双辫子碗口的小水流。粮路上，台灯的大光斑让位给村民的一排小灯。 | 跟着玩家的路线布置。若搭了铅笔桥，又遇到小缺口，才有机会看见村民用细枝搭出第二座桥。 |
| 夜宴回礼 | 同一个缺口，同一个孩子，同一圈歪蓝线。这次食物堆在碟子中央，孩子把碟子推向屏幕前方。 | 新长桌和盘子进场，玩家摆过的东西留在原位。主动接礼后，镜头才从俯视降到席间。 |

**设计上先看黄帽子和蓝线小碟这一对。** 全桌看帽尖和白碟能否从人群里露出来。跟随时看见两次敲击和拇指拂过蓝线。坐下时，碟沿留在画面下缘，帽檐下露出孩子看向玩家的双眼。这三个距离决定了角色的手、帽子和碟子要怎样配合。

### 一 · 六位村民

建议五位成人共用基础身体和动作骨架，分别做头部轮廓、衣领和袖口。孩子单独调整头身比例和手臂长度。脸用小黑豆眼、轻微腮红和可转动的头表现情绪。手像捏出来的小手套，拇指能离开掌心，指路时能伸出一指。衣帽跟人走，工具跟工作走。

| 编号 | 人物 · 各 1 位 | 俯看先认哪里 | 近看要能做出的动作 |
|---|---|---|---|
| CH01 | P0 黄帽子 · 孩子 | 六人里最矮，一侧帽尖软软地垂下，短帽檐在眉上抬起。 | 双手托碟，一手能松开敲碟沿。夜里拍两下空位，再抬眼。田边可拿叶片学接水。 |
| CH02 | P0 宽檐帽 · 农人 | 草帽像一片扁圆叶，一边翘起。搬板时帽檐高于板沿。 | 顶帽、捻土、捧空碗，弯腰收割时帽檐让开双手。 |
| CH03 | P0 红头巾 · 车夫 | 头巾贴头，侧结大，两截布尾一长一短。 | 紧头巾、推车、蹲看车轮，能腾手遮住头顶大灯。 |
| CH04 | P0 大胡子 · 工匠 | 浅胡子分成几团，向下兜住下巴，侧面仍见嘴和胸口间隙。 | 放槌、摸支点、举灯和递长木条。灯举到胡子外侧。 |
| CH05 | P0 双辫子 · 邻居 | 两束短辫斜向外翘，辫尾与肩头间留空。 | 把救济篮倒过来，随后可换碗蹲下舀水、端稳、侧倾浇田。 |
| CH06 | P0 高发髻 · 邻居 | 头顶一颗圆髻，收窄领口，从背后也能和双辫子分开。 | 给孩子侧身让位，接灯、背粮、换手握住同一辆车的车把。 |

**识别检查**　按《08》9.5，720p 全桌中心的成人约高 34 像素。先把六人的颜色都压成灰，拿走工具，再交换农人和车夫的工作。仍应认得谁是谁。端碗时手臂与身体先留约 0.12 H 的可见间隙，儿童单独试抱碟。

### 二 · 八件桌上道具

前四件引出开场的解法，后四件让玩家逐渐发现还有别的办法。每种开局各 1 件。下表写明哪些部分要能动，避免把手、容器、食物或光照固定在模型上。

| 编号 | 道具 · 开场位置 | 造型与独立部件 | 必须读得出的状态 |
|---|---|---|---|
| PR01 | P0 条纹水杯 · 左后 | 奶白厚瓷、宽蓝条、大弧把。杯口有厚度，杯内壁完整，水面与杯身分开。 | 起初装 8 碗。提起倾倒时水面保持水平，低沿滴水或成流，水少时能看见杯底凝水。 |
| PR02 | P0 台灯 · 右后 | 暖铜圆罩，固定底座、可转灯头、独立拉绳与绳结。绳垂向村口，避开盒口。 | 能分清拖灯头和拉绳。光斑随朝向移动，关灯后仍看得见绳和后来系上的邀请函。 |
| PR03 | P0 黄铅笔 · 右前近岸 | 扁六棱黄漆，露木尖朝桌前外侧，银色尾圈接短粉橡皮头。侧棱圆，顶面平。 | 整支 8.00 × 1.10 × 0.30 H。扣除 1.00 H 笔尖和 0.50 H 尾段，直段 6.50 H，顶面净宽 0.90 H。两头实际搭住多少要看得见。 |
| PR04 | P0 开口饼干盒 · 灯座前 | 圆角薄铁盒，盒口朝向近岸。盒身固定，露出盒沿的厚饼干有一条可掰的裂纹。 | 整块、掰开的缺口、拿走的一块和少量碎屑分开。村民取货还要看得见手伸向盒口。 |
| PR05 | P0 浅口瓶盖 · 左侧田埂 | 矮沿、外圈短齿、内底平，开口容得下取水碗。 | 初始空，盛 2.5 碗。能看见水位下降、低边溢水和空底。 |
| PR06 | P0 折叠纸巾 · 右前书角下 | 两三层柔软纸边，露出一个够拿的三角，保留纤维方向。 | 初始仅一颗水珠留下湿角，剩余吸水量先按 4 碗。湿痕沿纸面扩展，拿走仍保留。 |
| PR07 | P0 短木尺 · 书封另一角 | 浅木宽板，一侧压深色短刻度，一端伸出书边。 | 4.00 × 1.25 × 0.05 H，净宽 1.15 H。搭坡后两端贴合或悬空要看得清。 |
| PR08 | P0 扁橡皮 · 屋后干地 | 独立的宽底方块，四角略圆，颜色避开铅笔尾端的粉色。 | 1.60 × 1.40 × 0.20 H，平顶至少 1.40 × 1.20 H。垫住桥头时露出承重点，挡在门口时可见碰撞的一角。 |

### 三 · 书桌、村庄与自然环境

| 编号 | 资源及数量 | 形状、位置与复用 |
|---|---|---|
| EN01 | P0 木书桌 1 张 | 圆润厚桌边，木纹从左田引向浅槽。村口前先留空地，能让人围半圈，后来能搬入长桌。 |
| EN02 | P0 地形 1 组 | 两畦田埂、屋间浅槽、低桥两岸、高岸、书角浅滩与安全上岸处。岸边圆石让开支点，露出水从哪里来、哪段路可以绕。 |
| EN03 | P0 书 1 本 | 固定厚封面和几层压实的页边，两个角分别托尺、压纸巾。封皮明度与纸巾拉开。 |
| EN04 | P0 红瓦小屋 3 间 | 共用奶油色墙体、拱门、厚瓦坡顶、石基和活动窗。门朝村口，错开屋脊露出浅槽。屋顶可单独淡出，窗能打开让住户探头。 |
| EN05 | P0 现场痕迹 1 组 | 断开的双车辙、沿路碎屑、杯边水滴、田土干裂和岸边湿痕。可被水或车遮住，退水后能重新看清。 |
| EN06 | P1 村边小景 1 组 | 一簇圆叶、两三块压扁的石头、一截矮篱和白花，沿屋脚少量重复。孩子接水用的宽叶单独留一片。 |
| EN07 | P2 屋户差异 | 沿用原屋形，可替换歪瓦、窗台陶罐和门边小凳。在全桌上抢过祈祷道具时先删掉。 |

### 四 · 生计与村民工具

| 编号 | 资源及数量 | 需要的形态与动作关系 |
|---|---|---|
| WK01 | P0 作物 1 套，覆盖 2 畦 | 一畦垂叶苗、一畦空地。种子、出芽、垂叶与抬叶、抽穗、金穗、收割后短茬共用田垄。缺光时保留进度。每畦 7 份是产量，田里可用成簇的穗表示。 |
| WK02 | P0 取水碗 1 只、镰刀 1 把 | 碗是深腹素陶，和浅白蓝线碟分开。碗内水线随每趟实际水量变化，最多 1 碗。镰刀有粗木柄和钝圆弧刃。 |
| WK03 | P0 救济篮 1 只 | 矮圆篮，外底压出大手掌纹。双辫子倒转时露出篮底，放回后从侧面也能认出掌纹。只收玩家投喂的余量。 |
| WK04 | P0 公共粮篮 1 只 | 方口、两侧短提耳，能看见空底和余粮。先放田边干地，后来随村民搬入储粮设施，原篮和存粮一同移动。 |
| WK05 | P0 谷物、饼干 2 类食物及共用粮袋 | 谷物成簇，饼干留烘烤小孔和掰口。运送时能看见袋口露出的内容，入席后是烤谷物或饼干。掰一块可分 6 份救济，村民亲手取回的粮可备宴。 |
| WK06 | P0 双轮推车 1 辆 | 低车帮、外露轮轴、独立双轮、双把和可逐份装卸的 6 个货位。试值为轮径 0.34 H、两轮外宽 0.70 H，连车夫长 1.80 H。换人仍握原车把。 |
| WK07 | P0 木槌 1 把、基础建材 1 组 | 屋边木片堆、细枝、短桩、横木、板材和成捆材料。木槌能放下，横木要伸出肩外，让人看出哪端卡在门边。 |
| WK08 | P0 救援物件 1 组 | 从木料中复用可抱住的浮木和岸上同伴伸出的长木条。保留攀住桥墩、顺木条爬上岸的接触位置。 |
| WK09 | P0 村民小灯 1 款，多处用 | 矮灯罩、可握提环、独立光芯与可留在路旁的灯座。能熄灭、举起、传递和立稳。18 H 粮路先试 3 盏，按实际暗段调整。 |

### 五 · 看得见的文明变化

两条路线可以同时发展。共用同一批木材和屋瓦，玩家从远处看屋顶和入口就能认出粮仓与驿站。设施完成后，近看能找到原来那只公共粮篮。

| 编号 | 资源及数量 | 生长与损坏怎样表现 |
|---|---|---|
| BD01 | P0 工地组件 1 套，可同时摆两处 | 先打短桩标出门朝向，留出试走位置。底座、立柱、墙板、屋顶分批装上。门口受阻时保留已搭好的部分。 |
| BD02 | P0 粮仓 0 → 1 座 | 田边干地上有抬高的底座、厚实的短屋身和一束谷穗形屋脊。宽檐帽背粮试门，门前要能看见粮袋擦过哪一边。 |
| BD03 | P0 驿站 0 → 1 座 | 车道侧用长挑檐、贯通的宽门和外露木柱，轮迹穿过门下。站口先留直径 2.40 H 的转弯空间。 |
| BD04 | P0 村民自建桥 1 套，按缺口出现 | 细枝并排，绑扎处和桥脚独立。露出松脱、断面、补板和一次加高后的两端接坡。铅笔或尺仍可在旁边通行。 |
| BD05 | P0 村民吸水用纸屑 1 款 | 沿用大纸巾的纸边和湿痕，改成小人两手抱得动的碎片。现场有新水洼、村民学会后才使用。 |
| BD06 | P0 维修状态 1 组 | 屋瓦错位、木板松动、临时支撑和修回原位。优先移动原部件表现。房屋、设施和自建桥分别保留可修位置。 |

### 六 · 祈祷、信仰和神明之手

| 编号 | 资源及数量 | 外观、出现时机和复用 |
|---|---|---|
| RT01 | P0 蓝线小碟，全局 1 只 | 奶白浅碟，碟口一圈蓝线有一小段歪斜。先试直径 0.85 H、线宽 0.07 H。拇指能擦过歪处，食物不盖住整圈蓝线。开场放在祭坛，后来盛祭品，夜里盛第七份。 |
| RT02 | P0 低祭坛 1 座 | 低矮圆角石台。中央可放物和重看，朝玩家的侧面开局留白。即使回礼放在台面，中央、碟沿与侧边仍要各自露出来。 |
| RT03 | P0 小祭品 1 组 | 种子复用田里的造型，做能被指尖拨动的小车轮，另备一块可捻碎的干泥和水滴纹。祭品轮独立于推车，门框用两根现有木条。 |
| RT04 | P0 壁画图形 1 组 | 用短而粗的压痕画出摊开的手、水滴与瓶盖、长笔与枝桥、纸角与干岸、灯与车辙、救援木条。根据这局真正起作用的人和物组合，留白处逐次填入。 |
| RT05 | P0 太阳纹与掌心日光 1 组 | 村民首次独立做成后在祭坛侧面出现太阳纹。存光、预览、已用完要能分清。最多存一束，有效松手后才产生半径 4 H、持续 20 秒的日光，关灯可提前熄灭。 |
| RT06 | P0 神明之手 1 只 | 暖金半透明蜂蜡质感，腕部渐隐。提人只露指尖，重要帮助奏效时摊掌，接礼从碟底托起。日常拖物和村民独立做成时隐去。 |

**用八次求助核对有没有漏件。** 每次从物件、手势与现场找证据。重看仍取用原来的东西，某一局可以跳过已经解决的困难。

| 情境 | 放进画面的东西 | 必须让玩家看见的区别 |
|---|---|---|
| ① 求食 | 蓝线空碟、手掌纹篮 | 轻敲两下，倒过来的篮子里没有东西。 |
| ② 想学会取粮 | 同一只碟、种子或小车轮 | 后面的人还在吃，碟里多了一样东西。一次只突出一条线索。 |
| ③ 田里干了 | 水滴纹、干泥、空碗、垂叶苗 | 指间泥块裂开，瓶盖已经见底。 |
| ④ 有水却取不到 | 同一只碗、满瓶盖、受阻的小路 | 去程举空碗，回程托住原水碗。另一人用手势或干泥说明，避免双份道具。 |
| ⑤ 粮运不回 | 小车轮、真车、桥头或湿粮袋 | 指尖挡住滚轮，现场能看出谁可以过、哪只轮受阻，或哪里正涨水。 |
| ⑥ 还差一段光 | 熄灭的小灯、完整的车道 | 人跨出光圈便停下来，脚下的路仍然连着。 |
| ⑦ 门前差半步 | 两根木条比出的门框、横木、现场障碍 | 空手能过，横木的一头会撞上。 |
| ⑧ 联合祈祷 | 同一个水滴纹、空碗、粮袋 | 一人求水，另一人伸手盖住水滴护粮。一边解决后只保留另一边的请求。 |

### 七 · 夜宴与回礼

| 编号 | 资源及数量 | 使用方式 |
|---|---|---|
| FE01 | P0 月亮邀请函 1 张 | 厚纸片上镂出月牙，让灯光穿过去。首座设施完工才系在原拉绳上。两座都建好也只挂一张。 |
| FE02 | P0 村口长桌 1 张、6 个村民餐位 | 桌沿厚而低，能看到搬桌的手。靠玩家一侧在孩子旁留出更宽的缺口，平视能望到对面的眼睛。 |
| FE03 | P0 月亮纹浅盘 1 款 × 6 只 | 盘底印邀请函上的月牙。空盘能看见月牙，摆上食物后月牙被遮住。第七份装进 RT01，玩家的缺口不多摆一只月亮盘。 |
| FE04 | P0 端菜容器、小杯各 1 款 | 端菜先按 3 人同时在路上试摆，能加减。小杯按到席者摆，最多 6 只。举杯后露出孩子的脸。 |
| FE05 | P0 席边小灯 | 复用 WK09 的灯罩和光芯，换低座。照清长桌和通往近岸粮篮的脚步，远岸仍靠真正架好的路灯。 |

**最后一份怎么拍。** 先用六只满盘和一只空碟检查构图。镜头里能看见谁还在送粮，也能看见孩子在等。最后一份装好，孩子指腹滑过蓝线，把碟子递向玩家。仍有戒心时改在祭坛边放稳。递到位就达成夜宴，玩家主动接礼才举杯、回看本局经历。全程用原场景和原物件。

### 八 · 另行准备的动作、效果和界面

这些工作也计入美术范围。估算模型件数时单列，避免为一次开灯、一层湿痕或一次交接重复制作整套模型。

| 编号 | 类别 | 至少覆盖哪些画面 |
|---|---|---|
| AN01 | P0 人物动作 | 空手走、负重走、推车与退车、转头指路、蹲起、端倒、取放交接、收割、敲打、举灯、祈祷、护粮、涉险攀爬、互救、休息复工、搬桌、入座、递碟与举杯。孩子单独核对手能碰到碟沿和桌面。 |
| AN02 | P1 人物细节 | 帽尖和辫尾随动作轻摆，车夫收紧头巾，双辫子把空碗翻给同伴看。优先保证手势方向和视线清楚。 |
| FX01 | P0 水与地面 | 容器水面、滴水和连续水流、涟漪、土色加深、浅槽溢流、桥头水位、落水与退水湿边。纸巾湿痕跟纸走，地面水迹留在原地。 |
| FX02 | P0 光与神迹 | 日常接触阴影、台灯明暗边界、路灯接力、夜宴局部暖光、掌心日光预览与实照、回礼碟沿亮一次。神明之手的微光不照亮道路。 |
| UI01 | P0 操作反馈 | 象牙白指针、可碰部件的暖边、长按短弧、落点预览、放不下的断边、支撑或入口受阻的现场反馈。画外遇险借用当事人头部轮廓加两道波纹。 |
| UI02 | P0 暂停与帮助 | 暂停圆片、厚纸便签、键鼠示意和焦点边框。已发生线索、物件找回、重开确认共用便签，祈祷和席位进展留在桌上表达。 |

### 范围与复核顺序

- **逐人定形象**　11.2 先定义黄帽子的正面、侧面、俯视轮廓和端碟姿势，再用同一尺度定义五名成人。颜色、比例和具体拆件仍可改。
- **保留待定**　蓄水池等系统示例、额外纪念物和参考图中的回形针、蔬菜不计入本轮必做件。第二辆推车只在测试需要时复用。夜宴后的自由游玩沿用这张桌子。
- **首件依据**　灰盒复核轮廓、路宽、进门和手部接触。按《08》9.5 先试 PR03 黄铅笔和 CH05 双辫子。铅笔先试 1,500–2,500 个三角形，双辫子 8,000–12,000 个，六人合计先按 60,000 个试排。
- **制作时记录**　模型用 Tripo 生成，保留原件、生成截图和资产链接或任务记录。按需用 Blender 调整轮廓、拓扑、分件与材质。用相同机位对照原件、调整版和网页实景，实际件数与规格再回填本篇。

### 11.1 已确认的范围

- [x] 以同一张书桌的开场、传承、夜宴三幅画面核对整局资源，保留玩家改变场景的过程。
- [x] 六人各有固定轮廓，成人共用基础动作，工具可换手。祈祷组合使用已有物件，全局只保留一只蓝线小碟。
- [x] 两条生计共用建材与食物表现，粮仓和驿站可并存。村民劳动留下的桥、灯、纸屑与壁画按经历出现。

## 11.2 六位村民 · 逐人定义

### 11.2.1 黄帽子与蓝线小碟 · 造型方向与动作分组已确认

**CH01 黄帽子 × RT01 蓝线小碟。** 开场他把碟子举起来，请你看看里面空着。夜里他把盛满的碟子推回来，请你坐在身边。两次都是轻轻两下，先敲碟沿，后来拍空位。

![黄帽子和蓝线小碟概念图。左侧为俯视求食，右上为空手正面与侧面，右下为烤谷物回礼。](../References/Character/CH01-YellowHat-RT01-Concept-v01.png)

图中右上两个人物是同一孩子的两个角度。左图看捧碟时有没有遮住脸，右下看手能否从碟沿移到桌上。画面里的金黄谷物取自农耕路线，运输路线可以换成饼干。小提灯只照席边，大台灯已熄灭。

#### 从哪个方向看都能认出他

| 视角 | 造型方向 | 希望玩家认出的细节 |
|---|---|---|
| 全桌俯看 | 蜂蜜黄厚卷边软帽，帽尖从头顶偏向孩子自己的左耳后侧，末端圆钝。把帽尖与肩头之间的空隙留出来。 | 低头只看得到帽子时，仍能从弯向一侧的轮廓，在六人中找到最矮的那个。 |
| 正面与平视 | 两头身左右，栗色刘海分三块。短帽边在眉上微微扬起，小黑豆眼不画眼白，腮红融进脸颊。 | 先微张嘴等回应，夜里再露出小小的笑。靠抬头和转脸交代视线。 |
| 侧面与背面 | 帽后露一点短发，帽尖与头发之间留一道凹口。奶油白袖子、灰青绿短背心、深棕短裤和圆头短靴。背后不用包或工具。 | 双手伸出去时，两只袖口与背心分开。侧后方看得出孩子是在端东西，还是已经把手收回。 |
| 碟子俯看 | 奶白浅陶碟，内沿只有一圈蓝，最外面留一圈白。靠孩子右手的地方让蓝线稍微向内弯一下。 | 先从空底看懂求食，再从食物外露出的同一圈蓝认出回礼。以后碟子转向，歪处随实物一起转。 |

#### 先试这组尺寸

用成人不含帽饰的身高 1 H 对照。孩子约两头身，拿起一只几乎和自己一样高的碟子，看得出他得认真托住它。下表尺寸供试摆，概念图不作等比量图。

| 部位 | 数值及依据 | 看哪里 |
|---|---|---|
| 孩子 | 新提案。脚底至头顶 0.76 H，连帽约 0.84 H，脸宽约 0.43 H。 | 与成人并排时明显矮一截。帽尖要留在肩外，抬头时露出两眼。 |
| 蓝线小碟 | 沿用《08》9.5 的试值。直径 0.85 H，蓝线宽 0.07 H。 | 约两张脸宽。跟随时留意陶面高光有没有把近侧蓝线冲白。 |
| 双手 | 新提案。抓住靠自己这一侧的后半圈，起始两拇指相距约 0.40 H。 | 肘微弯，掌心从下方托住。手够不到时先让孩子靠近，保留自然臂长。 |

**空碟怎么敲得稳。** 举起时双掌向里托住碟底，拇指搭住白边。敲前让近侧碟沿轻靠胸口，左掌往碟底中心挪，右手只抬起一点再落到边上。每次落下后都露出一小段空隙。若只看见碟子上下晃，先调整右肘和碟面角度。夜里碟底始终贴着桌板，孩子可以放心把手松开。

#### 动作清单 · 分组已确认，时长与接触待试

![黄帽子敲空碟、送满碟和轻拍空位的关键姿势](../References/ArtSheets/CH01-KeyPoses.png)

分镜展示手从抬起到接触再离开的单次变化，敲碟与拍座各做两下。分镜中的圆座只标示动作落点，具体凳形以物件图纸为准。六格图只用于表演讨论。

**每位村民都配一份动作清单。** 标明什么时候做、手脚和道具在哪里接触、做一次还是循环、怎样收手，以及能否改变进度。共用动作只定义一次，各角色注明体型和习惯上的差异。以下 15 组细化 AN01、AN02，沿用 11.1 的 53 项资源统计。一个动作可在多个场合复用，一组动作也可以由多段姿势组合而成。

**黄帽子的分工**　孩子会求助、观察、模仿和邀请。生产与救援由成人承担，孩子可以避险和自救。孩子与成人共用的动作，需按孩子的肩宽、步幅和手臂长度重新对齐。

##### 六组共用动作 · P0

| 编号 | 动作与触发 | 怎么演、何时结束 | 黄帽子的差异 |
|---|---|---|---|
| AN01-01 | 等待、看向目标 | 放松站立可循环。视线换目标时先转头再转身，人走开就收回目光。 | 抬脸时帽檐露出双眼。看人、看碟、看饼干共用转头动作。 |
| AN01-02 | 起步、走路、转身、停步 | 起步和停步各一次，行走按实际位移循环，脚踩实后再换脚。 | 小步跟随成人，停在田埂边。捧碟时脚下沿用步态，双手保持托举。 |
| AN01-03 | 入座、分食、起身 | 分到自己的食物才伸手取，落座和起身各一次，进食可间歇重复。 | 先把求食碟放稳，再拿自己的那一份。咀嚼动作重复时不重复扣粮。 |
| AN01-04 | 长按提起、放回 | 一次长按只演一回。空手时亲近就张臂，谨慎就护帽。松手沿脚下影子落回。 | 托碟时只抬头或缩肩。保留握持与原位置，遇险立刻结束展示。 |
| AN01-05 | 避险、呼救、攀住支撑、上岸休息 | 先退到安全处。确实失足才呼救，抓牢后等接应或自己攀上干地，安全后停止呼救。 | 只做自己脱险需要的动作。伸长木条接应他人留给成人。 |
| AN01-06 | 玩家接礼后举杯 | 在席者拿起自己的杯子，举起、停一下、落回，一次完成。 | 杯沿让开眼睛。晚接礼就从当时的座位举杯，不重新递礼。 |

##### 七组开场与夜宴动作 · P0

以下时间沿用《05》6.6 和《07》8.6 的演出安排。每行只演一次，等待时保持姿势。玩家提前解决需求就收尾。夜宴的秒数从满碟备好、可以递礼时算起。

| 编号 | 动作与时机 | 必须看见的接触、视线与收尾 | 对进度的影响 |
|---|---|---|---|
| CH01-01 | 开场 0–4 秒，取碟举起 | 双掌从祭坛上的碟底托起，探出半步，碟面向上。玩家正在拖东西就留在原地举碟。 | 求助线索。玩家随时可以行动。 |
| CH01-02 | 开场 4–10 秒，轻敲两下 | 左掌托底，右手落下、离开、再落下。第一下看碟，第二下抬眼。双辫子随后翻空篮。 | 求助线索。重看时只重复仍有用的提示。 |
| CH01-03 | 开场 10–20 秒，望向食物 | 保持托举，先转头再把碟口朝向右岸，让目光经过断开的车辙。食物已经送到时看接粮的人。 | 指出可能的食物来源，浇田和运粮仍可解决求食。 |
| CH01-04 | 第一餐分齐，收碟 | 停止余下的敲击或带路，双手放低碟子，放稳才松手，接 AN01-03。 | 六人实际分到第一餐才结束求食。收碟表现这个结果。 |
| CH01-05 | 递礼 0–2 秒，拂线看空位 | 前一秒右拇指擦过歪蓝线，后一秒从食物看向身旁的空位。碟底贴住桌面。 | 让人看清第七份去向。尚未开放接礼。 |
| CH01-06 | 递礼 2–4 秒，推碟、拍座 | 满碟平推到桌沿。孩子自己递时先送稳，再松手拍空位两下。成人递时孩子可在旁拍座。 | 已获邀、台灯熄灭、六盘齐、满碟到位才达成夜宴。拍座只表达邀请。 |
| CH01-07 | 接礼后的回顾尾声，转脸 | 接礼时先用 AN01-06 举杯。最后镜头降到席间，停约半秒，孩子才转脸微笑。 | 只在本人到席时演。提前退出回顾保留已接礼结果。 |

##### 两组生活小动作 · P1 细节可简化

| 编号 | 看见什么 | 如何收尾 |
|---|---|---|
| AN02-01 | 田边学接水。捏住宽叶的叶柄，学双辫子调整角度，叶尖一沉就低头看。 | 放低叶片，回到跟随。保留取水碗和田里的实际水量，不计一次灌溉或独立劳动。 |
| AN02-02 | 屋内探头。轻敲屋顶时，若孩子在家，窗先开，露出帽尖再露出眼睛。 | 看一眼就缩回去。人在屋外时窗内不再多出一个孩子。 |

##### 四种需要单独试的情况

- **食物提前到了。** 饼干刚送到时让成人去取。只有第一餐已经分齐，才从举碟或敲击转入收碟。重看祈祷沿用原碟。
- **递到一半开灯。** 放稳满碟，暂停递礼。再次关灯从未完成处继续，保留六盘和第七份。已经递到位就只改变照明。
- **孩子缺席或村民有戒心。** 布席成人可以接替拂线和递碟，按成人手长调整。仍有戒心时改在祭坛放稳、退开指向座位。缺席时不等孩子回来拍座。
- **玩家暂时不接。** 递完让开碟沿，村民就餐，不循环拍座。等玩家主动接碟才举杯。中途遇险，先让出画面处理险情。

#### 哪些部分要分开

- **孩子本体**　帽子和头发跟着头，帽尖允许很小的惯性摆动。给后领留出提人的接触处。头、上臂、前臂、手掌和拇指可分别调姿，嘴形先试微张、闭口、微笑三种。
- **小碟本体**　全局保留一个独立物件。双手、祭坛、席面和神明之手依次接触它。蓝线画在碟面上，种子、食物和接礼时的亮边单独显示。盛满后仍能看到蓝线和可接触的白边。
- **下一步做模型时**　空手站姿和空碟分别准备单体参考，避免把手指与陶碟做成一块。概念板用于对照外形和姿势。模型仍按 Tripo 生成、按需用 Blender 调整的项目约定执行。

#### 三个画面怎么验 · 灰盒可对照，正式样件与真人理解待测

| 画面 | 通过条件 |
|---|---|
| 720p 全桌，32 H | 按《08》推算，水平小碟约 36 × 22 像素。压低色差，能从半圈人里找到软帽、辨出空碟，静音看见两次分开的敲击。 |
| 720p 跟随，12 H | 小碟约 95 × 59 像素。拇指经过蓝线时不穿过碟沿，左手托得住，右手能松开。换成成人递礼仍能接住同一只碟。 |
| 席间平视 | 蓝线留在画面下缘，眼睛露在帽檐下。孩子拍的是身边的座位。给第一次看的人连放开头和结尾，听他怎么解释两次敲击。 |

**造型方向已确认**　偏向一侧的黄软帽、朴素短背心、约两头身的轮廓和同一只蓝线小碟。具体尺寸留给实测。

**动作分组已确认**　每位村民的定义都包含造型、道具、动作清单和验收画面。黄帽子先按 6 组共用动作、7 组开场与夜宴动作、2 组生活小动作检查覆盖范围。实际动画片段的拆分、数量和时长在试动作时再定。

<details>
<summary>概念图记录 · 内置 imagegen，两轮提示词</summary>

首轮以 [A 方案](../References/ArtStyle/A-Miniature-Clay.png) 为风格参考。第二轮以首轮图为输入，放宽碟口并改用村民小灯。选用上方修订图作为角色讨论稿。

**首轮**

用途为 stylized-concept。为原创 3D 游戏《神明的桌面》制作一张横构图的黄帽子孩子角色概念板，供美术设计评审。图 1 只作微缩雕塑的造型、光线、质感参考，取桥边小人的朴拙和圆润。重新设计一个独特的孩子。只出现这同一个角色的四个视图，像同一个定格黏土小偶在不同机位被拍摄。画面全无文字、标号、符号、标尺、分格线、水印。

全图造型保持一致。约两头身，饱满的圆脸，两颗竖椭圆小黑豆眼，一点杏色腮红，小嘴，几缕栗子色黏土刘海。最醒目的是一顶蜂蜜黄软帽，有一道厚而向上翻的短帽边，圆钝帽尖偏向孩子自己左耳后方，向下软垂，正面看位于画面右侧。帽尖与耳朵间留小缺口。奶油白长袖上衣，灰青绿的无袖短罩衣，深棕短裤，圆头可可棕短靴。手小而圆，有独立的拇指。衣服朴素，无花纹、背包或配饰。

左半幅为最大主视图，俯角约 38 度看孩子全身，孩子仰起脸望向镜头，小嘴微张，带着试探和期待。两只小手从下方托着一只很宽的空碟，位置在胸下方偏前。碟子几乎与孩子全身高度一样宽，大约是脸宽的 1.7 倍，极浅，碟面朝天，完整看得见干干净净的空底。奶白陶碟沿内侧只有一圈钴蓝色手绘粗线，一小处微微画歪，线外保留白边。碟面与脸错开，留出下巴。暖光落在帽沿与碟面上。

右上半区放两个较小的等高全身造型视图，并排展示同一位孩子空手正面站立与严格侧面站立，手臂自然微张，脚底齐平。全身完整，清楚读到软帽的侧面弯曲和短靴。

右下半区是一幅亲密的横向小场景，席间平视近景。夜里橙色桌灯光，孩子微笑着从一张低木桌后把同一个蓝线浅碟轻轻推向观者，碟心放一小堆金黄烤谷物，蓝圈仍然清楚，眼睛抬起。背景是很柔的暖色光点。

其余留白为连续浅奶油色摄影棚背景和柔和短接触阴影。手指轻压出来的形体、微小不规则、哑光黏土、陶碟柔和的釉面反光，精致温暖，轮廓干净清楚。避免写实人体、塑料玩具的强反光、针织布纹、尖顶巫师帽、宽檐草帽、复杂花纹及多余道具。

**修订**

用途为 precise-object-edit。请在这张已完成的角色概念板上校正道具的尺度和夜宴光源。保留原横向排版、底色、色调、手捏黏土质感、黄帽子的形状与方向、脸、头身比例、衣服和鞋。右上角两个空手站立视图请原样保留。不要加任何文字、线条标注或额外视图。

左侧是开场求食。道具必须是一只格外宽的奶白色浅碟，边沿有原来的一道手绘蓝圈，厚薄稍不均匀。碟口应当足够宽，接近小人整个人站立的高度。为了放得下这个大碟子，左边这个主视图的孩子可以等比例缩小一点，碟子的横向宽度达到左侧区域宽度的约 88%，约为孩子脸宽的 1.8 至 2 倍。保留孩子的头脸、歪头仰望镜头的表情，脚和帽顶都露出，双手在靠自己身体的后半圈斜向托住空碟，从碟底托，拇指只搭在后侧边缘。两手不用够到最外侧，手臂仍然短而圆。让整张空碟朝上、完整入镜并低于下巴，只是碟口放宽，保持很浅的陶瓷碟，没有食物。

右下角是同一只蓝线碟子装了金黄烤谷物被孩子平推着。也请增大碟口，让它占这个小场景宽度的大约 70%，孩子视线和笑脸保留，手搭在靠身体的一侧。夜宴时主台灯已经熄灭，完全移除小场景左边的读书台灯，换成一个低矮、能提在手心里的小村灯。它有拱形小提环、暖黄色的光芯和棕色圆底，放在桌子远角，烘托暖色夜色背景，灯光不能抢过孩子的脸。保留暖色光点。

</details>


### 11.2.2 六人角色形象与 T Pose

[在图册中对照六人](../References/ArtSheets/index.html#CH01)　｜　[二维参考图生成记录](../References/ArtSheets/Prompts.txt)

**每人一张独立正面 T Pose。** 正对镜头，手臂在肩高向两侧伸直，掌心朝下，拇指有独立轮廓，空手站立，裤腿和鞋之间见白。所有人使用白底、柔光、同样的黑豆眼和圆靴。帽子、头发、胡须和贴身衣物跟人，碗、背粮袋、车把、木槌、提灯另配。禁止用动作分镜或多人合影代替角色单图。

[Tripo 官方单图指南](https://www.tripo3d.ai/product-doc/studio/model-generation/image-to-3d)推荐待绑定角色采用清楚的 T Pose 或 A Pose 并露出四肢。本项目按负责人要求统一 T Pose。单图看不见的侧背细节写在下表。以后若加侧背图，手臂、衣饰和朝向仍要与本人的正面一致。

| 人物与独立原图 | 身高 H，裸高／含头饰 | 正面和配色 | 侧面、背面及识别点 |
|---|---|---|---|
| [CH01 黄帽子](../References/ArtSheets/Tpose/CH01-front.png) · 孩子 | 0.76 ／ 0.84 | 弯垂帽尖在画面右方。蜂蜜黄厚卷边帽、三瓣栗色刘海、灰橄榄短背心、奶白袖、棕短裤。 | 侧面帽尖离肩。背面露后发和浅色衣领，背心后片无扣，不背包。 |
| [CH02 宽檐帽](../References/ArtSheets/Tpose/CH02-front.png) · 农人 | 1.00 ／ 1.11 | 浅麦色草帽的画面左边上翘，绿色帽带。苔绿两扣背心、米白衫、焦糖色裤、咖啡靴。 | 帽檐前短后长，侧面能见眼。背后帽带连成一圈，齐腰背心留出背粮位置。 |
| [CH03 红头巾](../References/ArtSheets/Tpose/CH03-front.png) · 车夫 | 1.00 ／ 1.06 | 画面左上方有一枚大红侧结和两条不等长布尾。靛蓝短外套、米边、铜扣、灰蓝长裤。 | 侧结位于本人右侧太阳穴，布尾朝外上。后脑露一线黑栗发，腰带无背包。 |
| [CH04 大胡子](../References/ArtSheets/Tpose/CH04-front.png) · 工匠 | 1.00 ／ 1.05 | 银灰短卷发、三团浅麦色胡须，橙陶色长袖短衫、巧克力色皮围裙、灰褐裤。 | 侧看胡须略翘，胡尖离胸。后背为两条平贴背带，围裙止于胯前，腰后不挂槌。 |
| [CH05 双辫子](../References/ArtSheets/Tpose/CH05-front.png) · 邻居 | 1.00 ／ 1.02 | 栗色中分发，双辫三节向外翘、杏色发绳。灰湖蓝罩衫、奶白袖边与短围裙。 | 两条辫子从耳后起，辫尾高于肩。后腰一条窄围带，背面不加蝴蝶结。 |
| [CH06 高发髻](../References/ArtSheets/Tpose/CH06-front.png) · 邻居 | 1.00 ／ 1.16 | 高圆发髻和灰蓝细发带。低饱和梅紫短交领、米边、暗梅腰封，深棕裤。 | 头发向后平顺收起，发髻在头顶。背面交领止于颈后，腰封平贴不打结。 |

身高是同桌试排值，成人裸高统一 1 H。各张原图都把角色放大到适合观察的尺寸，导入时用脚底到头顶重新量。正面图的画面左侧对应角色自己的右侧。高发髻、草帽、胡子不参与量裸高。先把两顶帽子、两种发型和手里的道具都看清，再增加表面细节。

**手型和表情。** 造型图保留圆手套感，预留能单独活动的拇指和食指。图中并拢的指尖不能证明已能指路或敲碟。后续试件先验托、捏、握、指四种接触。统一准备平静、期待、担心、放松四种表情，用头部方向、眼睛开合与嘴形表现。红头巾警觉时收下巴，大胡子思考时侧头，双辫子回应同伴时先看手再抬眼，高发髻接到灯后轻点头，宽檐帽先抬檐再看人。以上均为动作定义。

### 11.2.3 成人共用动作与各自的表演

五位成人都能换工。每人沿用 11.2.1 的六组共用动作，另共用下列劳动与交接动作。角色表中的专属动作只定义习惯和剧情表现。换人时同一件工具、同一份粮、同一趟工作继续保留。

| 组别 | 启动与主要接触 | 循环、完成与打断 |
|---|---|---|
| 田间 | 蹲下试土、放种、俯身拢穗、用镰、收割装袋。右手握柄，另一手与刃错开。 | 工作期间重复。实际装好才交给搬运者。改派时先收刃，田里保留已完成部分。 |
| 取水 | 双手托碗，蹲下让碗沿进入水面，起身端平，负重走，到苗根倾倒。 | 舀起与倒下是两次接触。中途停步稳碗，交接转移原碗和余水，不能重新加满。 |
| 背粮和装卸 | 弯膝托底、提袋、背负、放进车斗、逐袋搬回。 | 按实际位移循环。每次放稳一份才松手，袋子始终只在一处。背一袋的人也能过窄路。 |
| 推车 | 握左右车把、起推、负重推、转弯、试坎、刹停和退车。 | 脚步随车移动，轮子按路程转。换人先稳车再换手，承重面撤走前退到安全处。 |
| 架灯 | 取灯、提环、点亮、举给同伴看、递环、插座、试走。 | 持灯走按步态循环。接手者握牢后原人才放。实际立稳再改变光源位置，不能依靠表演判定独立。 |
| 施工与维修 | 定桩比门、扛板试转弯、接横木、敲槌、立架、安瓦和补桥。 | 未够到材料不得空敲。受阻留住当前工序，换址移动原料。搬重物时两人可各托一端。 |
| 救援 | 放下工具、奔向岸边、蹲稳伸木条、双手回拉、扶上岸或指路。 | 先救失去支撑者。上岸才算脱险，握空不结算。恢复后再拿原工具。 |
| 祈祷与还愿 | 携祭品到位、指现场、带路、停步、展示余下困难、撤祭品、摊掌献光。 | 按 11.1 八种情境取用原件。重演只给线索，独立劳动才解锁或补充日光。联合时已解决的一方先收手。 |
| 夜宴 | 系邀请、比划拉绳、合抬桌、放座、点席灯、取菜、端菜、摆盘、递礼、举杯。 | 六席先后各一份。手离开已摆盘，开灯时就近稳住在途食物。儿童缺席按 11.2.1 替代。 |

| 人物 | 专属动作顺序 | 关联物件 | 单独验收 |
|---|---|---|---|
| CH02 宽檐帽 | 右手顶起帽檐，蹲下捻土再伸掌求水。收割时先拢秆再收镰，背袋试仓门。 | WK01a、WK02a、WK02b、WK05 | 宽檐随头。弯腰时让开拢穗的左手，右手握柄末端，不穿过腿。 |
| CH03 红头巾 | 右手紧结，先空车试走再推满车。停在暗边遮光试步，退车后用一指挡祭品轮。 | WK06、WK05、RT03a、WK09 | 双掌对车把。挡光时先稳车，险情时双手离把再护粮。背粮时保持侧结外露。 |
| CH04 大胡子 | 蹲下摸支点，立桩挥槌，张手比门宽。举灯时让亮芯移到胡子外侧，救人前先放槌。 | WK07a、WK07d、WK09、BD01 | 保留胡子下方领口。检查抬肘、低头和胡子穿插，举灯、握槌、伸木条分开。 |
| CH05 双辫子 | 两手外翻空篮露掌纹。蹲到瓶盖边，舀水后稳碗起身，朝苗根倾倒，再翻出空底。 | WK03、WK02a、WK07d、WK06 | 辫尾与袖子分开。检验同一个人从翻篮到捧碗再到握车把，工具均在手外。 |
| CH06 高发髻 | 侧身给孩子让位，从同伴手中接提环，跨岸立灯。可背粮跟车、换司机、转身端菜。 | WK09、WK06、WK05、FE04a | 高发髻不压住后领，搬料转身时检查木板扫过区域。交接时手掌依次退出。 |

**五个静音检查。** 宽檐帽把手从阴影伸进光里，随后触叶，区分缺光与缺水。红头巾面对通路完整的暗段先遮光再试步。大胡子在第一车开始卸货时举灯，灯具没备好就先备料。双辫子倒空篮时掌纹朝玩家，端水时两根发辫不扫过碗口。高发髻接手推车，原车夫走开后两人仍能分别辨认。

### 11.2.4 一件东西只交一次

[逐人动作表](../References/ArtSheets/index.html#actions)包含 66 条动作定义，P0 共 59 条、P1 共 7 条。黄帽子 15、宽檐帽 11、红头巾 10、大胡子 9、双辫子 11、高发髻 10。每条记录触发、接触、收手、进度影响和关联道具，供绑定和动画拆段使用。六组共用动作在黄帽子页集中展示，成人换岗还需试齐 11.2.3 的共用动作。动作条数不能用来估算最终片段数。

| 场面 | 手里有什么 | 如何打断与接回 |
|---|---|---|
| 开场与缺粮 | CH05 翻掌纹救济篮 WK03。夜宴六盘满、确实没有公粮且无人在途，优先由空闲 CH02 到青边公共粮篮 WK04 旁翻看，原篮放回再指路。 | [翻起](../Builds/Graybox_R4a_Evidence/public-up.png)和[放回](../Builds/Graybox_R4a_Evidence/public-back.png)时，救济粮仍在原处。若第七份在同伴手里就[看向端菜者](../Builds/Graybox_R4a_Evidence/en-route.png)。到粮、开灯、遇险均让出篮子。 |
| 水碗与祈祷 | WK02a 只一只。取水前断路，举空碗看满盖。取水后断路，托平同一只水碗。 | 祈祷者空手时拿裂泥或指向同伴，不重复生成空碗。保留已舀起的水，回程只在落土时转移。 |
| 卸车与接灯 | 工匠在第一车开始卸货时举灯。提环内侧与手掌相接，交接时先让接手者握紧。 | [举灯](../Builds/Graybox_R4_Evidence/B-signal.png)、学会、整车独立送达分开。中途借过光仍是协作，下一趟可自行送达。 |
| 落水与换人 | 车夫离把，工匠先放槌再递杆。原车原货由另一位成人接手。 | 玩家先救起一人，伸杆者改救另一人。救援结束松手，再握原车。记忆归亲历者。 |
| 夜宴与回礼 | 灰盒是送最后一份的成人递礼、孩子拍座。正式试装再验孩子主递、成人代递与孩子缺席。 | 信任 0 把碟放在祭坛旁退一步，1 转向玩家原地等，2 主动推近，3 招呼同伴挥手。递到位即达成，玩家接礼才举杯和回顾。开灯暂停时保留原碟，遇险先把碟放稳。 |

R4a 修正篮子表现。正式的仓内取粮仍留在后续联调。先建成的设施承接原公共篮，仓或站的入口内侧留一处可摸到两只提耳的挂点。第二座建成不复制篮子。搬动宿主时同步更新领取位置，端在手里的原食物继续送往原餐位。若搬迁未生效，仍沿用旧挂点。R4 与 R4a 的公共篮尚在固定取餐点。

## 11.3 物件三视图、额外背面与拆件

[打开全部正投影视图](../References/ArtSheets/index.html#PR01)　｜　[资源清单与图片路径](../References/ArtSheets/Manifest.json)

**读图方法**　每个物件有正面、右侧和俯视三张独立图，再补背面。救济篮另有底面。面对物件正面时，以画面右方为右视图的观察点，侧视图中物件的正面朝左。所有方向按同一物件的最长边统一缩放。图为二维彩色结构示意，用于辨认轮廓、开口与分件，尺寸按下表复核。精确接触面以后按玩法尺寸校正，不能靠描图估算。

**图纸与建模输入分开。** [Tripo 官方多视图指南](https://www.tripo3d.ai/product-doc/studio/model-generation/multi-view-to-3d)建议同一主体的 2–4 张图保持姿态、设计、比例、光线和背景一致。多图先用正面和右侧，确有背面差异再补背图。俯视与底面用于检查宽度、开口、盘底和掌纹，不能塞进侧面槽。纸张、铅笔、浅碟等扁件的宽面可作为单张参考，厚度由尺寸表控制。图纸里出现不同朝向、遮挡或透视歧义时，先纠正该物件的输入组合。

**规格**　单位为 H，顺序固定为宽 × 深 × 高。下表保留原图的外包尺寸。八项试装调整见 11.3.1，模型交接优先用清单的 fit 数值。铅笔、尺、扁橡皮与车轮沿用《06》7.2，蓝线小碟沿用《08》9.5。其余是本轮设计试值。序号后缀区分同一需求里的不同物件。每行的名称打开图册对应位置，方向链接直接打开无文字单图。

### 桌上道具和可掰食物 · 9 份

| 图册位置 · 批次 | 尺寸 H | 独立投影图 | 造型与拆分 |
|---|---|---|---|
| [PR01 条纹水杯](../References/ArtSheets/index.html#PR01) · B | 4.6 × 3.4 × 3.8 | [正](../References/ArtSheets/Views/PR01-front.png) [右](../References/ArtSheets/Views/PR01-right.png) [俯](../References/ArtSheets/Views/PR01-top.png) [背](../References/ArtSheets/Views/PR01-back.png) | 蓝白釉陶，圆把在正面图右侧。厚口内径 3.04，杯底稳放。杯身连把，水与水珠另做。标出低沿和杯底中心。 |
| [PR02 台灯](../References/ArtSheets/index.html#PR02) · B | 4.4 × 3.6 × 7.2 | [正](../References/ArtSheets/Views/PR02-front.png) [右](../References/ArtSheets/Views/PR02-right.png) [俯](../References/ArtSheets/Views/PR02-top.png) [背](../References/ArtSheets/Views/PR02-back.png) | 暖铜短圆罩，折臂高过盒口，绳末圆珠落在罩外。灯座、灯臂、灯头、拉绳分离。罩喉转轴，绳下挂 FE01。 |
| [PR03 黄铅笔](../References/ArtSheets/index.html#PR03) · A | 8 × 1.1 × 0.3 | [正](../References/ArtSheets/Views/PR03-front.png) [右](../References/ArtSheets/Views/PR03-right.png) [俯](../References/ArtSheets/Views/PR03-top.png) [背](../References/ArtSheets/Views/PR03-back.png) | 蜂蜜黄扁六棱，左端木尖 1，右端金属圈和粉头共 0.5。整支刚体。直段 6.50，平顶净宽 0.90，笔芯与尾圈不作支点。 |
| [PR04 开口饼干盒](../References/ArtSheets/index.html#PR04) · B | 3.4 × 2.6 × 1.25 | [正](../References/ArtSheets/Views/PR04-front.png) [右](../References/ArtSheets/Views/PR04-right.png) [俯](../References/ArtSheets/Views/PR04-top.png) [背](../References/ArtSheets/Views/PR04-back.png) | 湖绿卷口薄铁盒，正面低口便于取货，内部不封死。以取货口为正面，盒身固定，PR04a 另放在口沿。转车区直径 2.40。 |
| [PR04a 厚饼干](../References/ArtSheets/index.html#PR04a) · B | 1.2 × 1 × 0.22 | [正](../References/ArtSheets/Views/PR04a-front.png) [右](../References/ArtSheets/Views/PR04a-right.png) [俯](../References/ArtSheets/Views/PR04a-top.png) [背](../References/ArtSheets/Views/PR04a-back.png) | 圆角花边黄油饼，中央孔眼和一条能掰开的微弯裂口。沿裂纹分块，保留缺口。货袋、盘中和碎屑缩放复用，数量按食物账。 |
| [PR05 齿边瓶盖](../References/ArtSheets/index.html#PR05) · B | 1.46 × 1.46 × 0.28 | [正](../References/ArtSheets/Views/PR05-front.png) [右](../References/ArtSheets/Views/PR05-right.png) [俯](../References/ArtSheets/Views/PR05-top.png) [背](../References/ArtSheets/Views/PR05-back.png) | 陶红外圈短齿、浅色净底。内口 1.24，手持时露出矮沿。开口向上。独立水面，内底与最低溢流点分开。试装 2.5 碗。 |
| [PR06 折叠纸巾](../References/ArtSheets/index.html#PR06) · B | 2.05 × 1.6 × 0.065 | [正](../References/ArtSheets/Views/PR06-front.png) [右](../References/ArtSheets/Views/PR06-right.png) [俯](../References/ArtSheets/Views/PR06-top.png) [背](../References/ArtSheets/Views/PR06-back.png) | 象牙白两层纸，近右角斜折，细压线沿边。一件，湿区跟纸。碎片 BD05 另裁外形。 |
| [PR07 短木尺](../References/ArtSheets/index.html#PR07) · B | 4 × 1.25 × 0.05 | [正](../References/ArtSheets/Views/PR07-front.png) [右](../References/ArtSheets/Views/PR07-right.png) [俯](../References/ArtSheets/Views/PR07-top.png) [背](../References/ArtSheets/Views/PR07-back.png) | 淡榉木，两端齐平，一长边短刻度，无字。整件。平面净宽 1.15，尺头厚度小于车轮可过的 0.06。 |
| [PR08 扁橡皮](../References/ArtSheets/index.html#PR08) · B | 1.6 × 1.4 × 0.2 | [正](../References/ArtSheets/Views/PR08-front.png) [右](../References/ArtSheets/Views/PR08-right.png) [俯](../References/ArtSheets/Views/PR08-top.png) [背](../References/ArtSheets/Views/PR08-back.png) | 灰薄荷绿，浅圆角裸橡皮，底面平整。整件。平顶 1.40 × 1.20 以上，无套纸，不加凸字。 |

### 桌面、地形和村屋 · 12 份

| 图册位置 · 批次 | 尺寸 H | 独立投影图 | 造型与拆分 |
|---|---|---|---|
| [EN01 书桌桌板](../References/ArtSheets/index.html#EN01) · L | 38 × 26 × 0.72 | [正](../References/ArtSheets/Views/EN01-front.png) [右](../References/ArtSheets/Views/EN01-right.png) [俯](../References/ArtSheets/Views/EN01-top.png) [背](../References/ArtSheets/Views/EN01-back.png) | 蜜色木板，前沿厚圆角，横向木纹，村口朝前。桌心为局部原点。依据《08》9.3 排地形，边沿和台面分别可见。 |
| [EN02a 田畦与出水口](../References/ArtSheets/index.html#EN02a) · L | 3.2 × 2.2 × 0.22 | [正](../References/ArtSheets/Views/EN02a-front.png) [右](../References/ArtSheets/Views/EN02a-right.png) [俯](../References/ArtSheets/Views/EN02a-top.png) [背](../References/ArtSheets/Views/EN02a-back.png) | 深褐畦土，双侧田埂，右缘开口朝浅槽。底土、埂边、作物分层，重复两处。缺水变色，入口不铺装饰。 |
| [EN02b 岸坡与浅槽](../References/ArtSheets/index.html#EN02b) · L | 2.4 × 1.6 × 0.5 | [正](../References/ArtSheets/Views/EN02b-front.png) [右](../References/ArtSheets/Views/EN02b-right.png) [俯](../References/ArtSheets/Views/EN02b-top.png) [背](../References/ArtSheets/Views/EN02b-back.png) | 褐色圆钝土岸，一条浅槽穿过中央，保留平缓落脚面。沿实际路径拼岸、浅滩与高低台阶。岸间距按 5 和 3 两档，水另绘。 |
| [EN03 精装书](../References/ArtSheets/index.html#EN03) · C | 4.8 × 3.3 × 0.56 | [正](../References/ArtSheets/Views/EN03-front.png) [右](../References/ArtSheets/Views/EN03-right.png) [俯](../References/ArtSheets/Views/EN03-top.png) [背](../References/ArtSheets/Views/EN03-back.png) | 蓝灰厚封皮、奶油纸芯，书脊朝前。固定书体，两个角各自露出纸巾和尺，翻页不拆。 |
| [EN04 红瓦小屋](../References/ArtSheets/index.html#EN04) · C | 3.05 × 2.55 × 2.65 | [正](../References/ArtSheets/Views/EN04-front.png) [右](../References/ArtSheets/Views/EN04-right.png) [俯](../References/ArtSheets/Views/EN04-top.png) [背](../References/ArtSheets/Views/EN04-back.png) | 短烟囱，厚瓦山墙，奶油墙和低石基，拱门朝前。瓦顶、墙身、窗扇、门、烟囱和基座分开。门净宽先试 0.92。共用三次。 |
| [EN06a 宽叶](../References/ArtSheets/index.html#EN06a) · C | 0.48 × 0.72 × 0.09 | [正](../References/ArtSheets/Views/EN06a-front.png) [右](../References/ArtSheets/Views/EN06a-right.png) [俯](../References/ArtSheets/Views/EN06a-top.png) [背](../References/ArtSheets/Views/EN06a-back.png) | 叶尖朝远端，短柄、中央压痕和一对叶脉。叶柄为握点，簇植时从根部转向，孩子可单拿。 |
| [EN06b 溪石](../References/ArtSheets/index.html#EN06b) · C | 0.52 × 0.42 × 0.28 | [正](../References/ArtSheets/Views/EN06b-front.png) [右](../References/ArtSheets/Views/EN06b-right.png) [俯](../References/ArtSheets/Views/EN06b-top.png) [背](../References/ArtSheets/Views/EN06b-back.png) | 暖灰压扁卵石，顶部偏一侧，底边略平。一块，变大小与角度复用，避开通路。 |
| [EN06c 白花](../References/ArtSheets/index.html#EN06c) · C | 0.29 × 0.29 × 0.36 | [正](../References/ArtSheets/Views/EN06c-front.png) [右](../References/ArtSheets/Views/EN06c-right.png) [俯](../References/ArtSheets/Views/EN06c-top.png) [背](../References/ArtSheets/Views/EN06c-back.png) | 奶白圆瓣、蜂黄花芯、短绿茎。根部入地，整株复用。 |
| [EN06d 短篱](../References/ArtSheets/index.html#EN06d) · C | 1.16 × 0.13 × 0.52 | [正](../References/ArtSheets/Views/EN06d-front.png) [右](../References/ArtSheets/Views/EN06d-right.png) [俯](../References/ArtSheets/Views/EN06d-top.png) [背](../References/ArtSheets/Views/EN06d-back.png) | 粗木双横杆，左右矮桩，头部圆钝。单段沿屋脚摆，保留过人缺口。 |
| [EN07a 窗台陶罐](../References/ArtSheets/index.html#EN07a) · E | 0.26 × 0.26 × 0.3 | [正](../References/ArtSheets/Views/EN07a-front.png) [右](../References/ArtSheets/Views/EN07a-right.png) [俯](../References/ArtSheets/Views/EN07a-top.png) [背](../References/ArtSheets/Views/EN07a-back.png) | 赤陶鼓腹，收颈外翻短口。单件，窗扇开启时不能穿过罐口。 |
| [EN07b 小木凳](../References/ArtSheets/index.html#EN07b) · E | 0.39 × 0.32 × 0.28 | [正](../References/ArtSheets/Views/EN07b-front.png) [右](../References/ArtSheets/Views/EN07b-right.png) [俯](../References/ArtSheets/Views/EN07b-top.png) [背](../References/ArtSheets/Views/EN07b-back.png) | 矮方座，四条短圆腿。门边装饰可删。席凳从 FE02 派生。 |
| [EN07c 弧面瓦](../References/ArtSheets/index.html#EN07c) · R | 0.46 × 0.56 × 0.1 | [正](../References/ArtSheets/Views/EN07c-front.png) [右](../References/ArtSheets/Views/EN07c-right.png) [俯](../References/ArtSheets/Views/EN07c-top.png) [背](../References/ArtSheets/Views/EN07c-back.png) | 番茄红厚瓦，下缘圆，一端微翘。从 EN04 屋顶复用，错位表现受损和屋户差异。 |

### 农田、储粮、工具和运输 · 16 份

| 图册位置 · 批次 | 尺寸 H | 独立投影图 | 造型与拆分 |
|---|---|---|---|
| [WK01a 种粒](../References/ArtSheets/index.html#WK01a) · C | 0.13 × 0.09 × 0.075 | [正](../References/ArtSheets/Views/WK01a-front.png) [右](../References/ArtSheets/Views/WK01a-right.png) [俯](../References/ArtSheets/Views/WK01a-top.png) [背](../References/ArtSheets/Views/WK01a-back.png) | 金褐椭圆，偏头有一道胚芽线。播种、祭品和熟谷物共形，熟粒缩小成簇。 |
| [WK01b 幼苗](../References/ArtSheets/index.html#WK01b) · C | 0.4 × 0.36 × 0.43 | [正](../References/ArtSheets/Views/WK01b-front.png) [右](../References/ArtSheets/Views/WK01b-right.png) [俯](../References/ArtSheets/Views/WK01b-top.png) [背](../References/ArtSheets/Views/WK01b-back.png) | 一粗两细三片肉叶，中央芽稍高。绕根点抬头、垂下，短茬保留根部。 |
| [WK01c 谷穗](../References/ArtSheets/index.html#WK01c) · C | 0.32 × 0.24 × 0.89 | [正](../References/ArtSheets/Views/WK01c-front.png) [右](../References/ArtSheets/Views/WK01c-right.png) [俯](../References/ArtSheets/Views/WK01c-top.png) [背](../References/ArtSheets/Views/WK01c-back.png) | 弧形秆上成对叠出饱满麦粒，顶端一粒。秆、穗分开，青穗至成熟换色，仓顶复用穗形。 |
| [WK02a 取水碗](../References/ArtSheets/index.html#WK02a) · B | 0.48 × 0.48 × 0.23 | [正](../References/ArtSheets/Views/WK02a-front.png) [右](../References/ArtSheets/Views/WK02a-right.png) [俯](../References/ArtSheets/Views/WK02a-top.png) [背](../References/ArtSheets/Views/WK02a-back.png) | 素陶深腹白内壁，沿外留两侧握位。两掌从下方抬，内底和碗沿之间显示水线。最多 1 碗。 |
| [WK02b 镰刀](../References/ArtSheets/index.html#WK02b) · C | 0.4 × 0.09 × 0.66 | [正](../References/ArtSheets/Views/WK02b-front.png) [右](../References/ArtSheets/Views/WK02b-right.png) [俯](../References/ArtSheets/Views/WK02b-top.png) [背](../References/ArtSheets/Views/WK02b-back.png) | 圆木柄、钝圆弯弧刃，刀尖向内。柄下段握持，刃和掌心错开，收割接触穗秆下部。 |
| [WK03 手掌纹救济篮](../References/ArtSheets/index.html#WK03) · B | 0.72 × 0.72 × 0.38 | [正](../References/ArtSheets/Views/WK03-front.png) [右](../References/ArtSheets/Views/WK03-right.png) [俯](../References/ArtSheets/Views/WK03-top.png) [背](../References/ArtSheets/Views/WK03-back.png) [底](../References/ArtSheets/Views/WK03-bottom.png) | 矮圆篮，侧面和外底各压一次掌纹，粗编带围圈。掌纹随篮翻转。开场空，食物独立，翻篮不另做模型。 |
| [WK04 公共粮篮](../References/ArtSheets/index.html#WK04) · B | 0.94 × 0.65 × 0.54 | [正](../References/ArtSheets/Views/WK04-front.png) [右](../References/ArtSheets/Views/WK04-right.png) [俯](../References/ArtSheets/Views/WK04-top.png) [背](../References/ArtSheets/Views/WK04-back.png) | 长方口粗编篮，两端短提耳，边沿厚。篮身连提耳，左右各一握点。设施完工后搬入原篮。 |
| [WK05 收口粮袋](../References/ArtSheets/index.html#WK05) · B | 0.21 × 0.23 × 0.29 | [正](../References/ArtSheets/Views/WK05-front.png) [右](../References/ArtSheets/Views/WK05-right.png) [俯](../References/ArtSheets/Views/WK05-top.png) [背](../References/ArtSheets/Views/WK05-back.png) | 亚麻色鼓底，上口松收，领口可露出食物。谷粒或饼干另放。车斗内横排两袋、纵排三袋，袋底贴车床。 |
| [WK06 双轮推车](../References/ArtSheets/index.html#WK06) · B | 0.7 × 1.34 × 0.62 | [正](../References/ArtSheets/Views/WK06-front.png) [右](../References/ArtSheets/Views/WK06-right.png) [俯](../References/ArtSheets/Views/WK06-top.png) [背](../References/ArtSheets/Views/WK06-back.png) | 前挡板低，两条平行手把朝后，外轮距 0.70。车斗、轴、双轮分开。轮径 0.34，内斗 0.46 × 0.76，连车夫试占长 1.80。 |
| [WK07a 木槌](../References/ArtSheets/index.html#WK07a) · C | 0.37 × 0.19 × 0.54 | [正](../References/ArtSheets/Views/WK07a-front.png) [右](../References/ArtSheets/Views/WK07a-right.png) [俯](../References/ArtSheets/Views/WK07a-top.png) [背](../References/ArtSheets/Views/WK07a-back.png) | 深木握柄和浅木横槌头，大倒角。一件，握点在柄下三分之一，槌头端面接触木材。 |
| [WK07b 细枝](../References/ArtSheets/index.html#WK07b) · C | 1.15 × 0.09 × 0.1 | [正](../References/ArtSheets/Views/WK07b-front.png) [右](../References/ArtSheets/Views/WK07b-right.png) [俯](../References/ArtSheets/Views/WK07b-top.png) [背](../References/ArtSheets/Views/WK07b-back.png) | 略弯的褐色光杆，近一端留一枚小节。重复作支棍、枝桥，端点对齐岸边。 |
| [WK07c 短桩](../References/ArtSheets/index.html#WK07c) · C | 0.17 × 0.17 × 0.55 | [正](../References/ArtSheets/Views/WK07c-front.png) [右](../References/ArtSheets/Views/WK07c-right.png) [俯](../References/ArtSheets/Views/WK07c-top.png) [背](../References/ArtSheets/Views/WK07c-back.png) | 上部木纹端面，底部钝尖。地基标记、试门框与桥脚复用，可依地形加高。 |
| [WK07d 横木与长木条](../References/ArtSheets/index.html#WK07d) · C | 1.52 × 0.13 × 0.13 | [正](../References/ArtSheets/Views/WK07d-front.png) [右](../References/ArtSheets/Views/WK07d-right.png) [俯](../References/ArtSheets/Views/WK07d-top.png) [背](../References/ArtSheets/Views/WK07d-back.png) | 方圆过渡的长条，两个截面偏浅。留两端和中间握点，横抬检查扫过范围。救援伸出端可抓。 |
| [WK07e 木板与浮木](../References/ArtSheets/index.html#WK07e) · C | 0.93 × 0.31 × 0.095 | [正](../References/ArtSheets/Views/WK07e-front.png) [右](../References/ArtSheets/Views/WK07e-right.png) [俯](../References/ArtSheets/Views/WK07e-top.png) [背](../References/ArtSheets/Views/WK07e-back.png) | 宽扁木片，两条长木纹，一端略歪。用作施工板、补板和浮木，漂移时可攀边。 |
| [WK07f 成捆材料](../References/ArtSheets/index.html#WK07f) · R | 1.06 × 0.44 × 0.36 | [正](../References/ArtSheets/Views/WK07f-front.png) [右](../References/ArtSheets/Views/WK07f-right.png) [俯](../References/ArtSheets/Views/WK07f-top.png) [背](../References/ArtSheets/Views/WK07f-back.png) | 三层板条，双道粗麻绳捆住。WK07d 截为 0.96 后与 0.93 长的 WK07e 重排。搬到位置后散开，底座、柱、墙和顶各一捆。 |
| [WK09 村民提灯](../References/ArtSheets/index.html#WK09) · B | 0.32 × 0.32 × 0.53 | [正](../References/ArtSheets/Views/WK09-front.png) [右](../References/ArtSheets/Views/WK09-right.png) [俯](../References/ArtSheets/Views/WK09-top.png) [背](../References/ArtSheets/Views/WK09-back.png) | 琥珀色灯芯，焦糖色矮罩和拱形提环。环、灯座、灯芯分开，持环、立灯和熄灯同件。桌灯改低座。 |

### 建设与模仿 · 5 份

| 图册位置 · 批次 | 尺寸 H | 独立投影图 | 造型与拆分 |
|---|---|---|---|
| [BD01 试门框](../References/ArtSheets/index.html#BD01) · R | 1.48 × 0.18 × 1.53 | [正](../References/ArtSheets/Views/BD01-front.png) [右](../References/ArtSheets/Views/BD01-right.png) [俯](../References/ArtSheets/Views/BD01-top.png) [背](../References/ArtSheets/Views/BD01-back.png) | 两侧定位木桩与可拆横木，门心保持空。沿用 WK07c、WK07d，随工地试宽度，试走时标桩能挪动。 |
| [BD02 粮仓](../References/ArtSheets/index.html#BD02) · C | 3.25 × 2.86 × 2.93 | [正](../References/ArtSheets/Views/BD02-front.png) [右](../References/ArtSheets/Views/BD02-right.png) [俯](../References/ArtSheets/Views/BD02-top.png) [背](../References/ArtSheets/Views/BD02-back.png) | 抬高木底、矮厚墙和金穗脊，正面大门带缓坡。底座、立柱、墙板和屋顶分层。门净宽 1.28，背粮可入。 |
| [BD03 驿站](../References/ArtSheets/index.html#BD03) · C | 3.9 × 3.12 × 2.83 | [正](../References/ArtSheets/Views/BD03-front.png) [右](../References/ArtSheets/Views/BD03-right.png) [俯](../References/ArtSheets/Views/BD03-top.png) [背](../References/ArtSheets/Views/BD03-back.png) | 长挑檐、深色木柱、后门贯通，两边低侧栏。屋顶单独，入口净宽 2.10，门前回转直径 2.40。墙板不封死车道。 |
| [BD04 绑扎小桥](../References/ArtSheets/index.html#BD04) · R | 2 × 1.08 × 0.34 | [正](../References/ArtSheets/Views/BD04-front.png) [右](../References/ArtSheets/Views/BD04-right.png) [俯](../References/ArtSheets/Views/BD04-top.png) [背](../References/ArtSheets/Views/BD04-back.png) | 细枝并排，两个支点旁各有一道捆绳。沿用 WK07b–e，模块按缺口伸展。净宽试 0.90，加高 0.20 时两端各接长 1.20 的坡。 |
| [BD05 吸水纸屑](../References/ArtSheets/index.html#BD05) · R | 0.42 × 0.34 × 0.028 | [正](../References/ArtSheets/Views/BD05-front.png) [右](../References/ArtSheets/Views/BD05-right.png) [俯](../References/ArtSheets/Views/BD05-top.png) [背](../References/ArtSheets/Views/BD05-back.png) | 不规则三角纸片，一角露出两层纸边。从 PR06 派生，握干角，吸水时独立显湿。 |

### 祈祷、祭坛和神明之手 · 6 份

| 图册位置 · 批次 | 尺寸 H | 独立投影图 | 造型与拆分 |
|---|---|---|---|
| [RT01 蓝线小碟](../References/ArtSheets/index.html#RT01) · B | 0.85 × 0.85 × 0.095 | [正](../References/ArtSheets/Views/RT01-front.png) [右](../References/ArtSheets/Views/RT01-right.png) [俯](../References/ArtSheets/Views/RT01-top.png) [背](../References/ArtSheets/Views/RT01-back.png) | 奶白陶，浅底小圈足，内沿钴蓝一圈宽 0.07，局部稍歪。碟与食物分开。两拇指初距 0.40，接礼时碟底可托。 |
| [RT02 低祭坛](../References/ArtSheets/index.html#RT02) · C | 2.35 × 1.05 × 0.46 | [正](../References/ArtSheets/Views/RT02-front.png) [右](../References/ArtSheets/Views/RT02-right.png) [俯](../References/ArtSheets/Views/RT02-top.png) [背](../References/ArtSheets/Views/RT02-back.png) | 奶灰石台，正面光洁，顶面中部有浅圆祭面。顶面、壁画留白、侧面太阳纹分区。RT01 可偏放，中央仍能点。 |
| [RT03a 祭品小轮](../References/ArtSheets/index.html#RT03a) · R | 0.24 × 0.065 × 0.24 | [正](../References/ArtSheets/Views/RT03a-front.png) [右](../References/ArtSheets/Views/RT03a-right.png) [俯](../References/ArtSheets/Views/RT03a-top.png) [背](../References/ArtSheets/Views/RT03a-back.png) | 圆木轮毂与四根木辐，中心有孔。缩用 WK06 轮，独立祭品，沿外缘滚动。 |
| [RT03b 裂泥块](../References/ArtSheets/index.html#RT03b) · C | 0.27 × 0.21 × 0.16 | [正](../References/ArtSheets/Views/RT03b-front.png) [右](../References/ArtSheets/Views/RT03b-right.png) [俯](../References/ArtSheets/Views/RT03b-top.png) [背](../References/ArtSheets/Views/RT03b-back.png) | 干灰褐泥，顶面一道分叉裂痕。两瓣沿裂线分开，捻碎以小粒替代，水滴纹另画。 |
| [RT05 太阳纹](../References/ArtSheets/index.html#RT05) · C | 0.35 × 0.08 × 0.35 | [正](../References/ArtSheets/Views/RT05-front.png) [右](../References/ArtSheets/Views/RT05-right.png) [俯](../References/ArtSheets/Views/RT05-top.png) [背](../References/ArtSheets/Views/RT05-back.png) | 八片金色谷壳围出一颗透亮陶珠。作为出现后附加件，贴祭坛立面。中央陶珠独立亮暗。 |
| [RT06 神明之手](../References/ArtSheets/index.html#RT06) · B | 1.55 × 0.46 × 2.05 | [正](../References/ArtSheets/Views/RT06-front.png) [右](../References/ArtSheets/Views/RT06-right.png) [俯](../References/ArtSheets/Views/RT06-top.png) [背](../References/ArtSheets/Views/RT06-back.png) | 掌面朝前，拇指在画面左侧。暖蜡圆指，无指甲，短腕渐隐。独立五指与掌腕，指尖提人、落光、摊掌、托碟。近景显示大小随镜头调节。 |

### 夜宴 · 5 份

| 图册位置 · 批次 | 尺寸 H | 独立投影图 | 造型与拆分 |
|---|---|---|---|
| [FE01 月牙邀请函](../References/ArtSheets/index.html#FE01) · B | 0.54 × 0.035 × 0.7 | [正](../References/ArtSheets/Views/FE01-front.png) [右](../References/ArtSheets/Views/FE01-right.png) [俯](../References/ArtSheets/Views/FE01-top.png) [背](../References/ArtSheets/Views/FE01-back.png) | 象牙厚纸，顶端穿孔，中央月牙镂空，非印刷图案。孔心挂绳，背面月牙反向。开关仍归台灯。 |
| [FE02 夜宴长桌](../References/ArtSheets/index.html#FE02) · C | 3.85 × 1.65 × 0.46 | [正](../References/ArtSheets/Views/FE02-front.png) [右](../References/ArtSheets/Views/FE02-right.png) [俯](../References/ArtSheets/Views/FE02-top.png) [背](../References/ArtSheets/Views/FE02-back.png) | 厚木圆角桌板，四根内收桌腿，靠近玩家一侧留大间隔。桌面和桌腿可一起搬运，座位由摆放决定，桌面无预制盘子。 |
| [FE03 月亮纹浅盘](../References/ArtSheets/index.html#FE03) · B | 0.55 × 0.55 × 0.068 | [正](../References/ArtSheets/Views/FE03-front.png) [右](../References/ArtSheets/Views/FE03-right.png) [俯](../References/ArtSheets/Views/FE03-top.png) [背](../References/ArtSheets/Views/FE03-back.png) | 奶白浅盘，底部麦金色月牙印记，外缘无蓝线。一款复用六只，食物遮住月牙，不能作为回礼碟。 |
| [FE04a 端菜钵](../References/ArtSheets/index.html#FE04a) · R | 0.49 × 0.49 × 0.17 | [正](../References/ArtSheets/Views/FE04a-front.png) [右](../References/ArtSheets/Views/FE04a-right.png) [俯](../References/ArtSheets/Views/FE04a-top.png) [背](../References/ArtSheets/Views/FE04a-back.png) | 赤陶矮钵，窄奶白口沿，底足略宽。从 WK02a 改深度。试三人同时端菜，各自握钵，食物另算。 |
| [FE04b 举杯小盏](../References/ArtSheets/index.html#FE04b) · C | 0.21 × 0.21 × 0.23 | [正](../References/ArtSheets/Views/FE04b-front.png) [右](../References/ArtSheets/Views/FE04b-right.png) [俯](../References/ArtSheets/Views/FE04b-top.png) [背](../References/ArtSheets/Views/FE04b-back.png) | 琥珀色矮盏，半圆鼓腹，小圈足。单手握杯身，放桌和举杯同一件。 |

### 11.3.1 试装用哪一组尺寸

[原图与试装对照](../References/ArtSheets/index.html#layout)可以切换两套桌面。以下是步骤 11 为试装选择的目标，均按宽 × 深 × 高计。原图没有重绘。涉及颜色、比例、视角的改动，先改参考或明确分件校准方式，再交对应模型。不得靠整体缩放调整会影响路宽或交接的部位。

| 编号 | 原图 H | 试装 H | 依据与验收 |
|---|---|---|---|
| [PR05](../References/ArtSheets/index.html#PR05) | 1.46 × 1.46 × 0.28 | 2.22 × 2.22 × 0.49 | 保留 R4 蓝盖，按主壳约 2.13 外留齿尖余量。内口约 1.86，水面自 0.095 升至溢流面 0.425。最高沿含圆角。换蓝色参考后验手、碗和浅水。 |
| [PR06](../References/ArtSheets/index.html#PR06) | 2.05 × 1.60 × 0.065 | 2.55 × 2.10 × 0.10 | 保留截水和救援时接触的纸面。湿痕与压纹跟纸，移走后检查余量。 |
| [EN02a](../References/ArtSheets/index.html#EN02a) | 3.20 × 2.20 × 0.22 | 2.21 × 2.32 × 0.23 | 畦心相距 2.50，旧宽会重叠 0.70。试装净隔 0.29，按实地接出水口。 |
| [EN03](../References/ArtSheets/index.html#EN03) | 4.80 × 3.30 × 0.56 | 6.70 × 4.40 × 1.00 | 书脊朝左，封皮上表面对齐书面放置高度，4∶3 窗口仍能分别拿到尺和纸。 |
| [WK03](../References/ArtSheets/index.html#WK03) | 0.72 × 0.72 × 0.38 | 0.80 × 0.80 × 0.38 | 双辫子翻底前后用同一只掌纹篮。两手露出，翻转不露出第二份救济粮。 |
| [FE01](../References/ArtSheets/index.html#FE01) | 0.54 × 0.035 × 0.70 | 1.18 × 0.035 × 1.29 | 先沿用灰盒月亮的可抓范围。只用正面输入，月牙和绳孔切穿。斜看和关灯后都能认出。 |
| [FE02](../References/ArtSheets/index.html#FE02) | 3.85 × 1.65 × 0.46 | 4.40 × 2.30 × 0.48 | 保持灰盒六个盘位。旧桌最靠前处超出 0.18。保留四腿，端菜、拍座、递碟均以新桌高试装。 |
| [FE03](../References/ArtSheets/index.html#FE03) | 0.55 × 0.55 × 0.068 | 0.68 × 0.68 × 0.068 | 在原稿和灰盒约 0.77 的盘径之间试排，净底约 0.50。月牙沿中心铺平，粮食压住图案。 |

**夜宴摆放。** 沿用 [R4 席位坐标](../Game/src/night.ts)，相对桌心用横向和纵深记位置，靠玩家一侧为负。后三只餐盘在纵深 +0.71，横向 −1.15、0、+1.15。左右盘为 (±1.80, 0)，孩子盘为 (−0.96, −0.73)，回礼碟起点为 (+0.29, −0.39)。桌面纵深半长 1.15，回礼碟半径 0.425。碟心越过 −0.725 时碟沿开始外探，推到 −1.14 前必须有手承托或把停点前移。未接礼就等在稳妥的位置，不能悬空。另试信任为 0 的祭坛摆法。

**席位和食物。** FE02 自带六个席凳及玩家空位，直接复用桌脚与板材。成人座高先用 0.22，儿童 0.32，旁边宽位先留 0.875 × 0.533。可选门边凳 EN07b 不承担剧情。每个到席者有自己的月亮盘和小盏，最多六套。回礼用全局唯一 RT01。FE04a 先备三个端菜实例，按实际同时端菜人数增减。先点人数，再数盘，最后核对七份粮的归属。

**其他同屏数量。** 三间小屋复用 EN04。两畦各按九株试摆，收成仍按每畦七份结算。仓、站可同时施工，各四批料，另留架灯材料。三盏路灯和三处席灯共用外形，另用两个桌面暖光。掌心只存一束，显示层按灰盒预留四处光斑，亮斑数量不改变存光条件。两岸各一根警示桩，水退两次安全通过后仍保留旧线和桩。

### 放在一起看 · 纸面尺寸检查

| 组合 | 首轮结果 | 正式模型再查 |
|---|---|---|
| PR03 与 WK06 | 顶面净宽 0.90，双轮外宽 0.70。正中直行时两侧各余 0.10，超过每侧 0.05 的直行余量要求。 | 斜放后的两头、入口高差、轮轴支撑和车把回转另验。 |
| PR05 与 WK02a | 试装内口 1.86，碗外宽 0.48。居中每侧余 0.69。 | 两手能进去，端碗不穿盖沿，末一碗可以倾斜舀到。容量仍按 2.5 碗。 |
| WK05 与 WK06 | 每袋底面约 0.21 × 0.23，两列三排占 0.42 × 0.69。试用车斗内净尺寸 0.46 × 0.76。 | 留意袋口和手臂。第七份由同行者背回，车斗不再塞一袋。 |
| RT01 与 RT02 | 碟径 0.85，祭坛顶深 1.05。前后合计余 0.20，横向偏放给中心留出空间。 | 碟子、中央重看与侧面太阳纹同时可点，托碟时手指能进到底下。 |
| FE02、FE03 与 RT01 | 试装桌面 4.40 × 2.30，盘径 0.68，回礼碟 0.85。左右餐盘与桌沿最小间隙 2.20 − 1.80 − 0.34 = 0.06。 | 玩家的缺口留在孩子旁，试推、停、接三次动作，餐具与烛光让出手和脸。 |

## 11.4 复用、材质、特效与界面定义

本轮用色只作为模型和贴图的对照，未制作正式材质。参考 [A 方案](../References/ArtStyle/A-Miniature-Clay.png) 的暖光，白底图方便比较物体本色。

| 材质组 | 分配 | 造型与光照要求 |
|---|---|---|
| 哑光彩泥 | 人物、帽子、发辫、厚瓦、花叶 | 暖杏肤色、栗色头发。保留边缘不齐和浅压纹，小尺度看轮廓，大尺度看指腹的接触。 |
| 釉陶与漆面 | 杯、碗、碟、铅笔、瓶盖 | 奶白底与蓝线留明度差，漆笔六棱保留一段窄高光。移灯不能让高光留在原处。 |
| 木、纸、麻 | 桌、书、尺、推车、桥、篮、粮袋和邀请函 | 木纹沿长边，编织用宽带，纸湿后颜色沉下。月牙邀请函真镂空，盘底月牙只印色。 |
| 金属与光芯 | 灯、笔尾、餐盒、镰刀 | 铜色与银灰分开，亮芯独立开关，闭灯后保留边缘。两轮、镰刃及绳结须看清接触位置。 |
| 水与神迹 | 蓝绿浅水、暖蜡手、太阳纹 | 水边有窄反光，水下支点仍可见。掌心先试约 25% 不透明、指缘 50%。手势微光不替路灯提供照明。 |

### 不另起整件模型的 11 项需求

| 需求 | 对应来源或表现 |
|---|---|
| EN05 | 车辙、裂土、湿痕和旧水线贴合现场，警示桩复用 WK07c。碎屑复用 PR04a，水滴沿用 FX01。 |
| WK08 | WK07d 只做 1.52 H 横木母件。救援杆另按两手距离加两端握区定长，够不到就换站位。浮木复用 WK07e，另定可攀位置。 |
| BD06 | 错位瓦片、松木板、支撑桩从 EN04、EN07c 和 WK07c–e 组合，按损坏状态复位。 |
| RT04 | 补条纹杯、台灯与自然退水的湿边。只有真正改架高岸才画高岸桥。回顾按实际贡献选故事，R4 只验证取水与照路。 |
| FE05 | 席灯复用 WK09，减低灯座，缩小照明范围。 |
| AN01 | 基础、劳动、交接与聚餐动作按 11.2 分配。 |
| AN02 | 表情、习惯、辫尾和帽尖跟随动作，按 11.2 检查。 |
| FX01 | 真实水线、纸巾湿痕与退水边界分别跟随容器、纸面和地面。 |
| FX02 | 灯光、触地阴影、掌心日光和回礼高光按状态触发。 |
| UI01 | 指针、短弧、物件与遇险提示等二维反馈。 |
| UI02 | 暂停便签、操作图示、物品找回和重开确认。 |

### 状态与可读性

- **环境与灾后**　车辙两条并行，水先触车辙再漫桥。田土开裂与湿润分层。低岸、浅滩和缓坡由 EN02b 的轮廓配合《08》9.3 的实际地形定义，施工桩、临时支撑和歪瓦只在对应阶段出现。
- **壁画和祭品**　准备摊手、滴水、盖口、种子、笔棱、枝桥、纸角、干岸、车辙、小灯、木条与同伴轮廓。按经历组合。水滴纹能被手覆盖，太阳陶珠有未出现、蓄光、预览和已用四态。
- **操作反馈**　常态指针、可碰暖边、按住短弧、旋转与放置轮廓、支点滑落、断边、手掌托起、碟沿亮一次。落点预览不照亮道路。画外遇险借用六位村民的头部轮廓，分别配两道波纹。
- **暂停便签**　提供暂停、返回、继续、切换、找回、重开确认和焦点样式。鼠标三键、滚轮、空格与 Esc 采用同一套简图。正文另排，贴图不烘焙文字。显示已经见过的线索。
- **神明之手**　同一手形依次定义后领轻提、帮助摊掌、释放日光和碟下承托四种姿势。抓取时指腹碰衣领，摊掌时让出小人面部。关节连续性和腕部渐隐留到实际模型验证。

## 11.5 分批与复用 · A 批已试制，B 批在制

**数量说明**　11.1 的 53 项需求包含 6 个人物组、36 个有实体图纸的物件组和 11 项复用或表现需求。36 组细分成 53 份物件图纸，加上 6 位村民共 59 份参考。图纸数与原始需求数恰好相同，两种统计不相加。

| 批次 | 条目 | 后续用途 |
|---|---|---|
| A · 首件验证 | 2 | CH05、PR03 |
| B · 角色与关键道具 | 23 | CH01、CH02、CH03、CH04、CH06、PR01、PR02、PR04、PR04a、PR05、PR06、PR07、PR08、WK02a、WK03、WK04、WK05、WK06、WK09、RT01、RT06、FE01、FE03 |
| C · 村庄和生产 | 22 | EN03、EN04、EN06a、EN06b、EN06c、EN06d、WK01a、WK01b、WK01c、WK02b、WK07a、WK07b、WK07c、WK07d、WK07e、BD02、BD03、RT02、RT03b、RT05、FE02、FE04b |
| E · 可选陈设 | 2 | EN07a、EN07b |
| R · 从原件派生 | 7 | EN07c、WK07f、BD01、BD04、BD05、RT03a、FE04a |
| L · 地形与布局 | 3 | EN01、EN02a、EN02b |

**候选共 49 件**，包括 6 个角色正面 T Pose、19 件单图物件和 24 件多图物件。E 批两件为可选。R 批 7 件从原件派生，L 批 3 件用于桌面布局，不重复送生成。实际候选输入共 80 张。正式件数随拆分和首件表现调整。分批表示审查顺序，不能把多件物体的参考图当成同一个主体的多个角度。

1. **当前交付**　图册提供形象、造型图、动作与材质需求、尺寸和图片映射。49 个候选中，CH05 与 PR03 已各用一张图生成一次。[输入表](../References/ArtSheets/Inputs.csv)逐行标记已生成和未提交，[原件记录](../SourceAssets/SampleA/Origins.json)保存图像校验值及生成、导出编号。
2. **A 批试装**　[同机位看原件与调整件](../Builds/首件试装-A.html)。PR03 原件等比放大后过厚，保留原网格轮廓并校出 0.90 H 平顶。CH05 已试四个握持终点，另有[开场翻篮与中途投喂](../Builds/空篮祈愿-A2.html)和[首趟取水动态复测](../Builds/双辫子取水-A2.html)。手臂留白待改，其他动作未整体制作。若下一批也丢失关键侧面特征，先补同物斜视，再决定是否重试。
3. **批量生成时**　逐件检查同一主体、方向、比例、完整轮廓及空手姿势。多视图按方向分开上传，用服务返回的图片标识对应各自视角。若由 Tripo 补视图，按返回的方向标识和实际画面双重核对。只提交确认过的主体，保存原图版本、任务编号、资产链接和截图。保留重试记录，避免重复提交。
4. **模型、材质、绑骨、动作**　按需用 Blender 清理、分件和校准支点。材质复核后，五位成人先试共用骨架布局，儿童单独校准，神明之手单独处理。依次核对脚底、后领、手掌、拇指、食指、工具握点、转轴和开合位置。最后才制作动作，交接、放手与接触事件分别核对，保留原件和网页端测试件。
5. **回到整桌验收**　沿用《08》9.5 的主视图预算。六人 60,000 个三角形，建筑与灯架 54,000，道具与食物 42,000，环境与作物 36,000，水、手与反馈 16,000，预留 32,000。与同屏实例、投影、绘制次数及帧耗时一起实测。图集没有验证实际网格、自动绑定或运行性能。

### 11.5.1 图纸如何交到下一步

[本地候选输入表](../References/ArtSheets/Inputs.csv)采用 UTF-8，逐行列编号、批次、优先级、视图方向、相对路径、文件大小和 SHA-256。[本地核验记录](../References/ArtSheets/Checks.json)另列所有独立参考图。219 张包括六人正面 T Pose 和 213 张物件投影，黄帽子分镜、概念板、界面和实机截图不送生成。

| 图纸问题 | 处理 |
|---|---|
| EN06c、EN07a、WK02a、WK07c、FE04b 的正面和右视文件逐字节相同 | 白花取俯视花冠，花茎沿用作物茎。其余取正面。碗、罐和杯要查中空，正面单图不能表达开口时补同物斜视。保留原侧图供量高。 |
| EN07b、FE02 从正上方看不到腿 | 改用正面和右视。FE02 以试装尺寸复排桌腿，长边和短边不能一起等比缩放。 |
| FE01 薄边不提供月牙厚度以外的结构 | 改为单张正面，按试装外框校正绳孔位置。月牙镂空后检查透光。 |
| PR03、PR07、PR06 等薄件 | 取单张宽面，图名可能为 top。只使用单图入口。单图识别失败时先补斜视，不向右视槽放俯视图。 |
| 新尺寸或颜色与原图有差异 | 对照 11.3.1 和逐件试装备注。PR05 红盖须先改蓝。先把换色、改比例或补视角的原图另存新版本，同组同步更新，随后重建候选路径和校验值。 |
| R 和 L 批 | R 批从指定母件拆分和重组，L 批按桌面几何和水路搭建。两批均无生成输入。原件到场前不做正式拓扑或绑定。 |

### 11.5.2 首件与批量验收

| 顺序 | 拿什么检查 | 可以继续的依据 |
|---|---|---|
| A1 · [PR03 黄铅笔](../References/ArtSheets/index.html#PR03) | 先查 8 × 1.10 × 0.30 的扁六棱，原点在整笔中点。局部横轴从笔尖指向笔尾，承托直段落在 −3.00 到 +3.50，中心偏 +0.25。 | 平顶宽 0.90，双轮外宽 0.70。车和车夫长 1.80，轮径按 0.34 试。直行、斜搭、抽走支撑先撤离均能复现。旋转笔身时高光和阴影跟实际灯向变化。 |
| A2 · [CH05 双辫子](../References/ArtSheets/index.html#CH05) | 正面单人空手 T Pose。先比对双腿与上臂留白，辫尾离肩，指尖独立性。再依次试翻篮、舀水、背粮、双手握车把。 | 全桌与跟随都能认人，手臂先留 0.12 H 间隙，近景握点误差以 0.02 H 为试值。碗中有水时手腕不翻，交接后不多出同一件物品。 |
| 步骤 13 验收前 | 三位短玩、两位完整试玩仍待测。两位短玩能自主回应并复述接手，两位完整试玩都能自行走到递礼并理解去向，五人中至少两人主动提及意外或试第二次。 | 按[《08》9.8](08_TechnicalDesign.md)核对原话与提示，排查重复误解。步骤 12 复核本批图纸后按 B、C、可选 E 顺序制作。每批保留失败版本、来源与对照。 |

首件先用灰盒替身验证交接，不要求先生产全部 B 批道具。每件后续依次检查原始网格、必要的 Blender 调整、材质、骨架与蒙皮、动作触点、网页实景。第二件首样和同组重试都要沿用原件记录，避免重复提交。


## 版本记录

v0.1 按负责人调整，提前进行步骤 11 的资源定义。第 11.1 节待确认。第一轮灰盒任务书仍为草案，未派发。尚未生成模型或进行实机验证。

v0.2 确认 11.1 的 8 类、53 项美术需求范围，进入 11.2.1。新增黄帽子与蓝线小碟的概念图、造型、持碟动作和三个视角的检查办法。造型提案待确认，未制作 3D 模型。

v0.3 确认黄帽子与蓝线小碟的造型方向。在 11.2.1 补全动作清单，区分求助线索、进度条件与生活表演。动作分组待确认，未制作或测试动画。

v0.4 确认黄帽子动作分组。按负责人调整，先完成整套美术资源定义，后续再进入 Tripo 模型生成、材质、绑骨与动作制作。新增六张正面 T Pose、黄帽子关键姿势、53 份物件图纸、图册和批次清单。11.2.2–11.5 待整体审阅。

v0.5 负责人允许先做步骤 11。用 R4 对照 59 份参考，补齐换岗与两种粮篮的表现、八项试装尺寸和 66 条动作定义。复核 219 张视图与分批路径，保留旧稿。R4a 补测拿篮差异。步骤 12 回填两件原件和试装链接，真人首玩和批量生产仍待进行。

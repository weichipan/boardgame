# 《八份口供》Steam 发行待办清单

[仓库导览](README.md) · [玩法 v1.2](../README.md) · [平面试玩](https://weichipan.github.io/boardgame/play/)

**当前目标是准备公开商店页，开始积累愿望单。** 现有平面试玩可验证规则，[水鸟与场景原型](../art/harbor-birds/README.md)可用于讨论美术方向。等联机版能展示真实对局，再从中取材送审。

这份清单按国际版 Steam 自行发行编排，只跟踪发行工作。**必做**依据 Steamworks 要求，**建议**供团队安排，**按需**仅在采用对应功能或路线时执行。未勾选表示待确认。完成后把 `[ ]` 改成 `[x]`，不适用项写明跳过原因。具体要求以该 AppID 的后台清单为准。

| 里程碑 | 负责人 | 目标日期 | 完成时记录 |
| --- | --- | --- | --- |
| 确认谁有权发行、签约和收款 | 待定 | 待定 | 双方确认日期 |
| 创建 Steam 应用 | 待定 | 待定 | 缴费日、后台最早可发行日 |
| 公开「即将推出」页面 | 待定 | 待定 | 公开日、商店链接 |
| 完成联机送审演练 | 待定 | 待定 | 测试版本号、可组局时段 |
| 正式发售 | 待定 | 待定 | 发行时间和时区、上线版本号 |

> **这是公开仓库。** 证件、银行税务资料、合作协议原件、分成数字、密钥、未公开档期和测试账号留在私有空间。这里仅记可公开的进度。

## 1 · 现在就能做

- [ ] **必做**　确定由有发行权的个人或公司签署协议、收款。核对法定名称与银行账户户名，另定商店展示的开发者和发行商名称。[登记要求](https://partner.steamgames.com/doc/gettingstarted/onboarding?l=schinese)
- [ ] **建议**　两位合作者书面确认 v1.1 原稿、后续规则、代码、美术和品牌的使用授权、署名、费用分摊、收入结算、退出及交接办法。
- [ ] **必做**　确认每项交付和宣传素材都有相应使用权。登记作者、来源、授权范围、署名要求及凭证位置，覆盖模型、字体、音乐、音效、插件和宣传片。随包使用 Three.js 时核对[已有许可](../art/harbor-birds/THREE-LICENSE.txt)。[Steam 发行准则](https://partner.steamgames.com/steamdirect?l=schinese)
- [ ] **建议**　核查《八份口供》及候选外文名是否重名或存在品牌冲突。商定首发地区、平台、语言、付费方式和预算，预留翻译、宣传片及联机服务费用。
- [ ] **建议**　写一页对外介绍，先答清楚「最低几人、朋友怎么进房、少人能否补位、是否需要语音、每人是否要各买一份」。把未确定项留在内部，宣传只写能兑现的功能。
- [ ] **建议**　建立客服邮箱和反馈表，约好 4 人、6 人、8 人测试桌及候补。现在可用纸牌或平面版测规则，待联机版可用后再测入房、等待和掉线。
- [ ] **按需**　若计划收集语音、账号信息、日志或分析数据，列明收集方、用途、保存期限及删除渠道。按目标地区和所用服务核对隐私告知、许可协议及未成年人相关要求。
- [ ] **按需**　若另行发行到[蒸汽平台 Steam China](https://partner.steamgames.com/doc/store/china)，另排国内出版合作、审批与版号流程。

## 2 · 注册 Steamworks 并创建应用

- [ ] **必做**　由签约方使用自己的 Steam 账号进入 [Steam Direct](https://partner.steamgames.com/steamdirect?l=schinese)，签署电子文件。已有合作伙伴账号则核对现有资料及可用应用额度。
- [ ] **必做**　确认付款人，支付本作的 [Steam Direct 费](https://partner.steamgames.com/doc/gettingstarted/appfee?l=schinese)并留好凭证。每款新产品 100 美元或等值当地货币，可能另计税费，不能用 Steam 钱包。费用不可退款，达到 1,000 美元调整后总收入后可随后续付款收回。
- [ ] **必做**　完成身份验证、银行资料、税务问卷及补件，确认后台已验证。首次登记为这些步骤预留 15–30 天，留意验证邮件。[登记流程](https://partner.steamgames.com/steamdirect?l=schinese)
- [ ] **必做**　由付款人激活应用额度，创建本作并记录 AppID、缴费日期和后台提示的最早发行日。
- [ ] **建议**　通过 [Steamworks 用户管理](https://partner.steamgames.com/doc/gettingstarted/managing_users?l=schinese)单独邀请 Yoga，按分工授权。对方接受后管理员在 7 天内确认。GitHub 协作权限不会同步到 Steamworks。
- [ ] **必做**　核对实际发布人在本作同时拥有「在 Steam 上发布应用更改」和「管理定价与折扣」权限，公开页面和发售都要用。[发行权限](https://partner.steamgames.com/doc/store/releasing?l=schinese)

## 3 · 公开商店页，开始收愿望单

### 商店资料

- [ ] **必做**　统一游戏名、开发者和发行商。填写英文默认字段、简体中文的简短及详细介绍、客服联系方式和标签。游戏支持的语言另按实际界面、字幕、音频勾选。[商店页审核清单](https://partner.steamgames.com/doc/store/review_process/page)
- [ ] **必做**　逐个平台填最低配置，核对在线多人模式、玩家人数、手柄支持和联网要求。若有第三方账号、反作弊或额外用户协议，按后台要求披露。
- [ ] **必做**　填写内部预计发行日。对外可先显示「即将推出」或季度。进入预计日期前两周后自行改期会受限，提前复查。[发行日期](https://partner.steamgames.com/doc/store/release_dates?l=schinese)
- [ ] **必做**　完成[内容调查与年龄分级](https://partner.steamgames.com/doc/gettingstarted/contentsurvey?l=schinese)。根据实际举枪、命中、受伤及血腥程度填报，核对目标地区分级结果。
- [ ] **必做**　填写生成式 AI 部分。区分内部辅助工具与实际交付给玩家的美术、音频、文字、翻译等内容。若游戏运行时实时生成内容，还要说明安全措施。当前[规则驱动的电脑玩家](../simulator/bot.js)本身不构成实时生成式 AI。

### 素材交付

| 交付项 | 像素规格及验收要点 |
| --- | --- |
| [商店宣传图](https://partner.steamgames.com/doc/store/assets/standard?l=schinese) | 形象图 920×430、小图 462×174、主图 1232×706、竖图 748×896 |
| [游戏库素材](https://partner.steamgames.com/doc/store/assets/libraryassets) | 封面 600×900、页头 920×430、无字背景 3840×1240、透明 Logo 宽 1280 或高 720 |
| [客户端图标](https://partner.steamgames.com/doc/store/assets/community) | 快捷方式 256×256 或 512×512，PNG 或 ICO。应用图标 184×184，JPG |
| [实机截图](https://partner.steamgames.com/doc/store/assets/standard?l=schinese) | 至少 5 张不同的玩法截图，16∶9，最低 1920×1080 |

- [ ] **必做**　上传并预览宣传图、游戏库素材和图标。基础宣传图只用游戏美术、正式名称及官方副标题。缩小检查辨识度，检查 Logo 在库背景上的位置。[图像规则](https://partner.steamgames.com/doc/store/assets/rules)
- [ ] **必做**　从待发行游戏截取实机画面，至少 5 张标为「玩法展示」，逐张核对全年龄标记。角色合影、概念图和独立网页模拟器不能代替联机实机截图。

**建议拍这五张**　从自己的座位看圆桌 → 私查身份 → 选公开主址与秘密备址 → 玩家举枪、另一人出挡板 → 信件改投与胜负揭晓。每张只展示该玩家正常能看到的信息。

### 提交与公开

- [ ] **必做**　预览中英文页面，逐项完成「商店状态」清单并点「标记为就绪待审」，跟进反馈直到批准。官方建议至少在计划公开前 **7 个工作日**提交。[即将推出](https://partner.steamgames.com/doc/store/coming_soon?l=schinese)
- [ ] **必做**　获批后手动发布为「即将推出」。从外部打开商店页，检查愿望单按钮、图片和语言，记录实际公开日。发售前须公开满 **两周**。
- [ ] **建议**　将正式商店链接加入项目介绍和宣传渠道。准备可分享的短视频、媒体素材包、招募公告及测试时段，记录访问与愿望单变化。

## 4 · 选择测试和曝光方式

以下路线都可选。建议先约固定桌，再扩大人数，避免同时开放多个入口却没人能凑齐 4 人。

- [ ] **按需**　开通 [Steam Playtest](https://partner.steamgames.com/doc/features/playtest?l=schinese) 关联应用，完成简化审核。商店页公开前可用测试密钥定向邀请，公开后可分批接受报名。免费测试，结束时关闭报名并停用测试。
- [ ] **按需**　若做 [Steam Demo](https://partner.steamgames.com/doc/store/application/demos?l=schinese)，创建关联的试用版 AppID，单独走清单、审核及发布。实测新玩家能否从下载一直玩到结算。
- [ ] **按需**　若参加 [Steam 新品节](https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest?l=schinese)，先选届次，记下报名、Demo 送审及公开截止日。每款游戏只能参加一次，需公开本体商店页、开幕前提供可玩的 Steam Demo，闭幕前保持未发行，含抢先体验。Playtest 不能代替 Demo。
- [ ] **按需**　若选择[抢先体验](https://partner.steamgames.com/doc/store/earlyaccess?l=schinese)，先确认当前版本已有足够可玩内容，填写专门问卷并按要求送审，明确当下可玩内容、后续计划和定价安排。

## 5 · 定价、联机演练和版本送审

先提交商店页，之后才能提交游戏版本。两项都须获批才能发行。团队建议在目标发售前至少两周完成首次版本送审，给补件和复审留时间。[发行流程](https://partner.steamgames.com/doc/store/releasing?l=schinese)

- [ ] **必做**　确认销售程序包。付费发行时设置各地区价格，提交审核并确认价格已发布。若免费发行，按免费产品路线核对后台设置。[定价](https://partner.steamgames.com/doc/store/pricing?l=schinese)
- [ ] **按需**　若做[首发优惠](https://partner.steamgames.com/doc/marketing/discounts?l=schinese)，在发售前配置并复核，折扣幅度 10%–40%，持续 7–14 天。
- [ ] **必做**　上传至少一支真实玩法宣传片，标为「玩法展示」，等转码完成并确认商店可见。可用「原本送给 2 号，一枪改投 4 号」展示一次反转。[版本审核清单](https://partner.steamgames.com/doc/store/review_process/build)
- [ ] **必做**　用 [SteamPipe](https://partner.steamgames.com/doc/sdk/uploading?l=schinese) 上传接近发售的完整版本并设为默认分支。核对安装目录、启动项、运行依赖、平台和语言。确认开发者包与商店包包含相同的内容仓库（Depot），发布待生效设置。
- [ ] **必做**　送审前一周内通过 Steam 客户端全新安装，点「开始游戏」并运行至少 5 分钟。逐项复核页面承诺的功能、语言、配置及内容调查与实机一致。[构建审核项目](https://partner.steamgames.com/doc/store/review_process/build)
- [ ] **建议**　完成 4、6、8 人各一局，覆盖好友邀请、空房等待、房主离开、掉线、恢复或退出、结算及再来一局。确认每个座位只能看到有权知道的身份、手牌与备址。
- [ ] **必做**　**确保审核员能加入真实对局或可用服务器。** 在送审备注中写明下方信息，安排足够玩家或其他可行的开局方式。由没参与配置的人照说明走一遍。[多人审核要求](https://partner.steamgames.com/doc/store/review_process/build)
- [ ] **必做**　完成「游戏生成版本」清单并提交审核。保持联机环境可用，跟进反馈、修改并确认审核通过，记录最终候选版本号。

**送审备注模板**　复制到 Steamworks 后补全，凭据只通过私密渠道提供。

> 本作支持 4–8 人在线对局。启动后进入【菜单路径】，通过【加入方式】进入【地区或房间】。可测试时段为【日期、时区、起止时间】。不足 4 人时【如何补齐人数或联系陪测】。开始后通过【操作】体验查验、举枪和改投。若需要第三方账号或服务器，请使用【访问说明】。异常时可通过【支持渠道】联系。

## 6 · 正式发售及首周

- [ ] **必做**　核对后台可发行日期。按首次发行安排，Steam Direct 缴费至发售至少 **21 天**，且「即将推出」实际公开满 **14 天**。分别从缴费日、公开日起算，取较晚日期，再确认两项审核、定价及其他后台条件全部通过。[Steam Direct 时间要求](https://partner.steamgames.com/steamdirect?l=schinese)
- [ ] **建议**　确定发售时区、操作人和陪测人员。备好上一可用版本、回退步骤、发售公告、常见问题和联机故障公告。
- [ ] **必做**　到点由有权限的人手动点击「发行应用」，核对价格、优惠和版本后完成最终确认。仅设置日期不会自动发售。[正式发布步骤](https://partner.steamgames.com/doc/store/releasing?l=schinese)
- [ ] **建议**　用普通玩家账号复核获取、安装、启动、邀请、四人开局、结算及再次匹配。公布首批组局时间，集中处理无法入房、断线和身份信息泄露等问题。
- [ ] **建议**　首周记录凑齐 4 人的等待时间、成功开局率、完整对局率、崩溃和反馈。发布已知问题与补丁说明，按约归档销售及结算报表。

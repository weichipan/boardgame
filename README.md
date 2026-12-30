# Boardgame

一款计划在 Steam 上发行的 **4–8 人联机阵营推理桌游**。`Boardgame` 是暂用开发名。八只水鸟围坐在码头值班室，通过传信、交谈和桌上动作判断谁值得信任。

## v1.2 讨论稿 · 枪口下的挂号信

**[阅读完整规则](docs/gameplay-v1.2.md)** · [六人互动推演](docs/gameplay-v1.2.html) · [打印试玩牌组（3 页 A4）](output/pdf/playtest-1.2.pdf)

信封上写着 2 号的名字，里面还藏着 4 号的名字。只要 2 号中弹，信就会改送 4 号。5 号和 6 号都没拿到信，却能用一枪、一张【挡板】和一次【顶包】让胜负接连翻转。

**打开推演**　点击上方「六人互动推演」，在 GitHub 文件页点 **Download raw file**，用浏览器打开下载的 HTML。页面内含完整规则。先打开「挡板」，再打开「顶包」，看看信最终送给了谁。

若要在推演页内直接打开打印牌组，请[下载整个仓库 ZIP](https://github.com/weichipan/boardgame/archive/refs/heads/main.zip)，解压后打开 `docs/gameplay-v1.2.html`。

本版基于 JOJO-yoga 的 v1.1，加入公开主址、秘密备址和逆序开火，换班仅限第一程。互动页演示一段六人残局，完整规则尚待真人试玩。以下各版独立保留，便于对照。

## 单封信规则 v1.1 · 谁来盖这一戳？

**[阅读 JOJO-yoga 的 v1.1 完整规则](v1.1_README.md)** · [原始提交](https://github.com/JOJO-yoga/boardgame/commit/a0323f248d7dd18c4b83212a1fbd55d782f9c23d)

红蓝双方各有一名交信人，队友开局互不相认。全局只有一封信。通过代盖、递信和夺信寻找搭档，再用护送、探听、改址或换班改变局面。正式交信时，只有同色的交信人与队员配对，持信方才获胜。

这套规则无需主持人，可独立进行纸面试玩。

## 初版规则 · 谁动了这封信？

**[阅读完整规则 v0.1](docs/gameplay.md)** · [主持人速查与记录表](docs/host-sheet.md) · [设计笔记与备选玩法](docs/design-notes.md)

每轮，一封放行信在几名玩家手里传递。经手人暗中盖章，亲手挑选下一家。没接到信的人各自查一次交接，可以说真话，也可以替同伙作伪证。

验信亮红灯时，证人先推牌指认，全桌再按铃表决。扣中一枚假章，值班员就能拦下整封信。全局只有两张扣押令，先得 3 分的一方获胜。所有人都能玩到最后。

建议第一次用 **6 名玩家和 1 名主持人**试跑纸面版。

## 当前原型 · 八份口供

八只穿雨披的水鸟在码头值夜班。每只鸟都有自己的羽冠、配色和胸标，外观与阵营独立。角色共用一套低多边形建模方案和四种动作，分别用于发言、怀疑、指认和否认。

![从 5 号大扇的座位望向码头值班室的圆桌](art/harbor-birds/first-person.png)

八把椅子围着圆桌等距摆放，每两席相隔 45°。第一人称固定在 5 号「大扇」的座位上，正对 1 号。想观察身旁的两位玩家，需要转头。

[俯视座次](art/harbor-birds/round-table.png) · [向左看 6 号](art/harbor-birds/first-person-left.png) · [向右看 4 号](art/harbor-birds/first-person-right.png) · [近看对座](art/harbor-birds/first-person-near.png)

## 本地体验

克隆仓库或下载 ZIP 并解压，保留目录结构。用支持 WebGL 2 的浏览器打开以下文件，无需安装依赖。

| 入口 | 可以体验的内容 |
| --- | --- |
| [码头值班室](art/harbor-birds/watch.html) | 八人第一人称。拖动转头，按 Q / E 看邻座，空格回正。点击水鸟、夜班证或桌铃可预览互动。 |
| [角色试模](art/harbor-birds/index.html) | 查看八只水鸟、单独旋转模型、试动作，或对比 4–8 人的围桌布局。 |

当前版本用于验证角色辨识度、视野和动作表现。阵营分配、投票、胜负判定、联机、语音和 Steam 接入尚未实现。

## 美术资料

- [角色与场景说明](art/harbor-birds/README.md)包含角色造型、模型参数、按键和重建方法。可直接导入[八个带动画的 GLB 模型](art/harbor-birds/models/)。
- [早期美术研究](docs/art-direction/index.html)保留了派对游戏参考、机位试算和第一版「末班船失物招领处」概念。当前原型采用「夜班水鸟」方案。

Copyright (c) 2026 weichipan. All rights reserved.

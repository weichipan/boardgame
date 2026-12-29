# Boardgame

一款计划在 Steam 上发行的 **4–8 人联机阵营推理桌游**。`Boardgame` 是暂用开发名。玩家围桌讨论，观察谁在发言、谁在指认谁，找出隐藏在同伴中的内鬼。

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

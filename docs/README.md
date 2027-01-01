# 八份口供 · 仓库导览

**[当前规则 v1.2](../README.md)** · [平面试玩](https://weichipan.github.io/boardgame/play/) · [六人残局推演](https://weichipan.github.io/boardgame/)

完整规则统一维护在仓库首页。修改玩法时，先对照规则和模拟器，再运行测试。

## 按任务找文件

| 想做什么 | 从这里开始 |
| --- | --- |
| 准备上架 Steam | [发行待办清单](steam-release-checklist.md) · 含商店素材规格、联机送审和发售安排 |
| 调整身份、牌效和胜负判定 | [规则引擎](../simulator/engine.js) · [功能牌一览](../README.md#功能牌一览) |
| 调整电脑玩家的选择 | [电脑代走策略](../simulator/bot.js) |
| 修改平面试玩桌 | [页面](../simulator/index.html) · [交互](../simulator/app.js) · [样式](../simulator/table.css) |
| 验证规则和特殊情况 | [对局测试](../tests/simulator.test.js) |
| 修改六人残局示例 | [互动推演](gameplay-v1.2.html) · [规则中的同一局](../README.md#六人残局) |
| 准备纸面试玩 | [打印版 PDF（3 页 A4）](../output/pdf/playtest-1.2.pdf) · [可编辑的牌面](../output/pdf/playtest-1.2.html) |
| 修改水鸟、场景或镜头 | [美术与重建说明](../art/harbor-birds/README.md) · [建模源码](../art/harbor-birds/src/) · [GLB 模型](../art/harbor-birds/models/) |

## 离线运行与发布

克隆仓库或解压下载的 ZIP，保留目录结构。用浏览器打开 `simulator/index.html` 可玩完整对局，打开 `docs/gameplay-v1.2.html` 可推演六人残局。两者都无需安装依赖。

要看 3D 原型，用支持 WebGL 2 的浏览器打开 [码头值班室](../art/harbor-birds/watch.html)或[角色试模](../art/harbor-birds/index.html)。

安装 Node.js 后，在仓库根目录运行 `node --test tests/simulator.test.js`。测试会核对 README 中的牌名、数量和使用时机，并验证 4–8 人的对局流程。

推送试玩或规则更新到 `main` 后，[GitHub Actions](../.github/workflows/pages.yml) 会运行测试，再用[构建脚本](../scripts/build_pages.py)发布两个页面。网站上的完整规则取自根目录 README 到 `<!-- end:rules -->` 标记之前的正文。

## 历史版本与设计笔记

- **v1.1**　[JOJO-yoga《谁来盖这一戳？》](../v1.1_README.md)采用单封信和同色异职配对。
- **v0.1**　[《谁动了这封信？》](gameplay.md)采用多轮盖章与投票。配套的[主持人记录表](host-sheet.md)和[设计笔记](design-notes.md)仅适用于这一版。
- **早期美术研究**　[《末班船失物招领处》](art-direction/index.html)收录派对游戏参考、角色草案和桌面机位试算。

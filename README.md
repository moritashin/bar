# Mori Bar · 微醺研究所

[打开酒单](https://moritashin.github.io/bar/) · [我能调什么](https://moritashin.github.io/bar/#/pantry) · [我的试调本](https://moritashin.github.io/bar/#/tastings)

从手边的酒和成品饮料挑一杯。现在的 50 款配方来自 24 份下厨房做法、16 份国际调酒师协会（IBA）酒谱和 10 份酒厂配方。其中 7 款无酒精。每一款都能从详情页打开出处，完整清单见[来源索引](docs/sources.md)。

## 怎么找配方

- 首页、材料匹配、收藏、每日推荐和试调本都读取同一份酒单。默认不限难度，点「懒人模式」或「高手模式」可按制作复杂度过滤。每款只计一次。
- 只选「伏特加」可以看到 12 款直接用到伏特加的配方和 1 款需要柠檬味伏特加的搭配。指定酒种会明确标出。匹配按材料种类计算，实际剩余量请对照用量表核实。
- 搜索支持材料别名和品牌。选「伏特加」和「橙汁」可以直接找到螺丝起子。冰块、常备水、装饰和可选项不计缺料。
- 详情页按 1–6 杯换算，区间两端一起换算，比例和「补满」等提示仍以每杯为准。风味与酒感为编辑预估，未做站内实物试调。

## 试调和评分

点「我来试调」记录本次用料、评分和调整笔记。试调本可导出 JSON 备份，导入时保留本机同编号记录。换手机或清空浏览器前请先备份。评分不会上传，也不会改变公开菜单。

原来的 30 份参考配方沿用试调编号。旧的 12 款自拟饮品从酒单和收藏展示中撤下，个人笔记及原用量快照保留在试调本里。旧分享链接会提示已下架，不会跳转到另一杯。

## 本地运行

本机验证环境为 Node.js 22 和 npm 10。在仓库根目录运行以下命令。

```sh
npm ci
npm run dev
```

按终端显示的本地地址打开网页。模拟项目站点时运行 `npm run build:preview && npm run preview:bar`，再访问 [本机预览](http://127.0.0.1:4173/bar/)。正式构建 `npm run build` 仅展示已通过试调的做法，目前会显示空菜单提示。

首次浏览器测试先执行 `npx playwright install chromium --only-shell`。之后执行 `npm test` 和 `npm run e2e`，或使用 `npm run build:preview && npm run e2e:bar` 检查打包后的子目录访问。



## 维护酒单

1. 在 [ingredients.json](src/data/ingredients.json) 注册材料、分组、别名和可接受的上级品类。品牌在具体配方中保留。
2. 在 [recipes.json](src/data/recipes.json) 写入唯一编号、来源、方法和配料。区分可换算数量、单杯描述、可选材料、常备材料和装饰。修改酒单规模时同步更新覆盖率与总数断言。
3. 每杯配图保存在 `public/drinks/配方编号.webp`。配图为内置图像生成工具制作的效果示意，非作者原图或实拍。见[本批提示词](design/collection.prompt.txt)和[早期素材提示词](design/assets.prompt.txt)。
4. 参考[试调说明](docs/tasting.md)和[发布说明](docs/release.md)。当前部署模式为预览版。

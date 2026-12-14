# 商品照片与署名

商品照片用于对照瓶身和识别品类。示例包装可能因版本、市场、批次不同而变化，搜索词中的容量不保证与本地商品或照片完全一致。平台不代表品牌方。下列图片按各自许可提供，已缩放或转为 WebP，前端通过 CSS 调整展示范围、角度与明暗，部分照片为历史包装。原品牌、标签、商标等权利各归权利人。

| 商品 | 作者及来源 | 许可 | 站点素材 |
| --- | --- | --- | --- |
| 绝对伏特加 · 原味 | [Wikimedia Commons · Justus Blümer](https://commons.wikimedia.org/wiki/File:Absolut_vodka_bottle.png) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | [absolut.webp](../public/bottles/absolut.webp) |
| 绝对伏特加 · 柠檬味 | [Open Food Facts · prepperapp](https://world.openfoodfacts.org/product/7312040090709) · [原图](https://images.openfoodfacts.org/images/products/731/204/009/0709/front_fr.17.400.jpg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [citron.webp](../public/bottles/citron.webp) |
| 斯米诺 · 原味 | [Wikimedia Commons · Alex P. Kok](https://commons.wikimedia.org/wiki/File:Smirnoff_Vodka_bottle_front.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [smirnoff.webp](../public/bottles/smirnoff.webp) |
| 孟买蓝宝石金酒 | [Wikimedia Commons · East View Photography](https://commons.wikimedia.org/wiki/File:Bombay_sapphire_bottle.jpg) | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) | [bombay.webp](../public/bottles/bombay.webp) |
| 百加得白朗姆酒 | [Wikimedia Commons · Indrajit Das](https://commons.wikimedia.org/wiki/File:Bacardi_Carta_Blanca_Rum_01.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [bacardi.webp](../public/bottles/bacardi.webp) |
| 三得利角瓶威士忌 | [Wikimedia Commons · Kuha455405](https://commons.wikimedia.org/wiki/File:Suntory_Kakubin.jpg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [kaku.webp](../public/bottles/kaku.webp) |
| 甘蔗糖浆 | [Open Food Facts · kiliweb](https://world.openfoodfacts.org/product/3052910056384) · [原图](https://images.openfoodfacts.org/images/products/305/291/005/6384/1.400.jpg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [cane.webp](../public/bottles/cane.webp) |
| 红石榴糖浆 | [Open Food Facts · kiliweb](https://world.openfoodfacts.org/product/3052910056254) · [原图](https://images.openfoodfacts.org/images/products/305/291/005/6254/front_fr.25.400.jpg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [grenadine.webp](../public/bottles/grenadine.webp) |

[Open Food Facts 的商品图片使用说明](https://openfoodfacts.github.io/documentation/docs/Product-Opener/api/tutorials/license-be-on-the-legal-side/)。选择面板提供对应图片的署名和许可链接。商品图片随站点部署，无需访问第三方图片服务器。

## 维护方式

在 [商品目录](../src/data/products.json) 按材料编号登记名称、品牌、英文名、包装提示、搜索词及许可。产品 ID 与图片文件名保持一致。菜单和匹配以材料编号为准，不能用商品名代替品类。伏特加的柠檬味和原味分开匹配；普通糖浆与石榴糖浆也不能混用。

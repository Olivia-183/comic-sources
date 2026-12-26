# 融合漫画源仓库（VeneraNext / Venera / PicaComic 通用）

本仓库由以下两个上游漫画源仓库合并去重、择优保留并逐一实测修复后生成：
- `handahao666-boop/venera_comic_source`（原 64 项）
- `ccbkv/pica_configs`（原 32 项）

合并去重并剔除 6 个确认停运/失联站点后，当前共收录 **74 个漫画源**。所有源均已统一将过高的 `minAppVersion` 调整至 `<= 1.6.0`，同时兼容 **VeneraNext (1.x)** 与 **PicaComic (4.9.x)**。

## 导入方法

发布到 GitHub 后，在 VeneraNext 或 PicaComic 的「漫画源 → 源仓库 / 添加源」中填入你的 `index.json` 地址即可：
- GitHub Raw：`https://raw.githubusercontent.com/Olivia-183/comic-sources/main/index.json`
- jsDelivr 镜像：`https://cdn.jsdelivr.net/gh/Olivia-183/comic-sources@main/index.json`

## 收录源清单（74 个）

| # | 名称 | key | 文件名 | 版本 | 状态说明 |
|---|---|---|---|---|---|
| 1 | 包子漫画 | `baozi` | `baozi.js` | `1.2.2` | 全链路通过 |
| 2 | 嗶哩漫畫 | `bilimanga` | `bilimanga.js` | `1.3.2` | 浏览/详情/读图通过；搜索需人工输入站点图形验证码 |
| 3 | CCC追漫台 | `ccc` | `ccc.js` | `1.0.2` | 全链路通过 |
| 4 | comick | `comick` | `comick.js` | `1.2.0` | 全链路通过 |
| 5 | 动漫屋 | `dm5` | `dm5.js` | `7.0.3` | 全链路通过 |
| 6 | 咚漫 | `dongmanmanhua` | `dongmanmanhua.js` | `1.0.6` | 全链路通过 |
| 7 | 动漫啦 | `dongman_la` | `dongman_la_fixed_v101.js` | `1.0.5` | 全链路通过 |
| 8 | 飞翔漫画 | `ffppt` | `ffppt.js` | `1.0.8` | 全链路通过 |
| 9 | GoDa漫画 | `goda` | `goda.js` | `1.2.1` | 全链路通过 |
| 10 | 瓜子漫画 | `guazimanhua` | `guazi_manhua_v1.1.0.js` | `1.0.4` | 全链路通过 |
| 11 | 嬉皮漫畫 | `hipmh` | `hipmh.js` | `1.0.1` | 全链路通过 |
| 12 | 爱看漫 | `ikmmh_v2` | `ikmmh_v2.js` | `3.0.1` | 站点按地区拦截海外出口 IP（403），需国内或允许地区网络 |
| 13 | Komiic | `Komiic` | `komiic_dual.js` | `1.0.8` | 全链路通过 |
| 14 | 来漫画（分流） | `laimanhua_split` | `laimanhua_split_hosts_v1.2.1_configurable.js` | `1.2.2` | 全链路通过 |
| 15 | 漫画柜 | `ManHuaGui` | `manhuagui.js` | `1.2.2` | 全球节点实测在线，当前测试出口路由连接超时 |
| 16 | 漫画人 | `manhuaren` | `manhuaren.js` | `1.0.1` | 全链路通过 |
| 17 | 香蕉漫画 | `manhuauo_banana_v2` | `manhuauo_fixed_v2.js` | `1.0.3` | 站点按地区返回 403（日本等部分地区正常），换出口可用 |
| 18 | 漫蛙吧 | `manwaba` | `manwaba_fixed_v113.js` | `1.1.4` | 全链路通过 |
| 19 | 4399漫画网 | `mh4399` | `mh4399.js` | `1.0.4` | 浏览/搜索/详情/章节列表通过；图床 `acgdm001.com` 存在 Cloudflare WAF 拦截 |
| 20 | MOJOIN | `mojoin_v2` | `mojoin_fixed_v107.js` | `1.0.7` | 全链路通过 |
| 21 | MYCOMIC | `mycomic` | `mycomic.js` | `1.1.1` | 站点有 Cloudflare 验证，需在源设置点「登录」过一次盾 |
| 22 | NoyManga | `noymanga` | `noymanga.js` | `1.1.6` | 需账号登录（接口已实测正常） |
| 23 | 如漫画 | `rumanhua_fixed_v15` | `rumanhua_fixed_v16.js` | `1.2.8` | 全链路通过 |
| 24 | 少年ジャンプ＋ | `shonen_jump_plus` | `shonen_jump_plus.js` | `1.2.0` | 全链路通过 |
| 25 | 腾讯动漫（正版） | `qq_comic_official_v1` | `tencent_comic_official.js` | `1.0.3` | 全链路通过 |
| 26 | 图库漫画 | `tuku_cc` | `tuku_cc.js` | `1.0.1` | 全链路通过 |
| 27 | W漫画 | `wmanhua` | `wmanhua.js` | `1.0.3` | 全链路通过 |
| 28 | LINE WEBTOON | `webtoons_zh_hant` | `webtoons_zh_hant.js` | `1.0.0` | 全链路通过 |
| 29 | 优酷漫画 (修复版) | `ykmh` | `youku.js` | `1.0.7` | 基础回归曾通过，最终批测遇单次临时 520（已单独复测确认） |
| 30 | 再漫画 | `zaimanhua` | `zaimanhua.js` | `1.0.2` | 全链路通过 |
| 31 | zero搬运网 | `zerobyw33` | `zerobyw33.js` | `1.2.0` | 全链路通过 |
| 32 | Mangabz | `mangabz` | `mangabz.js` | `1.0.1` | 全链路通过 |
| 33 | CxC | `cxc` | `cxc.js` | `1.0.3` | 全链路通过 |
| 34 | サンデーうぇぶり | `sunday_webry` | `sunday_webry.js` | `1.0.0` | 全链路通过 |
| 35 | 栗子漫画 | `lizimh` | `lizimh.js` | `1.2.6` | 全链路通过 |
| 36 | xkcd 中文 | `xkcd` | `xkcd.js` | `1.0.2` | 全链路通过 |
| 37 | 《崩坏3》IP站 | `bh3` | `bh3.js` | `1.0.2` | 全链路通过 |
| 38 | 漫画社 | `manhuashe` | `manhuashe.js` | `1.0.2` | 全链路通过 |
| 39 | 杂志迷 | `zazhimi` | `zazhimi.js` | `1.0.2` | 全链路通过 |
| 40 | 泰拉记事社 | `terrahistoricus` | `terrahistoricus.js` | `1.0.1` | 全链路通过 |
| 41 | 漫画屋 | `manhuawu` | `manhuawu.js` | `1.0.1` | 全链路通过 |
| 42 | 漫画1234 | `mh1234` | `mh1234.js` | `1.0.0` | 全链路通过 |
| 43 | 漫画160 | `mh160` | `mh160.js` | `1.0.0` | 全链路通过 |
| 44 | GlobalComix 中文 | `globalcomix` | `globalcomix.js` | `1.0.1` | 全链路通过 |
| 45 | NamiComi 中文 | `namicomi` | `namicomi.js` | `1.0.0` | 全链路通过 |
| 46 | Toomics 玩漫（繁中） | `toomics` | `toomics.js` | `1.0.0` | 全链路通过 |
| 47 | 快看漫画 | `kuaikanmanhua` | `kuaikanmanhua.js` | `1.0.0` | 全链路通过 |
| 48 | Comic Fury 中文 | `comicfury` | `comicfury.js` | `1.0.0` | 全链路通过 |
| 49 | 無限動漫 | `comicabc` | `comicabc.js` | `1.0.1` | 全链路通过 |
| 50 | 极速漫画 | `jisumanhua` | `jisumanhua.js` | `1.0.0` | 全链路通过 |
| 51 | 米卡插画 | `mikagogo` | `mikagogo.js` | `1.0.0` | 全链路通过 |
| 52 | 漫本 | `manben` | `manben.js` | `1.0.1` | 全链路通过 |
| 53 | picacg | `picacg` | `picacg.js` | `2.0.0` | 需账号登录（API 签名与服务已实测正常） |
| 54 | ehentai | `ehentai` | `ehentai.js` | `2.0.1` | 代码已修（当前测试代理出口 IP 被临时封禁，换节点/登录可用） |
| 55 | 禁漫天堂 | `jm` | `jm.js` | `2.0.1` | 全链路通过 |
| 56 | hitomi | `hitomi` | `hitomi.js` | `1.0.1` | 浏览/详情/读图/搜索均已实测跑通（搜索走多层 B-Tree，单次耗时略长） |
| 57 | 绅士漫画 | `htmanga` | `wnacg.js` | `2.0.1` | 全链路通过 |
| 58 | nhentai | `nhentai` | `nhentai.js` | `2.3.0` | 全链路通过 |
| 59 | 拷贝漫画 | `copy_manga` | `copy_manga.js` | `3.5.1` | 全链路通过 |
| 60 | SoraRaw | `soraraw` | `soraraw.js` | `1.0.1` | 站点有 Cloudflare 验证，需在源设置点「登录」过一次盾 |
| 61 | MangaRaw | `mangaraw` | `mangaraw.js` | `1.0.0` | 全链路通过 |
| 62 | MangaDex | `manga_dex` | `manga_dex.js` | `1.2.0` | 全链路通过 |
| 63 | カドコミ | `comic_walker` | `comic_walker.js` | `1.1.0` | 全链路通过 |
| 64 | Rawkuma | `rawkuma` | `rawkuma.js` | `1.1.1` | 全链路通过 |
| 65 | Pixiv 同人图 | `pixiv` | `pixiv.js` | `1.0.2` | 全链路通过 |
| 66 | HentaiFox 系列 | `hentaifox` | `hentaifox.js` | `1.0.1` | 全链路通过 |
| 67 | 百合会 | `baihehui` | `baihehui.js` | `1.0.2` | 全链路通过 |
| 68 | Lanraragi | `lanraragi` | `lanraragi.js` | `1.1.0` | 全链路通过 |
| 69 | 18漫画 | `mh18` | `mh18.js` | `1.0.1` | 站点有 Cloudflare 验证，需在源设置点「登录」过一次盾 |
| 70 | 漫小肆 | `mxs` | `mxs.js` | `1.0.1` | 全链路通过 |
| 71 | 花咔漫画 | `huaka` | `huaka.js` | `1.0.0` | 全链路通过 |
| 72 | H-Comic | `hcomic` | `hcomic.js` | `1.0.0` | 全链路通过 |
| 73 | jcomic.net | `jcomic` | `jcomic.js` | `1.0.0` | 全链路通过 |
| 74 | 热辣漫画 | `hot_manga` | `hot_manga.js` | `1.0.0` | 全链路通过 |

## 已剔除的 6 个停运/失联源

| 名称 | 原文件名 | 核验结论 |
|---|---|---|
| 喜漫漫画 | `favcomic.js` | 官网 2026-12-17 发布停运公告（`已停止运营`） |
| SF漫画 | `sfacg_manhua.js` | 网页版所有作品详情与阅读页均返回 404 提示页，旧接口 500、移动 API 私有鉴权 |
| 古风漫画 | `gfmh.js` | 主域名 `gfmh.app` 及图片 CDN 已无 DNS 解析记录，无有效镜像 |
| 51漫画 | `manga51.js` | 源站 502/TLS 断开，图片 CDN `img1.baipiaoguai.org` DNS `SERVFAIL` |
| 六漫画 | `sixmh.js` | 主域名 `www.liumanhua.com` `NXDOMAIN`，无有效镜像 |
| 漫网 | `manwang_fixed_v120.js` | 全球多地节点均连接超时，图片 CDN 重置，无有效镜像 |

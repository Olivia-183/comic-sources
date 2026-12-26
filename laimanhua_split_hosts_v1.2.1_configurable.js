// 来漫画 (laimanhua88.com / laimanhuaba.com) - Venera 漫画源
// 来漫画单源可配置分流版：适配 2026 UTF-8 晴天 CMS 改版及新版图床线路
// 版本：1.2.2

class LaiManHua extends ComicSource {
    name = "来漫画（分流）";
    key = "laimanhua_split";
    version = "1.2.2";

    minAppVersion = "1.0.0";
    url = "https://raw.githubusercontent.com/Olivia-183/comic-sources/main/laimanhua_split_hosts_v1.2.1_configurable.js";

    SEARCH_HOST = "https://m.laimanhua88.com";
    BROWSE_HOST = "https://m.laimanhua88.com";
    HOST = "https://www.laimanhua88.com";

    // 来自站点 show.20170501.js gethost() 的当前可用图片节点
    IMG_HOSTS = [
        "mhpic5er.tgmhfc.uk",
        "mhpic789-5.tgmhfc.uk",
        "mhpic7fr.tgmhfc.uk",
        "mhpicwt.tgmhfc.uk",
        "mhpicwx.tgmhfc.uk"
    ];

    // 站点真实分类（slug 对应 /kanmanhua/{slug}/ 与分页 {page}.html）
    CATS = [
        { name: "少年热血", slug: "rexue",     catid: 1,  page: 403  },
        { name: "武侠格斗", slug: "gedou",     catid: 2,  page: 103  },
        { name: "科幻魔幻", slug: "kehuan",    catid: 3,  page: 340  },
        { name: "竞技体育", slug: "jingji",    catid: 4,  page: 32   },
        { name: "爆笑喜剧", slug: "gaoxiao",   catid: 5,  page: 348  },
        { name: "侦探推理", slug: "tuili",     catid: 6,  page: 169  },
        { name: "恐怖灵异", slug: "kongbu",    catid: 7,  page: 41   },
        { name: "耽美人生", slug: "danmei",    catid: 8,  page: 94   },
        { name: "少女爱情", slug: "shaonv",    catid: 9,  page: 458  },
        { name: "恋爱生活", slug: "lianai",    catid: 10, page: 235  },
        { name: "生活漫画", slug: "shenghuo",  catid: 11, page: 56   },
        { name: "战争漫画", slug: "zhanzheng", catid: 12, page: 6    },
        { name: "故事漫画", slug: "gushi",     catid: 13, page: 17   },
        { name: "其他漫画", slug: "qita",      catid: 14, page: 1598 },
        { name: "百合女性", slug: "baihe",     catid: 15, page: 100  },
        { name: "伪娘漫画", slug: "weiniang",  catid: 16, page: 5    }
    ];

    settings = {
        searchDomain: {
            title: "搜索与阅读域名",
            type: "select",
            options: [
                { value: "https://m.laimanhua88.com", text: "m.laimanhua88.com（推荐）" },
                { value: "https://m.laimanhuaba.com", text: "m.laimanhuaba.com（移动镜像）" },
                { value: "https://www.laimanhua88.com", text: "www.laimanhua88.com（桌面）" },
                { value: "https://www.laimanhuaba.com", text: "www.laimanhuaba.com（桌面镜像）" }
            ],
            default: "https://m.laimanhua88.com"
        },
        browseDomain: {
            title: "主页与分类域名",
            type: "select",
            options: [
                { value: "https://m.laimanhua88.com", text: "m.laimanhua88.com（推荐）" },
                { value: "https://m.laimanhuaba.com", text: "m.laimanhuaba.com（移动镜像）" },
                { value: "https://www.laimanhua88.com", text: "www.laimanhua88.com（桌面）" },
                { value: "https://www.laimanhuaba.com", text: "www.laimanhuaba.com（桌面镜像）" }
            ],
            default: "https://m.laimanhua88.com"
        }
    };

    _isMobileHost(host) {
        return /^https?:\/\/m\./i.test(String(host || ""));
    }

    _toMobileHost(host) {
        const h = String(host || this.SEARCH_HOST).replace(/\/+$/, "");
        if (this._isMobileHost(h)) return h;
        return h.replace(/^(https?:\/\/)(?:www\.)?/i, "$1m.");
    }

    async _settingHost(settingKey, fallback) {
        let value = "";
        try { value = await this.loadSetting(settingKey); } catch (e) {}
        const host = value && /^https?:\/\//.test(value) ? String(value).replace(/\/+$/, "") : fallback;
        this._hostCache = host;
        return host;
    }

    async _currentHost() {
        return await this._settingHost("searchDomain", this.SEARCH_HOST);
    }

    async _browseHost() {
        return await this._settingHost("browseDomain", this.BROWSE_HOST);
    }

    _uaFor(host) {
        if (this._isMobileHost(host)) {
            return "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1";
        }
        return "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
    }

    async _get(url, headers) {
        const hostMatch = String(url).match(/^https?:\/\/[^/]+/i);
        const host = hostMatch ? hostMatch[0] : this.BROWSE_HOST;
        const h = Object.assign({
            "User-Agent": this._uaFor(host),
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "zh-CN,zh;q=0.9"
        }, headers || {});
        const r = await Network.get(url, h);
        if (!r || r.error) throw "网络请求失败：" + (r && r.error ? r.error : "无响应");
        if (r.status !== 200) throw "请求失败：HTTP " + r.status;
        return String(r.body || "");
    }

    cleanCover(u) {
        if (!u) return "";
        return String(u).trim().replace(/@!.*$/, "");
    }

    absoluteUrl(u, host) {
        if (!u) return "";
        u = String(u).trim();
        if (/^https?:\/\//i.test(u)) return u;
        if (u.startsWith("//")) return "https:" + u;
        if (u.startsWith("/")) return host + u;
        return host + "/" + u;
    }

    comicIdFromHref(href) {
        if (!href) return "";
        const m = String(href).match(/\/kanmanhua\/([^\/\s?#]+)\/?$/);
        if (!m) return "";
        const slug = m[1];
        // 排除分类/导航目录路由
        if (/^(?:html|all|wanjie|lianzai|zaixian_|shaonianqu|shaonvqu|qingnian|shaoer|rexue|gedou|kehuan|jingji|gaoxiao|tuili|kongbu|danmei|shaonv|lianai|shenghuo|zhanzheng|gushi|qita|baihe|weiniang)/i.test(slug)) {
            return "";
        }
        if (/\.html$/i.test(slug)) return "";
        return slug;
    }

    parseLiCard(li, host) {
        // 移动端结构：<li><a class="ImgA" href="/kanmanhua/{id}/"><img src="..."></a><a class="txtA">标题</a><span class="info">最新话</span></li>
        const imgA = li.querySelector("a.ImgA") || li.querySelector("p.cover a") || li.querySelector("a[href*='/kanmanhua/']");
        if (!imgA) return null;
        const href = imgA.attributes.href || "";
        const id = this.comicIdFromHref(href);
        if (!id) return null;

        const img = imgA.querySelector("img") || li.querySelector("img");
        const coverRaw = img ? (img.attributes["data-src"] || img.attributes.src || "") : "";

        let title = "";
        const txtA = li.querySelector("a.txtA") || li.querySelector("h3") || li.querySelector("dt a");
        if (txtA && txtA.text) title = txtA.text.trim();
        if (!title && img && img.attributes.alt) title = String(img.attributes.alt).trim();
        if (!title) {
            const links = li.querySelectorAll("a[href*='/kanmanhua/']");
            for (const a of links) {
                const t = (a.attributes.title || a.text || "").trim();
                if (t && !a.querySelector("img")) { title = t; break; }
            }
        }
        if (!title) return null;

        let sub = "";
        const infoEl = li.querySelector("span.info") || li.querySelector("a.yellow") || li.querySelector("a.red") || li.querySelector("p.intro");
        if (infoEl && infoEl.text) sub = infoEl.text.trim();

        return new Comic({
            id: id,
            title: title,
            subTitle: sub,
            cover: this.absoluteUrl(this.cleanCover(coverRaw), host)
        });
    }

    parseList(html, host) {
        const doc = new HtmlDocument(html);
        const out = [];
        const seen = {};
        try {
            const items = doc.querySelectorAll("#listbody li, ul.col_3_1 li, #dmList li, .dmList li, li");
            for (const li of items) {
                if (!li.querySelector("img")) continue;
                const card = this.parseLiCard(li, host);
                if (card && !seen[card.id]) {
                    seen[card.id] = true;
                    out.push(card);
                }
            }
        } finally {
            doc.dispose();
        }
        return out;
    }

    parseMaxPage(doc, fallback) {
        let maxPage = fallback || 1;
        const links = doc.querySelectorAll("a[href]");
        for (const a of links) {
            const href = String(a.attributes.href || "");
            const m = href.match(/(?:^|\/)(\d+)\.html$/i) || href.match(/[?&]page=(\d+)/i);
            if (m) {
                const n = parseInt(m[1], 10);
                if (!isNaN(n) && n > maxPage && n < 5000) maxPage = n;
            }
        }
        return maxPage;
    }

    explore = [{
        title: this.name,
        type: "multiPartPage",
        load: async (page) => {
            const host = await this._browseHost();
            const html = await this._get(host + "/");
            const doc = new HtmlDocument(html);
            const parts = [];
            try {
                // 移动端 .imgBox 分区
                const boxes = doc.querySelectorAll(".imgBox");
                for (const box of boxes) {
                    const titleEl = box.querySelector(".Sub_H2 .Title") || box.querySelector("h2") || box.querySelector(".title");
                    const title = titleEl ? titleEl.text.trim() : "推荐漫画";
                    const cards = [];
                    const seen = {};
                    const lis = box.querySelectorAll("li");
                    for (const li of lis) {
                        const card = this.parseLiCard(li, host);
                        if (card && !seen[card.id]) {
                            seen[card.id] = true;
                            cards.push(card);
                        }
                    }
                    if (cards.length > 0) parts.push({ title: title, comics: cards });
                }

                // 桌面端兜底：若没有 .imgBox，按列表项汇总
                if (parts.length === 0) {
                    const cards = [];
                    const seen = {};
                    const lis = doc.querySelectorAll("li");
                    for (const li of lis) {
                        if (!li.querySelector("img")) continue;
                        const card = this.parseLiCard(li, host);
                        if (card && !seen[card.id]) {
                            seen[card.id] = true;
                            cards.push(card);
                        }
                    }
                    if (cards.length > 0) parts.push({ title: "热门推荐", comics: cards });
                }
            } finally {
                doc.dispose();
            }
            return parts;
        }
    }];

    category = {
        title: this.name,
        parts: [{
            name: "题材",
            type: "fixed",
            categories: this.CATS.map(c => c.name),
            itemType: "category",
            categoryParams: this.CATS.map(c => String(c.catid)),
            groupParam: null
        }],
        enableRankingPage: false
    };

    categoryComics = {
        optionList: [],
        load: async (category, param, options, page) => {
            const p = Math.max(1, Number(page) || 1);
            const host = await this._browseHost();
            const cat = this.CATS.find(c => String(c.catid) === String(param)) || this.CATS[0];
            const url = p <= 1
                ? host + "/kanmanhua/" + cat.slug + "/"
                : host + "/kanmanhua/" + cat.slug + "/" + p + ".html";
            const html = await this._get(url, { "Referer": host + "/" });
            const doc = new HtmlDocument(html);
            let maxPage = cat.page || p;
            try {
                maxPage = this.parseMaxPage(doc, p);
            } finally {
                doc.dispose();
            }
            const comics = this.parseList(html, host);
            return { comics: comics, maxPage: maxPage };
        }
    };

    search = {
        optionList: [],
        load: async (keyword, options, page) => {
            const kw = String(keyword || "").trim();
            const p = Math.max(1, Number(page) || 1);
            if (!kw || p > 1) return { comics: [], maxPage: 1 };
            // 移动端 /statics/search.aspx?key=... 返回 UTF-8 完整带封面结果
            const host = this._toMobileHost(await this._currentHost());
            const url = host + "/statics/search.aspx?key=" + encodeURIComponent(kw);
            const html = await this._get(url, { "Referer": host + "/" });
            const comics = this.parseList(html, host);
            return { comics: comics, maxPage: 1 };
        }
    };

    comic = {
        loadInfo: async (id) => {
            const host = await this._currentHost();
            const url = host + "/kanmanhua/" + id + "/";
            const html = await this._get(url, { "Referer": host + "/" });
            const doc = new HtmlDocument(html);
            try {
                let title = "";
                const h1 = doc.querySelector("h1") || doc.querySelector(".sub_r .title");
                if (h1 && h1.text) title = h1.text.trim();
                if (!title) {
                    const tEl = doc.querySelector("title");
                    if (tEl && tEl.text) title = tEl.text.split(/[漫画,\-]/)[0].trim();
                }
                if (!title) title = String(id || "");

                let cover = "";
                const og = doc.querySelector('meta[property="og:image"]');
                if (og && og.attributes.content) cover = og.attributes.content;
                if (!cover) {
                    const img = doc.querySelector(".info_cover img") || doc.querySelector(".ImgA img") || doc.querySelector(".book-detail img") || doc.querySelector(".sub_l img") || doc.querySelector("img[src*='xiaotuku']");
                    if (img) cover = img.attributes["data-src"] || img.attributes.src || "";
                }
                cover = this.absoluteUrl(this.cleanCover(cover), host);

                let author = "", category = "", status = "", updateDate = "", desc = "";
                const infoPs = doc.querySelectorAll(".info p, .sub_r p");
                for (const p of infoPs) {
                    const t = (p.text || "").replace(/\s+/g, " ").trim();
                    if (!t) continue;
                    if (t.indexOf("原著作者：") >= 0 || t.indexOf("作者：") >= 0) {
                        author = t.replace(/^.*?(?:原著)?作者：/, "").trim();
                    } else if (t.indexOf("剧情类别：") >= 0 || t.indexOf("类别：") >= 0 || t.indexOf("题材：") >= 0) {
                        category = t.replace(/^.*?(?:剧情类别|类别|题材)：/, "").trim();
                    } else if (t.indexOf("连载状态：") >= 0 || t.indexOf("状态：") >= 0) {
                        status = t.replace(/^.*?(?:连载状态|状态)：/, "").trim();
                    } else if (t.indexOf("更新时间：") >= 0) {
                        updateDate = t.replace(/^.*?更新时间：/, "").trim();
                    } else if (t.indexOf("简介：") >= 0 || t.indexOf("简　　介：") >= 0) {
                        desc = t.replace(/^.*?简\s*介：/, "").replace(/>>更多$/, "").trim();
                    }
                }
                if (!desc) {
                    const descEl = doc.querySelector("#intro1, #bookIntro, .txtDesc");
                    if (descEl && descEl.text) desc = descEl.text.replace(/\s+/g, " ").trim();
                }

                const tags = {};
                if (author) tags["作者"] = [author];
                if (category) tags["类别"] = [category];
                if (status) tags["状态"] = [status];

                // 章节列表：优先取桌面端 #play_0 / #chapterList，否则取全部章节链接并去重
                let chapEls = doc.querySelectorAll("#play_0 li a, #chapterList li a, .plist li a, #list_block li a");
                if (!chapEls || chapEls.length === 0) {
                    chapEls = doc.querySelectorAll("a[href*='/kanmanhua/']");
                }
                const chapterEntries = [];
                const chapterSeen = {};
                for (const a of chapEls) {
                    const href = String(a.attributes.href || "");
                    const m = href.match(/\/kanmanhua\/[^\/]+\/([0-9]+)\.html/i);
                    if (!m) continue;
                    const cid = m[1];
                    const ctitle = (a.attributes.title || a.text || "").trim();
                    if (!ctitle || ctitle === "开始观看" || ctitle === "开始阅读" || chapterSeen[cid]) continue;
                    chapterSeen[cid] = true;
                    chapterEntries.push([cid, ctitle]);
                }

                // 站点目录为新→旧，反转为旧→新
                const chapters = new Map();
                for (let i = chapterEntries.length - 1; i >= 0; i--) {
                    chapters.set(chapterEntries[i][0], chapterEntries[i][1]);
                }

                return new ComicDetails({
                    title: title,
                    subTitle: [status, updateDate].filter(Boolean).join(" · "),
                    cover: cover,
                    description: desc,
                    tags: tags,
                    chapters: chapters,
                    updateTime: updateDate,
                    url: url
                });
            } finally {
                doc.dispose();
            }
        },

        loadEp: async (comicId, epId) => {
            if (!epId) return { images: [] };
            const host = await this._currentHost();
            const url = host + "/kanmanhua/" + comicId + "/" + epId + ".html";
            const html = await this._get(url, { "Referer": host + "/kanmanhua/" + comicId + "/" });

            // 1. 新版晴天 CMS：var qTcms_S_m_murl_e = "Base64(path1$qingtiandy$path2...)"
            const murlMatch = html.match(/var\s+qTcms_S_m_murl_e\s*=\s*["']([^"']+)["']/);
            if (murlMatch && murlMatch[1]) {
                const decoded = Convert.decodeUtf8(Convert.decodeBase64(murlMatch[1]));
                const rawList = String(decoded || "").split("$qingtiandy$").map(s => s.trim()).filter(Boolean);
                const pidMatch = html.match(/var\s+qTcms_S_p_id\s*=\s*["']?(\d+)["']?/);
                const chapterId = parseInt((pidMatch && pidMatch[1]) || epId, 10);
                const imgHost = (!isNaN(chapterId) && chapterId > 542724)
                    ? "https://" + this.IMG_HOSTS[Math.floor(Math.random() * this.IMG_HOSTS.length)]
                    : "https://mhpic6.tgmhfc.uk";
                const images = [];
                for (const item of rawList) {
                    if (/^https?:\/\//i.test(item)) {
                        images.push(encodeURI(item));
                    } else if (item.startsWith("//")) {
                        images.push(encodeURI("https:" + item));
                    } else if (item.startsWith("/")) {
                        images.push(encodeURI(imgHost + item));
                    } else {
                        images.push(encodeURI(imgHost + "/" + item));
                    }
                }
                return { images: images };
            }

            // 2. 兼容旧版 var mhInfo = {...};
            const m = html.match(/var\s+mhInfo\s*=\s*(\{[\s\S]*?\});/);
            if (m) {
                let info;
                try { info = JSON.parse(m[1]); } catch (e) { return { images: [] }; }
                const path = info.path || "";
                const images = info.images || [];
                const chapterId = parseInt(info.chapterId || epId, 10);
                let base;
                if (info.host && String(info.host).indexOf("tgmhfc") >= 0) {
                    base = String(info.host).startsWith("http") ? info.host : "https://" + info.host;
                } else if (!isNaN(chapterId) && chapterId > 542724) {
                    base = "https://" + this.IMG_HOSTS[Math.floor(Math.random() * this.IMG_HOSTS.length)];
                } else {
                    base = "https://mhpic6.tgmhfc.uk";
                }
                return { images: images.filter(Boolean).map(img => encodeURI(base + path + img)) };
            }

            return { images: [] };
        },

        onImageLoad: (url, comicId, epId) => {
            const host = this._hostCache || "https://www.laimanhua88.com";
            return {
                headers: {
                    "Referer": host + "/",
                    "User-Agent": this._uaFor(host),
                    "Accept": "image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8"
                },
                timeout: 30000,
                retryCount: 3
            };
        },

        onThumbnailLoad: (url) => {
            const host = this._hostCache || "https://www.laimanhua88.com";
            return {
                headers: {
                    "Referer": host + "/",
                    "User-Agent": this._uaFor(host),
                    "Accept": "image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8"
                },
                timeout: 30000,
                retryCount: 3
            };
        }
    };
}

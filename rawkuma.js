/**
 * Rawkuma（rawkuma.net）Venera 漫画源 v1.1.1
 *
 * 2026-12 适配新版 Nuxt 3 站点结构：
 *  1. 列表/分类：GET https://{host}/library?page={page}&sort={sort}[&genre={slug}]
 *     卡片：article.v17LatestCard（封面 a.v17LatestCardMedia img，标题/链接 a.v17LatestTitle -> /series/{slug}）
 *  2. 搜索：GET https://{host}/search?q={keyword}&page={page}
 *     卡片：article.card（封面 .cover img，标题/链接 a.title.mangaLink -> /series/{slug}）
 *  3. 详情页：GET https://{host}/series/{slug}
 *     h1 标题；img[src*="/cover/"] 封面；p.mangaSynopsis 简介；
 *     a[href^="/genre/"] 题材；a[href*="author="] 作者；a[href*="/chapter/"] 章节。
 *  4. 章节页：GET https://{host}/series/{slug}/chapter/{num}
 *     img.readerPage 即正文图片（CDN: cdn.rawkuma.com，referrerpolicy="no-referrer"）。
 */
class Rawkuma extends ComicSource {
    name = "Rawkuma"
    key = "rawkuma"
    version = "1.1.1"
    minAppVersion = "1.0.0"
    url = "https://raw.githubusercontent.com/Olivia-183/comic-sources/main/rawkuma.js"

    static defaultBaseUrl = "rawkuma.net"
    // 题材三列数据：[英文站内名, 中文显示名, slug]
    static genrePairs = [
        ["Action", "动作", "action"], ["Adaptions", "改编", "adaptions"], ["Adult", "成人", "adult"],
        ["Adventure", "冒险", "adventure"], ["Animals", "动物", "animals"], ["Comedy", "搞笑", "comedy"],
        ["Crime", "犯罪", "crime"], ["Drama", "剧情", "drama"], ["Ecchi", "擦边", "ecchi"],
        ["Fantasy", "奇幻", "fantasy"], ["Game", "游戏", "game"], ["Gender Bender", "性转换", "gender-bender"],
        ["Girls' Love", "GL百合", "girls-love"], ["Harem", "后宫", "harem"], ["Hentai", "里番", "hentai"],
        ["Historical", "历史", "historical"], ["Horror", "恐怖", "horror"], ["Isekai", "异世界", "isekai"],
        ["Josei", "女性向", "josei"], ["Lolicon", "萝莉", "lolicon"], ["Magic", "魔法", "magic"],
        ["Martial Arts", "格斗", "martial-arts"], ["Mature", "成人向", "mature"], ["Mecha", "机战", "mecha"],
        ["Mystery", "悬疑", "mystery"], ["Oneshot", "短篇", "oneshot"], ["Philosophical", "哲理", "philosophical"],
        ["Police", "警察", "police"], ["Psychological", "心理", "psychological"], ["Romance", "恋爱", "romance"],
        ["School Life", "校园", "school-life"], ["Sci-fi", "科幻", "sci-fi"], ["Seinen", "青年", "seinen"],
        ["Shotacon", "正太", "shotacon"], ["Shoujo", "少女", "shoujo"], ["Shoujo Ai", "少女爱", "shoujo-ai"],
        ["Shounen", "少年", "shounen"], ["Shounen Ai", "少年爱", "shounen-ai"], ["Slice of Life", "日常", "slice-of-life"],
        ["Smut", "情色", "smut"], ["Sports", "运动", "sports"], ["Supernatural", "超自然", "supernatural"],
        ["Thriller", "惊悚", "thriller"], ["Tragedy", "悲剧", "tragedy"], ["Yaoi", "耽美", "yaoi"],
        ["Yuri", "百合", "yuri"]
    ]
    static buildMap(pairs, keyIndex, valueIndex) {
        const map = {};
        pairs.forEach((pair) => { map[pair[keyIndex]] = pair[valueIndex]; });
        return map;
    }
    static genreDict = this.buildMap(this.genrePairs, 0, 2)      // 英文 -> slug
    static genreZh = this.buildMap(this.genrePairs, 1, 2)        // 中文 -> slug
    static genreEnToZh = this.buildMap(this.genrePairs, 0, 1)    // 英文 -> 中文
    static sortKeys = ["newest", "popular", "added", "oldest", "title"]
    static ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"

    // 源内置翻译器：App 在 locale 为 zh 时用 ts(sourceKey) 查这张表
    translation = {
        "zh": {
            "Newest": "最新更新", "Popular": "热门", "Added": "最近上架", "Oldest": "最早", "Title": "标题",
            "Genre": "题材", "Type": "类型", "Status": "状态", "Sort": "排序", "Search": "搜索",
        },
        "zh_CN": {
            "Newest": "最新更新", "Popular": "热门", "Added": "最近上架", "Oldest": "最早", "Title": "标题",
            "Genre": "题材", "Type": "类型", "Status": "状态", "Sort": "排序", "Search": "搜索",
        },
    }

    settings = {
        base_url: {
            title: "站点域名",
            type: "input",
            validator: "^(https?:\\/\\/)?([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\\.)+[a-zA-Z]{2,}(\\/.*)?$",
            default: Rawkuma.defaultBaseUrl,
        },
    }

    get webHeaders() {
        return {
            "User-Agent": Rawkuma.ua,
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
        }
    }

    get baseUrl() {
        const saved = this.loadSetting('base_url');
        const value = String(saved || Rawkuma.defaultBaseUrl)
            .trim()
            .replace(/^https?:\/\//i, "")
            .replace(/\/+$/, "");
        return `https://${value}`;
    }

    absoluteUrl(url) {
        const raw = String(url || "").trim();
        if (!raw) return "";
        if (/^https?:\/\//i.test(raw)) return raw;
        if (raw.startsWith("//")) return `https:${raw}`;
        if (raw.startsWith("/")) return `${this.baseUrl}${raw}`;
        return `${this.baseUrl}/${raw}`;
    }

    normalizeSeriesUrl(id) {
        let raw = String(id || "").trim();
        if (!raw) return "";
        // 兼容旧版收藏的 /manga/{slug}/ 链接
        const oldManga = raw.match(/\/manga\/([^/?#]+)/i);
        if (oldManga) {
            return `${this.baseUrl}/series/${oldManga[1]}`;
        }
        const seriesMatch = raw.match(/\/series\/([^/?#]+)/i);
        if (seriesMatch) {
            return `${this.baseUrl}/series/${seriesMatch[1]}`;
        }
        if (/^https?:\/\//i.test(raw)) return raw;
        return `${this.baseUrl}/series/${raw.replace(/^\/+|\/+$/g, "")}`;
    }

    errorMessage(error) {
        if (error == null) return "未知错误";
        if (typeof error === "string") return error;
        if (error.message) return String(error.message);
        return String(error);
    }

    async fetchHtml(url) {
        let res = null;
        try {
            res = await Network.get(url, this.webHeaders);
        } catch (error) {
            throw `Rawkuma 请求失败：${this.errorMessage(error)}`;
        }
        if (res && res.error) {
            throw `Rawkuma 网络错误：${this.errorMessage(res.error)}`;
        }
        if (!res || Number(res.status) !== 200) {
            throw `Rawkuma 请求失败（HTTP ${res && res.status}）`;
        }
        return String(res.body || "");
    }

    parseMaxPage(document, fallback) {
        let maxPage = fallback || 1;
        document.querySelectorAll('a[href*="page="]').forEach((a) => {
            const href = String(a.attributes["href"] || "");
            const m = href.match(/[?&]page=(\d+)/);
            if (m) {
                const n = parseInt(m[1], 10);
                if (!isNaN(n) && n > maxPage) maxPage = n;
            }
        });
        return maxPage;
    }

    parseLibraryCards(document) {
        const comics = [];
        const seen = {};
        document.querySelectorAll("article.v17LatestCard").forEach((card) => {
            const titleEl = card.querySelector("a.v17LatestTitle") || card.querySelector('a[href*="/series/"]');
            if (!titleEl) return;
            const href = this.normalizeSeriesUrl(titleEl.attributes["href"]);
            if (!href || seen[href]) return;
            const img = card.querySelector("img");
            const cover = img ? this.absoluteUrl(img.attributes["src"] || img.attributes["data-src"]) : "";
            const title = String(titleEl.text || (img && img.attributes["alt"] ? img.attributes["alt"].replace(/\s+cover$/i, "") : "")).trim();
            if (!title) return;
            const latestCh = card.querySelector(".v17LatestChapters a");
            const subTitle = latestCh ? String(latestCh.text || "").replace(/\s+/g, " ").trim() : "";
            seen[href] = true;
            comics.push(new Comic({
                id: href,
                title: title,
                cover: cover,
                subTitle: subTitle,
            }));
        });
        return comics;
    }

    parseSearchCards(document) {
        const comics = [];
        const seen = {};
        document.querySelectorAll("article.card").forEach((card) => {
            const titleEl = card.querySelector("a.title") || card.querySelector('a[href*="/series/"]');
            if (!titleEl) return;
            const href = this.normalizeSeriesUrl(titleEl.attributes["href"]);
            if (!href || seen[href]) return;
            const img = card.querySelector("img");
            const cover = img ? this.absoluteUrl(img.attributes["src"] || img.attributes["data-src"]) : "";
            const title = String(titleEl.text || titleEl.attributes["title"] || "").trim();
            if (!title) return;
            const latestEl = card.querySelector(".latestChapterLabel");
            const subTitle = latestEl ? String(latestEl.text || "").replace(/\s+/g, " ").trim() : "";
            seen[href] = true;
            comics.push(new Comic({
                id: href,
                title: title,
                cover: cover,
                subTitle: subTitle,
            }));
        });
        if (comics.length === 0) {
            return this.parseLibraryCards(document);
        }
        return comics;
    }

    explore = [
        {
            title: "Rawkuma",
            type: "multiPageComicList",
            load: async (page) => {
                const p = Math.max(1, Number(page) || 1);
                const html = await this.fetchHtml(`${this.baseUrl}/library?page=${p}&sort=newest`);
                const document = new HtmlDocument(html);
                try {
                    const comics = this.parseLibraryCards(document);
                    const maxPage = this.parseMaxPage(document, p);
                    return { comics: comics, maxPage: maxPage };
                } finally {
                    document.dispose();
                }
            },
        },
    ]

    category = {
        title: "Rawkuma",
        parts: [
            {
                name: "题材",
                type: "fixed",
                categories: Object.keys(Rawkuma.genreDict).map((en) => Rawkuma.genreEnToZh[en] || en),
                categoryParams: Object.values(Rawkuma.genreDict),
                itemType: "category",
            },
        ],
        enableRankingPage: false,
    }

    categoryComics = {
        optionList: [
            {
                type: "select",
                label: "排序",
                default: "popular",
                options: ["popular-Popular", "newest-Newest", "added-Added", "oldest-Oldest", "title-Title"],
            },
        ],
        load: async (category, param, options, page) => {
            let sort = "popular";
            if (Array.isArray(options) && options[0]) {
                const raw = String(options[0]).replace(/^"|"$/g, "").trim();
                if (Rawkuma.sortKeys.includes(raw)) sort = raw;
            }
            const p = Math.max(1, Number(page) || 1);
            const genreSlug = String(param || "").trim();
            const qs = [`sort=${encodeURIComponent(sort)}`, `page=${p}`];
            if (genreSlug) qs.push(`genre=${encodeURIComponent(genreSlug)}`);
            const html = await this.fetchHtml(`${this.baseUrl}/library?${qs.join("&")}`);
            const document = new HtmlDocument(html);
            try {
                const comics = this.parseLibraryCards(document);
                const maxPage = this.parseMaxPage(document, p);
                return { comics: comics, maxPage: maxPage };
            } finally {
                document.dispose();
            }
        },
    }

    search = {
        optionList: [],
        load: async (keyword, options, page) => {
            const p = Math.max(1, Number(page) || 1);
            const q = String(keyword || "").trim();
            const html = await this.fetchHtml(`${this.baseUrl}/search?q=${encodeURIComponent(q)}&page=${p}`);
            const document = new HtmlDocument(html);
            try {
                const comics = this.parseSearchCards(document);
                const maxPage = this.parseMaxPage(document, p);
                return { comics: comics, maxPage: maxPage };
            } finally {
                document.dispose();
            }
        },
    }

    comic = {
        // 开启 App 内置标签翻译（英文标签转中文）
        enableTagsTranslate: true,

        loadInfo: async (id) => {
            const url = this.normalizeSeriesUrl(id);
            const html = await this.fetchHtml(url);
            const document = new HtmlDocument(html);
            try {
                const titleElement = document.querySelector("h1");
                const title = titleElement ? String(titleElement.text || "").trim() : "";

                let cover = "";
                const coverEl = document.querySelector('img[src*="/cover/"]') || document.querySelector("main img");
                if (coverEl) {
                    cover = this.absoluteUrl(coverEl.attributes["src"] || coverEl.attributes["data-src"]);
                }

                const descEl = document.querySelector("p.mangaSynopsis") || document.querySelector('[itemprop="description"]');
                const description = descEl ? String(descEl.text || "").replace(/\s+/g, " ").trim() : "";

                const genres = [];
                document.querySelectorAll('a[href^="/genre/"]').forEach((element) => {
                    const text = String(element.text || "").trim();
                    const translated = text ? (Rawkuma.genreEnToZh[text] || text) : "";
                    if (translated && !genres.includes(translated)) genres.push(translated);
                });

                const authors = [];
                document.querySelectorAll('a[href*="author="]').forEach((element) => {
                    const text = String(element.text || "").trim();
                    if (text && !authors.includes(text)) authors.push(text);
                });

                // 章节列表在页面中为新→旧排列，去重后反转为旧→新
                const rawChapters = [];
                const seenCh = {};
                document.querySelectorAll('a[href*="/chapter/"]').forEach((element) => {
                    const href = this.absoluteUrl(element.attributes["href"]);
                    if (!/\/series\/[^/?#]+\/chapter\/[^/?#]+/i.test(href)) return;
                    if (seenCh[href]) return;
                    let name = String(element.text || "").replace(/\s+/g, " ").trim();
                    if (!name || /^(read|start|first|latest)/i.test(name)) {
                        const m = href.match(/\/chapter\/([^/?#]+)/i);
                        name = m ? `Chapter ${m[1]}` : href;
                    }
                    seenCh[href] = true;
                    rawChapters.push([href, name]);
                });

                const chapters = new Map();
                for (let i = rawChapters.length - 1; i >= 0; i--) {
                    chapters.set(rawChapters[i][0], rawChapters[i][1]);
                }

                const tags = {};
                if (genres.length > 0) tags["题材"] = genres;
                if (authors.length > 0) tags["作者"] = authors;

                return new ComicDetails({
                    title: title,
                    cover: cover,
                    description: description,
                    tags: tags,
                    chapters: chapters,
                    url: url,
                });
            } finally {
                document.dispose();
            }
        },

        loadEp: async (comicId, epId) => {
            const url = this.absoluteUrl(epId);
            const html = await this.fetchHtml(url);
            const document = new HtmlDocument(html);
            try {
                const images = [];
                document.querySelectorAll("img.readerPage").forEach((element) => {
                    const src = this.absoluteUrl(element.attributes["src"] || element.attributes["data-src"]);
                    if (src && !images.includes(src)) images.push(src);
                });
                if (images.length === 0) {
                    document.querySelectorAll('img[src*="cdn.rawkuma.com/o/"]').forEach((element) => {
                        const src = this.absoluteUrl(element.attributes["src"] || element.attributes["data-src"]);
                        if (src && !images.includes(src)) images.push(src);
                    });
                }
                if (images.length === 0) {
                    throw "Rawkuma 章节没有返回正文图片（可能章节不存在或已删除）";
                }
                return { images: images };
            } finally {
                document.dispose();
            }
        },

        onImageLoad: (url, comicId, epId) => ({
            headers: {
                "User-Agent": Rawkuma.ua,
                "Accept": "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
            },
        }),

        // 点击中文标签时反查 slug，跳转到对应分类
        onClickTag: (namespace, tag) => {
            if (namespace === "题材" || namespace === "Genres") {
                const slug = Rawkuma.genreZh[String(tag || "").trim()];
                if (slug) {
                    return { action: "category", keyword: String(tag).trim(), param: slug };
                }
            }
            throw "未支持此类Tag检索";
        },
    }

    link = {
        domains: ["rawkuma.net", "rawkuma.com"],
        linkToId: (url) => {
            const match = String(url || "").match(/https?:\/\/[^/]+\/(?:series|manga)\/([^/?#]+)/i);
            return match ? `${this.baseUrl}/series/${match[1]}` : null;
        },
    }
}

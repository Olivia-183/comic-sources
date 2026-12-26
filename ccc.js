/** @type {import('./_venera_.js')} */
class CCC extends ComicSource {
    name = "CCC追漫台"

    key = "ccc"

    version = "1.0.2"

    minAppVersion = "1.6.0"

    url = "https://raw.githubusercontent.com/Olivia-183/comic-sources/main/ccc.js"

    webUrl = "https://www.creative-comic.tw"

    apiUrl = "https://www.creative-comic.tw/api/v1"

    _catalogCache = null
    _catalogTime = 0

    getHeaders(extra = {}) {
        const headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
            "Accept": "application/json",
            "Referer": `${this.webUrl}/zh/`,
            ...extra,
        };
        const token = this.loadData("token");
        if (token) {
            headers["Authorization"] = `Bearer ${token}`;
        }
        return headers;
    }

    absoluteUrl(u) {
        if (!u) return "";
        u = String(u).trim();
        if (u.startsWith("http://") || u.startsWith("https://")) return u;
        if (u.startsWith("//")) return "https:" + u;
        if (u.startsWith("/")) return this.webUrl + u;
        return u;
    }

    mapComicItem(c) {
        const id = String(c.legacyId ?? c.id ?? "");
        const tags = [];
        for (const a of (c.creators || [])) {
            if (a && a.name) tags.push(a.name);
        }
        for (const cat of (c.categories || [])) {
            if (cat && cat.name) tags.push(cat.name);
        }
        const cover = c.cover && typeof c.cover === "object" ? c.cover.url : (c.image || c.cover || "");
        return new Comic({
            id: id,
            title: c.title || c.name || id,
            subtitle: (c.creators || []).map(a => a.name).filter(Boolean).join(" / ") || (c.summary || "").split("\n")[0],
            description: c.summary || c.description || "",
            cover: this.absoluteUrl(cover),
            tags: tags,
        });
    }

    async fetchAllComics() {
        const now = Date.now();
        if (this._catalogCache && now - this._catalogTime < 300000) {
            return this._catalogCache;
        }
        const res = await Network.get(`${this.apiUrl}/comics`, this.getHeaders());
        if (res.status !== 200) {
            throw `Invalid status code: ${res.status}`;
        }
        const json = JSON.parse(res.body);
        const items = Array.isArray(json.items) ? json.items : [];
        this._catalogCache = items;
        this._catalogTime = now;
        return items;
    }

    sortComics(list, sortKey) {
        const arr = list.slice();
        if (sortKey === "reads" || sortKey === "read_count" || sortKey === "read") {
            arr.sort((a, b) => (b.metrics?.reads || 0) - (a.metrics?.reads || 0));
        } else if (sortKey === "likes" || sortKey === "like_count") {
            arr.sort((a, b) => (b.metrics?.likes || 0) - (a.metrics?.likes || 0));
        } else if (sortKey === "collections" || sortKey === "collect_count" || sortKey === "collect") {
            arr.sort((a, b) => (b.metrics?.collections || 0) - (a.metrics?.collections || 0));
        } else if (sortKey === "donations" || sortKey === "donate") {
            arr.sort((a, b) => (b.metrics?.donations || 0) - (a.metrics?.donations || 0));
        } else {
            arr.sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
        }
        return arr;
    }

    account = {
        loginWithWebview: {
            url: "https://www.creative-comic.tw/zh/sign-in",
            checkStatus: (url, title) => {
                return url.includes("creative-comic.tw") && !url.includes("/sign-in");
            },
            onLoginSuccess: () => {
                const localStorage = this.loadData("_localStorage");
                if (localStorage && localStorage["accessToken"]) {
                    this.saveData("token", localStorage["accessToken"]);
                }
            },
        },
        logout: () => {
            this.deleteData("token");
        },
        registerWebsite: "https://www.creative-comic.tw/zh/register",
    }

    explore = [
        {
            title: "CCC追漫台",
            type: "singlePageWithMultiPart",
            load: async () => {
                const res = await Network.get(`${this.apiUrl}/home`, this.getHeaders());
                if (res.status !== 200) {
                    throw `Invalid status code: ${res.status}`;
                }
                const json = JSON.parse(res.body);
                const result = {};
                for (const block of (json.templateBlocks || [])) {
                    if (!Array.isArray(block.items) || !block.items.length) continue;
                    const comics = [];
                    for (const item of block.items) {
                        if (item.contentKind !== "book" && item.sourceType !== "book") continue;
                        const hrefMatch = String(item.href || "").match(/\/comics\/(\d+)/);
                        const id = String(item.publicationSource?.id || (hrefMatch ? hrefMatch[1] : "") || "");
                        if (!id) continue;
                        const tags = (item.tags || []).map(t => t.label || t.name).filter(Boolean);
                        if (item.creator) tags.unshift(item.creator);
                        comics.push(new Comic({
                            id: id,
                            title: item.title || id,
                            cover: this.absoluteUrl(item.image || ""),
                            subtitle: item.creator || item.description || "",
                            description: item.description || "",
                            tags: tags,
                        }));
                    }
                    if (comics.length > 0) {
                        const title = block.title || "精選推薦";
                        result[title] = (result[title] || []).concat(comics);
                    }
                }
                if (Object.keys(result).length === 0) {
                    const all = await this.fetchAllComics();
                    result["最新更新"] = this.sortComics(all, "recent").slice(0, 20).map(c => this.mapComicItem(c));
                }
                return result;
            }
        }
    ]

    static categories = [
        "全部",
        "劇情",
        "愛情",
        "百合/GL",
        "耽美/BL",
        "青春成長",
        "幽默搞笑",
        "浪漫古裝",
        "島嶼歷史",
        "奇幻架空",
        "溫馨療癒",
        "冒險動作",
        "恐怖驚悚",
        "推理懸疑",
        "新感覺推薦",
        "讀者活動",
        "外譯展示",
    ]

    category = {
        title: "CCC追漫台",
        parts: [
            {
                name: "作品分類",
                type: "fixed",
                categories: CCC.categories,
                itemType: "category",
                categoryParams: CCC.categories,
            }
        ],
        enableRankingPage: false,
    }

    categoryComics = {
        load: async (category, param, options, page) => {
            const sortKey = (options && options[0]) ? options[0] : "reads";
            const catName = param || category || "全部";
            let items = await this.fetchAllComics();
            if (catName && catName !== "全部" && catName !== "top") {
                items = items.filter(c => (c.categories || []).some(cat => cat.name === catName));
            }
            const sorted = this.sortComics(items, sortKey);
            const pageSize = 20;
            const maxPage = Math.max(1, Math.ceil(sorted.length / pageSize));
            const start = (Math.max(1, page) - 1) * pageSize;
            return {
                comics: sorted.slice(start, start + pageSize).map(c => this.mapComicItem(c)),
                maxPage: maxPage,
            };
        },
        optionList: [
            {
                label: "排序",
                options: [
                    "reads-人氣榜",
                    "recent-最新更新",
                    "likes-推薦榜",
                    "collections-收藏榜",
                    "donations-斗內榜",
                ]
            }
        ]
    }

    search = {
        load: async (keyword, options, page) => {
            const sortKey = (options && options[0]) ? options[0] : "recent";
            const catFilter = (options && options[1]) ? options[1] : "";
            const statusFilter = (options && options[2]) ? options[2] : "";
            const q = String(keyword || "").trim().toLowerCase();

            let items = await this.fetchAllComics();
            if (q) {
                items = items.filter(c => {
                    const haystack = [
                        c.title || "",
                        c.summary || "",
                        ...(c.aliases || []),
                        ...(c.creators || []).map(a => a.name || ""),
                        ...(c.categories || []).map(cat => cat.name || ""),
                    ].join(" ").toLowerCase();
                    return haystack.includes(q);
                });
            }
            if (catFilter) {
                items = items.filter(c => (c.categories || []).some(cat => cat.name === catFilter));
            }
            if (statusFilter) {
                items = items.filter(c => c.status === statusFilter);
            }
            const sorted = this.sortComics(items, sortKey);
            const pageSize = 20;
            const maxPage = Math.max(1, Math.ceil(sorted.length / pageSize));
            const start = (Math.max(1, page) - 1) * pageSize;
            return {
                comics: sorted.slice(start, start + pageSize).map(c => this.mapComicItem(c)),
                maxPage: maxPage,
            };
        },
        optionList: [
            {
                type: "select",
                label: "排序",
                options: [
                    "recent-最新",
                    "reads-閱覽",
                    "likes-推薦",
                    "collections-收藏",
                ],
            },
            {
                type: "select",
                label: "分類",
                options: [
                    "-全部",
                    "劇情-劇情",
                    "愛情-愛情",
                    "百合/GL-百合/GL",
                    "耽美/BL-耽美/BL",
                    "青春成長-青春成長",
                    "幽默搞笑-幽默搞笑",
                    "浪漫古裝-浪漫古裝",
                    "島嶼歷史-島嶼歷史",
                    "奇幻架空-奇幻架空",
                    "溫馨療癒-溫馨療癒",
                    "冒險動作-冒險動作",
                    "恐怖驚悚-恐怖驚悚",
                    "推理懸疑-推理懸疑",
                    "新感覺推薦-新感覺推薦",
                ],
            },
            {
                type: "select",
                label: "連載狀態",
                options: [
                    "-全部",
                    "serializing-連載中",
                    "completed-已完結",
                ],
            },
        ],
    }

    comic = {
        loadInfo: async (id) => {
            const res = await Network.get(`${this.apiUrl}/comics/${encodeURIComponent(id)}`, this.getHeaders());
            if (res.status !== 200) {
                throw `Invalid status code: ${res.status}`;
            }
            const data = JSON.parse(res.body);
            const authors = (data.creators || []).map(a => a.name).filter(Boolean);
            const categories = (data.categories || []).map(c => c.name).filter(Boolean);
            const tags = (data.tags || []).map(t => t.name).filter(Boolean);
            const publishers = (data.publishers || []).map(p => p.name).filter(Boolean);

            const chapters = new Map();
            for (const c of (data.chapters || [])) {
                const epId = String(c.legacyId ?? c.id);
                const isFree = c.access?.kind === "free" || (c.access?.rent?.gold === 0 && c.access?.purchase?.gems === 0);
                const prefix = isFree ? "" : "[付費] ";
                const vol = c.volumeName ? `${c.volumeName} ` : "";
                const title = c.title || `第${c.number}話`;
                chapters.set(epId, `${prefix}${vol}${title}`.trim());
            }

            const tagMap = {};
            if (authors.length) tagMap["作者"] = authors;
            if (categories.length) tagMap["分類"] = categories;
            if (tags.length) tagMap["標籤"] = tags;
            if (publishers.length) tagMap["出版社"] = publishers;
            if (data.status) tagMap["狀態"] = [data.status === "completed" ? "已完結" : "連載中"];

            return new ComicDetails({
                title: data.title || id,
                subtitle: authors.join(" / "),
                cover: this.absoluteUrl(data.cover?.url || ""),
                description: data.summary || "",
                likesCount: data.metrics?.likes || 0,
                chapters: chapters,
                tags: tagMap,
                updateTime: data.updatedAt ? String(data.updatedAt).slice(0, 10) : "",
                url: `${this.webUrl}/zh/comics/${encodeURIComponent(id)}`,
            });
        },

        loadEp: async (comicId, epId) => {
            const base = `${this.apiUrl}/comics/${encodeURIComponent(comicId)}/chapters/${encodeURIComponent(epId)}/reader`;
            const postHeaders = this.getHeaders({ "Content-Type": "application/json" });
            const res = await Network.post(`${base}/session`, postHeaders, "{}");
            if (res.status === 401 || res.status === 403) {
                throw "該章節需要登入或付費購買後才能閱讀";
            }
            if (res.status !== 200 && res.status !== 201) {
                throw `Invalid status code: ${res.status}`;
            }
            const data = JSON.parse(res.body);
            const totalPages = Array.isArray(data.pages) ? data.pages.length : (data.batch?.images?.length || 0);
            if (!totalPages) {
                throw "章節沒有可閱讀的圖片";
            }

            const pageIndexById = new Map();
            if (Array.isArray(data.pages)) {
                data.pages.forEach((p, idx) => pageIndexById.set(p.id, idx));
            }
            const urls = new Array(totalPages);
            const fillBatch = (images) => {
                for (const img of (images || [])) {
                    if (!img || !img.url) continue;
                    let idx = pageIndexById.has(img.id) ? pageIndexById.get(img.id) : (Number(img.sequence) - 1);
                    if (idx >= 0 && idx < totalPages) {
                        urls[idx] = img.url;
                    }
                }
            };
            fillBatch(data.batch?.images);

            const batchSize = (data.settings && Number(data.settings.batchSize)) || 10;
            const ticket = data.ticket;
            if (ticket && totalPages > batchSize) {
                const starts = [];
                for (let s = batchSize + 1; s <= totalPages; s += batchSize) {
                    starts.push(s);
                }
                for (let i = 0; i < starts.length; i += 4) {
                    const chunk = starts.slice(i, i + 4);
                    const batchResults = await Promise.all(chunk.map(async (start) => {
                        const br = await Network.post(
                            `${base}/batch`,
                            postHeaders,
                            JSON.stringify({ ticket: ticket, start: start })
                        );
                        if (br.status !== 200 && br.status !== 201) {
                            throw `Invalid batch status code: ${br.status}`;
                        }
                        return JSON.parse(br.body);
                    }));
                    for (const bj of batchResults) {
                        fillBatch(bj.images);
                    }
                }
            }

            const images = urls.filter(Boolean);
            if (!images.length) {
                throw "無法取得章節圖片連結";
            }
            return { images: images };
        },

        onImageLoad: (url) => {
            return {
                headers: {
                    "Referer": `${this.webUrl}/`,
                }
            };
        },

        onClickTag: (namespace, tag) => {
            return {
                action: "search",
                keyword: tag,
            };
        },
    }
}

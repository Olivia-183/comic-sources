/** @type {import('./_venera_.js')} */
class Baihehui extends ComicSource {
    name = "百合会"

    key = "baihehui"

    version = "1.0.2"

    minAppVersion = "1.4.0"

    url = "https://raw.githubusercontent.com/Olivia-183/comic-sources/main/baihehui.js"

    settings = {
        domains: {
            title: "主页源",
            type: "select",
            options: [
                { value: "m.yamibo.com", text: "m.yamibo.com" },
            ],
            default: "m.yamibo.com"
        },
    }

    get baseUrl() {
        let domain = this.loadSetting('domains') || "m.yamibo.com";
        if (domain === "yamibo.com" || domain === "www.yamibo.com") {
            domain = "m.yamibo.com";
        }
        return `https://${domain}`;
    }

    get headers() {
        return {
            "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1",
            "Accept-Language": "zh-CN,zh;q=0.9",
            "Referer": `${this.baseUrl}/`,
        };
    }

    init() {

    }

    parseJsonList(body) {
        let data = JSON.parse(body);
        let lists = Array.isArray(data.lists) ? data.lists : [];
        let maxPage = (data.pages && Number(data.pages.totalPage)) || 1;
        let comics = lists.map(item => {
            let tags = [];
            if (item.workStatus) tags.push(item.workStatus);
            if (item.workType) tags.push(item.workType);
            return new Comic({
                id: String(item.workId),
                title: String(item.workTitle || "").trim(),
                subtitle: String(item.author || "").trim(),
                cover: item.cover || `https://www.yamibo.com/coverm/000/000/${String(item.workId).padStart(3, "0")}.jpg`,
                tags: tags,
                description: String(item.workIntro || "").trim(),
            });
        });
        return { comics, maxPage: Math.max(1, maxPage) };
    }

    account = {
        login: async (username, password) => {
            Network.deleteCookies(this.baseUrl);
            let resGet = await Network.get(`${this.baseUrl}/user/login`, this.headers);
            if (resGet.status !== 200) throw "无法打开登录页";

            let doc = new HtmlDocument(resGet.body);
            let csrfInput = doc.querySelector('input[name="_csrf-frontend"]') || doc.querySelector('meta[name="csrf-token"]');
            let csrf = csrfInput ? (csrfInput.attributes.value || csrfInput.attributes.content || "") : "";
            doc.dispose();
            if (!csrf) throw "无法获取登录 CSRF token";

            let form = [
                `_csrf-frontend=${encodeURIComponent(csrf)}`,
                `LoginForm%5Busername%5D=${encodeURIComponent(username)}`,
                `LoginForm%5Bpassword%5D=${encodeURIComponent(password)}`,
                `LoginForm%5BrememberMe%5D=1`,
            ].join("&");

            let resPost = await Network.post(
                `${this.baseUrl}/user/login`,
                {
                    ...this.headers,
                    "Content-Type": "application/x-www-form-urlencoded",
                    "Referer": `${this.baseUrl}/user/login`,
                },
                form
            );
            if (resPost.status === 400 || resPost.status === 403) throw "登录失败";
            return true;
        },

        logout: () => {
            Network.deleteCookies(this.baseUrl);
        },

        registerWebsite: "https://m.yamibo.com/user/signup"
    }

    static category_types = {
        "全部作品": "manga/work-list?",
        "最近更新": "manga/latest-list?",
        "原创更新": "manga/latest-list?q=4&",
        "同人更新": "manga/latest-list?q=5&",
    }

    explore = [
        {
            title: "百合会",
            type: "singlePageWithMultiPart",
            load: async () => {
                let res = await Network.get(`${this.baseUrl}/site/manga`, this.headers);
                if (res.status !== 200) {
                    throw `Invalid status code: ${res.status}`;
                }

                let doc = new HtmlDocument(res.body);
                let result = {};
                try {
                    for (let panel of doc.querySelectorAll(".weui-panel")) {
                        let titleEl = panel.querySelector(".index-title");
                        let sectionTitle = titleEl ? titleEl.text.trim() : "";
                        let items = panel.querySelectorAll("a.weui-media-box");
                        if (!sectionTitle || !items.length) continue;

                        let comics = [];
                        for (let a of items) {
                            let href = a.attributes.href || "";
                            let m = href.match(/\/manga\/(\d+)/);
                            if (!m) continue;
                            let id = m[1];
                            let img = a.querySelector("img");
                            let cover = img ? (img.attributes.src || "") : `https://www.yamibo.com/coverm/000/000/${id.padStart(3, "0")}.jpg`;
                            let h4 = a.querySelector(".weui-media-box__title");
                            let desc = a.querySelector(".weui-media-box__desc");
                            let title = h4 ? h4.text.trim() : `Manga ${id}`;
                            comics.push(new Comic({
                                id: id,
                                title: title,
                                cover: cover,
                                subtitle: desc ? desc.text.trim() : "",
                            }));
                        }
                        if (comics.length > 0) {
                            result[sectionTitle] = comics;
                        }
                    }
                } finally {
                    doc.dispose();
                }

                // 补充「最近更新」JSON 列表
                try {
                    let latestRes = await Network.get(`${this.baseUrl}/manga/latest-list?page=1`, this.headers);
                    if (latestRes.status === 200) {
                        let parsed = this.parseJsonList(latestRes.body);
                        if (parsed.comics.length > 0) {
                            result["最近更新"] = parsed.comics;
                        }
                    }
                } catch (e) {
                    // ignore if secondary section fails
                }

                return result;
            }
        }
    ]

    category = {
        title: "百合会",
        parts: [
            {
                name: "分类",
                type: "fixed",
                categories: Object.keys(Baihehui.category_types),
                itemType: "category",
                categoryParams: Object.values(Baihehui.category_types),
            },
        ],
        enableRankingPage: false,
    }

    categoryComics = {
        load: async (category, params, options, page) => {
            let prefix = params || "manga/work-list?";
            let url = `${this.baseUrl}/${prefix}page=${page}`;
            let res = await Network.get(url, this.headers);
            if (res.status !== 200) {
                throw `Invalid status code: ${res.status}`;
            }
            return this.parseJsonList(res.body);
        }
    }

    search = {
        load: async (keyword, options, page) => {
            let url = `${this.baseUrl}/api/search-manga?k=${encodeURIComponent(keyword)}&page=${page}`;
            let res = await Network.get(url, this.headers);
            if (res.status !== 200) {
                throw `Invalid status code: ${res.status}`;
            }
            return this.parseJsonList(res.body);
        },
        optionList: [],
        enableTagsSuggestions: false,
    }

    comic = {
        loadInfo: async (id) => {
            let cleanId = String(id).replace(/^0+(?=\d)/, "");
            let res = await Network.get(`${this.baseUrl}/manga/${cleanId}`, this.headers);
            if (res.status !== 200) {
                throw `Invalid status code: ${res.status}`;
            }

            let doc = new HtmlDocument(res.body);
            try {
                let titleEl = doc.querySelector(".work-title");
                let title = titleEl ? titleEl.text.trim() : `Manga ${cleanId}`;

                let coverEl = doc.querySelector(".work-cover");
                let cover = coverEl && coverEl.attributes.src
                    ? coverEl.attributes.src
                    : `https://www.yamibo.com/coverm/000/000/${cleanId.padStart(3, "0")}.jpg`;

                let authorEl = doc.querySelector(".work-author");
                let author = authorEl ? authorEl.text.trim() : "";

                let tags = [];
                for (let el of doc.querySelectorAll(".label-n")) {
                    let t = el.text.trim();
                    if (t && !tags.includes(t)) tags.push(t);
                }

                let infoEl = doc.querySelector(".work-info");
                let infoText = infoEl ? infoEl.text.replace(/\s+/g, " ").trim() : "";
                let updateM = infoText.match(/更新时间：\s*([0-9-]+)/);
                let updateTime = updateM ? updateM[1] : "";
                let introM = infoText.match(/简介\s+([\s\S]*?)(?:\s+作者公告|$)/);
                let description = introM ? introM[1].trim() : "";

                let chapters = new Map();
                let links = doc.querySelectorAll('a[href*="view-chapter"]');
                for (let a of links) {
                    let href = a.attributes.href || "";
                    let m = href.match(/id=(\d+)/);
                    if (!m) continue;
                    let chId = m[1];
                    let chTitle = a.text.replace(/\s+/g, " ").trim();
                    if (!chTitle) chTitle = `章节 ${chId}`;
                    // 详情页顶部有「最新：...」重复入口，优先保留正文列表中的完整章节顺序
                    if (chTitle.startsWith("最新：") && links.length > 1) {
                        continue;
                    }
                    if (!chapters.has(chId)) {
                        chapters.set(chId, chTitle);
                    }
                }
                if (chapters.size === 0) {
                    for (let a of links) {
                        let href = a.attributes.href || "";
                        let m = href.match(/id=(\d+)/);
                        if (!m) continue;
                        chapters.set(m[1], a.text.replace(/\s+/g, " ").trim() || `章节 ${m[1]}`);
                    }
                }

                let tagMap = {};
                if (author) tagMap["作者"] = [author];
                if (updateTime) tagMap["更新"] = [updateTime];
                if (tags.length) tagMap["标签"] = tags;

                return new ComicDetails({
                    title: title,
                    subtitle: author,
                    cover: cover,
                    description: description,
                    tags: tagMap,
                    chapters: chapters,
                    updateTime: updateTime,
                    url: `${this.baseUrl}/manga/${cleanId}`,
                });
            } finally {
                doc.dispose();
            }
        },

        loadEp: async (comicId, epId) => {
            let apiBase = `${this.baseUrl}/api/get-img?id=${encodeURIComponent(epId)}`;
            let reqHeaders = {
                ...this.headers,
                "Referer": `${this.baseUrl}/manga/view-chapter?id=${encodeURIComponent(epId)}`,
                "X-Requested-With": "XMLHttpRequest",
            };
            let res1 = await Network.get(`${apiBase}&page=1`, reqHeaders);
            if (res1.status === 302 || res1.status === 401 || res1.status === 403) {
                throw "该章节需要登录后阅读";
            }
            if (res1.status !== 200) {
                throw `Invalid status code: ${res1.status}`;
            }
            let data1;
            try {
                data1 = JSON.parse(res1.body);
            } catch (e) {
                throw "该章节需要登录后阅读";
            }
            if (!data1 || !Array.isArray(data1.imgs) || data1.imgs.length === 0) {
                throw "章节没有可阅读的图片（可能需要登录）";
            }

            let totalPage = (data1.pages && Number(data1.pages.totalPage)) || 1;
            let images = data1.imgs.map(x => x && x.url).filter(Boolean);

            if (totalPage > 1) {
                let pages = [];
                for (let p = 2; p <= totalPage; p++) pages.push(p);
                for (let i = 0; i < pages.length; i += 4) {
                    let chunk = pages.slice(i, i + 4);
                    let results = await Promise.all(chunk.map(async p => {
                        let r = await Network.get(`${apiBase}&page=${p}`, reqHeaders);
                        if (r.status !== 200) throw `Invalid status code on page ${p}: ${r.status}`;
                        let d = JSON.parse(r.body);
                        return (d && Array.isArray(d.imgs)) ? d.imgs.map(x => x && x.url).filter(Boolean) : [];
                    }));
                    for (let list of results) {
                        images.push(...list);
                    }
                }
            }

            return { images: images };
        },

        onImageLoad: (url, comicId, epId) => {
            return {
                headers: {
                    "User-Agent": this.headers["User-Agent"],
                    "Referer": `${this.baseUrl}/manga/view-chapter?id=${encodeURIComponent(epId || "")}`,
                }
            };
        },

        onThumbnailLoad: (url) => {
            return {
                headers: {
                    "User-Agent": this.headers["User-Agent"],
                    "Referer": `${this.baseUrl}/`,
                }
            };
        },

        enableTagsTranslate: false,
    }
}

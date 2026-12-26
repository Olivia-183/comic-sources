/** @type {import('./_venera_.js')} */
class MH18 extends ComicSource {
  // Note: The fields which are marked as [Optional] should be removed if not used

  // name of the source
  name = "18漫画"

  // unique id of the source
  key = "mh18"

  version = "1.0.1"

  minAppVersion = "1.4.0"

  // update url
  url = "https://raw.githubusercontent.com/Olivia-183/comic-sources/main/mh18.js"

  settings = {
    domains: {
      title: "域名",
      type: "input",
      default: "18mh.org"
    }
  }

  init() {
    this.account.loginWithWebview.url = this.baseUrl + "/";
  }

  get domainHost() {
    const raw = String(this.loadSetting("domains") || "18mh.org").trim();
    return raw.replace(/^https?:\/\//i, "").replace(/\/.*$/, "") || "18mh.org";
  }

  get baseUrl() {
    return `https://${this.domainHost}`;
  }

  get headers() {
    return {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:144.0) Gecko/20100101 Firefox/144.0",
      "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
      "Referer": `${this.baseUrl}/`
    };
  }

  isCloudflareChallenge(res) {
    if (!res) return false;
    const status = Number(res.status);
    const body = String(res.body || "");
    const cfMitigated = String((res.headers && (res.headers["cf-mitigated"] || res.headers["Cf-Mitigated"])) || "");
    if (/challenge/i.test(cfMitigated)) return true;
    if (
      body.indexOf("challenge-platform") !== -1 ||
      body.indexOf("cf-browser-verification") !== -1 ||
      body.indexOf("__cf_chl_") !== -1 ||
      /Just a moment|Attention Required|请稍候|請稍候|安全检查|安全確認/i.test(body)
    ) {
      return true;
    }
    return status === 403 || status === 503;
  }

  async fetchHtml(url) {
    const res = await Network.get(url, this.headers);
    if (res && res.error) {
      throw String(res.error);
    }
    if (this.isCloudflareChallenge(res)) {
      throw `Cloudflare 验证拦截：请在漫画源设置中点击「登录」，通过内置浏览器完成一次 Cloudflare 验证后即可正常使用（${url}）。`;
    }
    if (!res || res.status !== 200) {
      throw `Invalid status code: ${res ? res.status : "unknown"}`;
    }
    return String(res.body || "");
  }

  account = {
    loginWithWebview: {
      url: "https://18mh.org/",
      checkStatus: (url, title) => {
        if (!url || !title) return false;
        if (/moment|cloudflare|challenge|attention required|稍候|稍等|验证|驗證|安全检查|安全確認|お待ち/i.test(title)) {
          return false;
        }
        return url.toLowerCase().indexOf(this.domainHost.toLowerCase()) !== -1;
      },
      onLoginSuccess: async () => {
        try {
          const cookies = await Network.getCookies(this.baseUrl);
          console.log("[MH18] Login success. Cookies: " + (cookies ? cookies.length : 0));
        } catch (_) {}
      }
    },
    loginWithCookies: {
      fields: ["cf_clearance"],
      validate: async (values) => {
        const val = String((values && values[0]) || "").trim();
        if (!val) return false;
        Network.setCookies(this.baseUrl, [
          new Cookie({
            name: "cf_clearance",
            value: val,
            domain: `.${this.domainHost}`
          })
        ]);
        try {
          const res = await Network.get(`${this.baseUrl}/`, this.headers);
          return res && res.status === 200 && !this.isCloudflareChallenge(res);
        } catch (_) {
          return false;
        }
      }
    },
    logout: () => {
      Network.deleteCookies(this.baseUrl);
    },
    registerWebsite: null
  }

  parseComics(doc) {
    if (!doc) return [];
    const result = [];
    for (let item of doc.querySelectorAll(".pb-2")) {
      const a = item.querySelector("a");
      const h3 = item.querySelector("h3");
      const img = item.querySelector("img");
      if (!a || !h3 || !img) continue;
      const id = a.attributes["href"];
      const cover = img.attributes["data-src"] || img.attributes["src"] || "";
      if (!id) continue;
      result.push(new Comic({
        id: id,
        title: h3.text.trim(),
        cover: cover
      }))
    }
    return result;
  }

  // explore page list
  explore = [
    {
      // title of the page.
      // title is used to identify the page, it should be unique
      title: this.name,

      /// multiPartPage or multiPageComicList or mixed
      type: "multiPartPage",

      load: async () => {
        const body = await this.fetchHtml(`${this.baseUrl}/`);
        const document = new HtmlDocument(body);
        try {
          const result = [];
          const recentBox = document.querySelector(".pb-unit-md");
          if (recentBox) {
            const recentComics = [];
            for (let item of recentBox.querySelectorAll(".slicarda")) {
              const h3 = item.querySelector("h3");
              const img = item.querySelector("img");
              const href = item.attributes["href"];
              if (!href || !h3 || !img) continue;
              recentComics.push(new Comic({
                id: href,
                title: h3.text.trim(),
                cover: img.attributes["data-src"] || img.attributes["src"] || ""
              }));
            }
            if (recentComics.length > 0) {
              result.push({ title: "近期更新", comics: recentComics, viewMore: null });
            }
          }
          const cardlists = document.querySelectorAll(".cardlist");
          const hometitles = document.querySelectorAll(".hometitle");
          const count = Math.min(hometitles.length, cardlists.length);
          for (let i = 0; i < count; i++) {
            const h2 = hometitles[i].querySelector("h2");
            if (!h2) continue;
            const titleText = h2.text.trim();
            result.push({
              title: titleText,
              comics: this.parseComics(cardlists[i]),
              viewMore: {
                page: "category",
                attributes: {
                  category: titleText,
                  param: hometitles[i].attributes["href"]
                },
              }
            });
          }
          return result;
        } finally {
          document.dispose();
        }
      }
    }
  ]

  // categories
  category = {
    /// title of the category page, used to identify the page, it should be unique
    title: this.name,
    parts: [
      {
        name: "类型",
        type: "fixed",
        categories: [
          "全部",
          "韓漫",
          "真人寫真",
          "日漫",
          "AI寫真",
          "熱門漫畫"
        ],
        itemType: "category",
        categoryParams: [
          "/manga",
          "/manga-genre/hanman",
          "/manga-genre/zhenrenxiezhen",
          "/manga-genre/riman",
          "/manga-genre/aixiezhen",
          "/manga-genre/hots"
        ],
      },
      {
        name: "标签",
        type: "fixed",
        categories: [
          "多人",
          "慾望",
          "正妹",
          "同居",
          "女學生",
          "劇情",
          "偷情",
          "校园",
          "逆襲",
          "办公室",
          "誘惑",
          "反转",
          "熟女",
          "人妻",
          "初戀",
          "少妇",
          "刺激",
          "女大学生",
          "治疗",
          "超能力",
          "浪漫校园",
          "戏剧",
          "学姐",
          "大学生",
          "泳衣",
          "暧昧",
          "写真",
          "女神",
          "大尺度",
          "纯情警察"
        ],
        itemType: "category",
        categoryParams: [
          "/manga-tag/duoren",
          "/manga-tag/yuwang",
          "/manga-tag/zhengmei",
          "/manga-tag/tongju",
          "/manga-tag/nxuesheng",
          "/manga-tag/juqing",
          "/manga-tag/touqing",
          "/manga-tag/xiaoyuan",
          "/manga-tag/nixi",
          "/manga-tag/bangongshi",
          "/manga-tag/youhuo",
          "/manga-tag/fanzhuan",
          "/manga-tag/shun",
          "/manga-tag/renqi",
          "/manga-tag/chulian",
          "/manga-tag/shaofu",
          "/manga-tag/ciji",
          "/manga-tag/ndaxuesheng",
          "/manga-tag/zhiliao",
          "/manga-tag/chaonengli",
          "/manga-tag/langmanxiaoyuan",
          "/manga-tag/xiju",
          "/manga-tag/xuejie",
          "/manga-tag/daxuesheng",
          "/manga-tag/yongyi",
          "/manga-tag/aimei",
          "/manga-tag/xiezhen",
          "/manga-tag/nshen",
          "/manga-tag/dachidu",
          "/manga-tag/chunqingjingcha"
        ],
      }
    ],
    // enable ranking page
    enableRankingPage: false,
  }

  /// category comic loading related
  categoryComics = {
    load: async (category, params, options, page) => {
      const body = await this.fetchHtml(`${this.baseUrl}${params}/page/${page}`);
      const document = new HtmlDocument(body);
      try {
        let maxPage = 1;
        try {
          const buttons = document.querySelectorAll("button.text-small");
          if (buttons.length > 0) {
            const parsed = parseInt(buttons.pop().text.replaceAll("\n", "").replaceAll(" ", ""), 10);
            if (!isNaN(parsed) && parsed > 0) maxPage = parsed;
          }
        } catch (_) {
          maxPage = 1;
        }
        return {
          comics: this.parseComics(document),
          maxPage: maxPage
        };
      } finally {
        document.dispose();
      }
    }
  }

  /// search related
  search = {
    load: async (keyword, options, page) => {
      const kw = encodeURIComponent(String(keyword || "").trim());
      if (!kw) return { comics: [], maxPage: 1 };
      const body = await this.fetchHtml(`${this.baseUrl}/s/${kw}?page=${page}`);
      const document = new HtmlDocument(body);
      try {
        let maxPage = 1;
        try {
          const buttons = document.querySelectorAll("button.text-small");
          if (buttons.length > 0) {
            const parsed = parseInt(buttons.pop().text.replaceAll("\n", "").replaceAll(" ", ""), 10);
            if (!isNaN(parsed) && parsed > 0) maxPage = parsed;
          }
        } catch (_) {
          maxPage = 1;
        }
        return {
          comics: this.parseComics(document),
          maxPage: maxPage
        };
      } finally {
        document.dispose();
      }
    },
    // enable tags suggestions
    enableTagsSuggestions: false,
  }

  /// single comic related
  comic = {
    onImageLoad: (url) => {
      return {
        headers: this.headers
      }
    },
    onThumbnailLoad: (url) => {
      return {
        headers: this.headers
      }
    },
    loadInfo: async (id) => {
      let targetUrl = String(id || "");
      if (!targetUrl.startsWith("http")) {
        targetUrl = this.baseUrl + targetUrl;
      }
      const body = await this.fetchHtml(targetUrl);
      const document = new HtmlDocument(body);
      let chapterDoc = null;
      try {
        const titleEl = document.querySelector(".text-xl");
        const coverEl = document.querySelector(".object-cover");
        const descEl = document.querySelector("p.text-medium");
        const title = titleEl ? titleEl.text.trim().split("   ")[0] : "";
        const cover = coverEl ? (coverEl.attributes["data-src"] || coverEl.attributes["src"] || "") : "";
        const description = descEl ? descEl.text.trim() : "";
        const infos = document.querySelectorAll("div.py-1");
        const tags = { "作者": [], "类型": [], "标签": [] };
        if (infos[0]) {
          for (let author of infos[0].querySelectorAll("a > span")) {
            let author_name = author.text.trim();
            if (author_name.endsWith(",")) {
              author_name = author_name.slice(0, -1).trim();
            }
            if (author_name) tags["作者"].push(author_name);
          }
        }
        if (infos[1]) {
          for (let category of infos[1].querySelectorAll("a > span")) {
            let category_name = category.text.trim();
            if (category_name.endsWith(",")) {
              category_name = category_name.slice(0, -1).trim();
            }
            if (category_name) tags["类型"].push(category_name);
          }
        }
        if (infos[2]) {
          for (let tag of infos[2].querySelectorAll("a")) {
            const cleaned = tag.text.replace(/\s+/g, "").replace("#", "");
            if (cleaned) tags["标签"].push(cleaned);
          }
        }
        const mangaChapterEl = document.querySelector("#mangachapters");
        if (!mangaChapterEl || !mangaChapterEl.attributes["data-mid"]) {
          throw "未找到章节目录标识";
        }
        const mangaId = mangaChapterEl.attributes["data-mid"];
        const chapterBody = await this.fetchHtml(`${this.baseUrl}/manga/get?mid=${mangaId}&mode=all&t=${Date.now()}`);
        chapterDoc = new HtmlDocument(chapterBody);
        const chapters = {};
        for (let ch of chapterDoc.querySelectorAll(".chapteritem")) {
          const info = ch.querySelector("a");
          const chTitleEl = ch.querySelector(".chaptertitle");
          if (!info || !chTitleEl) continue;
          chapters[`${info.attributes["data-ms"]}@${info.attributes["data-cs"]}`] = chTitleEl.text.trim();
        }
        const recommend = [];
        for (let item of document.querySelectorAll("div.cardlist > div.pb-2")) {
          const a = item.querySelector("a");
          const h3 = item.querySelector("h3");
          const img = item.querySelector("img");
          if (!a || !h3 || !img) continue;
          recommend.push(new Comic({
            id: a.attributes["href"],
            title: h3.text.trim(),
            cover: img.attributes["data-src"] || img.attributes["src"] || ""
          }));
        }
        return new ComicDetails({
          title: title,
          cover: cover,
          description: description,
          tags: tags,
          chapters: chapters,
          recommend: recommend,
          url: targetUrl,
        });
      } finally {
        document.dispose();
        if (chapterDoc) chapterDoc.dispose();
      }
    },

    loadEp: async (comicId, epId) => {
      const ids = String(epId || "").split("@");
      const body = await this.fetchHtml(`${this.baseUrl}/chapter/getcontent?m=${encodeURIComponent(ids[0] || "")}&c=${encodeURIComponent(ids[1] || "")}`);
      const document = new HtmlDocument(body);
      try {
        const container = document.querySelector("#chapcontent") || document;
        const images = [];
        for (let i of container.querySelectorAll("img")) {
          const src = i.attributes["data-src"] || i.attributes["src"] || "";
          if (src) images.push(src);
        }
        return { images };
      } finally {
        document.dispose();
      }
    },

    // enable tags translate
    enableTagsTranslate: false,
  }
}
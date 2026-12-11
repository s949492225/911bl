import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { beforeEach, test } from 'node:test';
import { parseHTML } from 'linkedom';

const source = readFileSync(new URL('../911bl.main.js', import.meta.url), 'utf8');
const manifest = JSON.parse(readFileSync(new URL('../911bl.manifest.json', import.meta.url), 'utf8'));
const subscription = JSON.parse(readFileSync(new URL('../subscription.json', import.meta.url), 'utf8'));
const SITE = 'https://blw66.com';

let routes = new Map();
let requests = [];

function wrapElement(element) {
  return {
    select(selector) {
      return Array.from(element.querySelectorAll(selector)).map(wrapElement);
    },
    selectFirst(selector) {
      const match = element.querySelector(selector);
      return match ? wrapElement(match) : null;
    },
    text() {
      return element.textContent || '';
    },
    attr(name) {
      return element.getAttribute(name) || '';
    },
    html() {
      return element.innerHTML || '';
    },
  };
}

function wrapDocument(document) {
  return {
    select(selector) {
      return Array.from(document.querySelectorAll(selector)).map(wrapElement);
    },
    selectFirst(selector) {
      const match = document.querySelector(selector);
      return match ? wrapElement(match) : null;
    },
  };
}

globalThis.host = Object.freeze({
  log() {},
  error(code, message) {
    return Object.assign(new Error(message), { code });
  },
  url: {
    resolve(base, relative) {
      return new URL(relative, base).href;
    },
  },
  html: {
    parse(html) {
      return wrapDocument(parseHTML(html).document);
    },
  },
  http: {
    async request(request) {
      requests.push(request.url);
      const response = routes.get(request.url);
      if (!response) throw new Error(`unexpected request: ${request.url}`);
      return {
        status: response.status ?? 200,
        url: response.url ?? request.url,
        headers: { 'content-type': 'text/html; charset=utf-8' },
        body: response.body,
      };
    },
  },
});

const api = (
  await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'))
).default;

const listHTML = `<!doctype html>
<html><body>
  <nav id="navbar">
    <ul class="navbar-nav mr-auto">
      <li class="nav-item"><a class="nav-link" href="/">首页</a></li>
      <li class="nav-item"><a class="nav-link" href="/category/jrgb/">今日大瓜</a></li>
      <li class="nav-item"><a class="nav-link" href="/category/aidj/">AI短剧</a></li>
      <li class="nav-item dropdown"><button class="nav-link">官方信息</button></li>
    </ul>
  </nav>
  <article itemscope itemtype="http://schema.org/BlogPosting">
    <meta itemprop="url mainEntityOfPage" content="/archives/100/">
    <meta itemprop="dateModified" content="2026-12-02T10:00:00+00:00">
    <a href="/archives/100/">
      <div class="post-card">
        <script>loadBannerDirect('https://pic.vojggi.cn/upload_01/xiao/100.jpeg', '', document.querySelector('#x'), '-1', 1, 1);</script>
        <h2 class="post-card-title" itemprop="headline">测试标题 <span>热搜 HOT</span></h2>
        <div class="post-card-info">
          <span itemprop="datePublished" content="2026-12-02T10:00:00+00:00">2026 年 12 月 02 日</span>
          <span>今日吃瓜, AI短剧</span>
        </div>
      </div>
    </a>
  </article>
  <article class="post-list-ad" itemscope itemtype="http://schema.org/BlogPosting">
    <a href="/archives/999/"><h2 class="post-card-title">广告</h2></a>
  </article>
  <article class="ad-item" itemscope itemtype="http://schema.org/BlogPosting">
    <a href="/archives/998/"><h2 class="post-card-title">新葡京首存注册送优惠</h2></a>
  </article>
  <article itemscope itemtype="http://schema.org/BlogPosting">
    <a href="/archives/101/">
      <h2 class="post-card-title" itemprop="headline">第二篇文章</h2>
      <div class="post-card-info"><span itemprop="datePublished" content="2026-12-01">2026-12-01</span></div>
    </a>
  </article>
  <article itemscope itemtype="http://schema.org/BlogPosting">
    <a href="/archives/997/">
      <div class="post-card-ads"></div>
      <h2 class="post-card-title" itemprop="headline">官方直营 APP 立即下载</h2>
      <div class="post-card-info"><span itemprop="datePublished" content="2026-12-02">2026-12-02</span></div>
    </a>
  </article>
  <article itemscope itemtype="http://schema.org/BlogPosting">
    <a href="/archives/996/">
      <h2 class="post-card-title" itemprop="headline">缺少发布信息的广告卡片</h2>
    </a>
  </article>
  <ul class="page-navigator"><li class="next"><a href="/page/2/">下一页</a></li></ul>
</body></html>`;

const videoOne = {
  video: {
    url: 'https://op.orwebn.cn/videos5/one/index.m3u8?auth_key=one',
    pic: 'https://pic.vojggi.cn/upload_01/xiao/one.jpeg',
    urls: [
      { id: 'l2', url: 'https://op.rfcbyf.cn/videos5/one/index.m3u8?auth_key=one-l2' },
    ],
  },
};
const videoTwo = {
  video: {
    url: 'https://op.orwebn.cn/videos5/two/index.m3u8?auth_key=two',
    pic: 'https://pic.vojggi.cn/upload_01/xiao/two.jpeg',
  },
};

const detailHTML = `<!doctype html>
<html><head>
  <meta property="og:title" content="详情标题">
  <meta property="og:description" content="详情摘要">
  <meta name="keywords" content="吃瓜,测试">
</head><body>
  <h1 class="post-title" itemprop="name headline">详情标题</h1>
  <div class="post-content" itemprop="articleBody">
    <p>🍉 最新吃瓜地址 911.example 永久回家地址</p>
    <p>第一段正文</p>
    <h2>图片标题</h2>
    <p><img src="/usr/plugins/tbxw/zw.png" data-xkrkllgl="https://pic.vojggi.cn/upload_01/xiao/a.jpeg" alt="第一张"></p>
    <p>图片之后正文</p>
    <div class="dplayer" data-video_title="视频一" data-config='${JSON.stringify(videoOne)}'></div>
    <div class="dplayer" data-video_title="视频二" data-config='${JSON.stringify(videoTwo)}'></div>
    <p><em>关键词：#测试</em></p>
    <h2>热门爆料</h2>
    <p>不应出现在正文</p>
  </div>
</body></html>`;

const nestedListHTML = `<!doctype html>
<html><head>
  <meta property="og:description" content="二级列表">
  <meta name="keywords" content="榜单,合集">
</head><body>
  <h1 class="post-title">2026 排行榜合集</h1>
  <div class="post-content" itemprop="articleBody">
    <p>整理说明</p>
    <h2>TOP2</h2>
    <h2>第二篇投稿</h2>
    <p>
      <img src="/usr/plugins/tbxw/zw.png" data-xkrkllgl="https://pic.vojggi.cn/upload_01/xiao/two.jpg" alt="第二篇封面">
      <a class="btn btn-primary" href="/archives/302/">第二篇点击观看</a>
    </p>
    <h2>TOP1</h2>
    <h2>第一篇投稿</h2>
    <p>
      <img src="/usr/plugins/tbxw/zw.png" data-xkrkllgl="https://pic.vojggi.cn/upload_01/xiao/one.jpg" alt="第一篇封面">
      <a class="btn btn-primary" href="/archives/301/">第一篇点击观看</a>
    </p>
    <h2>热门推荐</h2>
    <a class="xqbj-rank-card" href="/archives/999/">第三篇推荐</a>
    <a class="xqbj-rank-card" href="/archives/998/" rel="sponsored">新葡京注册送优惠</a>
  </div>
</body></html>`;

test.beforeEach(() => {
  routes = new Map();
  requests = [];
});

test('manifest identifies the standalone 911爆料 plugin', () => {
  assert.equal(manifest.schema, 1);
  assert.equal(manifest.id, 'com.idj.911bl');
  assert.equal(manifest.name, '911爆料');
  assert.equal(manifest.type, 'video');
  assert.equal(manifest.adult, true);
  assert.equal(manifest.author.contact, 'https://github.com/s949492225/911bl');
  assert.deepEqual(manifest.capabilities.sort(), ['category', 'detail', 'home', 'play', 'search']);
  assert.ok(manifest.permissions.http.includes('*.bdpxnamv.cc'));
  assert.ok(manifest.permissions.http.includes('*.fvbxhiqw.cc'));
  assert.ok(manifest.permissions.http.includes('*.ggikcnch.cc'));
  assert.ok(manifest.permissions.http.includes('*.lhgyonrx.cc'));
  assert.ok(manifest.permissions.http.includes('*.nietkirs.cc'));
  for (const domain of [
    '911bla.com',
    '*.911bb9.com',
    '*.blw66.com',
    '*.911bl.com',
    '*.911blw.com',
    '*.911blapp.com',
    '*.hlj.fun',
    '*.hlj01.net',
    '*.ocdjlxow.cc',
    'd9altmxkp5q0i.cloudfront.net',
    '*.pvopgbrm.cc',
    '*.wbntinmk.cc',
    '*.exfnpdyv.cc',
    '*.alwrwmoz.cc',
  ]) {
    assert.ok(manifest.permissions.http.includes(domain), `missing http domain ${domain}`);
  }
  for (const domain of [
    '*.biacea.cn',
    '*.fbnuav.cn',
    '*.fscxom.cn',
    '*.hdhwqx.cn',
    '*.nsxxlj.cn',
    '*.qbpfpu.cn',
    '*.uforxk.cn',
    '*.uoupfrl.cn',
    '*.xqysih.cn',
    '*.mkimfs.cn',
    '*.rlkrkm.cn',
  ]) {
    assert.ok(manifest.permissions.media.includes(domain), `missing media domain ${domain}`);
  }

  assert.equal(subscription.plugins.length, 1);
  const listed = subscription.plugins[0];
  assert.equal(listed.id, manifest.id);
  assert.equal(listed.version, manifest.version);
  assert.equal(listed.type, manifest.type);
  assert.equal(listed.adult, manifest.adult);
  assert.equal(listed.manifest, 'packages/911bl.idjplugin');
});

test('home reads primary navbar categories and ordered article cards', async () => {
  routes.set(`${SITE}/`, { body: listHTML });
  const result = await api.home();

  assert.deepEqual(result.categories, [
    { id: 'home', name: '首页', isHome: true },
    { id: 'jrgb', name: '今日大瓜' },
    { id: 'aidj', name: 'AI短剧' },
  ]);
  assert.ok(result.categories.every((category) => !category.group));
  assert.equal(result.items.length, 2);
  assert.equal(result.items[0].title, '测试标题');
  assert.equal(result.items[0].id, `${SITE}/archives/100/`);
  assert.equal(result.items[0].cover, 'https://pic.vojggi.cn/upload_01/xiao/100.jpeg');
  assert.equal(result.items[0].coverTransform.type, 'aes');
  assert.deepEqual(requests, [`${SITE}/`]);
});

test('home applies native AES decoding to migrated biaceae cover images', async () => {
  routes.set(`${SITE}/`, {
    body: listHTML.replace(
      'https://pic.vojggi.cn/upload_01/xiao/100.jpeg',
      'https://pic.biacea.cn/upload_01/xiao/20261211/cover.jpeg',
    ),
  });

  const result = await api.home();
  assert.equal(result.items[0].cover, 'https://pic.biacea.cn/upload_01/xiao/20261211/cover.jpeg');
  assert.equal(result.items[0].coverTransform.type, 'aes');
  assert.equal(result.items[0].coverTransform.key, 'f5d965df75336270');
  assert.equal(result.items[0].coverTransform.iv, '97b60394abc2fbe1');
});

test('home collapses same-day cards for the same event while keeping later updates', async () => {
  const article = (id, title, date) => `<article itemscope itemtype="http://schema.org/BlogPosting">
    <a href="/archives/${id}/"><h2 class="post-card-title">${title}</h2></a>
    <div class="post-card-info"><span itemprop="datePublished" content="${date}">${date}</span></div>
  </article>`;
  routes.set(`${SITE}/`, {
    body: `<html><body>
      ${article(401, '杭州双子星豆包DJ姐妹 台上热舞完整版', '2026-12-02')}
      ${article(402, '杭州双子星豆包DJ姐妹 后续 台下花絮完整版', '2026-12-02')}
      ${article(403, '杭州双子星豆包DJ姐妹 次日更新完整版', '2026-12-01')}
    </body></html>`,
  });

  const result = await api.home();
  assert.deepEqual(result.items.map((item) => item.id), [
    `${SITE}/archives/401/`,
    `${SITE}/archives/403/`,
  ]);
});

test('home, category and search use the site page-number URL format', async () => {
  const article = (id) => `<article itemscope itemtype="http://schema.org/BlogPosting">
    <a href="/archives/${id}/"><h2 class="post-card-title">第 ${id} 篇</h2></a>
    <div class="post-card-info"><span itemprop="datePublished" content="2026-12-02">2026-12-02</span></div>
  </article>`;

  routes.set(`${SITE}/page/2/`, {
    body: `<html><body><nav id="navbar"><ul class="navbar-nav mr-auto"><li class="nav-item"><a class="nav-link" href="/">首页</a></li></ul></nav>${article(201)}</body></html>`,
  });
  routes.set(`${SITE}/category/aidj/2/`, {
    body: `<html><body>${article(202)}</body></html>`,
  });
  routes.set(`${SITE}/search/AI%E7%9F%AD%E5%89%A7/2/`, {
    body: `<html><body>${article(203)}</body></html>`,
  });

  const home = await api.category({ id: 'home', page: 2 });
  const category = await api.category({ id: 'aidj', page: 2 });
  const search = await api.search({ keyword: 'AI短剧', page: 2 });

  assert.deepEqual(home.items.map((item) => item.id), [
    `${SITE}/archives/201/`,
  ]);
  assert.deepEqual(category.items.map((item) => item.id), [
    `${SITE}/archives/202/`,
  ]);
  assert.deepEqual(search.items.map((item) => item.id), [
    `${SITE}/archives/203/`,
  ]);
  assert.equal(home.hasMore, false);
  assert.equal(category.hasMore, false);
  assert.equal(search.hasMore, false);
  assert.deepEqual(requests, [
    `${SITE}/page/2/`,
    `${SITE}/category/aidj/2/`,
    `${SITE}/search/AI%E7%9F%AD%E5%89%A7/2/`,
  ]);
});

test('category and search preserve site paths and paging', async () => {
  routes.set(`${SITE}/category/jrgb/`, { body: listHTML });
  routes.set(`${SITE}/search/AI%E7%9F%AD%E5%89%A7/`, { body: listHTML });

  const category = await api.category({ id: 'jrgb', page: 1 });
  const search = await api.search({ keyword: 'AI短剧', page: 1 });

  assert.equal(category.items.length, 2);
  assert.equal(category.hasMore, true);
  assert.equal(search.items.length, 2);
  assert.equal(search.hasMore, true);
  assert.deepEqual(requests, [
    `${SITE}/category/jrgb/`,
    `${SITE}/search/AI%E7%9F%AD%E5%89%A7/`,
  ]);
});

test('detail preserves ordered text, encrypted image and multiple video blocks', async () => {
  const id = `${SITE}/archives/100/`;
  routes.set(id, { body: detailHTML });

  const detail = await api.detail({ id });
  assert.equal(detail.title, '详情标题');
  assert.deepEqual(
    detail.blocks.map((block) => block.type),
    ['text', 'text', 'image', 'text', 'video', 'video'],
  );
  assert.equal(detail.blocks[0].text, '第一段正文');
  assert.equal(detail.blocks[1].style, 'heading');
  assert.equal(detail.blocks[2].url, 'https://pic.vojggi.cn/upload_01/xiao/a.jpeg');
  assert.equal(detail.blocks[2].transform.key, 'f5d965df75336270');
  assert.equal(detail.blocks[2].transform.iv, '97b60394abc2fbe1');
  assert.equal(detail.blocks[4].url, videoOne.video.url);
  assert.equal(detail.blocks[5].url, videoTwo.video.url);
  assert.equal(detail.blocks[4].caption, '视频一');
  assert.equal(detail.blocks[5].caption, '视频二');
  assert.equal(detail.blocks.some((block) => String(block.text).includes('永久回家地址')), false);
  assert.equal(detail.blocks.some((block) => String(block.text).includes('不应出现在正文')), false);
  assert.deepEqual(detail.episodes, [
    { id: 'video:0', name: '视频 1' },
    { id: 'video:1', name: '视频 2' },
  ]);
});

test('curated archive pages open as a nested list instead of a normal detail', async () => {
  const id = `${SITE}/archives/300/`;
  routes.set(id, { body: nestedListHTML });

  const page = await api.detail({ id });
  assert.equal(page.mode, 'list');
  assert.equal(page.hasMore, false);
  assert.deepEqual(page.items.map((item) => item.id), [
    `${SITE}/archives/302/`,
    `${SITE}/archives/301/`,
  ]);
  assert.deepEqual(page.items.map((item) => item.title), ['第二篇投稿', '第一篇投稿']);
  assert.equal(page.items[0].cover, 'https://pic.vojggi.cn/upload_01/xiao/two.jpg');
  assert.equal(page.items[0].coverTransform.type, 'aes');
  assert.equal(page.items.every((item) => !!item.cover), true);
  assert.equal(page.items.some((item) => item.id.endsWith('/998/')), false);
});

test('play resolves the selected video and exposes fallback lines', async () => {
  const id = `${SITE}/archives/100/`;
  routes.set(id, { body: detailHTML });

  const first = await api.play({ id, episodeId: 'video:0' });
  const second = await api.play({ id, episodeId: 'video:1' });

  assert.equal(first.streams.length, 2);
  assert.equal(first.streams[0].url, videoOne.video.url);
  assert.equal(first.streams[1].url, videoOne.video.urls[0].url);
  assert.equal(first.streams[0].format, 'hls');
  assert.equal(first.streams[0].headers.Referer, id);
  assert.equal(second.streams.length, 1);
  assert.equal(second.streams[0].url, videoTwo.video.url);
});

import assert from 'node:assert/strict';
import { createDecipheriv } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseHTML } from 'linkedom';

const source = readFileSync(new URL('../911bl.main.js', import.meta.url), 'utf8');
const manifest = JSON.parse(readFileSync(new URL('../911bl.manifest.json', import.meta.url), 'utf8'));
const SITE = 'https://blw66.com';
const logs = [];

function domainAllowed(value) {
  const host = new URL(value).hostname.toLowerCase();
  return manifest.permissions.http.some((rule) => {
    const wildcard = rule.startsWith('*.');
    const suffix = (wildcard ? rule.slice(2) : rule).toLowerCase();
    return host === suffix || (wildcard && host.endsWith('.' + suffix));
  });
}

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
  log(message) {
    logs.push(String(message));
  },
  error(code, message) {
    return Object.assign(new Error(message), { code });
  },
  codec: {
    base64Decode(value) {
      return Buffer.from(String(value), 'base64').toString('utf8');
    },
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
    allowed(url) {
      return domainAllowed(url);
    },
    async request(request) {
      if (!domainAllowed(request.url)) {
        throw Object.assign(new Error(`E_PERMISSION: 域名未授权：${new URL(request.url).hostname}`), {
          code: 'E_PERMISSION',
        });
      }
      const response = await fetchWithRetry(request.url, {
        headers: request.headers,
        redirect: 'follow',
        signal: AbortSignal.timeout(20000),
      });
      return {
        status: response.status,
        url: response.url,
        headers: Object.fromEntries(response.headers),
        body: await response.text(),
      };
    },
  },
});

async function fetchWithRetry(url, options) {
  let lastError;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await fetch(url, options);
    } catch (error) {
      lastError = error;
      if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  throw lastError;
}

const api = (
  await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'))
).default;

const expectedCategories = [
  { id: 'home', name: '首页' },
  { id: 'jrgb', name: '今日大瓜' },
  { id: 'aidj', name: 'AI短剧' },
  { id: 'shijiebei', name: '优先投放区' },
  { id: 'mrds', name: '每日大赛' },
  { id: 'ssdbl', name: '热点吃瓜' },
  { id: 'blqw', name: '猎奇吃瓜' },
  { id: 'hjsq', name: '海角社区' },
  { id: 'crfys', name: '午夜剧场' },
  { id: 'thjx', name: '探花经典' },
  { id: 'fljq', name: '福利视频' },
  { id: 'dmhv', name: '动漫天堂' },
  { id: 'crlz', name: '网黄专辑' },
  { id: 'bgzq', name: '反差爆料' },
  { id: 'tksm', name: '偷窥泄密' },
  { id: 'rmgb', name: '911独家爆料' },
  { id: 'xyss', name: '校园吃瓜' },
  { id: 'whbl', name: '网红黑料' },
  { id: 'zksr', name: 'SM专区' },
  { id: 'slec', name: '影视床戏' },
  { id: 'sgpjs', name: '水果派解说' },
  { id: 'rlph', name: '黑料排行' },
  { id: 'mxhl', name: '明星吃瓜' },
  { id: 'kpzj', name: '看片专辑' },
  { id: 'ntll', name: '男男女女' },
];

test('live site smoke: tabs, search, rich article and HLS manifest', {
  skip: process.env.IDJ_LIVE !== '1',
  timeout: 60000,
}, async () => {
  const home = await api.home();
  assert.deepEqual(home.categories.map((category) => category.name), expectedCategories.map((category) => category.name));
  assert.ok(home.items.length > 0);
  assert.ok(logs.some((line) => line.startsWith('[911bl] 使用站点入口 https://')));
  for (const item of home.items) {
    if (/^https:\/\/pic\.biacea\.cn\/.+/.test(item.cover || '')) {
      assert.equal(item.coverTransform?.type, 'aes', `missing AES transform for ${item.cover}`);
    }
  }
  const encryptedCover = home.items.find((item) => item.coverTransform?.type === 'aes');
  assert.ok(encryptedCover, 'expected at least one encrypted list cover');
  const coverResponse = await fetchWithRetry(encryptedCover.cover, {
    headers: encryptedCover.coverHeaders,
    signal: AbortSignal.timeout(20000),
  });
  assert.equal(coverResponse.status, 200);
  const encrypted = Buffer.from(await coverResponse.arrayBuffer());
  const decipher = createDecipheriv(
    'aes-128-cbc',
    Buffer.from(encryptedCover.coverTransform.key, 'utf8'),
    Buffer.from(encryptedCover.coverTransform.iv, 'utf8'),
  );
  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  assert.ok(decrypted.length > 1000);
  assert.equal(decrypted[0], 0xff);
  assert.equal(decrypted[1], 0xd8);

  const category = await api.category({ id: 'jrgb', page: 1 });
  assert.ok(category.items.length > 0);
  assert.equal(category.hasMore, true);

  const search = await api.search({ keyword: 'AI短剧', page: 1 });
  assert.ok(search.items.length > 0);

  let detail;
  let articleId;
  const multiVideoProbe = [
    { id: `${SITE}/archives/201804/` },
    ...category.items.slice(0, 12),
  ];
  for (const item of multiVideoProbe) {
    const candidate = await api.detail({ id: item.id });
    const videos = candidate.blocks.filter((block) => block.type === 'video');
    if (videos.length > 1) {
      detail = candidate;
      articleId = item.id;
      break;
    }
  }
  assert.ok(detail, 'expected at least one article with multiple videos');
  assert.ok(detail.blocks.some((block) => block.type === 'text'));
  assert.ok(detail.blocks.some((block) => block.type === 'image' && block.transform?.type === 'aes'));

  const curated = await api.detail({ id: `${SITE}/archives/201650/` });
  assert.equal(curated.mode, 'list');
  assert.ok(curated.items.length >= 1);
  assert.ok(curated.items.every((item) => !!item.cover));
  assert.ok(curated.items.every((item) => /^https:\/\/[^/]+\/archives\/\d+\/$/.test(item.id)));

  const play = await api.play({ id: articleId, episodeId: detail.episodes[0].id });
  assert.ok(play.streams.length > 0);
  const manifest = await fetchWithRetry(play.streams[0].url, {
    headers: play.streams[0].headers,
    signal: AbortSignal.timeout(20000),
  });
  assert.equal(manifest.status, 200);
  assert.match(await manifest.text(), /^#EXTM3U/);
});

test('live pagination: every primary category changes content between pages 1 and 2', {
  skip: process.env.IDJ_LIVE !== '1' || process.env.IDJ_LIVE_PAGING !== '1',
  timeout: 90000,
}, async () => {
  const homePage1 = await api.category({ id: 'home', page: 1 });
  assert.equal(homePage1.hasMore, true);
  const homePage2 = await api.category({ id: 'home', page: 2 });
  assert.ok(homePage2.items.length > 0);
  const homePage1Ids = new Set(homePage1.items.map((item) => item.id));
  assert.ok(homePage2.items.some((item) => !homePage1Ids.has(item.id)), '首页第 2 页应包含新内容');

  for (const category of expectedCategories.slice(1)) {
    const page1 = await api.category({ id: category.id, page: 1 });
    assert.ok(page1.items.length > 0, `${category.name} page 1 should not be empty`);
    assert.ok(
      page1.items.every((item) => /^https:\/\/[^/]+\/archives\/\d+\/$/.test(item.id)),
      `${category.name} page 1 must contain archive cards only`,
    );
    assert.ok(
      page1.items.every((item) => !/(?:新葡京|威尼斯人|博彩|棋牌|彩票|娱乐城|首存|注册送|充值优惠|最新地址|永久地址|官方app|APP下载)/i.test(item.title)),
      `${category.name} page 1 must not contain ad titles`,
    );
    if (!page1.hasMore) continue;
    const page2 = await api.category({ id: category.id, page: 2 });
    assert.ok(page2.items.length > 0, `${category.name} page 2 should not be empty`);
    const page1Ids = new Set(page1.items.map((item) => item.id));
    assert.ok(page2.items.some((item) => !page1Ids.has(item.id)), `${category.name} 第 2 页应包含新内容`);
  }

  const search1 = await api.search({ keyword: 'AI短剧', page: 1 });
  assert.equal(search1.hasMore, true);
  const search2 = await api.search({ keyword: 'AI短剧', page: 2 });
  assert.ok(search2.items.length > 0);
  const search1Ids = new Set(search1.items.map((item) => item.id));
  assert.ok(search2.items.some((item) => !search1Ids.has(item.id)), '搜索第 2 页应包含新内容');
});

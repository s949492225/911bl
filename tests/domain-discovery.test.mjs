import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseHTML } from 'linkedom';

const source = readFileSync(new URL('../911bl.main.js', import.meta.url), 'utf8');
const requests = [];
const logs = [];
const routes = new Map();
const allowed = new Set([
  'https://911bla.com/',
  'https://bet.pvopgbrm.cc/',
  'https://bet.pvopgbrm.cc/page/2/',
  'https://d9altmxkp5q0i.cloudfront.net/',
]);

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

const homeHTML = `<!doctype html><html><body>
  <nav id="navbar"><ul class="navbar-nav mr-auto">
    <li class="nav-item"><a class="nav-link" href="/">首页</a></li>
    <li class="nav-item"><a class="nav-link" href="/category/jrgb/">今日大瓜</a></li>
  </ul></nav>
  <article itemscope itemtype="http://schema.org/BlogPosting">
    <a href="/archives/501/"><h2 class="post-card-title">动态域名测试</h2></a>
    <div class="post-card-info"><span itemprop="datePublished" content="2026-12-04">2026-12-04</span></div>
  </article>
  <ul class="page-navigator"><li class="next"><a href="/page/2/">下一页</a></li></ul>
  <div class="post-card post-list post-list-ad" data-test-padding="${'x'.repeat(600)}"></div>
</body></html>`;

const releasedHTML = `<html><body><script>
  lineAry = Vx.map(Vx.range(1, 3), function () {
    return location.protocol + '//' + words.random() + '.pvopgbrm.cc'
  });
  var zzLineNew = ["https:\\/\\/d9altmxkp5q0i.cloudfront.net"];
</script></body></html>`;
const releaseBody = `<script>document.write(Base64.decode('${Buffer.from(releasedHTML).toString('base64')}'))</script>`;

routes.set('https://911bla.com/', releaseBody);
routes.set('https://bet.pvopgbrm.cc/', homeHTML);
routes.set('https://d9altmxkp5q0i.cloudfront.net/', homeHTML);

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
      return allowed.has(url);
    },
    async request(request) {
      requests.push(request.url);
      if (!routes.has(request.url)) throw new Error(`unexpected request: ${request.url}`);
      return {
        status: 200,
        url: request.url,
        headers: { 'content-type': 'text/html; charset=utf-8' },
        body: routes.get(request.url),
      };
    },
  },
});

const api = (
  await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'))
).default;

test('init discovers the authorized current route from the fixed release page', async () => {
  assert.equal(typeof api.init, 'function');
  await api.init();
  const result = await api.home();

  assert.equal(result.items[0].id, 'https://bet.pvopgbrm.cc/archives/501/');
  assert.deepEqual(requests, [
    'https://911bla.com/',
    'https://bet.pvopgbrm.cc/',
    'https://bet.pvopgbrm.cc/',
  ]);
  assert.ok(logs.includes('[911bl] 使用站点入口 https://bet.pvopgbrm.cc'));
});

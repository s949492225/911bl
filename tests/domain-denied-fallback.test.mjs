import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseHTML } from 'linkedom';

const source = readFileSync(new URL('../911bl.main.js', import.meta.url), 'utf8');
const requests = [];
const logs = [];
let prompts = 0;

const homeHTML = `<!doctype html><html><body>
  <nav id="navbar"><ul class="navbar-nav mr-auto">
    <li class="nav-item"><a class="nav-link" href="/">首页</a></li>
  </ul></nav>
  <article itemscope itemtype="http://schema.org/BlogPosting">
    <a href="/archives/801/"><h2 class="post-card-title">拒绝后回退测试</h2></a>
    <div class="post-card-info"><span itemprop="datePublished" content="2026-12-07">2026-12-07</span></div>
  </article>
  <div class="post-card post-list" data-test-padding="${'x'.repeat(600)}"></div>
</body></html>`;

const releasedHTML = `<script>
  var primary = location.protocol + '//' + words.random() + '.blockedroute.cc';
  var backup = location.protocol + '//' + words.random() + '.backuproot.cc';
  var zzLineNew = ["https:\\/\\/d9altmxkp5q0i.cloudfront.net"];
</script>`;
const releaseBody = `<script>Base64.decode('${Buffer.from(releasedHTML).toString('base64')}')</script>`;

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
    allowed() {
      throw new Error('passive allowlist check should not be used');
    },
    async request(request) {
      requests.push(request.url);
      if (request.url === 'https://911bla.com/') {
        return {
          status: 200,
          url: request.url,
          headers: { 'content-type': 'text/html; charset=utf-8' },
          body: releaseBody,
        };
      }
      if (request.url.startsWith('https://bet.blockedroute.cc/')) {
        prompts++;
        throw Object.assign(new Error('域名未授权：bet.blockedroute.cc'), { code: 'E_PERMISSION' });
      }
      if (request.url === 'https://d9altmxkp5q0i.cloudfront.net/') {
        return {
          status: 200,
          url: request.url,
          headers: { 'content-type': 'text/html; charset=utf-8' },
          body: homeHTML,
        };
      }
      throw new Error(`unexpected request: ${request.url}`);
    },
  },
});

const api = (
  await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'))
).default;

test('denying the first rotating route skips sibling prompts and falls back once', async () => {
  await api.init();
  const result = await api.home();

  assert.equal(result.items[0].id, 'https://d9altmxkp5q0i.cloudfront.net/archives/801/');
  assert.equal(prompts, 1);
  assert.deepEqual(requests, [
    'https://911bla.com/',
    'https://bet.blockedroute.cc/',
    'https://d9altmxkp5q0i.cloudfront.net/',
    'https://d9altmxkp5q0i.cloudfront.net/',
  ]);
  assert.ok(logs.some((line) => line.includes('线路不可用 https://bet.blockedroute.cc')));
});

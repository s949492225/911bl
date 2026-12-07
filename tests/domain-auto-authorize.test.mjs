import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseHTML } from 'linkedom';

const source = readFileSync(new URL('../911bl.main.js', import.meta.url), 'utf8');
const requests = [];
const prompts = [];
const logs = [];
let passiveAllowedCalls = 0;

const homeHTML = `<!doctype html><html><body>
  <nav id="navbar"><ul class="navbar-nav mr-auto">
    <li class="nav-item"><a class="nav-link" href="/">首页</a></li>
    <li class="nav-item"><a class="nav-link" href="/category/jrgb/">今日大瓜</a></li>
  </ul></nav>
  <article itemscope itemtype="http://schema.org/BlogPosting">
    <a href="/archives/701/"><h2 class="post-card-title">自动授权测试</h2></a>
    <div class="post-card-info"><span itemprop="datePublished" content="2026-12-07">2026-12-07</span></div>
  </article>
  <div class="post-card post-list" data-test-padding="${'x'.repeat(600)}"></div>
</body></html>`;

const releasedHTML = `<script>
  var primary = location.protocol + '//' + words.random() + '.newroute.cc';
  var backup = location.protocol + '//' + words.random() + '.backuproot.cc';
  var zzLineNew = ["https:\\/\\/d9altmxkp5q0i.cloudfront.net"];
</script>`;
const releaseBody = `<script>Base64.decode('${Buffer.from(releasedHTML).toString('base64')}')</script>`;
const allowedRules = ['911bla.com', 'd9altmxkp5q0i.cloudfront.net'];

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

function domainAllowed(value) {
  const host = new URL(value).hostname.toLowerCase();
  return allowedRules.some((rule) => {
    const wildcard = rule.startsWith('*.');
    const suffix = wildcard ? rule.slice(2) : rule;
    return host === suffix || (wildcard && host.endsWith('.' + suffix));
  });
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
      passiveAllowedCalls++;
      return domainAllowed(url);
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
      if (request.url.startsWith('https://bet.newroute.cc/')) {
        if (!domainAllowed(request.url)) {
          prompts.push({ host: 'bet.newroute.cc', wildcard: '*.newroute.cc' });
          allowedRules.push('*.newroute.cc');
        }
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

test('a rotating route request triggers one host authorization prompt and succeeds in place', async () => {
  await api.init();
  const result = await api.home();

  assert.equal(result.items[0].id, 'https://bet.newroute.cc/archives/701/');
  assert.deepEqual(requests, [
    'https://911bla.com/',
    'https://bet.newroute.cc/',
    'https://bet.newroute.cc/',
  ]);
  assert.deepEqual(prompts, [{ host: 'bet.newroute.cc', wildcard: '*.newroute.cc' }]);
  assert.ok(allowedRules.includes('*.newroute.cc'));
  assert.equal(allowedRules.includes('bet.newroute.cc'), false);
  assert.equal(domainAllowed('https://img.newroute.cc/cover.jpg'), true);
  assert.equal(passiveAllowedCalls, 0, 'host.http.allowed must not preflight the request');
  assert.ok(logs.includes('[911bl] 使用站点入口 https://bet.newroute.cc'));
});

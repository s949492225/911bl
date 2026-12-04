import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const source = readFileSync(new URL('../911bl.main.js', import.meta.url), 'utf8');
const logs = [];
const requests = [];
const releasedHTML = `<script>
  var primary = location.protocol + '//' + words.random() + '.newroute.cc';
  var zzLineNew = ["https:\\/\\/d9altmxkp5q0i.cloudfront.net"];
</script>`;
const releaseBody = `<script>Base64.decode('${Buffer.from(releasedHTML).toString('base64')}')</script>`;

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
    parse() {
      throw new Error('permission check should fail before HTML parsing');
    },
  },
  http: {
    allowed(url) {
      return !url.startsWith('https://bet.newroute.cc/');
    },
    async request(request) {
      requests.push(request.url);
      if (request.url !== 'https://911bla.com/') {
        throw new Error(`unexpected request: ${request.url}`);
      }
      return {
        status: 200,
        url: request.url,
        headers: { 'content-type': 'text/html; charset=utf-8' },
        body: releaseBody,
      };
    },
  },
});

const api = (
  await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'))
).default;

test('an unauthorized newly discovered route produces a visible domain error', async () => {
  await assert.rejects(
    () => api.init(),
    (error) => {
      assert.equal(error.code, 'E_PERMISSION');
      assert.match(error.message, /bet\.newroute\.cc/);
      assert.match(error.message, /可访问的域名/);
      return true;
    },
  );
  await assert.rejects(
    () => api.home(),
    /发现站点新线路 bet\.newroute\.cc 尚未授权/,
  );

  assert.deepEqual(requests, ['https://911bla.com/']);
  assert.ok(logs.some((line) => line.includes('bet.newroute.cc')));
});

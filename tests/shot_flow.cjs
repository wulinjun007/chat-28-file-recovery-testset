// node tests/shot_flow.cjs <url> <outPrefix>  交卷后与查重结果截图（需持浏览器锁）
const { chromium } = require('/workspace/chat-sites/_w0506/node_modules/playwright');
(async () => { const [url, out] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: 1360, height: 900 } }); await p.goto(url, { waitUntil: 'networkidle' });
await p.click('#tasks [data-t="edit"]'); await p.click('#start');
await p.click('#files li.ph[data-p="家庭相册/2019-海边度假/IMG_20190714_0001_edited.jpg"]'); await p.click('#files li.ph[data-p="家庭文档/2023预算_v2.txt"]');
await p.evaluate(() => __rec.back(95)); await p.click('#submit');
await (await p.$('#test')).screenshot({ path: out + '-test.png' });
await p.click('#demo'); await (await p.$('#scan')).screenshot({ path: out + '-scan.png' });
const m = await b.newPage({ viewport: { width: 390, height: 844 } }); await m.goto(url + '#test', { waitUntil: 'networkidle' }); await m.waitForTimeout(400); await m.screenshot({ path: out + '-mtest.png' });
await b.close(); })();
const vm = require('vm'), fs = require('fs'), path = require('path');
const c = {}; vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(__dirname, 'data/testset.js'), 'utf8') + ';this.T=TESTSET', c);
const ZH = { original: '原件', exact_dup: '精确副本', edited: '编辑件', misfiled: '归档错误的原件', doc_old: '旧版文档', doc_final: '定稿文档', doc_latest: '最新版文档' };
const rows = c.T.files.filter(f => f.role !== 'original').map(f => '| ' + f.path + ' | ' + ZH[f.role] + ' | ' + (f.of || '—') + ' | ' + (f.note || '—') + ' |').join('\n');
const k = c.T.key;
module.exports = { ANSWERS: '缺失的 3 张：' + k.missing.join('、') + '。其余 23 个原件没有列出。\n\n| 文件 | 类型 | 对应原件 | 说明 |\n|---|---|---|---|\n' + rows };

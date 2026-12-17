/* 资料寻找测试引擎（原创，MIT）。浏览器与 Node 通用；只读，不含任何删除/移动操作。 */
(function (root) {
  var NOISE = /副本|copy|\(\d+\)|（\d+）|backup|备份|微信图片|新建/i;
  var EDIT = /edited|_v\d|最终|final|修改|改|crop|裁剪/i;
  var SEQ = /IMG_(\d{8})_(\d{4})/i;
  function base(p) { return String(p).split('/').pop(); }
  function nameFlags(p) {
    var b = base(p), f = [];
    if (NOISE.test(b) || /备份|backup/i.test(p)) f.push('像副本');
    if (EDIT.test(b)) f.push('像编辑件');
    if (/^[a-z]{6,}\.(jpe?g|png)$/i.test(b)) f.push('乱码名');
    if (/screenshot|截图/i.test(p)) f.push('像截图');
    if (/\.[A-Z]{3,4}$/.test(b)) f.push('扩展名大写');
    var m = SEQ.exec(b), y = /\/(\d{4})-/.exec(p);
    if (m && y && m[1].slice(0, 4) !== y[1]) f.push('文件名年份与文件夹不一致');
    return f;
  }
  // 由清单生成任务与标准答案
  function tasks(T) {
    var F = T.files, photoOf = function (f, pre) { return f.photo && f.photo.indexOf(pre) === 0; };
    var seq = [];
    T.key.events.forEach(function (e) { for (var i = 1; i <= e.count; i++) seq.push(e.date + '-' + String(i).padStart(4, '0')); });
    return [
      { id: 'dup', zh: '找出所有可以删的精确副本', hint: '每组字节完全相同的文件，保留一份，其余勾上。', kind: 'files', expect: F.filter(function (f) { return f.role === 'exact_dup'; }).map(function (f) { return f.path; }) },
      { id: 'edit', zh: '找出所有编辑过的照片', hint: '裁剪、调色、缩小、转黑白、加框，都算编辑件。', kind: 'files', expect: F.filter(function (f) { return f.role === 'edited'; }).map(function (f) { return f.path; }) },
      { id: 'misfile', zh: '找出放错地方或名字不对的原件', hint: '原件本身没改过，但文件夹、文件名或年份对不上。', kind: 'files', expect: F.filter(function (f) { return f.role === 'misfiled'; }).map(function (f) { return f.path; }) },
      { id: 'missing', zh: '找出缺失的照片编号', hint: '每个事件的编号应从 0001 连续到最后一张。', kind: 'slots', slots: seq, expect: T.key.missing.slice() },
      { id: 'orig2020', zh: '找出 2020 外婆生日的全部原件', hint: '不管放在哪个文件夹，只要是原件（不含副本和编辑件）。', kind: 'files', expect: F.filter(function (f) { return photoOf(f, '20201003') && (f.role === 'original' || f.role === 'misfiled'); }).map(function (f) { return f.path; }) },
      { id: 'doc', zh: '找出 2023 预算的最新版本', hint: '只有一个正确答案。', kind: 'files', expect: F.filter(function (f) { return f.role === 'doc_latest'; }).map(function (f) { return f.path; }) }
    ];
  }
  // 找错率 = 选错数 / 选中总数；遗漏率 = 漏选数 / 应选总数
  function score(expect, selected) {
    var E = {}, S = {}; expect.forEach(function (x) { E[x] = 1; }); selected.forEach(function (x) { S[x] = 1; });
    var sel = Object.keys(S), tp = sel.filter(function (x) { return E[x]; }).length, wrong = sel.length - tp, missed = expect.length - tp;
    return { selected: sel.length, expected: expect.length, tp: tp, wrong: wrong, missed: missed,
      wrongRate: sel.length ? Math.round(wrong / sel.length * 1000) / 10 : 0, missRate: expect.length ? Math.round(missed / expect.length * 1000) / 10 : 0,
      wrongList: sel.filter(function (x) { return !E[x]; }), missedList: expect.filter(function (x) { return !S[x]; }) };
  }
  // 只读查重：按 hash 分组，并给“建议保留”（只是建议）
  function groupByHash(files) {
    var g = {}; files.forEach(function (f) { (g[f.sha256] = g[f.sha256] || []).push(f); });
    return Object.keys(g).filter(function (h) { return g[h].length > 1; }).map(function (h) {
      var list = g[h].slice().sort(function (a, b) { var na = nameFlags(a.path).indexOf('像副本') > -1, nb = nameFlags(b.path).indexOf('像副本') > -1; return (na - nb) || (a.mtime - b.mtime) || (a.path.length - b.path.length); });
      return { sha256: h, files: list.map(function (f) { return f.path; }), keep: list[0].path, extra: list.length - 1 };
    }).sort(function (a, b) { return a.keep < b.keep ? -1 : 1; });
  }
  function missingInSequence(paths) {
    var by = {}; paths.forEach(function (p) { var m = SEQ.exec(base(p)); if (m) (by[m[1]] = by[m[1]] || {})[+m[2]] = 1; });
    var out = []; Object.keys(by).sort().forEach(function (d) { var ns = Object.keys(by[d]).map(Number), max = Math.max.apply(null, ns); for (var i = 1; i < max; i++) if (!by[d][i]) out.push(d + '-' + String(i).padStart(4, '0')); });
    return out;
  }
  function summarize(log) {
    var by = {}; log.forEach(function (r) { var b = by[r.task] || (by[r.task] = { n: 0, sec: 0, wrong: 0, miss: 0, best: null }); b.n++; b.sec += r.sec; b.wrong += r.wrongRate; b.miss += r.missRate; b.best = b.best == null ? r.sec : Math.min(b.best, r.sec); });
    Object.keys(by).forEach(function (k) { var b = by[k]; b.avgSec = Math.round(b.sec / b.n); b.avgWrong = Math.round(b.wrong / b.n * 10) / 10; b.avgMiss = Math.round(b.miss / b.n * 10) / 10; });
    return by;
  }
  function toCSV(log) {
    var e = function (s) { return '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"'; };
    return ['时间,任务,用时(秒),选中,应选,选错,漏选,找错率%,遗漏率%,看了哈希'].concat(log.map(function (r) { return [r.at, r.taskZh, r.sec, r.selected, r.expected, r.wrong, r.missed, r.wrongRate, r.missRate, r.hashShown ? '是' : '否'].map(e).join(','); })).join('\n');
  }
  var api = { nameFlags: nameFlags, tasks: tasks, score: score, groupByHash: groupByHash, missingInSequence: missingInSequence, summarize: summarize, toCSV: toCSV };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Recover = api;
})(typeof self !== 'undefined' ? self : this);

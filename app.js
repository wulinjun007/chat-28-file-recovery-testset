/* 资料寻找测试台：页面逻辑。只读，不移动、不删除任何文件。 */
(function () {
  var R = window.Recover, T = window.TESTSET, TH = window.THUMBS || {};
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var TASKS = R.tasks(T), KEY = 'rec28.log.v1';
  var st = { task: TASKS[0].id, sel: {}, t0: 0, timer: 0, folder: '' };
  var ORDER = ['家庭相册', '手机备份', 'U盘导入', '发朋友圈用', '桌面杂物', '截图', '家庭文档'];
  function rank(p) { var top = p.indexOf('/') < 0 ? '' : p.split('/')[0], i = ORDER.indexOf(top); return i < 0 ? (top ? 6 : 5) : i; }
  var files = T.files.slice().sort(function (a, b) { return (rank(a.path) - rank(b.path)) || (a.path < b.path ? -1 : 1); });
  function dir(p) { var i = p.lastIndexOf('/'); return i < 0 ? '（根目录）' : p.slice(0, i); }
  function base(p) { return p.split('/').pop(); }
  function shDate(sec) { return new Date(sec * 1000 + 8 * 3600e3).toISOString().slice(0, 16).replace('T', ' '); }
  function kb(n) { return n < 1024 ? n + ' B' : (n / 1024).toFixed(1) + ' KB'; }
  function task() { return TASKS.find(function (t) { return t.id === st.task; }); }
  function loadLog() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function saveLog(l) { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch (e) {} }

  // 任务
  $('tasks').innerHTML = TASKS.map(function (t) { return '<button type="button" role="radio" data-t="' + t.id + '" aria-checked="false">' + esc(t.zh) + '</button>'; }).join('');
  var folders = Object.keys(files.reduce(function (o, f) { o[dir(f.path)] = 1; return o; }, {}));
  $('folder').innerHTML = '<option value="">全部（' + files.length + ' 个文件）</option>' + folders.map(function (d) { return '<option value="' + esc(d) + '">' + esc(d) + '</option>'; }).join('');

  function renderFiles() {
    var slotMode = task().kind === 'slots', showH = $('showHash').checked;
    var list = files.filter(function (f) { return !st.folder || dir(f.path) === st.folder; });
    $('files').innerHTML = list.map(function (f) {
      var on = !slotMode && st.sel[f.path], flags = R.nameFlags(f.path);
      var pic = TH[f.path] ? '<div class="img"><img src="' + TH[f.path] + '" alt="" loading="lazy"></div>' : '<div class="img doc">' + esc(base(f.path)) + '<br>文本文件</div>';
      return '<li class="ph' + (on ? ' on' : '') + '" data-p="' + esc(f.path) + '">' + (slotMode ? '' : '<input type="checkbox" aria-label="选中 ' + esc(base(f.path)) + '"' + (on ? ' checked' : '') + '>') + pic +
        '<p class="nm">' + esc(base(f.path)) + '</p><p class="dir">' + esc(dir(f.path)) + '</p>' +
        '<p class="meta">' + kb(f.size) + (f.w ? ' · ' + f.w + '×' + f.h : '') + '<br>修改 ' + shDate(f.mtime) + (f.exif ? '<br>拍摄 ' + f.exif.slice(0, 16).replace(/:/, '-').replace(/:/, '-') : '') + (showH ? '<br><span class="hash">' + f.sha256.slice(0, 8) + '</span>' : '') + '</p>' +
        (flags.length ? '<p>' + flags.map(function (x) { return '<span class="flag">' + x + '</span>'; }).join('') + '</p>' : '') + '</li>';
    }).join('');
    $('slots').hidden = !slotMode;
    if (slotMode) $('slots').innerHTML = '<p class="hint" style="grid-column:1/-1">在下面勾出你认为缺失的编号（照片可能被改名或放错地方，别只看文件名）：</p>' + task().slots.map(function (s) { return '<label><input type="checkbox" data-s="' + s + '"' + (st.sel[s] ? ' checked' : '') + '>' + s + '</label>'; }).join('');
    pickedTxt();
  }
  function pickedTxt() { var t = '已勾选 ' + Object.keys(st.sel).length + ' 个'; $('picked').textContent = t; $('fabN').textContent = t + ' · 计时中'; $('fab').hidden = !st.t0; }
  function setTask(id) {
    st.task = id; st.sel = {}; stop(); st.t0 = 0; $('clock').textContent = '00:00'; $('submit').disabled = true; $('start').textContent = '开始'; $('result').hidden = true;
    document.querySelectorAll('#tasks button').forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.t === id)); });
    $('hint').textContent = task().hint + '（应选 ' + task().expect.length + ' 个）';
    renderFiles();
  }
  function tick() { var s = Math.floor((Date.now() - st.t0) / 1000); $('clock').textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
  function stop() { if (st.timer) clearInterval(st.timer); st.timer = 0; }
  $('tasks').addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (b) { setTask(b.dataset.t); b.focus(); } });
  $('start').onclick = function () { st.t0 = Date.now(); st.hashSeen = $('showHash').checked; stop(); st.timer = setInterval(tick, 500); tick(); $('submit').disabled = false; $('start').textContent = '重新计时'; $('result').hidden = true; pickedTxt(); };
  $('fabGo').onclick = function () { $('submit').click(); };
  $('showHash').onchange = function () { if (this.checked && st.t0) st.hashSeen = true; renderFiles(); };
  $('folder').onchange = function () { st.folder = this.value; renderFiles(); };
  $('clear').onclick = function () { st.sel = {}; renderFiles(); };
  $('files').addEventListener('click', function (e) {
    if (task().kind === 'slots') return; var li = e.target.closest('.ph'); if (!li) return;
    var p = li.dataset.p; if (st.sel[p]) delete st.sel[p]; else st.sel[p] = 1;
    li.classList.toggle('on', !!st.sel[p]); var cb = li.querySelector('input'); if (cb) cb.checked = !!st.sel[p];
    pickedTxt();
  });
  $('slots').addEventListener('change', function (e) { var s = e.target.dataset.s; if (!s) return; if (e.target.checked) st.sel[s] = 1; else delete st.sel[s]; pickedTxt(); });
  $('submit').onclick = function () {
    if (!st.t0) return; stop();
    var sec = Math.max(1, Math.round((Date.now() - st.t0) / 1000)), t = task(), sc = R.score(t.expect, Object.keys(st.sel));
    var rec = { at: shDate(Date.now() / 1000), task: t.id, taskZh: t.zh, sec: sec, selected: sc.selected, expected: sc.expected, wrong: sc.wrong, missed: sc.missed, wrongRate: sc.wrongRate, missRate: sc.missRate, hashShown: !!st.hashSeen };
    var log = loadLog(); log.push(rec); saveLog(log);
    var li = function (a) { return a.length ? '<ul>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '<p>没有。</p>'; };
    $('result').innerHTML = '<div class="nums"><div>' + sec + ' 秒<span>用时</span></div><div>' + sc.wrongRate + '%<span>找错率（' + sc.wrong + ' / ' + sc.selected + '）</span></div><div>' + sc.missRate + '%<span>遗漏率（' + sc.missed + ' / ' + sc.expected + '）</span></div></div>' +
      '<p><b>选错的：</b></p>' + li(sc.wrongList) + '<p><b>漏掉的：</b></p>' + li(sc.missedList) + (rec.hashShown ? '<p class="hint" style="color:#6b6257">这次看了哈希，成绩里会标出来。</p>' : '');
    $('result').hidden = false; $('submit').disabled = true; st.t0 = 0; $('start').textContent = '再来一次'; pickedTxt();
    renderLog(); $('result').scrollIntoView({ block: 'nearest' });
  };

  function renderLog() {
    var log = loadLog(), sm = R.summarize(log);
    var ks = Object.keys(sm);
    $('sumTbl').innerHTML = ks.length ? '<table class="tbl"><tr><th>任务</th><th>次数</th><th>平均用时</th><th>最快</th><th>平均找错率</th><th>平均遗漏率</th></tr>' + ks.map(function (k) { var s = sm[k], t = TASKS.find(function (x) { return x.id === k; }); return '<tr><td>' + esc(t ? t.zh : k) + '</td><td>' + s.n + '</td><td>' + s.avgSec + ' 秒</td><td>' + s.best + ' 秒</td><td>' + s.avgWrong + '%</td><td>' + s.avgMiss + '%</td></tr>'; }).join('') + '</table>' : '<p class="hint">还没有记录。做完一次测试，这里会按任务汇总。</p>';
    $('logTbl').innerHTML = log.length ? '<tr><th>时间（上海）</th><th>任务</th><th>用时</th><th>找错率</th><th>遗漏率</th><th>看了哈希</th></tr>' + log.slice().reverse().slice(0, 20).map(function (r) { return '<tr><td>' + esc(r.at) + '</td><td>' + esc(r.taskZh) + '</td><td>' + r.sec + ' 秒</td><td>' + r.wrongRate + '%</td><td>' + r.missRate + '%</td><td>' + (r.hashShown ? '是' : '否') + '</td></tr>'; }).join('') : '';
    $('csv').disabled = $('wipe').disabled = !log.length;
  }
  $('csv').onclick = function () { var txt = R.toCSV(loadLog()); window.__lastCSV = txt; var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + txt], { type: 'text/csv;charset=utf-8' })); a.download = '资料寻找测试记录.csv'; document.body.appendChild(a); a.click(); a.remove(); };
  $('wipe').onclick = function () { if (confirm('清空这台设备上的全部测试记录？')) { saveLog([]); renderLog(); } };

  // 只读检查
  function showScan(all, hashed, skipped) {
    var g = R.groupByHash(hashed), extra = g.reduce(function (s, x) { return s + x.extra; }, 0);
    $('groups').innerHTML = '<p><b>' + g.length + ' 组</b>字节完全相同，多出 ' + extra + ' 个副本。</p>' + g.map(function (x) {
      return '<div class="grp">' + x.files.map(function (p) { return p === x.keep ? '<div class="k">建议保留 · ' + esc(p) + '</div>' : '<div class="x">副本 · ' + esc(p) + '</div>'; }).join('') + '</div>';
    }).join('') + (g.length ? '<p class="hint">“建议保留”只按文件名和修改时间排：名字不像副本、修改时间最早的优先。本工具不会删除任何文件。</p>' : '');
    var gaps = R.missingInSequence(all.map(function (f) { return f.path; }));
    $('gaps').innerHTML = '<p><b>编号缺口 ' + gaps.length + ' 个</b>（只看 IMG_日期_编号 这种文件名）</p>' + (gaps.length ? '<p class="hint">' + gaps.map(esc).join('、') + '</p>' : '') +
      '<p class="warn">只看文件名会多报：本站测试集里这样查出 12 个缺口，真正缺的只有 3 个，其余是被改名或年份写错的原件。缺口只当线索。</p>';
    $('scanStat').textContent = '共 ' + all.length + ' 个文件；大小相同需要算哈希的 ' + hashed.length + ' 个' + (skipped ? '；跳过 ' + skipped + ' 个超过 512 MB 的' : '') + '。';
  }
  $('demo').onclick = function () { var bySize = {}; files.forEach(function (f) { bySize[f.size] = (bySize[f.size] || 0) + 1; }); showScan(files, files.filter(function (f) { return bySize[f.size] > 1; }), 0); };
  $('dir').onchange = async function () {
    var fl = Array.prototype.slice.call(this.files || []); if (!fl.length) return;
    if (!(window.crypto && crypto.subtle)) { $('scanStat').textContent = '这个浏览器环境不能计算 SHA-256（需要 https 或 localhost）。'; return; }
    var LIM = 512 * 1024 * 1024, bySize = {}, skipped = 0;
    fl.forEach(function (f) { if (f.size > LIM) skipped++; else (bySize[f.size] = bySize[f.size] || []).push(f); });
    var cand = []; Object.keys(bySize).forEach(function (k) { if (bySize[k].length > 1 && +k > 0) cand = cand.concat(bySize[k]); });
    var hashed = [];
    for (var i = 0; i < cand.length; i++) {
      $('scanStat').textContent = '正在计算哈希 ' + (i + 1) + ' / ' + cand.length + ' …';
      var buf = await cand[i].arrayBuffer(), h = await crypto.subtle.digest('SHA-256', buf);
      hashed.push({ path: cand[i].webkitRelativePath || cand[i].name, sha256: Array.prototype.map.call(new Uint8Array(h), function (b) { return b.toString(16).padStart(2, '0'); }).join(''), mtime: cand[i].lastModified / 1000 });
    }
    showScan(fl.map(function (f) { return { path: f.webkitRelativePath || f.name }; }), hashed, skipped);
  };

  // 测试集说明
  var k = T.key;
  $('setInfo').innerHTML = '<table class="tbl"><tr><td>文件</td><td>' + k.files + ' 个</td></tr><tr><td>事件</td><td>' + k.events.map(function (e) { return esc(e.folder) + '（' + e.count + ' 张）'; }).join('、') + '</td></tr><tr><td>精确重复</td><td>' + k.exactDupGroups + ' 组，多出 ' + k.extraCopies + ' 个副本</td></tr><tr><td>编辑件</td><td>' + k.edited + ' 个</td></tr><tr><td>归档错误</td><td>' + k.misfiled + ' 个</td></tr><tr><td>缺失</td><td>' + k.missing.length + ' 张</td></tr></table>';

  window.__rec = { st: st, tasks: TASKS, setTask: setTask, back: function (s) { st.t0 -= s * 1000; } };
  setTask(TASKS[0].id); renderLog();
})();

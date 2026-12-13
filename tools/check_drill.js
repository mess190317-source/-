// index.html（試験ドリル本体）をチェックする。直したら必ず実行する：  node tools/check_drill.js
// ・<style> と <script> の閉じタグの数（閉じ忘れると画面が真っ白になる）
// ・APP_VER と version.json が同じ値か（ちがうと、開いている人に新しい版が届かない）
// ・<script> を仮の document で最後まで実行できるか
// ・問題データ：ID の重複、選択肢の重複、正解の数、採点、カルテが各回10問、ノート、模擬テストの配分
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const file = process.argv[2] || path.join(root, 'index.html');
const html = fs.readFileSync(file, 'utf8');
const err = [];

// 1. タグの数
const count = re => (html.match(re) || []).length;
const so = count(/<style[\s>]/g), sc = count(/<\/style>/g), jo = count(/<script[\s>]/g), jc = count(/<\/script>/g);
if (so !== sc) err.push(`<style> ${so} 個に対して </style> が ${sc} 個（閉じ忘れ）`);
if (jo !== jc) err.push(`<script> ${jo} 個に対して </script> が ${jc} 個（閉じ忘れ）`);

// 2. 版
const ver = (html.match(/const APP_VER='([^']+)'/) || [])[1];
try {
  const vj = JSON.parse(fs.readFileSync(path.join(root, 'version.json'), 'utf8')).v;
  if (vj !== ver) err.push(`APP_VER（${ver}）と version.json（${vj}）がちがう`);
} catch (e) { if (!process.argv[2]) err.push('version.json が読めない'); }

// 3. スクリプトを実行してデータを取り出す
const scripts = [...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const any = () => new Proxy(function () {}, {
  get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === 'then' ? undefined : any(),
  apply: () => any(), construct: () => any(), set: () => true,
});
const store = {};
const ctx = {
  console, Math, Date, JSON, Object, Array, String, Number, Set, Map, WeakSet, RegExp, Promise, Symbol, Intl, Error,
  setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, requestAnimationFrame: () => 0,
  document: new Proxy({}, { get: (t, k) => k === 'createTreeWalker' ? () => ({ nextNode: () => null }) : (k === 'querySelectorAll' ? () => [] : any()) }),
  NodeFilter: { SHOW_TEXT: 4 }, Node: any(), HTMLElement: any(), navigator: any(), history: any(), location: { hostname: 'claude.ai', hash: '', search: '' },
  localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v) }, removeItem: k => { delete store[k] } },
  sessionStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
  matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, fetch: () => Promise.reject(new Error('offline')),
  AudioContext: undefined, getComputedStyle: () => any(), MutationObserver: function () { return { observe() {} } },
};
ctx.window = ctx; ctx.globalThis = ctx;
vm.createContext(ctx);
try { vm.runInContext(scripts.join('\n;\n') + '\n;globalThis.__T={QS,NOTES,CATS,ORDERS,EXD,buildMock,normW,normS,gById};', ctx, { filename: 'index.js' }); }
catch (e) { err.push('スクリプトの実行エラー: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' / ') : e)); }
const T = ctx.__T;
if (T) {
  const { QS, NOTES, CATS, ORDERS, EXD, buildMock, normW, normS, gById } = T;
  const kinds = {}; QS.forEach(q => kinds[q.k] = (kinds[q.k] || 0) + 1);
  console.log('版', ver, '／問題数', QS.length, '種類', JSON.stringify(kinds));
  const ids = new Set(); QS.forEach(q => { if (ids.has(q.id)) err.push('ID重複 ' + q.q.slice(0, 30)); ids.add(q.id); });
  QS.forEach(q => {
    if (q.c == null) err.push('分野なし 第' + q.l + '回 ' + q.q.slice(0, 20));
    if (q.t === 'c') { if (!(q.n < q.o.length)) err.push('正解数 ' + q.q.slice(0, 30)); if (new Set(q.o).size !== q.o.length) err.push('選択肢重複 ' + q.q.slice(0, 30)); }
    if (q.t === 'w' || q.t === 'd') { const f = q.t === 'w' ? normW : normS; if (q.a.some(a => !f(a))) err.push('空の正解 ' + q.q.slice(0, 30)); }
  });
  const lessons = CATS.flatMap(c => c.ls).sort((a, b) => a - b);
  for (const l of lessons) {
    const k = QS.filter(q => q.k === 'r' && q.l === l).length;
    if (k && k !== 10) err.push('カルテ 第' + l + '回が ' + k + ' 問');
    if (!NOTES[l] || !NOTES[l].length) err.push('ノート 第' + l + '回がない');
  }
  ORDERS.forEach(o => o.b.forEach(b => { if (!gById(b[2])) err.push('ORDERS の辞典id なし: ' + b[2]); }));
  Object.keys(EXD).forEach(k => { if (!gById(k)) err.push('EXD の辞典id なし: ' + k); });
  for (let i = 0; i < 3; i++) {
    const m = buildMock(); const c = {}; m.forEach(q => c[q.c] = (c[q.c] || 0) + 1);
    if (m.length !== 50 || !CATS.every(x => c[x.id] === x.n)) err.push('模擬テストの配分 ' + JSON.stringify(c));
  }
}
console.log(err.length ? 'NG ' + err.length + '件\n' + err.slice(0, 40).join('\n') : 'すべてOK');
process.exit(err.length ? 1 : 0);

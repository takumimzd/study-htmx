const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ページパーシャル
app.get('/partials/:page', (req, res) => {
  const { page } = req.params;
  const allowed = ['overview', 'syntax', 'ui', 'routing'];
  if (!allowed.includes(page)) return res.status(404).send('<p>ページが見つかりません</p>');
  res.sendFile(path.join(__dirname, 'public', 'partials', `${page}.html`));
});

// UI デモ用 API エンドポイント
app.post('/api/form', (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email) {
    return res.send(`<div class="alert alert-error">名前とメールアドレスは必須です</div>`);
  }
  res.send(`
    <div class="alert alert-success">
      <strong>送信完了！</strong><br>
      名前: ${escapeHtml(name)}<br>
      メール: ${escapeHtml(email)}<br>
      メッセージ: ${escapeHtml(message || '(なし)')}
    </div>
  `);
});

app.get('/api/search', (req, res) => {
  const q = req.query.q || '';
  const items = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry', 'Fig', 'Grape', 'Honeydew'];
  const filtered = items.filter(i => i.toLowerCase().includes(q.toLowerCase()));
  if (filtered.length === 0) {
    return res.send('<li class="no-result">該当なし</li>');
  }
  res.send(filtered.map(i => `<li class="search-item">${i}</li>`).join(''));
});

app.get('/api/load-more', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const items = Array.from({ length: 3 }, (_, i) => {
    const num = (page - 1) * 3 + i + 1;
    return `<div class="card"><div class="card-body"><h3 class="card-title">アイテム #${num}</h3><p>ページ ${page} のコンテンツです。</p></div></div>`;
  });
  const nextBtn = page < 3
    ? `<button class="btn btn-outline" hx-get="/api/load-more?page=${page + 1}" hx-target="#card-container" hx-swap="beforeend" hx-on::after-request="this.remove()">さらに読み込む</button>`
    : `<p class="text-muted">すべて読み込みました</p>`;
  res.send(items.join('') + nextBtn);
});

app.get('/api/dialog-content', (req, res) => {
  res.send(`
    <div class="dialog-inner">
      <h2>ダイアログタイトル</h2>
      <p>これはhtmxで動的に読み込まれたダイアログのコンテンツです。</p>
      <p>サーバーからHTMLフラグメントを受け取り、モーダルとして表示しています。</p>
      <div class="dialog-actions">
        <button class="btn btn-primary" onclick="closeDialog()">閉じる</button>
      </div>
    </div>
  `);
});

app.post('/api/toggle', (req, res) => {
  const state = req.body.state === 'on' ? 'off' : 'on';
  res.send(`
    <button class="btn ${state === 'on' ? 'btn-primary' : 'btn-outline'}"
      hx-post="/api/toggle" hx-vals='{"state": "${state}"}' hx-target="this" hx-swap="outerHTML">
      ${state === 'on' ? 'ON' : 'OFF'}
    </button>
  `);
});

app.get('/api/poll', (req, res) => {
  const time = new Date().toLocaleTimeString('ja-JP');
  res.send(`<span>${time}</span>`);
});

app.post('/api/validate-email', (req, res) => {
  const { email } = req.body;
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!email) return res.send('');
  res.send(valid
    ? '<span class="valid-msg">有効なメールアドレスです</span>'
    : '<span class="invalid-msg">無効なメールアドレスです</span>');
});

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

app.listen(PORT, () => {
  console.log(`htmx学習サーバー起動中: http://localhost:${PORT}`);
});

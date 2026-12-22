(async () => {
const app = document.querySelector('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const newId = () => crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);
const jp = s => s ? new Date(s.length === 10 ? s + 'T00:00' : s).toLocaleDateString('ja-JP', { year:'numeric', month:'long', day:'numeric' }) : '未設定';
const icons = { 勉強:'study', 生活:'life', 仕事:'work' };
const fail = m => app.innerHTML = `<p>${m}</p><a href="home.html">ホームへ</a>`;
let goal;
try {
  const id = new URLSearchParams(location.search).get('id');
  goal = (await getGoals()).find(g => g.id === id);
} catch { return fail('読み込みに失敗しました'); }
if (!goal) return fail('目標が見つかりませんでした');
goal.tasks ||= [];

function left(d) {
  if (!d || goal.status === '達成') return '';
  const n = Math.round((new Date(d + 'T00:00') - new Date().setHours(0,0,0,0)) / 864e5);
  return n < 0 ? '（期限切れ）' : `（あと${n}日）`;
}
function render() {
  const t = goal.tasks, done = t.filter(x => x.done).length, p = t.length ? Math.round(done / t.length * 100) : 0;
  const next = t.find(x => !x.done), q = encodeURIComponent(goal.id);
  app.innerHTML = `<section class="card">${icons[goal.category] ? `<img class="gd-icon" src="assets/icons/${icons[goal.category]}.png" alt="">` : ''}
  <h2>${esc(goal.title)}</h2><p>${esc(goal.description)}</p>
  <p>カテゴリー：${esc(goal.category || 'その他')}<br>期限：${jp(goal.deadline)}${left(goal.deadline)}<br>優先度：${esc(goal.priority || '中')}<br>公開範囲：${esc(goal.visibility === '公開' ? '全体公開' : goal.visibility || '自分のみ')}<br>ステータス：${esc(goal.status || '未着手')}<br>登録日：${jp(goal.createdAt)}</p>
  <p>進捗 ${p}%</p><div class="gd-bar" role="progressbar" aria-label="進捗率" aria-valuenow="${p}"><i style="width:${p}%"></i></div></section>
  ${t.length && done === t.length ? '<section class="card gd-party" role="status"><b>⭐</b> 達成おめでとう！ <b>🎉</b><br><a class="gd-btn" href="album.html">思い出アルバムへ</a></section>' : ''}
  <h3>小さなタスク</h3>${t.map(x => `<div class="card gd-task ${x.done ? 'gd-done' : ''} ${x === next ? 'gd-next' : ''}"><label><input type="checkbox" value="${esc(x.id)}" ${x.done ? 'checked' : ''}><span>${x === next ? '<b>次の一歩</b><br>' : ''}${esc(x.title)}${x.deadline ? `<br><small>${jp(x.deadline)}まで</small>` : ''}</span></label><button data-del="${esc(x.id)}">削除</button></div>`).join('')}
  ${t.length < 10 ? '<form class="gd-add"><input aria-label="新しいタスク" placeholder="新しいタスク" required><button>追加</button></form>' : '<p>タスクは10件までです</p>'}
  <p id="gd-msg" role="alert"></p>
  <a class="btn gd-btn" href="story.html?id=${q}">物語を読む</a><a class="btn gd-btn" href="post-create.html?goalId=${q}">進捗を投稿</a><a class="btn gd-btn" href="goal-add.html?id=${q}">編集</a>`;
  const form = app.querySelector('form');
  if (form) form.onsubmit = e => {
    e.preventDefault();
    const title = form.querySelector('input').value.trim();
    if (title) change(g => g.tasks.push({ id:newId(), title, deadline:'', done:false, createdAt:new Date().toISOString(), completedAt:null }));
  };
}
// 変更 → 状態を再計算 → 保存。失敗したら元に戻す
async function change(edit) {
  const before = structuredClone(goal), now = new Date().toISOString();
  app.querySelectorAll('input,button').forEach(el => el.disabled = true);
  edit(goal);
  const all = goal.tasks.length > 0 && goal.tasks.every(t => t.done);
  goal.status = all ? '達成' : '挑戦中';
  goal.achievedAt = all ? goal.achievedAt || now : null;
  goal.updatedAt = now;
  if (goal.visibility === '公開') goal.visibility = '全体公開';
  try { await saveGoal(goal); render(); }
  catch { goal = before; render(); app.querySelector('#gd-msg').textContent = '保存できませんでした。もう一度お試しください。'; }
}
app.onchange = e => {
  if (e.target.type !== 'checkbox') return;
  const { value, checked } = e.target;
  change(g => Object.assign(g.tasks.find(t => t.id === value), { done:checked, completedAt:checked ? new Date().toISOString() : null }));
};
app.onclick = e => {
  const id = e.target.dataset.del;
  if (id && confirm('このタスクを削除しますか？')) change(g => g.tasks = g.tasks.filter(t => t.id !== id));
};
render();
})();
